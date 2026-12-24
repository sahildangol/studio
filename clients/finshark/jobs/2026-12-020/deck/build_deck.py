#!/usr/bin/env python3
"""Pricing deck v1.1 = v1.0-source.html with new pictures. Prices, terms and links stay exactly as in v1.0.
Usage: python3 build_deck.py   -> pricing-plan-for-you-v1.1.html (self-contained) + .pdf
Every picture in assets/ is used once. Swap a file in assets/ and re-run to change a picture."""
import base64, json, mimetypes, os, re, shutil, subprocess, tempfile
os.chdir(os.path.dirname(os.path.abspath(__file__)))
NAME = "pricing-plan-for-you-v1.1"
s = open("v1.0-source.html").read()
text = lambda h: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", re.sub(r"<style.*?</style>|<svg.*?</svg>", " ", h, flags=re.S)))
v10 = s

def sub(old, new):
    global s
    assert s.count(old) == 1, (s.count(old), old[:90])
    s = s.replace(old, new)

def between(a, b, new):
    """replace from the start of a up to (not including) b"""
    global s
    assert s.count(a) == 1, (s.count(a), a[:90])
    i = s.index(a); j = s.index(b, i)
    s = s[:i] + new + s[j:]

ic = lambda n: f'<svg class="ic"><use href="#{n}" /></svg>'
wave = json.load(open("wave.json"))["bars"]
bars = lambda n=26: "".join(f'<u style="height:{max(8, round(b * 100))}%"></u>' for b in wave[:n])

CSS = """
/* v1.1: one picture per spot, real frames only */
.tilt{position:absolute;width:46mm;border-width:1.6mm;border-radius:7mm;box-shadow:0 0 0 .4mm #4a665a}
.row{gap:5mm;top:61mm} .row>a:nth-child(n){margin-top:0}
.row .ph{box-shadow:0 0 0 .4mm #4a665a}
.g9{position:absolute;left:17mm;right:17mm;top:54mm;display:grid;grid-template-columns:repeat(3,1fr);gap:4.5mm 5mm}
.g9 .pic{height:37mm;border-radius:4.5mm;overflow:hidden;position:relative;background:#f6f7f2;box-shadow:inset 0 0 0 .3mm var(--line)}
.g9 .pic>img.f{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.g9 .pic::after{content:"";position:absolute;inset:0;border-radius:4.5mm;border:.35mm solid var(--line)} .g9 .o .pic::after{border:.9mm solid var(--accent)}
.g9 b{display:flex;align-items:center;gap:2.2mm;font-size:11.5pt;margin-top:2.2mm;line-height:1.2}
.g9 b i{font-style:normal;width:5.6mm;height:5.6mm;border-radius:50%;background:var(--mint);color:var(--deep);display:grid;place-items:center;font-size:8.5pt;font-weight:800} .g9 .o b i{background:var(--accent);color:#fff}
.hlr{position:absolute;background:#7bf02a;opacity:.38;border-radius:.6mm}
.scr{background:#fff!important;padding:5mm 5.5mm;display:flex;flex-direction:column;justify-content:center} .scr p{font-size:10pt;font-weight:600;line-height:1.5} .scr p mark{background:#c9f5a6;color:inherit;border-radius:.8mm;padding:0 .8mm}
.wvb{display:flex;align-items:center;gap:.9mm} .wvb u{flex:1;border-radius:1mm;background:var(--mint)}
.vo{background:var(--deep)!important;padding:7mm 7mm} .vo .wvb{height:100%}
.cvr{background:#fff!important} .cvr img{position:absolute;left:0;top:0;height:100%;width:20.8mm;object-fit:cover} .cvr p{position:absolute;left:24mm;right:3.5mm;top:4.5mm;font-size:7.6pt;font-weight:500;line-height:1.45} .cvr p em{font-style:normal;font-weight:700;color:#2e7d5b;display:block;margin-top:1.4mm}
.pst{background:var(--soft)!important;display:flex;align-items:center;justify-content:center;gap:2.6mm} .pst img{width:24.5mm;height:24.5mm;border-radius:2.4mm;border:.3mm solid #ddd6c9;background:#fff}
.go3{background:var(--mint)!important;display:flex;flex-direction:column;justify-content:center;gap:2mm;padding:0 6mm} .go3 span{display:flex;align-items:center;justify-content:space-between;background:#fff;border-radius:99px;font-size:9.5pt;font-weight:700;padding:1.4mm 1.6mm 1.4mm 4mm;line-height:1.2} .go3 .ic{width:11px;height:11px;padding:3px;border-radius:50%;background:#2e7d5b;color:#fff;stroke-width:3.4;box-sizing:content-box}
.p5 .bf{position:absolute;left:17mm;top:53mm;width:60mm;border-width:1.5mm;border-radius:7mm;aspect-ratio:560/980} .p5 .rec{position:absolute;left:4mm;bottom:4.5mm;display:flex;gap:1.6mm;align-items:center;font-size:9pt;font-weight:800;color:#fff;background:#0c1210;border-radius:99px;padding:1mm 3mm} .p5 .rec i{flex:none;width:2.5mm;height:2.5mm;border-radius:50%;background:#ff4b3a}
.p5 .af{position:absolute;left:106.080mm;top:47.640mm;width:96.429mm} .p5 .to{position:absolute;left:86.5mm;top:97.5mm;width:16mm;height:16mm;border-radius:50%;background:#fff;color:var(--accent);display:grid;place-items:center} .p5 .to .ic{width:30px;height:30px;stroke-width:2.4}
.p5 .ba{position:absolute;top:161mm;width:60mm;text-align:center;font-size:12pt;font-weight:500} .p5 .ba b{font-weight:800;font-size:15pt;margin-right:2.5mm}
.p6 .pr>div:not(.hl){height:47mm;display:flex;flex-direction:column;justify-content:center}
.me{position:absolute;right:17mm;top:22mm;width:25mm;height:25mm;border-radius:50%;object-fit:cover;border:1mm solid var(--mint)}
"""
sub("</style>\n  <style>@font-face", CSS + "</style>\n  <style>@font-face")

