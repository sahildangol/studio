# Studio Engine

Vertical (1080×1920) per-client brandable talking-head explainers, edited by an agent.

```bash
python3 scripts/reel.py new --client acme --job 2026-12-001      # scaffold job folder
python3 scripts/reel.py prep --client acme --job 2026-12-001     # grade + real word timings + script check
python3 scripts/reel.py mix --client acme --job 2026-12-001      # after work/sfx.json
python3 scripts/reel.py render --client acme --job 2026-12-001   # → ../clients/acme/jobs/2026-12-001/output/final.mp4
python3 scripts/reel.py clean --client acme --job 2026-12-001    # once approved: drop regenerable working files
```

Reference: [ENGINE.md](./ENGINE.md) · [AGENTS.md](./AGENTS.md) · `../.claude/skills/edit-video`.
Needs ffmpeg, Node, and `.venv` with stable-ts, numpy, mlx-whisper (Apple GPU; faster-whisper is the CPU/CUDA fallback).
