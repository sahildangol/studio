#!/usr/bin/env python3
"""Validate the reusable registries and guard against duplicate shared code.

Shared engine parts: src/reusable + src/reusable/registry.json (locations relative to engine/).
Client series: clients/<id>/series + clients/<id>/series/registry.json (locations relative to the studio root).
Each client is checked together with the engine, so a series file can't copy an engine component.

FAIL (exit 1): duplicate registry name, missing path/purpose/keywords, the same exported
name defined in two shared files, or two near-identical shared files (≥85 % similar).
WARN: registry entries that look alike (same category, ≥60 % term overlap) and shared
code files with no registry entry. Run after every extraction:
    python3 scripts/check_registry.py
"""
from __future__ import annotations

import difflib
import itertools
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STUDIO = ROOT.parent
REGISTRY = ROOT / "src/reusable/registry.json"
SHARED = [ROOT / "src/reusable"]
STOP = set("a an and or the of to with for in on by from as is are into each one two its it at per via".split())
EXPORT = re.compile(r"^export\s+(?:const|function|type|interface|class|enum)\s+([A-Za-z_]\w*)", re.M)


def terms(item: dict) -> set[str]:
    text = " ".join([item["name"].replace("-", " "), item.get("purpose", ""), " ".join(item.get("keywords", []))]).lower()
    return {w for w in re.findall(r"[a-z0-9]+", text) if w not in STOP and len(w) > 2}


def norm(path: Path) -> list[str]:
    lines = []
    for line in path.read_text(errors="ignore").splitlines():
        line = re.sub(r"//.*$", "", line).strip()
        if line and not line.startswith(("import ", "*", "/*")):
            lines.append(line)
    return lines


def scopes() -> list[tuple[str, list[tuple[Path, dict]], list[Path]]]:
    """(label, [(base dir, item)], code dirs): the engine alone, then the engine + each client's series."""
    eng = [(ROOT, i) for i in json.loads(REGISTRY.read_text()).get("items", [])]
    out = [("engine", eng, SHARED)]
    for reg in sorted(STUDIO.glob("clients/*/series/registry.json")):
        mine = [(STUDIO, i) for i in json.loads(reg.read_text()).get("items", [])]
        out.append((reg.parent.parent.name, eng + mine, SHARED + [reg.parent]))
    return out


def main() -> int:
    errors: list[str] = []
    warns: list[str] = []
    total = 0
    for label, entries, dirs in scopes():
        e, w, n = check(entries, dirs)
        errors += [f"[{label}] {x}" for x in e]
        warns += [f"[{label}] {x}" for x in w]
        total += n
    for w in dict.fromkeys(warns):
        print(f"WARN {w}")
    if errors:
        print("FAIL")
        for e in dict.fromkeys(errors):
            print(f"- {e}")
        return 1
    print(f"PASS: {total} code files checked across {len(scopes())} scopes")
    return 0


def check(entries: list[tuple[Path, dict]], dirs: list[Path]) -> tuple[list[str], list[str], int]:
    items = [i for _, i in entries]
    errors: list[str] = []
    warns: list[str] = []
    seen: set[str] = set()
    for base, item in entries:
        name = item.get("name", "")
        if name in seen:
            errors.append(f"duplicate registry name: {name}")
        seen.add(name)
        if not (base / item.get("location", "")).exists():
            errors.append(f"missing path for {name}: {item.get('location')}")
        if not item.get("purpose"):
            errors.append(f"missing purpose for {name}")
        if not item.get("keywords"):
            errors.append(f"missing keywords for {name}")

    # registry entries that look alike
    for a, b in itertools.combinations(items, 2):
        if a.get("category") != b.get("category"):
            continue
        ta, tb = terms(a), terms(b)
        overlap = len(ta & tb) / max(1, min(len(ta), len(tb)))
        if overlap >= 0.6:
            warns.append(f"similar registry entries: {a['name']} ~ {b['name']} ({overlap:.0%} term overlap) — extend one instead of keeping both?")

    # shared code: duplicate exports, near-identical files, unregistered files
    files = [f for d in dirs for f in d.rglob("*") if f.suffix in {".ts", ".tsx"} and f.name != "index.ts" and not {"template", "preview"} & set(f.parts)]  # scaffolds are episode starters and previews only show the kit: neither is shared code
    owners: dict[str, list[str]] = {}
    for f in files:
        for name in EXPORT.findall(f.read_text(errors="ignore")):
            owners.setdefault(name, []).append(str(f.relative_to(STUDIO)))
    for name, where in sorted(owners.items()):
        if len(where) > 1:
            errors.append(f"export `{name}` defined in {len(where)} shared files: {', '.join(where)} — keep one, import it elsewhere")
    bodies = {f: norm(f) for f in files}
    for a, b in itertools.combinations(files, 2):
        la, lb = bodies[a], bodies[b]
        if min(len(la), len(lb)) < 15 or max(len(la), len(lb)) > 2.5 * min(len(la), len(lb)):
            continue
        ratio = difflib.SequenceMatcher(None, la, lb, autojunk=False).ratio()
        if ratio >= 0.85:
            errors.append(f"near-identical shared files ({ratio:.0%}): {a.relative_to(STUDIO)} ~ {b.relative_to(STUDIO)}")
    registered = {str((base / i["location"]).resolve()) for base, i in entries}
    for f in files:
        if str(f.resolve()) not in registered:
            warns.append(f"unregistered shared file: {f.relative_to(STUDIO)} — add a registry line or fold it into a registered module")
    return errors, warns, len(files)


if __name__ == "__main__":
    raise SystemExit(main())
