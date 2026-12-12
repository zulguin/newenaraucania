from pathlib import Path
import sys
src=Path(sys.argv[1])
out=Path(sys.argv[2])
s=src.read_text()
def replace(old,new):
 global s
 assert s.count(old)==1,(old[:180],s.count(old))
 s=s.replace(old,new,1)

# Mounted views share a single presentation heading. The original movement, camera,
# movement restrictions and attack state machine remain untouched.
replace('let $=!!(!Y.busy&&H&&YI[F.id]&&jI.has(F.id)),gA=$?YI[F.id]:F,rA=$?jI.get(F.id):Hg;VA.material.map=rA;',
'''let $=!!(!Y.busy&&H&&propia&&YI[F.id]&&jI.has(F.id)),gA=$?YI[F.id]:F,rA=$?jI.get(F.id):Hg;
const vistaJinete=$?vt.view:"perfil",orientacionJinete={view:vistaJinete,face:vt.face,turn:vt.turn};
VA.material.map=rA;''')
replace('kA=$?1:vt.view==="espalda"||vt.view==="frente"?.67:vt.view.startsWith("diagonal")?.86:1;VA.scale.set(N*(1-.13*vt.turn)*kA,bA*Y.mountScaleY,1)',
        'kA=1;VA.scale.set(N*kA,bA*Y.mountScaleY,1)')
replace('let tA=VA.userData.rider,LA=Y.seated&&F.stance!=="stand",lA=y,nA=PQ(F,Y,vt,m,C,ge,$);',
        'let tA=VA.userData.rider,LA=Y.seated&&F.stance!=="stand",lA=$?y:Pn,nA=PQ(F,Y,orientacionJinete,m,C,ge,$);rumboDD.mountedDrawView=vistaJinete;')
replace('const profile=vt.view==="perfil"?1:vt.view?.startsWith("diagonal")?.82:.6;',
        'const profile=vistaJinete==="perfil"?1:vistaJinete?.startsWith("diagonal")?.82:.6;')
replace('anguloRumbo(vt.view),low:tt<40,t:pA,weaponOverride:d,lookMotion:Y.busy?null:D});if(propia&&Y.phase==="ride")',
        'anguloRumbo(vistaJinete),low:tt<40,t:pA,weaponOverride:d,lookMotion:Y.busy?null:D});if($&&propia&&Y.phase==="ride")')
replace('face:St,view:vt.view,height:t,width:VA.scale.x||t,',
        'face:St,view:Og?vt.view:"perfil",height:t,width:VA.scale.x||t,')
replace('n=t.cols===1?r:0','n=t.cols===1?r:0') if False else None
# Single-sheet mounts keep their silhouette, rather than stretching limbs/wings
# from changing UV coordinates. Existing multi-frame mount art and saddle bob remain.
replace('A.kind.value=t.cols===1?r:0,A.phase.value=a',
        'A.kind.value=t.cols===1&&!t.mountDetail?r:0,A.phase.value=a')

