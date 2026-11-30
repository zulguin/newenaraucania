"""Fail closed before publishing an Android APK that cannot update the previous release."""
import argparse
import json
import os
import re
import subprocess
import tempfile
from pathlib import Path

def run(*args):
    return subprocess.check_output(args, text=True, stderr=subprocess.STDOUT)

def version(tag):
    return tuple(map(int, tag.removeprefix("v").split(".")))

def sdk_tools():
    sdk = Path(os.environ.get("ANDROID_SDK_ROOT") or os.environ["ANDROID_HOME"])
    dirs = sorted((sdk / "build-tools").glob("*"), key=lambda p: tuple(map(int, re.findall(r"\d+", p.name))), reverse=True)
    for d in dirs:
        if (d / "apksigner").is_file() and (d / "aapt").is_file():
            return str(d / "apksigner"), str(d / "aapt")
    raise SystemExit("No se encontraron apksigner y aapt en Android SDK")

def inspect(apk):
    signer, aapt = sdk_tools()
    verified = run(signer, "verify", "--verbose", "--print-certs", str(apk))
    certs = sorted(re.findall(r"(?mi)^Signer #\d+ certificate SHA-256 digest:\s*([0-9a-f:]+)\s*$", verified))
    if not certs:
        raise SystemExit("No se pudo verificar el certificado de " + str(apk))
    badging = run(aapt, "dump", "badging", str(apk))
    match = re.search(r"(?m)^package: name='([^']+)' versionCode='(\d+)' versionName='([^']*)'", badging)
    if not match:
        raise SystemExit("No se pudo leer el paquete de " + str(apk))
    package, code, name = match.groups()
    info = (package, int(code), name, tuple(c.lower().replace(":", "") for c in certs))
    print(f"{apk.name}: package={package} versionCode={code} versionName={name} SHA256={','.join(info[3])}", flush=True)
    return info

def published(repo):
    pages = json.loads(run("gh", "api", "--paginate", "--slurp", f"repos/{repo}/releases?per_page=100"))
    result = []
    for page in pages:
        for release in page:
            tag = release["tag_name"]
            if release["draft"] or not re.fullmatch(r"v\d+\.\d+\.\d+", tag):
                continue
            name = f"Newen-Araucania-{tag[1:]}-beta-debug.apk"
            if tag == "v316.0.0":
                name = "Newen-Araucania-316-beta-debug.apk"
            if any(a["name"] == name and a["state"] == "uploaded" for a in release["assets"]):
                result.append((version(tag), tag, name))
    return sorted(result, reverse=True)

def download(repo, release, folder):
    _, tag, name = release
    run("gh", "release", "download", tag, "--repo", repo, "--pattern", name, "--dir", str(folder))
    return folder / name

def compare(old, new, same_version=False):
    problems = []
    if old[0] != new[0]:
        problems.append("applicationId diferente")
    if old[3] != new[3]:
        problems.append("certificado de firma diferente: recuperar el keystore original")
    if (same_version and new[1] != old[1]) or (not same_version and new[1] <= old[1]):
        problems.append("versionCode no compatible")
    if problems:
        raise SystemExit("APK INCOMPATIBLE: " + "; ".join(problems))
    print("Compatibilidad de paquete, firma y versionCode verificada.", flush=True)

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--repo", required=True)
    p.add_argument("--tag")
    p.add_argument("--apk", type=Path)
    p.add_argument("--audit", action="store_true")
    a = p.parse_args()
    releases = published(a.repo)
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        if a.audit:
            if len(releases) < 2:
                raise SystemExit("Se necesitan dos APK publicadas para auditar")
            new, old = releases[:2]
            print(f"Auditoría: {old[1]} -> {new[1]}", flush=True)
            compare(inspect(download(a.repo, old, folder)), inspect(download(a.repo, new, folder)))
            return
        if not a.tag or not a.apk:
            p.error("--tag y --apk son obligatorios sin --audit")
        candidate = inspect(a.apk)
        if candidate[2] != a.tag.removeprefix("v"):
            raise SystemExit("versionName no coincide con la release")
        same = next((r for r in releases if r[1] == a.tag), None)
        previous = next((r for r in releases if r[0] < version(a.tag)), None)
        if same:
            compare(inspect(download(a.repo, same, folder)), candidate, same_version=True)
            # Existing asset is immutable; a rerun cannot silently change its identity.
        if previous:
            compare(inspect(download(a.repo, previous, folder)), candidate)
        elif not same:
            print("Primera APK publicada: no existe referencia anterior.", flush=True)

if __name__ == "__main__":
    main()
