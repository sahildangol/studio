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

Licence: all in-house (`whoosh`…`riser` project-supplied, the rest synthesised). Rules: no cue
under plain talking-head speech, no loud hit over a key word, no shower in the last 20 s.
