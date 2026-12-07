#!/usr/bin/env python3
"""Build a portable, static itch.io ZIP from a normal Newen web ZIP/folder."""
from __future__ import annotations
import argparse, gzip, hashlib, json, mimetypes, os, posixpath, re, sys
from pathlib import Path, PurePosixPath
from urllib.parse import unquote,urlsplit
from zipfile import ZipFile, ZipInfo, ZIP_STORED, ZIP_DEFLATED

NWN = b'NWN4'
MAX_COUNT = 1000
MAX_TOTAL = 500_000_000
MAX_ONE = 200_000_000
GROUP_LIMIT = 1_370_000
MEDIA = {'.png','.webp','.jpeg','.jpg','.gif','.svg','.avif','.js'}
DIRECT_EXT = {'.css','.json','.ico','.txt','.webmanifest','.mp4','.ogg','.wav','.woff','.woff2'}
HERE = Path(__file__).resolve().parent

def path_of(raw:str,source='') -> str|None:
    raw=raw.strip()
    if not raw or raw.startswith(('#','/','//')) or '{' in raw or '\x24' in raw: return None
    ref=urlsplit(raw)
    if ref.scheme or ref.netloc: return None
    n=posixpath.normpath(posixpath.join(posixpath.dirname(source),unquote(ref.path)))
    return None if n.startswith('../') or n=='.' else n

class Source:
    def __init__(self, p: Path):
        self.z=None
        self.p=p
        if p.is_dir():
            self.names=sorted(str(f.relative_to(p)) for f in p.rglob('*') if f.is_file())
        else:
            self.z=ZipFile(p)
            self.names=sorted(i.filename for i in self.z.infolist() if not i.is_dir())
        assert len(self.names)==len(set(self.names))
        for n in self.names:
            assert all(len(x)>0 and x not in ('.','..') for x in n.split('/')) and not n.startswith('/') and '\\' not in n,n
        assert 'index.html' in self.names
    def read(self,n): return self.z.read(n) if self.z else (self.p/n).read_bytes()

def scan_markup(s,found):
    # Static parser-started JS, media and <link> need ordinary relative URLs.
    for raw in re.findall(r'<(?:script|img|video|audio|source|link)\b[^>]*?\b(?:src|href|poster)\s*=\s*["\']([^"\']+)["\']',s,flags=re.I):
        r=path_of(raw)
        if r in found: yield r
    for raw in css_urls(s):
        r=path_of(raw)
        if r in found: yield r

def css_urls(s):
    return re.findall(r'url\(\s*["\']?([^\)\'"\s]+)',s,flags=re.I)

def put(z,name,data,method=ZIP_DEFLATED):
    i=ZipInfo(name,(2026,12,7,0,0,0))
    i.compress_type=method
    i.external_attr=0o100644<<16
    z.writestr(i,data,compresslevel=5 if method==ZIP_DEFLATED else None)

def main():
    p=argparse.ArgumentParser()
    p.add_argument('source',type=Path)
    p.add_argument('output',type=Path)
    p.add_argument('--version',default='18355')
    opts=p.parse_args()
    src=Source(opts.source)
    seen=set(src.names)
    raw=src.read('index.html').decode('utf8')
    direct={n for n in seen if PurePosixPath(n).suffix.lower() in DIRECT_EXT}
    direct.update(scan_markup(raw,seen))
    for n in list(direct):
        if n.endswith('.css'):
            for r in css_urls(src.read(n).decode('utf8')):
                r=path_of(r,n)
                if r in seen: direct.add(r)
    # Desktop-added launch tile resources are unchanged; do not duplicate the game root.
    direct.discard('index.html')
    tail=re.compile(r'<head(?:\s[^>]*)?>',re.I)
    intro='<script src="./data/paths.js"></script><script src="./data/runtime.js"></script>'
    html,heads=tail.subn(lambda m:m.group(0)+intro,raw,count=1)
    assert heads==1
    wrap=(HERE/'loader-18344.html').read_text().replace('v=18344','v='+opts.version)
    # itch adds this script to its own serving layer. The pack does not bake in a duplicate.
    wrap=re.sub(r'\s*<script[^>]+src="https://static\.itch\.io/htmlgame\.js"[^>]*></script>\s*$', '\n',wrap,flags=re.I)
    runtime=(HERE/'runtime-18344.js').read_bytes()
    sources=[n for n in src.names if n!='index.html' and n not in direct]
    sources.sort(key=lambda n:(0 if '/pack_' in n and n.endswith('.js') else 1,str(PurePosixPath(n).parent),n))
    index, identical = {}, {}
    opts.output.parent.mkdir(parents=True,exist_ok=True)
    temp=opts.output.with_name(opts.output.name+'.tmp')
    n=0; chunk=bytearray(NWN)
    with ZipFile(temp,'w',allowZip64=False) as z:
        put(z,'index.html',wrap.encode())
        put(z,'data/runtime.js',runtime)
        put(z,'data/game.bin',NWN+gzip.compress(html.encode(),compresslevel=9,mtime=0),ZIP_STORED)
        for key in sorted(direct): put(z,key,src.read(key))
        def flush():
            nonlocal n,chunk
            if len(chunk)>4:
                put(z,f'data/{n}.bin',chunk,ZIP_STORED)
                n+=1; chunk=bytearray(NWN)
        for key in sources:
            ext=PurePosixPath(key).suffix.lower()
            assert ext in MEDIA,(key,ext)
            val=src.read(key)
            mime= 'text/javascript; charset=utf-8' if ext=='.js' else mimetypes.guess_type(key)[0] or 'application/octet-stream'
            d=hashlib.sha256(val).digest()+mime.encode()
            if d in identical:
                index[key]=identical[d]
                continue
            packed=gzip.compress(val,compresslevel=7,mtime=0)
            comp=int(len(packed)+32<len(val))
            if comp: val=packed
            own=ext=='.js' and '/pack_' in key
            if len(chunk)+len(val)>GROUP_LIMIT or own: flush()
            row=[n,len(chunk),len(val),mime,comp]
            index[key]=row
            identical[d]=row
            chunk.extend(val)
            if own or len(chunk)>=GROUP_LIMIT: flush()
        flush()
        put(z,'data/paths.js',('window.Newen340PathIndex='+json.dumps(index,separators=(',',':'),ensure_ascii=False)+';\n').encode())
    with ZipFile(temp) as z:
        items=z.infolist()
        result={'count':len(items),'expanded':sum(i.file_size for i in items),'largest':max(i.file_size for i in items),
          'portable_parts':n,'assets_in_index':len(index),'individual_payloads':len(identical),'direct':len(direct),'archive_bytes':temp.stat().st_size}
        print(json.dumps(result),flush=True)
        assert len(items)<=MAX_COUNT,result
        assert result['expanded']<=MAX_TOTAL,result
        assert result['largest']<=MAX_ONE,result
        assert len({i.filename for i in items})==len(items) and all(len(i.filename)<=240 for i in items)
        assert z.testzip() is None,'ZIP CRC'
        assert z.read('data/game.bin')[:4]==NWN
    temp.replace(opts.output)

if __name__ == '__main__': main()
