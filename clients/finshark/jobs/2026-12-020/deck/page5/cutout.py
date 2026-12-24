#!/usr/bin/env python3
"""Page 5 photo: one plain moment of finished reel 006 -> ../assets/plain.jpg (before) + person.png (cut-out for after.html).
Run with the engine's python: ~/studio/engine/.venv/bin/python cutout.py"""
import os, subprocess, sys, tempfile
import cv2, numpy as np
from pymatting import estimate_alpha_cf, estimate_foreground_ml
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.expanduser("~/studio/engine/scripts"))
from person_matte import segment
SRC, T = os.path.expanduser("~/reels/outputs/video_006/final.mp4"), "33.933"
png = os.path.join(tempfile.mkdtemp(), "f.png")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", T, "-i", SRC, "-frames:v", "1", png], check=True)
im = cv2.imread(png)
# take the last trace of the fading caption off the black jacket
x0, y0, x1, y1 = 400, 1330, 700, 1440
roi = im[y0:y1, x0:x1].astype(int)
m = (roi[..., 1] - np.maximum(roi[..., 0], roi[..., 2]) > 6).astype(np.uint8) * 255
m = cv2.dilate(m, np.ones((9, 9), np.uint8))
im[y0:y1, x0:x1] = cv2.inpaint(im[y0:y1, x0:x1], m, 5, cv2.INPAINT_TELEA)
im = im[25:1895, 14:1066]                       # drop the pale strip at the left edge, keep 9:16
im = cv2.resize(im, (1080, 1920), interpolation=cv2.INTER_CUBIC)
cv2.imwrite(os.path.join(here, "../assets/plain.jpg"), cv2.resize(im, (760, 1351), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 90])
rgb = cv2.cvtColor(im, cv2.COLOR_BGR2RGB)
mask = segment(np.ascontiguousarray(rgb))
s = (720, 1280); small = cv2.resize(rgb, s, interpolation=cv2.INTER_AREA) / 255.0; ms = cv2.resize(mask, s)
sure, maybe = (ms > .9).astype(np.uint8), (ms > .1).astype(np.uint8)
k = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
tri = np.full(ms.shape, .5); tri[cv2.erode(sure, k(9)) > 0] = 1; tri[cv2.dilate(maybe, k(11)) == 0] = 0
alpha = cv2.resize(estimate_alpha_cf(small, tri), (1080, 1920), interpolation=cv2.INTER_CUBIC).clip(0, 1)
alpha = np.clip((alpha - .12) / .8, 0, 1)
fg = estimate_foreground_ml(rgb / 255.0, alpha)
edge = cv2.dilate((alpha < .98).astype(np.uint8), k(15)) > 0      # lime wall reflected on the rim
g = np.minimum(fg[..., 1], np.maximum(fg[..., 0], fg[..., 2]) * 1.0); fg[..., 1] = np.where(edge, g, fg[..., 1])
out = np.dstack([fg[..., ::-1], alpha]) * 255
cv2.imwrite(os.path.join(here, "person.png"), out.clip(0, 255).astype(np.uint8))
print("ok", (alpha > .5).mean().round(3))
