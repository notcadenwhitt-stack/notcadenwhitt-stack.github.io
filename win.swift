import CoreGraphics
let l = CGWindowListCopyWindowInfo([.optionOnScreenOnly], kCGNullWindowID) as! [[String: Any]]
var best = (0, 0.0)
for w in l where (w["kCGWindowOwnerName"] as? String ?? "").contains(CommandLine.arguments[1]) && (w["kCGWindowLayer"] as? Int) == 0 {
  let b = w["kCGWindowBounds"] as! [String: Double]; let a = b["Width"]! * b["Height"]!; if a > best.1 { best = (w["kCGWindowNumber"] as! Int, a) }
}
print(best.0)
