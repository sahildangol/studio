"""Drawn pictures for the pitch (page 2 steps, graphic posts, price cards). Flat style, deck colours only."""
DEEP, MINT, ACC, YEL, CREAM, GRN = "#16241f", "#9fe3c4", "#d4451f", "#ffd23f", "#f3e9d8", "#1f6247"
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
def cover(x, y, k=1, rot=0):
    return G(f"translate({x} {y}) rotate({rot}) scale({k})", R(-4, -4, 78, 138, 13, "#0c1210") + R(0, 0, 70, 130, 10, "#20493b") + C(35, 40, 27, "#2f6a55") + family(36, 52, .62)
             + T(35, 88, "1 lakh", 19, "#fff", "middle") + T(35, 102, "Swasthya bima", 8.6, MINT, "middle"))

def plan():
    b = R(48, 32, 132, 128, 12, "#fff") + f'<path d="M48 62V44a12 12 0 0 1 12-12H168a12 12 0 0 1 12 12V62z" fill="{ACC}"/>' + "".join(R(x, 22, 8, 22, 4) for x in (78, 142))
    hot = {(1, 0): MINT, (4, 1): ACC, (2, 2): MINT, (5, 3): YEL}
    b += "".join(R(60 + i * 18.5, 72 + j * 21, 14, 15, 3.5, hot.get((i, j), "#eee9df")) for i in range(6) for j in range(4))
    b += P("M137.500 97.500l5.500 3.500-5.500 3.500z", "#fff", 1.5, "#fff")
    return svg(250, 180, MINT, b + G("translate(168 92) rotate(7)", R(0, 0, 68, 58, 4, YEL) + T(34, 27, "Health", 13.5, DEEP, "middle") + T(34, 43, "insurance", 13.5, DEEP, "middle") + C(34, 3, 5, ACC)))
def research():
    im = lambda x, y, w: f'<image href="assets/step_research.jpg" x="{x}" y="{y}" width="{w}" height="{w * .66}"/>'
    lens = f'<clipPath id="ln"><circle cx="172" cy="100" r="37"/></clipPath>{C(172, 100, 37, "#fff")}<g clip-path="url(#ln)">' + f'<image href="@RESEARCH@" x="-20" y="-43" width="400" height="264"/>' + R(133, 93, 80, 17, 2, "#7bf02a", 'opacity=".4"') + "</g>"
    return svg(250, 180, CREAM, G("rotate(-4 110 90)", R(20, 26, 176, 124, 5, "#fff") + im(26, 30, 164)) + P("M200 128L226 156", ACC, 13) + lens + C(172, 100, 37, "none", f'stroke="{DEEP}" stroke-width="7"') + tick(32, 36, 15))
def script():
    ln = lambda y, w: R(76, y, w, 6, 3, "#e6e0d5")
    pencil = G("translate(196 38) rotate(28)", R(-8, 0, 16, 74, 2, YEL) + R(-8, -12, 16, 13, 4, ACC) + f'<path d="M-8 74H8L0 94z" fill="#f6dcb5"/><path d="M-3 86.500H3L0 94z" fill="{DEEP}"/>')
    return svg(250, 180, "#f9cbbb", G("rotate(-3 120 90)", R(60, 14, 122, 156, 8, "#fff") + R(73, 45, 56, 16, 3, "#c9f5a6") + T(76, 36, "3,500 tirda", 13) + T(76, 57.5, "1 lakh ko", 13) + T(76, 79, "ilaj", 13) + ln(90, 88) + ln(103, 72))
               + G("rotate(-9 120 140)", R(74, 122, 94, 30, 8, "#fff", f'stroke="{GRN}" stroke-width="4"') + T(121, 142.5, "Approved", 16, GRN, "middle")) + pencil)
