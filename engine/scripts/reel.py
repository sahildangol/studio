#!/usr/bin/env python3
"""Reel pipeline: python3 scripts/reel.py <command> --client <id> --job <job-id>

  new       scaffold ../clients/<client>/jobs/<job> (input/, work/remotion, output/, asset links; leaves job.json intact).
            Template: clients/<id>/template/remotion/ when the client has one, else engine templates/remotion/.
            --series NAME also copies clients/<id>/series/NAME/template/ into work/ (its files win)
  assemble  multi-clip input -> work/assembled.mov from work/assemble.json
            {"clips": [{"file": "input name", "in": s, "out": s}, ...]}; every later step treats it as the original.
            Audio-only files (voice notes, VO takes) are welcome: they become black plates the graphics cover.
  takes     raw voice memo → one line per silence-split chunk (each transcribed alone, large-v3), false starts and\n            earlier takes flagged DROP, suggested work/vo_keep.json (cached work/takes.json)
  vo        voice memo (input/voice.*): retakes (work/vo_keep.json {"keep": [[in, out], …]}), lead-in to 0.08 s, pauses
            > 0.8 s → 0.55 s ({"pauses": "keep"} in work/voice.json opts out), denoise (DeepFilterNet in .venv-df, else RNNoise)
            + EQ (matched to clients/<id>/brand/voice_profile.json when the client has one) → work/voice_clean.wav + plate.
            work/voice.json "head": {"file","in","out"[,"crop"]} prepends an on-camera hook from input/ (tight crop added
            automatically); "faces": [{"file","in","out","after"|"at"[,"crop"]}] splices mid-narration face clips at the
            end of "after" words (or "at" seconds) with the same clean-up and crop, writing work/faces.json; "tail":
            "signoff" appends the client's face sign-off (clients/<id>/assets/outro/outro.json) or {"file","in","out"} any
            input/ clip. Pair with work/audio.json "voice_chain": "clean".
  voice     no recording: AI voiceover (scripts/tts.py; work/tts_script.txt or input/script.md; ElevenLabs if
            ELEVENLABS_API_KEY in env or engine/.env, else local Kokoro) -> work/voiceover.wav + black work/assembled.mov;
            work/voice.json "tail": {"file": "input name", "in": s, "out": s} appends a real on-camera clip
  Inputs: input/talking_head.* (video), or only an audio file (input/voice.m4a etc.: prep builds the black plate),
          or several clips via assemble. Photos and b-roll in input/ are served as staticFile("input/<name>").
  tighten   shorten dead air between phrases -> work/source.mov + work/cuts.json (input/ untouched), then re-prep
  prep      probe + face grade (work/public/face.mp4) + align (words, captions, script check);
            optional work/grade.txt = full ffmpeg -vf chain replacing GRADE
  align     re-run alignment (after editing work/spoken.txt); --onsets: re-apply work/onsets.json
  words     print word onsets (index, start, text); optional [regex], --from/--to seconds
  mix       measured mix -> work/mix.wav (scripts/mix.py)
  stills    check frames: stills --client <id> --job <job> T1 T2 … (seconds, ≤ 8) → one contact sheet work/stills.jpg
  check     QC + auto-repair of the final (scripts/qc.py): SFX spacing, music level, re-mux; prints TODOs
  render    render + mux -> ../clients/<client>/jobs/<job>/output/final.mp4 (TikTok), final_ig.mp4 (Instagram),
            cover.jpg and work/sheet.jpg, then check
            --draft: half-scale, --frames A-B: partial (-> work/draft.mp4)
  clean     after user approval: drop regenerable working files (keeps input/, job.json, code, timings, output/final.mp4)
  status    what exists and the next step
Heavy steps run with engine/.venv automatically.
"""
from __future__ import annotations

import argparse
import json
import math
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

from _job import AUDIO_EXT, ENGINE_ROOT, audio_input, client_dir, job_dir, link_public, rel_display, resolve_brand_env, source

ROOT = ENGINE_ROOT
PY = str(ROOT / ".venv/bin/python") if (ROOT / ".venv/bin/python").exists() else sys.executable
TOK = json.loads((ROOT / "brand/DESIGN_TOKENS.json").read_text())
FPS = TOK["canvas"]["fps"]
GRADE = (  # face plate grade (A/B approved on video_009): tame the lime wall, warm skin, gentle contrast/sharpen/vignette
    "huesaturation=hue=-6:saturation=-0.32:intensity=0.06:colors=y+g,eq=contrast=1.07:brightness=0.012:saturation=1.05:gamma=1.04,"
    "colorbalance=rs=0.015:bs=-0.025:rm=0.025:bm=-0.015:rh=0.01,unsharp=5:5:0.6:5:5:0,vignette=angle=PI/6:mode=forward,"
    f"scale={TOK['canvas']['width']}:{TOK['canvas']['height']}:flags=lanczos,setsar=1"
)


def outro_cfg(cdir: Path) -> dict | None:
    """The client's shared face sign-off (clients/<id>/assets/outro/outro.json; file paths relative to the client folder)."""
    f = cdir / "assets/outro/outro.json"
    return json.loads(f.read_text()) if f.exists() else None


def voice_profile(cdir: Path) -> Path | None:
    """The client's lav-mic voice reference for voice_match.py (clients/<id>/brand/voice_profile.json)."""
    f = cdir / "brand/voice_profile.json"
    return f if f.exists() else None


def power_profile() -> dict:
    """Never run the Mac flat out: cap CPU threads / render workers and lower priority.
    Plugged in: 6 threads, 4 workers, nice 10 · battery: 4/3, nice 15 · thermal warning: 2/2, nice 18.
    GPU work (MLX Whisper, Chrome compositing) stays on the GPU, which is efficient at it."""
    batt = subprocess.run(["pmset", "-g", "batt"], capture_output=True, text=True).stdout if shutil.which("pmset") else ""
    therm = subprocess.run(["pmset", "-g", "therm"], capture_output=True, text=True).stdout if shutil.which("pmset") else ""
    if "warning level" in therm and "No thermal warning" not in therm:
        return {"name": "thermal", "threads": 2, "workers": 2, "nice": 18}
    if "Battery Power" in batt:
        return {"name": "battery", "threads": 4, "workers": 3, "nice": 15}
    return {"name": "plugged-in", "threads": 6, "workers": 4, "nice": 10}


PROFILE = power_profile()
GENTLE_ENV = {
    **os.environ,
    "REEL_THREADS": str(PROFILE["threads"]),
    "OMP_NUM_THREADS": str(PROFILE["threads"]),
    "VECLIB_MAXIMUM_THREADS": str(PROFILE["threads"]),
    "MKL_NUM_THREADS": str(PROFILE["threads"]),
}


def sh(cmd: list[str], extra_env: dict[str, str] | None = None, **kw) -> subprocess.CompletedProcess:
    """Run with the power profile: capped threads, lowered priority."""
    env = {**GENTLE_ENV, **(extra_env or {})}
    return subprocess.run(cmd, check=True, env=env, preexec_fn=lambda: os.nice(PROFILE["nice"]), **kw)


def cmd_new(p: Path, cdir: Path, cid: str, jid: str, series: str | None = None) -> int:
    # Never overwrite an existing job.json (owned externally). First copy wins: series → client template → engine template.
    (p / "input").mkdir(parents=True, exist_ok=True)
    (p / "output").mkdir(parents=True, exist_ok=True)
    (p / "work/remotion").mkdir(parents=True, exist_ok=True)
    srcs: list[tuple[Path, Path]] = []
    if series:
        sdir = cdir / "series" / series / "template"
        if not sdir.is_dir():
            have = sorted(d.parent.name for d in (cdir / "series").glob("*/template")) if (cdir / "series").exists() else []
            raise SystemExit(f"no {rel_display(sdir)} (series with a template: {', '.join(have) or 'none'})")
        srcs.append((sdir, p / "work"))
        (p / "work/series.txt").write_text(series + "\n")
    # client defaults for work/ (voice.json, audio.json …): the approved look's settings, so the first cut starts there
    srcs += [(cdir / "template/work", p / "work"), (cdir / "template/remotion", p / "work/remotion"), (ROOT / "templates/remotion", p / "work/remotion")]
    for src, dst_root in srcs:
        for f in src.rglob("*") if src.is_dir() else []:
            dst = dst_root / f.relative_to(src)
            if f.is_file() and f.name != "README.md" and not dst.exists():
                dst.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy(f, dst)
    link_public(p, cdir)
    print(f"created {rel_display(p)}{f' ({series} series)' if series else ''} — add input/script.md and a recording "
          f"(voice memo: input/voice.m4a → reel.py vo; video: input/talking_head.mp4 → reel.py prep), then continue with --client {cid} --job {jid}")
    return 0


