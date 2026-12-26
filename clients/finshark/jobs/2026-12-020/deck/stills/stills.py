#!/usr/bin/env python3
"""The three stills with Sahil's face, picked for a natural smile and open eyes, never mid-word (Sahil, 24 Dec). Usage: engine/.venv/bin/python stills/stills.py
intro.png = pitch video footage at 117.00 s -> ../assets/work_intro.jpg; right.png = reel 002, last frames -> ../assets/work_rightshare.jpg (title, plain icons and
caption drawn again, no company logos); reel 003 at 3.5 s -> ../assets/ipo.jpg. New still? Score the frames for mouth, eyes and sharpness first, then look."""
import base64, os, subprocess, sys, tempfile
import cv2, numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__))); R = os.path.abspath("../../../../../..")
sys.path.insert(0, R + "/engine/scripts")
from person_matte import segment
F = "".join(f"@font-face{{font-family:Pop;font-weight:{w};src:url({R}/engine/brand/typography/Poppins-{n}.ttf)}}" for w, n in ((900, "Black"), (800, "ExtraBold"), (700, "Bold"), (500, "Medium")))
T = tempfile.mkdtemp()
uri = lambda im: "data:image/png;base64," + base64.b64encode(cv2.imencode(".png", im)[1]).decode()
clean = lambda im: cv2.fastNlMeansDenoisingColored(im, None, 2, 2, 5, 15)
def heal(im, x, y, rx, ry):      # a mark on the wall, chair or skin: colour flows in from around it, soft edge
    m = np.zeros(im.shape[:2], np.uint8); cv2.ellipse(m, (x, y), (rx, ry), 0, 0, 360, 255, -1)
    a = cv2.GaussianBlur(m, (0, 0), 3)[..., None] / 255.
    return (im * (1 - a) + cv2.inpaint(im, cv2.dilate(m, np.ones((7, 7), np.uint8)), 6, cv2.INPAINT_TELEA) * a).astype(np.uint8)
def shoot(body, name, q=92):     # 1080 x 1920 page -> 900 x 1600 jpg
    open(f"{T}/p.html", "w").write(f'<!doctype html><meta charset="utf-8"><style>{F}*{{margin:0;box-sizing:border-box}}body{{width:1080px;height:1920px;position:relative;overflow:hidden;font-family:Pop;color:#15171c}}img,.a{{position:absolute}}</style>{body}')
    subprocess.run(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless", "--disable-gpu", f"--user-data-dir={T}/c", "--hide-scrollbars", "--allow-file-access-from-files", "--window-size=1080,1920", "--virtual-time-budget=3000", f"--screenshot={T}/s.png", f"file://{T}/p.html"], stderr=subprocess.DEVNULL, check=True, timeout=90)
    cv2.imwrite(f"../assets/{name}", cv2.resize(cv2.imread(f"{T}/s.png")[:1920], (900, 1600), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, q]); print(name)
# intro: straight posture, both hands in, eyes to camera
im = cv2.imread("intro.png"); w = 1000; h = w * 16 // 9; x = 178; y = 60
im = clean(im)[y:y + h, x:x + w]; im = heal(cv2.resize(im, (1080, 1920), interpolation=cv2.INTER_CUBIC), 397, 770, 21, 18)
shoot(f'<img src="{uri(im)}" style="inset:0;width:1080px;height:1920px"><div class="a" style="left:214px;top:1172px;width:652px;height:206px;background:#fff;border-radius:34px;box-shadow:0 16px 40px rgba(10,25,18,.28);padding:36px 44px 0 78px"><i class="a" style="left:42px;top:40px;width:9px;height:126px;border-radius:9px;background:#ffc93c"></i>'
      '<b style="display:block;font-weight:800;font-size:72px;line-height:1;letter-spacing:-.03em">Sahil Dangol</b><span style="display:block;font-weight:500;font-size:39px;line-height:1;margin-top:22px;color:#59605c">10+ years in content</span></div>', "work_intro.jpg")
# right shares: the reel's own hook layout on its smiling last frame
im = clean(cv2.imread("right.png"))
def patch(im, x, y, r, dx, dy):  # covers a sticker on the dark chair with chair from beside it
    m = np.zeros(im.shape[:2], np.float32); cv2.circle(m, (x, y), r, 1, -1); m = cv2.GaussianBlur(m, (0, 0), 2.5)[..., None]
    return (im * (1 - m) + np.roll(im, (-dy, -dx), (0, 1)) * m).astype(np.uint8)
for x, y, q in ((765, 945, 19), (814, 980, 25), (868, 1010, 25)): im = patch(im, x, y, q, 0 if q > 19 else 46, 66 if q > 19 else -14)
m = cv2.resize(segment(np.ascontiguousarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB))).astype(np.float32), (1080, 1920)); m = np.clip((cv2.GaussianBlur(m, (0, 0), 1.6) - .35) / .4, 0, 1); m[900:] = 0
me = np.dstack([im, (m * 255).astype(np.uint8)])
ring = 'width:200px;height:200px;border-radius:50%;background:#fff;box-shadow:0 0 0 6px #15171c,0 14px 30px rgba(10,25,18,.3);display:grid;place-items:center'
svg = lambda d: f'<svg width="112" height="112" viewBox="0 0 24 24" fill="none" stroke="#2f9e12" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{d}</svg>'
shoot(f'<img src="{uri(im)}" style="inset:0"><b class="a" style="left:0;right:0;top:92px;text-align:center;font-weight:900;font-size:312px;line-height:1;letter-spacing:-.02em;color:#fff;text-shadow:0 8px 26px rgba(20,30,10,.3)">RIGHT</b><img src="{uri(me)}" style="inset:0">'
      f'<div class="a" style="left:58px;top:1010px;{ring}">{svg("<path d=&quot;M4 4v16h16M7.5 14.5l4-4 3 3 5-6&quot;/>".replace("&quot;", chr(34)))}</div><div class="a" style="right:58px;top:1010px;{ring}">{svg("<path d=&quot;M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6&quot;/>".replace("&quot;", chr(34)))}</div>'
      '<div class="a" style="left:0;right:0;top:1318px;text-align:center"><span style="display:inline-block;background:#f8f9f4;border-radius:24px;padding:22px 44px 24px;font-weight:900;font-size:72px;line-height:1;letter-spacing:-.02em;box-shadow:0 12px 30px rgba(10,25,18,.3)"><span style="color:#2f9e12">right</span> share</span></div>', "work_rightshare.jpg")
# IPO reel, as posted
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "3.5", "-i", "../../../2026-12-003/output/final.mp4", "-frames:v", "1", "-vf", "scale=810:-2", "-q:v", "3", "../assets/ipo.jpg"], check=True); print("ipo.jpg")
