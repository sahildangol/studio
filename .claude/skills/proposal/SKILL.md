---
name: proposal
description: Write a client content proposal (premium A4 PDF in the client's brand) for a prospect or client — reels/posts package, before/after on their own videos, weekly rhythm, payment page, start steps — plus the cover email and WhatsApp follow-up. Use when Sahil asks for a proposal, pitch, offer document or quote PDF for a named client.
---

# Content proposal

Goal: a short, premium, honest PDF the decision-maker can read in 2 minutes and say yes to. Get it right in one
pass by following the rules below — every rule here came from a correction on a past proposal (Edwise, Sri Hari,
Online Securities).

Work in `~/buisness/pitch/<client>/` (`proposal.html` → `<client>-proposal.pdf`, images in `assets/`). Keep the deal
facts in `~/buisness/outreach/<date>-<client>-deal.md`. Reference build: `~/buisness/pitch/edwise/proposal.html`
(structure and CSS components only — swap every colour, logo and line for the new client's).

## 1. Facts first (ask once, in one message, only what's missing)
- Who decides (name + title) and how they want it sent (email address, WhatsApp).
- Package: reels/month, posts/month, length (default 70–80 s, under 90 s), language (Romanized Nepali or English),
  platforms (TikTok + Instagram/Facebook).
- Who does what: do they bring script + raw footage? Do we refine scripts? Who posts?
- Price: the client's **total, TDS included**, and the split (edit = main part; graphics; script). Read `pricing.json`
  before quoting any number. Never raise a price the client already agreed to.
- Tax: personal PAN → no bill/VAT; client deposits 15% TDS out of the total (net = total × 0.85; show net + TDS = total).
- Payment terms (default: monthly, 100% at start or month-end; no 50/50 unless Sahil says), term (trial vs 3 months).
- Weekly rhythm (default: scripts by Friday → we refine Sat–Sun → approval by Monday → raw video → ~48 h per reel).

Anything not stated by Sahil or found in research is left out — never invent promises, processes, dates or figures.

## 2. Research their channel (Claude in Chrome, Sahil's profile only)
- Their best-viewed videos (pinned) **and** weak recent ones (view counts) → page 2 stats + page 3 case studies.
- Capture frames from the TikTok video element into a 1080×1920 canvas (save at zoom ≥0.55); account for page zoom when
  cropping. Note what TikTok's UI covers (logos under the top bar, text under the caption/rail).
- Contact details (phone, email) only from their bio or website — say where each came from.

## 3. Page structure (8 A4 pages max — shorter is better)
1. **Cover** — client logo, "For <decision-maker> ji · <Org>", one-line promise, 3 phone mock-ups, a big price card
   (reels/month · rhythm · posts/month · Rs total/month, "TDS included (page N)"). Our name/phone/email only.
2. **The plan** — their numbers today (best vs recent views), the goal (the right audience, not views), how it works
   in 4 steps (mark who owns each: Client / Us / **Both** for "ready to post": we deliver files + captions per
   platform, they post), who owns what.
3. **Case studies** — 3 of their own videos (one high-view pinned, two low-view; include a different presenter if they
   have one): frame as posted with red marks on UI-covered areas → same footage graded + our title + a branded
   explainer card → 4 "Was / Now" notes. Label honestly: these are stills from their footage, graded and laid out by
   us — not "re-edited reels".
4. **The edit** — two layers (footage / finish) + one reel beat by beat (hook → explainer → captions → end card), all
   from their footage.
5. **Script + captions + posts** — draft vs refined script (their facts stay theirs), captions + hashtags **per
   platform** (short TikTok, fuller IG/FB, same reel), the 4 static posts, a feed mock-up.
6. **What to expect** — weekly timeline, one-week buffer, promise vs don't-promise (never views, reach, leads,
   admissions).
7. **Payment** — net + TDS = total equation, how payment works (4 points), term cards with **monthly figures only**
   (no 3-month totals), where the money goes (edit/graphics/script with one-line contents each; "on-screen captions"
   under edit vs "post captions + hashtags" under script so nothing looks double-charged).
8. **Getting started** — 4 start steps, who does what every month (we deliver / client provides), not-included line,
   CTA block. No blank gaps: enlarge blocks to fill the page.

## 4. Visual rules
- Client brand colours + fonts (Poppins / Manrope / Instrument Serif worked well). Mock-ups follow the clean studio
  look: light scenes, crisp bordered cards, short captions with one highlighted word, real footage.
- Every phone mock-up stays in TikTok safe zones: top 12%, bottom 25%, right rail 14% from mid-height. Every phone
  (end card included) gets the rail + handle/caption so the row looks aligned.
- Grade "after" frames only as much as each needs: measure luma (mean, face area, % clipped) and lift mid-tones
  with `curves`; leave already-bright frames alone; never clip whites.
- When removing burned-in logos/banners, rebuild the background from clean rows (repeat texture), never a blurry
  inpaint band.
- No blurred `box-shadow`, filters or soft overlays (print as grey boxes) — solid borders/rings only.
- Never: a degraded "raw" image faked as before, the CEO's photo (cover or end card), invented charts or topic plans,
  dark grid placeholder screens, our own channel/FinShark frames when the client has already seen them.

## 5. Build and check
```
~/studio/.claude/skills/proposal/build.sh ~/buisness/pitch/<client>
```
Builds the PDF and renders every page to PNG (PDFKit) in the scratchpad. Look at every page: overflow, text clipped
at card edges, CSS leaking into phones (scope list styles with `>`), page count. In shell edits never use a sed
replacement containing `&` (HTML entities) — use Python string replace with an exact-count assert.

## 6. Final pass (do it before showing Sahil)
- Every number agrees everywhere (net, TDS, total, split sums, per-reel ≈ edit / reels, term months).
- Every rhythm/timing line agrees (page 6 timeline, page 8 steps, "client provides").
- Page cross-references ("page 4", "page 7") point to the right pages.
- No contradictions ("revisions until it's right (2 rounds)"), no claim we can't back, no repeated block.
- Update the deal note.

## 7. Send
- Gmail **draft** only, from dangolsahil100@gmail.com, PDF attached. Cover email: 3 lines — "As discussed, please find
  attached our content proposal for <Org>: <N> reels and <N> static posts a month." + a start-oriented CTA ("Looking
  forward to starting with you this <month>.") + name and phone. No meeting offers unless Sahil wants one; no
  claims the PDF doesn't support.
- WhatsApp follow-up text for Sahil to send: "Namaste <name> ji 🙏 I've sent the proposal to <email> as you asked.
  Please have a look when you get time." (offer a Romanized Nepali version).
- Log the draft in the deal note. Sahil sends; never send for him.
