// isolate <recording> <out.wav> : takes room noise and echo out of a recording, with the voice isolation that is built into the Mac. Nothing leaves the computer.
// <out.wav> has two channels: the voice alone on the left, the recording as it was on the right, both at the same moment.
import AVFoundation

let A = CommandLine.arguments, file = try! AVAudioFile(forReading: URL(fileURLWithPath: A[1])), rate = 48000.0, mono = AVAudioFormat(standardFormatWithSampleRate: rate, channels: 1)!
func pass(_ effect: AVAudioUnit?) -> [Float] {
  let engine = AVAudioEngine(), player = AVAudioPlayerNode(); engine.attach(player); file.framePosition = 0
  if let e = effect { engine.attach(e); engine.connect(player, to: e, format: mono); engine.connect(e, to: engine.mainMixerNode, format: mono) } else { engine.connect(player, to: engine.mainMixerNode, format: mono) }
  if let e = effect { AudioUnitSetParameter(e.audioUnit, 0, kAudioUnitScope_Global, 0, 100, 0); AudioUnitSetParameter(e.audioUnit, 1, kAudioUnitScope_Global, 0, 0, 0) } // all of the effect, best quality
  try! engine.enableManualRenderingMode(.offline, format: mono, maximumFrameCount: 4096); try! engine.start(); player.scheduleFile(file, at: nil); player.play()
  let b = AVAudioPCMBuffer(pcmFormat: mono, frameCapacity: 4096)!; var l: [Float] = []; let total = Int(Double(file.length) / file.processingFormat.sampleRate * rate) + 24000
  while l.count < total { guard try! engine.renderOffline(AVAudioFrameCount(min(4096, total - l.count)), to: b) == .success else { break }; l += UnsafeBufferPointer(start: b.floatChannelData![0], count: Int(b.frameLength)) }
  return l
}
let was = pass(nil), voice = pass(AVAudioUnitEffect(audioComponentDescription: AudioComponentDescription(componentType: kAudioUnitType_Effect, componentSubType: kAudioUnitSubType_AUSoundIsolation, componentManufacturer: kAudioUnitManufacturer_Apple, componentFlags: 0, componentFlagsMask: 0)))
// the effect needs a moment, so its sound comes later: find out by how much
var late = 0, best: Float = 0; for d in 0..<9600 { var c: Float = 0; var i = 48000; while i < min(was.count - 9600, 960000) { c += was[i] * voice[i + d]; i += 11 }; if c > best { best = c; late = d } }
let n = was.count - late, out = try! AVAudioFile(forWriting: URL(fileURLWithPath: A[2]), settings: [AVFormatIDKey: kAudioFormatLinearPCM, AVSampleRateKey: rate, AVNumberOfChannelsKey: 2, AVLinearPCMBitDepthKey: 32, AVLinearPCMIsFloatKey: true])
let b = AVAudioPCMBuffer(pcmFormat: out.processingFormat, frameCapacity: AVAudioFrameCount(n))!; b.frameLength = AVAudioFrameCount(n); for i in 0..<n { b.floatChannelData![0][i] = voice[i + late]; b.floatChannelData![1][i] = was[i] }
try! out.write(from: b); out.close(); print("isolated", String(format: "%.1f s, %.1f ms late", Double(n) / rate, Double(late) / 48))
