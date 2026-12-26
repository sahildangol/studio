"""Drawn reel screens for the consultancy and legal pitches: "Your topics, made simple" page, cover phones, page 8 phones.
Our own reel style, 100 x 178, always tagged "Example" (no finished reel on these topics yet). No figures or rules that could be wrong."""
from illus import R, C, P, T, G, DEEP, MINT, ACC, YEL, GRN, SOFT, SAND, tick, person, doc, cards, checks, steps, court
CORAL, PALE, GREY = SAND, "#f5f7f1", "#ddd6c9"
E = f'stroke="{DEEP}" stroke-width=".9"'
M = lambda x, y, t, s=7, f=DEEP, w=800: T(x, y, t, s, f, "middle", w)
def scr(bg, a, b, body, cap):
    ink = "#fff" if bg == DEEP else DEEP
    glow = C(50, 100, 46, "#fff", f'opacity="{.07 if bg == DEEP else .3}"')
    return R(0, 0, 100, 178, 0, bg) + glow + R(7, 9, 26, 9, 4.5, "#2f4a40" if bg == DEEP else (MINT if bg == PALE else "#fff")) + M(20, 15.2, "Example", 5, ink) \
        + M(50, 36, a, 12.6, ink) + M(50, 50, b, 12.6, MINT if bg == DEEP else (ACC if bg in (PALE,) else DEEP)) + body \
        + ("" if not cap else R(11, 149, 78, 14.5, 5, "#fff") + f'<text x="50" y="159" font-size="{min(7.8, 135 / len(" ".join(cap)))}" font-weight="800" text-anchor="middle" letter-spacing="-.02em" fill="{DEEP}">{cap[0]} <tspan fill="#2f9e12">{cap[1]}</tspan></text>')
low = lambda g, dy=20: G(f"translate(0 {dy})", g)
plane = lambda x, y, r=0, k=1, f=ACC: G(f"translate({x} {y}) rotate({r}) scale({k})", f'<path d="M-11 -2L12 -9 3 11 -1 3z" fill="{f}" stroke="{DEEP}" stroke-width="1.3" stroke-linejoin="round"/>' + P("M-1 3L12 -9", DEEP, 1.1))
pin = lambda x, y, f=ACC: f'<path d="M{x} {y}c-3 -6 -7 -8 -7 -13a7 7 0 0 1 14 0c0 5 -4 7 -7 13z" fill="{f}" {E}/>' + C(x, y - 13, 2.4, "#fff")
house = lambda x, y, k=1, f="#fff": G(f"translate({x} {y}) scale({k})", R(-15, -4, 30, 22, 1, f, E) + f'<path d="M-20 -3L0 -20L20 -3z" fill="{ACC}" {E} stroke-linejoin="round"/>' + R(-4, 6, 8, 12, 1, DEEP) + R(7, 2, 5, 5, .8, YEL) + R(-12, 2, 5, 5, .8, YEL))
lines = lambda x, y, ws, c=GREY: "".join(R(x, y + i * 7, w, 3, 1.5, c) for i, w in enumerate(ws))
sign = lambda x, y: P(f"M{x} {y}c3 -8 6 -6 5 -1s4 3 6 -2 4 3 9 0", GRN, 1.7)

# study abroad
def noc():
    b = P("M12 132C10 96 34 70 84 72", DEEP, 1.5, "none", 'stroke-dasharray="1 4"') + G("rotate(-5 47 104)", R(24, 72, 46, 64, 4, "#fff", E) + R(24, 72, 46, 12, 4, GRN) + R(24, 79, 46, 5, 0, GRN) + M(47, 80.5, "NOC", 7.5, "#fff") + lines(31, 92, (32, 26, 32, 18)) + sign(31, 129))
    return b + G("rotate(-14 69 122)", C(69, 122, 12.5, "none", f'stroke="{ACC}" stroke-width="2.4"') + C(69, 122, 9.6, "#fff") + P("M64 122l4 4 7 -8", ACC, 2.6)) + plane(83, 72, 4, 1.05, YEL)
