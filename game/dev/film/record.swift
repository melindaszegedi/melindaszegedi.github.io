// Records the intro video. See README.md in this folder.
//   record sheet <page> <timing.json> <part> <wide|tall> <out.png> [seconds between pictures]
//   record video <page> <timing.json> <part> <wide|tall> <out.mov>
//   record sound <page> <timing.json> <folder with the effects of all parts> <folder of voice.mjs> <out.wav>
import AppKit
import AVFoundation
import WebKit

let A = CommandLine.arguments, mode = A[1], page = A[2], timing = try! String(contentsOfFile: A[3], encoding: .utf8), part = A[4], tall = A[5] == "tall", out = URL(fileURLWithPath: A[6])
let every = A.count > 7 ? Double(A[7])! : 0.5, FPS = 30
let css = tall ? CGSize(width: 432, height: 768) : CGSize(width: 1280, height: 720), size = tall ? CGSize(width: 720, height: 1280) : CGSize(width: 1920, height: 1080)
let here = URL(fileURLWithPath: #filePath).deletingLastPathComponent()

setbuf(stdout, nil)
let app = NSApplication.shared; app.setActivationPolicy(.accessory)
let users = WKUserContentController()
users.addUserScript(WKUserScript(source: try! String(contentsOf: here.appendingPathComponent("clock.js"), encoding: .utf8), injectionTime: .atDocumentStart, forMainFrameOnly: true))
let setup = WKWebViewConfiguration(); setup.userContentController = users; setup.websiteDataStore = .nonPersistent()
let web = WKWebView(frame: NSRect(origin: .zero, size: css), configuration: setup)
let window = NSWindow(contentRect: NSRect(origin: .zero, size: css), styleMask: [.borderless], backing: .buffered, defer: false)
window.contentView = web; window.alphaValue = 0.01; window.ignoresMouseEvents = true; window.level = .init(rawValue: Int(CGWindowLevelForKey(.desktopWindow))); window.orderFront(nil) // on the desktop, out of the way

struct Trouble: Error { let text: String }
@MainActor func js(_ code: String) async throws -> Any? { try await web.callAsyncJavaScript(code, arguments: [:], in: nil, contentWorld: .page) }
@MainActor func picture() async throws -> CGImage {
  let c = WKSnapshotConfiguration(); c.afterScreenUpdates = true
  guard let i = try await web.takeSnapshot(configuration: c).cgImage(forProposedRect: nil, context: nil, hints: nil) else { throw Trouble(text: "no picture") }; return i
}
func canvas(_ w: Int, _ h: Int, _ data: UnsafeMutableRawPointer? = nil, _ row: Int = 0) -> CGContext {
  let c = CGContext(data: data, width: w, height: h, bitsPerComponent: 8, bytesPerRow: row, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
  c.interpolationQuality = .high; return c
}

// music, effects and voice in one file
@MainActor func sound() async throws {
  let files = FileManager.default, folder = part, voices = A[5]; var effects: [Any] = [], voice: [String: String] = [:]
  for f in (try? files.contentsOfDirectory(atPath: voices)) ?? [] where f.hasSuffix(".wav") { voice[String(f.dropLast(4))] = try Data(contentsOf: URL(fileURLWithPath: voices + "/" + f)).base64EncodedString() }
  for f in try files.contentsOfDirectory(atPath: folder).sorted() where f.hasSuffix(".json") { effects += try JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: folder + "/" + f))) as! [Any] }
  let q = try await web.callAsyncJavaScript("const { mix } = await import('/game/dev/film/mix.js'); return await mix(timing, effects, voice)", arguments: ["timing": try JSONSerialization.jsonObject(with: timing.data(using: .utf8)!), "effects": effects, "voice": voice], in: nil, contentWorld: .page) as! [String: Any]
  let pcm = Data(base64Encoded: q["pcm"] as! String)!; var wav = Data()
  func put(_ s: String) { wav.append(s.data(using: .ascii)!) }; func put(_ n: UInt32) { withUnsafeBytes(of: n.littleEndian) { wav.append(contentsOf: $0) } }; func put(_ n: UInt16) { withUnsafeBytes(of: n.littleEndian) { wav.append(contentsOf: $0) } }
  put("RIFF"); put(UInt32(36 + pcm.count)); put("WAVEfmt "); put(UInt32(16)); put(UInt16(1)); put(UInt16(2)); put(UInt32(48000)); put(UInt32(192000)); put(UInt16(4)); put(UInt16(16)); put("data"); put(UInt32(pcm.count)); wav.append(pcm)
  try wav.write(to: out); print("sound", effects.count, "effects", voice.count, "sentences", String(format: "%.1f s, peak %.2f", Double(pcm.count) / 192000, q["peak"] as! Double))
}

