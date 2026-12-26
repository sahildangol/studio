#!/usr/bin/env python3
"""Render the reusable library as it really looks for one client (their tokens, their fonts), to browse before an edit.

    .venv/bin/python scripts/library.py [--client finshark] [--only REGEX] [--kit engine|story_kit|…]

Writes out/library/<client>/: stills/<kit>/<Component>@<seconds>.png, <kit>.jpg contact sheets and index.html.
Kits: the shared parts (src/gallery) plus each clients/<id>/series/**/preview/index.ts. `--client none` = no brand tokens.
"""
from __future__ import annotations

import argparse
import atexit
import html
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _job import CLIENTS_ROOT, ENGINE_ROOT, resolve_brand_env  # noqa: E402

RETIRED = {"nepse_files", "outro", "paisa_files"}
FONT = ENGINE_ROOT / "brand/typography/Poppins-SemiBold.ttf"


def entries(client: str) -> dict[str, Path]:
    out = {"engine": ENGINE_ROOT / "src/gallery/index.ts"}
    for f in sorted((CLIENTS_ROOT / client / "series").glob("**/preview/index.ts")):
        kit = f.relative_to(CLIENTS_ROOT / client / "series").parts[0]
        if kit not in RETIRED:
            out[kit] = f
    return out


def public_dir(tmp: Path, client: str) -> Path:
    pub = tmp / "public"
    pub.mkdir(parents=True)
    for name, src in {"fonts": "brand/typography", "overlays": "assets/overlays", "media": "assets/media"}.items():
        (pub / name).symlink_to(ENGINE_ROOT / src)
    for f in (ENGINE_ROOT / "assets/media/placeholder").glob("face*.*"):  # stand-in presenter for the footage parts
        shutil.copy(f, pub / f.name)  # a real copy: the renderer serves no symlinked files
    (pub / "client").mkdir()
    for name in ("brand", "assets"):  # only these: the bundle copies public/, and jobs hold gigabytes
        if (CLIENTS_ROOT / client / name).is_dir():
            (pub / "client" / name).symlink_to(CLIENTS_ROOT / client / name)
    return pub


