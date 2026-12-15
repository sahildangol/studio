"""Shared client/job path and brand-token helpers for engine scripts."""
from __future__ import annotations

import hashlib
import json
import os
import re
from pathlib import Path

ENGINE_ROOT = Path(__file__).resolve().parent.parent
STUDIO_ROOT = ENGINE_ROOT.parent
CLIENTS_ROOT = Path(os.environ.get("REEL_CLIENTS_ROOT", str(STUDIO_ROOT / "clients"))).resolve()

FONT_WEIGHTS = {
    "regular": "400",
    "medium": "500",
    "semibold": "600",
    "bold": "700",
    "extrabold": "800",
    "black": "900",
}
FONT_EXTS = {".ttf", ".otf", ".woff2", ".woff"}
LINKS = {
    "fonts": "brand/typography",
    "music": "assets/audio/music",
    "sfx": "assets/audio/sfx",
    "overlays": "assets/overlays",
}


def _validate_id(value: str, label: str) -> str:
    if not value or "/" in value or "\\" in value or value in {".", ".."} or ".." in value:
        raise SystemExit(f"invalid {label}: {value!r}")
    return value


def client_dir(client_id: str) -> Path:
    return CLIENTS_ROOT / _validate_id(client_id, "client")


def job_dir(client_id: str, job_id: str) -> Path:
    return client_dir(client_id) / "jobs" / _validate_id(job_id, "job")


AUDIO_EXT = {".m4a", ".mp3", ".wav", ".aac", ".ogg", ".opus", ".flac"}


def audio_input(p: Path) -> Path | None:
    """The job's audio-only recording (voice note / voiceover), when there's no video: input/voice.* first, else the only audio file."""
    files = sorted(f for f in (p / "input").glob("*") if f.suffix.lower() in AUDIO_EXT)
    named = [f for f in files if f.stem.lower() == "voice"]
    return named[0] if named else (files[0] if len(files) == 1 else None)


def source(p: Path) -> Path | None:
    """work/source.mov (tightened cut) wins, then work/assembled.mov (multi-clip merge), then raw input."""
    for rel in ("work/source.mov", "work/assembled.mov"):
        if (p / rel).exists():
            return p / rel
    for name in ("talking_head.mp4", "talking_head.MP4", "talking_head.mov", "talking_head.MOV"):
        if (p / "input" / name).exists():
            return p / "input" / name
    return None


def rel_display(path: Path) -> str:
    try:
        return str(path.resolve().relative_to(STUDIO_ROOT.resolve()))
    except ValueError:
        return str(path)


def _font_format(path_or_url: str) -> str:
    ext = Path(path_or_url.split("?")[0]).suffix.lower()
    return {".otf": "opentype", ".woff2": "woff2", ".woff": "woff"}.get(ext, "truetype")


def _infer_weight(name: str) -> str:
    low = name.lower()
    for key, w in FONT_WEIGHTS.items():
        if key in low:
            return w
    return "100 900"


def _expose_file(cdir: Path, pub: Path, ref: str) -> str:
    """Resolve a client asset reference to a path servable from work/public/."""
    s = ref.strip()
    if not s:
        return ""
    if re.match(r"^(https?:|data:|blob:)", s):
        return s
    p = Path(s)
    candidates = [p] if p.is_absolute() else [cdir / s, cdir / "brand" / s]
    for cand in candidates:
        if not cand.exists() or cand.is_dir():
            continue
        cand_res = cand.resolve()
        cdir_res = cdir.resolve()
        if cand_res == cdir_res or cdir_res in cand_res.parents:
            return "client/" + cand_res.relative_to(cdir_res).as_posix()
        ext_dir = pub / "client-assets"
        ext_dir.mkdir(parents=True, exist_ok=True)
        digest = hashlib.sha1(str(cand_res).encode()).hexdigest()[:8]
        dst = ext_dir / f"{digest}_{cand_res.name}"
        if dst.is_symlink() or dst.exists():
            dst.unlink()
        dst.symlink_to(cand_res)
        return f"client-assets/{dst.name}"
    return ""


