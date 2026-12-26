"""Drawn pictures for the pitch (page 2 steps, graphic posts, price cards). Flat style, deck colours only.
Grown-up look (Sahil, 24 Dec: "a little childish"): no cartoon faces or characters, one accent colour, muted gold and sand instead of bright yellow and pink, thin lines."""
DEEP, MINT, ACC, YEL, CREAM, GRN = "#16241f", "#9fe3c4", "#d4451f", "#e6c36a", "#efe8db", "#1f6247"
SOFT, SAND = "#d3ebdf", "#e8dfcf"
R = lambda x, y, w, h, r=0, f=DEEP, e="": f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" {e}/>'
C = lambda x, y, r, f=DEEP, e="": f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" {e}/>'
P = lambda d, s=DEEP, w=5, f="none", e="": f'<path d="{d}" stroke="{s}" stroke-width="{w}" fill="{f}" stroke-linecap="round" stroke-linejoin="round" {e}/>'
T = lambda x, y, t, s=12, f=DEEP, a="start", w=800: f'<text x="{x}" y="{y}" font-size="{s}" font-weight="{w}" fill="{f}" text-anchor="{a}" letter-spacing="-.02em">{t}</text>'
G = lambda tr, body: f'<g transform="{tr}">{body}</g>'
person = lambda x, y, k, f: G(f"translate({x} {y}) scale({k})", C(0, -21, 8, f) + f'<path d="M-12 12V3a12 12 0 0 1 24 0v9z" fill="{f}"/>')
family = lambda x, y, k: G(f"translate({x} {y}) scale({k})", person(-34, 0, 1.1, MINT) + person(-11, 0, 1.1, ACC) + person(11, 4, .75, YEL) + person(30, 0, 1, "#fff"))
tick = lambda x, y, r=11: C(x, y, r, GRN) + P(f"M{x - r * .42} {y}l{r * .3} {r * .34}l{r * .55} {-r * .62}", "#fff", r * .26)
note = lambda x, y, k, f: G(f"translate({x} {y}) scale({k})", C(-6, 10, 5, f) + C(9, 7, 5, f) + P("M-2 10V-9L13-12V7", f, 3.2))
svg = lambda w, h, bg, body: f'<svg class="il" viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMid slice">{R(0, 0, w, h, 0, bg)}{body}</svg>'
# words in the pictures; build_deck_v16.py changes them per version (kinds.py). These are the finance ones.
K = dict(note=("Health", "insurance"), script=("3,500 tirda", "1 lakh ko", "ilaj"), mark=56, big=("1 lakh", 19), small="Swasthya bima", say=("5 jana ko", "pariwar"),
         caption=("Pura pariwar", "ko ilaj, euta", "bima ma.", "#SwasthyaBima"), ask="IPO ke ho?", board=("Contract", ("Who", "What", "When")), frames={}, art="family")
def art(x, y, k):
    """the small drawing inside the phones: a family (insurance), a graduation cap (study abroad) or scales (law)"""
    if K["art"] == "cap": g = f'<path d="M-22 -14V4C-12 13 12 13 22 4V-14z" fill="{ACC}"/><path d="M-42 -18L0 -36L42 -18L0 0z" fill="{YEL}"/>' + P("M34 -21V2", "#fff", 3) + C(34, 5, 4.5, "#fff")
    elif K["art"] == "scales": g = P("M0 -34V12M-30 -28H30M-14 13H14", MINT, 4.5) + C(0, -34, 5, YEL) + "".join(P(f"M{a} -28L{a - 11} -6M{a} -28L{a + 11} -6", MINT, 1.8) + f'<path d="M{a - 14} -6h28c-1 9 -6 12 -14 12s-13 -3 -14 -12z" fill="{f}"/>' for a, f in ((-30, YEL), (30, ACC)))
    else: return family(x, y, k)
    return G(f"translate({x} {y}) scale({k})", g)
