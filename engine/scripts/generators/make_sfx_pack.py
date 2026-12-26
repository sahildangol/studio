#!/usr/bin/env python3
"""In-house SFX packs → assets/audio/sfx/ (48 kHz stereo, peak −3.1 dBFS).

Run: .venv/bin/python scripts/generators/make_sfx_pack.py [soft | playful | name …]   (default: soft)
"playful" = the first pack below (coin … swish), "soft" = the calm UI and paper pack (Dec 2026) for the soft-depth look.
Finished reels were mixed with the playful files, so don't re-render those without a reason.
Physically modelled-ish synthesis (inharmonic bell partials, filtered noise, pitch sweeps), so every
sound is ours (no licence). Types: coin, coins, page_flip, notify, cash, latch, bubble, toggle,
sparkle, flutter, nope, soft_pop, swish.
"""
from __future__ import annotations

import sys
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, istft, sosfilt, stft

SR = 48000
OUT = Path(__file__).resolve().parents[2] / "assets/audio/sfx"
rng = np.random.default_rng(7)


def t_(d: float) -> np.ndarray:
    return np.arange(int(SR * d)) / SR


def bp(x: np.ndarray, lo: float, hi: float, order: int = 4) -> np.ndarray:
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)


def hp(x: np.ndarray, f: float) -> np.ndarray:
    return sosfilt(butter(2, f, btype="high", fs=SR, output="sos"), x)


def lp(x: np.ndarray, f: float) -> np.ndarray:
    return sosfilt(butter(2, f, btype="low", fs=SR, output="sos"), x)


def bell(f0: float, d: float, ratios=(1, 2.76, 5.4, 8.93), decays=(0.22, 0.12, 0.07, 0.04), amps=(1, 0.5, 0.28, 0.15)) -> np.ndarray:
    t = t_(d)
    y = sum(a * np.sin(2 * np.pi * f0 * r * t + rng.uniform(0, 6)) * np.exp(-t / dc) for r, dc, a in zip(ratios, decays, amps))
    return y * (1 - np.exp(-t / 0.0015))


def place(dst: np.ndarray, src: np.ndarray, at: float, g: float = 1.0) -> None:
    i = int(at * SR)
    n = min(len(src), len(dst) - i)
    dst[i : i + n] += src[:n] * g


def coin() -> np.ndarray:
    y = bell(2650 * rng.uniform(0.97, 1.03), 0.5)
    click = hp(rng.standard_normal(int(0.004 * SR)), 3000) * 0.4
    place(y, click, 0)
    return y


def coins() -> np.ndarray:
    y = np.zeros(int(SR * 0.85))
    for k in range(7):
        place(y, bell(2300 + rng.uniform(0, 900), 0.45), 0.02 + k * 0.07 + rng.uniform(0, 0.03), 0.9 - k * 0.08)
    return y


def page_flip() -> np.ndarray:
    t = t_(0.24)
    n = bp(rng.standard_normal(len(t)), 900, 6000) * (1 + 0.6 * np.sin(2 * np.pi * 38 * t))
    env = np.sin(np.pi * np.clip(t / 0.2, 0, 1)) ** 1.5
    y = n * env * 0.5
    place(y, hp(rng.standard_normal(int(0.012 * SR)), 2500) * np.exp(-t_(0.012) / 0.003), 0.19, 0.6)
    return y


def notify() -> np.ndarray:
    y = np.zeros(int(SR * 0.9))
    mar = dict(ratios=(1, 3.93, 9.2), decays=(0.35, 0.08, 0.03), amps=(1, 0.35, 0.1))
    place(y, bell(1318.5, 0.8, **mar), 0.0)
    place(y, bell(1760.0, 0.8, **mar), 0.11)
    return y


def cash() -> np.ndarray:
    y = np.zeros(int(SR * 1.0))
    t = t_(0.18)
    drawer = lp(rng.standard_normal(len(t)), 1800) * np.sin(np.pi * t / 0.18) * 0.35
    place(y, drawer, 0.0)
    place(y, bell(2093, 0.8, decays=(0.4, 0.2, 0.1, 0.05)), 0.16)
    place(y, bell(2637, 0.8, decays=(0.4, 0.2, 0.1, 0.05)), 0.16, 0.8)
    return y


def latch() -> np.ndarray:
    y = np.zeros(int(SR * 0.35))
    for at, f, g in ((0.0, 1900, 1.0), (0.055, 1350, 0.8)):
        tt = t_(0.09)
        ring = np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.018) + hp(rng.standard_normal(len(tt)), 2000) * np.exp(-tt / 0.004) * 0.6
        place(y, ring, at, g)
    tt = t_(0.12)
    place(y, np.sin(2 * np.pi * 110 * tt) * np.exp(-tt / 0.03) * 0.8, 0.055)
    return y


def bubble() -> np.ndarray:
    t = t_(0.11)
    f = 320 + 900 * (t / 0.11) ** 1.6
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.11) ** 0.6


def soft_pop() -> np.ndarray:
    t = t_(0.09)
    f = 700 * np.exp(-t / 0.025) + 180
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.028) * (1 - np.exp(-t / 0.001))


