---
id: 2026-12-001-research
clientId: finshark
jobId: 2026-12-001
title: Demat number kasari herne? research
status: final
version: 2
createdAt: 2026-12-15
sources: [onlinekhabar.com/share-shikshya-chapter/what-is-boid, sharehubnepal.com/meroshare/details, cdsc.com.np FAQ]
---
# Demat number kasari herne? (How-to) · research

> **Current script:** see `input/script.md` (19 Dec refactor). Its fact check is the `## Fact check · 19 Dec refactor` table at the end of this file; the production notes below still apply where they don't conflict with it.


## Production fact check · 19 Dec 2026

[CDSC FAQ](https://cdsc.com.np/faq/CDSC_FAQ_English.pdf#page=9) confirms the identifier length. The [official browser manual](https://cdsc.com.np/downloads_files/2018_09_11_07_37_28_meroshare_manual_2074_nepali_version.pdf) supports the route. The spoken wording avoids binding the demonstration to an older UI field name.

Capture the current browser layout and mask all personal fields. Older CDSC examples use Customer ID. Match the field label to the current view.

## Prior research archive

The production check above and current script supersede any conflicting angles or dates below.

# Demat number kasari herne? · research

## Relaunch fact check · 19 December 2026

| Claim | Finding | Source |
|---|---|---|
| BOID is 16 digits and identifies a demat account | Confirmed by CDSC. Menu is My Details and older official browser screenshot labels the 16-digit entry Customer ID. Use current screen wording if it differs and keep the official label in the annotation. | [CDSC FAQ](https://cdsc.com.np/downloads_files/2018_09_11_07_34_36_CDSC_FAQ_English.pdf#page=9), [CDSC MeroShare manual](https://cdsc.com.np/downloads_files/2018_09_11_07_37_28_meroshare_manual_2074_nepali_version.pdf) |
| BOID for result, bank CRN for ASBA | Use [CDSC's result link and FAQ](https://cdsc.com.np/) and [bank registration guidance](https://helpdesk.nicasiabank.com/support/solutions/articles/35000142580-how-do-i-receive-the-crn-number-for-share-transaction-). Drop the DP digit breakdown, universal broker claim and blanket permission to share BOIDs. | CDSC and NIC ASIA Support |

## Earlier draft research and decisions

# Research: Demat number kasari herne?

**Central question:** where do I find my demat number, and what is it? **Angle:** it's already on your phone
(Meroshare → My Details → BOID), and the number itself tells you who your DP is. Earlier work:
`~/reels/content/batch-2026-12/scripts/12_demat_number.md` (v1, checked 12 Dec).

## Key facts
| Figure | Value | Source | As of |
|---|---|---|---|
| Demat number = BOID, 16 digits | 16-digit beneficial owner ID | [Onlinekhabar share shikshya: BOID](https://www.onlinekhabar.com/share-shikshya-chapter/what-is-boid); [CDSC FAQ](https://cdsc.com.np/downloads_files/2018_09_11_07_34_36_CDSC_FAQ_English.pdf) | read 15 Dec 2026 |
| First 8 digits identify the DP, last 8 the client | "अघिल्लो ८ अंकले डीपीलाई चिनाउँछ … पछिल्लो ८ अंकले ग्राहक" | Onlinekhabar (above) | read 15 Dec 2026 |
| Starts with 130 = CDSC | e.g. DP 13-013700 + client 01504686 → 1301370001504686 | Onlinekhabar (above) | read 15 Dec 2026 |
| My Details shows the BOID with personal and bank details | Meroshare | [ShareHub "About My Details"](https://sharehubnepal.com/meroshare/details) | v1, 12 Dec |
| Login fields: DP, username, password | Meroshare login | confirm in the screen recording | – |

Assumed or to confirm: the menu label "My Details" (confirm on the screen recording; say what the screen says).

## Fact check
| Was (v1) | Problem | Now |
|---|---|---|
| "Pahila ko 8 digit tapai le demat kholeko DP ko code ho" | Right, but it couldn't be checked for Nepal (the 8+8 split was sourced from Indian depositories) | Confirmed by Onlinekhabar for CDSC Nepal; added "130 = CDSC" from the same source |
| Second pass | Re-read the whole script: no other figures. The scam line ("password, PIN, OTP") is general safety, not a claim | No change |

Needs client sign-off: none.

## v3 additions (17 Dec 2026)

| Figure | Value | Source | As of |
|---|---|---|---|
| CRN | Number the bank (C-ASBA member) issues to apply for IPOs via Meroshare | C-ASBA registration practice; ShareSansar "Registered C-ASBA BFIs" list | ⚠ link one bank/CDSC page Saturday |
| Client code | Number the broker issues for secondary-market trading | Broker account-opening practice | ⚠ link one broker page Saturday |
| Sharing the BOID alone can't move shares | Selling or transferring needs Meroshare login + PIN/EDIS | CDSC/Meroshare process | general |

| Was (v2) | Problem | Now |
|---|---|---|
| Hook "Tapai ko demat number kati ho, thaha cha?" | No stake, no curiosity gap | Hook A: "…broker ko naam samma bhanchha" (paid off at line 10) |
| Screen recording of Meroshare | Sahil 17 Dec: keep screen recordings minimal | AppFlowKit illustrated flow |

## v4 fact check (17 Dec 2026; the v3 ⚠ items closed)

| Line | Claim | Verdict | Source |
|---|---|---|---|
| 1 | The demat number (BOID) is needed for the IPO result and by brokers | ✓ iporesult.cdsc.com.np asks for company + BOID; brokers ask for BOID and client code for TMS issues | [Onlinekhabar share-shikshya: IPO allotment](https://www.onlinekhabar.com/share-shikshya-chapter/what-is-ipo-allotment-and-how-to-check-result-in-meroshare); [Global IME Bank TMS guide](https://globalimebank.com/blog/how-to-open-nepse-tms-or-online-broker-account-in-nepal-guide-for-new-coming-investor) |
| 2 | Demat = account that holds shares; number = 16-digit BOID | ✓ | Onlinekhabar BOID chapter; CDSC FAQ |
| 3 | Meroshare → My Details shows the BOID | ✓ | ShareHub "About My Details" |
| 5 | CRN = C-ASBA Registration Number issued by your bank, used to apply for IPO/FPO/right in Meroshare | ✓ (v3 ⚠ closed) | CDSC C-ASBA manual; bank notices "collect CRN number from its branches for C-ASBA" (e.g. NIC Asia, Nabil via ShareSansar) |
| 5 | Client code = the broker's code for your TMS trading account | ✓ (v3 ⚠ closed) | Global IME Bank TMS guide; Nepsetrading "How to buy shares in Nepal" |
| 7 | First 8 digits = DP (starting 130), last 8 = client ID | ✓ "अघिल्लो ८ अंकले डीपीलाई … पछिल्लो ८ अंकले ग्राहक"; example 1301370001504686 | Onlinekhabar BOID chapter |
| 8 | Sharing the BOID alone can't move shares (transfer needs Meroshare login + PIN / EDIS) | ✓ general CDSC process | CDSC FAQ |
| fix | v3 hook said the number names the *broker*; it names the **DP** (often a bank's capital arm, not the broker) | changed | – |


## Fact check · 19 Dec refactor (script v-latest)

| Line | Claim | Verdict | Source |
|---|---|---|---|
| 2–3 | BOID = 16-digit demat number; Meroshare → My Details | ✓ (use the current on-screen label at capture) | CDSC FAQ + Meroshare manual |
| 5 | BOID ≠ CRN ≠ bank account number | ✓ separate fields on the C-ASBA form | NIC Asia C-ASBA form |
| cut | DP-digit breakdown, broker claims, 'BOID is safe to share' | not used | 19 Dec relaunch check |

## Fact check · v6 funnel (19 Dec)

| Line | Claim | Verdict | Source |
|---|---|---|---|
| 1–2, 4–5 | Demat = share account; its 16-digit number is the BOID; shown in Meroshare → My Details; CRN is the bank's number for IPO; account number is separate | ✓ unchanged from v5 | v5 check (CDSC / Meroshare manual) |
| 3 | People give the account number or CRN; the result check won't open with it | ✓ the CDSC result page asks for the 16-digit BOID, so another number can't return a result; "dherai le" is framing, no figure | iporesult.cdsc.com.np form (BOID field), Onlinekhabar allotment chapter |
| 6 | Give the BOID for the IPO result and to the broker | ✓ unchanged | v5 check |
| cut | Never share the Meroshare password or OTP | true; its own reel | – |

## Fact check · re-sequence (19 Dec)

| Line | Claim | Verdict | Source |
|---|---|---|---|
| 1–6 | All claims unchanged from v6 | ✓ | v6 fact check above |
