# MeroShare screen recordings: capture list (weekend shoot, Dec 2026)

Why: each reel shows the **real** MeroShare screen once (content rule 6). These clips are Sahil's own recordings of his
own account. In the edit they go through the engine's `ScreenRecording` (`engine/src/reusable/MediaKit.tsx`), which frames them in a phone bezel, blurs
personal fields and adds tap rings and zoom. Every other app shot uses the original FinShark `ShareAppKit`
illustration. We don't use other people's screenshots or videos.

Save the files as `clients/finshark/assets/meroshare/<YYYY-MM-DD>-<screen>.mp4` and add a row to the table at the end.

## Phone settings before recording
- Portrait, Do Not Disturb on, notifications hidden, light mode, default font size, battery above 50%.
- Log in **before** you start recording. Never record the password, PIN or OTP being typed; cut and restart instead.
- Tap slowly, hold every screen **2 s** before the next tap, scroll slowly, and leave 1 s still at the end.
- One clip per screen below, so the editor can pick exactly the one needed.

## Screens to record

| # | Screen | What to show | Jobs |
|---|---|---|---|
| 1 | Dashboard after login | The home screen, 2 s, then tap **My ASBA** | all app reels |
| 2 | My ASBA → Apply for Issue | The open-issue list, slowly. Record again on the day an IPO and a right share are open | 007, 011 |
| 3 | Apply form | Tap an open issue, show the bank, account, **CRN** and kitta fields. Stop **before** the PIN. Don't submit unless you mean to apply | 010, 011 |
| 4 | My ASBA → Application Report | The list, then tap one result → **Check Application Report** | 006, 013 |
| 5 | The report detail | Hold on **Status** 2 s, then on **Remark** 2 s (Him Parbat if you applied, otherwise any Not Allotted result) | 006 |
| 6 | An Unverified application | Only if your account has one. Otherwise 013 uses the illustration | 013 |
| 7 | My Details | Scroll to the BOID line, hold 2 s | 001 |
| 8 | Bank CRN help page | Your bank's own CRN help page in the browser (any bank; on screen it's labelled "euta bank ko udaharan") | 010 |

## Masked in the edit (always)
Name, BOID (all but the shape of the 16 boxes), DP, username, bank account number, CRN, phone, email, address,
any amount that's personal. The editor sets these rectangles in `ScreenRecording` `blurs`. Check every frame in the stills
contact sheet.

## Recorded clips

| File | Screen # | Date | Notes |
|---|---|---|---|
