#!/usr/bin/env python3
"""Losslessly externalize reviewed Newen 360 media for HTTP hosting, never in-place."""
from pathlib import Path
from hashlib import sha256
from base64 import b64decode, b64encode
import argparse, io, json, re, zipfile, zlib

EXPECTED = "1c5eb5069d07c1b41f36f894c1aee7ba05f7203782d82bdeb9378f0bf6a79b12"
PREFIX = "./newen-media/"
URI = re.compile(rb'(?<=")data:(image/webp|audio/mpeg);base64,([A-Za-z0-9+/=]+)(?=")')
TYPES = {b"image/webp": ".webp", b"audio/mpeg": ".mp3"}

def partition(data):
    if sha256(data).hexdigest() != EXPECTED:
        raise ValueError("Expected exact reviewed 317.18.360 input; re-audit any other version.")
    assets = {}
    refs = {}
    def convert(m):
        kind, value = m.groups()
        blob = b64decode(value, validate=True)
        if kind == b"image/webp":
            assert blob[:4] == b"RIFF" and blob[8:12] == b"WEBP"
        elif not (blob.startswith(b"ID3") or blob[:1] == b"\xff"):
            raise ValueError("Unexpected MP3 signature.")
        name = sha256(blob).hexdigest() + TYPES[kind]
        if name in assets and blob != assets[name]:
            raise ValueError("Hash collision.")
        assets[name] = blob
        refs[name] = refs.get(name, 0) + 1
        return (PREFIX + name).encode("ascii")
    html, n = URI.subn(convert, data)
    if n != 333 or len(assets) != 328 or b";base64," in html:
        raise ValueError("Unexpected media inventory.")
    remote = re.compile(rb'(?<=")\./newen-media/([a-f0-9]{64}\.(?:webp|mp3))(?=")')
    def restore(m):
        name = m[1].decode("ascii")
        kind = b"image/webp" if name.endswith(".webp") else b"audio/mpeg"
        return b"data:" + kind + b";base64," + b64encode(assets[name])
    if sha256(remote.sub(restore, html)).hexdigest() != EXPECTED:
        raise ValueError("Byte-exact reconstruction failed.")
    return html, assets, refs

class ByteSink(io.RawIOBase):
    def __init__(self): self.size = 0
    def write(self, data):
        self.size += len(data)
        return len(data)
    def tell(self): return self.size

def sizes(html, assets, source, refs, old_zip):
    sink = ByteSink()
    with zipfile.ZipFile(sink, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        z.writestr("index.html", html)
        for name, blob in sorted(assets.items()):
            z.writestr("newen-media/"+name, blob, compress_type=zipfile.ZIP_STORED)
        if old_zip:
            with zipfile.ZipFile(old_zip) as original:
                for name in original.namelist():
                    if name != "index.html":
                        z.writestr(name, original.read(name))
    return dict(input_html_bytes=len(source), input_zip_bytes=old_zip.stat().st_size if old_zip else None,
                hosted_html_bytes=len(html), hosted_initial_html_gzip_bytes=len(zlib.compress(html,6,wbits=31)),
                source_initial_html_gzip_bytes=len(zlib.compress(source,6,wbits=31)),
                media_references=sum(refs.values()), unique_media=len(assets),
                hosted_media_bytes=sum(map(len,assets.values())),
                byte_exact_reconstruction=True, hosted_zip_measured_bytes=sink.size, hosted_html_sha256=sha256(html).hexdigest())

def main():
    p=argparse.ArgumentParser()
    p.add_argument("source", type=Path)
    p.add_argument("--source-zip", type=Path)
    p.add_argument("--output", type=Path, help="New empty hosting directory. Omit for in-memory measurement only.")
    args=p.parse_args()
    data=args.source.read_bytes()
    html, assets, refs=partition(data)
    print(json.dumps(sizes(html, assets, data, refs, args.source_zip),indent=2))
    if args.output:
        args.output.mkdir(exist_ok=False)
        (args.output/"newen-media").mkdir()
        (args.output/"index.html").write_bytes(html)
        for name, blob in assets.items():
            (args.output/"newen-media"/name).write_bytes(blob)
        if args.source_zip:
            with zipfile.ZipFile(args.source_zip) as z:
                for m in z.infolist():
                    if m.filename != "index.html":
                        if Path(m.filename).name != m.filename or m.is_dir(): raise ValueError("Unexpected top-level license member.")
                        (args.output/m.filename).write_bytes(z.read(m))
if __name__=="__main__":
    main()