# Keep a small, readable world-projected cue even in low-effects mode, where the
# full attack renderer intentionally suppresses expensive particles.
replace('function tp(){',
'''const montadaCues=[];
let montadaLienzo=null;
function montadaClave(estado,fase,origen,destino,color,area=false){
 if(!origen||!destino||![origen.x,origen.y,origen.z,destino.x,destino.y,destino.z].every(Number.isFinite))return;
 const pos=p=>({x:p.x,y:p.y,z:p.z});
 const time=fase==="impacto"?.29:Math.min(.76,Math.max(.25,Number(estado.longitud)||.38));
 montadaCues.push({fase,origen:pos(origen),destino:pos(destino),color:"#"+(color>>>0).toString(16).padStart(6,"0").slice(-6),area,time,start:pA,scene:JA});
 if(montadaCues.length>3)montadaCues.shift();
}
function montadaTrazo(){
 for(let i=montadaCues.length-1;i>=0;i--)if(montadaCues[i].scene!==JA||pA-montadaCues[i].start>=montadaCues[i].time)montadaCues.splice(i,1);
 if(!montadaCues.length){
  if(montadaLienzo&&!montadaLienzo.hidden)montadaLienzo.hidden=true;
  return;
 }
 if(!montadaLienzo){
  montadaLienzo=document.createElement("canvas");
  montadaLienzo.id="newenFxMontado";
  montadaLienzo.setAttribute("aria-hidden","true");
  montadaLienzo.style.cssText="position:fixed;pointer-events:none;z-index:3;left:0;top:0";
  document.body.append(montadaLienzo);
 }
 const rect=ho.domElement.getBoundingClientRect(),w=Math.round(rect.width),h=Math.round(rect.height);
 if(w<2||h<2)return;
 const canvas=montadaLienzo;
 if(canvas.width!==w||canvas.height!==h){
  canvas.width=w;canvas.height=h;
  canvas.style.width=w+"px";canvas.style.height=h+"px";
 }
 if(canvas.style.left!==rect.left+"px")canvas.style.left=rect.left+"px";
 if(canvas.style.top!==rect.top+"px")canvas.style.top=rect.top+"px";
 const c=canvas.getContext("2d");
 c.clearRect(0,0,w,h);
 if(canvas.hidden)canvas.hidden=false;
 for(const o of montadaCues){
  const f=Math.max(0,Math.min(1,(pA-o.start)/o.time)),a=1-f;
  const [x,y]=poderAnchor(o.origen.x,o.origen.y,o.origen.z,rect),[X,Y]=poderAnchor(o.destino.x,o.destino.y,o.destino.z,rect);
  if(![x,y,X,Y].every(Number.isFinite))continue;
  if(o.fase==="lanzamiento"&&!o.area&&Math.hypot(X-x,Y-y)>14){
   const front=Math.min(1,.19+f*1.07),tail=Math.max(0,front-.28),dx=X-x,dy=Y-y;
   poderLinea(c,x+dx*tail,y+dy*tail,x+dx*front,y+dy*front,o.color,5,Math.max(.25,a*.8));
   poderLinea(c,x+dx*(tail+.035),y+dy*(tail+.035),x+dx*front,y+dy*front,"#fff2ce",1.7,Math.max(.19,a*.87));
  }else{
   const R=(o.area?20:10)*(1+f);
   c.globalAlpha=a*.88;c.strokeStyle=o.color;c.lineWidth=3.2;c.beginPath();c.ellipse(X,Y,R,R*(o.area?.45:.78),0,0,2*Math.PI);c.stroke();
   c.globalAlpha=a*.61;c.strokeStyle="#fff2ce";c.lineWidth=1.1;c.beginPath();c.ellipse(X,Y,R*.68,R*(o.area?.28:.47),0,0,2*Math.PI);c.stroke();
  }
 }
 c.globalAlpha=1;
}
function tp(){''')
replace('eh.push({phase:i.phase,x:i.point.x,y:i.point.y,z:i.point.z,socket:i.origin.socket}),i.phase==="impacto"){',
'''eh.push({phase:i.phase,x:i.point.x,y:i.point.y,z:i.point.z,socket:i.origin.socket}),i.phase==="impacto"){''') if False else None
replace('if(!Rt.state().on){if(i.phase==="lanzamiento"){',
        '''if(i.phase==="lanzamiento"||i.phase==="impacto")montadaClave({longitud:i.profile.impact-i.profile.release},i.phase,i.origin,i.target||i.point,e.color,["patas","pezuñas","suelo"].includes(i.origin.socket));
if(!Rt.state().on){if(i.phase==="lanzamiento"){''')
replace('let a=VA.userData.rider?.visible?VA.userData.rider.position:W,o=ut.matrixWorld.elements,',
        'let a=Qt&&VA.userData.rider?.visible?VA.userData.rider.position:W,o=ut.matrixWorld.elements,')
# Avoid using an unmounted character origin as the represented hand. Existing class
# FX still render when enabled; the cue is also triggered when they are reduced.
replace('const plan=habilidadDiseno(e,W,l,St,eA?.me);if(plan)l=plan.castPoint;return Mt={plan,move:e,slot:t,',
        'const plan=habilidadDiseno(e,W,l,St,eA?.me);if(plan)l=plan.castPoint;return Mt={plan,move:e,montada:Qt,slot:t,')
replace('let p=e.healing?l:{...a,y:g?a.y+.3:Math.max(a.y+.2,i.y-.7)};',
        'if(t.montada&&Qt){t.montadaOrigen={...l};Be.visualOrigin={...l};}let p=e.healing?l:{...a,y:g?a.y+.3:Math.max(a.y+.2,i.y-.7)};')
replace('}switch(e.mechanic){case"line":case"wave":',
        '''}
if(t.montada&&Qt){
 const root=VA.userData.rider?.visible?VA.userData.rider.position:W;
 const matrix=ut.matrixWorld.elements;
 const from=t.montadaOrigen||{x:root.x+matrix[0]*s*.31,y:root.y+.94,z:root.z+matrix[2]*s*.31};
 const local=e.healing&&!e.perfil?.hybrid;
 const dest=local?{x:root.x,y:root.y+.52,z:root.z}:a;
 t.montadaOrigen=from;
 montadaClave({longitud:e.impact-e.release},"lanzamiento",from,dest,e.color,local||e.mechanic==="area");
}
switch(e.mechanic){case"line":case"wave":''')
replace('if(!t.impact&&A>=e.impact){poderBeat(t,"impact"),',
        '''if(!t.impact&&A>=e.impact){if(t.montada&&Qt)montadaClave({},"impacto",t.montadaOrigen||i,a,e.color,e.mechanic==="heal"||e.mechanic==="area");poderBeat(t,"impact"),''')
replace('ho.render(te,ut),poderPintar(),habilidadPinta(),oleadaVisualFrame()',
        'ho.render(te,ut),montadaTrazo(),poderPintar(),habilidadPinta(),oleadaVisualFrame()')
out.write_text(s)
