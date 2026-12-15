#!/usr/bin/env python3
"""Reel pipeline: python3 scripts/reel.py <command> --client <id> --job <job-id>

  new       scaffold ../clients/<client>/jobs/<job> (input/, work/remotion, output/, asset links; leaves job.json intact)
  assemble  multi-clip input -> work/assembled.mov from work/assemble.json
            {"clips": [{"file": "input name", "in": s, "out": s}, ...]}; every later step treats it as the original.
            Audio-only files (voice notes, VO takes) are welcome: they become black plates the graphics cover.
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
  render    render + mux -> ../clients/<client>/jobs/<job>/output/final.mp4 and work/sheet.jpg
            --draft: half-scale, --frames A-B: partial (-> work/draft.mp4)
  clean     after user approval: drop regenerable working files (keeps input/, job.json, code, timings, output/final.mp4)
  status    what exists and the next step
Heavy steps run with engine/.venv automatically.
"""
from __future__ import annotations

import argparse
import json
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


def cmd_new(p: Path, cdir: Path, cid: str, jid: str) -> int:
    # Never overwrite an existing job.json (owned externally).
    (p / "input").mkdir(parents=True, exist_ok=True)
    (p / "output").mkdir(parents=True, exist_ok=True)
    rem = p / "work/remotion"
    rem.mkdir(parents=True, exist_ok=True)
    for f in (ROOT / "templates/remotion").iterdir():
        if f.is_file() and not (rem / f.name).exists():
            shutil.copy(f, rem / f.name)
    link_public(p, cdir)
    print(f"created {rel_display(p)} — add input/talking_head.mp4, input/script.md, input/brief.md, then: python3 scripts/reel.py prep --client {cid} --job {jid}")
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
    for stale in ("source.mov", "public/face.mp4", "words_source.json", "cuts.json"):
        (p / "work" / stale).unlink(missing_ok=True)


def cmd_voice(p: Path, cid: str, jid: str) -> int:
    """AI voiceover → black plate (work/assembled.mov) so prep/align/mix run unchanged."""
    tts_py = ROOT / ".venv-tts/bin/python"
    if not tts_py.exists():
        raise SystemExit("missing engine/.venv-tts: uv venv --python 3.12 .venv-tts && VIRTUAL_ENV=.venv-tts uv pip install mlx-audio 'misaki[en]' soundfile")
    sh([str(tts_py), str(ROOT / "scripts/tts.py"), "--client", cid, "--job", jid], extra_env={"VIRTUAL_ENV": str(ROOT / ".venv-tts")})
    cfg = json.loads((p / "work/voice.json").read_text()) if (p / "work/voice.json").exists() else {}
    out = p / "work/assembled.mov"
    black_plate(p / "work/voiceover.wav", out, cfg.get("tail"), p / "input")
    drop_stale(p)
    print(f"voice plate → {rel_display(out)}; next: python3 scripts/reel.py prep --client {cid} --job {jid}")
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
    return cmd_align(p, cid, jid)


def cmd_tighten(p: Path, cdir: Path, cid: str, jid: str) -> int:
    sh([PY, str(ROOT / "scripts/tighten.py"), "--client", cid, "--job", jid])
    face = p / "work/public/face.mp4"
    if face.exists():
        face.unlink()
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


def cmd_status(p: Path, cid: str, jid: str) -> int:
    w = p / "work"
    flag = f"--client {cid} --job {jid}"
    vtsx = w / "remotion/Video.tsx"
    steps = [
        ("inputs", bool((source(p) or audio_input(p)) and (p / "input/script.md").exists()), "add input/script.md + brief.md and a recording: talking_head.mp4, an audio file (voice.m4a), several clips + work/assemble.json → reel.py assemble, or reel.py voice"),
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
    ap.add_argument("command", choices=["new", "assemble", "voice", "tighten", "prep", "align", "words", "mix", "render", "clean", "status"])
    ap.add_argument("--client", required=True, help="Client ID under clients/<client-id>")
    ap.add_argument("--job", required=True, help="Job ID under clients/<client-id>/jobs/<job-id>")
    ap.add_argument("pattern", nargs="?")
    ap.add_argument("--from", dest="t0", type=float)
    ap.add_argument("--to", dest="t1", type=float)
    ap.add_argument("--draft", action="store_true")
    ap.add_argument("--frames")
    ap.add_argument("--onsets", action="store_true")
    a = ap.parse_intermixed_args()
    cdir = client_dir(a.client)
    p = job_dir(a.client, a.job)
    if a.command in {"assemble", "voice", "tighten", "prep", "align", "mix", "render"}:
        print(f"power profile: {PROFILE['name']} ({PROFILE['threads']} threads, {PROFILE['workers']} render workers, nice {PROFILE['nice']})", flush=True)
    if a.command != "new" and not p.exists():
        raise SystemExit(f"{rel_display(p)} does not exist — run: python3 scripts/reel.py new --client {a.client} --job {a.job}")
    return {
        "new": lambda: cmd_new(p, cdir, a.client, a.job),
        "assemble": lambda: cmd_assemble(p, a.client, a.job),
        "voice": lambda: cmd_voice(p, a.client, a.job),
        "tighten": lambda: cmd_tighten(p, cdir, a.client, a.job),
        "prep": lambda: cmd_prep(p, cdir, a.client, a.job),
        "align": lambda: cmd_align(p, a.client, a.job, a.onsets),
        "words": lambda: cmd_words(p, a.pattern, a.t0, a.t1),
        "mix": lambda: cmd_mix(a.client, a.job),
        "render": lambda: cmd_render(p, cdir, a.client, a.draft, a.frames),
        "clean": lambda: cmd_clean(p, a.client, a.job),
        "status": lambda: cmd_status(p, a.client, a.job),
    }[a.command]()


if __name__ == "__main__":
    raise SystemExit(main())
