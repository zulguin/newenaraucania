#!/usr/bin/env bash
set -euo pipefail
curl -fsSL -m 22 https://registry.npmjs.org/sculta-3d/-/sculta-3d-0.4.6.tgz | python -c 'import sys,tarfile,io,hashlib,base64;b=sys.stdin.buffer.read();assert base64.b64encode(hashlib.sha512(b).digest()).decode()=="RX7CRVzm3YJAaUkHTI7aRFLA+DwK/mBAJDiuO6fm9vUTT/U7Yosb4D7TSc0BLl2ytF/lDrQ+Mni5nTBeM0BETw==";t=tarfile.open(fileobj=io.BytesIO(b));sys.stdout.buffer.write(t.extractfile("package/wasm/sculta.wasm").read())' | node run.cjs casa.sculta