def _resolve_font_faces(cdir: Path, pub: Path, family: str, spec: object) -> list[dict]:
    faces: list[dict] = []
    if not spec:
        return faces

    def add_file(ref: str, weight: str | None = None) -> None:
        s = ref.strip()
        if not s:
            return
        if re.match(r"^(https?:|data:|blob:)", s):
            faces.append({"family": family, "src": s, "weight": weight or "100 900", "format": _font_format(s)})
            return
        p = Path(s)
        candidates = [p] if p.is_absolute() else [cdir / s, cdir / "brand" / s]
        for cand in candidates:
            if not cand.exists():
                continue
            if cand.is_dir():
                for item in sorted(cand.iterdir()):
                    if item.is_file() and item.suffix.lower() in FONT_EXTS:
                        src = _expose_file(cdir, pub, str(item))
                        if src:
                            faces.append({
                                "family": family,
                                "src": src,
                                "weight": _infer_weight(item.name),
                                "format": _font_format(item.name),
                            })
                return
            src = _expose_file(cdir, pub, str(cand))
            if src:
                faces.append({"family": family, "src": src, "weight": weight or "100 900", "format": _font_format(src)})
            return

    if isinstance(spec, str):
        add_file(spec)
    elif isinstance(spec, list):
        for item in spec:
            if isinstance(item, str):
                add_file(item, _infer_weight(item))
    elif isinstance(spec, dict):
        for k, v in spec.items():
            if isinstance(v, str):
                w = FONT_WEIGHTS.get(k.lower(), k if re.fullmatch(r"\d{3}", k) else "400")
                add_file(v, w)
    return faces


def link_public(p: Path, cdir: Path) -> None:
    pub = p / "work/public"
    pub.mkdir(parents=True, exist_ok=True)
    for name, target in LINKS.items():
        dst = pub / name
        if dst.is_symlink() or not dst.exists():
            if dst.is_symlink():
                dst.unlink()
            dst.symlink_to(os.path.relpath(ENGINE_ROOT / target, pub))
    o_src, o_dst = cdir / "assets/outro", pub / "outro"  # the client's face sign-off (OutroKit / FaceReveal)
    if o_src.exists() and (o_dst.is_symlink() or not o_dst.exists()):
        if o_dst.is_symlink():
            o_dst.unlink()
        o_dst.symlink_to(os.path.relpath(o_src, pub))
    i_dst = pub / "input"  # job photos and b-roll: staticFile("input/<name>")
    if (p / "input").exists() and (i_dst.is_symlink() or not i_dst.exists()):
        if i_dst.is_symlink():
            i_dst.unlink()
        i_dst.symlink_to(os.path.relpath(p / "input", pub))
    if cdir.exists():
        c_dst = pub / "client"
        if c_dst.is_symlink() or not c_dst.exists():
            if c_dst.is_symlink():
                c_dst.unlink()
            c_dst.symlink_to(os.path.relpath(cdir, pub))
        b_src = cdir / "brand"
        b_dst = pub / "brand"
        if b_src.exists() and (b_dst.is_symlink() or not b_dst.exists()):
            if b_dst.is_symlink():
                b_dst.unlink()
            b_dst.symlink_to(os.path.relpath(b_src, pub))


def resolve_brand_env(client_id: str, cdir: Path, pub: Path) -> dict[str, str]:
    """Read clients/<id>/brand/tokens.json and return per-process env vars (never writes a shared file)."""
    tok_path = cdir / "brand/tokens.json"
    raw: dict = {}
    if tok_path.exists():
        try:
            loaded = json.loads(tok_path.read_text())
            if isinstance(loaded, dict):
                raw = loaded
        except Exception:
            raw = {}

    fonts_cfg = raw.get("fonts") if isinstance(raw.get("fonts"), dict) else {}
    files_cfg = fonts_cfg.get("files") if isinstance(fonts_cfg.get("files"), dict) else {}
    heading = (fonts_cfg.get("heading") or "").strip() or "Poppins"
    body = (fonts_cfg.get("body") or "").strip() or "Poppins"
    logo_cfg = raw.get("logo") if isinstance(raw.get("logo"), dict) else {}

    raw["_resolved"] = {
        "fontFaces": (
            _resolve_font_faces(cdir, pub, heading, files_cfg.get("heading"))
            + _resolve_font_faces(cdir, pub, body, files_cfg.get("body"))
        ),
        "logoLight": _expose_file(cdir, pub, logo_cfg.get("light", "")) if isinstance(logo_cfg.get("light"), str) else "",
        "logoDark": _expose_file(cdir, pub, logo_cfg.get("dark", "")) if isinstance(logo_cfg.get("dark"), str) else "",
        "hasDefaultFonts": (ENGINE_ROOT / "brand/typography/Poppins-Regular.ttf").exists(),
    }
    return {
        "REEL_CLIENT": client_id,
        "REEL_CLIENT_DIR": str(cdir),
        "REMOTION_BRAND_TOKENS": json.dumps(raw, ensure_ascii=False),
    }
