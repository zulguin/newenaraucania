#!/usr/bin/env python3
"""Recupera la Rosa del Alba como una instancia 2.5D, sin desconectar la Bajada de la Rosa."""
from pathlib import Path
from zipfile import ZipFile
import sys,hashlib,json,base64
src,apk,out=map(Path,sys.argv[1:]);raw=src.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="2ee32e6a2183e4898d16a87bb45fa3ca49a8a7e9665af7a8622985d1d14c1df9"
with apk.open("rb") as f: assert hashlib.file_digest(f,"sha256").hexdigest()=="3bba42fdf6bcb7809e68fdcaeca3f1cdc97c0bd13fbb8af292d7868fbcbc58f6"
s=raw.decode();del raw
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b,1)
with ZipFile(apk) as z:
 names={"rose_vicky":"princesa18212","rose_bottle":"vicky18215_mamadero","rose_padre":"padre18214_elias","rose_demons":"demonios18215","rose_cover":"capilla18215_oscura","rose_cover_clear":"capilla18215_purificada"}
 data={k:"data:image/webp;base64,"+base64.b64encode(z.read("assets/public/assets/"+name+".webp")).decode() for k,name in names.items()}
one('<script type="module">','<script>Object.assign(window.__newenTourArt,'+json.dumps(data,separators=(',',':'))+')</script><script type="module">')
one('gm(Gi,Mm,dA.seed);em(Gi,we,dA.seed);wQ(Gi);pachaExtend(Gi);bioExtend(Gi);',Path(__file__).with_name("rosa-runtime.js").read_text()+"\ngm(Gi,Mm,dA.seed);em(Gi,we,dA.seed);wQ(Gi);pachaExtend(Gi);bioExtend(Gi);roseExtend(Gi);")
one('var dI={[bioMap]:','var dI={[roseMap]:["#444052","#515063","cave_normal","paving_dark",["sub_pillar","brazier","crystal"],"altar","#c4b393"],[bioMap]:')
one('europe:{embarque:"frontier",rosa:"subsoil-4",','[roseMap]:{[roseExit]:"europe"},europe:{[roseEntry]:roseMap,embarque:"frontier",rosa:"subsoil-4",')
one('VE={...Object.fromEntries(pachaFoes.map','VE={...Object.fromEntries(roseFoes.map(([id,l,p,h,c])=>[roseMap+"/"+id,["rose_demons",5,3,235,c]])),...Object.fromEntries(pachaFoes.map')
one('function PR(t,A){if(t.bioStep','function PR(t,A){if(t.roseIndex!=null){t.eligible=roseRun?.mode==="fight"&&roseRun.stage===t.roseIndex;return}if(t.bioStep')
one('Q=ER.get(s.id);if(JA===bioMap)', '''Q=ER.get(s.id);if(JA===roseMap){const ri=roseFoes.findIndex(f=>f[0]===s.id);
if(ri>=0){const f=roseFoes[ri],hp=f[3]+Math.max(0,Math.min(14,Math.floor((Lo().level-10)/4)));
Object.assign(c,{roseIndex:ri,beast:{asset:"rose_demons",cols:5,rows:3,foot:235,source:"newen18215",pose:[0,1,2,2,2,2],name:f[1]},spawnX:c.sp.position.x,spawnZ:c.sp.position.z,maxHp:hp,hp,eligible:false,turn:0,stride:0,heading:1});
}}if(JA===bioMap)''')
one('if(t.pacha!=null){const frame','if(t.roseIndex!=null)r=[t.roseIndex,n>=2?2:n===1?1:0];if(t.pacha!=null){const frame')
one('if(pachaHit(t))return true;','if(pachaHit(t)||roseBeforeHit(t))return true;')
one('if(t.bioStep!=null){ee(t);','if(t.roseIndex!=null){ee(t);t.down=pA;_e.add(t.n.id);return roseWin(t)}if(t.bioStep!=null){ee(t);')
one('if(t){const solar=pachaInteract();','if(t){const rr=roseInteract();if(rr!==null)return rr;const solar=pachaInteract();')
one('if(t===bioMap)return bioEnter(Zt.id);','if(t===roseMap)return roseEnter();if(JA===roseMap&&t==="europe"){if(roseRun?.mode==="purify")return false;No(W.x,W.z,0xe7b5ff,3.2);yS=co("europe",null,roseEntry);return true}if(t===bioMap)return bioEnter(Zt.id);')
one('if(t===bioMap&&!bioAllows)','if(t===roseMap&&!rosePass)return Pe("Entra al templo por el camino de Europa.")&&false;if(t===bioMap&&!bioAllows)')
one('t===pachaMap||t===bioMap?Ot','t===pachaMap||t===bioMap||t===roseMap?Ot')
one('I=new Set([...t===mA.harborMap','I=new Set([...t===roseMap?["rose_vicky","rose_bottle","rose_padre"]:[],...t===mA.harborMap')
one('xR(m,r,Q,M);let U=','xR(m,r,Q,M);if(JA===roseMap)roseMakeDecor(m);else roseDecor=null;let U=')
one('n=t===pachaMap?"pacha_cover":','n=t===roseMap?"rose_cover":JA===roseMap&&t==="europe"?(roseRun?.mode==="free"?"rose_cover_clear":"rose_cover"):t===pachaMap?"pacha_cover":')
one('if(t==="pachamama")return "submundo";','if(t===roseMap)return "colonos_santuario";if(t==="pachamama")return "submundo";')
one('eA?.guest||(pA+=t),UI+=t,it&&hK();','eA?.guest||(pA+=t),UI+=t,it&&hK(),roseTick();')
one('testPachaApproach:id=>','testRose:()=>roseRun?{stage:roseRun.stage,mode:roseRun.mode,actors:Jt.filter(x=>x.roseIndex!=null).map(x=>({id:x.n.id,hp:x.hp,max:x.maxHp,eligible:x.eligible,asset:x.drawInfo?.asset})),decor:!!roseDecor}:null,testRoseImpact:id=>{const f=Jt.find(x=>x.n.id===id);return !!f&&ZE(f,{quiet:true})},testPachaApproach:id=>')
with out.open("xb") as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())
