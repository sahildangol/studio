"""Clean cover photo for v1.6: frame.png + the cut-out edge of ../assets/v10_08.webp -> ../assets/cover_sharp.webp. Usage: python3 cover/sharpen.py
Video noise removed first, then a light touch on eyes, hair and cloth. Skin and mouth get no sharpening: it made the teeth jagged (Sahil, 24 Dec)."""
import os, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
CLEAN, SHARP = 2.0, .55
MOUTH = (450, 610, 650, 710)          # px in the 1080x1620 photo
t = tempfile.mkdtemp() + "/c.png"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "frame.png", "-vf", f"crop=1080:1620:0:0,format=yuv444p,nlmeans=s={CLEAN}:p=5:pc=7:r=13", t], check=True)
im = lambda x: Image.fromarray(np.clip(x, 0, 255).astype("uint8"))
g = lambda x, r: np.array(im(x).filter(ImageFilter.GaussianBlur(r))).astype(float)
cut = Image.open("../assets/v10_08.webp").convert("RGBA"); A = cut.getchannel("A")
rgb = np.array(Image.open(t).convert("RGB")).astype(float)
# the round mark on the cheek (it is in the video frame): colour flows in from the skin around it
cx, cy, rx, ry, pad = 401, 578, 27, 25, 60
x0, y0 = cx - pad, cy - pad; box = rgb[y0:cy + pad, x0:cx + pad].copy()
yy, xx = np.mgrid[-pad:pad, -pad:pad]; hole = (xx / rx) ** 2 + (yy / ry) ** 2 < 1
low = np.stack([g(rgb[..., c], 4)[y0:cy + pad, x0:cx + pad] for c in range(3)], -1); fill = low.copy(); fill[hole] = low[~hole].mean(0)
for _ in range(4000): fill[1:-1, 1:-1] = np.where(hole[1:-1, 1:-1, None], (fill[:-2, 1:-1] + fill[2:, 1:-1] + fill[1:-1, :-2] + fill[1:-1, 2:]) / 4, fill[1:-1, 1:-1])
tex = np.random.default_rng(1).normal(0, 1.2, hole.shape + (1,))      # a trace of grain, so it is not flat
w = np.array(im(hole * 255.).filter(ImageFilter.GaussianBlur(4))).astype(float)[..., None] / 255.
rgb[y0:cy + pad, x0:cx + pad] = box * (1 - w) + (fill + tex) * w
Y = rgb @ [.299, .587, .114]
fine = Y - g(Y, 1.6)
detail = np.clip((g(np.abs(fine) * 20, 3) / 20 - 1) / 2.5, 0, 1)       # 0 on skin, 1 on eyes, hair, knit
m = Image.new("L", A.size, 255); ImageDraw.Draw(m).ellipse(MOUTH, fill=0)
keep = np.array(m.filter(ImageFilter.GaussianBlur(12))) / 255.
rgb = rgb + (np.clip(fine * SHARP * detail, -14, 8) * keep)[..., None]
inner = (np.array(A.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(2))) / 255.)[..., None]
out = rgb * inner + np.array(cut.convert("RGB")) * (1 - inner)          # the edge stays as cut in cover.py
Image.fromarray(np.dstack([np.clip(out, 0, 255).astype("uint8"), np.array(A)])).save("../assets/cover_sharp.webp", quality=95, method=6)
