#!/usr/bin/env python3
"""Neural speech enhancement for phone voice memos (DeepFilterNet 3, MIT/Apache-2.0).

Usage (run with .venv-df/bin/python, set up by:
  uv venv --python 3.11 .venv-df && VIRTUAL_ENV=.venv-df uv pip install "torch==2.2.2" "torchaudio==2.2.2" "numpy<2" deepfilternet soundfile):
  .venv-df/bin/python scripts/enhance_voice.py in.wav out.wav
Removes room noise (capped at 30 dB of suppression so the voice keeps its natural air); tonal correction (EQ,
de-ess, compression) happens afterwards in reel.py (VO_EQ).
"""
import sys
import warnings

warnings.filterwarnings("ignore")
from df.enhance import enhance, init_df, load_audio, save_audio  # noqa: E402

model, state, _ = init_df(log_level="ERROR")
audio, _ = load_audio(sys.argv[1], sr=state.sr())
atten = float(sys.argv[3]) if len(sys.argv) > 3 else 30.0  # optional cap (dB); quiet rooms sound more natural at 15–20
save_audio(sys.argv[2], enhance(model, state, audio, atten_lim_db=atten), state.sr())