def black_plate(audio: Path, out: Path, tail: dict | None = None, tail_dir: Path | None = None) -> float:
    """Audio → black 1080x1920 @ FPS plate with 48 kHz PCM, so prep/align/mix/render treat it like a recording.
    `tail` {"file","in","out"} appends a real on-camera clip (file in tail_dir) after the audio. Returns the audio length."""
    W, H = TOK["canvas"]["width"], TOK["canvas"]["height"]
    out.parent.mkdir(parents=True, exist_ok=True)
    dur = float(sh(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(audio)], capture_output=True, text=True).stdout)
    if not tail:
        sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", f"color=c=black:s={W}x{H}:r={FPS}", "-i", str(audio),
            "-shortest", "-c:v", "libx264", "-preset", "ultrafast", "-tune", "stillimage", "-pix_fmt", "yuv420p",
            "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", str(out)])
        return dur
    a, b = tail["in"], tail["out"]
    graph = (f"[0:v]setsar=1,format=yuv420p[v0];[1:a]aformat=sample_rates=48000:channel_layouts=stereo[a0];"
             f"[2:v]trim=start={a}:end={b},setpts=PTS-STARTPTS,fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,format=yuv420p[v1];"
             f"[2:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=0.01,afade=t=out:st={b - a - 0.05:.3f}:d=0.05[a1];"
             "[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]")
    sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-t", f"{dur:.3f}", "-i", f"color=c=black:s={W}x{H}:r={FPS}",
        "-i", str(audio), "-i", str((tail_dir or Path(".")) / tail["file"]), "-filter_complex", graph, "-map", "[v]", "-map", "[a]",
        "-c:v", "libx264", "-preset", "fast", "-crf", "14", "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le", str(out)])
    print(f"tail clip {tail['file']} {a}–{b} s appended at {dur:.2f} s")
    return dur


def drop_stale(p: Path) -> None:
    for stale in ("source.mov", "public/face.mp4", "public/face_track.json", "public/face_cut.webm", "words_source.json", "cuts.json", "faces_source.json"):
        (p / "work" / stale).unlink(missing_ok=True)


VO_LEAD = 0.08  # seconds of air kept before the first word (analytics 2026-12-12: voice at frame 1)
PAUSE_MAX, PAUSE_KEEP = 1.6, 0.9  # only dead air (> 1.6 s) shrinks, to 0.9 s; natural sentence pauses stay (Sahil, 15 Dec: "dont remove our natural pauses")
# Phone-memo voice: cut the boxy 250–500 Hz build-up and rumble, restore 2–5 kHz presence, tame 6–8 kHz hiss, de-ess,
# compress, limit. Denoise first: DeepFilterNet (scripts/enhance_voice.py, .venv-df) when installed, else RNNoise (arnndn).
VO_EQ = ("highpass=f=90,lowshelf=f=180:g=-6,equalizer=f=320:t=q:w=1.0:g=-5,equalizer=f=1200:t=q:w=1.0:g=2,"
         "equalizer=f=3000:t=q:w=1.1:g=6,equalizer=f=4800:t=q:w=1.4:g=2,equalizer=f=7200:t=q:w=1.2:g=-3,deesser=i=0.6,"
         "acompressor=threshold=-22dB:ratio=3:attack=6:release=120:makeup=5dB:knee=4,alimiter=limit=0.9:level=false,"
         "aformat=sample_rates=48000:channel_layouts=stereo")
VO_CHAIN = "arnndn=m={model}:mix=0.85," + VO_EQ
DF_PY = ROOT / ".venv-df/bin/python"
VO_DYN = ("deesser=i=0.5,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=150:makeup=4dB:knee=6,"
          "alimiter=limit=0.9:level=false,aformat=sample_rates=48000:channel_layouts=stereo")
# voice.json "natural": true — light touch for a lav recorded on camera (Sahil 20 Dec on 006/008: the matched/EQ'd voice
# "sounds unnatural"): gentle denoise cap, rumble cut, soft 2:1 levelling, no EQ match, no de-esser, no tone passes.
NATURAL = ("highpass=f=75,acompressor=threshold=-20dB:ratio=2:attack=12:release=220:makeup=2dB:knee=6,"
           "alimiter=limit=0.9:level=false,aformat=sample_rates=48000:channel_layouts=stereo")
TAIL_CHAIN = "highpass=f=80,acompressor=threshold=-22dB:ratio=3:attack=6:release=120:makeup=5dB:knee=4,alimiter=limit=0.9:level=false"


def cap_pauses(wav: Path) -> int:
    """Trim the lead-in to VO_LEAD and shrink every pause > PAUSE_MAX s to PAUSE_KEEP s (half kept on each side,
    so breaths next to words stay). In place; returns how many cuts were made."""
    det = sh(["ffmpeg", "-hide_banner", "-nostats", "-i", str(wav), "-af", f"silencedetect=noise=-38dB:d={PAUSE_MAX}", "-f", "null", "-"],
             capture_output=True, text=True).stderr
    pairs = list(zip([float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", det)],
                     [float(x) for x in re.findall(r"silence_end: ([\d.]+)", det)]))
    half = PAUSE_KEEP / 2
    cuts = [(a + half, b - half) for a, b in pairs if a > 0.05 and b - a > PAUSE_MAX]
    lead = sh(["ffmpeg", "-hide_banner", "-nostats", "-t", "3", "-i", str(wav), "-af", "silencedetect=noise=-38dB:d=0.1", "-f", "null", "-"],
              capture_output=True, text=True).stderr
    m = re.search(r"silence_start: (-?[\d.]+)[\s\S]*?silence_end: ([\d.]+)", lead)
    if m and float(m.group(1)) <= 0.05 and float(m.group(2)) > VO_LEAD + 0.02:
        cuts.insert(0, (0.0, float(m.group(2)) - VO_LEAD))
    if not cuts:
        return 0
    expr = "+".join(f"between(t,{a:.3f},{b:.3f})" for a, b in cuts)
    tmp = wav.with_suffix(".pauses.wav")
    sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(wav), "-af", f"aselect='not({expr})',asetpts=N/SR/TB",
        "-c:a", "pcm_s16le", str(tmp)])
    tmp.replace(wav)
    return len(cuts)


def _auto_crop(src: Path, at: float, label: str, strict: bool = True) -> str | None:
    if not src.exists():
        raise SystemExit(f"missing {rel_display(src)}")
    res = subprocess.run([PY, "-I", str(ROOT / "scripts/face_track.py"), str(src), "--crop-at", str(at)],
                         capture_output=True, text=True, env=GENTLE_ENV, preexec_fn=lambda: os.nice(PROFILE["nice"]))
    if res.returncode == 0 and res.stdout.strip():
        crop_val = res.stdout.strip()
        print(f"{label} crop (auto, tight face): {crop_val}")
        return crop_val
    if strict:
        raise SystemExit(res.stderr.strip() or f"auto-crop failed for {label}")
    print(f"WARNING {label}: auto-crop skipped ({res.stderr.strip() or 'no face found'})", file=sys.stderr)
    return None


