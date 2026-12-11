#!/usr/bin/env python3
"""Apply actor-only materials to a compatible Newen build; no asset conversion."""
import argparse
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument("input",type=Path)
p.add_argument("output",type=Path)
a=p.parse_args()
if a.input.resolve()==a.output.resolve(): p.error("refusing to overwrite input")
s=a.input.read_text()
def one(old,new):
    global s
    n=s.count(old)
    if n!=1: raise ValueError(f"wanted one anchor, got {n}: {old[:100]}")
    s=s.replace(old,new,1)

one("function Ar(t,A,e){", Path(__file__).with_name("finish.js").read_text()+"\nfunction Ar(t,A,e){")
one('toneMapped:!1}));a.center.set(.5,1-e[3]/(A.image.height/e[2]));','toneMapped:!1}));creatureFinish(a.material,t.marineKind==="triton"?"npc":t.boss||VE[JA+"/"+t.id]?"boss":"wild");a.center.set(.5,1-e[3]/(A.image.height/e[2]));')
one('u.center.set(.5,.115),u.scale.set(1.82,2.35,1)','creatureFinish(u.material,"npc"),u.center.set(.5,.115),u.scale.set(1.82,2.35,1)')
one('sp.center.set(.5,.06);sp.scale.set(1.72,1.72,1);','creatureFinish(sp.material,"npc");sp.center.set(.5,.06);sp.scale.set(1.72,1.72,1);')
one('u.userData.disposable=tex;u.center.set(.5,.04);','creatureFinish(u.material,"npc");u.userData.disposable=tex;u.center.set(.5,.04);')
one('sprite.userData.disposable=tex;sprite.center.set(.5,.04);','if(name!=="rose_bottle")creatureFinish(sprite.material,"npc");sprite.userData.disposable=tex;sprite.center.set(.5,.04);')
one('sp.center.set(.5,Math.max(.025,1-spec.foot/(src.image.height/spec.rows)));','creatureFinish(sp.material,"npc");sp.center.set(.5,Math.max(.025,1-spec.foot/(src.image.height/spec.rows)));')
one('m.center.set(.5,1-174/192),m.scale.set(2.5,2.5,1)','creatureFinish(m.material,"npc"),m.center.set(.5,1-174/192),m.scale.set(2.5,2.5,1)')
one('Ds.visible=!1,ht.add(Ds),qI(I,m,1.2,.7)','creatureFinish(KE.material,"npc"),Ds.visible=!1,ht.add(Ds),qI(I,m,1.2,.7)')
one('U.center.set(.5,1-k[3]/(B.image.height/k[2]))','creatureFinish(U.material,"boss"),U.center.set(.5,1-k[3]/(B.image.height/k[2]))')
one('C.visible=!!o;let S=o?4.8:-1','creatureFinish(U.material,"boss");C.visible=!!o;let S=o?4.8:-1')
one('testRabbit:()=>','testCreatureFinish:()=>{const assets={};ht?.traverse(o=>{const x=o.material,r=x?.userData?.creatureFinish;if(!r)return;(assets[r]??=[]).push({w:x.map.image.width,h:x.map.image.height,alpha:x.alphaTest});});return assets;},testRabbit:()=>')
a.output.write_text(s)
