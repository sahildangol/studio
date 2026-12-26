#!/usr/bin/env python3
"""Pitch v1.5 = v1.1 (build_deck.py) + one "Not just social media" page + the v1.4 prices.
Usage: python3 build_deck_v15.py   -> pitch/sahil-dangol-explainer-videos-v1.5.pdf"""
import os, re, sys
sys.dont_write_bytecode = True
import illus
from urllib.parse import quote
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "build_deck.py")).read()
exec(src[:src.index("# checks:")])   # gives s (v1.1 html), sub, between, ic
FIN = "finance" in sys.argv   # `build_deck_v15.py finance` makes a finance-only version; not in use (Sahil, 24 Dec)
OUT = os.path.abspath(f"../../../../../pitch/sahil-dangol-{'finance' if FIN else 'explainer'}-videos-v1.5.pdf")
wa = lambda t: "https://wa.me/9779762415667?text=" + quote(t, safe="")
PITCH_VIDEO = "https://drive.google.com/file/d/1LQLEa2gtjGHbLM4pHXgQID2oKwDl9n5s/view"   # new Drive link? change it here and re-run
HELLO = wa("Namaste Sahil ji, I saw your explainers. Our company: ")

sub("<title>Sahil Dangol · Reel plans</title>", "<title>Sahil Dangol · Explainer videos</title>")
sub("</style>\n  <style>@font-face", """
/* v1.5 */
.u4{position:absolute;left:17mm;right:17mm;top:55mm;display:grid;grid-template-columns:1fr 1fr;gap:5mm}
.u4>div{background:#fff;border:.3mm solid var(--line);border-radius:7mm;height:88mm;padding:4mm;display:flex;flex-direction:column}
.u4 .im{height:53mm;border-radius:4.5mm;overflow:hidden;position:relative;background:#f8f9f4;box-shadow:inset 0 0 0 .3mm var(--line)} .u4 .im img{width:100%;height:100%;object-fit:cover;display:block}
.u4 .tg{display:flex;align-items:center;gap:2mm;font-size:10pt;font-weight:800;color:var(--accent);margin:5mm 2mm 0} .u4 .tg .ic{width:17px;height:17px}
.u4 b.q{font-size:14.5pt;letter-spacing:-.02em;line-height:1.2;margin:1.6mm 2mm 0} .u4 p{font-size:9.6pt;color:var(--muted);line-height:1.35;margin:1.2mm 2mm 0}
.lst{position:absolute;left:0;right:0;bottom:0;height:52mm;background:var(--deep);color:#fff;display:flex;align-items:center;justify-content:center;text-align:center} .lst .sf{font-size:28pt;line-height:1.2} .lst .em{color:var(--mint)}
.row{top:56mm} .row>a:nth-child(1){margin-top:4mm} .row>a:nth-child(2){margin-top:17mm} .row>a:nth-child(3){margin-top:0} .row>a:nth-child(4){margin-top:13mm} .nums{top:171mm} .clh{top:202mm} .cl{top:216mm} .cl>div{height:37mm} .also{position:absolute;left:17mm;right:17mm;top:262mm;display:flex;align-items:center;gap:2mm;color:#fff} .also b{font-size:11.5pt;margin-right:2mm} .also span{border:.4mm solid var(--mint);color:var(--mint);border-radius:99px;font-size:10.2pt;font-weight:700;line-height:1;padding:2mm 3.4mm}
.flow{position:absolute;left:17mm;right:17mm;top:54mm;display:grid;grid-template-columns:repeat(3,50mm);column-gap:13mm;row-gap:8.5mm}
.flow .s{position:relative} .flow .s.w{grid-column:span 2} .flow .bx{height:36mm;border-radius:4.5mm;overflow:hidden;position:relative;background:#fff;box-shadow:0 0 0 .35mm var(--line)} .flow .e .bx{box-shadow:0 0 0 .8mm var(--accent)}
.flow .bx>img{width:100%;height:100%;object-fit:cover;object-position:50% 0;display:block}
.flow .s>b{display:flex;align-items:center;gap:2mm;font-size:11.5pt;margin-top:2.4mm;line-height:1.2} .flow .s>b i{font-style:normal;width:6mm;height:6mm;border-radius:50%;background:var(--deep);color:#fff;display:grid;place-items:center;font-size:8.8pt;font-weight:800} .flow .e>b i{background:var(--accent)}
.flow .ar{position:absolute;left:52.5mm;top:14mm;width:8mm;height:8mm;color:var(--deep);display:grid;place-items:center} .flow .ar .ic{width:26px;height:26px;stroke-width:2.4}
.w .bx{box-shadow:none}
.gb{position:absolute;left:0;right:0;bottom:0;height:78mm;background:var(--deep);color:#fff;padding:0 17mm 7mm;display:grid;grid-template-columns:1fr 37mm 37mm 37mm;gap:5mm;align-items:center} .gb .sf{font-size:19pt;line-height:1.12} .gb em{font-style:normal;color:var(--mint)} .gb p{font-size:10pt;color:var(--dim);margin-top:3mm} .gb b{display:block;text-align:center;font-size:10.5pt;margin-top:3mm}
.flow .il{width:100%;height:100%;display:block}
.gp{height:48mm;border-radius:3.5mm;padding:4mm;display:flex;flex-direction:column;color:var(--deep)} .gp strong{font-size:14pt;letter-spacing:-.025em;line-height:1.12;margin-top:auto} .gp small{font-size:7.6pt;font-weight:700;margin-top:3mm;opacity:.75} .gp svg{width:31mm;height:19mm;margin:-1mm -1mm 0} .g1{background:var(--accent);color:#fff} .g2{background:var(--mint)} .g3{background:#fff}
.u4 .im .il{position:absolute;inset:0;width:100%;height:100%;display:block}
.brd{position:absolute;left:12mm;right:12mm;top:4mm;height:33mm;background:#1f4a3b;border:1.4mm solid #b98a56;border-radius:1.6mm;color:#fff;padding:3mm 4mm} .brd strong{font-size:14pt;letter-spacing:-.02em} .gr1{position:absolute;right:4mm;bottom:2mm;display:flex;gap:2.4mm;align-items:flex-end} .gr1 span{font-size:6.6pt;font-weight:700;text-align:center} .gr1 u{display:block;width:8.5mm;border-radius:.8mm .8mm 0 0;background:var(--mint);margin-bottom:.8mm} .gr1 span:last-child u{background:#ffd23f}
.you{position:absolute;left:17mm;top:55mm;width:50mm;height:73mm;border-radius:7mm;background:var(--accent);padding:6mm;display:flex;flex-direction:column} .you .k,.we .k{font-size:12pt;font-weight:700} .you .sf,.we .sf{font-size:26pt;line-height:1.03;margin-top:1mm} .you .okb{margin-top:auto;margin-bottom:3mm;justify-content:center;padding:3.4mm 0;position:relative} .okb .cur{position:absolute;right:-1mm;bottom:-8mm;width:12mm}
.nx{position:absolute;left:62.5mm;top:85mm;width:14mm;height:14mm;border-radius:50%;background:#fff;color:var(--accent);display:grid;place-items:center;z-index:3} .nx .ic{width:28px;height:28px;stroke-width:2.6}
.we{position:absolute;left:72mm;right:17mm;top:55mm;height:73mm;border-radius:7mm;background:var(--mint);color:var(--deep);padding:6mm 0 0 9mm;overflow:hidden} .p6 .stage .we p{color:#29453a;font-size:9.8pt;font-weight:600;margin-top:4mm}
.we .sf{font-size:21.5pt} .we .ph{position:absolute;width:32mm;border-width:1.4mm;border-radius:5.5mm} .we .f1{right:37mm;top:19mm;transform:rotate(-7deg)} .we .f3{right:4mm;top:19mm;transform:rotate(7deg)} .we .f2{right:20.5mm;top:8mm}
.jb{position:absolute;left:17mm;right:17mm;top:132mm;display:grid;grid-template-columns:repeat(6,1fr);gap:3.2mm} .jb span{height:28.5mm;border-radius:5mm;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.4mm;font-size:9.4pt;font-weight:700;line-height:1.15;text-align:center;color:var(--deep);padding:0 1.5mm} .jb .ic{width:36px;height:36px;stroke-width:1.8} .jb .c0{background:#fff} .jb .c1{background:var(--mint)} .jb .c2{background:#ffd23f} .jb .c3{background:var(--accent);color:#fff}
.pr>a{min-width:0} .pr .rl,.pr .sq{flex:none;max-width:100%} .pr .rl{display:block;margin:2.2mm auto 0;height:auto} .pr .sq{display:block;margin:0 auto;height:auto} .pr p.wk{margin-top:1.2mm;font-size:9.4pt;font-weight:600} .pr .sf{margin-top:2.2mm} .pr p.bt{margin-top:1mm} .gx{margin-top:2.6mm}
.pr>a:not(.hl){padding:5mm 3mm} .pr>a.hl{padding:7mm 3mm 6mm} .p6 .pr{top:204mm;height:74mm} .p6 .pr>a:not(.hl){height:62mm;padding:0 3mm} .p6 .stage{height:196mm} .p5 .pr{top:206mm;height:68mm}
.s2{position:absolute;left:17mm;right:17mm;top:55mm;height:222mm;display:grid;grid-template-columns:1fr 1fr;gap:5mm} .sr{border-radius:8mm;padding:7mm 6.5mm;color:#fff;display:flex;flex-direction:column} .sa{background:var(--accent)} .sb{background:var(--deep)}
.sr .no{align-self:flex-start;background:#fff;color:var(--ink);border-radius:99px;font-size:10.5pt;font-weight:800;line-height:1;padding:1.8mm 4mm} .sr .sf{font-size:29pt;line-height:1.04;margin-top:4.5mm} .sr .sv{width:100%;height:52mm;margin-top:4.5mm;display:block;border-radius:5mm;overflow:hidden}
.sr>b{font-size:13pt;margin-top:5mm} .ch{display:flex;flex-wrap:wrap;gap:1.6mm;margin-top:2.2mm} .ch span{border-radius:99px;font-size:9.6pt;font-weight:700;line-height:1;padding:2mm 3mm} .ch.y{min-height:17.4mm;align-content:flex-start} .ch.y span{box-shadow:inset 0 0 0 .4mm rgba(255,255,255,.75)} .ch.w8 span{background:#fff;color:var(--ink)} .sb .ch.w8 span{background:var(--mint);color:var(--deep)}
.bs{display:flex;align-items:center;gap:2.4mm;background:var(--accent);border-radius:4mm;font-size:12pt;font-weight:800;line-height:1;padding:3.6mm 4mm;margin-top:2.2mm} .bs .ic{width:18px;height:18px;stroke-width:3.2} .pls{font-size:12pt;font-weight:800;color:var(--mint);margin:2.6mm 0 0 1mm;line-height:1} .sr .fr i{position:absolute;right:0;top:50%;width:10mm;height:10mm;margin-top:-5mm;border-radius:50%;background:#fff;color:var(--accent);display:grid;place-items:center} .sr .fr{position:relative;margin-top:auto;font-size:11pt;font-weight:600} .sr .fr strong{font-size:21pt;font-weight:800;letter-spacing:-.03em;margin:0 1mm} .sb .fr strong{color:var(--mint)}
.stage .opt{top:21mm!important;background:#fff;color:var(--ink)!important;border-radius:99px;font-size:10.5pt!important;font-weight:800!important;line-height:1;padding:1.8mm 4mm}
:root{--accent:#d4451f}
.q2 .playb{background:none!important;box-shadow:inset 0 0 0 .6mm var(--mint);color:var(--mint)!important}
.stage .opt{top:27.5mm!important} .p5 .pr{top:209mm!important;height:66mm!important} .pr{align-items:center} .pr>a{display:flex!important;flex-direction:column;justify-content:center;align-items:center} .p5 .pr>a:not(.hl){height:56mm} .p5 .pr>a.hl{height:64mm} .p6 .pr>a.hl{height:72mm}
.pr p.bt,.pr p.wk{font-size:10.2pt!important} .c4 span{font-size:10.5pt} .u4 p{font-size:9.7pt;white-space:nowrap;letter-spacing:-.01em} .t4 p{font-size:10.4pt} .qa p{font-size:10.4pt} .note{font-size:10.2pt} .gb p{font-size:10.6pt} .st3 p{font-size:10.2pt;text-wrap:balance}
.we .f2{width:36mm!important;right:18.5mm!important;top:12mm!important}
.end .c a.w{padding:4.4mm 7mm;font-size:13pt} .end .c a.w b{display:block;line-height:1.2} .end .c a.w small{display:block;font-size:10pt;font-weight:600;line-height:1.3} .end .c a.w .ic{width:28px;height:28px}
.sub1 b{color:var(--mint);font-weight:600}
.t4{top:122mm} .qa{top:163mm}
.pr>a{display:block;position:relative} .pr>a:not(.hl){border-radius:7mm;background:#fff;border:1px solid var(--line);padding:7mm 4mm;text-align:center} .pr>a.hl{border-radius:7mm;text-align:center}
.p6 .pr>a:not(.hl){height:62mm;display:flex;flex-direction:column;justify-content:center}
.pr .best{position:absolute;left:50%;top:-3mm;transform:translateX(-50%);background:var(--mint);color:var(--deep);font-size:9pt;font-weight:800;border-radius:99px;padding:1mm 4mm;line-height:1.3}
</style>
  <style>@font-face""")

