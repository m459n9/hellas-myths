import AppKit
let source = NSImage(contentsOfFile: "assets/hero.webp")!
let image = NSImage(size: NSSize(width: 1024,height: 1024))
image.lockFocus()
let tile = NSBezierPath(roundedRect: NSRect(x: 85,y: 85,width: 854,height: 854), xRadius: 196,yRadius: 196)
let gold = NSColor(srgbRed: 1,green: 0.81,blue: 0.39,alpha: 1)
let night = NSColor(srgbRed: 0.09,green: 0.05,blue: 0.17,alpha: 1)
let violet = NSColor(srgbRed: 0.36,green: 0.16,blue: 0.35,alpha: 1)
NSGradient(starting: night, ending: violet)!.draw(in:tile,angle:90)
gold.setStroke()
tile.lineWidth = 12
tile.stroke()
let halo = NSBezierPath(ovalIn: NSRect(x: 170,y: 170,width: 684,height: 684))
halo.lineWidth = 4
halo.stroke()
for i in 0..<48 {
    let a = CGFloat(i) * .pi / 24
    let ray = NSBezierPath()
    ray.move(to:NSPoint(x:512+355*cos(a),y:512+355*sin(a)))
    let radius:CGFloat = i % 3 == 0 ? 392 : 370
    ray.line(to:NSPoint(x:512+radius*cos(a),y:512+radius*sin(a)))
    ray.lineWidth = i % 3 == 0 ? 8 : 4
    ray.stroke()
}
source.draw(in:NSRect(x:176,y:146,width:672,height:726))
image.unlockFocus()
let png = NSBitmapImageRep(data:image.tiffRepresentation!)!.representation(using:.png,properties:[:])!
try png.write(to: URL(fileURLWithPath:CommandLine.arguments[1]))
