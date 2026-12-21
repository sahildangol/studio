#!/usr/bin/env python3
"""Automatic checks + repair on a rendered reel (reel.py render runs this; or reel.py check --client <id> --job <job>).

Repairs in place what it can (SFX spacing, music level → remix → re-mux the final), then reports:
OK / FIXED / TODO. TODO items (a cropped visual, voice tone) are for the editor to fix and re-render.

  crop    no ink cut by the frame edges in paper (non-footage) stretches; only transitions may
          touch an edge, so a hit lasting < 0.5 s is reported as a transition, longer ones FAIL
  music   speech vs pause RMS gap ≥ 11 dB (lower audio.json "boost" if it fails)
  voice   cleaned voice within ±3 dB of the clear-voice target (lav profile + CLARITY), 160 Hz–8 kHz
  sfx     no stacked hits (< 0.15 s apart; whoosh/swish/riser may overlap), ≤ 1 cue per 0.5 s in the hook (first 5 s)
  loud    final −14 ±1 LUFS, true peak ≤ −1 dBTP
  hook    first word ≤ 0.15 s and frame 0 is the lime hook card (≥ 40 % #7df527; face hooks: FaceTextBehind, no lime needed)
  length  duration ≤ the format cap from input/script.md "| Format |" (Alert/Price day/Company/explainer 80, How-to 90, recap 50)
  pace    no 3 s stretch without a visual change in y 300–1300 (mean frame diff ≥ 0.5 at 6 fps; captions excluded)
  ending  last 12 s of narration say a share line ("pathaunus") and a comment question
Never fails the run: exit 0, with the TODO list printed last.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
W, H, FPS = 1080, 1920, 6


def run(cmd: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, capture_output=True, check=True)


def crop(p: Path, final: Path) -> tuple[bool, str]:
    man = json.loads((p / "work/manifest.json").read_text())
    spans = man.get("black") or [[0, man["duration"]]]
    hits: list[float] = []
    for a, b in spans:
        raw = run(["ffmpeg", "-v", "error", "-ss", str(a), "-t", str(b - a), "-i", str(final), "-vf", f"fps={FPS},format=gray", "-f", "rawvideo", "-"]).stdout
        n = W * H
        for i in range(len(raw) // n):
            ink = np.frombuffer(raw[i * n:(i + 1) * n], np.uint8).reshape(H, W) < 90
            # only the canvas edges count: a visual may cross the safe band a little (user, 13 Dec: never shrink
            # visuals to fit a guide line), but it is never cut by the frame itself
            if ink[260:1400, :6].sum() + ink[260:1400, -6:].sum() > 40:
                hits.append(round(a + i / FPS, 2))
    runs: list[list[float]] = []
    for t in hits:
        if runs and t - runs[-1][1] <= 1.5 / FPS:
            runs[-1][1] = t
        else:
            runs.append([t, t])
    bad = [r for r in runs if r[1] - r[0] >= 0.5]
    note = ", ".join(f"{r[0]:.1f}–{r[1]:.1f}s" for r in runs) or "none"
    return not bad, f"edge contact: {note}" + (" (≥ 0.5 s = a visual cut by the frame edge: move it in, re-render)" if bad else "")


def words(p: Path) -> list[dict]:
    w = json.loads((p / "work/words.json").read_text())
    return w.get("words", w) if isinstance(w, dict) else w


def music(p: Path) -> tuple[bool, str]:
    man = json.loads((p / "work/manifest.json").read_text())
    end = (man.get("black") or [[0, man["duration"]]])[-1][1]
    a = np.frombuffer(run(["ffmpeg", "-v", "error", "-i", str(p / "work/mix.wav"), "-ac", "1", "-ar", "48000", "-f", "f32le", "-"]).stdout, np.float32)
    ws = words(p)
    sp = [a[int(x["start"] * 48000):int(x["end"] * 48000)] for x in ws]
    # aligned word ends run ~0.2 s early (word tails, breaths), so skip 0.25 s after each word
    ps = [a[int((x["end"] + 0.25) * 48000):int((y["start"] - 0.1) * 48000)] for x, y in zip(ws, ws[1:]) if y["start"] - x["end"] > 0.45 and x["end"] < end]
    if not ps:
        return True, "no pauses to measure"
    pw = lambda L: float(np.mean(np.concatenate(L) ** 2)) + 1e-12  # noqa: E731
    bed = pw(ps)
    # Subtract the voice track's own pause noise (room tone, breaths), scaled to the mix's level, so a natural ungated
    # voice is not read as "music too loud" and the bed is not turned down to nothing (FinShark 2026-12-002).
    ref = p / "work/assembled.mov"
    if ref.exists():
        v = np.frombuffer(run(["ffmpeg", "-v", "error", "-i", str(ref), "-vn", "-ac", "1", "-ar", "48000", "-f", "f32le", "-"]).stdout, np.float32)
        n = min(len(v), len(a))
        vs = [v[int(x["start"] * 48000):int(x["end"] * 48000)] for x in ws if x["end"] * 48000 <= n]
        vp = [v[int((x["end"] + 0.25) * 48000):int((y["start"] - 0.1) * 48000)] for x, y in zip(ws, ws[1:]) if y["start"] - x["end"] > 0.45 and x["end"] < end and y["start"] * 48000 <= n]
        if vs and vp:
            scale = pw(sp) / pw(vs)
            bed = max(bed - pw(vp) * scale, bed * 0.05)
    gap = 10 * np.log10(pw(sp)) - 10 * np.log10(bed)
    return gap >= 11, f"voice-to-bed gap {gap:.1f} dB (≥ 11)"


def voice(p: Path) -> tuple[bool, str]:
    import voice_match as vm
    clean, prof = p / "work/voice_clean.wav", p.parents[1] / "brand/voice_profile.json"
    if not clean.exists() or not prof.exists():
        return True, "skipped (no voice_clean.wav or no client brand/voice_profile.json)"
    vj = p / "work/voice.json"
    if vj.exists() and json.loads(vj.read_text()).get("natural"):  # natural mode: clips must agree with each other, no target curve
        clips = [clean] + [x for x in [p / "work/head_df.wav", *sorted((p / "work").glob("face_[0-9]*_df.wav"))] if x.exists()]
        bs = [np.array(vm.bands(vm.load(str(c)))) for c in clips]
        ref = np.mean(bs, axis=0)
        sel = [i for i, c in enumerate(vm.CENTRES) if 155 <= c <= 8100]
        worst = max(max(abs((b - ref - np.median(b - ref))[i]) for i in sel) for b in bs)
        return worst <= 4.5, f"natural voice, clips agree within {worst:.1f} dB (±4.5)"
    target = np.array(json.loads(prof.read_text())["db"]) + np.array([vm.CLARITY.get(round(c), 0.0) for c in vm.CENTRES])
    d = target - np.array(vm.bands(vm.load(str(clean))))
    d -= np.median(d)
    sel = [i for i, c in enumerate(vm.CENTRES) if 155 <= c <= 8100]
    worst = max(sel, key=lambda i: abs(d[i]))
    return abs(d[worst]) <= 3, f"tone off by ≤ {abs(d[worst]):.1f} dB (worst {vm.CENTRES[worst]:.0f} Hz; ±3)"


def sfx(p: Path) -> tuple[bool, str]:
    f = p / "work/sfx.json"
    if not f.exists():
        return True, "no sfx.json"
    cues = json.loads(f.read_text())
    ts = sorted(c["t"] for c in cues)
    hits = sorted(c["t"] for c in cues if not re.search(r"whoosh|swish|riser|bed", c["type"]))  # textures may overlap a hit
    stacked = [round(b, 2) for a, b in zip(hits, hits[1:]) if b - a < 0.15]
    hook = sum(1 for t in ts if t < 5)
    ok = not stacked and hook <= 10
    return ok, f"{len(ts)} cues, {hook} in the first 5 s (≤ 10)" + (f", stacked at {stacked}" if stacked else "")


def loud(final: Path) -> tuple[bool, str]:
    err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(final), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", err)[-1])
    tp = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", err)[-1])
    return abs(lufs + 14) <= 1 and tp <= -1, f"{lufs:.1f} LUFS, true peak {tp:.1f} dBTP"


def _frames(final: Path, a: float, b: float, fmt: str, w: int = 270, h: int = 480, fps: float = FPS) -> np.ndarray:
    ch = 3 if fmt == "rgb24" else 1
    raw = run(["ffmpeg", "-v", "error", "-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", str(final), "-vf", f"fps={fps},scale={w}:{h},format={fmt}",
               "-f", "rawvideo", "-"]).stdout
    n = w * h * ch
    return np.frombuffer(raw[: len(raw) // n * n], np.uint8).reshape(-1, h, w, ch).astype(np.int16)


def client_qc(p: Path) -> dict:
    """Client rules for QC: clients/<id>/brand/qc.json {"hookCard": bool, "ending": {label: substring}, "caps": [[key, s, name]]}.
    Missing → generic checks only (no hook-card colour, no ending words, default 90 s cap)."""
    f = p.parents[1] / "brand/qc.json"
    return json.loads(f.read_text()) if f.exists() else {}


def positive_rgb(p: Path) -> np.ndarray:
    """The client's brand `positive` colour (hook card), from brand/tokens.json; engine default #7df527."""
    tok = p.parents[1] / "brand/tokens.json"
    hexc = (json.loads(tok.read_text()).get("colors", {}).get("positive") if tok.exists() else None) or "#7df527"
    return np.array([int(hexc.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)])