# 1 cover
sub("Reels for financial services: insurance, brokers, capitals, banks and more.", "We turn money topics into short videos anyone can follow.<br /><b>Planned, scripted, edited and posted for you.</b>" if FIN else "We turn what you know into short videos anyone can follow.<br /><b>For finance, law firms, consultancies and professionals.</b>")
if not FIN: sub("<h1>We make finance<br /><em>easy to understand.</em>", "<h1>Your expertise,<br /><em>made simple.</em>")   # finance is the proof, not the limit: law firms etc. too (Sahil, 24 Dec)
# no "made for banks..." or "finance specialists" labels anywhere: they cap who the pitch can reach (Sahil, 24 Dec)
sub('<div><div class="cap">Made for</div><div class="sf">Facebook, Instagram &amp; TikTok</div></div>', '@WATCH@')
i = s.index('<a target="_blank" rel="noopener" href="https://drive.google.com/file/d/1LQLEa2gtjGHbLM4pHXgQID2oKwDl9n5s/view"><span class="playb">'); j = s.index("</a>", i) + 4
watch = s[i:j]   # the video leads, WhatsApp is the quieter second choice
s = (s[:i] + f'<a class="q2" href="{HELLO}"><span class="playb">{ic("chat")}</span><span><span class="cap" style="display:block">WhatsApp</span><span class="sf">Message Sahil</span></span></a>' + s[j:]).replace("@WATCH@", watch)
# the pitch video stays on the cover ("Watch the intro") and is the first reel on page 2
sub('<span class="cap" style="display:block">2 minutes</span>', '<span class="cap" style="display:block">2 min 20 sec</span>')   # the intro's length: change it with the video

