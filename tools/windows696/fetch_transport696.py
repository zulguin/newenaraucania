#!/usr/bin/env python3
"""Fetch exact .696 cumulative binary delta and verified repacker from immutable transport commit."""
import argparse, hashlib, json, pathlib, urllib.request, urllib.error, time, re, concurrent.futures
REPO='zulguin/newenaraucania'
DELTA_SHA='1d9b44b86ee36fb64cca36ec6b2cae3b3b823aa5666ad86f06303df079cb5186'
DELTA_BYTES=217674
def digest(b):return hashlib.sha256(b).hexdigest()
def fetch(url,limit):
    for attempt in range(4):
        try:
            req=urllib.request.Request(url,headers={'User-Agent':'Newen696-Windows-QA','Accept':'application/octet-stream'})
            with urllib.request.urlopen(req,timeout=120)as f:
                assert f.geturl()==url,'unexpected transport redirect'
                data=f.read(limit+1);assert len(data)<=limit
                return data
        except (OSError,urllib.error.URLError,TimeoutError):
            if attempt==3:raise
            time.sleep(2**attempt)
def main(commit,output,repacker):
    assert re.fullmatch(r'[0-9a-f]{40}',commit),commit
    base=f'https://raw.githubusercontent.com/{REPO}/{commit}/'
    m=json.loads(fetch(base+'qa696/transport/manifest.json',1000000))
    assert m['format']=='newen696-split-v1' and m['total_bytes']==DELTA_BYTES and m['sha256']==DELTA_SHA
    assert m['base_sha256']=='e28e711f59fa1e65947e7821510504a724c284793e0c45eb6408c54a0fa0af3b' and m['final_pck_sha256']=='1249c1a7863026f64adef8787fa6f83f763f443a57683fab2fe6aa8e2813e918' and m['final_pck_bytes']==573397264
    parts=m['parts'];assert 1<=len(parts)<=1024
    assert sum(p['bytes'] for p in parts)==DELTA_BYTES and len({p['path'] for p in parts})==len(parts)
    def get(p):
        assert re.fullmatch(r'qa696/transport/part-\d{3,4}\.bin',p['path'])
        assert type(p['bytes']) is int and 0<p['bytes']<=25*1024*1024
        data=fetch(base+p['path'],p['bytes'])
        assert len(data)==p['bytes']and digest(data)==p['sha256'],p['path']
        git=hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()
        assert git==p['git_sha'],p['path']
        return data
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as executor:
        with output.open('wb')as f:
            for i,data in enumerate(executor.map(get,parts)):
                f.write(data)
                print('TRANSPORT_PART',i,len(data),flush=True)
    with output.open('rb')as f:assert hashlib.file_digest(f,'sha256').hexdigest()==DELTA_SHA
    script=fetch(base+'qa696/transport/repack_pck696.py',100000)
    assert digest(script)=='59094369f131369361f08e2299fe5273e342f6e25cd43938c4ccf24c7a5378e5'
    repacker.write_bytes(script)
    print('TRANSPORT696_VERIFIED',output.stat().st_size,DELTA_SHA,flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--commit',required=True);p.add_argument('--output',required=True,type=pathlib.Path);p.add_argument('--repacker',required=True,type=pathlib.Path);a=p.parse_args();main(a.commit,a.output,a.repacker)