def cover(x, y, k=1, rot=0):
    return G(f"translate({x} {y}) rotate({rot}) scale({k})", R(-4, -4, 78, 138, 13, "#0c1210") + R(0, 0, 70, 130, 10, "#20493b") + C(35, 40, 27, "#2f6a55") + art(36 if K["art"] == "family" else 35, 52 if K["art"] == "family" else 48, .62 if K["art"] == "family" else .55)
             + T(35, 88, K["big"][0], K["big"][1], "#fff", "middle") + T(35, 102, K["small"], 8.6, MINT, "middle"))

def plan():
    b = R(48, 32, 132, 128, 12, "#fff") + f'<path d="M48 62V44a12 12 0 0 1 12-12H168a12 12 0 0 1 12 12V62z" fill="{ACC}"/>' + "".join(R(x, 22, 8, 22, 4) for x in (78, 142))
    hot = {(1, 0): MINT, (4, 1): ACC, (2, 2): MINT, (5, 3): YEL}
    b += "".join(R(60 + i * 18.5, 72 + j * 21, 14, 15, 3.5, hot.get((i, j), "#eee9df")) for i in range(6) for j in range(4))
    b += P("M137.500 97.500l5.500 3.500-5.500 3.500z", "#fff", 1.5, "#fff")
    return svg(250, 180, SOFT, b + G("translate(168 92) rotate(7)", R(0, 0, 68, 58, 4, YEL) + T(34, 27, K["note"][0], 13.5, DEEP, "middle") + T(34, 43, K["note"][1], 13.5, DEEP, "middle") + C(34, 3, 5, ACC)))
def research():
    im = lambda x, y, w: f'<image href="assets/step_research.jpg" x="{x}" y="{y}" width="{w}" height="{w * .66}"/>'
    lens = f'<clipPath id="ln"><circle cx="172" cy="100" r="37"/></clipPath>{C(172, 100, 37, "#fff")}<g clip-path="url(#ln)">' + f'<image href="@RESEARCH@" x="-20" y="-43" width="400" height="264"/>' + R(133, 93, 80, 17, 2, "#7bf02a", 'opacity=".4"') + "</g>"
    return svg(250, 180, CREAM, G("rotate(-4 110 90)", R(20, 26, 176, 124, 5, "#fff") + im(26, 30, 164)) + P("M200 128L226 156", ACC, 13) + lens + C(172, 100, 37, "none", f'stroke="{DEEP}" stroke-width="7"') + tick(32, 36, 15))
def script():
    ln = lambda y, w: R(76, y, w, 6, 3, "#e6e0d5")
    pencil = G("translate(196 38) rotate(28)", R(-8, 0, 16, 74, 2, YEL) + R(-8, -12, 16, 13, 4, ACC) + f'<path d="M-8 74H8L0 94z" fill="#f6dcb5"/><path d="M-3 86.500H3L0 94z" fill="{DEEP}"/>')
    return svg(250, 180, SAND, G("rotate(-3 120 90)", R(60, 14, 122, 156, 8, "#fff") + R(73, 45, K["mark"], 16, 3, "#c9f5a6") + "".join(T(76, y, x, 13) for y, x in zip((36, 57.5, 79), K["script"])) + ln(90, 88) + ln(103, 72))
               + G("rotate(-9 120 140)", R(74, 122, 94, 30, 8, "#fff", f'stroke="{GRN}" stroke-width="4"') + T(121, 142.5, "Approved", 16, GRN, "middle")) + pencil)
def voice():
    bars = "".join(R(x, 82 - h / 2, 6, h, 3, MINT, 'opacity=".85"') + R(244 - x, 82 - h / 2, 6, h, 3, MINT, 'opacity=".85"') for x, h in ((18, 14), (30, 34), (42, 58), (54, 30), (66, 46), (78, 20)))
    return svg(250, 180, DEEP, bars + R(101, 22, 48, 86, 24, ACC) + "".join(P(f"M112 {y}H138", "#b93d1c", 4) for y in (46, 58, 70)) + R(101, 82, 48, 7, 0, "#fff") + P("M88 80v8a37 37 0 0 0 74 0v-8", "#fff", 6) + P("M125 126v26M98 154h54", "#fff", 7))