def hook(p: Path, final: Path) -> tuple[bool, str]:
    """Voice by 0.15 s; when the client opens on a hook card (qc.json hookCard), its brand colour fills frame 0."""
    first = min(w["start"] for w in words(p))
    rgb = _frames(final, 0, 1 / 30, "rgb24", fps=30)[0]
    lime = np.sqrt(((rgb - positive_rgb(p)) ** 2).sum(-1)) < 60
    share = float(lime.mean() * 100)
    vcfg = p / "work/voice.json"
    face = vcfg.exists() and "head" in json.loads(vcfg.read_text())  # face hook: tight face + word behind the head (FaceTextBehind), no card
    need = 40 if client_qc(p).get("hookCard") and not face else 0
    ok = first <= 0.15 and share >= need
    tips = ([f"voice starts {first:.2f} s (cut the lead-in to ≤ 0.15 s)"] if first > 0.15 else []) + \
           ([f"frame 0 lime {share:.0f} % (open on the HookCard)"] if share < need else [])
    return ok, f"first word {first:.2f} s, frame-0 lime {share:.0f} %" + (" → " + "; ".join(tips) if tips else "")


CAPS = [("how-to", 90, "How-to"), ("price day", 80, "Price day"), ("alert", 80, "Alert"), ("company", 80, "Company"), ("recap", 50, "Daily recap"), ("explainer", 80, "Event explainer")]


