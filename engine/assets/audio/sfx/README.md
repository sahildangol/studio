# SFX library

Every cue needs a visible cause on that frame. All files are levelled to a −3.1 dBFS peak;
`reel.py mix` sets the level per type. `type` is the name used in `work/sfx.json`.

| type | File | Cause |
|---|---|---|
| whoosh | `whoosh_smooth.wav` | cut, wipe, scene change |
| pop | `pop_clean.wav` | word, badge or line appears |
| chime | `chime_accent.wav` | gold, price or positive reveal |
| hit | `hit_impact.wav` | hard reveal, title |
| riser | `riser_tension.wav` | 0.55 s build into a reveal |
| riser_short | `riser_short.wav` | 2.6 s build |
| riser_long | `riser_long.wav` | 5 s build |
| tick | `lock_tick.wav` | needle / pin locks on a level |
| thud | `stamp_thud.wav` | stamp slams in |
| sub | `camera_sub_punch.wav` | camera punch-in on a key word |
| tap | `button_tap.wav` | button press (FOLLOW) |
| snap | `snap.wav` | quick snap / card flip |
| glitch | `glitch_cut.wav` | glitch cut |
| gate | `gate_lock.wav` | gate / lock closes |
| counter | `counter_ticks_1s.wav` | number counting up (1 s) |
| counter_long | `counter_ticks_1_6s.wav` | number counting up (1.6 s) |
| sting | `brand_sting.wav` | 2 s brand sting |
| series_sting | `intro_series_sting.wav` | 5.4 s NEPSE Files film sting |
| heartbeat | `heartbeat.wav` | one soft lub-dub (0.75 s); a heart visibly beats |
| crack | `crack.wav` | brittle crack; something visibly splits (plaque cap) |
| scan_sweep | `scan_sweep.wav` | 1.7 s airy rising sweep; an X-ray / scan band crosses the frame |
| dive_whoosh | `dive_whoosh.wav` | 2 s deep whoosh + sub drop; camera dives into the body / organ |
| flow_bed | `flow_bed.wav` | 12 s underwater blood-flow ambience with pulse; camera is inside a vessel (chain cues 11 s apart) |
| monitor_beep | `monitor_beep.wav` | soft ECG monitor beep; an ECG spike draws |
| flatline | `flatline.wav` | 2.2 s monitor tone; ECG line goes flat |
| balloon_hiss | `balloon_hiss.wav` | 2 s rising pressure hiss; a balloon inflates |
| stent_click | `stent_click.wav` | metallic click-lock; a stent / mesh locks open |
| sticky_tick | `sticky_tick.wav` | tiny organic tick; a cell / platelet sticks |
| flow_rush | `flow_rush.wav` | 1.8 s opening rush; blocked flow is released |
| clot_thud | `clot_thud.wav` | muffled thud; a clot seals the vessel |
| dial_102 | `dial_102.wav` | DTMF 1-0-2; the 102 dial pad is pressed |
| end_chime | `end_chime.wav` | warm 3 s bell; end card / name lockup lands |
| coin | `coin.wav` | one coin lands / flies (bell clink) |
| coins | `coins.wav` | several coins pour or fire at once |
| page_flip | `page_flip.wav` | a page / calendar sheet flips |
| notify | `notify.wav` | phone notification banner (two-note ding) |
| cash | `cash.wav` | salary credited / ka-ching |
| latch | `latch.wav` | padlock or latch clicks shut |
| bubble | `bubble.wav` | playful badge / icon bubbles in |
| soft_pop | `soft_pop.wav` | small object appears (softer than pop) |
| toggle | `toggle.wav` | a switch flips |
| sparkle | `sparkle.wav` | a positive reveal glints (check, target, growth) |
| flutter | `flutter.wav` | a moth / wings flutter (empty-wallet joke) |
| nope | `nope.wav` | red ✕ strikes something (two-note "nope") |
| swish | `swish.wav` | quick light movement (icon flies, camera glide) |

**Soft pack (Dec 2026)**: for the soft-depth look; pick these first, the older ones above when a beat needs to be louder.

| type | File | Cause | Length |
|---|---|---|---:|
| card_slide | `card_slide.wav` | a card, tile or list row slides in (NumberedSteps, OptionCards, WalletPack) | 0.4 s |
| paper_slide | `paper_slide.wav` | paper, notice, receipt or certificate slides in | 0.5 s |
| page_wipe | `page_wipe.wav` | PageWipe, PaperRise, PushScene: the page takes over from the face | 0.7 s |
| marker_swipe | `marker_swipe.wav` | a marker highlight or key-word swipe draws | 0.4 s |
| number_roll | `number_roll.wav` | a figure counts up and lands (StatTile, RollingNumber); lands at 1.05 s | 1.35 s |
| soft_tap | `soft_tap.wav` | finger tap on a phone screen | 0.15 s |
| typing | `typing.wav` | text typed into a field (8 keys) | 1 s |
| soft_success | `soft_success.wav` | tick lands, form saved, allotted | 0.85 s |
| soft_error | `soft_error.wav` | cross lands, rejected, wrong belief | 0.55 s |
| lock_close | `lock_close.wav` | padlock or wallet shuts (closes at 0.12 s) | 0.5 s |
| hop | `hop.wav` | one hop of a coin or block (HopTrail): one cue per hop | 0.2 s |
| line_draw | `line_draw.wav` | a chart line draws upwards (GrowLine) | 1.5 s |

Licence: all in-house (`whoosh`…`riser` project-supplied, the rest synthesised by `scripts/generators/make_sfx_pack.py`). Rules: no cue
under plain talking-head speech, no loud hit over a key word, no shower in the last 20 s.