def voice():
    bars = "".join(R(x, 82 - h / 2, 6, h, 3, MINT, 'opacity=".85"') + R(244 - x, 82 - h / 2, 6, h, 3, MINT, 'opacity=".85"') for x, h in ((18, 14), (30, 34), (42, 58), (54, 30), (66, 46), (78, 20)))
    return svg(250, 180, DEEP, bars + R(101, 22, 48, 86, 24, ACC) + "".join(P(f"M112 {y}H138", "#b93d1c", 4) for y in (46, 58, 70)) + R(101, 82, 48, 7, 0, "#fff") + P("M88 80v8a37 37 0 0 0 74 0v-8", "#fff", 6) + P("M125 126v26M98 154h54", "#fff", 7))
def edit():
    seg = lambda y, f, parts: "".join(R(50 + x, y, w, 9, 2.5, f) for x, w in parts)
    b = R(34, 14, 182, 130, 10, "#0c1210") + R(41, 21, 168, 116, 4, "#20332d") + R(18, 144, 214, 10, 5, "#0c1210")
    b += R(80, 26, 90, 62, 4, "#f8f9f4") + f'<path d="M94 48L125 33L156 48z" fill="#7df527" stroke="{DEEP}" stroke-width="2.500" stroke-linejoin="round"/>' + "".join(R(x, 50, 5, 12, 0, DEEP) for x in (99, 114, 130, 145)) + G("translate(125 78) scale(.62)", person(-34, 0, 1.1, GRN) + person(-11, 0, 1.1, ACC) + person(11, 4, .75, YEL) + person(32, 0, 1, DEEP))
    b += "".join(R(50, y, 20, 14, 4, "#3b5249") + R(180, y, 20, 14, 4, "#3b5249") for y in (28, 48, 68))
    b += seg(95, ACC, ((0, 44), (47, 30), (80, 70))) + seg(108, MINT, ((12, 38), (60, 52), (118, 26))) + seg(121, YEL, ((0, 90), (94, 56)))
    return svg(250, 180, "#cdeedd", b + P("M128 91V134", "#fff", 3) + C(128, 92, 5, "#fff"))
def sound():
    ph = R(84, 12, 82, 190, 15, "#0c1210") + R(90, 18, 70, 178, 10, "#20493b") + C(125, 62, 30, "#2f6a55") + family(126, 76, .72)
    cap = R(28, 96, 194, 34, 9, "#fff") + f'<text x="125" y="119" font-size="19" font-weight="800" text-anchor="middle" letter-spacing="-.02em" fill="{DEEP}">5 jana ko <tspan fill="#2f9e12">pariwar</tspan></text>'
    bars = "".join(R(100 + i * 9, 154 - h / 2, 5, h, 2.5, MINT) for i, h in enumerate((10, 20, 30, 16, 26, 12)))
    return svg(250, 180, YEL, ph + bars + cap + note(46, 52, 1.5, ACC) + note(200, 40, 1.2, DEEP) + note(206, 156, 1.1, ACC) + note(40, 158, 1, DEEP))
def covercap():
    card = R(112, 38, 122, 102, 10, "#fff") + T(124, 62, "Pura pariwar", 14) + T(124, 79, "ko ilaj, euta", 14) + T(124, 96, "bima ma.", 14) + T(124, 122, "#SwasthyaBima", 12.5, GRN)
    return svg(250, 180, CREAM, card + cover(28, 22, 1.02, -5))
def posted():
    b = ""
    for x, n in ((22, "Instagram"), (206, "Facebook"), (390, "TikTok")):
        b += cover(x, 25, .98) + T(x + 86, 80, n, 17.5) + tick(x + 97, 102, 11) + T(x + 114, 107, "Posted", 14, GRN)
    return svg(565, 180, MINT, b)

def g_office():
    win = "".join(R(x, y, 9, 9, 1.5, YEL) for x in (44, 60, 76) for y in (22, 37))
    return f'<svg viewBox="0 0 130 78">{R(34, 12, 62, 62, 4, "#fff")}{win}{R(57, 54, 16, 20, 2, DEEP)}{P("M14 74H116", "#fff", 5)}{P("M34 12L65 1L96 12z", DEEP, 2, DEEP)}{G("translate(104 30)", P("M0 0V44", "#fff", 4) + R(0, -2, 20, 14, 2, YEL))}</svg>'
