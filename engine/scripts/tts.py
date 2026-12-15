#!/usr/bin/env python3
"""AI voiceover: clients/<id>/jobs/<job>/input/script.md → work/voiceover.wav (48 kHz mono).

Run through `reel.py voice NNN` (uses the .venv-tts Python 3.12 env). Spoken lines are the same ones
align.py reads: headings, numbered titles and [VISUAL: …] notes are dropped. Each `##` section is
voiced separately and joined with a short breath so section changes land on a pause.

Text: work/tts_script.txt when present (e.g. Devanagari for Nepali; paragraphs split on blank lines = sections),
else the spoken lines of input/script.md.
Engine: ElevenLabs when ELEVENLABS_API_KEY is set (env or engine/.env; paid plan needed for commercial use),
else Kokoro-82M locally on Metal via mlx-audio (Apache-2.0, English only).
Optional work/voice.json: {"voice": "af_heart", "lang": "a", "speed": 1.0, "gap": 0.45,
  "eleven_voice": "<voice_id>", "eleven_model": "eleven_v3", "eleven_lang": "ne", "stability": 0.5,
  "tempo": 1.0}. ElevenLabs section MP3s are cached in work/tts_cache/ (keyed by voice + request).
`tts.py --voices [lang]` lists your ElevenLabs voices plus shared library voices for a language (default ne).
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
SR = 48000
API = "https://api.elevenlabs.io"


def load_env() -> None:
    """Read KEY=value lines from engine/.env (gitignored) without overriding the real environment."""
    env = ROOT / ".env"
    if env.exists():
        for line in env.read_text().splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def paragraphs(path: Path) -> list[str]:
    return [" ".join(b.split()) for b in re.split(r"\n\s*\n", path.read_text()) if b.strip()]


def sections(script: Path) -> list[str]:
    out, cur = [], []
    for line in script.read_text().splitlines():
        s = line.strip()
        if s.startswith("#"):
            if cur:
                out.append(" ".join(cur))
            cur = []
            continue
        if not s or re.match(r"^\d+\.\s+[A-Z0-9 ?!&'’:\-/()]+$", s) or re.match(r"^\[.*\]$", s):
            continue
        s = re.sub(r"\[[^\]]*\]", " ", s)
        cur.append(re.sub(r"[*_>`]", "", s))
    if cur:
        out.append(" ".join(cur))
    return [" ".join(x.split()) for x in out if x.strip()]


def resample(audio: np.ndarray, sr: int) -> np.ndarray:
    if sr == SR:
        return audio
    with tempfile.TemporaryDirectory() as d:
        src, dst = Path(d) / "a.wav", Path(d) / "b.wav"
        sf.write(src, audio, sr)
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-af", f"aresample={SR}",
                        "-ac", "1", str(dst)], check=True)
        return sf.read(dst, dtype="float32")[0]


def kokoro(texts: list[str], cfg: dict) -> list[np.ndarray]:
    from mlx_audio.tts.utils import load_model

    model = load_model(cfg.get("model", "prince-canuma/Kokoro-82M"))
    clips = []
    for text in texts:
        parts = [np.array(r.audio, dtype=np.float32) for r in model.generate(
            text=text, voice=cfg.get("voice", "af_heart"), speed=cfg.get("speed", 1.0), lang_code=cfg.get("lang", "a"))]
        clips.append(resample(np.concatenate(parts), model.sample_rate))
    return clips


def decode(data: bytes) -> np.ndarray:
    with tempfile.TemporaryDirectory() as d:
        src, dst = Path(d) / "a.mp3", Path(d) / "b.wav"
        src.write_bytes(data)
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-ar", str(SR), "-ac", "1", str(dst)], check=True)
        return sf.read(dst, dtype="float32")[0]


def api(path: str, body: dict | None = None) -> bytes:
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r:
        return r.read()


def elevenlabs(texts: list[str], cfg: dict, cache: Path) -> list[np.ndarray]:
    """One request per section; MP3s are cached by request hash in work/tts_cache/ so re-runs cost no quota."""
    voice = os.environ.get("ELEVENLABS_VOICE_ID", cfg.get("eleven_voice", "JBFqnCBsd6RMkjVDRZzb"))
    cache.mkdir(parents=True, exist_ok=True)
    clips = []
    for text in texts:
        body = {"text": text, "model_id": cfg.get("eleven_model", "eleven_v3"),
                "voice_settings": {"stability": cfg.get("stability", 0.5), "similarity_boost": 0.8}}
        if cfg.get("eleven_lang"):
            body["language_code"] = cfg["eleven_lang"]
        f = cache / (hashlib.sha1(json.dumps([voice, body], sort_keys=True).encode()).hexdigest()[:16] + ".mp3")
        if not f.exists():
            f.write_bytes(api(f"/v1/text-to-speech/{voice}?output_format=mp3_44100_128", body))
        clips.append(decode(f.read_bytes()))
    return clips


def tempo(audio: np.ndarray, factor: float) -> np.ndarray:
    """Pitch-preserving speed change (ffmpeg atempo); voice.json "tempo", e.g. 1.1 = 10 % faster."""
    if abs(factor - 1) < 1e-3:
        return audio
    with tempfile.TemporaryDirectory() as d:
        src, dst = Path(d) / "a.wav", Path(d) / "b.wav"
        sf.write(src, audio, SR)
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-af", f"atempo={factor}",
                        str(dst)], check=True)
        return sf.read(dst, dtype="float32")[0]


def list_voices(lang: str) -> int:
    own = json.loads(api("/v1/voices"))["voices"]
    print("your voices:")
    for v in own:
        print(f"  {v['voice_id']}  {v['name']}  {v.get('labels', {})}")
    shared = json.loads(api(f"/v1/shared-voices?page_size=30&language={lang}"))["voices"]
    print(f"shared library ({lang}):")
    for v in shared:
        print(f"  {v['voice_id']}  {v['name']}  {v.get('gender')} {v.get('age')} {v.get('accent')} {v.get('use_case')}  owner={v.get('public_owner_id')}")
    return 0


def main() -> int:
    load_env()
    if sys.argv[1] == "--voices":
        return list_voices(sys.argv[2] if len(sys.argv) > 2 else "ne")
    if len(sys.argv) != 5 or sys.argv[1] != "--client" or sys.argv[3] != "--job":
        raise SystemExit("usage: tts.py --client <id> --job <job-id>  |  tts.py --voices [lang]")
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from _job import job_dir
    p = job_dir(sys.argv[2], sys.argv[4])
    cfg_path = p / "work/voice.json"
    cfg = json.loads(cfg_path.read_text()) if cfg_path.exists() else {}
    tts_txt = p / "work/tts_script.txt"
    texts = paragraphs(tts_txt) if tts_txt.exists() else sections(p / "input/script.md")
    engine = "elevenlabs" if os.environ.get("ELEVENLABS_API_KEY") else "kokoro"
    clips = elevenlabs(texts, cfg, p / "work/tts_cache") if engine == "elevenlabs" else kokoro(texts, cfg)
    clips = [tempo(c, cfg.get("tempo", 1.0)) for c in clips]
    gap = np.zeros(int(SR * cfg.get("gap", 0.45)), dtype=np.float32)
    lead = np.zeros(int(SR * 0.25), dtype=np.float32)
    joined = [lead]
    for c in clips:
        joined += [c.astype(np.float32), gap]
    audio = np.concatenate(joined)
    audio *= 0.89 / max(1e-6, float(np.abs(audio).max()))  # peak -1 dBFS; mix.py owns loudness
    out = p / "work/voiceover.wav"
    sf.write(out, audio, SR, subtype="PCM_24")
    print(f"voice: {engine} {cfg.get('voice', 'af_heart') if engine == 'kokoro' else ''} · {len(texts)} sections · "
          f"{len(audio) / SR:.2f} s → {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
