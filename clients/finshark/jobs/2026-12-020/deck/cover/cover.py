"""Cover photo -> ../assets/v10_08.webp (1080x1620). Usage: python3 cover.py
frame.png = frame 34 of the finished pitch reel (full 1080 px); shape.webp = the first cut-out (person + chair, 720 px), used as a guide;
person.png = person mask from cutout.swift. The wall is one even yellow-green, so the edge is cut by colour: true soft hair, no wall tint."""
import os
from PIL import Image, ImageFilter
import numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
W, H = 1080, 1620
F = Image.open("frame.png").convert("RGB").crop((0, 0, W, H)); C = np.array(F).astype(float)
im = lambda a: Image.fromarray(np.clip(a, 0, 255).astype("uint8"))
def blur(x, r):   # float blur, one or three channels
    if x.ndim == 3: return np.stack([blur(x[..., c], r) for c in range(3)], -1)
    for ax in (0, 1, 0, 1):
        p = np.cumsum(np.pad(x, [(r + 1, r) if k == ax else (0, 0) for k in (0, 1)], mode="edge"), ax); n = p.shape[ax]
        x = (np.take(p, range(2 * r + 1, n), ax) - np.take(p, range(0, n - 2 * r - 1), ax)) / (2 * r + 1)
    return x
guide = Image.open("shape.webp").getchannel("A").resize((W, H), Image.LANCZOS)
person = Image.open("person.png").convert("L").resize((1080, 1920), Image.LANCZOS).crop((0, 0, W, H))
g = np.maximum(np.array(guide), np.array(person)) / 255.
solid = im((g > .5) * 255).filter(ImageFilter.MedianFilter(9))
inside = np.array(solid.filter(ImageFilter.MinFilter(25))) > 0
key = C[..., 1] - C[..., 2]                                     # wall ~110, hair and chair ~12, skin ~50, shirt ~10
yy, xx = np.mgrid[0:H, 0:W]
Y = C @ [.299, .587, .114]
gap = (key > 26) & (C[..., 1] > C[..., 0] * .84) & (yy < 600)       # wall seen through the curls (skin is far redder)
inside &= ~np.array(im(gap * 255).filter(ImageFilter.MaxFilter(7))).astype(bool)
near = np.array(solid.filter(ImageFilter.MaxFilter(31))) > 0
wall = (~np.array(solid.filter(ImageFilter.MaxFilter(9))).astype(bool)) & (key > 85)
def spread(x, m):   # carry colours from the known area m outward
    out, have = np.zeros_like(x), np.zeros(m.shape, bool)
    for r in (3, 6, 12, 24, 60):
        w = blur(m.astype(float), r); ok = (w > .02) & ~have
        v = blur(x * m[..., None], r) / np.maximum(w, 1e-6)[..., None]; out[ok] = v[ok]; have |= ok
    return out, have
Wc, hw = spread(C, wall); Fc, hf = spread(C, inside)
kw, kf = Wc[..., 1] - Wc[..., 2], Fc[..., 1] - Fc[..., 2]
a = np.clip((kw - key) / np.maximum(kw - kf, 25), 0, 1)
Yw, Yf = Wc @ [.299, .587, .114], Fc @ [.299, .587, .114]
hair = (Yf < 95) & (yy < 590)                                    # dark on bright: brightness has full detail, video colour does not
a = np.where(hair, np.clip((Yw - Y) / np.maximum(Yw - Yf, 40), 0, 1), blur(a, 1))
a = np.clip((a - .1) / .82, 0, 1)
chair = (yy >= 590) & (Yf < 95)
a = np.where(chair, np.clip((blur((blur(key, 1) < 88).astype(float), 3) - .42) / .3, 0, 1), a)
soft = np.clip((blur(np.array(solid) / 255., 2) - .35) / .4, 0, 1)      # where the wall is not behind the edge (screen, curtain): smooth guide shape
other = ((xx < 335) & (yy > 690) & (yy < 940)) | ((xx < 60) & (yy > 640)) | ~hw | ~hf
a = np.where(other, soft, a)
a = np.where(inside, 1, np.where(near, a, 0))
a = np.where((yy > 560) & ~np.array(solid.filter(ImageFilter.MaxFilter(9))).astype(bool), 0, a)     # marks on the wall
a = np.where((xx < 200) & (yy > 880) & (yy < 930) & (Y < 115), 0, a)                 # foot of the screen above the shoulder
a = np.where((yy > 666) & (yy < 694) & (xx < 334 + (693 - yy)), 0, a)                # wall between ear and chair
rgb = np.array(F.filter(ImageFilter.UnsharpMask(1.5, 55, 3))).astype(float)      # light sharpening; more looks harsh on skin
clean = np.clip((C - (1 - a[..., None]) * Wc) / np.maximum(a, .25)[..., None], 0, 255)   # take the wall colour out of soft edge pixels
clean = np.where((a < .3)[..., None], Fc, clean)
e = np.clip((1 - blur(inside.astype(float), 2)) * 1.0, 0, 1)[..., None]
clean = np.where((hair & ~inside)[..., None], np.minimum(clean, Fc * 1.25 + 14), clean)     # no yellow in the hair
over = np.maximum(clean[..., 1] - clean[..., 2] - np.maximum(kf, 12) - 8, 0) * (e[..., 0] > .2)      # leftover tint
clean = clean - np.stack([over * .8, over, over * 0], -1)
out = np.where(inside[..., None], rgb, clean)
im(np.dstack([out, a * 255])).save("../assets/v10_08.webp", quality=95, method=6)
