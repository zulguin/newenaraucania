"""Opt-in local test wear. Contents are temporary, never written into player save or net state."""
from pathlib import Path
import sys
f=Path(sys.argv[1]);out=Path(sys.argv[2]);s=f.read_text()
def edit(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
edit('const phantomStyles=new Set(', 'const phantomLive=new Map();\nconst phantomStyles=new Set(')
edit('function IK(t){if(t?.previewOnly)return;bioClear(', '''function IK(t){if(t?.previewOnly){
  const h=Pt().id;if(!phantomStyles.has(t.id))return;
  if(phantomLive.get(h)===t.id)phantomLive.delete(h);else phantomLive.set(h,t.id);
  Wn="";return;
 }bioClear(''')
edit('Ct("skinEquip").disabled=!!X||MA||!!f.previewOnly,Ct("skinEquip").textContent=f.previewOnly?"Solo vista previa":MA?',
     'Ct("skinEquip").disabled=f.previewOnly?!1:!!X||MA,Ct("skinEquip").textContent=f.previewOnly?(phantomLive.get(le)===f.id?"Quitar prueba":"Probar puesto"):MA?')
edit('Ct("skinEquip").onclick=()=>{if(k.previewOnly)return;let O=t();',
     'Ct("skinEquip").onclick=()=>{if(k.previewOnly){e(k);B=!1;L();Ct("skinStatus").textContent=phantomLive.get(le)===k.id?"Prueba activa en el personaje de esta sesión. No se guarda.":"Prueba quitada.";return}let O=t();')
edit('let l=c=>Math.round(c),g=a&&a.progress>.008?', 'let phantomBack=phantomLive.get(le)||"",l=c=>Math.round(c),g=a&&a.progress>.008?')
edit('Ye.aura?Math.floor(n*(s?9:15)):0,newenAngle].join("/")', 'Ye.aura||phantomBack?Math.floor(n*(s?9:15)):0,newenAngle,phantomBack].join("/")')
edit('lookMotion:E,options:{angle:newenAngle}};Ca.clearRect', 'lookMotion:E,options:{angle:newenAngle,...phantomBack?{aura:phantomBack,back:"none"}:{}}};Ca.clearRect')
edit('Prueba visual sin desbloqueo ni efecto de combate.', 'Pruébalo puesto en esta sesión, sin desbloqueo ni efecto de combate.')
edit('Solo vista previa; no cambian la armadura.', 'Pruébalas puestas sin cambiar la armadura.')
edit('estrellas. Solo vista previa.', 'estrellas. Pruébala puesta en esta sesión.')
if '--qa' in sys.argv:
 edit('testFamiliaArma:(op)=>', '''testPhantomLive:()=>({wear:phantomLive.get(le)||null,look:Pt(),cache:Wn, saved:$i.getItem(ek)}),testFamiliaArma:(op)=>''')
out.write_text(s)
