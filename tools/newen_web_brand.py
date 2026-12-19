"""Brand the assembled Pages portal and browser builds with the original Newen N."""
import argparse
from hashlib import sha256
from html import escape
from io import BytesIO
import json
from os.path import relpath
from pathlib import Path
import re
from struct import pack
from urllib.parse import unquote, urlsplit

ASSET = Path("icons/newen-n-bc26223a.png")
ORIGINAL_SHA = "bc26223a1661c9b5b51213bde9b13a7490ae8bcdff28371dcd67df3c77552a0a"
PAGES = ("", "jugar", "juego", "coleccion", "mazmorras", "modo-25d", "prueba-3d", "prueba-3d/jugar")
LINK = re.compile(r"<link\b(?:\"[^\"]*\"|'[^']*'|[^\"'<>])*?>", re.I)
ATTR = re.compile(r"""\b([^\s=<>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))""")
CLOSE_HEAD = re.compile(r"</head\s*>", re.I)
AFTER_TITLE = re.compile(r"</title\s*>", re.I)
IMPLICIT_BODY = re.compile(r"<(?:body|main|p)(?=[\s>])", re.I)
ICON_RELS = frozenset({"icon", "apple-touch-icon", "apple-touch-icon-precomposed", "mask-icon"})
ICON_FILES = ("index.icon.png", "index.apple-touch-icon.png", "apple-touch-icon.png", "favicon.png")


def attrs(tag: str) -> dict[str, str]:
    return {key.lower(): (a or b or c) for key, a, b, c in ATTR.findall(tag)}


def publish(root: Path) -> None:
    root = root.resolve()
    brand = root / ASSET
    png = brand.read_bytes()
    if sha256(png).hexdigest() != ORIGINAL_SHA:
        raise ValueError("El icono N original no coincide con la versión aprobada")
    # One PNG-backed ICO, without resizing or redrawing the approved image.
    ico = pack("<HHHBBBBHHII", 0, 1, 1, 180, 180, 0, 0, 1, 32, len(png), 22) + png
    (root / "favicon.ico").write_bytes(ico)

    def manifest_icons(directory: Path) -> list[dict[str, str]]:
        from PIL import Image
        image = Image.open(BytesIO(png)).convert("RGBA")
        result = []
        for size in (192, 512):
            icon = brand.with_name(f"{brand.stem}-{size}.png")
            if not icon.exists():
                image.resize((size, size), Image.Resampling.LANCZOS).save(icon, optimize=True)
            result.append({"src": relpath(icon, directory), "sizes": f"{size}x{size}",
                           "type": "image/png", "purpose": "any"})
        return result

    for folder in PAGES:
        base = root / folder
        page = base / "index.html"
        if not page.is_file():
            continue
        html = page.read_text(encoding="utf-8")
        head = CLOSE_HEAD.search(html)
        title = AFTER_TITLE.search(html) if head is None else None
        if title is not None:
            head = IMPLICIT_BODY.search(html, title.end())
        if head is None:
            raise ValueError(f"Falta la cabecera del portal: {page}")

        def clean_link(match: re.Match[str]) -> str:
            data = attrs(match.group(0))
            rel = set(data.get("rel", "").lower().split())
            if rel & ICON_RELS:
                return ""
            if "manifest" in rel:
                url = urlsplit(data.get("href", ""))
                if url.scheme or url.netloc or url.path.startswith("/"):
                    raise ValueError(f"Se esperaba un manifiesto local relativo: {page}")
                manifest = (base / unquote(url.path)).resolve()
                if not manifest.is_relative_to(root) or not manifest.is_file():
                    raise ValueError(f"No existe el manifiesto local: {manifest}")
                content = json.loads(manifest.read_text(encoding="utf-8"))
                icon = manifest_icons(manifest.parent)
                content["icons"] = icon
                for shortcut in content.get("shortcuts", []):
                    shortcut["icons"] = icon
                manifest.write_text(json.dumps(content, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            return match.group(0)

        # Only the head: do not alter in-game links, embedded scripts, or payloads.
        prefix = LINK.sub(clean_link, html[:head.start()])
        href = escape(relpath(brand, base), quote=True)
        tags = (f'<link rel="icon" type="image/png" sizes="180x180" href="{href}">'
                f'<link rel="apple-touch-icon" sizes="180x180" href="{href}">')
        # The original filenames may still be cached/statically bookmarked.
        for name in ICON_FILES:
            if (base / name).is_file():
                (base / name).write_bytes(png)
        if base != root and (base / "favicon.ico").is_file():
            (base / "favicon.ico").write_bytes(ico)
        page.write_text(prefix + tags + html[head.start():], encoding="utf-8")

    print(f"Icono N original verificado: {ORIGINAL_SHA}")


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("site_root", type=Path)
    publish(cli.parse_args().site_root)