@MainActor func work() async throws {
  web.load(URLRequest(url: URL(string: page)!)); var ready = false
  for _ in 0..<240 where !ready { try await Task.sleep(nanoseconds: 125_000_000); ready = (try? await js("return !!window.game")) as? Bool ?? false }
  guard ready else { throw Trouble(text: "the game did not start") }
  if mode == "sound" { try await sound(); return }
  _ = try await js("await import('/game/dev/film/film.js'); await film.start('\(part)', \(timing), \(tall))")
  let skip = mode == "sheet" ? max(1, Int((every * Double(FPS)).rounded())) : 1; var n = 0, shots: [(Double, CGImage)] = []
  var writer: AVAssetWriter?, input: AVAssetWriterInput?, feed: AVAssetWriterInputPixelBufferAdaptor?
  if mode == "video" {
    try? FileManager.default.removeItem(at: out); let w = try AVAssetWriter(outputURL: out, fileType: .mov)
    let i = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: size.width, AVVideoHeightKey: size.height,
      AVVideoColorPropertiesKey: [AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2, AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2, AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2],
      AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: tall ? 25_000_000 : 45_000_000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel, AVVideoExpectedSourceFrameRateKey: FPS]])
    i.expectsMediaDataInRealTime = false; w.add(i)
    feed = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: i, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: size.width, kCVPixelBufferHeightKey as String: size.height])
    w.startWriting(); w.startSession(atSourceTime: .zero); writer = w; input = i
  }
  while true {
    guard let more = try await js("return await film.next(\(n % skip == 0))") as? Bool else { throw Trouble(text: "no answer") }; if !more { break }
    if n % skip == 0 {
      let p = try await picture()
      if let input, let feed {
        while !input.isReadyForMoreMediaData { try await Task.sleep(nanoseconds: 2_000_000) }
        var b: CVPixelBuffer?; CVPixelBufferPoolCreatePixelBuffer(nil, feed.pixelBufferPool!, &b); let buffer = b!
        CVPixelBufferLockBaseAddress(buffer, []); canvas(Int(size.width), Int(size.height), CVPixelBufferGetBaseAddress(buffer), CVPixelBufferGetBytesPerRow(buffer)).draw(p, in: CGRect(origin: .zero, size: size)); CVPixelBufferUnlockBaseAddress(buffer, [])
        feed.append(buffer, withPresentationTime: CMTime(value: CMTimeValue(n), timescale: CMTimeScale(FPS)))
      } else { let w = tall ? 300 : 560, h = tall ? 533 : 315, c = canvas(w, h); c.draw(p, in: CGRect(x: 0, y: 0, width: w, height: h)); shots.append((Double(n) / Double(FPS), c.makeImage()!)) }
    }
    n += 1
  }
  if let writer, let input {
    input.markAsFinished(); await writer.finishWriting(); if writer.status != .completed { throw Trouble(text: "\(writer.error!)") }
    try (try await js("return JSON.stringify(film.sounds)") as! String).write(to: out.deletingPathExtension().appendingPathExtension("json"), atomically: true, encoding: .utf8)
  } else if !shots.isEmpty { // one picture with all of them
    let w = shots[0].1.width, h = shots[0].1.height, cols = tall ? 6 : 3, rows = (shots.count + cols - 1) / cols, c = canvas(cols * (w + 6), rows * (h + 6))
    for (i, s) in shots.enumerated() {
      let x = (i % cols) * (w + 6), y = (rows - 1 - i / cols) * (h + 6); c.draw(s.1, in: CGRect(x: x, y: y, width: w, height: h))
      let line = CTLineCreateWithAttributedString(NSAttributedString(string: String(format: "%.1f", s.0), attributes: [.font: NSFont.boldSystemFont(ofSize: 15), .foregroundColor: NSColor.yellow])); c.textPosition = CGPoint(x: x + 5, y: y + 5); CTLineDraw(line, c)
    }
    try NSBitmapImageRep(cgImage: c.makeImage()!).representation(using: .png, properties: [:])!.write(to: out)
  }
  print(part, A[5], n, "pictures", String(format: "%.1f s", Double(n) / Double(FPS)), try await js("return failed.join('\\n')") as? String ?? "")
}
Task { @MainActor in do { try await work(); exit(0) } catch { print(part, "FAILED", (error as? Trouble)?.text ?? (error as NSError).userInfo.description); exit(1) } }
app.run()
