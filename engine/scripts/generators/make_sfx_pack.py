#!/usr/bin/env python3
"""In-house "playful explainer" SFX pack → assets/audio/sfx/ (48 kHz stereo, peak −3.1 dBFS).

Run: .venv/bin/python scripts/generators/make_sfx_pack.py
Physically modelled-ish synthesis (inharmonic bell partials, filtered noise, pitch sweeps), so every
sound is ours (no licence). Types: coin, coins, page_flip, notify, cash, latch, bubble, toggle,
sparkle, flutter, nope, soft_pop, swish.
"""
from __future__ import annotations

import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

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
    for fn in (coin, coins, page_flip, notify, cash, latch, bubble, soft_pop, toggle, sparkle, flutter, nope, swish):
        write(fn.__name__, fn())
        print("wrote", fn.__name__)