def _vo_silences(vo: Path) -> list[tuple[float, float]]:
    det = sh(["ffmpeg", "-hide_banner", "-nostats", "-i", str(vo), "-af", "silencedetect=noise=-38dB:d=0.12", "-f", "null", "-"],
             capture_output=True, text=True).stderr
    return list(zip([float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", det)],
                    [float(x) for x in re.findall(r"silence_end: ([\d.]+)", det)]))


def _transcribe_words(vo: Path) -> list[dict]:
    code = (
        "import json, sys\n"
        "p = sys.argv[1]\n"
        "try:\n"
        "  import mlx_whisper\n"
        "  r = mlx_whisper.transcribe(p, path_or_hf_repo='mlx-community/whisper-large-v3-mlx', language='en', word_timestamps=True, condition_on_previous_text=False)\n"
        "  ws = [{'text': w['word'].strip(), 'start': float(w['start']), 'end': float(w['end'])} for s in r['segments'] for w in s.get('words', [])]\n"
        "except Exception:\n"
        "  try:\n"
        "    from faster_whisper import WhisperModel\n"
        "    segs, _ = WhisperModel('large-v3', device='auto', compute_type='int8').transcribe(p, language='en', word_timestamps=True, vad_filter=False, condition_on_previous_text=False)\n"
        "    ws = [{'text': w.word.strip(), 'start': float(w.start), 'end': float(w.end)} for s in segs for w in s.words]\n"
        "  except Exception:\n"
        "    ws = []\n"
        "print(json.dumps(ws))\n"
    )
    res = subprocess.run([PY, "-c", code, str(vo)], capture_output=True, text=True, env=GENTLE_ENV)
    return json.loads(res.stdout) if res.returncode == 0 and res.stdout.strip().startswith("[") else []


def _narration_words(p: Path) -> list[dict] | None:
    wf = p / "work/words.json"
    if not wf.exists():
        return None
    raw = json.loads(wf.read_text())
    words = raw.get("words", raw) if isinstance(raw, dict) else raw
    mf = p / "work/manifest.json"
    black = (json.loads(mf.read_text()).get("black") or []) if mf.exists() else []
    if not black:
        return [{"text": w["text"], "start": float(w["start"]), "end": float(w["end"])} for w in words]
    cum = [0.0]
    for a, b in black:
        cum.append(cum[-1] + (b - a))
    out: list[dict] = []
    for w in words:
        mid = (w["start"] + w["end"]) / 2
        k = next((i for i, (a, b) in enumerate(black) if a <= mid <= b), None)
        if k is None:
            k = next((i for i, (a, b) in enumerate(black) if a - 0.12 <= mid <= b + 0.12), None)
        if k is None:
            continue
        span_len = black[k][1] - black[k][0]
        out.append({
            "text": w["text"],
            "start": cum[k] + max(0.0, float(w["start"]) - black[k][0]),
            "end": cum[k] + min(span_len, max(0.0, float(w["end"]) - black[k][0])),
        })
    return out


def _find_after(words: list[dict], after: str, cursor: int) -> tuple[int, float, float | None] | None:
    norm1 = lambda s: re.sub(r"^[^\w]+|[^\w]+$", "", s.lower())  # noqa: E731
    norm2 = lambda s: re.sub(r"[^\w]", "", s.lower())  # noqa: E731
    for norm in (norm1, norm2):
        q = [t for t in (norm(x) for x in after.split()) if t]
        if not q or len(words) < len(q):
            continue
        toks = [norm(w["text"]) for w in words]
        hits = [i for i in range(len(toks) - len(q) + 1) if toks[i:i + len(q)] == q]
        if hits:
            idx = next((i for i in hits if i >= cursor), hits[0])
            end_i = idx + len(q) - 1
            nxt = float(words[end_i + 1]["start"]) if end_i + 1 < len(words) else None
            return end_i, float(words[end_i]["end"]), nxt
    return None


def _silence_split(sil: list[tuple[float, float]], n_end: float, n_next: float | None, dur: float) -> float:
    hi = min(n_end + 0.45, n_next if n_next is not None else dur)
    for s0, s1 in sil:
        if n_end - 0.08 <= s0 <= hi:
            t = max(n_end, min(s0 + 0.08, (s0 + s1) / 2))
            return min(t, n_next) if n_next is not None else min(t, dur)
    return min(dur, max(0.0, n_end))


def _resolve_faces(p: Path, cfg: dict, faces: list[dict], vo: Path, dur: float) -> tuple[list[dict], bool]:
    dirty = False
    narr_words = _narration_words(p)
    sil: list[tuple[float, float]] | None = None
    whisper_words: list[dict] | None = None
    cursor = 0
    resolved: list[dict] = []
    for orig_idx, fc in enumerate(faces):
        src = p / "input" / fc["file"]
        if not src.exists():
            raise SystemExit(f"missing {rel_display(src)}")
        if float(fc["out"]) <= float(fc["in"]):
            raise SystemExit(f'voice.json faces[{orig_idx}] out ({fc["out"]}) must be > in ({fc["in"]})')
        if not fc.get("crop"):
            crop_val = _auto_crop(src, float(fc["in"]), f"face[{orig_idx}]", strict=False)
            if crop_val:
                fc["crop"] = crop_val
                dirty = True
        after = str(fc["after"]).strip() if fc.get("after") is not None else ""
        has_at = "at" in fc and fc["at"] is not None
        split_t: float | None = None
        if after and narr_words is not None:
            hit = _find_after(narr_words, after, cursor)
            if hit:
                end_i, n_end, n_next = hit
                cursor = end_i + 1
                if sil is None:
                    sil = _vo_silences(vo)
                split_t = _silence_split(sil, n_end, n_next, dur)
            elif has_at:
                print(f'WARNING face[{orig_idx}] "after": {after!r} not in work/words.json; using "at": {fc["at"]}', file=sys.stderr)
                split_t = float(fc["at"])
            else:
                raise SystemExit(f'voice.json faces[{orig_idx}] "after": {after!r} not found in work/words.json')
        elif after and not has_at:
            if whisper_words is None:
                whisper_words = _transcribe_words(vo)
            hit = _find_after(whisper_words, after, cursor)
            if not hit:
                raise SystemExit(f'voice.json faces[{orig_idx}] "after": {after!r} not found (run prep/align first or set "at" seconds)')
            end_i, n_end, n_next = hit
            cursor = end_i + 1
            if sil is None:
                sil = _vo_silences(vo)
            split_t = _silence_split(sil, n_end, n_next, dur)
        elif has_at:
            split_t = float(fc["at"])
        else:
            raise SystemExit(f'voice.json faces[{orig_idx}] needs "after" or "at"')
        if split_t < -0.05 or split_t > dur + 0.2:
            raise SystemExit(f'voice.json faces[{orig_idx}] split time {split_t:.2f} s is outside narration 0–{dur:.2f} s')
        resolved.append({"orig_idx": orig_idx, "cfg": fc, "at": min(dur, max(0.0, split_t))})
    resolved.sort(key=lambda x: (x["at"], x["orig_idx"]))
    return resolved, dirty


def voice_plate(p: Path, cdir: Path, vo: Path, chain: str | None = None) -> None:
    """Narration wav → black 1080x1920 plate work/assembled.mov. work/voice.json "head": {"file","in","out"} prepends the
    on-camera hook (input/ file); "faces": [{"file","in","out","after"|"at"[,"crop"]}] splices mid-narration face clips
    and writes work/faces.json with their assembled-timeline spans; "tail": {"file","in","out"} (input/ file) or "signoff"
    (the client's face sign-off) appends a real clip; chain = audio filter for those clips so they match the voice."""
    W, H = TOK["canvas"]["width"], TOK["canvas"]["height"]
    out = p / "work/assembled.mov"
    vjson = p / "work/voice.json"
    cfg = json.loads(vjson.read_text()) if vjson.exists() else {}
    faces = cfg.get("faces") or []
    tail, tail_file = cfg.get("tail"), None
    if tail in ("signoff", "outro"):
        oc = outro_cfg(cdir)
        if not oc:
            raise SystemExit(f'voice.json "tail": "signoff" but {rel_display(cdir)} has no assets/outro/outro.json')
        tail = {k: oc["signoff"][k] for k in ("file", "in", "out")}
        tail_file = cdir / tail["file"]
    elif tail:
        tail_file = p / "input" / tail["file"]
    head = cfg.get("head")
    dirty = False
    if head and not head.get("crop"):  # tight face framing by default (written back so it can be tuned)
        crop_val = _auto_crop(p / "input" / head["file"], float(head["in"]), "head", strict=not faces)
        if crop_val:
            head["crop"] = crop_val
            dirty = True
    dur = float(sh(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(vo)], capture_output=True, text=True).stdout)
    faces_path = p / "work/faces.json"
    if not faces:
        if dirty:
            vjson.write_text(json.dumps(cfg) + "\n")
        faces_path.unlink(missing_ok=True)
        if not tail and not head:
            black_plate(vo, out)
            return

    def clip(i: int, c: dict, tag: str, ai: int | None = None, n_frames: int | None = None) -> str:  # one on-camera range → framed 1080x1920 video + matched audio
        a, b = float(c["in"]), float(c["out"])
        crop = f"crop={c['crop']}," if c.get("crop") else ""
        # ai = a pre-cut, already denoised wav of this range (head_df.wav / face_*_df.wav), else the clip's own audio track
        src_a = f"[{ai}:a]asetpts=PTS-STARTPTS," if ai is not None else f"[{i}:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS,"
        if n_frames is None:
            return (f"[{i}:v]trim=start={a}:end={b},setpts=PTS-STARTPTS,fps={FPS},{crop}scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,format=yuv420p[v{tag}];"
                    f"{src_a}{chain + ',' if chain else ''}aformat=sample_rates=48000:channel_layouts=stereo,"
                    f"afade=t=in:d=0.01,afade=t=out:st={max(0.0, b - a - 0.05):.3f}:d=0.05[a{tag}];")
        seg_dur = n_frames / FPS
        n_samples = round(n_frames * 48000 / FPS)
        fi, fo = min(0.01, seg_dur / 4), min(0.05, seg_dur / 4)
        return (f"[{i}:v]trim=start={a}:end={b},setpts=PTS-STARTPTS,fps={FPS},{crop}scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
                f"tpad=stop_mode=clone:stop_duration=0.2,trim=end_frame={n_frames},setsar=1,format=yuv420p[v{tag}];"
                f"{src_a}{chain + ',' if chain else ''}aformat=sample_rates=48000:channel_layouts=stereo,"
                f"apad,atrim=end_sample={n_samples},afade=t=in:d={fi:.4f},afade=t=out:st={max(0.0, seg_dur - fo):.4f}:d={fo:.4f}[a{tag}];")

    if not faces:
        inputs = ["-f", "lavfi", "-t", f"{dur:.3f}", "-i", f"color=c=black:s={W}x{H}:r={FPS}", "-i", str(vo)]
        graph = "[0:v]setsar=1,format=yuv420p[vn];[1:a]aformat=sample_rates=48000:channel_layouts=stereo[an];"
        order = ["n"]
        head_df = p / "work/head_df.wav"
        if head:
            inputs += ["-i", str(p / "input" / head["file"])]
            order.insert(0, "h")
        if tail:
            inputs += ["-i", str(tail_file)]
            graph += clip(len(order) + 1, tail, "t")
            order.append("t")
        if head:  # the hook gets the memo's DeepFilterNet clean-up when cmd_vo made head_df.wav
            ai = None
            if head_df.exists():
                inputs += ["-i", str(head_df)]
                ai = inputs.count("-i") - 1
            graph += clip(2, head, "h", ai)
        graph += "".join(f"[v{k}][a{k}]" for k in order) + f"concat=n={len(order)}:v=1:a=1[v][a]"
        sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *inputs, "-filter_complex", graph, "-map", "[v]", "-map", "[a]",
            "-c:v", "libx264", "-preset", "fast", "-crf", "14", "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le", str(out)])
        if not (p / "work/grade.txt").exists():  # on-camera clips are framed here; they still get the approved grade
            # (Sahil 20 Dec on 2026-12-006: the scale-only pass shipped ungraded footage)
            (p / "work/grade.txt").write_text(GRADE + "\n")
        if head:
            print(f"head clip {head['file']} {head['in']}–{head['out']} s prepended ({head['out'] - head['in']:.2f} s)")
        if tail:
            print(f"tail clip {tail['file']} {tail['in']}–{tail['out']} s appended after the narration")
        return

    resolved, faces_dirty = _resolve_faces(p, cfg, faces, vo, dur)
    if dirty or faces_dirty:
        vjson.write_text(json.dumps(cfg) + "\n")

    inputs = ["-i", str(vo)]
    parts: list[str] = []
    order = []
    cur_frames = 0

    def add_oncam(c: dict, src_path: Path, df_path: Path | None, tag: str) -> int:
        nf = max(1, round((float(c["out"]) - float(c["in"])) * FPS))
        vi = inputs.count("-i")
        inputs.extend(["-i", str(src_path)])
        ai = None
        if df_path and df_path.exists():
            ai = inputs.count("-i")
            inputs.extend(["-i", str(df_path)])
        parts.append(clip(vi, c, tag, ai, n_frames=nf))
        order.append(tag)
        return nf

    if head:
        cur_frames += add_oncam(head, p / "input" / head["file"], p / "work/head_df.wav", "h")

    narr_slices: list[tuple[str, float, float, int]] = []
    faces_out: list[dict] = []
    prev_s = 0.0
    for k, item in enumerate(resolved):
        nf_narr = round((item["at"] - prev_s) * FPS)
        if nf_narr > 0:
            s_end = min(dur, prev_s + nf_narr / FPS)
            tag_n = f"n{len(narr_slices)}"
            narr_slices.append((tag_n, prev_s, s_end, nf_narr))
            order.append(tag_n)
            cur_frames += nf_narr
            prev_s = s_end
        fc = item["cfg"]
        nf_face = add_oncam(fc, p / "input" / fc["file"], p / f"work/face_{item['orig_idx']}_df.wav", f"f{k}")
        f_start = cur_frames / FPS
        cur_frames += nf_face
        f_end = cur_frames / FPS
        entry = {
            "file": fc["file"],
            "in": float(fc["in"]),
            "out": float(fc["out"]),
            "at": round(item["at"], 3),
            "start": round(f_start, 3),
            "end": round(f_end, 3),
        }
        if "after" in fc:
            entry["after"] = fc["after"]
        if fc.get("crop"):
            entry["crop"] = fc["crop"]
        faces_out.append(entry)

    rem = dur - prev_s
    if rem > 0.01:
        nf_last = max(1, math.ceil(rem * FPS - 1e-4))
        tag_n = f"n{len(narr_slices)}"
        narr_slices.append((tag_n, prev_s, dur, nf_last))
        order.append(tag_n)

    if tail:
        add_oncam(tail, tail_file, None, "t")

    narr_parts: list[str] = []
    if len(narr_slices) > 1:
        narr_parts.append(f"[0:a]asplit={len(narr_slices)}" + "".join(f"[rna{i}]" for i in range(len(narr_slices))) + ";")
    for i, (tag_n, s0, s1, nf) in enumerate(narr_slices):
        seg_dur = nf / FPS
        n_samples = round(nf * 48000 / FPS)
        fd = min(0.008, seg_dur / 4)
        fades = (f",afade=t=in:d={fd:.4f}" if s0 > 0 else "") + (f",afade=t=out:st={max(0.0, seg_dur - fd):.4f}:d={fd:.4f}" if s1 < dur - 1e-4 else "")
        src_na = f"[rna{i}]" if len(narr_slices) > 1 else "[0:a]"
        narr_parts.append(
            f"color=c=black:s={W}x{H}:r={FPS}:d={seg_dur + 0.1:.6f},trim=end_frame={nf},setsar=1,format=yuv420p[v{tag_n}];"
            f"{src_na}atrim=start={s0:.6f}:end={s1:.6f},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,"
            f"apad,atrim=end_sample={n_samples}{fades}[a{tag_n}];"
        )

    graph = "".join(narr_parts + parts) + "".join(f"[v{k}][a{k}]" for k in order) + f"concat=n={len(order)}:v=1:a=1[v][a]"
    sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *inputs, "-filter_complex", graph, "-map", "[v]", "-map", "[a]",
        "-c:v", "libx264", "-preset", "fast", "-crf", "14", "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le", str(out)])
    if not (p / "work/grade.txt").exists():  # on-camera clips are framed here; they still get the approved grade
        # (Sahil 20 Dec on 2026-12-006: the scale-only pass shipped ungraded footage)
        (p / "work/grade.txt").write_text(GRADE + "\n")
    faces_path.write_text(json.dumps(faces_out, indent=2, ensure_ascii=False) + "\n")
    if head:
        print(f"head clip {head['file']} {head['in']}–{head['out']} s prepended ({head['out'] - head['in']:.2f} s)")
    for entry in faces_out:
        print(f"face clip {entry['file']} {entry['in']}–{entry['out']} s spliced at {entry['start']:.2f}–{entry['end']:.2f} s (narration {entry['at']:.2f} s)")
    if tail:
        print(f"tail clip {tail['file']} {tail['in']}–{tail['out']} s appended after the narration")