def course():
    col = lambda x, f, t, w, a, b: R(x, 62, 39, 78, 6, "#fff", E) + f'<path d="M{x} 78V68a6 6 0 0 1 6 -6h27a6 6 0 0 1 6 6v10z" fill="{f}" {E}/>' + M(x + 19.5, 73.3, t, 7.2) + T(x + 6, 90, "Time", 5, "#6d776f") + R(x + 6, 93.5, 27, 5, 2.5, "#eceee6") + R(x + 6, 93.5, w, 5, 2.5, f if f != YEL else "#f0b800") + T(x + 6, 111, "Focus", 5, "#6d776f") + T(x + 6, 119, a, 7) + T(x + 6, 133, b, 5.4, GRN)
    return col(8, MINT, "Diploma", 12, "Skills", "Hands-on") + col(53, YEL, "Degree", 27, "Theory", "In depth") + C(50, 99, 7, DEEP) + M(50, 101.2, "or", 6, "#fff")
def papers():
    b = G("rotate(13 74 84)", R(56, 62, 32, 44, 4, ACC, E) + C(72, 80, 8, "none", f'stroke="{YEL}" stroke-width="1.6"') + P("M64 80h16M72 72c-5 5-5 11 0 16M72 72c5 5 5 11 0 16", YEL, 1.3))
    b += R(12, 67, 64, 74, 5, "#fff", E) + R(32, 62, 24, 9, 3, YEL, E)
    return b + "".join(tick(26, y, 4.6) + T(34, y + 2.4, t, 6.6) for y, t in ((82, "Passport"), (96, "Offer letter"), (110, "Marksheet"))) + C(26, 124, 4.6, "#fff", E) + T(34, 126.4, "Bank papers", 6.6)
def week():
    b = R(9, 62, 82, 66, 6, "#fff", E) + "".join(M(18.5 + i * 10.5, 72, d, 5.6, "#6d776f") for i, d in enumerate("MTWTFSS"))
    slot = {(0, 0): GRN, (0, 1): GRN, (1, 0): GRN, (2, 0): GRN, (2, 1): GRN, (3, 1): GRN, (4, 0): GRN, (1, 3): ACC, (3, 3): ACC, (5, 1): ACC, (5, 2): ACC}
    b += "".join(R(14.3 + i * 10.5, 77 + j * 11.6, 8.4, 9.6, 2.2, slot.get((i, j), "#eceee6")) for i in range(7) for j in range(4))
    return b + C(26, 137, 3.4, GRN) + T(32, 139.4, "Class", 6.8) + C(60, 137, 3.4, ACC) + T(66, 139.4, "Job", 6.8)
def cost():
    import math
    parts, a, b = ((.46, GRN), (.27, ACC), (.16, YEL), (.11, MINT)), -90, ""
    for p, f in parts:
        z = a + p * 360; q = lambda d: (50 + 25 * math.cos(math.radians(d)), 88 + 25 * math.sin(math.radians(d))); (x0, y0), (x1, y1) = q(a + 1.6), q(z - 1.6)
        b += P(f"M{x0:.1f} {y0:.1f}A25 25 0 {int(p > .5)} 1 {x1:.1f} {y1:.1f}", f, 12).replace('stroke-linecap="round"', ""); a = z
    return b + M(50, 87, "One", 7.6) + M(50, 95.5, "year", 7.6) + "".join(C(x, y, 3.2, f) + T(x + 6, y + 2.3, t, 6.6) for x, y, f, t in ((17, 128, GRN, "Tuition"), (57, 128, ACC, "Rent"), (17, 140, YEL, "Food"), (57, 140, MINT, "Travel")))