# our work: the original four videos (Sahil, 24 Dec: don't swap them), no durations, less text
i = s.index('<section class="page"><h2 class="abs" style="left:17mm;top:19mm">What quality looks like'); j = s.index('<section class="page dk">', i)
s = s[:i] + s[j:]
sub("Tap any reel to watch it.", "Tap to watch.")
i = s.index('<div class="row">'); j = s.index('<div class="nums">')
s = s[:i] + re.sub(r"<small>[\d:]+</small>", "", s[i:j]) + s[j:]
between('<div class="cl">', '<span class="pgn">3</span>', '<div class="cl">' + "".join(
    f'<div class="{c}"><span class="sf">{n}</span><p>{v}</p></div>' for c, n, v in (
        ("a", "Nepal Life Insurance", "via Marching Ants"), ("b", "Nepal Life<br />× eSewa", "via Marching Ants"), ("c", "Global Reach Nepal summit", "via Straw Holdings"))) + "</div>\n<div class=\"also\"><b>" + ("We can also explain" if FIN else "Also a good fit for") + "</b>" + "".join(f"<span>{x}</span>" for x in (("Loans", "Tax", "Savings", "Payments", "Remittance") if FIN else ("Law firms", "Consultancies", "Tax and audit", "Professionals"))) + "</div>\n")

