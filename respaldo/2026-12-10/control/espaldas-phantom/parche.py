from pathlib import Path
import sys,json
src=Path(sys.argv[1]).read_text()
def rep(a,b):
 global src
 assert src.count(a)==1, (a[:80],src.count(a))
 src=src.replace(a,b)
cards=[
 dict(id="phantom-pvp",k="aura",name="Aro PvP Phantom",tag="Probador",c="#b296ff",blurb="Aro violeta de runas y fragmentos de luz. Prueba visual sin desbloqueo ni efecto de combate.",previewOnly=True),
 dict(id="phantom-wings",k="back",name="Alas fantasmales",tag="Probador",c="#a2dbff",blurb="Alas de plumas espectrales con aleteo suave. Solo vista previa; no cambian la armadura.",previewOnly=True),
 dict(id="phantom-royal",k="back",name="Capa real estelar",tag="Probador",c="#ffe0a8",blurb="Capa real translúcida de azul nocturno, bordes dorados y estrellas. Solo vista previa.",previewOnly=True)
]
rep('Wc=[{id:"ancestral",k:"armor"', 'Wc=['+','.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in cards)+',{id:"ancestral",k:"armor"')
rep('function VQ(t,A){return A?A.k', 'function VQ(t,A){if(A?.previewOnly)return {aura:A.id,back:"none"};return A?A.k')
rep('function zQ(t,A){return A.k', 'function zQ(t,A){if(A.previewOnly)return false;return A.k')
rep('Ct("skinEquip").disabled=!!X||MA,Ct("skinEquip").textContent=MA?', 'Ct("skinEquip").disabled=!!X||MA||!!f.previewOnly,Ct("skinEquip").textContent=f.previewOnly?"Solo vista previa":MA?')
rep('Ct("skinEquip").onclick=()=>{let O=t();k.lock', 'Ct("skinEquip").onclick=()=>{if(k.previewOnly)return;let O=t();k.lock')
rep('function IK(t){bioClear(', 'function IK(t){if(t?.previewOnly)return;bioClear(')
rep('id="skinAngles" aria-label="Ángulo del aro"','id="skinAngles" aria-label="Ángulo de la pieza de espalda"')
rep('function bc(t,A,e,{low:i=!1,face:a=1,angle:o="game",mounted:s=!1,anchor:n=null}={}){let r=ud[e];','\n'+Path(__file__).with_name("espaldas.js").read_text()+'\nfunction bc(t,A,e,{low:i=!1,face:a=1,angle:o="game",mounted:s=!1,anchor:n=null}={}){if(newenPhantomDraw(t,A,e,{low:i,face:a,angle:o,mounted:s,anchor:n}))return;let r=ud[e];')
dst=Path(sys.argv[2]);dst.write_text(src)
