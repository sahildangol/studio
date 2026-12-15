#!/usr/bin/env python3
"""Person cutout video (alpha WebM) for text-behind-the-speaker hooks, read by FaceTextBehind.

  .venv/bin/python -I scripts/person_matte.py <face.mp4> --from 0 --to 4.4 [--out face_cut.webm]

ffmpeg frames (540 px wide) → Apple Vision person segmentation (accurate, Neural Engine) → mask
upscaled to the plate size, edge-feathered and lightly smoothed over time (no flicker) → ffmpeg
alphamerge → VP9 yuva420p WebM at the plate's size and fps. Same frames as face.mp4 from `--from`,
so it lines up with FacePlate when both use the same `from` and transform.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
from pathlib import Path

import cv2
import numpy as np
import Quartz
import Vision

SAMPLE_W = 540


def probe(video: Path) -> tuple[int, int, float]:
    d = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate",
                                   "-of", "json", str(video)], check=True, capture_output=True, text=True).stdout)["streams"][0]
    num, den = d["r_frame_rate"].split("/")
    return d["width"], d["height"], int(num) / int(den)


def segment(rgb: np.ndarray) -> np.ndarray:
    """Person mask (float 0–1, frame size) for an RGB frame."""
    h, w, _ = rgb.shape
    data = rgb.tobytes()
    provider = Quartz.CGDataProviderCreateWithData(None, data, len(data), None)
    img = Quartz.CGImageCreate(w, h, 8, 24, w * 3, Quartz.CGColorSpaceCreateDeviceRGB(), Quartz.kCGImageAlphaNone,
                               provider, None, False, Quartz.kCGRenderingIntentDefault)
    req = Vision.VNGeneratePersonSegmentationRequest.alloc().initWithCompletionHandler_(None)
    req.setQualityLevel_(Vision.VNGeneratePersonSegmentationRequestQualityLevelAccurate)
    req.setOutputPixelFormat_(1278226488)  # kCVPixelFormatType_OneComponent8 ('L008')
    handler = Vision.VNImageRequestHandler.alloc().initWithCGImage_options_(img, None)
    ok, _ = handler.performRequests_error_([req], None)
    res = req.results() if ok else None
    if not res:
        return np.zeros((h, w), np.float32)
    pb = res[0].pixelBuffer()
    Quartz.CVPixelBufferLockBaseAddress(pb, 1)
    mw, mh, bpr = Quartz.CVPixelBufferGetWidth(pb), Quartz.CVPixelBufferGetHeight(pb), Quartz.CVPixelBufferGetBytesPerRow(pb)
    buf = Quartz.CVPixelBufferGetBaseAddress(pb).as_buffer(bpr * mh)
    m = np.frombuffer(buf, np.uint8).reshape(mh, bpr)[:, :mw].astype(np.float32) / 255
    Quartz.CVPixelBufferUnlockBaseAddress(pb, 1)
    return cv2.resize(m, (w, h), interpolation=cv2.INTER_CUBIC)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("video", type=Path)
    ap.add_argument("--from", dest="start", type=float, default=0.0)
    ap.add_argument("--to", dest="end", type=float, required=True)
    ap.add_argument("--out", type=Path)
    a = ap.parse_args()
    out = a.out or a.video.with_name("face_cut.webm")
    W, H, fps = probe(a.video)
    sw, sh = SAMPLE_W, int(round(H * SAMPLE_W / W / 2) * 2)
    dur = a.end - a.start
    rd = subprocess.Popen(["ffmpeg", "-hide_banner", "-loglevel", "error", "-ss", str(a.start), "-t", str(dur), "-i", str(a.video), "-an",
                           "-vf", f"scale={sw}:{sh}", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], stdout=subprocess.PIPE, preexec_fn=lambda: os.nice(10))
    wr = subprocess.Popen(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", str(a.start), "-t", str(dur), "-i", str(a.video),
                           "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-",
                           "-filter_complex", "[0:v]format=yuva420p[v];[1:v]format=gray[m];[v][m]alphamerge,format=yuva420p[o]", "-map", "[o]",
                           "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "8M", "-deadline", "good", "-cpu-used", "4",
                           "-auto-alt-ref", "0", str(out)], stdin=subprocess.PIPE, preexec_fn=lambda: os.nice(10))
    n, prev = 0, None
    while True:
        buf = rd.stdout.read(sw * sh * 3)
        if len(buf) < sw * sh * 3:
            break
        m = segment(np.frombuffer(buf, np.uint8).reshape(sh, sw, 3))
        if prev is not None:
            m = 0.65 * m + 0.35 * prev  # temporal smoothing: edges don't shimmer
        prev = m
        big = cv2.resize(m, (W, H), interpolation=cv2.INTER_CUBIC)
        big = cv2.GaussianBlur(np.clip((big - 0.5) * 2.2 + 0.5, 0, 1), (0, 0), 1.6)  # firm core, soft 2–3 px edge
        wr.stdin.write((big * 255).astype(np.uint8).tobytes())
        n += 1
    rd.wait()
    wr.stdin.close()
    wr.wait()
    print(f"person matte: {n} frames → {out}")


if __name__ == "__main__":
    main()