# 3 the one page on why this is more than social media
def use(icon, who, q, where, scene):
    return f'<div><div class="im">{scene}</div><span class="tg">{ic(icon)}{who}</span><b class="q">{q}</b><p>{where}</p></div>'
scenes = {"chat": illus.u_customers(), "train": illus.u_staff(), "hall": illus.u_community(), "class": illus.u_school(FIN)}
page3 = f'''<section class="page"><h2 class="abs" style="left:17mm;top:19mm">Not just social media</h2><p class="abs" style="left:17mm;top:42mm;color:var(--muted);font-size:13pt">Make it once. Use it in four places.</p>
<div class="u4">{use("users", "Customers", "“How does an IPO work?”", "WhatsApp, website, office screens and social", scenes["chat"])}
{use("case", "Staff training", "“How do right shares work?”", "Onboarding, product training, team meetings", scenes["train"])}
{use("heart", "CSR and community", "“Is my money safe in a bank?”", "Literacy programmes and local sessions", scenes["hall"])}
{use("book", "Schools and colleges", "“What is interest?”" if FIN else "“What is a contract?”", "Classrooms, business courses and clubs", scenes["class"])}</div>
<div class="lst"><span class="sf">One clear answer,<br /><span class="em">used again and again.</span></span></div><span class="pgn" style="color:var(--dim)">3</span></section>'''
sub('<span class="pgn">3</span></section>', '<span class="pgn">2</span></section>' + page3)

