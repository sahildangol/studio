#!/usr/bin/env python3
"""Pitch v1.6 in three versions, one per kind of client: same design, prices, terms, videos and client list; the topics and examples change (kinds.py).
Usage: python3 build_deck_v16.py finance|consultancy|legal   -> pitch/sahil-dangol-<kind>-videos-v1.6.pdf   (no name = all three)
Built on v1.5 (build_deck_v15.py), plus one "Done for you" video, prices ending in 99, and answers for bigger companies."""
import os, subprocess, sys
sys.dont_write_bytecode = True
HERE16 = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE16); sys.path.insert(0, HERE16)
from kinds import KINDS
import illus, topics
if len(sys.argv) < 2:
    jobs = [subprocess.Popen([sys.executable, __file__, k]) for k in KINDS]
    sys.exit(max(p.wait() for p in jobs))
KIND = sys.argv[1]; V = KINDS[KIND]
illus.K.update(V["art"] or {}); illus.K["frames"] = {n: illus.frame(*f) for n, f in V.get("frames", {}).items()}
if "use" in V["topics"]: illus.K["full"] = {"quality.jpg": V["topics"]["use"]}
src15 = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "build_deck_v15.py")).read()
CUT = 'used = re.findall(r"assets/([\\w.]+)", s[s.index("<body>"):])'
assert src15.count(CUT) == 1 and src15.count("-videos-v1.5.pdf") == 2
HEAD15, TAIL15 = src15.replace("-videos-v1.5.pdf", "-videos-v1.6.pdf").split(CUT)
exec(HEAD15)   # (its own "finance" switch turns on with the same word) gives s (the finished v1.5 html), sub, between, ic, wa

OUT = os.path.abspath(f"../../../../../pitch/sahil-dangol-{V['file']}-videos-v1.6.pdf")

# one video: price lives in pricing.json ("single") too. No PAN/VAT line and no horizontal version (Sahil, 24 Dec)
ONE = wa("Namaste Sahil ji, I want one “Done for you” video, Rs 5,500 TDS included.\nName or company: \nTopic: ")
sub("</style>\n  <style>@font-face", """
/* v1.6 */
.sr .fr{font-size:10.5pt!important} .sr .fr strong{font-size:19.5pt!important}
.p6 .stage{height:184mm!important} .jb{top:131mm} .jb span{height:23mm;gap:1.6mm} .jb .ic{width:30px;height:30px}
.p6 .pr{top:189mm!important;height:72mm!important}
.one{position:absolute;left:17mm;right:17mm;top:264mm;height:13.5mm;border-radius:99px;background:var(--mint);color:var(--deep);display:flex;align-items:center;gap:3mm;padding:0 2.2mm 0 6mm;font-size:10.6pt;font-weight:600} .one b{font-size:12.5pt;font-weight:800} .one strong{margin-left:auto;font-size:16pt;font-weight:800;letter-spacing:-.03em} .one i{width:9mm;height:9mm;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center} .one i .ic{width:18px;height:18px;stroke-width:2.6}
.st3{top:54mm!important} .t4{top:114mm!important} .qa{top:144mm!important;padding:6.5mm 8mm!important;gap:4.6mm 9mm!important}
.tpp{background:#cdeedd!important} .tpp p{color:#29453a} .tp{position:absolute;left:17mm;right:17mm;top:55mm;display:grid;grid-template-columns:repeat(3,1fr);gap:6mm 0;justify-items:center;text-align:center} .tp .ph{width:48.5mm;margin:0 auto;box-shadow:none} .tp b{display:block;font-size:13pt;letter-spacing:-.02em;margin-top:3mm;line-height:1.2} .tp p{font-size:9.6pt;line-height:1.35;margin-top:.6mm;white-space:nowrap}
</style>
  <style>@font-face""")
j = s.index('<span class="pgn">7</span>'); i = s.rindex('<p class="note">', 0, j)
s = s[:i] + f'<a class="one" href="{ONE}"><b>Try one video first</b><span>Done for you, up to 3 minutes</span><strong>Rs 5,500</strong><span>TDS included</span><i>{ic("right")}</i></a>' + s[i:]
sub("Book a month", "Book a plan")
sub('half <span style="white-space:nowrap">mid-month</span>', 'half midway')

# hook engineering is part of Done for you (Sahil, 24 Dec); it shares the script tile so "the other twelve" stays true
sub("<span>Fact-check</span><span>Script</span>", "<span>Fact-check</span><span>Hook engineering</span><span>Script</span>")
sub(ic("pen") + "Script</span>", ic("pen") + "Hook and script</span>")

