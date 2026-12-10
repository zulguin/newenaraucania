#!/usr/bin/env python3
"""Restaura la instancia del Castillo sin reemplazar la Ciudadela ni el Corcel del Biobío."""
from pathlib import Path
from zipfile import ZipFile
import sys,hashlib,json,base64
src,apk,out=map(Path,sys.argv[1:]);raw=src.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="1e9d4b0a2a733ffe05b818e2ef20475fe002662b94817f3f0f9b7139a2b3f894"
with apk.open("rb") as f: assert hashlib.file_digest(f,"sha256").hexdigest()=="3bba42fdf6bcb7809e68fdcaeca3f1cdc97c0bd13fbb8af292d7868fbcbc58f6"
s=raw.decode();del raw
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b,1)
art={}
with ZipFile(apk) as z:
 for id in "alarico azrak wulfar gwydion urien jacques heinrich naotora solcorona rey reina".split():
  art["castle_"+id]="data:image/webp;base64,"+base64.b64encode(z.read("assets/public/assets/castillo18267/"+id+".webp")).decode()
one('<script type="module">','<script>Object.assign(window.__newenTourArt,'+json.dumps(art,separators=(',',':'))+')</script><script type="module">')
one('gm(Gi,Mm,dA.seed);em(Gi,we,dA.seed);wQ(Gi);pachaExtend(Gi);bioExtend(Gi);roseExtend(Gi);',Path(__file__).with_name("castillo-runtime.js").read_text()+"\ngm(Gi,Mm,dA.seed);em(Gi,we,dA.seed);wQ(Gi);pachaExtend(Gi);bioExtend(Gi);roseExtend(Gi);castleExtend(Gi);")
one('var dI={[roseMap]:','var dI={[castleMap]:["#54404a","#5b4a48","cave_normal","paving_dark",["sub_pillar","brazier","torch"],"palisade","#c6a67b"],[roseMap]:')
one('marcha:{gate:"europe",aljibe:', '[castleMap]:{[castleExit]:"marcha"},marcha:{[castleEntry]:castleMap,gate:"europe",aljibe:')
one('VE={...Object.fromEntries(roseFoes.map','VE={...Object.fromEntries(castleRoster.map(f=>[castleMap+"/"+f.id,[f.asset,1,1,f.foot,f.color]])),...Object.fromEntries(roseFoes.map')
one('function PR(t,A){if(t.roseIndex','function PR(t,A){if(t.castleIndex!=null){t.eligible=castleRun?.stage===t.castleIndex&&castleRun?.owner===Pt().id;return}if(t.roseIndex')
one('Q=ER.get(s.id);if(JA===roseMap)', '''Q=ER.get(s.id);if(JA===castleMap){const f=castleRoster.find(x=>x.id===s.id);if(f){
const hp=Math.round((13+3*f.step)*(castleRun?.tier.hp??1));
Object.assign(c,{castleIndex:f.step,beast:{asset:f.asset,cols:1,rows:1,foot:f.foot,source:"newen18267",pose:[0,0,0,0,0,0],name:f.label},spawnX:c.sp.position.x,spawnZ:c.sp.position.z,maxHp:hp,hp,eligible:false,turn:0,stride:0,heading:1});
}}if(JA===roseMap)''')
one('if(t.roseIndex!=null)r=[','if(t.castleIndex!=null){r=[0,0];A.material.rotation=s*(n>=2?-.065:Math.sin(pA*2.2)*.018)}if(t.roseIndex!=null)r=[')
one('if(t.roseIndex!=null){ee(t);','if(t.castleIndex!=null){ee(t);t.down=pA;_e.add(t.n.id);return castleWin(t)}if(t.roseIndex!=null){ee(t);')
one('if(t){const rr=roseInteract();','if(t){const cx=castleInteract();if(cx!==null)return cx;const rr=roseInteract();')
one('if(!t||pachaDialog?.open)return!1;if(t===roseMap)','if(!t||pachaDialog?.open||castleDialog?.open)return!1;if(t===castleMap)return castleChoose();if(JA===castleMap&&t==="marcha"){No(W.x,W.z,0xeac886,3.2);yS=co("marcha",null,castleEntry);return true}if(t===roseMap)')
one('if(t===roseMap&&!rosePass)','if(t===castleMap&&!castlePass)return Pe("Entra por el portón de La Marca.")&&false;if(t===roseMap&&!rosePass)')
one('||t===roseMap?Ot','||t===roseMap||t===castleMap?Ot')
one('I=new Set([...t===roseMap?','I=new Set([...t===castleMap?["castle_rey","castle_reina","rose_vicky"]:[],...t===roseMap?')
one('if(JA===roseMap)roseMakeDecor(m);else roseDecor=null;','if(JA===roseMap)roseMakeDecor(m);else roseDecor=null;if(JA===castleMap)castleDecor(m);else castleActors=null;')
one('n=t===roseMap?"rose_cover":','n=t===castleMap||JA===castleMap&&t==="marcha"?"sc_puerto":t===roseMap?"rose_cover":')
one('if(t===roseMap)return "colonos_santuario";','if(t===castleMap)return "colonos_cripta";if(t===roseMap)return "colonos_santuario";')
one('it&&hK(),roseTick();','it&&hK(),roseTick(),castleTick();')
one('n=w=>w?.kind!=="t\\xEDtulo",r=w=>w?.kind===','n=w=>w?.kind!=="t\\xEDtulo"&&w?.id!=="n267RoyalHorse",r=w=>w?.kind===')
one('function S(w,K){if(i.level>=100','function S(w,K){if(i.castleBlessUntil>A())w=Math.floor(w*1.20);if(i.level>=100')
one('return{reason:u,activate:D,win:d,award:G,gainXP:S,','return{castleBless:()=>{i.castleBlessUntil=A()+3600000;a();return i.castleBlessUntil},reason:u,activate:D,win:d,award:G,gainXP:S,')
one('var nh=new Set(["biobio-puma"','var nh=new Set(["n267RoyalHorse","biobio-puma"')
one('function bS(t){if(t==="biobio-puma"','function bS(t){if(t==="n267RoyalHorse")return NS()==="colonos";if(t==="biobio-puma"')
one('testRose:()=>','testCastle:()=>castleRun?{id:castleRun.id,stage:castleRun.stage,claimed:castleRun.claimed,decor:!!castleActors,actors:Jt.filter(x=>x.castleIndex!=null).map(x=>({id:x.n.id,hp:x.hp,max:x.maxHp,eligible:x.eligible,asset:x.drawInfo?.asset}))}:null,testCastleImpact:id=>{const f=Jt.find(x=>x.n.id===id);return !!f&&ZE(f,{quiet:true})},testRose:()=>')
with out.open("xb") as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())
