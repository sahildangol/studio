# Studio Engine

Vertical (1080×1920) per-client brandable explainer reels, edited by an agent. Default input: a voice memo + script.

```bash
python3 scripts/reel.py new --client acme --job 2026-12-001      # scaffold job folder
python3 scripts/reel.py vo --client acme --job 2026-12-001       # voice memo: retakes + clean voice (+ head/tail clips)
python3 scripts/reel.py prep --client acme --job 2026-12-001     # real word timings + captions (+ face track)
python3 scripts/reel.py stills --client acme --job 2026-12-001 0.5 4 9   # check frames while building scenes
python3 scripts/reel.py mix --client acme --job 2026-12-001      # after work/sfx.json
python3 scripts/reel.py render --client acme --job 2026-12-001   # → output/final.mp4 + final_ig.mp4 + cover.jpg, then QC
python3 scripts/reel.py clean --client acme --job 2026-12-001    # once approved: drop regenerable working files
```

Reference: [ENGINE.md](./ENGINE.md) · [AGENTS.md](./AGENTS.md) · `../.claude/skills/edit-video`.

Setup (macOS, Apple Silicon; needs ffmpeg, Node 22+ and `uv`), from `engine/`:
```bash
npm ci
uv venv --python 3.12 .venv && VIRTUAL_ENV=.venv uv pip install -r requirements.txt     # align, mix, QC, face, media
uv venv --python 3.11 .venv-df && VIRTUAL_ENV=.venv-df uv pip install "torch==2.2.2" "torchaudio==2.2.2" "numpy<2" deepfilternet soundfile   # best voice clean-up (else RNNoise)
uv venv --python 3.12 .venv-tts && VIRTUAL_ENV=.venv-tts uv pip install mlx-audio 'misaki[en]' soundfile                                    # only for AI voiceover
```
mlx-whisper runs on the Apple GPU (faster-whisper is the CPU fallback); face tracking and cutouts use Apple Vision.