def sheet(files: list[Path], out: Path, w: int = 300, cols: int = 6) -> None:
    font = ImageFont.truetype(str(FONT), 15)
    h = w * 16 // 9
    rows = (len(files) + cols - 1) // cols
    im = Image.new("RGB", (cols * (w + 12) + 12, rows * (h + 40) + 12), (96, 104, 100))
    d = ImageDraw.Draw(im)
    for i, f in enumerate(files):
        x, y = 12 + (i % cols) * (w + 12), 12 + (i // cols) * (h + 40)
        d.text((x, y), f.stem, fill="white", font=font)
        im.paste(Image.open(f).convert("RGB").resize((w, h), Image.LANCZOS), (x, y + 24))
    im.save(out, quality=90)


def audio_page(root: Path) -> None:
    """audio.html: every music bed (from its best start) and SFX with a play button, read from the two READMEs."""
    out = []
    for kind, cell in (("music", 7), ("sfx", 0)):
        d = ENGINE_ROOT / "assets/audio" / kind
        rows = []
        for line in (d / "README.md").read_text().splitlines():
            m = re.search(r"`([\w.-]+\.(?:mp3|wav))`", line)
            if not (line.startswith("|") and m and (d / m[1]).exists()):
                continue
            c = [re.sub(r"[`*]", "", x).strip() for x in line.strip("|").split("|")]
            start = f"#t={c[cell]}" if kind == "music" and len(c) > 8 else ""
            note = " · ".join(c[1:4] if kind == "music" else c[2:3])
            rows.append(f'<tr><td><b>{html.escape(c[0])}</b><td><audio controls preload=none src="{os.path.relpath(d / m[1], root)}{start}"></audio><td>{html.escape(note)}')
        out.append(f"<h2>{'Music beds' if kind == 'music' else 'Sound effects'}</h2><table>{''.join(rows)}</table>")
    (root / "audio.html").write_text("<!doctype html><meta charset=utf-8><title>Audio library</title><style>body{font:15px system-ui;margin:28px;background:#eef1ec;color:#17211c}"
                                     "td{padding:7px 14px 7px 0;border-bottom:1px solid #0001}audio{width:300px;height:36px}</style><h1>Audio library</h1><p><a href=index.html>Back to the graphics</a></p>" + "".join(out))


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--client", default="finshark")
    ap.add_argument("--only", default="", help="component id regex")
    ap.add_argument("--kit", default="", help="one kit (engine, story_kit, …)")
    ap.add_argument("--sheet", default="", help="where to write the contact sheet (default: next to index.html)")
    ap.add_argument("--width", type=int, default=300)
    ap.add_argument("--cols", type=int, default=6)
    a = ap.parse_args()
    root = ENGINE_ROOT / "out/library" / a.client
    root.mkdir(parents=True, exist_ok=True)
    tmp = root / f"tmp-{os.getpid()}"  # per run, so parallel runs don't share a bundle
    atexit.register(shutil.rmtree, tmp, ignore_errors=True)
    pub = public_dir(tmp, a.client)
    env = {**os.environ, "REMOTION_BRAND_TOKENS": "{}"}
    if a.client != "none":
        env.update(resolve_brand_env(a.client, CLIENTS_ROOT / a.client, pub))
    bad = 0
    for kit, entry in entries(a.client).items():
        if a.kit and kit != a.kit:
            continue
        bundle, stills = tmp / kit, root / "stills" / kit
        if not a.only:
            shutil.rmtree(stills, ignore_errors=True)
        for old in stills.glob("*.png"):  # stills of a case being re-rendered may no longer exist at the same second
            if re.search(a.only, old.stem.split("@")[0], re.I):
                old.unlink()
        r = subprocess.run(["npx", "remotion", "bundle", str(entry), f"--out-dir={bundle}", f"--public-dir={pub}", "--log=error"], cwd=ENGINE_ROOT, env=env, capture_output=True, text=True)
        if r.returncode:
            print(f"{kit}: bundle failed\n{(r.stderr or r.stdout)[-1500:]}")
            bad += 1
            continue
        r = subprocess.run(["node", "scripts/library_render.mjs", str(bundle), str(stills), a.only], cwd=ENGINE_ROOT, env=env, text=True, capture_output=True)
        print(f"{kit}: {(r.stdout + r.stderr).strip()}")
        bad += r.returncode
        files = [f for f in sorted(stills.glob("*.png")) if re.search(a.only, f.stem.split("@")[0], re.I)]
        if files:
            out = Path(a.sheet) if a.sheet else root / (f"{kit}-only.jpg" if a.only else f"{kit}.jpg")
            sheet(files, out, a.width, a.cols)
            print(f"sheet {out}")
    cards = []
    for d in sorted((root / "stills").iterdir()):
        cards.append(f"<h2>{html.escape(d.name)}</h2><div class=g>")
        cards += [f'<figure data-n="{html.escape(f.stem.lower())}"><img loading=lazy src="stills/{d.name}/{f.name}"><figcaption>{html.escape(f.stem)}</figcaption></figure>' for f in sorted(d.glob("*.png"))]
        cards.append("</div>")
    (root / "index.html").write_text(
        "<!doctype html><meta charset=utf-8><title>Library</title><style>body{font:15px system-ui;margin:28px;background:#eef1ec;color:#17211c}"
        ".g{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:18px}figure{margin:0}img{width:100%;border-radius:12px;box-shadow:0 6px 18px #0002}"
        "figcaption{padding:6px 2px;font-weight:600}input{font:inherit;padding:10px 14px;width:320px;border-radius:10px;border:1px solid #bbb}</style>"
        f"<h1>Reusable library: {html.escape(a.client)}</h1><p><a href=audio.html>Play the music beds and sound effects</a></p><input placeholder='Filter by name' oninput=\"for(const f of document.querySelectorAll('figure'))f.hidden=!f.dataset.n.includes(this.value.toLowerCase())\">"
        + "".join(cards)
    )
    audio_page(root)
    print(f"→ {root / 'index.html'} (audio: audio.html)")
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
