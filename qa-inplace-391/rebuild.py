import gzip,struct,sys
from hashlib import sha256
from pathlib import Path
def digest(data): return sha256(data).hexdigest()
base=Path(sys.argv[1]).read_bytes()
assert digest(base) == 'e58e0f3f04d33725ea4276a4910bcce927a212e9e4a594ed616e3a41d52acdb9'
delta = Path(sys.argv[2]).read_bytes()
assert len(delta) == 1492615 and digest(delta) == '6f5b2f72d0ff909230f88b1284ea13c4365be14421dba29e4a5ef845fa4bf8ea'
raw = gzip.decompress(delta)
assert raw[:4] == b'N391'
size, count = struct.unpack_from('<II', raw, 4)
assert size == 67311276 and 0 < count < 50000
target = bytearray()
at = 12
for _ in range(count):
    assert at + 8 <= len(raw)
    origin, n = struct.unpack_from('<II', raw, at)
    at += 8
    assert 0 < n <= size - len(target)
    if origin == 0xffffffff:
        assert at + n <= len(raw)
        target.extend(raw[at:at+n])
        at += n
    else:
        assert origin + n <= len(base)
        target.extend(base[origin:origin+n])
assert at == len(raw) and len(target) == size
assert digest(target) == 'a8118788d01a262130448f7c484bbe06f4f66313549ea05f5128fccd2b11a284'

Path(sys.argv[3]).write_bytes(target)