# 1 cover: phones show two reels with no face, so his portrait is the only one
sub('<img class="fp" src="assets/v10_09.webp" style="left:1mm;top:160mm;width:52mm" alt="" />',
    '<span class="ph tilt" style="left:12mm;top:160mm;transform:rotate(-5deg)"><img src="assets/cover_left.jpg" alt="Health insurance reel" /></span>')
sub('<img class="fp" src="assets/v10_10.webp" style="right:0mm;top:112mm;width:54mm" alt="" />',
    '<span class="ph tilt" style="right:12mm;top:112mm;transform:rotate(5deg)"><img src="assets/cover_right.jpg" alt="Gold price reel" /></span>')

# 2 quality: insurance reel, no company logos
sub("From our right shares reel. Watch it on the next page.", "From our reel on insurance IPOs.")
sub("assets/v10_11.jpg", "assets/quality.jpg")
sub("You see which insurers, not just hear the names", "You see the idea, not just hear the words")
P = {"title": (123.4, 78.7, "r"), "person": (128.0, 129.6, "r"), "graphics": (71.0, 100.1, "l"), "words": (77.6, 166.3, "l")}
lines = "".join(f'<path d="M{154 if side == "r" else 56} {y}H{x}" stroke="#15171c" stroke-width=".45"/><circle cx="{x}" cy="{y}" r="1.7" fill="#e8552f" stroke="#fff" stroke-width=".6"/>' for x, y, side in P.values())
between('<path d="M154 71.6H139.9"', "</svg>", lines)
for old, k in (("64.6364mm", "title"), ("139.606mm", "graphics"), ("115.03999999999999mm", "person"), ("165.9972mm", "words")):
    sub(f"top:{old}", f"top:{P[k][1] - 3.4:.1f}mm")

# 3 our work: same four links, four different pictures, straight row
sub('<img class=z src="assets/v10_12.jpg" alt="" /><span class="bar"></span>', '<img src="assets/work_story.jpg" alt="" />')
for a, b in (("13", "soaltee"), ("14", "levels"), ("15", "right")):
    sub(f'<img src="assets/v10_{a}.jpg" alt="" /><span class="bar"></span>', f'<img src="assets/work_{b}.jpg" alt="" />')
between('<svg class="orb"', "<h2", "")

# 4 nine steps: a real piece of each step
def cell(n, name, pic, cls="", orange=False):
    return f'<div class="{"o" if orange else ""}"><div class="pic {cls}">{pic}</div><b><i>{n}</i>{name}</b></div>'
