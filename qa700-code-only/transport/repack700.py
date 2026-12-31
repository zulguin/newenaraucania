#!/usr/bin/env python3
"""PCK v4 unencrypted deterministic merge preserving each resource's exact bytes.
Usage: repack_pck693.py BASE CHECKED_DELTA_ZIP OUTPUT_PCK
Reads a normal ZIP of resource-relative paths; reserved transport manifest is external.
"""
import argparse, hashlib, json, pathlib, struct, zipfile
from dataclasses import dataclass
from pathlib import PurePosixPath

@dataclass(frozen=True)
class Entry:
    pos:int
    size:int
    md5:bytes
    flags:int

def readpck(f):
    f.seek(0)
    hdr=f.read(128)
    assert hdr[:4]==b"GDPC", "not a Godot pack"
    ver,major,minor,patch,flags=struct.unpack_from("<5I",hdr,4)
    assert (ver,major,minor,flags)==(4,4,8,2),(ver,major,minor,patch,flags)
    data_offset,directory_offset=struct.unpack_from("<QQ",hdr,24)
    assert data_offset==128
    f.seek(0,2);total=f.tell()
    assert data_offset<=directory_offset<total
    f.seek(directory_offset);count=struct.unpack("<I",f.read(4))[0]
    entries={}
    for _ in range(count):
        length=struct.unpack("<I",f.read(4))[0]
        assert 0<length<8192 and length%4==0
        name=f.read(length).rstrip(b"\0").decode("utf-8")
        off,size,md5,fl=struct.unpack("<QQ16sI",f.read(36))
        assert safe(name)==name and name not in entries
        assert fl==0 and off+size<=directory_offset-data_offset
        entries[name]=Entry(data_offset+off,size,md5,fl)
    assert f.tell()==total,(f.tell(),total)
    return hdr,entries

def safe(name):
    p=PurePosixPath(name)
    assert str(p)==name and not p.is_absolute() and ".." not in p.parts and ":" not in name and "\\" not in name and not any(ord(c)<32 for c in name),repr(name)
    return name

def align(f):
    pad=(-f.tell())%32
    if pad:f.write(bytes(pad))

def verify_file(path,expected):
    sha=hashlib.sha256()
    with open(path,'rb') as f:
        hdr, rows=readpck(f)
        assert set(rows)==set(expected)
        for key,e in rows.items():
            assert (e.size,e.md5)==expected[key][:2],key
            f.seek(e.pos);b=f.read(e.size)
            assert hashlib.md5(b).digest()==e.md5,key
            assert hashlib.sha256(b).hexdigest()==expected[key][2],key
    with open(path,'rb') as f:
        for b in iter(lambda:f.read(2**20),b""):sha.update(b)
    return sha.hexdigest()

def repack(base,delta,out):
    assert pathlib.Path(base).resolve()!=pathlib.Path(out).resolve()
    expected={}
    with open(base,'rb') as old,zipfile.ZipFile(delta) as z,open(out,"wb+") as f:
        header,rows=readpck(old)
        patches={}
        for inf in z.infolist():
            if inf.is_dir():continue
            name=safe(inf.filename)
            assert name not in patches
            patches[name]=inf
        replacements=set(rows)&set(patches)
        assert not any(x+".remap" in rows and x+".remap" not in patches for x in patches),"remap conflict"
        f.write(header)
        directory=[]
        for name in sorted(set(rows)|set(patches)):
            align(f);pos=f.tell()-128
            if name in patches:
                data=z.read(patches[name])
            else:
                src=rows[name];old.seek(src.pos);data=old.read(src.size)
                assert len(data)==src.size and hashlib.md5(data).digest()==src.md5,name
            md5=hashlib.md5(data).digest()
            sha256=hashlib.sha256(data).hexdigest()
            f.write(data)
            expected[name]=len(data),md5,sha256
            raw=name.encode('utf-8');raw+=bytes((-len(raw))%4)
            directory.append(struct.pack("<I",len(raw))+raw+struct.pack("<QQ16sI",pos,len(data),md5,0))
        align(f);directory_offset=f.tell()
        f.write(struct.pack("<I",len(directory)))
        for row in directory:f.write(row)
        f.seek(32);f.write(struct.pack("<Q",directory_offset))
    hashout=verify_file(out,expected)
    result={"base_entries":len(rows),"changed_entries":len(patches),"replaced":len(replacements),"added":len(set(patches)-set(rows)),"final_entries":len(expected),"pck_bytes":pathlib.Path(out).stat().st_size,"pck_sha256":hashout}
    print(json.dumps(result,sort_keys=True))
    return result

if __name__=="__main__":
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("base");ap.add_argument("delta");ap.add_argument("output")
    args=ap.parse_args()
    repack(args.base,args.delta,args.output)