def tone_fix(wav: Path, profile: Path, tol: float = 2.0, k: float = 1.0) -> str:
    """Peaking EQs for 1/3-octave bands still > tol dB off the voice profile + CLARITY target (same measure as qc.voice)."""
    code = ("import sys,json,numpy as np; sys.path.insert(0, sys.argv[3]); import voice_match as vm;"
            "t=np.array(json.load(open(sys.argv[2]))['db'])+np.array([vm.CLARITY.get(round(c),0.0) for c in vm.CENTRES]);"
            "d=t-np.array(vm.bands(vm.load(sys.argv[1]))); d-=np.median(d);"
            f"print(','.join(f'equalizer=f={{c:.0f}}:t=q:w=3:g={{max(-6,min(6,x*{k})):.1f}}' for c,x in zip(vm.CENTRES,d) if 155<=c<=8100 and abs(x)>{tol}))")
    return sh([PY, "-c", code, str(wav), str(profile), str(ROOT / "scripts")], capture_output=True, text=True).stdout.strip()


def _denoise_clip(src: Path, a: float, b: float, raw: Path, out: Path, cap: float | None = None) -> None:
    if not src.exists():
        raise SystemExit(f"missing {rel_display(src)}")
    sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", str(a), "-to", str(b), "-i", str(src),
        "-vn", "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", str(raw)])
    sh([str(DF_PY), str(ROOT / "scripts/enhance_voice.py"), str(raw), str(out)] + ([str(cap)] if cap is not None else []))