f = lambda n: f'<img class="f" src="assets/{n}.jpg" alt="" />'
grid = '<div class="g9">' + "".join([
    cell(1, "Plan", f("step_plan")),
    cell(2, "Research", f("step_research") + '<span class="hlr" style="left:22.5%;top:51.6%;width:51.5%;height:5.6%"></span>'),
    cell(3, "Script", "<p>Bank ya wallet bata tapai le napathai paisa gayo bhane, yo char ank yaad garnuhos: <mark>1247</mark></p>", "scr"),
    cell(4, "Voiceover", f'<div class="wvb">{bars()}</div>', "vo"),
    cell(5, "Edit &amp; graphics", f("step_edit"), orange=True),
    cell(6, "Sound &amp; subtitles", f("step_sound"), orange=True),
    cell(7, "Cover &amp; caption", '<img src="assets/step_cover.jpg" alt="" /><p>Eutai market, eutai din. Kasaile loss, kasaile profit. Kasari?<em>#NEPSE #NEPSEFiles</em></p>', "cvr", True),
    cell(8, "Graphic posts", '<img src="assets/post_a.jpg" alt="" /><img src="assets/post_b.jpg" alt="" />', "pst"),
    cell(9, "Posting", "".join(f"<span>{p}{ic('check')}</span>" for p in ("Instagram", "Facebook", "TikTok")), "go3"),
]) + "</div>"
between('<svg class="lines" viewBox="0 0 210 297" width="210mm" height="297mm" fill="none"><circle cx="105" cy="132"', '<div class="both">', grid + "\n")

# 5 edit: the same photo twice, same size. Pictures come from page5/ (cutout.py, after.html, render.sh);
#   the photo is a frame of finished reel 006, never a raw recording (skills/edit-look.md)
stage = f'''<span class="ph bf"><img src="assets/plain.jpg" alt="Before: the plain video" /><span class="rec"><i></i>REC</span></span>
<span class="to">{ic("right")}</span>
<img class="af" src="assets/after.webp" alt="After: the same video with title, graphics, subtitles and sound" />
<span class="ba" style="left:17mm"><b>Before</b>You record</span><span class="ba" style="left:124.300mm"><b>After</b>You post</span></div>
'''
between('<img class="hero5"', '<div class="c4">', stage)

# 6 done for you: a reel made without a camera
sub('assets/v10_17.jpg', 'assets/nocamera.jpg')

# 7 start: the person they will talk to
sub("You talk to Sahil directly.</p>", 'You talk to Sahil directly.</p><img class="me" src="assets/sahil.jpg" alt="Sahil Dangol" />')

# checks: money, numbers and links are the same as v1.0; every picture used once
for pat in (r"Rs [\d,]+", r'href="(https?:[^"]+|mailto:[^"]+)"'):
    assert re.findall(pat, s) == re.findall(pat, v10), pat
body = s[s.index("<body>"):]
used = re.findall(r"assets/([\w.]+)", body)
assert len(used) == len(set(used)), sorted(u for u in used if used.count(u) > 1)
css_used = set(re.findall(r"assets/([\w.]+)", s))
print("pictures:", len(used), "| not used:", sorted(set(os.listdir("assets")) - css_used))
s = s.replace(".sx .nt{height:26.3mm;border-radius:2mm;background:#fff url(assets/v10_01.jpg) 0 0/100% auto no-repeat}", "")
s = re.sub(r"assets/([\w.]+)", lambda m: f"data:{mimetypes.guess_type(m[1])[0] or 'font/woff2'};base64," + base64.b64encode(open(m[0], "rb").read()).decode(), s)
open(NAME + ".html", "w").write(s)
prof = tempfile.mkdtemp()
subprocess.run(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless", "--disable-gpu", f"--user-data-dir={prof}", "--no-pdf-header-footer", "--virtual-time-budget=8000", f"--print-to-pdf={NAME}.pdf", f"file://{os.getcwd()}/{NAME}.html"], stderr=subprocess.DEVNULL, check=True, timeout=90)
shutil.rmtree(prof, ignore_errors=True)
print(NAME + ".pdf", round(os.path.getsize(NAME + ".pdf") / 1e6, 1), "MB")
