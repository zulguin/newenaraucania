"""Fail closed before publishing an Android APK that cannot update the previous release."""
import argparse
import hashlib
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

def certificate_digests(verified):
    # SDK 37 prints scheme-qualified labels, e.g. "V2 Signer: certificate ...".
    # Older tools use "Signer #1 certificate ..." or an SDK-range label.
    # Match certificate digests only, never public-key digests or source stamps.
    pattern = re.compile(
        r"^\s*(?:Signer\s+(?:#\d+|\([^)\r\n]+\))\s+"
        r"|V[1-4](?:\.\d+)?\s+Signer(?:\s+(?:#\d+|\([^)\r\n]+\)))?:\s*)"
        r"certificate\s+SHA-256\s+digest:\s*([0-9a-f:]+)\s*$", re.I)
    certs = set()
    for line in verified.splitlines():
        match = pattern.fullmatch(line)
        if match:
            digest = match.group(1).replace(":", "").lower()
            if not re.fullmatch(r"[0-9a-f]{64}", digest):
                raise ValueError("Huella SHA-256 inválida")
            certs.add(digest)
    if not certs:
        raise ValueError("No se encontraron huellas SHA-256 de los firmantes de la APK")
    return tuple(sorted(certs))

def inspect(apk):
    signer, aapt = sdk_tools()
    print("Verificando con " + signer, flush=True)
    verified = run(signer, "verify", "--verbose", "--print-certs", str(apk))
    try:
        certs = certificate_digests(verified)
    except ValueError as exc:
        print(verified, flush=True)
        raise SystemExit("No se pudo verificar el certificado de " + str(apk) + ": " + str(exc))
    badging = run(aapt, "dump", "badging", str(apk))
    match = re.search(r"(?m)^package: name='([^']+)' versionCode='(\d+)' versionName='([^']*)'", badging)
    if not match:
        raise SystemExit("No se pudo leer el paquete de " + str(apk))
    package, code, name = match.groups()
    info = (package, int(code), name, certs)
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

def persistent_signer():
    key = Path(os.environ.get("HOME", str(Path.home()))) / ".android" / "debug.keystore"
    if not key.is_file():
        raise SystemExit("No existe el keystore persistente restaurado")
    der = subprocess.check_output(
        ["keytool", "-exportcert", "-keystore", str(key), "-storepass", "android",
         "-alias", "androiddebugkey"], stderr=subprocess.PIPE)
    digest = hashlib.sha256(der).hexdigest()
    print("Huella SHA256 del keystore persistente: " + digest, flush=True)
    return digest

def assert_persistent_signer(candidate, expected):
    if candidate[3] != (expected,):
        raise SystemExit("Gradle no firmó con el keystore persistente restaurado")
    print("Firma del APK coincide con el keystore restaurado.", flush=True)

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
        if os.environ.get('GITHUB_ACTIONS') == 'true':
            assert_persistent_signer(candidate, persistent_signer())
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