def _match_wav(src_audio: Path, out: Path, prof: Path) -> None:
    """Denoised voice → the client's lav tone: FIR match + de-ess/compression, then up to three tone_fix passes (the last
    damped). Used for the memo AND every on-camera clip, so the voice keeps one tone across face ↔ voice-over cuts
    (Sahil 20 Dec on 2026-12-006: the memo was matched but the face clips weren't, so the voice changed at every cut)."""
    fir = sh([PY, str(ROOT / "scripts/voice_match.py"), "eq", str(src_audio), str(prof)], capture_output=True, text=True).stdout.strip()
    chain = f"highpass=f=105,{fir},{VO_DYN}"
    tmp = out.with_suffix(".m.wav")
    sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src_audio), "-af", chain, "-c:a", "pcm_s16le", str(tmp)])
    for k in (1.0, 1.0, 0.5):  # de-ess/compression can pull a band > 2 dB off (QC ±3); a full 3rd pass overshoots
        fix = tone_fix(tmp, prof, k=k)
        if not fix:
            break
        chain = f"{chain},{fix}"
        sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src_audio), "-af", chain, "-c:a", "pcm_s16le", str(tmp)])
    tmp.replace(out)


def cmd_vo(p: Path, cdir: Path, cid: str, jid: str) -> int:
    """Voice memo → cleaned voice + plate. Lead-in trimmed to VO_LEAD, pauses > PAUSE_MAX shrink to PAUSE_KEEP, retakes
    dropped via work/vo_keep.json. Runs before prep, so word onsets from prep are final."""
    src = next((f for f in sorted((p / "input").glob("voice.*")) if f.suffix.lower() in AUDIO_EXT | {".mp4", ".mov"}), None)
    if not src:
        raise SystemExit(f"missing {rel_display(p)}/input/voice.m4a (or .mp3/.wav)")
    model = ROOT / "assets/audio/models/sh.rnnn"
    if not model.exists():
        raise SystemExit("missing engine/assets/audio/models/sh.rnnn (RNNoise 'somnolent-hogwash', github.com/GregorR/rnnoise-models)")
    det = sh(["ffmpeg", "-hide_banner", "-nostats", "-t", "8", "-i", str(src), "-af", "silencedetect=noise=-38dB:d=0.25", "-f", "null", "-"],
             capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", det)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", det)]
    lead = ends[0] if starts and ends and starts[0] <= 0.05 else 0.0
    trim = round(max(0.0, lead - VO_LEAD), 2)
    clean = p / "work/voice_clean.wav"
    keep_cfg = p / "work/vo_keep.json"  # retakes: {"keep": [[in, out], …]} on the raw memo's timeline
    keep = json.loads(keep_cfg.read_text())["keep"] if keep_cfg.exists() else [[trim, None]]
    n = len(keep)
    cut = p / "work/voice_cut.wav"
    graph = f"[0:a]asplit={n}" + "".join(f"[r{i}]" for i in range(n)) + ";" + "".join(
        f"[r{i}]atrim=start={a}" + (f":end={b}" if b else "") + ",asetpts=PTS-STARTPTS,afade=t=in:d=0.012"
        + (f",afade=t=out:st={b - a - 0.012:.3f}:d=0.012" if b else "") + f"[k{i}];"
        for i, (a, b) in enumerate(keep)) + "".join(f"[k{i}]" for i in range(n)) + f"concat=n={n}:v=0:a=1,aformat=sample_rates=48000:channel_layouts=mono[out]"
    sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-threads", str(PROFILE["threads"]), "-i", str(src), "-filter_complex", graph,
        "-map", "[out]", "-c:a", "pcm_s16le", str(cut)])
    prof = voice_profile(cdir)
    vcfg = json.loads((p / "work/voice.json").read_text()) if (p / "work/voice.json").exists() else {}
    natural = bool(vcfg.get("natural"))
    if natural:
        vcfg.setdefault("denoise_db", 18)
        prof = None  # no EQ match: the lav already is the client's voice
    if DF_PY.exists():  # neural denoise, then tonal chain
        den = p / "work/voice_df.wav"
        # voice.json "denoise_db": suppression cap (default 30); lower keeps a quiet room's voice natural
        sh([str(DF_PY), str(ROOT / "scripts/enhance_voice.py"), str(cut), str(den)] + ([str(vcfg["denoise_db"])] if "denoise_db" in vcfg else []))
        chain, src_audio = (NATURAL if natural else VO_EQ), den  # with a voice profile, _match_wav below replaces this chain
    else:
        chain, src_audio = VO_CHAIN.format(model=model), cut
        if prof:
            print(f"WARNING vo: {rel_display(DF_PY)} missing → RNNoise only, NO match to {rel_display(prof)} (QC voice will fail). "
                  "Set it up: see engine/README.md (.venv-df line).", file=sys.stderr)
    capped = 0 if vcfg.get("pauses") == "keep" else cap_pauses(src_audio)
    if prof and DF_PY.exists():
        _match_wav(src_audio, clean, prof)
    else:
        sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src_audio), "-af", chain, "-c:a", "pcm_s16le", str(clean)])
    hcfg = vcfg.get("head")
    head_df = p / "work/head_df.wav"
    head_df.unlink(missing_ok=True)
    for stale in (p / "work").glob("face_[0-9]*_raw.wav"):
        stale.unlink(missing_ok=True)
    for stale in (p / "work").glob("face_[0-9]*_df.wav"):
        stale.unlink(missing_ok=True)
    if hcfg and DF_PY.exists():  # same neural denoise for the on-camera hook as for the memo
        _denoise_clip(p / "input" / hcfg["file"], hcfg["in"], hcfg["out"], p / "work/head_raw.wav", head_df, vcfg.get("denoise_db"))
    for i, fcfg in enumerate(vcfg.get("faces") or []):
        if DF_PY.exists():
            _denoise_clip(p / "input" / fcfg["file"], fcfg["in"], fcfg["out"], p / f"work/face_{i}_raw.wav", p / f"work/face_{i}_df.wav", vcfg.get("denoise_db"))
    tail_chain = NATURAL if natural else TAIL_CHAIN
    if natural and DF_PY.exists():  # one voice across cuts: even every clip toward the clips' own mean, gently
        clips = [x for x in [src_audio, head_df, *sorted((p / "work").glob("face_[0-9]*_df.wav"))] if x.exists()]
        if len(clips) > 1:
            ej = p / "work/voice_even.json"
            sh([PY, str(ROOT / "scripts/voice_match.py"), "even", str(ej), *map(str, clips), f"--k={float(vcfg.get('even', 0.45))}"])  # voice.json "even": strength
            filt = json.loads(ej.read_text())
            for c in clips:
                dst = clean if c == src_audio else c
                tmp = dst.with_suffix(".e.wav")
                sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(c), "-af", filt[str(c)] + ("," + NATURAL if c == src_audio else ""),
                    "-c:a", "pcm_s16le", str(tmp)])
                tmp.replace(dst)
            outs = [clean if c == src_audio else c for c in clips]  # 2nd pass on the results: correct the residual
            sh([PY, str(ROOT / "scripts/voice_match.py"), "even", str(ej), *map(str, outs), f"--k={float(vcfg.get('even', 0.45))}"])
            filt = json.loads(ej.read_text())
            for c in outs:
                tmp = c.with_suffix(".e.wav")
                sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(c), "-af", filt[str(c)], "-c:a", "pcm_s16le", str(tmp)])
                tmp.replace(c)
    if prof:  # face clips get the same clarity offsets as the memo target
        clar = sh([PY, str(ROOT / "scripts/voice_match.py"), "clarity", "-", "-"], capture_output=True, text=True).stdout.strip()
        tail_chain = f"{clar},{TAIL_CHAIN}"
    if prof and DF_PY.exists() and not vcfg.get("tail"):  # every on-camera clip gets the memo's exact tone match
        for df in [head_df, *sorted((p / "work").glob("face_[0-9]*_df.wav"))]:
            if df.exists():
                _match_wav(df, df, prof)
        tail_chain = "anull"
    voice_plate(p, cdir, clean, chain=tail_chain)
    (p / "work/vo.json").write_text(json.dumps({"source": src.name, "trim": keep[0][0], "lead": VO_LEAD, "keep": keep}) + "\n")
    drop_stale(p)
    print(f"vo: trimmed {keep[0][0]:.2f} s of lead-in, {capped} lead/pause cuts, voice → {rel_display(clean)}; "
          f"next: python3 scripts/reel.py prep --client {cid} --job {jid}")
    return 0