def toggle() -> np.ndarray:
    y = np.zeros(int(SR * 0.12))
    for at in (0.0, 0.028):
        tt = t_(0.03)
        place(y, (np.sin(2 * np.pi * 3400 * tt) * 0.6 + hp(rng.standard_normal(len(tt)), 4000)) * np.exp(-tt / 0.004), at)
    return y


def sparkle() -> np.ndarray:
    y = np.zeros(int(SR * 1.0))
    for k in range(9):
        place(y, bell(rng.uniform(2200, 5200), 0.5, decays=(0.18, 0.08, 0.04, 0.02)), 0.02 + k * 0.055 + rng.uniform(0, 0.02), 0.75 - k * 0.06)
    return y


def flutter() -> np.ndarray:
    t = t_(1.0)
    wings = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 21 * t)) * np.abs(np.sin(2 * np.pi * 21 * t)) ** 0.5
    n = bp(rng.standard_normal(len(t)), 350, 2200) * wings
    return n * np.exp(-t / 0.45) * (1 - np.exp(-t / 0.02))


def nope() -> np.ndarray:
    y = np.zeros(int(SR * 0.42))
    for at, f in ((0.0, 330), (0.16, 262)):
        tt = t_(0.2)
        tone = sum(np.sin(2 * np.pi * f * h * tt) / h for h in (1, 2, 3, 4))
        place(y, lp(tone, 2200) * np.exp(-tt / 0.12) * (1 - np.exp(-tt / 0.004)), at)
    return y


def swish() -> np.ndarray:
    t = t_(0.28)
    n = rng.standard_normal(len(t))
    lo = 600 + 3400 * np.sin(np.pi * t / 0.28)
    out = np.zeros_like(n)
    for i in range(0, len(t), 480):  # moving band (10 ms blocks)
        seg = slice(i, i + 480)
        out[seg] = bp(n[seg], lo[i] * 0.6, min(lo[i] * 1.6, 20000), 2)
    return out * np.sin(np.pi * t / 0.28) ** 2


# ---------------------------------------------------------------- soft pack
def air(d: float, fc, octaves: float, env, seed: int = 1) -> np.ndarray:
    """Noise through a band that glides: `fc(u)` centre Hz and `env(u)` level over u = 0–1. Filtered in the STFT, so there is
    no stepping or whistle (the block filter in `swish` has a little of both)."""
    n = int(SR * d)
    x = np.random.default_rng(seed).standard_normal(n + 4096)
    f, tt, z = stft(x, SR, nperseg=1024, noverlap=896)
    u = np.clip(tt / d, 0, 1)
    lf = np.log2(np.maximum(f, 20))[:, None]
    z *= np.exp(-0.5 * ((lf - np.log2(fc(u))[None, :]) / (octaves / 2)) ** 2)
    _, y = istft(z, SR, nperseg=1024, noverlap=896)
    return y[:n] * env(np.arange(n) / n)


def hump(peak: float, a: float = 1.4, b: float = 2.0):
    """Envelope 0 → 1 at `peak` → 0, smooth on both sides."""
    return lambda u: np.where(u < peak, np.sin(np.pi / 2 * np.clip(u / peak, 0, 1)) ** a, np.cos(np.pi / 2 * np.clip((u - peak) / (1 - peak), 0, 1)) ** b)


def knock(f: float, d: float, dc: float, click: float = 0.25, bright: float = 2500, seed: int = 3) -> np.ndarray:
    """Short damped body tone + a tiny filtered click: taps, keys, card edges."""
    t = t_(d)
    body = np.sin(2 * np.pi * f * t * (1 + 0.12 * np.exp(-t / 0.006))) * np.exp(-t / dc)
    c = lp(hp(np.random.default_rng(seed).standard_normal(len(t)), bright * 0.4), bright) * np.exp(-t / 0.0025)
    return (body + click * c) * (1 - np.exp(-t / 0.0008))


def mallet(f: float, d: float, dc: float) -> np.ndarray:
    """Felt mallet on wood: round, no bell ring."""
    t = t_(d)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / dc) + 0.18 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / (dc * 0.22)) + 0.1 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / (dc * 0.5))
    return y * (1 - np.exp(-t / 0.004))


def card_slide() -> np.ndarray:
    y = np.zeros(int(SR * 0.42))
    place(y, air(0.3, lambda u: 1500 + 1900 * np.sin(np.pi * u) ** 1.2, 1.5, hump(0.42), 11), 0.0, 0.8)
    place(y, knock(230, 0.1, 0.02, 0.3, 2200), 0.27, 0.32)
    return y


def paper_slide() -> np.ndarray:
    d = 0.5
    grain = lp(np.abs(np.random.default_rng(5).standard_normal(int(SR * d))), 60)
    return air(d, lambda u: 2300 + 900 * u, 2.0, hump(0.35, 1.2, 1.6), 12) * (0.45 + 0.55 * grain / grain.max())


