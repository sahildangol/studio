---
id: 2026-12-016-script
clientId: finshark
jobId: 2026-12-016
title: KYC update message: OTP kasailai nadinu
status: draft
version: 1
createdAt: 2026-12-19
sources: research.md
---
# 'KYC update garnuhos' message aayo? Link nakholnuhos (How-to · Evergreen)

## Before you shoot (read first)

- **Posts:** not dated yet (evergreen bank). Shoot any time; it fits any Tue slot; strongest right before Dashain/Tihar (the advisory's own warning), and it pairs with 008 (1247): post it a week or more after 008.
- **Your clips go in:** `clients/finshark/shoot/Evergreen - KYC message OTP nadinu/`. It is this job's folder, so this script sits in it too. Drop phone clips in as they are; no renaming needed.
- **Already found and saved** (in `sources/` of that folder):
  - `sources/fiu-phishing-kyc-crop.png`: FIU-Nepal advisory (hosted by NRB), the phishing line: fake bank/wallet website, KYC-update threat of an account block, password + OTP stolen.
  - `sources/fiu-otp-link-crop.png`: same advisory, safety steps: keep OTP, bank password and wallet PIN from everyone; don't open suspicious links.
  - `sources/nrb-otp-pin-safety.png`: nrb.org.np page (10 Aug 2026): "don't share your Password, PIN or OTP with anyone".
  - `sources/fiu-online-scam-advisory.pdf`: the original advisory PDF; full pages: `fiu-advisory-p1-phishing.png`, `fiu-advisory-p2-safety.png`.
- **You need to find or capture:**
  - B-roll: a dummy SMS on your own phone that says "KYC update garnuhos, natra account block hunchha" with a made-up link (send it to yourself from a second phone; never a real scam link).

How-to · Evergreen (banked, no date) · Trigger: FIU-Nepal (NRB) online scam advisory: fake bank/wallet pages that threaten an account block over KYC to steal password and OTP · Hook A FACE · First frame **KYC UPDATE? ROKNUHOS** · 150 words ≈ 61 s on paper → ≈ 69–74 s recorded · Full FACE with B-roll cut-ins · Search phrase **kyc update message aayo** · Checklist 11/11

**v1 (19 Dec, evergreen bank):** modelled on 008 (1247): one tip, every line FACE, action ladder, a family share line, official source shown once. Every claim checked against the primary source in `sources/`; see the fact-check log in research.md.

## Tip
'KYC update garnuhos, natra account block hunchha' bhanne link nakholnuhos, ani OTP, password ra PIN kasailai pani nadinuhos; KYC chahiyo bhane aafai bank ko branch ya official app ma janus.

## Funnel
1. Hook: the KYC message every phone gets → stop before tapping → *what is it really?*
2. Premise: NRB's FIU says it's a fake bank/wallet page built to steal password and OTP → *but it looks real*
3. Wrong belief: it looks exactly like the bank, so people trust the link → *why is the OTP the danger?*
4. Why: the OTP is the last lock; with it, they act as you → *so what do I do?*
5. Tip: don't open it; OTP, password, PIN to no one, even 'bank staff' → *what if KYC really is due?*
6. How: go to the branch or your own official app; check the URL; already shared → block + 1247 → ending.

## Hooks

| | Spoken (FACE) | First-frame text | Levers |
|---|---|---|---|
| **A (recommended)** | 'KYC update garnuhos, natra account block hunchha.' Yo message aayo bhane, link thichnu aghi yo sunnuhos. | **KYC UPDATE? ROKNUHOS** | A line everyone has received + a stop command |
| B | Bank ko jastai dekhine website ma OTP halnu bhayo bhane, paisa jana ek minet pani lagdaina. | **OTP = SAACHO** | Loss + speed (no figure claimed) |
| C | Bank bata bolchhu bhanne lai pani, yo char kura kahile pani nadinuhos. | **KASAILAI PANI NADINU** | Curiosity (which four?) + authority break |

## Script

| # | Phase | Mode | Spoken line (bridge in bold) | On-screen text | Visual / transition |
|---|---|---|---|---|---|
| 1 | Hook | FACE | 'KYC update garnuhos, natra account block hunchha.' Yo message aayo bhane, link thichnu aghi yo sunnuhos. | KYC UPDATE? ROKNUHOS | Face, lime band; `ScamSmsCard` (story_kit) slides up beside the face, the link underlined |
| 2 | Premise | FACE | Rastra Bank ko Bittiya Jankari Ekai ko suchana anusar, thag le bank ya wallet ko nakkali website banauchha, ani account block hune dar dekhayera password ra OTP chorchha. | NAKKALI WEBSITE · PASSWORD · OTP | Cut-in: `ScreenshotZoom` on `sources/fiu-phishing-kyc-crop.png` |
| 3 | Wrong belief | FACE | **Tara** tyo website bank kai jasto dekhinchha, tesaile dherai jana bina shanka link kholchhan. | BANK JASTO DEKHINCHHA | Cut-in: `ScamSmsCard` link tapped → a plain, logo-less login page; a red ✕ stamps on it |
| 4 | Why it matters | FACE | **Kinaki** OTP bhaneko tapai ko khata ko antim saacho ho; tyo diye pachhi, thag tapai bhaera kaam garna sakchha. | OTP = ANTIM SAACHO | Cut-in: `RupeeLock` (share_app) padlock opens on "saacho" |
| 5 | Tip | FACE | **Tesaile** yesto link nakholnuhos, ani OTP, password ra PIN kasailai pani nadinuhos, bank bata bolchhu bhanne lai pani. | LINK ✕ · OTP ✕ · PASSWORD ✕ · PIN ✕ | Cut-in: `ChecklistCard` (story_kit) four ✕ rows; then `ScreenshotZoom` on `fiu-otp-link-crop.png` |
| 6 | How | FACE | **KYC sachchai garnu chha bhane**, message ko link haina, aafai bank ko branch ma janus ya aafule rakheko official app kholnuhos. OTP diisakeko bhaye, turuntai bank ma account block garaunuhos, ani 1247 ma phone garnuhos. | BRANCH / OFFICIAL APP · BLOCK → 1247 | Cut-in: `PathChips` Branch / Official app; then `PhoneDial` 1247 |
| 7 | Ending | FACE | Mobile banking chalaune aama-buwa lai yo video pathaunuhos, **ani** tapai lai yesto KYC message aayeko chha ta, comment ma bhannuhos. | Aama-buwa lai pathaunuhos | Face, hold 0.6 s → end |

## Flow
1. Hook: the KYC message → stop.
2. → what it really is, from NRB's FIU advisory.
3. → "Tara" why people fall for it → "Kinaki" why the OTP is the danger.
4. → "Tesaile" the tip → the safe way to do KYC, and what to do if it's too late → ending.

## Learn check
'KYC update garnuhos, natra account block hunchha' bhanne link nakholnuhos, ani OTP, password ra PIN kasailai pani nadinuhos; KYC chahiyo bhane aafai bank ko branch ya official app ma janus.

## Retention map
- 0–3 s: the message every viewer has seen.
- ≈ 10 s: the official advisory on screen (trust).
- ≈ 22 s: the four things never to share; saves.
- ≈ 35 s: what to do if already shared (link to 008).
- Cut-in every 3–4 s on the full-face reel.

## Caption
'KYC update garnuhos, natra account block hunchha' 🚫 Link nakholnuhos. OTP, password, PIN kasailai pani nadinuhos, bank bata bolchhu bhanne lai pani. KYC chahiyo bhane aafai branch ya official app. OTP diisakeko bhaye: bank ma block → 1247. Srot: FIU-Nepal / NRB advisory. Aama-buwa lai pathaunuhos 🙏 Educational only.
#OnlineThagi #KYC #OTP #CyberSafetyNepal #FinShark
Cover: **KYC MESSAGE AAYO? LINK NAKHOLNUHOS**