def firstweek():
    b = R(8, 62, 84, 80, 7, "#fff", E) + P("M24 84C44 70 80 74 74 92S24 98 28 116s36 14 48 12", GREY, 7) + P("M24 84C44 70 80 74 74 92S24 98 28 116s36 14 48 12", DEEP, 1.4, "none", 'stroke-dasharray="1 4"')
    return b + "".join(pin(x, y, f) + T(tx, ty, t, 6.2, DEEP, an) for x, y, f, t, tx, ty, an in ((24, 85, ACC, "Airport", 33, 71, "start"), (74, 95, YEL, "Room", 65, 90, "end"), (28, 118, MINT, "SIM", 45, 111, "start"), (76, 131, ACC, "Bank", 67, 138, "end")))
def globe():
    g = C(50, 103, 33, "#2f6a55", f'stroke="{MINT}" stroke-width="1.6"') + "".join(P(d, MINT, 1.1, "none", 'opacity=".7"') for d in ("M17 103H83", "M22 86C38 92 62 92 78 86", "M22 120C38 114 62 114 78 120", "M50 70c-20 18-20 48 0 66", "M50 70c20 18 20 48 0 66"))
    return g + P("M34 112C40 82 62 78 74 90", YEL, 1.8, "none", 'stroke-dasharray="1 4"') + pin(34, 114, ACC) + pin(75, 92, YEL) + pin(62, 126, MINT) + plane(56, 82, 8, .75, "#fff")
def interview():
    q = lambda x, y, w, t, f, ink, tail: R(x, y, w, 17, 6, f, E) + f'<path d="{tail}" fill="{f}" {E} stroke-linejoin="round"/>' + R(x + 2, y + 3, w - 4, 11, 4, f) + T(x + 6, y + 10.8, t, 6.4, ink)
    return q(9, 60, 60, "Why this course?", "#fff", DEEP, "M18 76l-3 7 11 -7z") + q(31, 82, 60, "My plan is...", MINT, DEEP, "M82 98l3 6 -11 -6z") + G("translate(24 131.5) scale(1.0)", person(0, 0, 1, DEEP)) + G("translate(76 131.5) scale(1.0)", person(0, 0, 1, ACC)) + R(10, 141, 80, 3, 1.5, DEEP)

# law and tax
def contract():
    b = G("rotate(-4 45 102)", R(18, 62, 52, 78, 4, "#fff", E) + M(44, 73, "Agreement", 6.8) + lines(25, 80, (38, 32)) + R(23, 93, 42, 14, 2, "#ffe48a") + lines(25, 95.5, (36, 30), "#8a7a35") + lines(25, 112, (38, 24)) + sign(26, 133))
    return b + P("M78 118L89 131", ACC, 6) + C(68, 104, 16, "#fff", 'opacity=".55"') + C(68, 104, 16, "none", f'stroke="{DEEP}" stroke-width="3"') + M(68, 108.6, "?", 14, ACC)
def notice(steps=True):
    b = R(20, 62, 60, 38, 3, "#fff", E) + M(50, 74, "Notice", 7.6) + lines(28, 80, (44, 34)) + f'<path d="M14 84L50 104L86 84V122a4 4 0 0 1 -4 4H18a4 4 0 0 1 -4 -4z" fill="{YEL}" {E} stroke-linejoin="round"/>' + P("M15 125L40 99M85 125L60 99", DEEP, 1.3)
    return b + C(82, 66, 8, ACC, E) + M(82, 69.8, "!", 10.5, "#fff") + "".join(R(x, 131, 25, 11, 5.5, DEEP) + M(x + 12.5, 138.6, t, 5.8, "#fff") for x, t in ((9, "Read"), (37.5, "Date"), (66, "Reply")) if steps)