def g_trophy():
    return f'<svg viewBox="0 0 130 78">{P("M46 16H32c0 18 8 24 18 25M84 16h14c0 18-8 24-18 25", ACC, 6)}<path d="M44 6H86V28a21 21 0 0 1-42 0z" fill="{YEL}"/>{R(60, 48, 10, 14, 0, ACC)}{R(46, 61, 38, 12, 3, DEEP)}<path d="M65 13l3.500 7 7.700 1-5.600 5.400 1.300 7.600-6.900-3.600-6.900 3.600 1.300-7.600-5.600-5.400 7.700-1z" fill="#fff"/>{R(14, 10, 8, 8, 2, ACC, "transform=rotate(20)")}{C(20, 46, 4, "#fff")}{C(112, 14, 4, ACC)}{R(106, 44, 7, 7, 2, DEEP)}</svg>'
def g_event():
    return f'<svg viewBox="0 0 130 78">{R(25, 3, 80, 44, 4, "#1f4a3b")}{"".join(R(42 + i * 17, 40 - h, 11, h, 2, f) for i, (h, f) in enumerate(((10, MINT), (18, MINT), (28, YEL))))}{"".join(person(x, 68, .95, f) for x, f in ((22, ACC), (51, DEEP), (80, ACC), (108, DEEP)))}</svg>'

def reels(per_week, on_dark=False):
    """4 weeks side by side, one small phone per video"""
    w, h, dx = 25, 44, 10
    cw = w + dx * (per_week - 1); gap = 14; tot = 4 * cw + 3 * gap
    edge = "#fff" if on_dark else "#0c1210"
    b = ""
    for k in range(4):
        for n in range(per_week):
            x = k * (cw + gap) + n * dx
            b += R(x + 1.5, 1.5, w - 3, h - 3, 5, (ACC, MINT, YEL)[(n + k) % 3], f'stroke="{edge}" stroke-width="3"')
        b += P(f"M{x + 10} 17l7 5-7 5z", DEEP, 1.5, DEEP)
    return f'<svg class="rl" viewBox="-1 -1 {tot + 2} {h + 2}" style="width:{(tot + 2) * .205:.1f}mm">{b}</svg>'
def squares(n):
    b = "".join(R(i * 24 + 1.5, 1.5, 17, 17, 4, (MINT, YEL, ACC)[i % 3]) + C(i * 24 + 7, 7.5, 2, "#fff") + f'<path d="M{i * 24 + 4} 16l5-6 3.500 3.500 1.500-1.500 3 4z" fill="{DEEP}"/>' for i in range(n))
    return f'<svg class="sq" viewBox="0 0 {n * 24 - 4} 20" style="width:{(n * 24 - 4) * .235:.1f}mm">{b}</svg>'

def service_record():
    """service 1: your speaker in front of a phone on a tripod"""
    scr = R(214, 22, 74, 128, 13, "#0c1210") + R(220, 28, 62, 116, 8, MINT) + person(251, 118, 2.1, DEEP) + R(226, 34, 34, 13, 6.5, "#0c1210") + C(233, 40.5, 3, "#ff4b3a") + T(239, 44.3, "REC", 9, "#fff")
    tri = P("M251 150V168M251 168L226 214M251 168L276 214M251 168V210", "#0c1210", 6)
    return f'<svg class="sv" viewBox="18 -56 300 270">{R(-150, -80, 700, 320, 0, "#f3825f")}{tri}{scr}{person(100, 158, 5.4, "#fff")}{P("M160 92c10 6 10 22 0 28M174 80c18 12 18 40 0 52", "#fff", 6)}</svg>'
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

# page 3: where the videos get used. Real reel graphics on the screens, people drawn. Tile is 310 x 212.
SK = ("#c68a5f", "#e2ab7d", "#a56c46")
def shot(name, x, y, w, h, box):
    """a crop of a reel frame; box = left, top, width, height as shares of a 9:16 frame 100 wide"""
    l, t, bw, bh = box
    return f'<svg x="{x}" y="{y}" width="{w}" height="{h}" viewBox="{l} {t} {bw} {bh}" preserveAspectRatio="xMidYMid slice"><image href="assets/{name}" x="0" y="0" width="100" height="177.8"/></svg>'