def length(p: Path) -> tuple[bool, str]:
    """Finished length vs the format cap in the script card row "| Format | …" (input/script.md)."""
    dur = float(json.loads((p / "work/manifest.json").read_text())["duration"])
    sc = p / "input/script.md"
    row = re.search(r"^\|\s*Format\s*\|([^|\n]*)", sc.read_text(), re.M | re.I) if sc.exists() else None
    cell = row.group(1).lower() if row else ""
    cap, name = next(((c, n) for k, c, n in client_qc(p).get("caps", CAPS) if k in cell), (90, "no format row"))
    return dur <= cap, f"{dur:.1f} s vs cap {cap} s ({name})" + (f" → cut {dur - cap:.1f} s" if dur > cap else "")


def pace(p: Path, final: Path) -> tuple[bool, str]:
    """Something changes in the visual band (y 300–1300, captions excluded) at least every 3 s of narration.
    A change = mean abs frame diff ≥ 0.5 (an icon pop on video_018 scores ~0.8; a frozen card ~0)."""
    man = json.loads((p / "work/manifest.json").read_text())
    still: list[list[float]] = []
    win = int(3.0 * FPS)
    for a, b in man.get("black") or [[0, man["duration"]]]:
        fr = _frames(final, a, b, "gray")[:, 75:325, :, 0]
        if len(fr) <= win:
            continue
        diff = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
        for i in range(len(diff) - win + 1):
            if diff[i:i + win].max() < 0.5:
                t0, t1 = a + i / FPS, a + (i + win) / FPS
                if still and t0 <= still[-1][1]:
                    still[-1][1] = t1
                else:
                    still.append([t0, t1])
    note = ", ".join(f"{x:.1f}–{y:.1f}s" for x, y in still[:3])
    return not still, ("no static hold > 3 s" if not still else f"static {note} → add a change (number, highlight, step) every 2–3 s")