def page_wipe() -> np.ndarray:
    d = 0.7
    return air(d, lambda u: 420 * 2 ** (2.3 * np.sin(np.pi * u * 0.85)), 2.1, hump(0.45, 1.8, 2.2), 13) + 0.35 * air(d, lambda u: 260 + 0 * u, 1.2, hump(0.4, 2, 2.4), 14)


def marker_swipe() -> np.ndarray:
    d = 0.4
    t = t_(d)
    fibre = 0.72 + 0.28 * np.sin(2 * np.pi * (62 + 26 * t / d) * t)
    return air(d, lambda u: 2700 + 1300 * u, 1.3, lambda u: np.minimum(1, u / 0.08) * np.minimum(1, (1 - u) / 0.16) ** 1.4, 15) * fibre


def number_roll() -> np.ndarray:
    y = np.zeros(int(SR * 1.35))
    at, gap = 0.0, 0.034
    k = 0
    while at < 1.02:
        place(y, knock(980 + 60 * (k % 3), 0.05, 0.007, 0.35, 4200, 20 + k), at, 0.45 + 0.35 * at)
        at += gap
        gap *= 1.105
        k += 1
    place(y, mallet(880, 0.3, 0.09), min(at, 1.04), 0.9)
    return y


def soft_tap() -> np.ndarray:
    y = knock(520, 0.14, 0.014, 0.7, 3200)
    place(y, knock(240, 0.12, 0.02, 0, 1500), 0, 0.45)
    return y


def typing() -> np.ndarray:
    r = np.random.default_rng(8)
    y = np.zeros(int(SR * 1.05))
    at = 0.0
    for k in range(8):
        f = r.uniform(620, 800)
        place(y, knock(f, 0.07, 0.008, 0.9, 4200, 40 + k), at, r.uniform(0.75, 1.0))
        place(y, knock(f * 1.7, 0.03, 0.004, 0.5, 5000, 60 + k), at + r.uniform(0.045, 0.06), 0.22)
        at += r.uniform(0.085, 0.15)
    return y


def soft_success() -> np.ndarray:
    y = np.zeros(int(SR * 0.85))
    for at, f, g in ((0.0, 659.3, 0.85), (0.115, 987.8, 1.0)):
        place(y, mallet(f, 0.7, 0.2), at, g)
    return y


def soft_error() -> np.ndarray:
    y = np.zeros(int(SR * 0.55))
    for at, f, g in ((0.0, 392.0, 1.0), (0.14, 311.1, 0.95)):
        place(y, lp(mallet(f, 0.36, 0.085), 2600), at, g)
    return y


def lock_close() -> np.ndarray:
    y = np.zeros(int(SR * 0.5))
    place(y, air(0.12, lambda u: 2600 + 1200 * u, 1.0, hump(0.7), 16), 0.0, 0.25)
    t = t_(0.2)
    steel = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / dc) for f, a, dc in ((1480, 0.5, 0.022), (2530, 0.35, 0.014), (4070, 0.18, 0.008)))
    place(y, steel * (1 - np.exp(-t / 0.0006)), 0.115, 1.1)
    place(y, knock(330, 0.2, 0.022, 0.3, 2400), 0.12, 0.7)
    place(y, knock(140, 0.3, 0.04, 0.1, 1500), 0.12, 0.5)
    return y


def hop() -> np.ndarray:
    d = 0.2
    t = t_(d)
    f = 470 + 260 * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.8
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.05) * (1 - np.exp(-t / 0.004)) * np.minimum(1, (d - t) / 0.03)


def line_draw() -> np.ndarray:
    d = 1.5
    t = t_(d)
    f = 392 * 2 ** (t / d)
    tone = sum(a * np.sin(2 * np.pi * np.cumsum(f * m) / SR) for m, a in ((1, 1), (2, 0.22), (3, 0.07)))
    return 0.5 * tone * hump(0.72, 1.3, 1.6)(t / d) + 1.1 * air(d, lambda u: 900 * 2 ** (1.9 * u), 1.1, hump(0.72, 1.3, 1.6), 17)


SOFT = (card_slide, paper_slide, page_wipe, marker_swipe, number_roll, soft_tap, typing, soft_success, soft_error, lock_close, hop, line_draw)
PLAYFUL = (coin, coins, page_flip, notify, cash, latch, bubble, soft_pop, toggle, sparkle, flutter, nope, swish)


def write(name: str, y: np.ndarray, width: float = 0.25) -> None:
    y = y / (np.max(np.abs(y)) + 1e-9) * 10 ** (-3.1 / 20)
    d = int(0.0007 * SR)  # tiny Haas offset for width
    left, right = y, np.concatenate([np.zeros(d), y[:-d]]) * (1 - width) + y * width
    st = np.stack([left, right], 1)
    st = st / (np.max(np.abs(st)) + 1e-9) * 10 ** (-3.1 / 20)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes((st * 32767).astype(np.int16).tobytes())


if __name__ == "__main__":
    want = sys.argv[1:] or ["soft"]
    for fn in PLAYFUL + SOFT:
        if fn.__name__ in want or ("soft" in want and fn in SOFT) or ("playful" in want and fn in PLAYFUL):
            write(fn.__name__, fn())
            print("wrote", fn.__name__)