def panvat():
    card = lambda x, f, t, a, b, ico: R(x, 62, 39, 78, 6, "#fff", E) + C(x + 19.5, 82, 13, f) + ico + M(x + 19.5, 111, t, 11) + M(x + 19.5, 122, a, 5.8, "#4c5a52") + M(x + 19.5, 130, b, 5.8, "#4c5a52")
    idc = R(18.5, 76, 18, 12, 2, "#fff", E) + C(23.5, 81, 2, DEEP) + P("M20.5 85.500h6M29 80h5M29 84h4", DEEP, 1.2)
    bill = f'<path d="M65.500 73h14v18l-2.300-2-2.400 2-2.300-2-2.400 2-2.300-2-2.300 2z" fill="#fff" {E} stroke-linejoin="round"/>' + P("M69 78h7M69 82h7", DEEP, 1.2)
    return card(8, MINT, "PAN", "Your tax", "number", idc) + card(53, YEL, "VAT", "Tax on", "your sales", bill)
def property_():
    b = P("M50 96V108M24 118V108H76V118", DEEP, 1.8) + house(50, 82, 1.05)
    return b + "".join(C(x, 127, 11.5, f, E) + person(x, 130.5, .62, DEEP if f != GRN else "#fff") for x, f in ((24, MINT), (50, "#fff"), (76, CORAL))) + P("M50 108V116", DEEP, 1.8)
def case():
    b = P("M26 78V130", "#4d6b5e", 2.4)
    for n, (y, t, f) in enumerate(((74, "File", MINT), (92.5, "Hearing", YEL), (111, "Evidence", CORAL), (129.5, "Decision", MINT)), 1):
        b += R(38, y - 7.5, 50, 15, 5, "#22392f") + T(44, y + 2.8, t, 7.6, "#fff") + C(26, y, 8, f) + M(26, y + 2.8, str(n), 8)
    return b
def fee():
    b = R(8, 62, 84, 66, 6, "#fff", E) + P("M17 118H84", GREY, 1.6)
    for x, h, k in ((20, 16, 5), (42, 28, 9), (64, 42, 14)): b += R(x, 118 - h, 9, h, 2, GRN) + R(x + 10, 118 - k, 9, k, 2, ACC)
    return b + P("M19 92C38 88 54 78 70 68M70 68l-7 .5M70 68l-3.500 6", DEEP, 1.5) + C(26, 137, 3.4, GRN) + T(32, 139.4, "Claim", 6.8) + C(62, 137, 3.4, ACC) + T(68, 139.4, "Fee", 6.8)
def scales():
    pan = lambda x, y, f: P(f"M{x} 76L{x - 13} {y}M{x} 76L{x + 13} {y}", MINT, 1.4) + f'<path d="M{x - 15} {y}h30c-1 9 -7 12 -15 12s-14 -3 -15 -12z" fill="{f}"/>'
    return P("M50 70V132", MINT, 3.4) + P("M22 76H78", MINT, 3.4) + C(50, 70, 4.5, YEL) + R(34, 131, 32, 6, 3, MINT) + pan(22, 104, YEL) + pan(78, 104, ACC) + person(22, 100, .62, "#fff") + person(78, 100, .62, "#fff")
def rent():
    key = C(76, 118, 9, YEL, E) + C(76, 118, 3.2, "#fff", E) + R(60, 116, 8.5, 4, 1, YEL, E)
    return house(31, 82, 1.0) + R(40, 74, 48, 66, 4, "#fff", E) + M(64, 85, "Agreement", 6.4) + "".join(tick(48.5, y, 3.8) + T(55, y + 2.2, t, 6.2) for y, t in ((95, "Rent"), (106, "Deposit"), (117, "Notice"))) + sign(48, 133) + G("translate(-52 12) rotate(-18 76 118)", key)

# finance: one topic per kind of client
def emi():
    b = R(8, 62, 84, 66, 6, "#fff", E) + P("M17 118H84", GREY, 1.6)
    for i, k in enumerate((26, 21, 15, 9, 4)): b += R(18 + i * 13.4, 118 - 40, 9.5, 40, 2, GRN) + R(18 + i * 13.4, 78, 9.5, k, 2, ACC)
    return b + C(20, 137, 3.4, ACC) + T(26, 139.4, "Interest", 6.6) + C(58, 137, 3.4, GRN) + T(64, 139.4, "Loan", 6.6)