def edit():
    seg = lambda y, f, parts: "".join(R(50 + x, y, w, 9, 2.5, f) for x, w in parts)
    b = R(34, 14, 182, 130, 10, "#0c1210") + R(41, 21, 168, 116, 4, "#20332d") + R(18, 144, 214, 10, 5, "#0c1210")
    b += R(80, 26, 90, 62, 4, "#f8f9f4" if K["art"] == "family" else "#20493b") + (art(125, 62 if K["art"] == "cap" else 64, .74) if K["art"] != "family" else f'<path d="M94 48L125 33L156 48z" fill="#9fe3c4" stroke="{DEEP}" stroke-width="2.500" stroke-linejoin="round"/>' + "".join(R(x, 50, 5, 12, 0, DEEP) for x in (99, 114, 130, 145)) + G("translate(125 78) scale(.62)", person(-34, 0, 1.1, GRN) + person(-11, 0, 1.1, ACC) + person(11, 4, .75, YEL) + person(32, 0, 1, DEEP)))
    b += "".join(R(50, y, 20, 14, 4, "#3b5249") + R(180, y, 20, 14, 4, "#3b5249") for y in (28, 48, 68))
    b += seg(95, ACC, ((0, 44), (47, 30), (80, 70))) + seg(108, MINT, ((12, 38), (60, 52), (118, 26))) + seg(121, YEL, ((0, 90), (94, 56)))
    return svg(250, 180, SOFT, b + P("M128 91V134", "#fff", 3) + C(128, 92, 5, "#fff"))
def sound():
    ph = R(84, 12, 82, 190, 15, "#0c1210") + R(90, 18, 70, 178, 10, "#20493b") + C(125, 62, 30, "#2f6a55") + (family(126, 76, .72) if K["art"] == "family" else art(125, 66, .62))
    cap = R(28, 96, 194, 34, 9, "#fff") + f'<text x="125" y="119" font-size="19" font-weight="800" text-anchor="middle" letter-spacing="-.02em" fill="{DEEP}">{K["say"][0]} <tspan fill="#2f9e12">{K["say"][1]}</tspan></text>'
    bars = "".join(R(100 + i * 9, 154 - h / 2, 5, h, 2.5, MINT) for i, h in enumerate((10, 20, 30, 16, 26, 12)))
    return svg(250, 180, SAND, ph + bars + cap + note(46, 52, 1.4, GRN) + note(204, 44, 1.4, GRN))
def covercap():
    card = R(112, 38, 122, 102, 10, "#fff") + "".join(T(124, y, x, 14) for y, x in zip((62, 79, 96), K["caption"])) + T(124, 122, K["caption"][3], 12.5, GRN)
    return svg(250, 180, CREAM, card + cover(28, 22, 1.02, -5))
def posted():
    b = ""
    for x, n in ((22, "Instagram"), (206, "Facebook"), (390, "TikTok")):
        b += cover(x, 25, .98) + T(x + 86, 80, n, 17.5) + tick(x + 97, 102, 11) + T(x + 114, 107, "Posted", 14, GRN)
    return svg(565, 180, SOFT, b)

def g_office():
    win = "".join(R(x, y, 9, 9, 1.5, YEL) for x in (44, 60, 76) for y in (22, 37))
    return f'<svg viewBox="0 0 130 78">{R(34, 12, 62, 62, 4, "#fff")}{win}{R(57, 54, 16, 20, 2, DEEP)}{P("M14 74H116", "#fff", 5)}{P("M34 12L65 1L96 12z", DEEP, 2, DEEP)}{G("translate(104 30)", P("M0 0V44", "#fff", 4) + R(0, -2, 20, 14, 2, YEL))}</svg>'
