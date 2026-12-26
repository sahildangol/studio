"""Measure music beds before adding them to assets/audio/music: length, loudness swing, phone-band and speech-band share, a rough BPM and the start of the steadiest 40 s.

    .venv/bin/python -I scripts/measure_beds.py out.json track.mp3 [more …]
"""
import json, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, stft

SR = 22050

def one(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    x = np.frombuffer(raw.stdout, np.float32).astype(np.float64)
    if raw.returncode or len(x) < SR * 20:
        return dict(file=Path(p).name, error=raw.stderr.decode()[-200:] or "short")
    f, tt, Z = stft(x, SR, nperseg=2048, noverlap=1024)
    P = np.abs(Z) ** 2
    tot = P.sum() + 1e-12
    band = lambda a, b: float(P[(f >= a) & (f < b)].sum() / tot)
    # loudness over 3 s windows (simple K-like weighting: high-pass 100 Hz + shelf ignored)
    k = sosfilt(butter(2, 100, "high", fs=SR, output="sos"), x)
    hop = SR
    c = np.concatenate([[0], np.cumsum(k ** 2)])
    n = (len(k) - 3 * SR) // hop
    L = np.array([10 * np.log10((c[i * hop + 3 * SR] - c[i * hop]) / (3 * SR) + 1e-10) for i in range(n)])
    body = L[2:-8] if len(L) > 60 else L
    swing = float(np.percentile(body, 95) - np.percentile(body, 10))
    W = 38  # 40 s of one-second steps
    best, bi = 1e9, 0
    med = np.median(body)
    for i in range(0, max(1, len(L) - W - 6)):
        w = L[i:i + W]
        s = np.percentile(w, 95) - np.percentile(w, 5) + max(0, med - 3 - w.mean()) * 1.5
        if s < best - 0.15:
            best, bi = float(s), i
    # tempo from the spectral-flux autocorrelation, folded into 60–140
    flux = np.maximum(0, np.diff(np.log1p(1e4 * np.abs(Z)), axis=1)).sum(0)
    flux = flux - np.convolve(flux, np.ones(43) / 43, "same")
    fr = SR / 1024
    ac = np.correlate(flux[:int(fr * 100)], flux[:int(fr * 100)], "full")[int(min(len(flux), fr * 100)) - 1:]
    bpms = np.arange(60, 141, 0.5)
    sc = [sum(np.interp(60 / b * fr * m, np.arange(len(ac)), ac) for m in (1, 2, 4)) * np.exp(-0.5 * (np.log2(b / 95) / 0.7) ** 2) for b in bpms]
    # first strong onset after the chosen start, so the bed enters on a note
    a = int(bi * fr); seg = flux[a:a + int(fr * 2.5)]
    st = bi + (int(np.argmax(seg)) / fr if len(seg) else 0)
    return dict(file=Path(p).name, dur=round(len(x) / SR), rms=round(float(np.median(body)), 1), swing=round(swing, 1), phone=round(band(300, 5000) * 100), speech=round(band(1000, 4000) * 100, 1), bass=round(band(0, 250) * 100), bpm=float(bpms[int(np.argmax(sc))]), start=round(st, 1), win=round(best, 1))

if __name__ == "__main__":
    with ProcessPoolExecutor(4) as ex:
        rows = list(ex.map(one, sys.argv[2:]))
    json.dump(rows, open(sys.argv[1], "w"), indent=1)
    print(f"{'file':34}{'dur':>5}{'rms':>7}{'swing':>7}{'phone%':>8}{'1-4k%':>7}{'bass%':>7}{'bpm':>7}{'start':>7}{'win40':>7}")
    for r in rows:
        print(r["file"], r["error"]) if "error" in r else print(f"{r['file']:34}{r['dur']:>5}{r['rms']:>7}{r['swing']:>7}{r['phone']:>8}{r['speech']:>7}{r['bass']:>7}{r['bpm']:>7}{r['start']:>7}{r['win']:>7}")