def cmd_takes(p: Path) -> int:
    """Raw memo → one line per spoken chunk (split at silences, each transcribed alone with large-v3; cached in
    work/takes.json), false starts and earlier takes flagged DROP, and a suggested work/vo_keep.json (written when none
    exists). Review the DROP lines against the script, then run vo."""
    src = next((f for f in sorted((p / "input").glob("voice.*")) if f.suffix.lower() in AUDIO_EXT | {".mp4", ".mov"}), None)
    if not src:
        raise SystemExit(f"missing {rel_display(p)}/input/voice.m4a (or .mp3/.wav)")
    cache = p / "work/takes.json"
    fresh = cache.exists() and cache.stat().st_mtime >= src.stat().st_mtime and "chunks" in cache.read_text()[:40]
    if not fresh:
        sh([PY, str(ROOT / "scripts/takes.py"), str(src), str(cache)])
    d = json.loads(cache.read_text())
    for c in d["chunks"]:
        print(f"{c['start']:7.2f}–{c['end']:7.2f}  {'DROP' if c['drop'] else '    '}  {c['text']}" + (f"   ← {c['why']}" if c["why"] else ""))
    keep_f = p / "work/vo_keep.json"
    (p / "work/vo_keep.suggested.json").write_text(json.dumps({"keep": d["keep"]}) + "\n")
    if not keep_f.exists():
        keep_f.write_text(json.dumps({"keep": d["keep"]}) + "\n")
        print(f"wrote work/vo_keep.json (suggested): {d['keep']}")
    else:
        print(f"suggested keep (work/vo_keep.suggested.json): {d['keep']}  — work/vo_keep.json already exists, left as is")
    print("next: check every DROP against the script (a DROP must be a repeat; a kept line must be said once), then reel.py vo")
    return 0


def cmd_voice(p: Path, cid: str, jid: str) -> int:
    """AI voiceover → black plate (work/assembled.mov) so prep/align/mix run unchanged."""
    tts_py = ROOT / ".venv-tts/bin/python"
    if not tts_py.exists():
        raise SystemExit("missing engine/.venv-tts: uv venv --python 3.12 .venv-tts && VIRTUAL_ENV=.venv-tts uv pip install mlx-audio 'misaki[en]' soundfile")
    sh([str(tts_py), str(ROOT / "scripts/tts.py"), "--client", cid, "--job", jid], extra_env={"VIRTUAL_ENV": str(ROOT / ".venv-tts")})
    voice_plate(p, client_dir(cid), p / "work/voiceover.wav")
    drop_stale(p)
    print(f"voice plate → work/assembled.mov; next: python3 scripts/reel.py prep --client {cid} --job {jid}")
    return 0


def cmd_assemble(p: Path, cid: str, jid: str) -> int:
    """Concatenate clip ranges into one 1080x1920 @ FPS plate with 48 kHz PCM audio. Audio-only files become black plates first."""
    cfg = json.loads((p / "work/assemble.json").read_text())
    W, H = TOK["canvas"]["width"], TOK["canvas"]["height"]
    files = sorted({c["file"] for c in cfg["clips"]})
    args, parts, labels = [], [], []
    for f in files:
        src = p / "input" / f
        if src.suffix.lower() in AUDIO_EXT:
            src = p / "work/plates" / (Path(f).stem + ".mov")
            black_plate(p / "input" / f, src)
        args += ["-i", str(src)]
    for i, c in enumerate(cfg["clips"]):
        k, a, b = files.index(c["file"]), c["in"], c["out"]
        parts.append(
            f"[{k}:v]trim=start={a}:end={b},setpts=PTS-STARTPTS,fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,"
            f"crop={W}:{H},setsar=1,format=yuv420p[v{i}];"
            f"[{k}:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,"
            f"afade=t=in:d=0.008,afade=t=out:st={max(0, b - a - 0.008):.3f}:d=0.008[a{i}];"
        )
        labels.append(f"[v{i}][a{i}]")
    graph = p / "work/assemble_graph.txt"
    graph.write_text("".join(parts) + "".join(labels) + f"concat=n={len(labels)}:v=1:a=1[v][a]")
    hw = "h264_videotoolbox" in subprocess.run(["ffmpeg", "-hide_banner", "-encoders"], capture_output=True, text=True).stdout
    enc = ["-c:v", "h264_videotoolbox", "-b:v", "30M"] if hw else ["-c:v", "libx264", "-preset", "medium", "-crf", "14"]
    out = p / "work/assembled.mov"
    sh([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-threads", str(PROFILE["threads"]),
        *args, "-/filter_complex", str(graph), "-map", "[v]", "-map", "[a]", *enc, "-c:a", "pcm_s16le", str(out),
    ])
    graph.unlink()
    shutil.rmtree(p / "work/plates", ignore_errors=True)
    drop_stale(p)
    dur = sum(c["out"] - c["in"] for c in cfg["clips"])
    print(f"assembled {len(labels)} ranges from {len(files)} files → {rel_display(out)} ({dur:.2f} s); next: python3 scripts/reel.py prep --client {cid} --job {jid}")
    return 0


