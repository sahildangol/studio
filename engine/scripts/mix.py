#!/usr/bin/env python3
"""Measured reel mix: .venv/bin/python scripts/mix.py --client <id> --job <job-id>.

Inputs (all in clients/<client>/jobs/<job>/work/):
  words.json   real word onsets from scripts/align.py (used for vacuums)
  sfx.json     [{"t": 12.4, "type": "pop", "cause": "badge appears", "db": 0, "pan": 0}, …]; a cue may instead
               anchor to a spoken word: {"word": "^book", "after": 27, "dt": -0.05, …} → t = onset + dt,
               re-resolved on every mix (written back as "t"), so re-cut voice never needs re-timing
               optional "dur" (s) + "fadeout" (s, default 0.25) trim a cue, e.g. an ambience bed that stops on cue
               types are listed in assets/audio/sfx/README.md
  audio.json   optional {"music": "thinking_music.mp3", "vacuums": [37.6, 121.5],
               "keys": [[t, gain] | ["^word", gain, dt], …] (bed level, default 0.72), "boost": 1.0, "level": true,
               "outro": 0, "fade": 1.2}  outro = seconds of tail after the footage (voice padded with silence),
               fade = length of the final music fade (ends at footage + outro); defaults = old behaviour.
               level = phrase leveller (default on): evens takes recorded at different levels.
               voice_chain = "clean" for AI/studio voices (no denoise/exciter/de-esser).
               voice_eq = extra ffmpeg filters after the voice chain (e.g. tame a bright/thin memo).
               gate = dB (e.g. -10) word-keyed pause gate on the voice: pulls room noise down between phrases.
               duck_ratio / duck_release_ms = lighter, smoother ducking under the voice (defaults: tokens 4 / 420).
               pocket = dB cut (e.g. -5) on the bed's 1–4 kHz speech band so the voice sits clearly on top.
               hook_lift = bed level under a face hook (default 1.45 ≈ +6 dB over the 0.72 body level; 0 = off).
               music_in = seconds into the track where the bed starts (line its lift up with the edit).
               vacuums = real times of reveal words; the bed drops to near-silence in the
               measured pause before each one and punches back on the word.
Output: work/mix.wav at the token loudness. Voice chain: highpass, de-click, gentle
denoise, warmth/boxiness/presence/air EQ, exciter, de-esser, 2-stage compression,
limiter. Music: token gain and duck, smoothed level, envelope with vacuums.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import wave
from pathlib import Path

import numpy as np

from _job import ENGINE_ROOT, job_dir, rel_display, source

ROOT = ENGINE_ROOT
THREADS = os.environ.get("REEL_THREADS", "6")  # set by reel.py power profile
TOK = json.loads((ROOT / "brand/DESIGN_TOKENS.json").read_text())
AUDIO, EDITOR = TOK["audio"], TOK["editor"]
SR = EDITOR["mixSampleRate"]
SFX_DIR = ROOT / "assets/audio/sfx"
MUSIC_DIR = ROOT / "assets/audio/music"

VOICE_CHAIN = (
    f"highpass=f={EDITOR['voiceHighPassHz']},adeclick,afftdn=nf=-45:nr=12:nt=w,"
    "equalizer=f=120:t=q:w=1.0:g=1.8,equalizer=f=320:t=q:w=1.3:g=-3,equalizer=f=3600:t=q:w=1.0:g=3.5,"
    "highshelf=f=10000:g=3,aexciter=amount=1.5:drive=6:freq=6500,deesser=i=0.45:m=0.5:f=0.5,"
    "acompressor=threshold=-26dB:ratio=4:attack=4:release=110:makeup=5dB:knee=4,"
    "acompressor=threshold=-14dB:ratio=2:attack=20:release=250:makeup=1dB:knee=6,alimiter=limit=0.89:level=false"
)
# AI/studio voice: no denoise/exciter/de-esser (those are tuned for phone recordings and make TTS sound processed).
VOICE_CHAIN_CLEAN = (
    "highpass=f=70,equalizer=f=250:t=q:w=1.2:g=-1.5,equalizer=f=3200:t=q:w=1.0:g=1.2,"
    "acompressor=threshold=-20dB:ratio=2.2:attack=10:release=180:makeup=2dB:knee=6,alimiter=limit=0.89:level=false"
)
# type → (file, peak dBFS pre-master). Voice peaks ≈ −1 dBFS pre-master.
SFX = {
    "whoosh": ("whoosh_smooth.wav", -21.5), "pop": ("pop_clean.wav", -23.5), "chime": ("chime_accent.wav", -21.5),
    "hit": ("hit_impact.wav", -21.5), "riser": ("riser_tension.wav", -22.5), "riser_short": ("riser_short.wav", -24),
    "riser_long": ("riser_long.wav", -25), "tick": ("lock_tick.wav", -25.5), "thud": ("stamp_thud.wav", -20.5),
    "sub": ("camera_sub_punch.wav", -16.5), "tap": ("button_tap.wav", -21.5), "snap": ("snap.wav", -23.5),
    "glitch": ("glitch_cut.wav", -23), "gate": ("gate_lock.wav", -22), "counter": ("counter_ticks_1s.wav", -25),
    "counter_long": ("counter_ticks_1_6s.wav", -25), "sting": ("brand_sting.wav", -14), "series_sting": ("intro_series_sting.wav", -10.5),
    "heartbeat": ("heartbeat.wav", -19), "crack": ("crack.wav", -22),
    "scan_sweep": ("scan_sweep.wav", -24), "dive_whoosh": ("dive_whoosh.wav", -19), "flow_bed": ("flow_bed.wav", -27),
    "monitor_beep": ("monitor_beep.wav", -30), "flatline": ("flatline.wav", -31), "balloon_hiss": ("balloon_hiss.wav", -26),
    "stent_click": ("stent_click.wav", -25), "sticky_tick": ("sticky_tick.wav", -29), "flow_rush": ("flow_rush.wav", -23),
    "clot_thud": ("clot_thud.wav", -20), "dial_102": ("dial_102.wav", -28), "end_chime": ("end_chime.wav", -24),
    # playful explainer pack (scripts/generators/make_sfx_pack.py)
    "coin": ("coin.wav", -25), "coins": ("coins.wav", -24), "page_flip": ("page_flip.wav", -25), "notify": ("notify.wav", -22),
    "cash": ("cash.wav", -21.5), "latch": ("latch.wav", -22), "bubble": ("bubble.wav", -25), "soft_pop": ("soft_pop.wav", -23.5),
    "toggle": ("toggle.wav", -24), "sparkle": ("sparkle.wav", -25), "flutter": ("flutter.wav", -24), "nope": ("nope.wav", -24),
    "swish": ("swish.wav", -25),
    # soft pack for the soft-depth look (same generator, `soft`)
    "card_slide": ("card_slide.wav", -25), "paper_slide": ("paper_slide.wav", -26), "page_wipe": ("page_wipe.wav", -25), "marker_swipe": ("marker_swipe.wav", -26.5),
    "number_roll": ("number_roll.wav", -26), "soft_tap": ("soft_tap.wav", -23.5), "typing": ("typing.wav", -26), "soft_success": ("soft_success.wav", -24.5),
    "soft_error": ("soft_error.wav", -24), "lock_close": ("lock_close.wav", -23), "hop": ("hop.wav", -25.5), "line_draw": ("line_draw.wav", -27.5),
}


def load(path: Path) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-threads", THREADS, "-i", str(path), "-f", "s16le", "-ac", "2", "-ar", str(SR), "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32).reshape(-1, 2) / 32768.0


def save(path: Path, data: np.ndarray) -> None:
    with wave.open(str(path), "wb") as fh:
        fh.setnchannels(2)
        fh.setsampwidth(2)
        fh.setframerate(SR)
        fh.writeframes((np.clip(data, -1, 1) * 32767).astype(np.int16).tobytes())


def level_voice(raw: np.ndarray, words: list[dict], out: Path, gap: float = 0.45, clamp: float = 9.0) -> tuple[float, float]:
    """Phrase leveller: bring every phrase (words split at ≥gap pauses) to the median phrase
    RMS before the voice chain, so takes recorded at different distances/levels (e.g. a
    to-camera hook vs a later voice-over) sound like one session. Gain ramps across pauses."""
    mono = raw.mean(axis=1)
    groups, cur = [], [words[0]]
    for a, b in zip(words, words[1:]):
        if b["start"] - a["end"] >= gap:
            groups.append(cur)
            cur = []
        cur.append(b)
    groups.append(cur)
    lv = []
    for g in groups:
        x = np.concatenate([mono[int(w["start"] * SR): int(w["end"] * SR)] for w in g] or [np.zeros(1)])
        lv.append(20 * np.log10(float(np.sqrt((x ** 2).mean())) + 1e-9))
    target = float(np.median(lv))
    gains = [float(np.clip(target - v, -clamp, clamp)) for v in lv]
    kt, kg = [0.0], [gains[0]]
    for g, d in zip(groups, gains):
        kt += [max(kt[-1] + 1e-3, g[0]["start"] - 0.06), g[-1]["end"] + 0.06]
        kg += [d, d]
    kt.append(len(mono) / SR)
    kg.append(gains[-1])
    env = 10 ** (np.interp(np.arange(len(mono)) / SR, kt, kg) / 20)
    save(out, raw * env[:, None].astype(np.float32))
    return min(gains), max(gains)


def loud(path: Path) -> dict:
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-threads", THREADS, "-i", str(path), "-af",
                        f"loudnorm=I={AUDIO['integratedLoudnessLufs']}:TP={AUDIO['truePeakDbtp']}:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    return json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S).group(0))


def onset(words: list, pattern, after: float | str = 0.0) -> float:
    """Start of the first word matching regex `pattern` (case-insensitive) at or after `after`
    (seconds, or a regex: the onset of that word, as the edit-video skill documents)."""
    if isinstance(after, str):
        after = onset(words, after)
    rx = re.compile(pattern, re.I)
    for w in words:
        if w["start"] >= after - 0.01 and rx.search(w["text"]):
            return float(w["start"])
    raise SystemExit(f"mix: no word matches {pattern!r} after {after} s")


def anchor(words: list, c: dict) -> dict:
    """Word-anchored cue → absolute t (keeps the anchor for the next re-cut)."""
    if "word" not in c:
        return c
    after = c.get("after", 0)
    after = onset(words, after) if isinstance(after, str) else float(after)
    return {**c, "t": round(onset(words, c["word"], after) + float(c.get("dt", 0)), 3)}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--client", required=True)
    ap.add_argument("--job", required=True)
    args = ap.parse_args()
    p = job_dir(args.client, args.job)
    work = p / "work"
    tmp = work / "mixwork"
    tmp.mkdir(parents=True, exist_ok=True)
    dur = float(json.loads((work / "manifest.json").read_text())["duration"])
    words = json.loads((work / "words.json").read_text()) if (work / "words.json").exists() else []
    cfg = json.loads((work / "audio.json").read_text()) if (work / "audio.json").exists() else {}
    outro = float(cfg.get("outro", 0))
    fade = float(cfg.get("fade", 1.2))
    total = dur + outro
    n = int(total * SR)

    voice = tmp / "voice.wav"
    vin = source(p)
    if vin is None:
        raise SystemExit("missing input/talking_head.*")
    if words and cfg.get("level", True):
        vin_lvl = tmp / "leveled.wav"
        spread = level_voice(load(vin), words, vin_lvl)
        vin = vin_lvl
        print(f"voice leveller: phrase gains {spread[0]:+.1f}…{spread[1]:+.1f} dB", flush=True)
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-threads", THREADS, "-filter_threads", THREADS, "-i", str(vin), "-vn", "-af", (VOICE_CHAIN_CLEAN if cfg.get("voice_chain") == "clean" else VOICE_CHAIN) + (f",{cfg['voice_eq']}" if cfg.get("voice_eq") else "") + (f",apad=whole_dur={total}" if outro else ""),
                    "-ac", "2", "-ar", str(SR), "-c:a", "pcm_s16le", str(voice)], check=True)

    gate_db = float(cfg.get("gate", 0))
    if words and gate_db < 0:  # word-keyed pause gate: phone VO room noise / hiss pulled down between phrases
        v = load(voice)
        t = np.arange(len(v)) / SR
        env = np.full(len(v), 10 ** (gate_db / 20), dtype=np.float32)
        spans: list[list[float]] = []
        for w in words:
            a, b = w["start"] - 0.10, w["end"] + 0.18
            if spans and a - spans[-1][1] < 0.35:
                spans[-1][1] = max(spans[-1][1], b)
            else:
                spans.append([a, b])
        for a, b in spans:
            env[(t >= a) & (t <= b)] = 1.0
        k = int(0.06 * SR)
        env = np.convolve(env, np.ones(k, dtype=np.float32) / k, mode="same")
        save(voice, v * env[:, None])
        print(f"pause gate: {gate_db:.0f} dB between {len(spans)} phrases", flush=True)

    # SFX bed
    bed = np.zeros((n, 2), dtype=np.float32)
    cache: dict[str, np.ndarray] = {}
    cues = json.loads((work / "sfx.json").read_text()) if (work / "sfx.json").exists() else []
    if any("word" in c for c in cues):  # resolve word anchors and write the times back (QC reads "t")
        cues = sorted((anchor(words, c) for c in cues), key=lambda c: c["t"])
        (work / "sfx.json").write_text(json.dumps(cues, indent=0, ensure_ascii=False))
    # vacuum = "regex" or ["regex", after_s]: just before that spoken word
    cfg["vacuums"] = [onset(words, v) - 0.1 if isinstance(v, str) else onset(words, v[0], v[1]) - 0.1 if isinstance(v, list) else v for v in cfg.get("vacuums", [])]
    vcfg = json.loads((work / "voice.json").read_text()) if (work / "voice.json").exists() else {}
    man = json.loads((work / "manifest.json").read_text()) if (work / "manifest.json").exists() else {}
    if vcfg.get("tail") == "signoff" and man.get("black"):  # shared animated outro: its SFX ride along (assets/outro/outro.json)
        so = json.loads((p.parents[1] / "assets/outro/outro.json").read_text())["signoff"]  # the client's sign-off
        start = man["black"][-1][1]
        cues = [c for c in cues if c["t"] < start] + [{**c, "t": round(start + c["t"] - so["in"], 3)} for c in so.get("sfx", [])]
    for c in cues:
        f, peak = SFX[c["type"]]
        if f not in cache:
            x = load(SFX_DIR / f)
            cache[f] = x / (np.max(np.abs(x)) or 1)
        clip = cache[f] * 10 ** ((peak + c.get("db", 0)) / 20)
        if c.get("dur"):  # trim to dur seconds with a short fade-out (e.g. ambience that stops on a visible event)
            k, fo = int(float(c["dur"]) * SR), int(float(c.get("fadeout", 0.25)) * SR)
            clip = clip[:k].copy()
            fo = min(fo, len(clip))
            if fo:
                clip[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)[:, None]
        pan = float(c.get("pan", 0))
        clip = clip * np.array([np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)]) * np.sqrt(2)
        s = int(c["t"] * SR)
        e = min(n, s + len(clip))
        if 0 <= s < n:
            bed[s:e] += clip[: e - s]
    save(tmp / "sfx.wav", bed)

    # Music bed: smoothed level + envelope + vacuums in real pauses before reveal words
    music = load(MUSIC_DIR / cfg.get("music", "thinking_music.mp3"))
    mono = music.mean(axis=1)
    loudi = np.where(np.abs(mono) > 10 ** (-45 / 20))[0]
    music = music[max(0, loudi[0] - int(0.05 * SR)): loudi[-1]]
    music = music[int(float(cfg.get("music_in", 0)) * SR):]  # start the bed this far into the track (align its lift to the edit)
    music = np.tile(music, (int(np.ceil(n / len(music))), 1))[:n]
    win = int(1.2 * SR)
    energy = np.convolve((music ** 2).mean(axis=1), np.ones(win, dtype=np.float32) / win, mode="same")
    ref = float(np.median(energy[energy > 0]))
    music *= np.clip(np.sqrt(ref / np.maximum(energy, ref * 0.05)), 0.5, 2.0)[:, None]
    music *= 10 ** ((-13.0 - 20 * np.log10(float(np.sqrt((music ** 2).mean())) + 1e-9)) / 20)
    # keys: [t, gain] or word-anchored ["^regex", gain, dt] (onset + dt), so a re-cut voice re-times the envelope
    ukeys = [(onset(words, k[0]) + (float(k[2]) if len(k) > 2 else 0.0), float(k[1])) if isinstance(k[0], str) else (float(k[0]), float(k[1]))
             for k in cfg.get("keys", [])]
    # face hook (voice.json "head"): lift the bed ≈ +6 dB under the hook to grab attention, back to normal under the
    # first memo word (Sahil, 15 Dec). "hook_lift": 0 turns it off; explicit "keys" win.
    lift = float(cfg.get("hook_lift", 1.45))
    if vcfg.get("head") and man.get("black") and man["black"][0][0] > 0.5 and lift > 0 and not ukeys:
        he = float(man["black"][0][0])
        fj = work / "faces.json"  # face clips spliced straight after the head (e.g. 2026-12-008) end the hook first
        if fj.exists():
            he = min([he] + [float(f["start"]) for f in json.loads(fj.read_text())])
        ukeys = [(0.31, lift), (he - 0.45, lift), (he + 0.35, 0.72)]
    keys = [(0.0, 0.0), (0.3, 0.72)] + ukeys + [(total - fade, 0.5 if fade <= 1.2 else 0.62), (total, 0.0)]
    for v in cfg.get("vacuums", []):
        nxt = min((w for w in words if w["start"] >= v - 0.05), key=lambda w: w["start"], default=None)
        if not nxt or nxt["i"] == 0:
            continue
        e, s = words[nxt["i"] - 1]["end"], nxt["start"]
        if s - e >= 0.3:
            keys = [k for k in keys if not (e - 0.05 <= k[0] <= s + 0.05)]
            keys += [(e, 0.7), (e + 0.12, 0.015), (s - 0.03, 0.015), (s, 0.9)]
    keys.sort()
    t = np.arange(n) / SR
    env = np.interp(t, [k[0] for k in keys], [k[1] for k in keys]).astype(np.float32)
    score = music * env[:, None]
    score *= min(1.0, 0.95 / (np.max(np.abs(score)) or 1))
    save(tmp / "music.wav", score)

    # Mix: token music filters, gain, duck; limiter; two-pass loudnorm; peak guard
    gain = AUDIO["musicGain"] * float(cfg.get("boost", 1.0))
    # pocket = dB cut on the bed's speech band (1–4 kHz) so the voice sits on top without a louder voice or a quieter bed
    pocket = float(cfg.get("pocket", 0))
    pk = f",equalizer=f=1400:t=q:w=0.9:g={pocket},equalizer=f=3000:t=q:w=0.9:g={pocket}" if pocket else ""
    graph = (f"[0:a]asplit=2[v][sc];[1:a]highpass=f={AUDIO['musicHighPassHz']},lowpass=f={AUDIO['musicLowPassHz']}{pk},volume={gain}[m];"
             f"[m][sc]sidechaincompress=threshold={EDITOR['musicDuckThreshold']}:ratio={cfg.get('duck_ratio', AUDIO['duckRatio'])}:"
             f"attack={EDITOR['musicDuckAttackMs']}:release={cfg.get('duck_release_ms', EDITOR['musicDuckReleaseMs'])}[d];"
             f"[v][d][2:a]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.78:level=false[o]")
    pre = tmp / "premaster.wav"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-threads", THREADS, "-filter_threads", THREADS, "-i", str(voice), "-i", str(tmp / "music.wav"), "-i", str(tmp / "sfx.wav"),
                    "-filter_complex", graph, "-map", "[o]", "-t", str(total), "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(pre)], check=True)
    m = loud(pre)
    ln = (f"loudnorm=I={AUDIO['integratedLoudnessLufs']}:TP={AUDIO['truePeakDbtp']}:measured_I={m['input_i']}:measured_LRA={m['input_lra']}:"
          f"measured_TP={m['input_tp']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,"
          "alimiter=limit=0.79:level=false:attack=1:release=60")
    out = work / "mix.wav"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-threads", THREADS, "-filter_threads", THREADS, "-i", str(pre), "-af", ln, "-ar", str(SR), "-ac", "2",
                    "-c:a", "pcm_s16le", str(out)], check=True)
    f = loud(out)
    print(f"mix: {rel_display(out)}  LUFS {f['input_i']}  TP {f['input_tp']}  sfx cues {len(cues)}  vacuums {len(cfg.get('vacuums', []))}")
    for x in tmp.iterdir():
        x.unlink()
    tmp.rmdir()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
