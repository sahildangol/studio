#!/usr/bin/env python3
"""Fetch openly licensed photos and cut them out for video editing.

    .venv/bin/python scripts/media.py fetch "<query>" [--n 3] [--slug NAME]
                                                   [--min-width 1080] [--source pexels]
    .venv/bin/python scripts/media.py cutout <image> [more images]

`fetch` searches Openverse (no key), tops up from Wikimedia Commons, keeps only CC0 / public
domain / CC BY / CC BY-SA images at least `--min-width` wide, converts the top N to RGB JPEG
(quality 92) in assets/media/<slug>/, writes credits.json there and appends one provenance row
per file to assets/licenses/README.md. `cutout` writes <name>_cut.png (RGBA) beside each input
with rembg u2net. `--source pexels` needs PEXELS_API_KEY (Pexels License) or exits 2.
"""
from __future__ import annotations

import argparse
import io
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import date
from html import unescape
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
MEDIA = ROOT / "assets/media"
LICENCES = ROOT / "assets/licenses/README.md"
UA = "studio-media-fetch/1.0"
TIMEOUT = 30
DISPLAY = {"cc0": "CC0", "pdm": "Public domain", "by": "CC BY", "by-sa": "CC BY-SA"}


class MediaError(Exception):
    """Shown as one short line; exit 1."""


def get(url: str, headers: dict[str, str] | None = None) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA, **(headers or {})})
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
            return resp.read()
    except urllib.error.HTTPError as exc:
        raise MediaError(f"{exc.code} {exc.reason} — {url}") from exc
    except (urllib.error.URLError, OSError) as exc:
        raise MediaError(f"network error ({exc.__class__.__name__}) — {url}") from exc


def get_json(url: str, headers: dict[str, str] | None = None) -> dict:
    try:
        return json.loads(get(url, headers))
    except json.JSONDecodeError as exc:
        raise MediaError(f"bad JSON from {url}") from exc


def text(value) -> str:
    """Strip HTML from extmetadata blobs and flatten whitespace."""
    return " ".join(unescape(re.sub(r"<[^>]+>", " ", str(value or ""))).split())


def slugify(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", value.lower()).strip("_")[:48] or "search"


def rec(title, author, licence, page, image, sid, provider) -> dict:
    return {"title": title or "Untitled", "author": author or "Unknown", "licence": licence,
            "source_url": page or "", "image_url": image or "", "source_id": sid,
            "provider": provider}


def commons_licence(name: str) -> str | None:
    """Normalise a Commons LicenseShortName, or None when it is not reusable."""
    low = " ".join(name.split()).lower()
    version = low.rsplit(" ", 1)[-1]
    if low == "pd" or low.startswith("public domain"):
        return "Public domain"
    if re.fullmatch(r"cc0( [\d.]+)?", low):
        return f"CC0 {version}" if version[:1].isdigit() else "CC0"
    m = re.fullmatch(r"cc by(-sa)? [\d.]+", low)
    return f"CC {'BY-SA' if m.group(1) else 'BY'} {version}" if m else None


def search(source: str, query: str, min_width: int, n: int) -> list[dict]:
    """Reusable hits only, at least min_width wide; Openverse tops up from Commons."""
    found: list[dict] = []
    if source == "pexels":
        url = "https://api.pexels.com/v1/search?" + urllib.parse.urlencode(
            {"query": query, "per_page": 20})
        photos = get_json(url, {"Authorization": os.environ["PEXELS_API_KEY"]}).get("photos", [])
        return [rec(text(p.get("alt")), p.get("photographer"), "Pexels License", p.get("url"),
                    (p.get("src") or {}).get("large2x") or (p.get("src") or {}).get("original"),
                    f"pexels{slugify(str(p.get('id')))[:8]}", "Pexels")
                for p in photos if (p.get("width") or 0) >= min_width][:n]
    if source == "openverse":
        url = "https://api.openverse.org/v1/images/?" + urllib.parse.urlencode(
            {"q": query, "license_type": "commercial", "page_size": 20})
        found = [rec(text(r.get("title")), text(r.get("creator")),
                     f"{DISPLAY[c]} {(r.get('license_version') or '')}".strip(),
                     r.get("foreign_landing_url") or r.get("detail_url"), r.get("url"),
                     slugify(str(r.get("id") or "openverse"))[:16], "Openverse")
                 for r in get_json(url).get("results", [])
                 if (c := (r.get("license") or "").lower()) in DISPLAY
                 and (r.get("width") or 0) >= min_width]
        if len(found) >= n:
            return found
    return found + commons(query, min_width)


def commons(query: str, min_width: int) -> list[dict]:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
        "action": "query", "format": "json", "generator": "search", "gsrsearch": query,
        "gsrnamespace": 6, "gsrlimit": 20, "prop": "imageinfo",
        "iiprop": "url|extmetadata|size", "iiurlwidth": 2400})
    out = []
    for page in (get_json(url).get("query") or {}).get("pages", {}).values():
        info = (page.get("imageinfo") or [{}])[0]
        meta = info.get("extmetadata") or {}
        licence = commons_licence(text((meta.get("LicenseShortName") or {}).get("value")))
        if not licence or (info.get("width") or 0) < min_width:
            continue
        name = page.get("title", "").removeprefix("File:").rsplit(".", 1)[0]
        out.append(rec(text((meta.get("ObjectName") or {}).get("value")) or name,
                       text((meta.get("Artist") or {}).get("value")), licence,
                       info.get("descriptionurl"),
                       (info.get("thumburl") or info.get("url") or "").split("?")[0],
                       slugify(name)[:16] or "commons", "Wikimedia Commons"))
    return out