def cmd_prep(p: Path, cdir: Path, cid: str, jid: str) -> int:
    src = source(p)
    if not src and (audio := audio_input(p)):  # audio-only recording: graphics cover a black plate
        black_plate(audio, p / "work/assembled.mov")
        print(f"audio-only input {audio.name} → black plate work/assembled.mov")
        src = source(p)
    if not src or not (p / "input/script.md").exists():
        raise SystemExit("missing input/script.md, or a recording: input/talking_head.* (video), input/voice.* (audio only), "
                         "several clips + work/assemble.json (reel.py assemble), or none (reel.py voice)")
    link_public(p, cdir)
    info = json.loads(
        sh(
            ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate:format=duration", "-of", "json", str(src)],
            capture_output=True,
            text=True,
        ).stdout
    )
    num, den = info["streams"][0]["r_frame_rate"].split("/")
    bd = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(src), "-vf", "blackdetect=d=0.2:pix_th=0.06", "-an", "-f", "null", "-"],
        capture_output=True,
        text=True,
    ).stderr
    black = [[float(a), float(b)] for a, b in re.findall(r"black_start:([0-9.]+) black_end:([0-9.]+)", bd)]
    manifest = {
        "duration": round(float(info["format"]["duration"]), 3),
        "fps": round(int(num) / int(den), 3),
        "width": info["streams"][0]["width"],
        "height": info["streams"][0]["height"],
        "black": black,
    }
    (p / "work/manifest.json").write_text(json.dumps(manifest, indent=1))
    print(f"manifest: {manifest['duration']} s, {manifest['width']}x{manifest['height']}, black {black}")
    face = p / "work/public/face.mp4"
    if not face.exists():
        hw = "h264_videotoolbox" in subprocess.run(["ffmpeg", "-hide_banner", "-encoders"], capture_output=True, text=True).stdout
        enc = ["-c:v", "h264_videotoolbox", "-b:v", "24M"] if hw else ["-c:v", "libx264", "-preset", "medium", "-crf", "15"]
        thr = str(PROFILE["threads"])
        vf = (p / "work/grade.txt").read_text().strip() if (p / "work/grade.txt").exists() else GRADE
        sh([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-threads", thr, "-filter_threads", thr,
            "-i", str(src), "-an", "-vf", vf, *enc, "-threads", thr, "-pix_fmt", "yuv420p", "-g", "15", str(face),
        ])
        print(f"face plate: {rel_display(face)}")
    track = p / "work/public/face_track.json"
    all_black = len(black) == 1 and black[0][0] < 0.1 and black[0][1] >= manifest["duration"] - 0.2
    if not track.exists() and not all_black:  # on-camera footage: face centre per frame for FacePlate track/punches
        sh([PY, "-I", str(ROOT / "scripts/face_track.py"), str(face), "--out", str(track)])
    vcfg = json.loads((p / "work/voice.json").read_text()) if (p / "work/voice.json").exists() else {}
    cut = p / "work/public/face_cut.webm"
    if vcfg.get("head") and black and not cut.exists():  # face hook: person cutout for the word behind the head (FaceTextBehind)
        sh([PY, "-I", str(ROOT / "scripts/person_matte.py"), str(face), "--from", "0", "--to", f"{black[0][0] + 0.1:.2f}", "--out", str(cut)])
    return cmd_align(p, cid, jid)


def cmd_tighten(p: Path, cdir: Path, cid: str, jid: str) -> int:
    sh([PY, str(ROOT / "scripts/tighten.py"), "--client", cid, "--job", jid])
    # every picture product of the old timeline must go, or prep keeps them: a stale face_cut.webm showed a second,
    # out-of-sync Sahil behind the head (FinShark 006, 20 Dec)
    for stale in ("face.mp4", "face_cut.webm", "face_track.json"):
        (p / "work/public" / stale).unlink(missing_ok=True)
    return cmd_prep(p, cdir, cid, jid)


def cmd_align(p: Path, cid: str, jid: str, onsets: bool = False) -> int:
    sh([PY, str(ROOT / "scripts/align.py"), "--client", cid, "--job", jid] + (["--onsets"] if onsets else []))
    if onsets:
        return 0
    print(f"next: read work/script_check.md (flags only), then `python3 scripts/reel.py words --client {cid} --job {jid} <regex>` to cue scenes")
    return 0


def cmd_words(p: Path, pattern: str | None, t0: float | None, t1: float | None) -> int:
    words = json.loads((p / "work/words.json").read_text())
    rx = re.compile(pattern, re.I) if pattern else None
    for w in words:
        if (rx and not rx.search(w["text"])) or (t0 is not None and w["start"] < t0) or (t1 is not None and w["start"] > t1):
            continue
        print(f"{w['i']:4d} {w['start']:8.2f} {w['text']}")
    return 0


def cmd_mix(cid: str, jid: str) -> int:
    sh([PY, str(ROOT / "scripts/mix.py"), "--client", cid, "--job", jid])
    return 0


def _probe_duration(video_path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video_path)],
        capture_output=True,
        text=True,
        check=True,
    ).stdout.strip()
    return float(out)


def cmd_render(p: Path, cdir: Path, cid: str, draft: bool, frames: str | None) -> int:
    work = p / "work"
    link_public(p, cdir)
    brand_env = resolve_brand_env(cid, cdir, work / "public")
    entry = work / "remotion/index.ts"
    partial = draft or frames
    out = work / ("draft.mp4" if partial else "video.mp4")
    # --gl=angle: GPU compositing (Metal on Apple Silicon). Drafts also use the hardware
    # encoder; finals keep x264 CRF 16 for quality.
    cmd = ["npx", "remotion", "render", str(entry), "main", str(out), f"--public-dir={work / 'public'}", "--muted", "--log=error", "--gl=angle"]
    cmd += ["--hardware-acceleration=if-possible"] if partial else ["--crf=16"]
    cmd.append(f"--concurrency={PROFILE['workers']}")
    if draft:
        cmd.append("--scale=0.5")
    if frames:
        cmd.append(f"--frames={frames}")
    sh(cmd, extra_env=brand_env, cwd=ROOT)
    if partial:
        print(f"draft: {rel_display(out)}")
        return 0
    final = p / "output/final.mp4"
    final.parent.mkdir(parents=True, exist_ok=True)
    mix_wav = work / "mix.wav"
    if mix_wav.exists():
        sh([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-threads", str(PROFILE["threads"]),
            "-i", str(out), "-i", str(mix_wav), "-map", "0:v", "-map", "1:a",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-shortest", "-movflags", "+faststart", str(final),
        ])
    else:
        sh([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-threads", str(PROFILE["threads"]),
            "-i", str(out), "-c:v", "copy", "-an", "-movflags", "+faststart", str(final),
        ])
    manifest_path = work / "manifest.json"
    dur = float(json.loads(manifest_path.read_text())["duration"]) if manifest_path.exists() else _probe_duration(final)
    step = max(1.0, dur / 25)
    sh([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(final),
        "-vf", f"fps=1/{step:.3f},scale=216:384,tile=5x5", "-frames:v", "1", str(work / "sheet.jpg"),
    ])
    out.unlink()
    print(f"final: {rel_display(final)}  sheet: {rel_display(work / 'sheet.jpg')}")
    cmd_check(p, cid, p.name)
    deliver(final)
    return 0


