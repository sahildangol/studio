---
name: post
model: sonnet
description: Post a finished vertical reel for the current client to Instagram, Facebook and TikTok through Claude in Chrome, at 9:16 and the highest quality, each with its own caption and hashtags, then record the live links. Use when the user says "post this", "upload job N", "publish to socials".
---

# Post a reel

"Post this" for a specific video is approval to publish it on the client's accounts. You still need a clear yes on
the caption text, because you wrote it (step 2).

## 0. Inputs
- **Video:** the file the user names, otherwise `jobs/<job>/output/final.mp4`. Say which file you picked.
- **Check it:** `ffprobe -v error -show_entries stream=width,height:format=duration -of compact FILE`. It must be
  1080×1920. If it isn't, stop and say so. Never post a non-vertical file.
- **Content:** `jobs/<job>/input/script.md` gives the hook, key numbers and CTA. Without one, build a contact sheet
  (`ffmpeg -i FILE -vf "fps=1/7.5,scale=270:-1,tile=6x2" -frames:v 1 /tmp/sheet.jpg`) and look at it once.
- **Accounts and caption rules** come from the client: `platforms`, `social_links`, CTA, disclaimer and hashtags in
  `summary.md` / `system.md`, plus any client skill about posting. If the account handle isn't known, stop and ask.

## 1. Browser
- Load the Chrome tools in one ToolSearch call: `tabs_context_mcp`, `tabs_create_mcp`, `navigate`, `computer`,
  `browser_batch`, `find`, `get_page_text`, `list_connected_browsers`.
- If more than one Chrome is connected, ask which one (AskUserQuestion) or use `switch_browser`. Never pick yourself.
  The right browser is logged in as **the client's account** on every platform. Confirm that before you upload.
- If the tools disappear mid-run, tell the user to reconnect (`/mcp` → claude-in-chrome, or `/chrome`), then carry on.

## 2. Captions (one per platform)
Write them to `jobs/<job>/captions.md`, show them, and get a yes before posting. Every caption has:
1. **A hook:** the most surprising number or claim, in the first line.
2. One or two lines of value, and a "watch till the end" or "save this" prompt.
3. The client's CTA and contact, exactly as in their profile. Add nothing they didn't give. For the studio's own
   posts (our portfolio reels), the promo line is "Want reels like this for your business? DM us "REEL" for a
   free first reel." and the only contact is `📧 dangolsahil100@gmail.com`: no phone numbers, no other emails.
4. A disclaimer for money or health topics ("Educational only, not financial/medical advice"), or the client's own wording.
5. **Hashtags:** about 8 on Instagram, about 7 on TikTok (include `#fyp`), about 5 on Facebook. Mix topic tags, a region
   tag and a format tag, plus the client's fixed tags.
6. **Music credit, when the bed is CC BY** (check `work/audio.json` "music" against `engine/assets/audio/music/README.md`
   and `engine/assets/licenses/README.md`): the last line on every platform is
   `Music: <Artist> "<Track>" (<source>), CC BY 4.0`, e.g. `Music: Kevin MacLeod "Dreamer" (incompetech.com), CC BY 4.0`.
   Without it the post isn't licensed, so don't post. A CC BY photo used in the reel gets the same kind of line
   (`Photo: <author>, <licence>`). In-house tracks need nothing. If a client won't carry a credit, re-mix with an in-house track.
Length: Instagram up to 2,200 characters (aim for about 700), TikTok short (about 350), Facebook medium.

## 3. Uploading the file
- The Chrome `file_upload` tool only takes files under 10 MB. Never compress the reel to get under that, because it
  hurts quality and reach.
- Open each platform's upload dialog and ask the user (AskUserQuestion) to choose the file. Tell them where to stop:
  **Instagram at the crop screen**, Facebook and TikTok as soon as the file loads.
- After every handoff, take a screenshot and check the state before doing anything else.

## 4. Each platform
**TikTok:**
1. Go to `https://www.tiktok.com/tiktokstudio/upload`, and the user picks the file.
2. Check it shows `<file>.mp4 · 1080P · Uploaded`.
3. In the Description box, press cmd+A then Delete (it's pre-filled with the filename) and type the caption. End it
   with a space so the hashtag popup closes.
4. Settings: When to post = Now, Who can see = Everyone, High-quality uploads = ON.
5. Click Post. If TikTok asks "Continue to post?" during its content check, choose Post now.
6. "Private / under review" for a few minutes is normal.

**Instagram (instagram.com):**
1. Create (+) in the left rail, and the user picks the file.
2. **Crop: choose original or 9:16. Never 4:5, 1:1 or 4:3.** Check the preview is full-height vertical, with the
   watermark or logo still in frame.
3. Caption: click "Add a caption…" and type. Check the counter so you know it went in only once.
4. Leave the AI label off unless the video has realistic AI-generated footage; ask if you're unsure.
5. Share, then wait for "Your reel has been shared" (a 60 MB file takes about 30–60 s).

**Facebook:**
1. Go to `https://www.facebook.com/reels/create`, and the user clicks Add Video.
2. Click Next, then Next again (the blue bar at the bottom of the left panel).
3. If "Review audience" appears, click Continue.
4. Type in "Describe your reel…". **The first typing attempt sometimes gets lost.** Check with `get_page_text`, type
   again if it's missing, and make sure it isn't there twice.
5. Audience = Public, then Post (`find` → "Post button" → click the ref).

## 5. Check the live posts (required)
- Instagram: open the new post and confirm the frame is full vertical, not cropped.
- Facebook: confirm it's 9:16 (side bars on desktop are fine) and the caption is present.
- TikTok: check `tiktokstudio/content` for Public, or Private while under review.
- If a post is cropped or wrong, delete it (⋯ → Delete) and repost it. "Post this" covers fixing your own mistake.

## 6. Record it
`./studio set $STUDIO_CLIENT <job> posted --link tiktok=<url> --link instagram=<url> --link facebook=<url>` (only the links
you have). This is what the dashboard counts.

## 7. Gotchas
- One browser call can't touch two domains. Start a new call after moving between sites.
- Coordinates change when the window resizes, so take a fresh screenshot before every click.
- Never click Allow on permission prompts, never enter passwords, never touch other accounts.
- Close only the tabs you opened.

## Final reply (at most 8 lines)
A table with one row per platform (status, link), the captions file path, and anything left for the user (such as
Instagram's high-quality setting in the mobile app).