def claim():
    b = P("M50 66C32 66 22 76 20 88H80C78 76 68 66 50 66z", DEEP, 1.5, ACC) + f'<path d="M35 88C36 74 44 67 50 66C56 67 64 74 65 88z" fill="{YEL}" {E}/>' + P("M50 62V100a5 5 0 0 0 10 0", DEEP, 2.2)
    return b + "".join(R(x, y, 38, 13, 5, "#fff", E) + C(x + 7.5, y + 6.5, 4.4, f) + M(x + 7.5, y + 8.6, str(n), 6) + T(x + 14.5, y + 8.8, t, 6.2) for n, (x, y, t, f) in enumerate(((10, 111, "Report", MINT), (52, 111, "Papers", YEL), (10, 128, "Survey", CORAL), (52, 128, "Paid", MINT)), 1))
def life():
    col = lambda x, f, t, rows: R(x, 62, 39, 78, 6, "#fff", E) + f'<path d="M{x} 78V68a6 6 0 0 1 6 -6h27a6 6 0 0 1 6 6v10z" fill="{f}" {E}/>' + M(x + 19.5, 73, t, 5.7) + "".join((tick(x + 8, y, 4.2) if ok else C(x + 8, y, 4.2, "#e3e5dc")) + T(x + 14, y + 2.1, w, 5.7, DEEP if ok else "#8b938c") for y, w, ok in rows)
    return col(8, MINT, "Term", ((95, "Cover", 1), (115, "Savings", 0))) + col(53, YEL, "Endowment", ((95, "Cover", 1), (115, "Savings", 1)))
def sip():
    b = R(8, 62, 84, 78, 6, "#fff", E) + f'<path d="M8 76V68a6 6 0 0 1 6 -6h72a6 6 0 0 1 6 6v8z" fill="{GRN}" {E}/>' + M(50, 72, "Every month", 7, "#fff")
    return b + "".join(R(14 + i * 25, 81 + j * 19.5, 22, 16.5, 3, "#eef0e8") + C(25 + i * 25, 89.3 + j * 19.5, 5.8, YEL, E) + M(25 + i * 25, 91.6 + j * 19.5, "Rs", 5.4) for i in range(3) for j in range(3))
def firstshare():
    b = P("M24 74V128", GREY, 3)
    b += "".join(C(24, y, 9.5, f, E) + M(24, y + 3, str(n), 8.5) + R(39, y - 9, 50, 18, 5, "#fff", E) + T(45, y + 2.6, t, 7.2) for n, (y, t, f) in enumerate(((73, "Demat", MINT), (99, "Broker", YEL), (125, "Order", CORAL)), 1))
    return b
def send():
    ph = lambda x, f: R(x, 66, 27, 48, 6, DEEP) + R(x + 2.5, 69, 22, 42, 4, f) + person(x + 13.5, 97, .72, DEEP)
    b = ph(9, YEL) + ph(64, MINT) + P("M40 92H60M60 92l-5 -4.500M60 92l-5 4.500", DEEP, 2.4) + C(50, 76, 7, YEL) + M(50, 78.6, "Rs", 6.4)
    return b + "".join(R(x, 124, 25, 12, 6, "#22392f") + M(x + 12.5, 132.2, t, 6, "#fff") for x, t in ((9, "Rate"), (37.5, "Fee"), (66, "Limit")))
