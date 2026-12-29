// Joins the parts of the intro video and its sound into one small file that starts to play before it has loaded completely.
//   join <out.mp4> <kbit/s> <sound.wav> <part.mov>...
import AppKit
import AVFoundation

let A = CommandLine.arguments, out = URL(fileURLWithPath: A[1]), rate = Int(A[2])! * 1000, sound = AVURLAsset(url: URL(fileURLWithPath: A[3])), parts = A[4...].map { AVURLAsset(url: URL(fileURLWithPath: $0)) }
func fail(_ s: String) -> Never { print("FAILED", s); exit(1) }
func work() async throws {
  let all = AVMutableComposition(), video = all.addMutableTrack(withMediaType: .video, preferredTrackID: 1)!, audio = all.addMutableTrack(withMediaType: .audio, preferredTrackID: 2)!; var at = CMTime.zero
  for p in parts { let t = try await p.loadTracks(withMediaType: .video)[0], r = try await t.load(.timeRange); try video.insertTimeRange(r, of: t, at: at); at = at + r.duration }
  let long = try await sound.load(.duration); try audio.insertTimeRange(CMTimeRange(start: .zero, duration: min(long, at)), of: try await sound.loadTracks(withMediaType: .audio)[0], at: .zero)
  let size = try await parts[0].loadTracks(withMediaType: .video)[0].load(.naturalSize), reader = try AVAssetReader(asset: all)
  let rv = AVAssetReaderTrackOutput(track: video, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange]), ra = AVAssetReaderTrackOutput(track: audio, outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM]); rv.supportsRandomAccess = true; reader.add(rv); reader.add(ra)
  try? FileManager.default.removeItem(at: out); let w = try AVAssetWriter(outputURL: out, fileType: .mp4); w.shouldOptimizeForNetworkUse = true
  let wv = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: size.width, AVVideoHeightKey: size.height,
    AVVideoColorPropertiesKey: [AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2, AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2, AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2],
    AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: rate, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel, AVVideoMaxKeyFrameIntervalDurationKey: 4, AVVideoExpectedSourceFrameRateKey: 30, AVVideoH264EntropyModeKey: AVVideoH264EntropyModeCABAC]])
  let wa = AVAssetWriterInput(mediaType: .audio, outputSettings: [AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: 48000, AVNumberOfChannelsKey: 2, AVEncoderBitRateKey: 128_000])
  wv.performsMultiPassEncodingIfSupported = true; wv.expectsMediaDataInRealTime = false; wa.expectsMediaDataInRealTime = false; w.add(wv); w.add(wa)
  guard reader.startReading() else { fail("\(reader.error!)") }; w.startWriting(); w.startSession(atSourceTime: .zero)
  let done = DispatchGroup(); var passes = 0; done.enter(); done.enter()
  // the encoder may ask for a second look at the pictures, to spend its bits where they are needed
  wv.respondToEachPassDescription(on: DispatchQueue(label: "video")) {
    guard let pass = wv.currentPassDescription else { wv.markAsFinished(); done.leave(); return }
    if passes > 0 { while rv.copyNextSampleBuffer() != nil {}; rv.reset(forReadingTimeRanges: pass.sourceTimeRanges.map { NSValue(timeRange: $0.timeRangeValue) }) }; passes += 1
    wv.requestMediaDataWhenReady(on: DispatchQueue(label: "pass\(passes)")) { while wv.isReadyForMoreMediaData { if let b = rv.copyNextSampleBuffer() { wv.append(b) } else { wv.markCurrentPassAsFinished(); break } } }
  }
  wa.requestMediaDataWhenReady(on: DispatchQueue(label: "audio")) { while wa.isReadyForMoreMediaData { if let b = ra.copyNextSampleBuffer() { wa.append(b) } else { wa.markAsFinished(); done.leave(); break } } }
  await withCheckedContinuation { c in done.notify(queue: .global()) { c.resume() } }; await w.finishWriting(); if w.status != .completed { fail("\(w.error!)") }
  // a still picture next to it, shown while the video loads
  let still = AVAssetImageGenerator(asset: AVURLAsset(url: out)); still.requestedTimeToleranceBefore = .zero; still.requestedTimeToleranceAfter = .zero; let shot = try await still.image(at: CMTime(value: 36, timescale: 30)).image
  try NSBitmapImageRep(cgImage: shot).representation(using: .jpeg, properties: [.compressionFactor: 0.72])!.write(to: out.deletingPathExtension().appendingPathExtension("jpg"))
  let bytes = try FileManager.default.attributesOfItem(atPath: out.path)[.size] as! Int; print(out.lastPathComponent, "\(Int(size.width))x\(Int(size.height))", String(format: "%.1f s, %.1f MB, %d passes", at.seconds, Double(bytes) / 1e6, passes))
}
Task { do { try await work(); exit(0) } catch { fail("\(error)") } }
dispatchMain()
