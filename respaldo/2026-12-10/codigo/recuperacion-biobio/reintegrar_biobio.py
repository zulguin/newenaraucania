#!/usr/bin/env python3
"""Reintegration of a local Biobío rehearsal into the verified 2.5D preview."""
from pathlib import Path
import hashlib,sys
base,out=map(Path,sys.argv[1:]);raw=base.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="c76d8ec16b71f8cf00e23638a83941ac88f525a7a855a110cd8ddfe5bd01ecd8"
s=raw.decode();del raw
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
here=Path(__file__).parent
# Isolated closure for the rule module keeps short variable names of the game untouched.
contract=(here.parent/'vigilia'/'vigilia-acceso.mjs' if (here.parent/'vigilia'/'vigilia-acceso.mjs').exists() else here/'vigilia-acceso.mjs').read_text().replace('export ','')
runtime="const {HOUR,access,recordDefeat}=(()=>{"+contract+"\nreturn {HOUR,access,recordDefeat}})();\n"
catalog=(here.parent/'equipo-biobio'/'catalog.mjs' if (here.parent/'equipo-biobio'/'catalog.mjs').exists() else here/'catalog.mjs').read_text().replace('export ','')
runtime+="const BIOBIO_GEAR=(()=>{"+catalog+"\nreturn BIOBIO_GEAR})();\n"+(here/'umbral-runtime.js').read_text()
one('gm(Gi,Mm,dA.seed);em(Gi,we,dA.seed);wQ(Gi);pachaExtend(Gi);',runtime+'\ngm(Gi,Mm,dA.seed);em(Gi,we,dA.seed);wQ(Gi);pachaExtend(Gi);bioExtend(Gi);')
one('var dI={pachamama:', 'var dI={[bioMap]:["#605460","#4c4a47","cave_normal","paving_dark",["sub_pillar","rocks_war","brazier","sub_rock"],"palisade","#ad987b"],pachamama:')
one('frontier:{portal3:"cordillera",puerto:"europe",escaleras:"subsoil-3"},','frontier:{portal3:"cordillera",puerto:"europe",escaleras:"subsoil-3",[bioDoors.colonos]:bioMap,[bioDoors.originarios]:bioMap},[bioMap]:{[bioExit]:"frontier"},')
one('if(t===pachaMap)return pachaChoose();','if(t===bioMap)return bioEnter(Zt.id);if(JA===bioMap&&t==="frontier"){No(W.x,W.z,0xefc56f,3.2);yS=co("frontier",null,bioReturnNode);return true}if(t===pachaMap)return pachaChoose();')
one('if(t===pachaMap&&!pachaPass)', 'if(t===bioMap&&!bioAllows)return Pe("Entra al Umbral desde el vado del Biobío.")&&false;if(t===pachaMap&&!pachaPass)')
one('let M=a||(t===pachaMap?Ot:', 'let M=a||(t===pachaMap||t===bioMap?Ot:')
one('n=s==="fire"?"sc_volcan":','n=s==="fire"?"sc_volcan":') if False else None
one('/^subsoil-|dungeon-elite/.test(t)?"cave"', '/^subsoil-|dungeon-elite|umbral-biobio/.test(t)?"cave"')
one('if(t.pacha!=null){t.eligible=t.pacha===pachaRun?.stage;return}', 'if(t.bioStep!=null){t.eligible=t.bioStep===bioRun?.next&&bioHero().id===bioRun?.hero;return}if(t.pacha!=null){t.eligible=t.pacha===pachaRun?.stage;return}')
one('Q=ER.get(s.id);if(JA===pachaMap)', '''Q=ER.get(s.id);if(JA===bioMap){const entry=bioRoster.find(x=>x.id===s.id);if(entry){
 const art=we[entry.art],hp=8+entry.step*2;
 Object.assign(c,{bioStep:entry.step,beast:art,spawnX:c.sp.position.x,spawnZ:c.sp.position.z,maxHp:hp,hp:_e.has(s.id)?0:hp,turn:0,stride:0,heading:1,eligible:entry.step===bioRun?.next});
 }}if(JA===pachaMap)''')
one('if(t.pacha!=null){ee(t);t.down=pA;_e.add(t.n.id);return pachaKill(t)}', 'if(t.bioStep!=null){ee(t);t.down=pA;_e.add(t.n.id);return bioLoot(t)}if(t.pacha!=null){ee(t);t.down=pA;_e.add(t.n.id);return pachaKill(t)}')
one('if(re.stage===4){let a=Math.random()<.78?', 'if(re.stage===4){bioWon(re.side);let a=Math.random()<.78?')
one('n267RoyalHorse:[.478,.389,"saddle"],','n267RoyalHorse:[.478,.389,"saddle"],"biobio-corcel":[.478,.389,"saddle"],"biobio-puma":[.515,.399,"low"],')
one('...iI,oR].map(t=>[t.id,t])','''...iI,oR,{...cB.find(m=>m.id==="n267RoyalHorse"),id:"biobio-corcel",name:"Corcel del Biobío · arte provisional",category:"Umbral del Biobío"},{id:"biobio-puma",name:"Puma del Vado · arte provisional",skin:"best_puma",cols:6,rows:7,foot:140,idle:0,walk:1,mountUp:0,mountDown:0,height:4.7,riderHeight:1.9,stride:3.8,color:0xa8bdcb,category:"Umbral del Biobío",artworkFace:1}].map(t=>[t.id,t])''')
one('var nh=new Set([De.dragon.id,','var nh=new Set(["biobio-puma","biobio-corcel",De.dragon.id,')
one('function bS(t){return t==="c"?', 'function bS(t){if(t==="biobio-puma"||t==="biobio-corcel")return t===(NS()==="originarios"?"biobio-puma":"biobio-corcel");return t==="c"?')
one('if(A<0)return!1;if(t==="c"&&Wo()','if(A<0||!bS(t))return!1;if(t==="c"&&Wo()')
one('t.disabled=nh.has(A.id)&&!dA.unlocked(A.id)||Object.values(Mi)', 't.disabled=!bS(A.id)||nh.has(A.id)&&!dA.unlocked(A.id)||Object.values(Mi)')
one('var Ld=[["pirate-dragon",','var Ld=[["biobio-puma","Garras del Vado","quake","patas",[3,13,20,38]],["biobio-corcel","Carga del Biobío","stomp","pezuñas",[3,13,19,38]],["pirate-dragon",')
# Combat observers are in the private QA gate. No arbitrary grants in the route.
one('testPachaApproach:id=>','testBioVictory:()=>bioRound&&{...bioRound},testBioEnemies:()=>Jt.filter(a=>a.bioStep!=null||a.siege).map(a=>({id:a.n.id,hp:a.hp,eligible:a.eligible!==false,bio:a.bioStep})),testBioHit:id=>{const a=Jt.find(b=>b.n.id===id&&(b.bioStep!=null||b.siege));return !!a&&ZE(a,{quiet:true})},testBioRun:()=>bioRun&&{...bioRun},testPachaApproach:id=>')
with out.open("xb") as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())