FINANCE = dict(
    page=[(scr(PALE, "Your loan", "instalment", emi(), ("kista", "kasari?")), "For banks", "Loan EMI, month by month"),
          (scr(SOFT, "How to", "claim", claim(), ("dabi", "kasari garne?")), "For general insurers", "Claims, step by step"),
          (scr(SAND, "Term or", "endowment?", life(), ("kun", "bima?")), "For life insurers", "Two policies, side by side"),
          (scr(SAND, "What is", "a SIP?", sip(), ("mahina ko", "thorai")), "For capitals", "Small amounts, every month"),
          (scr(PALE, "Your first", "share", firstshare(), ("pahilo", "share")), "For brokers", "From Demat to first order"),
          (scr(SOFT, "Sending", "money", send(), ("pathaunu", "aghi")), "For wallets and remittance", "Rate, fee and limit")])
CONSULT = dict(first=True,
    left=scr(DEEP, "Which", "country?", globe(), ("kata", "jane?")), right=scr(PALE, "Visa", "interview", interview(), ("ke", "sodhchha?")),
    page=[(scr(SOFT, "What is", "an NOC?", noc(), ("NOC", "ke ho?")), "NOC", "What it is and who needs it"),
          (scr(PALE, "Diploma", "or degree?", course(), ("kun", "milchha?")), "Courses", "Two choices, side by side"),
          (scr(DEEP, "Visa", "papers", papers(), ("ke ke", "chahinchha?")), "Documents", "One list students can save"),
          (scr(SAND, "Study", "and work", week(), ("padhdai", "kaam?")), "Working hours", "A whole week in one picture"),
          (scr(PALE, "A year’s", "cost", cost(), ("ek barsa ko", "kharcha")), "Costs", "Where the money goes"),
          (scr(SAND, "Your first", "week", firstweek(), ("pahilo", "hapta")), "Life abroad", "From airport to bank account")],
    fan=[scr(SAND, "Hostel", "or room?", low(cards("Hostel", "Room")), ("kun", "sasto?")), scr(PALE, "Write", "your SOP", low(doc("My plan")), ("SOP ma", "ke lekhne?")), scr(SAND, "Before", "you fly", low(steps("Pack", "Print", "Go")), ("udnu", "aghi"))])
LEGAL = dict(first=True,
    left=scr(DEEP, "Know your", "rights", scales(), ("tapai ko", "adhikar")), right=scr(PALE, "Rent", "agreement", rent(), ("ghar bhada", "samjhauta")),
    page=[(scr(PALE, "Before", "you sign", contract(), ("sahi garnu", "aghi")), "Contracts", "What to check before signing"),
          (scr(SAND, "Got a legal", "notice?", notice(), ("notice aayo,", "aba ke?")), "Notices", "What to do when one arrives"),
          (scr(SOFT, "PAN", "or VAT?", panvat(), ("kun", "chahinchha?")), "PAN and VAT", "The difference, side by side"),
          (scr(SAND, "Family", "property", property_(), ("kasko", "adhikar?")), "Property", "Who is involved, in one picture"),
          (scr(DEEP, "How a case", "moves", case(), ("mudda ko", "bato")), "Court cases", "Each step, in order"),
          (scr(PALE, "Court", "fee", fee(), ("adalat", "shulka")), "Court fee", "How it grows with the claim")],
    fan=[scr(SAND, "Keep these", "papers", low(checks("Agreement", "Receipts", "Letters")), ("sambhalera", "rakhnus")), scr(PALE, "Going", "to court", low(court()), ("adalat ma", "ke hunchha?")), scr(SAND, "Start a", "company", low(steps("Name", "Papers", "Register")), ("company", "darta"))])
# "Your first month": 8 topics as (screen, question, where it is used). No figures or rules that could be wrong
def fd():
    jar = lambda x, h, f: R(x, 74, 32, 54, 6, "#fff", E) + R(x + 2.5, 126 - h, 27, h, 3, f) + R(x + 3, 67, 26, 9, 2.5, YEL, E)
    return jar(13, 18, MINT) + jar(55, 40, GRN)