def ending(p: Path) -> tuple[bool, str]:
    """Last 12 s of narration carry the client's ending words (qc.json "ending", e.g. a share line and a comment question)."""
    need = client_qc(p).get("ending")
    if not need:
        return True, "skipped (client has no ending rule in brand/qc.json)"
    man = json.loads((p / "work/manifest.json").read_text())
    end = (man.get("black") or [[0, man["duration"]]])[-1][1]
    # Recorded narration can finish on camera. Include those inserts, but
    # keep any separate sign-off after them out of the ending check.
    faces = p / "work/faces.json"
    if faces.exists():
        end = max([end] + [face["end"] for face in json.loads(faces.read_text())])
    tail = " ".join(w["text"].lower() for w in words(p) if end - 12 <= w["start"] < end)
    # a rule value is one substring or a list of accepted wordings (e.g. "patha" or "share gar")
    miss = [k for k, pat in need.items() if not any(x.lower() in tail for x in ([pat] if isinstance(pat, str) else pat))]
    return not miss, f"{' + '.join(need)} present" if not miss else "missing " + " and ".join(miss) + " in the last 12 s"


def fix_sfx(p: Path) -> str | None:
    """Drop the quieter of two stacked hits; thin a crowded hook by dropping its quietest cues."""
    f = p / "work/sfx.json"
    if not f.exists():
        return None
    cues = sorted(json.loads(f.read_text()), key=lambda c: c["t"])
    texture = lambda c: bool(re.search(r"whoosh|swish|riser|bed", c["type"]))  # noqa: E731
    dropped = []
    hits = [c for c in cues if not texture(c)]
    for a, b in zip(hits, hits[1:]):
        if b["t"] - a["t"] < 0.15 and a not in dropped and b not in dropped:
            dropped.append(min((a, b), key=lambda c: c.get("db", 0)))
    keep = [c for c in cues if c not in dropped]
    hook = sorted([c for c in keep if c["t"] < 5], key=lambda c: c.get("db", 0))
    while len(hook) > 10:
        dropped.append(hook.pop(0))
    if not dropped:
        return None
    f.write_text(json.dumps([c for c in cues if c not in dropped], indent=0) + "\n")
    return "dropped " + ", ".join(f"{c['type']}@{c['t']}" for c in dropped)


def remix(p: Path) -> None:
    subprocess.run([sys.executable, str(ROOT / "scripts/reel.py"), "mix", "--client", p.parents[1].name, "--job", p.name], check=True, capture_output=True)


def fix_music(p: Path) -> str | None:
    cfg_f = p / "work/audio.json"
    cfg = json.loads(cfg_f.read_text()) if cfg_f.exists() else {}
    first = None
    for _ in range(3):
        ok, msg = music(p)
        gap = float(re.search(r"(-?[\d.]+) dB", msg).group(1)) if "gap" in msg else 99
        first = first if first is not None else gap
        if ok:
            break
        cfg["boost"] = round(float(cfg.get("boost", 1.0)) * 10 ** ((gap - 12.5) / 20), 3)
        cfg_f.write_text(json.dumps(cfg) + "\n")
        remix(p)
    return None if first >= 11 else f"music gap {first:.1f} → {gap:.1f} dB (boost {cfg['boost']})"


def remux(p: Path, final: Path) -> None:
    tmp = final.with_suffix(".tmp.mp4")
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(final), "-i", str(p / "work/mix.wav"), "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-shortest", "-movflags", "+faststart", str(tmp)], check=True)
    tmp.replace(final)


def main() -> int:
    import argparse
    from _job import job_dir
    ap = argparse.ArgumentParser()
    ap.add_argument("--client", required=True)
    ap.add_argument("--job", required=True)
    args = ap.parse_args()
    p = job_dir(args.client, args.job)
    final = p / "output/final.mp4"
    fixed: list[str] = []
    try:
        if (m := fix_sfx(p)):
            remix(p)
            fixed.append(f"sfx: {m}")
        if (m := fix_music(p)):
            fixed.append(m)
        if fixed:
            remux(p, final)
    except Exception as e:  # repair is best effort; the checks below still report
        print(f"repair error: {e}")
    for m in fixed:
        print(f"FIXED  {m}")
    todo = []
    for name, fn in [("crop", lambda: crop(p, final)), ("music", lambda: music(p)), ("voice", lambda: voice(p)), ("sfx", lambda: sfx(p)), ("loud", lambda: loud(final)),
                     ("hook", lambda: hook(p, final)), ("length", lambda: length(p)), ("pace", lambda: pace(p, final)), ("ending", lambda: ending(p))]:
        try:
            ok, msg = fn()
        except Exception as e:
            ok, msg = False, f"error: {e}"
        print(f"{'OK  ' if ok else 'TODO'}   {name:6s} {msg}")
        if not ok:
            todo.append(name)
    print("QC: clean" if not todo else f"QC: fix and re-render → {', '.join(todo)}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
