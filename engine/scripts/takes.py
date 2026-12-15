#!/usr/bin/env python3
"""Retake finder for a raw voice memo: split at every silence, transcribe EACH chunk on its own (large-v3), flag the
chunks that are restarted later (false starts, repeated lines), and suggest work/vo_keep.json.

Why chunk by chunk: a whole-range pass merges "Hari dai le… Hari dai le aba" into one phrase, so repeats go unseen
(FinShark 2026-12-002 needed 3 review rounds for this). Each chunk alone keeps every restart visible.

Usage: .venv/bin/python scripts/takes.py <memo> <out.json> [--model large-v3]
Writes <out.json>: {"chunks": [{"start", "end", "text", "drop", "why"}], "keep": [[in, out], …]}
"""
from __future__ import annotations

import argparse
import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

SR = 16000
SIL_DB, SIL_MIN = -40, 0.18   # split points (catch the short breath before a restart)
JOIN_GAP = 1.6                # kept chunks closer than this stay one range (natural pauses untouched)
LEAD, TAIL = 0.15, 0.25       # margins around a range: joins land at ≈ 0.4 s, a natural sentence gap


def norm(s: str) -> str:
    s = re.sub(r"[़ँ-ःा-्ॢॣ]", "", s.lower())  # drop Devanagari vowel signs/nukta: ASR spells takes differently
    return re.sub(r"[^\w\s]", "", s).strip()


def similar(a: str, b: str) -> float:
    return difflib.SequenceMatcher(None, a, b).ratio()


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("memo", type=Path)
    ap.add_argument("out", type=Path)
    ap.add_argument("--model", default="large-v3")
    a = ap.parse_args()

    det = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(a.memo), "-af", f"silencedetect=n={SIL_DB}dB:d={SIL_MIN}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    ss = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", det)]
    se = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", det)]
    pcm = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(a.memo), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                                       capture_output=True, check=True).stdout, np.float32)
    dur = len(pcm) / SR
    # speech spans = the gaps between merged silences (adjacent silences are reported separately)
    sil: list[list[float]] = []
    for a0, b0 in sorted(zip(ss, se + [dur] * (len(ss) - len(se)))):
        if sil and a0 <= sil[-1][1] + 0.01:
            sil[-1][1] = max(sil[-1][1], b0)
        else:
            sil.append([a0, b0])
    edges = [0.0] + [x for iv in sil for x in iv] + [dur]
    spans = [(edges[i], edges[i + 1]) for i in range(0, len(edges) - 1, 2) if edges[i + 1] - edges[i] > 0.15]

    # MLX on the Apple GPU (same models as align.py), else faster-whisper on the CPU (~5x slower)
    try:
        import mlx_whisper
        repo = f"mlx-community/whisper-{a.model}-mlx"
        def tr(seg):
            r = mlx_whisper.transcribe(seg, path_or_hf_repo=repo, language="hi", temperature=0.0, condition_on_previous_text=False)
            return r["text"]
        print(f"takes: mlx {a.model} (GPU)", file=sys.stderr)
    except ImportError:
        from faster_whisper import WhisperModel
        m = WhisperModel(a.model, device="cpu", compute_type="int8")
        def tr(seg):
            segs, _ = m.transcribe(seg, language="hi", beam_size=5, temperature=0, vad_filter=False, condition_on_previous_text=False)
            return " ".join(x.text.strip() for x in segs)
        print(f"takes: faster-whisper {a.model} (CPU)", file=sys.stderr)
    chunks = []
    for s, e in spans:
        seg = pcm[int(max(0, s - 0.08) * SR):int(min(dur, e + 0.08) * SR)]
        text = tr(seg).strip()
        if text and not re.fullmatch(r"[\W_]*", text):
            chunks.append({"start": round(s, 2), "end": round(e, 2), "text": text, "drop": False, "why": ""})

    # A chunk is a false start / earlier take when one of the next 3 chunks starts the same way
    # (its opening matches, or the whole short chunk is a near-copy of that chunk's start).
    for i, c in enumerate(chunks):
        a_n = norm(c["text"])
        aw = a_n.split()
        short = c["end"] - c["start"] < 1.5
        for j in range(i + 1, min(i + 6, len(chunks))):
            if chunks[j]["start"] - c["end"] > 12:
                break
            b_n = norm(chunks[j]["text"])
            if not a_n or not b_n:
                continue
            bw = b_n.split()
            head = b_n[:len(a_n) + 4]
            # (1) the chunk is a near copy of how a later chunk starts (a full earlier take of that line)
            near_copy = len(a_n) >= 6 and similar(a_n, head) >= 0.7
            # (2) a short fragment that opens with the same word as a nearby chunk = a false start ("X le… X le aba")
            frag = short and j <= i + 2 and similar(aw[0], bw[0]) >= 0.8
            # (3) same two opening words (ASR spells takes differently)
            same_open = len(aw) >= 2 and len(bw) >= 2 and similar(" ".join(aw[:2]), " ".join(bw[:2])) >= 0.75
            if near_copy or frag or same_open:  # the abandoned take runs from chunk i up to the restart
                for k in range(i, j):
                    chunks[k]["drop"], chunks[k]["why"] = True, f"earlier take, restarted at {chunks[j]['start']:.2f}"
                break
    # a sub-second fragment right before a dropped take belongs to that false start ("ye shit… you share bhaeko…")
    for i in range(len(chunks) - 2, -1, -1):
        c, n = chunks[i], chunks[i + 1]
        if not c["drop"] and n["drop"] and c["end"] - c["start"] < 0.8 and n["start"] - c["end"] < 2.0:
            c["drop"], c["why"] = True, f"fragment before the dropped take at {n['start']:.2f}"

    # trailing noise / mumble after the last real line (Whisper hallucinates on breath): drop chunks < 0.5 s with ≤ 1 word at the end
    for c in reversed(chunks):
        if c["end"] - c["start"] >= 0.5 or len(norm(c["text"]).split()) > 1:
            break
        c["drop"], c["why"] = True, "trailing noise"

    keep: list[list[float]] = []
    prev_end = 0.0
    for c in chunks:
        if c["drop"]:
            prev_end = c["end"]
            continue
        lo = max(prev_end + 0.02, c["start"] - LEAD)
        if keep and c["start"] - keep[-1][1] <= JOIN_GAP - TAIL and not any(d["drop"] and keep[-1][1] <= d["start"] <= c["start"] for d in chunks):
            keep[-1][1] = round(min(dur, c["end"] + TAIL), 2)
        else:
            keep.append([round(lo, 2), round(min(dur, c["end"] + TAIL), 2)])
        prev_end = c["end"]
    a.out.write_text(json.dumps({"chunks": chunks, "keep": keep}, ensure_ascii=False, indent=1) + "\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
