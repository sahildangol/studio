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
Needs ffmpeg, Node, `.venv` (`pip install -r requirements.txt`: stable-ts, numpy, scipy, mlx-whisper; faster-whisper is the
CPU/CUDA fallback) and, for the best voice clean-up, `.venv-df` (DeepFilterNet; setup line in `scripts/enhance_voice.py`).
Face tracking and person cutouts use Apple Vision (macOS). AI voiceover needs `.venv-tts` (setup line in `reel.py voice`).