def g_trophy():
    return f'<svg viewBox="0 0 130 78">{P("M46 16H32c0 18 8 24 18 25M84 16h14c0 18-8 24-18 25", GRN, 5)}<path d="M44 6H86V28a21 21 0 0 1-42 0z" fill="{YEL}"/>{R(60, 48, 10, 14, 0, GRN)}{R(46, 61, 38, 12, 3, DEEP)}<path d="M65 13l3.500 7 7.700 1-5.600 5.400 1.300 7.600-6.900-3.600-6.900 3.600 1.300-7.600-5.600-5.400 7.700-1z" fill="#fff"/></svg>'
def g_event():
    return f'<svg viewBox="0 0 130 78">{R(25, 3, 80, 44, 4, "#1f4a3b")}{"".join(R(42 + i * 17, 40 - h, 11, h, 2, f) for i, (h, f) in enumerate(((10, MINT), (18, MINT), (28, YEL)))) if K["art"] == "family" else art(65, 31, .62)}{"".join(person(x, 68, .95, f) for x, f in ((22, ACC), (51, DEEP), (80, ACC), (108, DEEP)))}</svg>'

def reels(per_week, on_dark=False):
    """4 weeks side by side, one small phone per video"""
    w, h, dx = 25, 44, 10
    cw = w + dx * (per_week - 1); gap = 14; tot = 4 * cw + 3 * gap
    b = ""
    for k in range(4):
        for n in range(per_week):
            x = k * (cw + gap) + n * dx
            b += R(x + 1.5, 1.5, w - 3, h - 3, 5, MINT if n == per_week - 1 else "#fff", 'stroke="#0c1210" stroke-width="2.4"')
        b += P(f"M{x + 10} 17l7 5-7 5z", DEEP, 1.5, DEEP)
    return f'<svg class="rl" viewBox="-1 -1 {tot + 2} {h + 2}" style="width:{(tot + 2) * .205:.1f}mm">{b}</svg>'
def squares(n):
    b = "".join(R(i * 24 + 1.5, 1.5, 17, 17, 4, MINT) + C(i * 24 + 7, 7.5, 2, "#fff") + f'<path d="M{i * 24 + 4} 16l5-6 3.500 3.500 1.500-1.500 3 4z" fill="{DEEP}"/>' for i in range(n))
    return f'<svg class="sq" viewBox="0 0 {n * 24 - 4} 20" style="width:{(n * 24 - 4) * .235:.1f}mm">{b}</svg>'

def service_record():
    """service 1: your speaker in front of a phone on a tripod"""
    scr = R(214, 22, 74, 128, 13, "#0c1210") + R(220, 28, 62, 116, 8, MINT) + person(251, 118, 2.1, DEEP) + R(226, 34, 34, 13, 6.5, "#0c1210") + C(233, 40.5, 3, "#ff4b3a") + T(239, 44.3, "REC", 9, "#fff")
    tri = P("M251 150V168M251 168L226 214M251 168L276 214M251 168V210", "#0c1210", 6)
    return f'<svg class="sv" viewBox="18 -56 300 270">{R(-150, -80, 700, 320, 0, "#e0603c")}{tri}{scr}{person(100, 158, 5.4, "#fff")}{P("M160 92c10 6 10 22 0 28M174 80c18 12 18 40 0 52", "#fff", 6)}</svg>'