# what we handle: one topic (reel 2026-12-004, health insurance; keep topics professional, no fraud or scam pictures) through 8 connected steps. Graphic posts are NOT a reel step: own block below (Sahil, 24 Dec)
ARROW = '<span class="ar">' + ic("right") + '</span>'
def step(n, name, pic, cls="", edit=False, arrow=True):
    return f'<div class="s {"e" if edit else ""} {cls}"><div class="bx">{pic}</div>{ARROW if arrow else ""}<b><i>{n}</i>{name}</b></div>'
flow = "".join([
    step(1, "Plan", illus.plan()), step(2, "Research", illus.research()), step(3, "Script", illus.script(), arrow=False),
    step(4, "Voiceover", illus.voice()), step(5, "Edit and graphics", illus.edit()), step(6, "Music and subtitles", illus.sound(), arrow=False),
    step(7, "Cover and caption", illus.covercap()), step(8, "Posted on your pages", illus.posted(), "w", arrow=False),
])
def post(cls, pic, kind, big):
    return f'<div><div class="gp {cls}">{pic}<strong>{big}</strong><small>Your logo</small></div><b>{kind}</b></div>'
posts = post("g1", illus.g_office(), "Announcements", "New office<br />now open") + post("g2", illus.g_trophy(), "Achievements", "10,000<br />customers") + post("g3", illus.g_event(), "Events", "Saturday<br />money class")
page2 = f'''<section class="page"><h2 class="abs" style="left:17mm;top:19mm">What we handle for you</h2><p class="abs" style="left:17mm;top:42mm;color:var(--muted);font-size:13pt">Follow one topic, from idea to posted video.</p>
<div class="flow">{flow}</div>
<div class="gb"><div class="gt"><span class="sf">Plus graphic<br /><em>posts</em></span><p>For the news that doesn’t need a video.</p></div>{posts}</div><span class="pgn" style="color:var(--dim)">4</span></section>'''
i = s.index('<section class="page"><h2 class="abs" style="left:17mm;top:19mm">Nine steps'); j = s.index("</section>", i) + 10
s = s[:i] + page2 + s[j:]
s = s.replace("#fff url(assets/v10_02.jpg) 50% 50%/cover no-repeat", "#fff")

# 5, 6 prices and wording from v1.4
def prices(plan, rows):
    out = ""
    for k, (n, rs, extra) in enumerate(rows):
        link = wa(f"Namaste Sahil ji, I want the plan “{plan}”: {n} videos a month, Rs {rs} TDS included. Our company: ")
        out += f'<a class="{"hl" if k == 1 else ""}" href="{link}">{"<span class=best>Recommended</span>" if k == 1 else ""}<div class="q">{n} videos</div>{illus.reels(n // 4, k == 1)}<p class="wk">{n // 4} a week</p><div class="sf">Rs {rs}</div><p class="bt">a month, TDS included</p>{extra}</a>'
    return f'<div class="pr">{out}</div><p class="note"><b>Any video up to 3 minutes. Same price.</b> Tap a plan to book it on WhatsApp.</p>'
