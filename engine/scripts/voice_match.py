#!/usr/bin/env python3
"""Match a phone voice memo's tone to the creator's lav-mic voice (long-term spectrum match).

  voice_match.py profile <audio> <profile.json>   # build the reference once (speech frames only)
  voice_match.py eq <voice.wav> <profile.json>    # print an ffmpeg firequalizer filter for this voice
  voice_match.py clarity - -                      # the clarity offsets alone (for lav audio)
  voice_match.py even <out.json> a.wav b.wav …    # natural mode: gentle FIR per clip toward the clips' own mean
                                                  # (60 %, ±6 dB, one pass, no clarity curve) → {wav: filter}

Compares 1/3-octave band energies of speech frames, smooths the difference and caps it at ±12 dB (3 passes),
so the memo sounds like the same person on the same mic as the face sign-off.
"""
from __future__ import annotations

import json
import subprocess
import sys

import numpy as np

SR = 48000
# The lav itself is chesty (boxy 300–600 Hz, dull above 2.5 kHz). The target is the lav shape made clearer:
# less box/puff, more presence and air. Same offsets go on the lav sign-off (mode "clarity") so both match.
CLARITY = {100: -3, 126: -3, 159: -1, 252: -2, 317: -4, 400: -3.5, 504: -4, 635: -3, 800: -1,
           2016: 1, 2540: 2.5, 3200: 4.5, 4032: 4, 5080: 4, 6400: 3.5, 8063: 3, 10159: 3}
CENTRES = [100 * 2 ** (k / 3) for k in range(0, 21)]  # 100 Hz … ~10 kHz


def load(path: str) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def bands(a: np.ndarray) -> list[float]:
    n = 4096
    frames = np.lib.stride_tricks.sliding_window_view(a, n)[:: n // 2]
    rms = np.sqrt((frames ** 2).mean(1)) + 1e-12
    speech = frames[20 * np.log10(rms) > np.percentile(20 * np.log10(rms), 55)]  # loud (voiced) frames only
    spec = (np.abs(np.fft.rfft(speech * np.hanning(n), axis=1)) ** 2).mean(0)
    fq = np.fft.rfftfreq(n, 1 / SR)
    out = []
    for c in CENTRES:
        lo, hi = c / 2 ** (1 / 6), c * 2 ** (1 / 6)
        out.append(float(10 * np.log10(spec[(fq >= lo) & (fq < hi)].mean() + 1e-20)))
    tot = 10 * np.log10(np.mean(10 ** (np.array(out) / 10)))
    return [round(b - tot, 2) for b in out]  # level-independent shape


def main() -> int:
    mode, src, prof = sys.argv[1:4]
    if mode == "even":  # src = out.json, rest = wavs (same lav, different takes): keep one voice across cuts, no target curve
        wavs = [w for w in sys.argv[3:] if not w.startswith("--k=")]
        k = float(next((w[4:] for w in sys.argv[3:] if w.startswith("--k=")), 0.45))
        bs = {w: np.array(bands(load(w))) for w in wavs}
        ref = np.mean(list(bs.values()), axis=0)
        out = {}
        for w, cur in bs.items():
            diff = np.convolve(np.pad(ref - cur, 1, mode="edge"), [0.25, 0.5, 0.25], mode="valid")
            out[w] = fir_anchored(np.clip(k * (diff - np.median(diff)), -6, 6))
        json.dump(out, open(src, "w"), indent=1)
        return 0
    if mode == "profile":
        json.dump({"centres": CENTRES, "db": bands(load(src)), "source": "video_012 lav (work/source.mov 5–105 s)"}, open(prof, "w"), indent=1)
        print(f"profile → {prof}")
        return 0
    if mode == "clarity":
        print(fir(np.array([CLARITY.get(round(c), 0.0) for c in CENTRES])))
        return 0
    ref = np.array(json.load(open(prof))["db"]) + np.array([CLARITY.get(round(c), 0.0) for c in CENTRES])
    a = load(src)
    gain = np.zeros(len(CENTRES))
    for _ in range(3):  # iterate: apply, re-measure, correct the residual
        cur = np.array(bands(a if not gain.any() else load_eq(src, gain)))
        diff = np.convolve(np.pad(ref - cur, 1, mode="edge"), [0.25, 0.5, 0.25], mode="valid")
        gain = np.clip(gain + 0.85 * (diff - np.median(diff)), -12, 12)
    print(fir(gain))
    return 0


def fir(gain: np.ndarray) -> str:
    entries = ";".join(f"entry({c:.0f},{g:.1f})" for c, g in zip(CENTRES, gain))
    return f"firequalizer=gain_entry='{entries}':gain='cubic_interpolate(f)'"


def fir_anchored(gain: np.ndarray) -> str:
    """fir() with flat anchors below 100 Hz and above 10 kHz: without them the cubic curve extrapolates and swings the
    top octave by several dB (FinShark 2026-12-008: 8 kHz went +5 → -7 dB between passes)."""
    pts = [(20, gain[0]), *zip(CENTRES, gain), (12000, gain[-1]), (24000, gain[-1])]
    entries = ";".join(f"entry({c:.0f},{g:.1f})" for c, g in pts)
    return f"firequalizer=gain_entry='{entries}':gain='cubic_interpolate(f)'"


def load_eq(src: str, gain: np.ndarray) -> list:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-af", fir(gain), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)

if __name__ == "__main__":
    raise SystemExit(main())