def service_done():
    """service 2: you tap approve, everything else moves around it"""
    icon = lambda x, y, body: C(x, y, 25, MINT) + G(f"translate({x} {y})", body)
    cal = R(-12, -10, 24, 22, 4, DEEP) + R(-8, -2, 16, 10, 1, "#fff")
    mic = R(-5, -14, 10, 18, 5, DEEP) + P("M-10 0a10 10 0 0 0 20 0M0 10v5", DEEP, 3)
    lap = R(-14, -10, 28, 18, 3, DEEP) + R(-10, -6, 20, 10, 1, "#fff") + R(-17, 10, 34, 4, 2, DEEP)
    pen = P("M-9 9L7-7", DEEP, 6) + P("M-9 9l-2 3", DEEP, 3)
    send = f'<path d="M-13-1L13-12 3 13-2 3z" fill="{DEEP}"/>'
    lens = C(-2, -2, 8, "none", f'stroke="{DEEP}" stroke-width="4"') + P("M4 4l8 8", DEEP, 5)
    ring = P("M182 14a92 92 0 1 1-.1 0", "#3b5a4e", 4, "none", 'stroke-dasharray="3 11"')
    ph = R(143, 32, 78, 150, 14, "#0c1210") + R(149, 38, 66, 138, 9, "#fff") + "".join(R(158, y, w, 6, 3, "#e6e0d5") for y, w in ((54, 48), (67, 40), (80, 48), (93, 30))) + R(155, 118, 54, 24, 12, ACC) + T(182, 134, "Approve", 11.5, "#fff", "middle")
    return f'<svg class="sv" viewBox="32 -28 300 270">{R(-150, -80, 700, 340, 0, "#22392f")}{ring}{ph}' + icon(84, 48, cal) + icon(58, 108, lens) + icon(84, 168, pen) + icon(281, 48, mic) + icon(307, 108, lap) + icon(281, 168, send) + "</svg>"

# where the videos get used: a chat, a training laptop, an event screen, a lesson slide. Real reel graphics on the screens. Tile is 310 x 212.
def shot(name, x, y, w, h, box):
    """a crop of a reel frame; box = left, top, width, height as shares of a 9:16 frame 100 wide"""
    l, t, bw, bh = box
    if name in K.get("full", {}): return f'<svg x="{x}" y="{y}" width="{w}" height="{h}" viewBox="{l} {t} {bw} {bh}" preserveAspectRatio="xMidYMid slice">{K["full"][name]}</svg>'
    if name in K["frames"]: t += 6 * (t == 37); return f'<svg x="{x}" y="{y}" width="{w}" height="{h}" viewBox="{l} {t} {bw} {bh}" preserveAspectRatio="xMidYMid slice">{K["frames"][name]}</svg>'
    return f'<svg x="{x}" y="{y}" width="{w}" height="{h}" viewBox="{l} {t} {bw} {bh}" preserveAspectRatio="xMidYMid slice"><image href="assets/{name}" x="0" y="0" width="100" height="177.8"/></svg>'
play = lambda x, y, r=13: C(x, y, r, "#fff", 'opacity=".96"') + P(f"M{x - r * .28} {y - r * .42}l{r * .72} {r * .42}-{r * .72} {r * .42}z", ACC, 2, ACC)
def u_customers():
    chat = lambda x, y, w, t, f: R(x, y, w, 23, 8, f) + T(x + w / 2, y + 15.4, t, 10.5, DEEP, "middle", 700)
    b = R(76, 14, 158, 230, 23, "#0c1210") + '<clipPath id="uc"><rect x="82" y="20" width="146" height="218" rx="17"/></clipPath><g clip-path="url(#uc)">' + R(82, 20, 146, 218, 0, "#f3f1ea") + R(82, 20, 146, 30, 0, GRN)
    b += C(100, 35, 9, MINT) + G("translate(100 38.500) scale(.42)", R(-12, -16, 24, 24, 3, DEEP) + "".join(R(x, y, 5, 5, 1, MINT) for x in (-7.5, 2.5) for y in (-11, -2))) + T(115, 38.8, K.get("who", "Your company"), 10.5, "#fff", "start", 700)
    b += chat(222 - 13 - 6.1 * len(K["ask"]), 57, 13 + 6.1 * len(K["ask"]), K["ask"], "#cdebdc") + R(88, 86, 104, 84, 9, "#fff") + '<clipPath id="uv"><rect x="92" y="90" width="96" height="76" rx="6"/></clipPath><g clip-path="url(#uv)">' + shot("quality.jpg", 92, 90, 96, 76, (0, K.get("chat_top", 22), 100, 79.2)) + "</g>" + play(105, 153, 9)
    return svg(310, 212, SOFT, C(155, 120, 122, "#e2f2ea") + b + chat(114, 177, 108, "Clear now, thank you", "#cdebdc") + "</g>")