def deliver(final: Path) -> None:
    """Post files next to final.mp4 (the TikTok cut): cover.jpg = the hook card at 0.5 s, and final_ig.mp4 = a separately
    encoded Instagram file (never the identical file; H.264 high, 30 fps, AAC 48 kHz). Runs after QC, so repairs are in."""
    sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", "0.5", "-i", str(final), "-frames:v", "1", "-q:v", "2", str(final.with_name("cover.jpg"))])
    sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-threads", str(PROFILE["threads"]), "-i", str(final), "-map", "0:v", "-map", "0:a",
        "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", "30", "-crf", "17", "-preset", "medium",
        "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-map_metadata", "-1", "-movflags", "+faststart", str(final.with_name("final_ig.mp4"))])
    print(f"deliver: {rel_display(final.with_name('final_ig.mp4'))} + cover.jpg (TikTok = final.mp4)")


def cmd_check(p: Path, cid: str, jid: str) -> int:
    """QC + auto-repair of the final (scripts/qc.py): fixes SFX spacing and music level in place, lists TODOs."""
    subprocess.run([PY, str(ROOT / "scripts/qc.py"), "--client", cid, "--job", jid], cwd=ROOT)
    return 0


def cmd_stills(p: Path, cdir: Path, cid: str, times: list[str]) -> int:
    """Check frames in one call: each time → a 0.4-scale still, then one side-by-side sheet (work/stills.jpg)."""
    work = p / "work"
    link_public(p, cdir)
    brand_env = resolve_brand_env(cid, cdir, work / "public")
    tmp = work / "stills"
    shutil.rmtree(tmp, ignore_errors=True)
    tmp.mkdir()
    files = []
    for i, t in enumerate(times[:8]):
        f = tmp / f"{i}.jpg"
        sh(["npx", "remotion", "still", str(work / "remotion/index.ts"), "main", str(f), f"--frame={round(float(t) * FPS)}", "--scale=0.4",
            f"--public-dir={work / 'public'}", "--log=error"], extra_env=brand_env, cwd=ROOT)
        files.append(f)
    if not files:
        raise SystemExit("give times in seconds: stills --client <id> --job <job> 0.5 3 7.2")
    ins = [x for f in files for x in ("-i", str(f))]
    sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *ins, "-filter_complex", f"hstack=inputs={len(files)}" if len(files) > 1 else "null",
        str(work / "stills.jpg")])
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"stills: {rel_display(work / 'stills.jpg')}  ({', '.join(times[:8])} s)")
    return 0


CLEAN = ["source.mov", "public/face.mp4", "align", "mix.wav", "mixwork", "draft.mp4", "video.mp4", "sheet.jpg"]


def cmd_clean(p: Path, cid: str, jid: str) -> int:
    work = p / "work"
    freed = 0
    for rel in CLEAN:
        target = work / rel
        if target.is_dir() and not target.is_symlink():
            freed += sum(f.stat().st_size for f in target.rglob("*") if f.is_file())
            shutil.rmtree(target)
        elif target.is_file():
            freed += target.stat().st_size
            target.unlink()
    print(f"cleaned {cid}/{jid}: freed {freed / 1e6:.1f} MB (re-run `reel.py prep` + `mix` before another render)")
    return 0


def doctor() -> list[str]:
    """Tools the edit silently degrades without (FinShark 2026-12-002 lost rounds to each): fix before editing."""
    bad = []
    if not DF_PY.exists():
        bad.append('.venv-df missing (voice clean-up + lav-profile match skipped): uv venv --python 3.11 .venv-df && VIRTUAL_ENV=.venv-df uv pip install "torch==2.2.2" "torchaudio==2.2.2" "numpy<2" deepfilternet soundfile')
    if sys.platform == "darwin" and subprocess.run([PY, "-c", "import Quartz, Vision"], capture_output=True).returncode:
        bad.append('Apple Vision bindings missing (face crop/track fails): .venv/bin/python -m pip install "pyobjc-framework-Quartz==12.0" "pyobjc-framework-Vision==12.0"')
    for mod in ("remotion", "lucide-react"):
        if not (ROOT / "node_modules" / mod).exists():
            bad.append(f"node_modules/{mod} missing (render fails): npm install (in engine/)")
            break
    return bad


def cmd_status(p: Path, cid: str, jid: str) -> int:
    w = p / "work"
    ser = (w / "series.txt").read_text().strip() if (w / "series.txt").exists() else None
    for b in doctor():
        print(f"✗ setup: {b}")
    print(f"series: {ser} — rules: clients/{cid}/series/{ser}/README.md (this series only)" if ser else "series: none (client + generic rules)")
    flag = f"--client {cid} --job {jid}"
    vtsx = w / "remotion/Video.tsx"
    steps = [
        ("inputs", bool((source(p) or audio_input(p)) and (p / "input/script.md").exists()), "add input/script.md and a recording: voice memo input/voice.m4a → reel.py vo (+ work/vo_keep.json, work/voice.json head/tail); talking_head.mp4 → prep; several clips + work/assemble.json → assemble; none → voice"),
        ("prep", (w / "words.json").exists() and (w / "public/face.mp4").exists(), f"python3 scripts/reel.py prep {flag}"),
        ("scenes", "SCENES" in vtsx.read_text() if vtsx.exists() else False, "build scenes in work/remotion/"),
        ("mix", (w / "mix.wav").exists(), f"write work/sfx.json, then python3 scripts/reel.py mix {flag}"),
        ("render", (p / "output/final.mp4").exists(), f"python3 scripts/reel.py render {flag}"),
    ]
    for name, ok, nxt in steps:
        print(f"{'✓' if ok else '·'} {name}")
    todo = next((nxt for _, ok, nxt in steps if not ok), "done — iterate on user feedback")
    print(f"next: {todo}")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("command", choices=["new", "takes", "vo", "assemble", "voice", "tighten", "prep", "align", "words", "mix", "render", "stills", "check", "clean", "status"])
    ap.add_argument("--client", required=True, help="Client ID under clients/<client-id>")
    ap.add_argument("--job", required=True, help="Job ID under clients/<client-id>/jobs/<job-id>")
    ap.add_argument("pattern", nargs="*")
    ap.add_argument("--series")
    ap.add_argument("--from", dest="t0", type=float)
    ap.add_argument("--to", dest="t1", type=float)
    ap.add_argument("--draft", action="store_true")
    ap.add_argument("--frames")
    ap.add_argument("--onsets", action="store_true")
    a = ap.parse_intermixed_args()
    cdir = client_dir(a.client)
    p = job_dir(a.client, a.job)
    if a.command in {"vo", "assemble", "voice", "tighten", "prep", "align", "mix", "render"}:
        print(f"power profile: {PROFILE['name']} ({PROFILE['threads']} threads, {PROFILE['workers']} render workers, nice {PROFILE['nice']})", flush=True)
    if a.command != "new" and not p.exists():
        raise SystemExit(f"{rel_display(p)} does not exist — run: python3 scripts/reel.py new --client {a.client} --job {a.job}")
    return {
        "new": lambda: cmd_new(p, cdir, a.client, a.job, a.series),
        "takes": lambda: cmd_takes(p),
        "vo": lambda: cmd_vo(p, cdir, a.client, a.job),
        "assemble": lambda: cmd_assemble(p, a.client, a.job),
        "voice": lambda: cmd_voice(p, a.client, a.job),
        "tighten": lambda: cmd_tighten(p, cdir, a.client, a.job),
        "prep": lambda: cmd_prep(p, cdir, a.client, a.job),
        "align": lambda: cmd_align(p, a.client, a.job, a.onsets),
        "words": lambda: cmd_words(p, a.pattern[0] if a.pattern else None, a.t0, a.t1),
        "stills": lambda: cmd_stills(p, cdir, a.client, a.pattern),
        "check": lambda: cmd_check(p, a.client, a.job),
        "mix": lambda: cmd_mix(a.client, a.job),
        "render": lambda: cmd_render(p, cdir, a.client, a.draft, a.frames),
        "clean": lambda: cmd_clean(p, a.client, a.job),
        "status": lambda: cmd_status(p, a.client, a.job),
    }[a.command]()


if __name__ == "__main__":
    raise SystemExit(main())