gp = lambda n, call=False: f'<div class="gx">{illus.squares(n)}</div><p class="wk">{n} graphic posts{" + topic call" if call else ""}</p>'
def set_prices(n, html):
    global s
    j = s.index(f'<span class="pgn">{n}</span>'); i = s.rindex('<div class="pr">', 0, j)
    s = s[:i] + html + s[j:]
set_prices(5, prices("You record, we edit", [(4, "14,500", ""), (8, "24,000", ""), (12, "33,000", "")]))
set_prices(6, prices("Done for you", [(4, "21,500", gp(2)), (8, "38,000", gp(4, True)), (12, "53,000", gp(6, True))]))
sub(">Option 1</span>", ">Service 1</span>")
sub("<span>Tight pacing</span><span>Colour and B-roll</span>", "<span>Colour grading</span><span>B-roll, tight pacing</span>")
# before and after: same framing, phones on the page margins, arrow on the centre line
sub("assets/plain.jpg", "assets/before.jpg")
sub("left:124.300mm", "left:133mm")
sub(".p5 .af{position:absolute;left:106.080mm", ".p5 .af{position:absolute;left:114.786mm")
sub(".p5 .to{position:absolute;left:86.5mm", ".p5 .to{position:absolute;left:97mm")
sub("My story", "What we do")   # job 20 is the pitch reel, not a personal story
sub("Editing is much more than cutting clips.", "Your expert talks. We make it easy to follow.")
sub("<b>After</b>You post", "<b>After</b>Ready to use")
sub(">Option 2</span>", ">Service 2</span>")
sub("Six jobs every month. You only do number 3.", "You do one job. We do the other twelve.")
JOBS = (("calendar", "Monthly plan"), ("search", "Research"), ("pen", "Script"), ("mic", "Voiceover"), ("scissors", "Editing, colour grading"), ("chart", "Motion graphics"),
        ("cc", "Subtitles"), ("music", "Music"), ("film", "Cover, caption"), ("send", "Posting"), ("palette", "Graphic posts"), ("file", "Monthly recap"))
CURSOR = '<svg class="cur" viewBox="0 0 40 46"><path d="M5 4l29 15-13 4-6 13z" fill="#16241f" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>'
between('<div class="d3">', '<div class="pr">',
        f'<div class="you"><span class="k">You</span><span class="sf">Approve the script</span><span class="okb">{ic("check")}Approve{CURSOR}</span></div><span class="nx">{ic("right")}</span>'
        '<div class="we"><span class="k">We</span><div class="sf">Do<br />everything<br />else</div><p>No camera needed.<br />We use our voice<br />and graphics.</p>'
        '<span class="ph f1"><img src="assets/done_list.jpg" alt="Book closure reel" /></span><span class="ph f3"><img src="assets/done_scale.jpg" alt="Bonus share reel" /></span><span class="ph f2"><img src="assets/nocamera.jpg" alt="Savings reel" /></span></div>'
        '<div class="jb">' + "".join(f'<span class="c{(n + n // 6) % 4}">{ic(k)}{x}</span>' for n, (k, x) in enumerate(JOBS)) + "</div></div>\n")

# 7 start
sub("Tell us your topic and which option fits", "Send your company name and pick service 1 or 2")
sub("from video or script<br />to finished reel", "from your video or<br />approved script")
sub("Will you give buy or sell tips?", "Do you give financial advice?" if FIN else "Do you give financial or legal advice?")
sub("Never. Our reels explain.", "No. We explain.")
sub("<b>Who posts the reels?</b><p>You do in option 1. We do in option 2.</p>", "<b>Can staff and schools use it too?</b><p>Yes. Once paid it is yours, with no watermark.</p>")
sub("Filming, inbox replies and paid ads.", "Filming, events, inbox replies and paid ads.")
between('<p class="fine">', '<div class="end">', "")
sub("Let’s make<br /><em>something good.", "Let’s make it<br /><em>easy to understand.")
START = wa("Namaste Sahil ji, I saw your pitch and want to start.\nName or company: \nService 1 or 2: \nFirst topic: ")
between('<a class="w" href=', '<a href="mailto:', f'<a class="w" href="{START}">{ic("chat")}<span><b>Message on WhatsApp</b><small>+977 976-2415667</small></span></a>')

