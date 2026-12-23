// Export typography-first Slack variants. Add a tiny white-cat silhouette only
// in an empty corner, keeping every word intact. Run from the repository root:
// swift shironeko/build-slack.swift shironeko
import Foundation
import CoreGraphics
import CoreText
import ImageIO
import UniformTypeIdentifiers

enum ExportError: Error { case invalidCatalog, noGlyphPath, noContext, noImage, cannotSave }
let folder = URL(fileURLWithPath: CommandLine.arguments.dropFirst().first ?? "shironeko", isDirectory: true)
let data = try Data(contentsOf: folder.appendingPathComponent("catalog.json"))
guard let catalog = try JSONSerialization.jsonObject(with: data) as? [String: Any],
      let items = catalog["images"] as? [[String: Any]] else { throw ExportError.invalidCatalog }
let font = CTFontCreateWithName("HiraginoSans-W9" as CFString, 100, nil)
let ink = CGColor(red: 47 / 255, green: 61 / 255, blue: 53 / 255, alpha: 1)
let canvasSize = 128
let scale: CGFloat = 4
let pixelSize = Int(CGFloat(canvasSize) * scale)

func textPath(_ text: String) throws -> CGPath {
    let attributes = [NSAttributedString.Key(kCTFontAttributeName as String): font]
    let attributed = NSAttributedString(string: text, attributes: attributes)
    let line = CTLineCreateWithAttributedString(attributed)
    let result = CGMutablePath()
    for object in CTLineGetGlyphRuns(line) as NSArray {
        let run = object as! CTRun
        let attrs = CTRunGetAttributes(run) as NSDictionary
        let runFont = attrs[kCTFontAttributeName] as! CTFont
        let count = CTRunGetGlyphCount(run)
        var glyphs = [CGGlyph](repeating: 0, count: count)
        var positions = [CGPoint](repeating: .zero, count: count)
        CTRunGetGlyphs(run, CFRange(location: 0, length: 0), &glyphs)
        CTRunGetPositions(run, CFRange(location: 0, length: 0), &positions)
        for index in 0..<count {
            if let path = CTFontCreatePathForGlyph(runFont, glyphs[index], nil) {
                var shift = CGAffineTransform(translationX: positions[index].x, y: positions[index].y)
                if let moved = path.copy(using: &shift) { result.addPath(moved) }
            }
        }
    }
    guard !result.isEmpty else { throw ExportError.noGlyphPath }
    return result
}

for item in items {
    guard let label = item["label"] as? String,
          let slack = item["slack"] as? [String: Any],
          let lines = slack["lines"] as? [String], lines.count == 2,
          lines.joined() == label,
          let output = slack["file"] as? String else { throw ExportError.invalidCatalog }
    guard let context = CGContext(data: nil, width: pixelSize, height: pixelSize,
                                  bitsPerComponent: 8, bytesPerRow: 0,
                                  space: CGColorSpaceCreateDeviceRGB(),
                                  bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)
    else { throw ExportError.noContext }
    context.scaleBy(x: scale, y: scale)
    context.setAllowsAntialiasing(true)
    context.setShouldAntialias(true)
    context.setLineJoin(.round)
    context.setLineCap(.round)
    let occupied = CGMutablePath()
    for (index, line) in lines.enumerated() {
        let path = try textPath(line)
        let bounds = path.boundingBoxOfPath
        let target = CGRect(x: 5, y: index == 0 ? 67 : 6, width: 118, height: 55)
        // Each line fills its allotted area, like compact Japanese reaction
        // lettering; the contents and punctuation remain exactly as labeled.
        var transform = CGAffineTransform(translationX: target.minX, y: target.minY)
            .scaledBy(x: target.width / bounds.width, y: target.height / bounds.height)
            .translatedBy(x: -bounds.minX, y: -bounds.minY)
        guard let fitted = path.copy(using: &transform) else { throw ExportError.noGlyphPath }
        context.addPath(fitted)
        context.setStrokeColor(CGColor(gray: 1, alpha: 1))
        context.setLineWidth(5)
        context.strokePath()
        context.addPath(fitted)
        context.setFillColor(ink)
        context.fillPath()
        occupied.addPath(fitted)
        occupied.addPath(fitted.copy(strokingWithWidth: 7, lineCap: .round, lineJoin: .round, miterLimit: 10))
    }
    let corners: [(String, CGRect)] = [
        ("bottom-right", CGRect(x: 112, y: 1, width: 14, height: 13)),
        ("bottom-left", CGRect(x: 2, y: 1, width: 14, height: 13)),
        ("top-right", CGRect(x: 112, y: 114, width: 14, height: 13)),
        ("top-left", CGRect(x: 2, y: 114, width: 14, height: 13))
    ]
    let freeCorner = corners.first { candidate in
        let rect = candidate.1
        for x in stride(from: rect.minX, through: rect.maxX, by: 0.5) {
            for y in stride(from: rect.minY, through: rect.maxY, by: 0.5) {
                if occupied.contains(CGPoint(x: x, y: y)) { return false }
            }
        }
        return true
    }
    if let (_, corner) = freeCorner {
        let x = corner.minX + 1, y = corner.minY + 1
        let cat = CGMutablePath()
        cat.move(to: CGPoint(x: x + 1, y: y + 6))
        cat.addLine(to: CGPoint(x: x + 1.5, y: y + 11))
        cat.addLine(to: CGPoint(x: x + 4.5, y: y + 9))
        cat.addQuadCurve(to: CGPoint(x: x + 7.5, y: y + 9), control: CGPoint(x: x + 6, y: y + 9.5))
        cat.addLine(to: CGPoint(x: x + 10.5, y: y + 11))
        cat.addLine(to: CGPoint(x: x + 11, y: y + 6))
        cat.addCurve(to: CGPoint(x: x + 1, y: y + 6), control1: CGPoint(x: x + 14, y: y - 1), control2: CGPoint(x: x - 2, y: y - 1))
        cat.closeSubpath()
        context.addPath(cat)
        context.setFillColor(CGColor(gray: 1, alpha: 1))
        context.setStrokeColor(ink)
        context.setLineWidth(0.8)
        context.drawPath(using: .fillStroke)
    }
    guard let image = context.makeImage(),
          let smallContext = CGContext(data: nil, width: 128, height: 128,
                                       bitsPerComponent: 8, bytesPerRow: 0,
                                       space: CGColorSpaceCreateDeviceRGB(),
                                       bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)
    else { throw ExportError.noImage }
    smallContext.interpolationQuality = .high
    smallContext.draw(image, in: CGRect(x: 0, y: 0, width: 128, height: 128))
    guard let finalImage = smallContext.makeImage() else { throw ExportError.noImage }
    let url = folder.appendingPathComponent(output)
    try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
    guard let destination = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil)
    else { throw ExportError.cannotSave }
    CGImageDestinationAddImage(destination, finalImage, nil)
    guard CGImageDestinationFinalize(destination) else { throw ExportError.cannotSave }
    print("\(output) · \(label) · 128 × 128 · cat: \(freeCorner?.0 ?? "none")")
}
print("Typeface: \(CTFontCopyPostScriptName(font))")
