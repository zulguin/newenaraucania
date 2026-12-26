"""Restore the private .484 -> .485 -> .486 QA chain, without duplicating assets.
Usage: python restore_484_486.py BASE.zip PATCH485.zip PATCH486.zip OUTPUT_DIR
Requires Python 3.11+; original compression format is validated by exact SHA-256.
"""
import hashlib
import sys
import zipfile
from pathlib import Path

BASE = "015e0c2230d073bc04a47a671d1133e113406c2909e9b08399ac80b4d31776bf"
SHA485 = "469501fa4c6115aac119a844232fb99f7df1b1a1c14428fd6179efcc3d5e93eb"
SHA486 = "7bc718361cecd7512efa0caa50eb270d443f4bc571bbdd637afa410afda61146"
PATCH485 = "d7d0b2369576deefe46302802e933716084d4e48a7279f3f9298b95436eb1a26"
PATCH486 = "26c4eb64d408a5eb94ff20c8ef26d11f72e463a491c6a7814c6520128cd49646"

def sha(p):
    with p.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

def check(p, expected):
    if sha(p) != expected:
        raise ValueError(f"SHA-256 incorrecto: {p}")

def restore(base, patch, dst, expected_base, expected_patch, expected_output, names, timestamp):
    check(base, expected_base)
    check(patch, expected_patch)
    if dst.exists():
        raise FileExistsError(dst)
    temp = dst.with_suffix(".tmp")
    if temp.exists():
        raise FileExistsError(temp)
    try:
        with zipfile.ZipFile(patch) as p:
            changes = {name: p.read(name) for name in names}
        with zipfile.ZipFile(base) as z, zipfile.ZipFile(temp, "w") as out:
            for info in z.infolist():
                data = changes.pop(info.filename) if info.filename in changes else z.read(info)
                out.writestr(info, data)
            for name, data in changes.items():
                info = zipfile.ZipInfo(name, timestamp)
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = 0o600 << 16
                out.writestr(info, data)
        check(temp, expected_output)
        temp.rename(dst)
        print(dst.name, expected_output)
    finally:
        if temp.exists():
            temp.unlink()

def main():
    base, patch485, patch486, folder = map(Path, sys.argv[1:])
    folder.mkdir(parents=True, exist_ok=True)
    p485 = folder / "Newen485_Candidato_Final_Privado.zip"
    p486 = folder / "Newen486_Candidato_Integrado_Privado.zip"
    restore(base, patch485, p485, BASE, PATCH485, SHA485,
            ["Main.gd", "InicioContinuo.gd", "Hud.gd", "physique485/BodyFit.gd", "falda485/Falda485.gd"],
            (2026, 12, 26, 11, 39, 42))
    restore(p485, patch486, p486, SHA485, PATCH486, SHA486,
            ["Main.gd", "Hud.gd", "capas486/CapeHarness.gd", "cintas486/TextileHead.gd",
             "armaduras486/ArmorFit.gd", "armaduras486/assets/LICENSE_gauntlet.txt", "armaduras486/assets/LICENSE_pauldron.txt",
             "armaduras486/assets/bracer_485.glb", "armaduras486/assets/pauldron_485.glb"],
            (2026, 12, 26, 12, 8, 20))
    print("CLEAN_RESTORE_IDENTICAL")

if __name__ == "__main__":
    main()