def u_staff():
    row = lambda y, w, ok: (tick(203, y, 5.5) if ok else C(203, y, 5, "none", 'stroke="#b9c4bc" stroke-width="1.6"')) + R(213, y - 2.4, w, 4.8, 2.4, "#cfd5cc" if ok else "#e3e5dd")
    b = R(38, 20, 234, 146, 11, "#0c1210") + R(45, 27, 220, 132, 5, "#fff") + R(45, 27, 220, 17, 5, "#f0eee6") + R(45, 36, 220, 8, 0, "#f0eee6") + T(54, 38.8, "Staff training", 8.6, DEEP, "start", 700)
    b += R(54, 52, 132, 86, 4, "#f5f6f0", 'stroke="#e2e4da" stroke-width="1"') + shot("step_graphics.jpg", 56, 53, 128, 82, (0, 47, 100, 63.6)) + R(54, 145, 132, 4, 2, "#e3e5dd") + R(54, 145, 74, 4, 2, ACC) + C(128, 147, 4, ACC)
    b += T(197, 62, "Lessons", 9, DEEP, "start", 700) + row(77, 40, 1) + row(93, 32, 1) + row(109, 42, 0) + row(125, 28, 0)
    return svg(310, 212, SAND, C(155, 104, 116, "#f0e9dc") + b + '<path d="M14 166H296l-9 13a8 8 0 0 1 -6 3H29a8 8 0 0 1 -6 -3z" fill="#2c3f37"/>' + R(128, 166, 54, 5, 2.5, "#1b2b25"))
def u_community():
    seat = lambda x, y, k, f: G(f"translate({x} {y}) scale({k})", person(0, 0, 1, f))
    stage = '<path d="M0 150H310V212H0z" fill="#b9d9ca"/>' + P("M155 128V150", DEEP, 5)
    scr = R(66, 14, 178, 118, 6, DEEP) + R(71, 19, 168, 108, 3, "#f8f9f4") + shot("use_school.jpg", 101, 20, 108, 106, (2, 37, 96, 94.2))
    side = R(22, 48, 30, 100, 3, GRN) + C(37, 64, 6, MINT) + "".join(R(28, y, w, 3.4, 1.7, "#7fb79e") for y, w in ((80, 18), (88, 14), (96, 17))) + R(18, 147, 38, 4, 2, DEEP) + '<path d="M262 104H294L289 150H267z" fill="#2c3f37"/>' + R(258, 98, 40, 8, 3, DEEP) + P("M272 98L268 84", DEEP, 2) + C(267.5, 83, 2.6, DEEP)
    return svg(310, 212, SOFT, stage + scr + side + "".join(seat(x, 186, 1.35, "#3d6b58") for x in range(20, 310, 45)) + "".join(seat(x, 208, 1.6, DEEP) for x in range(-2, 330, 52)))
def u_school(finance=False):
    bar = lambda x, h, y: R(x, 124 - h, 24, h, 3, MINT if h < 50 else GRN) + T(x + 12, 137, y, 8, "#5d6a63", "middle", 600)
    interest = T(52, 57, "Interest", 17) + T(52, 71, "Savings grow every year", 8.6, "#5d6a63", "start", 600) + P("M52 125H196", "#d9d9cf", 1.4) + bar(64, 22, "Year 1") + bar(110, 32, "Year 2") + bar(156, 50, "Year 3")
    lesson = T(52, 57, K["board"][0], 17) + "".join(tick(60, y, 7) + T(74, y + 4.4, w, 12.5, DEEP, "start", 700) for y, w in zip((78, 100, 122), K["board"][1])) + R(142, 66, 52, 66, 4, "#fff", 'stroke="#cfd3c8" stroke-width="1.2"') + "".join(R(149, y, w, 3.6, 1.8, c) for y, w, c in ((76, 38, "#dcdfd4"), (84, 30, "#dcdfd4"), (92, 38, YEL), (100, 24, "#dcdfd4"))) + P("M150 121c4 -9 7 -7 5 -1s5 3 7 -2 4 4 10 0", GRN, 1.8)
    tablet = G("rotate(-2 124 92)", R(30, 24, 188, 134, 13, "#0c1210") + R(38, 32, 172, 118, 6, "#fff") + (interest if finance else lesson))
    book = G("rotate(5 250 120)", R(214, 62, 76, 112, 5, "#fff") + R(214, 62, 9, 112, 4, GRN) + "".join(R(231, y, w, 3.4, 1.7, "#dcdfd4") for y, w in ((80, 48), (92, 40), (104, 48), (116, 34), (128, 46), (140, 28)))) + G("translate(206 178) rotate(-68)", R(-4, -52, 8, 60, 2, ACC) + f'<path d="M-4 8H4L0 18z" fill="#e9d3b0"/>' + R(-4, -58, 8, 8, 3, DEEP))
    return svg(310, 212, SAND, C(155, 108, 118, "#f0e9dc") + tablet + book)

