#!/usr/bin/env python3
"""Face-centre tracker for a 1080x1920 face plate (work/public/face.mp4), read by FacePlate `track`.

  .venv/bin/python scripts/face_track.py <video> [--out PATH] [--fps 10]

ffmpeg samples `fps` frames/s at 360 px wide (raw RGB pipe) → Apple Vision face rectangles (Neural
Engine) → largest face per frame → gaps interpolated → one-euro smoothing + dead zone, so a still head
gives constant numbers. Output (default <video dir>/face_track.json):
  {"fps", "w", "h", "duration", "points": [[t, cx, cy, size], …]}  (t s; cx, cy, size = box height, in
  original video pixels). Black or faceless frames are interpolated; no face anywhere → points [].
"""
from __future__ import annotations

import argparse
import json
import math
import os
import subprocess
from pathlib import Path

import numpy as np
import Quartz
import Vision

SAMPLE_W = 360


def probe(video: Path) -> tuple[int, int, float]:
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration",
                          "-of", "json", str(video)], check=True, capture_output=True, text=True).stdout
    d = json.loads(out)
    return d["streams"][0]["width"], d["streams"][0]["height"], float(d["format"]["duration"])


def detect(rgb: np.ndarray) -> tuple[float, float, float] | None:
    """Largest face in an RGB frame → (cx, cy, h) normalised, top-left origin."""
    h, w, _ = rgb.shape
    data = rgb.tobytes()
    provider = Quartz.CGDataProviderCreateWithData(None, data, len(data), None)
    img = Quartz.CGImageCreate(w, h, 8, 24, w * 3, Quartz.CGColorSpaceCreateDeviceRGB(), Quartz.kCGImageAlphaNone,
                               provider, None, False, Quartz.kCGRenderingIntentDefault)
    req = Vision.VNDetectFaceRectanglesRequest.alloc().init()
    handler = Vision.VNImageRequestHandler.alloc().initWithCGImage_options_(img, None)
    ok, _ = handler.performRequests_error_([req], None)
    faces = req.results() or [] if ok else []
    if not faces:
        return None
    box = max((f.boundingBox() for f in faces), key=lambda b: b.size.width * b.size.height)
    x, y, bw, bh = box.origin.x, box.origin.y, box.size.width, box.size.height
    return x + bw / 2, 1 - (y + bh / 2), bh  # Vision is bottom-left origin


class OneEuro:
    def __init__(self, rate: float, min_cutoff: float = 0.6, beta: float = 0.02, d_cutoff: float = 1.0):
        self.rate, self.min_cutoff, self.beta, self.d_cutoff = rate, min_cutoff, beta, d_cutoff
        self.x = self.dx = None

    @staticmethod
    def _alpha(rate: float, cutoff: float) -> float:
        tau = 1 / (2 * math.pi * cutoff)
        return 1 / (1 + tau * rate)

    def __call__(self, v: float) -> float:
        if self.x is None:
            self.x, self.dx = v, 0.0
            return v
        dx = (v - self.x) * self.rate
        a_d = self._alpha(self.rate, self.d_cutoff)
        self.dx = a_d * dx + (1 - a_d) * self.dx
        a = self._alpha(self.rate, self.min_cutoff + self.beta * abs(self.dx))
        self.x = a * v + (1 - a) * self.x
        return self.x


def track(video: Path, out: Path, fps: float = 10) -> Path:
    W, H, dur = probe(video)
    sw = SAMPLE_W
    sh = int(round(H * sw / W / 2) * 2)
    proc = subprocess.Popen(["ffmpeg", "-hide_banner", "-loglevel", "error", "-threads", "4", "-i", str(video), "-an",
                             "-vf", f"fps={fps},scale={sw}:{sh}", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"],
                            stdout=subprocess.PIPE, preexec_fn=lambda: os.nice(10))
    frame_bytes = sw * sh * 3
    raw: list[tuple[float, float, float] | None] = []
    while True:
        buf = proc.stdout.read(frame_bytes)
        if len(buf) < frame_bytes:
            break
        rgb = np.frombuffer(buf, np.uint8).reshape(sh, sw, 3)
        raw.append(None if rgb.mean() < 8 else detect(rgb))
    proc.wait()
    found = [i for i, r in enumerate(raw) if r]
    points: list[list[float]] = []
    if found:
        idx = np.arange(len(raw))
        cols = [np.interp(idx, found, [raw[i][k] for i in found]) for k in range(3)]  # holds edges flat
        filters = [OneEuro(fps) for _ in range(3)]
        dead = (0.02, 0.02 * W / H, 0.03)  # 2 % of frame width for x/y, 3 % for size
        prev: list[float] | None = None
        for i in idx:
            sm = [f(float(c[i])) for f, c in zip(filters, cols)]
            if prev is None:
                prev = sm
            else:
                prev = [s if abs(s - p) > d else p for s, p, d in zip(sm, prev, dead)]
            points.append([round(i / fps, 3), round(prev[0] * W), round(prev[1] * H), round(prev[2] * H)])
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({"fps": fps, "w": W, "h": H, "duration": round(dur, 3), "points": points}) + "\n")
    pct = 100 * len(found) / max(1, len(raw))
    print(f"face track: {len(raw)} frames, faces in {pct:.0f} % → {out}" + ("" if found else " (WARNING: no face found)"))
    return out


def auto_crop(video: Path, at: float) -> str:
    """Tight 9:16 face crop "w:h:x:y" on the rotated source, framed like the approved video_019 hook
    (user, 13 Dec: face + chest only, head high, little wall), re-tuned on Sahil's approved 2026-12-002 hook (15 Dec:
    "too much gap above me and the ceiling"): face height = 35.5 % of the crop height, face centre at 51.5 % width /
    39.5 % height. Median of 3 frames from `at`."""
    import subprocess
    sw, sh_, _ = probe(video)
    sz = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:stream_side_data=rotation",
                         "-of", "csv=p=0", str(video)], capture_output=True, text=True).stdout.replace("\n", ",").split(",")
    w0, h0 = int(sz[0]), int(sz[1])
    rot = abs(int(float(sz[2]))) if len(sz) > 2 and sz[2].strip() else 0
    W, H = (h0, w0) if rot in (90, 270) else (w0, h0)
    res = []
    for dt in (0.3, 1.0, 1.8):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{at + dt:.2f}", "-i", str(video), "-frames:v", "1", "-vf", "scale=1080:1920",
                              "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        if len(raw) == 1080 * 1920 * 3 and (d := detect(np.frombuffer(raw, np.uint8).reshape(1920, 1080, 3))):
            res.append(d)
    if not res:
        raise SystemExit(f"auto-crop: no face found in {video} near {at:.1f} s; set voice.json head \"crop\" by hand")
    cx, cy, fh = (float(v) for v in np.median(np.array(res), 0))
    cx, cy, fh = cx * W, cy * H, fh * H
    ch = min(H, max(1400, fh / 0.355))
    ch -= ch % 2
    cw = round(ch * 9 / 16 / 2) * 2
    x = int(min(W - cw, max(0, cx - 0.515 * cw)))
    y = int(min(H - ch, max(0, cy - 0.395 * ch)))
    return f"{cw}:{int(ch)}:{x}:{y}"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", type=Path)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--fps", type=float, default=10)
    ap.add_argument("--crop-at", type=float, help="print the tight face crop w:h:x:y for this source time and exit")
    a = ap.parse_args()
    if a.crop_at is not None:
        print(auto_crop(a.video, a.crop_at))
        return 0
    track(a.video, a.out or a.video.with_name("face_track.json"), a.fps)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