def save_jpeg(raw: bytes, path: Path) -> None:
    try:  # flatten any alpha onto white; JPEG has none
        img = Image.open(io.BytesIO(raw)).convert("RGBA")
    except Exception as exc:
        raise MediaError(f"not a readable image ({exc.__class__.__name__})") from exc
    flat = Image.new("RGB", img.size, (255, 255, 255))
    flat.paste(img, mask=img.split()[-1])
    path.parent.mkdir(parents=True, exist_ok=True)
    flat.save(path, "JPEG", quality=92, optimize=True)


def append_licence_rows(rows: list[str]) -> None:
    lines = LICENCES.read_text().splitlines()
    last = max((i for i, line in enumerate(lines) if line.startswith("|")), default=len(lines) - 1)
    lines[last + 1:last + 1] = rows
    LICENCES.write_text("\n".join(lines).rstrip("\n") + "\n")


def fetch(args) -> int:
    if args.source == "pexels" and "PEXELS_API_KEY" not in os.environ:
        print("--source pexels needs PEXELS_API_KEY (Pexels License).", file=sys.stderr)
        return 2
    slug, today = slugify(args.slug or args.query), date.today().isoformat()
    recs, rows, seen = [], [], set()
    for cand in search(args.source, args.query, args.min_width, args.n):
        if len(recs) >= args.n:
            break
        if not cand["image_url"] or cand["source_url"] in seen:
            continue
        rel = f"media/{slug}/{len(recs) + 1}_{cand['source_id']}.jpg"
        try:
            save_jpeg(get(cand["image_url"]), ROOT / "assets" / rel)
        except MediaError as exc:
            print(f"skip {cand['image_url'][:60]}: {exc}", file=sys.stderr)
            continue
        seen.add(cand["source_url"])
        recs.append({"file": rel, "fetched": today, **{k: cand[k] for k in
                     ("title", "author", "licence", "source_url", "provider")}})
        title, author = (cand[k].replace("|", "/") for k in ("title", "author"))
        rows.append(f'| `{rel}` | "{title}" — {author}, {cand["source_url"]}'
                    f' (fetched {today}) | {cand["licence"]} |')
    if not recs:
        print(f"no openly licensed image >= {args.min_width}px wide for {args.query!r}",
              file=sys.stderr)
        return 1
    append_licence_rows(rows)
    credits = MEDIA / slug / "credits.json"
    old = json.loads(credits.read_text()) if credits.exists() else []
    credits.write_text(json.dumps(old + recs, indent=2) + "\n")
    for r in recs:
        print(f"{r['file']}  {r['licence']}  {r['title'][:50]}")
    return 0


def cutout(paths: list[str]) -> int:
    from rembg import new_session, remove

    session, failed = new_session("u2net"), 0
    for raw in paths:
        src = Path(raw)
        out = src.with_name(f"{src.stem}_cut.png")
        try:
            cut = remove(Image.open(src), session=session)
            cut.save(out)
            print(f"{out}  {cut.size[0]}x{cut.size[1]} RGBA")
        except Exception as exc:
            print(f"{src.name}: {exc.__class__.__name__}: {exc}", file=sys.stderr)
            failed += 1
    return 1 if failed else 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Fetch openly licensed photos and make cutouts.")
    sub = ap.add_subparsers(dest="cmd", required=True)
    f = sub.add_parser("fetch", help="search, download, credit")
    f.add_argument("query")
    f.add_argument("--n", type=int, default=3)
    f.add_argument("--slug")
    f.add_argument("--min-width", type=int, default=1080)
    f.add_argument("--source", choices=["openverse", "wikimedia", "pexels"], default="openverse")
    c = sub.add_parser("cutout", help="rembg foreground cutout")
    c.add_argument("images", nargs="+")
    args = ap.parse_args()
    try:
        return fetch(args) if args.cmd == "fetch" else cutout(args.images)
    except MediaError as exc:
        print(f"media.py: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
