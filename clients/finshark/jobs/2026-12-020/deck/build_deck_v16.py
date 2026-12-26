#!/usr/bin/env python3
"""The pitch in three versions, one per kind of client: same design, prices, terms, videos and client list; the topics and examples change (kinds.py).
Usage: python3 build_deck_v16.py finance|consultancy|legal   -> pitch/Sahil Dangol - <Field> Video Proposal.pdf   (no name = all three)
Clients get these files as they are: no version numbers or short codes in the file name (Sahil, 24 Dec). Photos of Sahil: stills/stills.py.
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

OUT = os.path.abspath(f"../../../../../pitch/Sahil Dangol - {V['file']} Video Proposal.pdf")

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
.top b{font-size:10.5pt!important} .pls{margin:2.6mm 0 1.6mm!important;padding:0!important}
/* two whole screens instead of three overlapping ones */
.we .ph{width:30mm!important;transform:none!important} .we .f1{right:37.5mm!important;top:7mm!important} .we .f2{right:4.5mm!important;top:12.5mm!important}
/* your first month */
.mo{position:absolute;left:17mm;right:17mm;top:54mm;display:grid;gap:3mm} .mo .st{display:flex;align-items:center;gap:3mm;height:11mm;border-radius:99px;background:#fff;box-shadow:inset 0 0 0 .35mm var(--line);padding:0 5mm 0 2mm;font-size:10.8pt} .mo .st i{width:7.4mm;height:7.4mm;border-radius:50%;background:var(--deep);color:var(--mint);display:grid;place-items:center} .mo .st .ic{width:16px;height:16px} .mo .st b{font-weight:800}
.wk4{display:grid;grid-template-columns:25mm 1fr 1fr;gap:3mm;height:31mm} .wk4>span:first-child{border-radius:5mm;display:flex;flex-direction:column;justify-content:center;align-items:center;font-size:10pt;font-weight:700;line-height:1.1} .wk4>span:first-child .sf{font-size:27pt;line-height:1.05}
.wk4 .v{border-radius:5mm;background:#fff;box-shadow:inset 0 0 0 .35mm var(--line);display:flex;align-items:center;gap:4mm;padding:0 4mm 0 3mm;overflow:hidden} .wk4 .t{flex:none;width:14.6mm;height:26mm;border-radius:2.6mm;overflow:hidden;box-shadow:0 0 0 .7mm #0c1210} .wk4 b{display:block;font-size:12pt;line-height:1.2;letter-spacing:-.015em;font-weight:800;text-wrap:balance} .wk4 small{display:inline-block;margin-top:2mm;font-size:9pt;font-weight:700;color:var(--accent)}
.wk4>span:first-child{background:var(--deep);color:#fff} .wk4>span:first-child .sf{color:var(--mint)}
/* one accent colour: the twelve jobs share one calm tile */
.jb span{background:#22392f!important;color:#fff!important} .jb .ic{color:var(--mint)}
.fc{position:absolute;left:0;right:0;bottom:0;height:71mm;background:var(--deep);color:#fff;padding:8mm 17mm 0} .fc .sf{font-size:21pt} .fc .sf em{font-style:normal;color:var(--mint)} .fc ol{list-style:none;display:grid;grid-template-columns:repeat(3,1fr);gap:6mm;margin:4.5mm 0 0;padding:0} .fc li{display:flex;gap:3mm;align-items:center;font-size:11pt;font-weight:600;line-height:1.3} .fc li i{flex:none;font-style:normal;width:8mm;height:8mm;border-radius:50%;background:var(--mint);color:var(--deep);display:grid;place-items:center;font-size:10.5pt;font-weight:800}
.fc .also{position:static!important;margin-top:5mm;flex-wrap:wrap;gap:1.8mm} .fc .also b{font-size:10.5pt!important;width:100%;margin-bottom:.5mm} .fc .also span{font-size:9.6pt!important}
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
s = re.sub(r'<span class="ph f3">.*?</span>', "", s, count=1, flags=re.S)   # "Done for you": two whole screens
# the example month: shows what the recommended plan looks like in this field, and how the facts are kept right
sub('<div class="top"><span class="sf">Sahil Dangol</span></div>', '<div class="top"><span class="sf">Sahil Dangol</span><b>Video proposal</b></div>')
vid = lambda g, q, who: f'<span class="v"><span class="t">{topics.phone(g)}</span><span><b>{q}</b><small>{who}</small></span></span>'
weeks = "".join(f'<div class="wk4"><span>Week<span class="sf">{w + 1}</span></span>{vid(*V["month"][1][2 * w])}{vid(*V["month"][1][2 * w + 1])}</div>' for w in range(4))
month = (f'<section class="page"><h2 class="abs" style="left:17mm;top:19mm">Your first month</h2><p class="abs" style="left:17mm;top:42mm;color:var(--muted);font-size:13pt">{V["month"][0]}</p><div class="mo">'
    f'<div class="st"><i>{ic("chat")}</i><span><b>Topic call.</b> We choose the 8 topics together.</span></div>{weeks}<div class="st"><i>{ic("file")}</i><span><b>Monthly recap,</b> 4 graphic posts, and the plan for next month.</span></div></div>'
    f'<div class="fc"><span class="sf">Checked before <em>{V.get("see", "your clients" if KIND == "legal" else "your customers")} see it</em></span><ol><li><i>1</i>We read the official source</li><li><i>2</i>You get it with the script</li><li><i>3</i>Your team approves, then we make it</li></ol>'
    f'<div class="also"><b>Where we check</b>{"".join(f"<span>{x}</span>" for x in V["src"])}</div></div><span class="pgn" style="color:var(--dim)">0</span></section>')
k = s.rindex("<section", 0, s.index("Start with one message")); s = s[:k] + month + s[k:]
n = iter(range(2, 11)); s = re.sub(r'(<span class="pgn"[^>]*>)\d', lambda m: m[1] + str(next(n)), s)
if "after" in V: sub("assets/after.webp", f"assets/after_{KIND}.webp")

# proof: views say more than followers. @realfinshark on 24 Dec: 3.41M views over 98 videos, best 707.9K, 120.2K likes. Rounded down so it stays true
i = s.index('<div class="nums">'); j = s.index('<div class="clh', i)
s = s[:i] + '<div class="nums"><a href="https://www.tiktok.com/@realfinshark"><span class="sf">3M+</span><p>Views on our TikTok, no ads</p></a><div><span class="sf">700K+</span><p>Views on our top explainer</p></div><div><span class="sf">120K</span><p>Likes</p></div></div>\n' + s[j:]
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
# Sahil's own stills: natural smile, eyes open, never mid-word (Sahil, 24 Dec); made by stills/stills.py
sub("assets/work_story.jpg", "assets/work_intro.jpg"); sub("assets/work_right.jpg", "assets/work_rightshare.jpg")
if KIND == "finance": sub("assets/quality.jpg", "assets/ipo.jpg")
sub("assets/v10_08.webp", "assets/cover_sharp.webp")   # cover photo, noise cleaned (cover/sharpen.py)
# prices end in 99 (Sahil, 24 Dec); Done for you, 4 videos came down from 21,500. The same numbers live in pricing.json and app/server/test.mjs
for old, new in {"14,500": "14,499", "24,000": "23,999", "33,000": "32,999", "21,500": "19,999", "38,000": "37,999", "53,000": "52,999", "5,500": "5,499"}.items():
    assert s.count("Rs " + old) or s.count(f"<strong>Rs {old}"), old
    s = s.replace("Rs " + old, "Rs " + new).replace(quote("Rs " + old, safe=""), quote("Rs " + new, safe=""))
exec(CUT + TAIL15.replace("if not FIN:", "if FIN:"))   # the dashboard shows the finance one