def back(x, y, k, top, sk=SK[0], bun=False, hand=False):
    arm = P("M27 12C36 -4 35 -20 34 -34", top, 12) + C(34, -42, 7.5, sk) if hand else ""
    return G(f"translate({x} {y}) scale({k})", arm + R(-6, -22, 12, 20, 5, sk) + f'<path d="M-36 40V10C-36 -4 -22 -9 0 -9S36 -4 36 10V40z" fill="{top}"/>' + C(-17, -36, 4, sk) + C(17, -36, 4, sk)
             + f'<path d="M-17 -30V-40a17 17 0 0 1 34 0V-30C14 -20 -14 -20 -17 -30z" fill="{DEEP}"/>' + (C(0, -61, 8) if bun else ""))
def host(x, y, k, top, sk=SK[1], bun=False, flip=1):
    face = C(0, -84, 15, sk) + (f'<path d="M-17 -72V-86a17 17 0 0 1 34 0V-72C12 -76 12 -88 4 -92C-4 -88 -12 -88 -12 -72z" fill="{DEEP}"/>' if bun else f'<path d="M-16 -84C-18 -106 18 -106 16 -84C10 -92 -8 -92 -16 -84z" fill="{DEEP}"/>')
    face += C(-5, -83, 1.7) + C(6, -83, 1.7) + P("M-4 -76Q1 -72 6 -76", DEEP, 2)
    return G(f"translate({x} {y}) scale({k * flip} {k})", R(-14, -6, 12, 62, 3, DEEP) + R(3, -6, 12, 62, 3, DEEP) + P("M-16 -50L-23 -22L-16 -4", top, 10) + R(-5, -74, 10, 16, 4, sk)
             + f'<path d="M-20 4V-48a14 14 0 0 1 14 -14H6a14 14 0 0 1 14 14V4z" fill="{top}"/>' + P("M16 -52L34 -62L50 -78", top, 10) + C(53, -82, 6.5, sk) + face)
bubble = lambda x, y, w, t, f, tail: R(x, y, w, 30, 11, f) + f'<path d="{tail}" fill="{f}"/>' + T(x + w / 2, y + 20, t, 12.5, DEEP, "middle")

def avatar(x, y, bg, top, sk, bun=False, flip=1):
    return f'<clipPath id="av{x}"><circle cx="{x}" cy="{y}" r="25"/></clipPath>' + C(x, y, 28, "#fff") + C(x, y, 25, bg) + f'<g clip-path="url(#av{x})">' + host(x, y + 66, .92, top, sk, bun, flip) + "</g>"
def u_customers():
    ph = R(94, 10, 122, 230, 21, "#0c1210") + '<clipPath id="uc"><rect x="100" y="16" width="110" height="218" rx="16"/></clipPath><g clip-path="url(#uc)">' + shot("quality.jpg", 100, 16, 110, 196, (0, 0, 100, 177.8)) + "</g>"
    play = C(155, 184, 16, "#fff") + P("M150 176l13 8-13 8z", ACC, 3, ACC)
    return svg(310, 212, MINT, C(155, 116, 118, "#b9ecd5") + ph + play + bubble(12, 44, 96, "IPO ke ho?", "#fff", "M32 72L36 88L54 72z")
               + bubble(202, 96, 98, "Now I get it!", YEL, "M258 124L274 140L280 124z") + avatar(42, 120, CREAM, ACC, SK[1], True) + avatar(268, 172, CREAM, GRN, SK[0]))
