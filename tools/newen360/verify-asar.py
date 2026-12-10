#!/usr/bin/env python3
"""Read-only verification of Electron asar contents; never edit its signed header."""
from pathlib import Path
import hashlib, json, posixpath, re, struct, sys
archive=Path(sys.argv[1])
reference=json.loads(Path(sys.argv[2]).read_text(encoding='utf-8-sig'))
with archive.open('rb') as f:
    size_pickle,header_size=struct.unpack('<II',f.read(8))
    assert size_pickle==4 and 8 <= header_size <= 64*1024*1024
    h=f.read(header_size)
    pickle_payload,jsonlen=struct.unpack('<II',h[:8])
    assert 0<jsonlen<=pickle_payload<=header_size and jsonlen<=header_size-8
    root=json.loads(h[8:8+jsonlen])
    def lookup(name):
        result=root
        for part in name.split('/'):
            result=result['files'][part]
        return result
    def load(path):
        entry=lookup(path)
        assert not entry.get('unpacked') and 'link' not in entry
        length=entry['size']
        assert 0<length<=180*1024*1024
        f.seek(8+header_size+int(entry['offset']))
        data=f.read(length)
        assert len(data)==length
        return data
    payload=load(reference['canonical_path'])
    assert hashlib.sha256(payload).hexdigest()==reference['game_sha256']
    assert len(payload)==reference['payload_bytes']
    expected_paths = {'web/index.html','web/game/index.html','web/modo-25d/index.html','web/game/modo-25d/index.html'}
    def list_files(node, prefix):
        if 'files' not in node:
            return {prefix}
        return set().union(*(list_files(child, f'{prefix}/{name}') for name, child in node['files'].items()))
    assert list_files(lookup('web'), 'web') == expected_paths, 'Unexpected files remain in the packaged web tree'
    for item in sorted(expected_paths):
        if item!=reference['canonical_path']:
            body=load(item)
            assert len(body)<2048 and b'http-equiv="refresh"' in body, item
            redirect=re.search(rb'location\.replace\("([a-z0-9./-]+)"\)',body)
            assert redirect, item
            target=posixpath.normpath(posixpath.join(posixpath.dirname(item),redirect[1].decode("ascii")))
            assert target==reference['canonical_path'], (item,target)
    pkg=json.loads(load('package.json'))
    assert pkg['name']=='newen-araucania' and pkg['version']==reference['version']
    assert pkg['main']=='newen_windows_updater.cjs'
    assert hashlib.sha256(load('main.cjs')).hexdigest()==reference['original_main_sha256']
    assert json.loads(load('newen-original-main.json'))=={'main':'main.cjs'}
    def count_bytes(node):
        return sum(count_bytes(x) for x in node['files'].values()) if 'files' in node else node.get('size',0)
    final_web=count_bytes(lookup('web'))
    assert final_web==reference['web_tree_after'],(final_web,reference['web_tree_after'])
    print(json.dumps({'artifact':str(archive.name),'web_packaged_bytes': final_web,
                      'one_game_payload_bytes':len(payload),'game_sha256':reference['game_sha256'],
                      'canonical_path':reference['canonical_path'],'legacy_removed':True},indent=2))
