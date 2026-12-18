---
id: 2026-12-006-script
clientId: finshark
jobId: 2026-12-006
title: IPO kina pardaina? Lottery ko hisab
status: draft
version: 2
createdAt: 2026-12-17
sources: research.md
---
# IPO kina pardaina? Lottery ko hisab (How-to, posted on Him Parbat result day)

Format: How-to on an event · Trigger: Him Parbat Hydropower general-public IPO (34,64,500 units, closed 9 Dec, over 6.78× by the last morning; result date not announced as of 17 Dec) + searched question "ipo result kasari herne" · Hook: FACE · First-frame label: **1,000 KITTA = 10 KITTA KO MAUKA** (result day: add the sticker "HIM PARBAT RESULT AAYO") · Length: 185 words ≈ 76 s on paper (≈ 85–90 s recorded, incl. 2.2 s sign-off) · Slot: result day 7pm (fallback Thu 24 Dec 7pm) · Face mode: FACE hook / turn / ending · Caption search phrase: ipo result kasari herne · Checklist: all facts confirmed 17 Dec; nothing to fill on result day (the script is evergreen; only the sticker changes)

**v2 (17 Dec, to the 004 standard):** the made-up "Bikash" is replaced by the real thing every applicant lives with (apply every time, rarely get it); premise after the hook; the turn is the fact most people don't know (more units ≠ more chance, and a second demat account cancels both); no [N] placeholders; "-nuhos" voice.

## Hooks

| | Spoken (FACE) | First-frame text | Levers |
|---|---|---|---|
| **A (recommended)** | Har IPO bharnuhunchha, tara pardaina? 1,000 kitta bhare pani, 10 kitta jati nai mauka hunchha. | **1,000 KITTA = 10 KITTA KO MAUKA** | The viewer's own situation + pattern break (most think more units = better odds) → "kina?" |
| B | IPO ma 10 kitta pani parena? Tyo tapai ko galti haina, euta hisab ho. | **10 KITTA PANI PARENA?** | Viewer's loss + reassurance + curiosity (which maths?) |
| C | Him Parbat ko IPO ma 34 lakh kitta thiyo, tara badhima 3 lakh 46 hajar jana lai matra pugchha. | **3,46,450 JANA MATRA** | Named event + specific number (result day only) |

Hooks rejected (v1, 17 Dec): "Him Parbat ko IPO result aayo. Dherai lai pardaina, ani tyo kismat haina, hisab ho." and "…Kasari, hernus." (banned filler ending; the first assumes the viewer follows the IPO).

## Script (FACE = on camera · VOICE = audio only)