def u_staff():
    tv = R(50, 14, 182, 112, 8, "#0c1210") + R(56, 20, 170, 100, 4, "#f8f9f4") + shot("step_graphics.jpg", 64, 21, 154, 98, (0, 47, 100, 63.6))
    table = f'<path d="M24 212L46 166H238L260 212z" fill="#fff"/>' + "".join(C(x, 184, 7.5, MINT) + C(x, 184, 4.5, GRN) for x in (97, 187))
    return svg(310, 212, "#f9cbbb", R(0, 158, 310, 54, 0, "#f2b09b") + tv + host(272, 146, 1.02, ACC, SK[1], True, -1) + table
               + back(52, 190, .92, GRN, SK[0]) + back(142, 206, .92, YEL, SK[1], True) + back(230, 194, .92, DEEP, SK[2]))
def u_community():
    hills = C(258, 40, 18, YEL) + '<path d="M0 108L52 54L96 96L150 42L214 100L262 66L310 104V212H0z" fill="#8fd3b3"/><path d="M0 132C60 104 110 128 160 116S260 104 310 126V212H0z" fill="#4f9f7e"/>' + R(0, 164, 310, 48, 0, GRN)
    house = lambda x, y, c: R(x, y, 34, 24, 1, c) + f'<path d="M{x - 6} {y}L{x + 17} {y - 17}L{x + 40} {y}z" fill="{ACC}"/>' + R(x + 13, y + 9, 9, 15, 1, DEEP)
    scr = P("M108 150L98 178M202 150L212 178", DEEP, 5) + R(88, 18, 134, 134, 5, DEEP) + R(94, 24, 122, 122, 2, "#f8f9f4") + shot("use_school.jpg", 97, 26, 116, 118, (2, 37, 96, 97.6))
    return svg(310, 212, "#d5f3e5", hills + house(20, 108, "#fff") + scr + host(258, 158, .86, YEL, SK[2], False, -1)
               + "".join(back(x, y, .66, c, sk, b) for x, y, c, sk, b in ((34, 192, ACC, SK[1], True), (86, 198, "#fff", SK[0], False), (138, 193, MINT, SK[2], True), (190, 199, ACC, SK[1], False), (242, 194, "#fff", SK[0], True), (288, 200, MINT, SK[2], False))))
def u_school(finance=False):
    coins = lambda x, n: "".join(f'<rect x="{x}" y="{112 - i * 8}" width="30" height="9" rx="4" fill="{YEL}" stroke="#c98a00" stroke-width="1.6"/>' for i in range(n))
    interest = T(44, 46, "Interest", 19, "#fff") + "".join(coins(x, n) + T(x + 15, 130, y, 8.6, "#fff", "middle") for x, n, y in ((58, 3, "Year 1"), (110, 5, "Year 2"), (162, 8, "Year 3"))) + P("M66 78C96 72 124 60 146 42M146 42l-11 1M146 42l-5 10", MINT, 3)
    paper = G("rotate(-3 78 84)", R(46, 32, 74, 92, 5, "#fff") + T(83, 49, "Contract", 12, DEEP, "middle") + "".join(R(56, y, w, 4.5, 2, c) for y, w, c in ((58, 54, "#ddd6c9"), (67, 46, "#ddd6c9"), (76, 54, YEL), (85, 38, "#ddd6c9")))
              + P("M57 110c5 -12 9 -10 7 -2s6 4 9 -3 5 5 13 0", GRN, 2.4) + C(106, 108, 8.5, ACC) + P("M102 108l3 3 5-6", "#fff", 2.2))
    board = R(24, 14, 200, 126, 6, "#b98652") + R(31, 21, 186, 112, 3, "#20493b") + (interest if finance else paper + "".join(C(143, y, 8, MINT) + P(f"M139 {y}l3 3 5-6", DEEP, 2.4) + T(157, y + 5, w, 14, "#fff") for y, w in ((50, "Who"), (78, "What"), (106, "When"))))
    desk = lambda x: R(x - 40, 198, 80, 14, 3, "#b98652")
    return svg(310, 212, CREAM, R(0, 164, 310, 48, 0, "#e3d2b4") + board + host(270, 152, 1.02, GRN, SK[1], False, -1)
               + back(54, 194, .8, ACC, SK[0], True) + back(148, 194, .8, YEL, SK[2], False, True) + back(240, 194, .8, ACC, SK[1]) + desk(54) + desk(148) + desk(240))