# the words and pictures of this version. Each states its field (Sahil, 24 Dec)
sub("<title>Sahil Dangol · Explainer videos</title>", f"<title>Sahil Dangol · {V['title']}</title>")
i = s.index("<h1>"); j = s.index("</p>", s.index('<p class="sub1">', i)); s = s[:i] + f'<h1>{V["h1"][0]}<br /><em>{V["h1"][1]}</em></h1>\n<p class="sub1">{V["sub"][0]}<br /><b>{V["sub"][1]}</b>' + s[j:]
sub("Tap to watch.", V["watch"])
i = s.index('<div class="also">'); j = s.index("</div>", i); s = s[:i] + f'<div class="also"><b>{V["chips"][0]}</b>' + "".join(f"<span>{x}</span>" for x in V["chips"][1]) + s[j:]
i = s.index('<div class="u4">'); j = s.index('<div class="lst">', i)
s = s[:i] + '<div class="u4">' + "\n".join(use(k, *u, x) for k, u, x in zip(("users", "case", "heart", "book"), V["uses"], scenes.values())) + "</div>\n" + s[j:]
sub("10,000<br />customers", V["posts"][0]); sub("Saturday<br />money class", V["posts"][1])
if "clients" in V:
    i = s.index('<div class="cl">'); j = s.index('<div class="also">', i)
    s = s[:i] + '<div class="cl">' + "".join(f'<div class="{c}"><span class="sf">{n}</span><p>{x}</p></div>' for c, (n, x) in zip("abc", V["clients"])) + "</div>\n" + s[j:]
tp = V["topics"]   # one page of drawn topic screens; they also replace the finance reels on the cover and "Done for you" where the field has no finished reel
if "left" in tp:
    for n, g in zip(("cover_left", "cover_right", "done_list", "nocamera", "done_scale"), (tp["left"], tp["right"], *tp["fan"])):
        s, c = re.subn(rf'<img src="assets/{n}.jpg"[^>]*>', lambda m: topics.phone(g), s); assert c == 1, n
page = ('<section class="page tpp"><h2 class="abs" style="left:17mm;top:19mm">Your topics, made simple</h2><p class="abs" style="left:17mm;top:42mm;font-size:13pt">' + V["tsub"] + '</p><div class="tp">'
            + "".join(f'<div><span class="ph">{topics.phone(g)}</span><b>{n}</b><p>{x}</p></div>' for g, n, x in tp["page"]) + '</div><p class="note">Examples drawn for this pitch. You choose the topics.</p><span class="pgn">0</span></section>')
# consultancies and law firms see their own topics before our finance reels
k = s.index("</section>") + 10 if tp.get("first") else s.index("</section>", s.index("Our work</h2>")) + 10; s = s[:k] + page + s[k:]
n = iter(range(2, 10)); s = re.sub(r'(<span class="pgn"[^>]*>)\d', lambda m: m[1] + str(next(n)), s)
if "after" in V: sub("assets/after.webp", f"assets/after_{KIND}.webp")

# proof: views say more than followers. @realfinshark on 24 Dec: 3.41M views over 98 videos, best 707.9K, 120.2K likes. Rounded down so it stays true
i = s.index('<div class="nums">'); j = s.index('<div class="clh', i)
s = s[:i] + '<div class="nums"><a href="https://www.tiktok.com/@realfinshark"><span class="sf">3M+</span><p>Views on our TikTok, no ads</p></a><div><span class="sf">700K+</span><p>Views on one explainer</p></div><div><span class="sf">120K</span><p>Likes</p></div></div>\n' + s[j:]
# plain words for people outside video
s = s.replace("Hook title", "Opening title").replace("<span>B-roll</span>", "<span>Extra clips</span>").replace("B-roll, tight pacing", "Extra clips, tight pacing"); assert "B-roll" not in s
sub("Your name or company, and service 1 or 2", V["you"]); sub("You or your expert talks. We make it easy to follow.", V["talks"])
old = quote("First topic: ", safe=""); assert s.count(old) == 1; s = s.replace(old, quote(f"First topic (like “{V['topic']}”): ", safe=""))
sub("No long meetings. You talk to Sahil directly.", "You talk to Sahil directly, from first message to final video.")

# the questions banks, insurers, consultancies and law firms ask first
QA = (("Is the information correct?", "We check official sources and share them. " + V["team"]),
      V["advice"],
      ("How many views will we get?", "No one can promise views. We promise clear videos, on time."),
      V["qa"][0],
      ("Do you need our passwords?", "No. Give us limited access, or we send you the files."),
      V["qa"][1],
      ("Which language?", "Nepali or English, your choice."),
      ("What is not included?", "Filming, events, inbox replies and paid ads."))
between('<div class="qa">', '<div class="end">', '<div class="qa">' + "".join(f"<div><b>{q}</b><p>{x}</p></div>" for q, x in QA) + "</div>\n")
sub("assets/work_right.jpg", "assets/work_right_nologo.jpg")   # same frame, the two company logos covered with plain icons
sub("assets/v10_08.webp", "assets/cover_sharp.webp")   # cover photo, noise cleaned (cover/sharpen.py)
# prices end in 99 (Sahil, 24 Dec); Done for you, 4 videos came down from 21,500. The same numbers live in pricing.json and app/server/test.mjs
for old, new in {"14,500": "14,499", "24,000": "23,999", "33,000": "32,999", "21,500": "19,999", "38,000": "37,999", "53,000": "52,999", "5,500": "5,499"}.items():
    assert s.count("Rs " + old) or s.count(f"<strong>Rs {old}"), old
    s = s.replace("Rs " + old, "Rs " + new).replace(quote("Rs " + old, safe=""), quote("Rs " + new, safe=""))
exec(CUT + TAIL15.replace("if not FIN:", "if FIN:"))   # the dashboard shows the finance one