# order follows how a client decides: promise, proof (our work), where it helps, how it works, two ways, prices, message
head, body = s[:s.index("<section")], s[s.index("<section"):s.rindex("</section>") + 10]
tail = s[s.rindex("</section>") + 10:]
pages = re.findall(r"<section.*?</section>", body, flags=re.S)
assert len(pages) == 7, len(pages)
# the two services, side by side, just before their price pages
def service(cls, n, name, pic, you, we, price, to, base=""):
    li = lambda xs: "".join(f"<span>{x}</span>" for x in xs)
    return f'<a class="sr {cls}" href="#{to}"><span class="no">Service {n}</span><span class="sf">{name}</span>{pic}<b>You do</b><div class="ch y">{li(you)}</div><b>We do</b>{base}<div class="ch w8">{li(we)}</div><span class="fr">From <strong>Rs {price}</strong> a month<i>{ic("right")}</i></span></a>'
two = ('<section class="page"><h2 class="abs" style="left:17mm;top:19mm">Two ways to work with us</h2><p class="abs" style="left:17mm;top:42mm;color:var(--muted);font-size:13pt">Hand over the edit, or hand over everything.</p><div class="s2">'
    + service("sa", 1, "You record,<br />we edit", illus.service_record(), ("Topic", "Script", "Recording", "Posting"), ("Mistakes cut", "Tight pacing", "Colour grading", "B-roll", "Hook title", "Subtitles", "Motion graphics", "Music", "Sound effects", "Clean voice", "Cover", "Caption", "Hashtags"), "14,500", "edit")
    + service("sb", 2, "Done<br />for you", illus.service_done(), ("Approve the script",), ("Monthly plan", "Research", "Fact-check", "Script", "Voiceover", "Posting", "Graphic posts", "Monthly recap"), "21,500", "done",
        f'<div class="bs">{ic("check")}Everything in Service 1</div><div class="pls">plus</div>')
    + '</div><span class="pgn">0</span></section>')
pages = [pages[k] for k in (0, 1, 2, 3)] + [two] + [pages[k] for k in (4, 5, 6)]
pages = [re.sub(r'(<span class="pgn"[^>]*>)\d', rf"\g<1>{n}", x) for n, x in enumerate(pages, 1)]
s = (head + "".join(pages) + tail).replace("https://drive.google.com/file/d/1LQLEa2gtjGHbLM4pHXgQID2oKwDl9n5s/view", PITCH_VIDEO)

# a professional may have no company, so every message and step works for a person too
s = s.replace("Our%20company%3A%20", "Name%20or%20company%3A%20")
sub("Send your company name and pick service 1 or 2", "Your name or company, and service 1 or 2")
sub("Your expert talks. We make it easy to follow.", "You or your expert talks. We make it easy to follow.")
used = re.findall(r"assets/([\w.]+)", s[s.index("<body>"):])
assert len(used) == len(set(used)), sorted(u for u in used if used.count(u) > 1)
s = s.replace(".sx .nt{height:26.3mm;border-radius:2mm;background:#fff url(assets/v10_01.jpg) 0 0/100% auto no-repeat}", "")
s = s.replace("@RESEARCH@", "assets/step_research.jpg")   # the lens shows the same notice, zoomed
s = re.sub(r"assets/([\w.]+)", lambda m: f"data:{mimetypes.guess_type(m[1])[0] or 'font/woff2'};base64," + base64.b64encode(open(m[0], "rb").read()).decode(), s)
t = tempfile.mkdtemp()
open(f"{t}/d.html", "w").write(s)
subprocess.run(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless", "--disable-gpu", f"--user-data-dir={t}/p", "--no-pdf-header-footer", "--virtual-time-budget=8000", f"--print-to-pdf={OUT}", f"file://{t}/d.html"], stderr=subprocess.DEVNULL, check=True, timeout=90)
shutil.rmtree(t, ignore_errors=True)
if not FIN: shutil.copy(OUT, os.path.abspath("../../../../../app/pitch/local.pdf"))   # the dashboard shows the same pitch; prices also live in pricing.json
print(OUT, round(os.path.getsize(OUT) / 1e6, 1), "MB")
