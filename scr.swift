import CoreGraphics
// Throwaway cloud Mac: give its screen enough room for the window. Argument 1 or 2: how sharp.
let d = CGMainDisplayID(), want = Int(CommandLine.arguments[1])!, room = CommandLine.arguments.count > 2 ? Int(CommandLine.arguments[2])! : 1280
func keep(_ m: CGDisplayMode) -> Int32 { var c: CGDisplayConfigRef?; CGBeginDisplayConfiguration(&c); CGConfigureDisplayWithDisplayMode(c, d, m, nil); return CGCompleteDisplayConfiguration(c, .permanently).rawValue }
let all = CGDisplayCopyAllDisplayModes(d, [kCGDisplayShowDuplicateLowResolutionModes: true] as CFDictionary) as! [CGDisplayMode]
print("modes", Set(all.map { "\($0.width)x\($0.height)@\($0.pixelWidth / max($0.width, 1)) \(Int($0.refreshRate))Hz" }).sorted())
let ok = all.filter { $0.width >= room && $0.height >= (room == 1280 ? 850 : 1000) && $0.pixelWidth / $0.width == want }.sorted { $0.width * $0.height < $1.width * $1.height }
if let m = ok.first { print("set", m.width, m.height, m.pixelWidth, keep(m)) } else { print("none at", want) }
print("now", CGDisplayBounds(d), CGDisplayCopyDisplayMode(d)!.pixelWidth)