| # | Phase | Mode | Spoken line (bridge in bold) | On-screen text | Visual / transition |
|---|---|---|---|---|---|
| 1 | Hook | FACE | Har IPO bharnuhunchha, tara pardaina? 1,000 kitta bhare pani, 10 kitta jati nai mauka hunchha. | 1,000 KITTA = 10 KITTA KO MAUKA | Face; two generic share-stack orbs (a tall "1,000", a small "10") bounce in on the numbers and land on the same "=" bar → |
| 2 | Premise | VOICE | **IPO bhaneko** company le pahilo patak janata lai share bechne ho, Meroshare bata 10 kitta dekhi bharna sakinchha. | IPO = pahilo patak janata lai share · min 10 kitta | → the two orbs become share blocks dropping into an illustrated company building's door (AppFlowKit style, no logos) |
| 3 | Problem | VOICE | **Samasya yo ho**, share bhanda form dherai parchha: Him Parbat ma 34 lakh kitta thiyo, bharne 6 guna bhanda badhi. | 34,64,500 kitta · bharne: 6.78× + | The building's share pile vs a 7× taller pile of forms (ShareGrid) |
| 4 | Problem | VOICE | **Tesaile** badhima 3 lakh 46 hajar jana lai matra 10 kitta pugchha, baki ko hat khali. | 34,64,500 ÷ 10 = 3,46,450 jana | The share pile splits into 10-unit blocks; PeopleGrid: a small lit group, the rest grey |
| 5 | Why | VOICE | **Ani ko lai parne bhanne chai** lottery le chhanchha: form ko list banchha, ani harek kehi jana pachhi ek jana lai parchha. | list → number tanne → har [skip] jana ma 1 | Match cut: the grey PeopleGrid becomes a numbered list; a 0–9 ball drops, a highlight hops every Nth row |
| 6 | Turn | FACE | **Yo list ma tapai ek jana nai hunuhunchha**, jati kitta bhare pani. Dherai kitta le paisa matra dherai block hunchha. | 1 jana = 1 thau | Cut to face on "Yo list" (the hopping highlight lands the cut) |
| 7 | Turn | FACE | **Tara euta galti le** mauka nai jancha: eutai manchhe le duita demat bata bharyo bhane, duitai radda hunchha. | 2 demat = DUITAI RADDA | Face; cut-in: two form cards with the same face, both stamped ✕ |
| 8 | Do | VOICE | **Result herna**, iporesult.cdsc.com.np ma company chhannuhos, ani 16 ank ko BOID halnuhos. | iporesult.cdsc.com.np · BOID (16 ank) | Back to graphics: AppFlowKit BrowserResultCheck: dropdown → BOID typing (dummy) → banner |
| 9 | Do | VOICE | **Meroshare ma chai**, My ASBA ko Application Report ma pani dekhinchha. | My ASBA → Application Report · Alloted / Not Alloted · Unverified bhaye bank lai bhannuhos | AppFlowKit PhoneAppFlow: Menu → Report; status chip pulses |
| 10 | Relief | VOICE | **Naparnu bhaye pani chinta nagarnuhos**, block bhayeko paisa fukuwa hunchha; paryo bhane share demat ma aauchha. | Not Alloted → paisa fukuwa · Alloted → share demat ma | The chip splits: a lock opens on a coin stack / blocks hop into a demat box |
| 11 | Ending | FACE | IPO bharne ghar ka sabai lai yo pathaunuhos. **Ani** comment ma bhannuhos, ahile samma kati IPO paryo? | Kati IPO paryo? | Face (the demat box shrinks into the corner) → 2.2 s sign-off |

## Flow (one story, phase by phase)
1. **Hook**: "tara pardaina?" + "1,000 kitta = 10 kitta ko mauka" → **Premise** says what an IPO is and that the minimum is 10 units (so the hook's numbers make sense to a stranger).
2. Premise → **Problem** ("samasya yo ho"): far more forms than shares (Him Parbat's real numbers) → "tesaile" only 3,46,450 people at most.
3. Problem ends on "baki sabai ko hat khali" → **Why** ("ani ko lai parne bhanne chai"): how the lottery actually picks.
4. Why ends on the list → **Turn** ("yo list ma tapai ek jana nai"): units don't add chances; a second demat cancels both.
5. Turn → **Do** ("result herna"): the two places to check → **Relief** ("chinta nagarnuhos"): where the money goes either way → **Ending**.

## Learn check
1. When an IPO gets more forms than shares, each winner gets 10 units by lottery over the list of valid applicants, so applying for 1,000 units gives the same chance as 10 (it only blocks more money).
2. Applying for the same IPO from two demat accounts gets every application cancelled.
3. Check the result on iporesult.cdsc.com.np (company + BOID) or Meroshare → My ASBA → Application Report; Not Alloted means the blocked money is released, Alloted means it's debited and the shares go to demat.

## Retention map
- 0–3 s: "tara pardaina?" (the viewer's own experience) + "1,000 = 10" (pattern break) → paid off at line 6 (≈ 40 s); the "why" builds through lines 3–5.
- Turn ≈ 40 s: face returns for the two things people don't know.
- Visual change every 2–3 s; each phase change is a match cut (orbs → blocks → list → highlight) or a hard cut on the bridge word.

## Caption
Har IPO bharnuhunchha tara pardaina? 🎟️ Form dherai parda lottery le 10-10 kitta dinchha, 1,000 kitta bharda pani mauka utai. Duita demat bata bharnu bhayo bhane duitai radda. Result: iporesult.cdsc.com.np ma BOID, ya Meroshare → My ASBA → Application Report. Ahile samma kati IPO paryo? 👇 Educational only, not investment advice.
#IPOResult #HimParbatIPO #Meroshare #ShareMarketNepal #FinShark
Instagram cover: "1,000 kitta = 10 kitta ko mauka"