def safe(): return f'<path d="M50 62l32 11v24c0 20-14 32-32 40c-18-8-32-20-32-40V73z" fill="{GRN}" {E} stroke-linejoin="round"/>' + P("M36 98l10 11 20-24", "#fff", 7)
def idcard(): return R(12, 70, 76, 56, 7, "#fff", E) + R(19, 79, 26, 32, 4, MINT) + person(32, 106, .8, DEEP) + lines(52, 82, (28, 22, 26)) + C(76, 117, 8, GRN) + P("M72 117l3 3.500 5.500-6.500", "#fff", 2.2)
def rate(): return R(14, 100, 72, 28, 5, "#fff", E) + M(50, 118, "Base rate", 9.5) + R(28, 66, 44, 28, 5, YEL, E) + M(50, 84, "Premium", 8.5)
def phonepay(): return R(30, 62, 40, 74, 8, DEEP) + R(33.5, 67, 33, 64, 5, "#fff") + C(50, 88, 11, MINT) + P("M44.500 88l4 4.500 7.500-9", DEEP, 2.8) + R(38, 108, 24, 5, 2.5, GREY) + R(38, 117, 24, 7, 3.5, ACC)
_p = lambda D, i: D["page"][i][0]
MONTH_FIN = ((_p(FINANCE, 0), "How does a loan EMI work?", "Customers"), (scr(SAND, "Savings or", "fixed deposit?", fd(), ("kun", "rakhne?")), "Savings or fixed deposit?", "Customers"),
    (scr(SOFT, "Home loan", "papers", low(checks("Citizenship", "Income", "Land papers")), ("ke ke", "chahinchha?")), "Which papers does a home loan need?", "Loan desk"), (scr(PALE, "What is", "KYC?", idcard(), ("KYC", "kina?")), "Why do banks ask for KYC?", "Branch staff"),
    (scr(SAND, "What is a", "base rate?", rate(), ("byaj", "kasari?")), "What is a base rate?", "Staff training"), (scr(DEEP, "Is my money", "safe?", safe(), ("paisa", "surakshit?")), "Is my money safe in a bank?", "Community"),
    (scr(SOFT, "Banking on", "your phone", phonepay(), ("phone", "bata")), "How do I bank from my phone?", "Customers"), (scr(PALE, "Sending", "money", send(), ("pathaunu", "aghi")), "What does a transfer cost?", "Customers"))
MONTH_CON = ((_p(CONSULT, 0), "What is an NOC?", "Students"), (CONSULT["left"], "How do I choose a country?", "Seminars"), (_p(CONSULT, 2), "Which papers do I need?", "Counsellors"), (CONSULT["fan"][1], "What goes in an SOP?", "Students"),
    (CONSULT["right"], "What will the visa officer ask?", "Students"), (_p(CONSULT, 4), "What does one year cost?", "Parents"), (_p(CONSULT, 3), "Can I work while I study?", "Students"), (_p(CONSULT, 5), "What happens in the first week?", "Before they fly"))
MONTH_LAW = ((_p(LEGAL, 0), "What do I check before I sign?", "Clients"), (_p(LEGAL, 1), "I got a legal notice. What now?", "Clients"), (_p(LEGAL, 2), "PAN or VAT: which one?", "Businesses"), (LEGAL["right"], "What goes in a rent agreement?", "Clients"),
    (_p(LEGAL, 3), "Who has a right to family property?", "Families"), (LEGAL["fan"][2], "How do I register a company?", "Businesses"), (LEGAL["fan"][0], "Which papers should I keep?", "Clients"), (_p(LEGAL, 4), "How does a court case move?", "Clients"))
CONSULT["use"] = scr(PALE, "What is", "an NOC?", noc(), None); LEGAL["use"] = scr(PALE, "Got a legal", "notice?", notice(False), None)   # no caption: the play button sits there
phone = lambda g: f'<svg viewBox="0 0 100 177.8" preserveAspectRatio="xMidYMid slice" style="display:block;width:100%;height:100%">{g}</svg>'