# drawn reel screens for topics with no finished reel yet. 100 x 177.8, main graphic between y 48 and 110. Always tagged "Example": never shown as client work.
def frame(title, graphic, cap):
    a, b = cap
    grid = P("M20 0V178M40 0V178M60 0V178M80 0V178M0 30H100M0 60H100M0 90H100M0 120H100M0 150H100", "#e9ede3", .5)
    return R(0, 0, 100, 178, 0, "#f5f7f1") + grid + R(8, 11, 25, 8, 4, MINT) + T(20.5, 16.8, "Example", 5, DEEP, "middle") + T(50, 39, title, 11.5, DEEP, "middle") + graphic \
        + R(8, 121, 84, 14, 4, "#fff", 'stroke="#dfe4d8" stroke-width=".6"') + f'<text x="50" y="130.600" font-size="7.4" font-weight="800" text-anchor="middle" letter-spacing="-.02em" fill="{DEEP}">{a} <tspan fill="#2f9e12">{b}</tspan></text>'
edge = f'stroke="{DEEP}" stroke-width=".9"'
def doc(label):
    return G("rotate(-3 50 79)", R(26, 48, 48, 62, 4, "#fff", edge) + T(50, 60, label, 8.5, DEEP, "middle") + "".join(R(33, y, w, 3.4, 1.7, c) for y, w, c in ((67, 34, "#ddd6c9"), (74, 28, YEL), (81, 34, "#ddd6c9"), (88, 22, "#ddd6c9")))
             + P("M34 102c3 -8 6 -6 5 -1s4 3 6 -2 4 3 9 0", GRN, 1.8)) + tick(73, 103, 9)
def cards(a, b):
    one = lambda x, f, t: R(x, 52, 38, 54, 6, f, edge) + C(x + 19, 69, 9, "#fff") + person(x + 19, 72.5, .5, DEEP) + T(x + 19, 93, t, 8.6, DEEP, "middle")
    return one(9, MINT, a) + one(53, YEL, b)
def checks(*rows):
    return "".join(R(12, y, 76, 16, 5, "#fff", edge) + tick(23, y + 8, 5) + T(32, y + 11, x, 8.2) for y, x in zip((50, 70.5, 91), rows))
def steps(*rows):
    return P("M24 58V100", DEEP, 2) + "".join(C(24, y, 8, f, edge) + T(24, y + 3, str(n), 8.5, DEEP, "middle") + T(38, y + 3.4, x, 9.5) for n, (y, x, f) in enumerate(zip((57, 79, 101), rows, (MINT, YEL, SAND)), 1))
def court():
    return f'<path d="M16 66L50 48L84 66z" fill="{MINT}" {edge} stroke-linejoin="round"/>' + "".join(R(x, 69, 8, 27, 1, "#fff", edge) for x in (22, 38, 54, 70)) + R(16, 98, 68, 6, 1, YEL, edge) + R(12, 104, 76, 6, 1, DEEP)
