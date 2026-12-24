// person mask of one picture: swiftc -O cutout.swift -o /tmp/m && /tmp/m frame.png mask.png
import Vision
import CoreImage
let a = CommandLine.arguments
let ci = CIImage(contentsOf: URL(fileURLWithPath: a[1]))!
let p = VNGeneratePersonSegmentationRequest(); p.qualityLevel = .accurate; p.outputPixelFormat = kCVPixelFormatType_OneComponent8
try VNImageRequestHandler(ciImage: ci).perform([p])
try CIContext().writePNGRepresentation(of: CIImage(cvPixelBuffer: p.results!.first!.pixelBuffer), to: URL(fileURLWithPath: a[2]), format: .L8, colorSpace: CGColorSpace(name: CGColorSpace.linearGray)!)
