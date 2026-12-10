#!/usr/bin/env python3
"""Bundle an approved standalone Newen 2.5D build without relocating the classic game's index or saves."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import zipfile

ROOT_HOOK = '<script src="assets/newen_native_25d_link.js" defer></script>'
LINK_SCRIPT = """/*!
 * Newen native packaging: expose bundled 2.5D on the classic selector.
 * No save migration, navigation on click only, no external URL.
 */
(function () {
  const root = document.getElementById('ov');
  if (!root) return;
  function place() {
    const roster = root.querySelector('.n332-roster');
    if (!roster || roster.querySelector('[data-native-newen-25d]')) return;
    const link = document.createElement('a');
    link.setAttribute('data-native-newen-25d','');
    link.href = './modo-25d/index.html?native=1';
    link.textContent = 'Jugar modo 2.5D · Nuevos sprites y alas';
    link.setAttribute('style', 'display:block;padding:10px 14px;margin:8px 10px;color:#ffedd0;background:#304341;border:1px solid #b69a61;border-radius:8px;text-align:center;text-decoration:none;font:700 14px system-ui;');
    link.title = 'La campaña clásica y el modo 2.5D usan partidas separadas';
    (roster.querySelector('.n271-header') || roster.firstElementChild || roster).insertAdjacentElement(roster.firstElementChild ? 'afterend' : 'afterbegin',link);
  }
  new MutationObserver(place).observe(root,{childList:true,subtree:true});
  place();
})();
"""

def checked_payload(path, digest, marker):
    if path.suffix == ".zip":
        with zipfile.ZipFile(path) as z:
            if z.namelist().count("index.html") != 1:
                raise ValueError("The 2.5D ZIP must contain exactly one top-level index.html.")
            if z.getinfo("index.html").file_size > 150 * 1024 * 1024:
                raise ValueError("Unexpectedly large 2.5D entry point.")
            data = z.read("index.html")
    else:
        data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError("2.5D HTML SHA-256 must match the exact reviewed game.")
    if not re.search(rb'<meta\s+name="newen-build"\s+content="' + re.escape(marker.encode()) + rb'"\s*/?>', data[:4096]):
        raise ValueError("Expected 2.5D build marker not found in entry point.")
    return data

def capacitor_dir(project):
    for p in sorted(project.glob("capacitor.config.*")):
        s = p.read_text(encoding="utf-8")
        if p.suffix == ".json":
            d = json.loads(s).get("webDir")
        else:
            match = re.search(r'\bwebDir\s*:\s*["\x27]([^"\x27]+)["\x27]', s)
            d = match.group(1) if match else None
        if d:
            target = (project / d).resolve()
            if not target.is_relative_to(project.resolve()):
                raise ValueError("Capacitor webDir must be inside the project.")
            return target
    raise ValueError("Capacitor config with webDir was not found.")

def apply(project, payload):
    main = capacitor_dir(project)
    prepared_roots = {main}
    for path in project.rglob("index.html"):
        parent = path.parent
        if {"node_modules","android","dist",".git","modo-25d"}.intersection(parent.relative_to(project).parts):
            continue
        if (parent / "assets" / "newen_update_notice.js").is_file():
            prepared_roots.add(parent.resolve())
    if not prepared_roots:
        raise ValueError("No native game root.")
    for root in sorted(prepared_roots):
        classic = root / "index.html"
        assets = root / "assets"
        if not root.is_relative_to(project.resolve()) or not classic.is_file() or not (assets / "newen271_compact_menu.js").is_file():
            raise ValueError(f"Existing full classic game is not at {root}. Refusing to replace it.")
        page = classic.read_text(encoding="utf-8")
        if page.count("</body>") < 1:
            raise ValueError("Classic entry point does not contain a closing body tag.")
        if ROOT_HOOK not in page:
            pos = page.rindex("</body>")
            classic.write_text(page[:pos] + ROOT_HOOK + "\n" + page[pos:], encoding="utf-8")
        (assets / "newen_native_25d_link.js").write_text(LINK_SCRIPT, encoding="utf-8")
        destination = root / "modo-25d"
        destination.mkdir(exist_ok=True)
        (destination / "index.html").write_bytes(payload)
        print(f"{root.relative_to(project.resolve())}: classic retained; exact 2.5D page added")

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--project", type=Path, default=Path("project"))
    p.add_argument("--payload", type=Path, required=True)
    p.add_argument("--sha256", required=True)
    p.add_argument("--marker", required=True)
    a = p.parse_args()
    payload = checked_payload(a.payload, a.sha256, a.marker)
    apply(a.project.resolve(), payload)

if __name__ == "__main__":
    main()
