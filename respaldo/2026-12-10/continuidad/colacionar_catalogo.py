#!/usr/bin/env python3
"""Compare two Newen catalogue snapshots; fail closed on lost coverage or IDs."""
import argparse
import json
from pathlib import Path

def bundle(snap):
    if snap.get('schema')!=1: raise ValueError('Esquema de catálogo no soportado')
    groups={k:set() for k in ('mapas','personajes','monturas','nodos','jefes','misiones','tramos','mitos')}
    def put(group, key):
        if key in groups[group]: raise ValueError(f'ID repetido en {group}: {key}')
        groups[group].add(key)
    steps={}
    for m in snap['maps']:
        u=m['id'];put('mapas',u)
        for p in m.get('anchors',[]):
            k=(u,p['id']);put('nodos',k)
            if p.get('boss'):put('jefes',k)
        for q in m['missions']:
            k=(u,q['id']);put('misiones',k);steps[k]=q['steps']
        for r in m['routes']:
            edges=(u,*sorted((r['from'],r['to'])))
            if (u,r['from']) not in groups['nodos'] or (u,r['to']) not in groups['nodos']:
                raise ValueError(f'Tramo suelto: {edges}')
            groups['tramos'].add(edges)
    for group,key in [('personajes','classes'),('monturas','mounts')]:
        for x in snap[key]:put(group,x['id'])
    for x in snap.get('mythHomes',[]):put('mitos',(x['zone'],x['boss']))
    return groups,steps

def compare(reference,candidate):
    a,s=bundle(reference);b,t=bundle(candidate)
    lost={k:sorted(a[k]-b[k]) for k in a if a[k]-b[k]}
    added={k:sorted(b[k]-a[k]) for k in a if b[k]-a[k]}
    truncated=[dict(zona=k[0],mision=k[1],antes=s[k],despues=t[k]) for k in sorted(s.keys()&t) if t[k]<s[k]]
    return dict(compatible=not(lost or truncated),perdido=lost,agregado=added,misiones_acortadas=truncated)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('base',type=Path)
    p.add_argument('candidata',type=Path)
    a=p.parse_args()
    result=compare(json.loads(a.base.read_text(encoding='utf8')),json.loads(a.candidata.read_text(encoding='utf8')))
    print(json.dumps(result,ensure_ascii=False,indent=2))
    raise SystemExit(0 if result['compatible'] else 1)
