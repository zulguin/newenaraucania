import argparse, hashlib
from pathlib import Path

p=argparse.ArgumentParser()
p.add_argument('source',type=Path)
p.add_argument('output',type=Path)
p.add_argument('--keep-marker',action='store_true')
a=p.parse_args()
s=a.source.read_text(encoding='utf-8')
def one(old,new):
    if s.count(old)!=1:
        raise ValueError((old[:100],s.count(old)))
    global_replace(old,new)
def global_replace(old,new):
    global s
    s=s.replace(old,new,1)
if not a.keep_marker:
    one('newen-integrada-iconos-hud-camaras-317.18.367','newen-rumbo-atlas-317.18.368')
one('function Ip(){return ui||eA||it||Te?', '''const atlasPropio={english_f:[0,"rear_0"],m_h:[1,"rear_1"],b_f:[2,"rear_2"]};
let espaldaPropia=null,espaldaSolicitud=0,rumboDD=null;
async function cargarEspaldaPropia(id){
 const ticket=++espaldaSolicitud,ref=atlasPropio[id];
 if(espaldaPropia?.id===id)return;
 if(espaldaPropia){espaldaPropia.pie.dispose();espaldaPropia.jinete.dispose();espaldaPropia=null;}
 if(!ref)return;
 const [pie,jinete]=await Promise.all([Lg(ref[1]),Lg("rider_back_"+ref[0])]);
 if(ticket!==espaldaSolicitud||Pt().id!==id)return;
 const clonar=tex=>{const out=tex.clone();out.generateMipmaps=false;out.minFilter=et;out.needsUpdate=true;return out};
 espaldaPropia={id,pie:clonar(pie),jinete:clonar(jinete)};
}
function rumboDetras(v){return v==="espalda"||v==="diagonal posterior";}
function anguloRumbo(v){
 return rumboDetras(v)?"back":v==="frente"?"front":v.startsWith("diagonal")?"diagonal":"game";
}
function espaldaBaseVisible(id,row){
 if(eA||it||_i||row===2||espaldaPropia?.id!==id)return false;
 const look=Pt();
 return !look.skin&&!Object.values(look.slots||{}).some(Boolean)&&
        !Object.values(look.cosmetics||{}).some(Boolean)&&
        !Object.values(bioEquipped).some(Boolean)&&!Qa&&!ji;
}
function Ip(){return ui||eA||it||Te?''')
one('Oo(),EK(A),await bioSyncHero(),Cp?.refresh(),!0)', 'Oo(),EK(A),await bioSyncHero(),await cargarEspaldaPropia(A),Cp?.refresh(),!0)')
one('pe.face=vt.face,gB(pe,!Qt)?','pe.face=vt.face,gB(pe,!Qt)?')
one('idleFace:It.side,onFoot:pe.mode==="foot",softHorse:caballoPulido(Bi())','idleFace:It.side,onFoot:false,softHorse:pe.mode==="ride"&&caballoPulido(Bi())')
old='pe.mode!=="foot"&&(St=vt.face);let H=pe.mode!=="foot"?vt.view==="espalda"||vt.view==="diagonal posterior":It.rear&&(Ot==="body_b_f"||!!parcelaRelieve&&["body_english_f","body_m_h"].includes(Ot)),y=(vistaRelieve=H?"espalda":"frente o perfil",H?Fg:Pn),L=H&&It.row===2?2:It.row,x=H?6:5,V=It.col;Rs(y,8,x,V,L,St);'
new='''(!eA&&!it&&!_i)&&(St=vt.face,It.side=St,It.rear=rumboDetras(vt.view));let H=rumboDetras(vt.view),propia=H&&espaldaBaseVisible(G,It.row),y=(vistaRelieve=propia?"espalda":"frente o perfil",propia?espaldaPropia.pie:Pn),L=It.row,x=propia?6:5,V=It.col;Rs(y,8,x,V,L,St);
 rumboDD={id:G,view:vt.view,face:St,asset:propia?atlasPropio[G][1]:null,riderAsset:null,sprite:null,mount:Bi().id,dx:j,dz:z};
'''
one(old,new)
one('let tA=VA.userData.rider,LA=Y.seated&&F.stance!=="stand",lA=LA?H?kE:SE:y,nA=PQ(F,Y,vt,m,C,ge,$);','let tA=VA.userData.rider,LA=Y.seated&&F.stance!=="stand",lA=y,nA=PQ(F,Y,vt,m,C,ge,$);')
one('angle:vt.view==="espalda"?"back":vt.view==="frente"?"front":vt.view?.startsWith("diagonal")?"diagonal":"game"', 'angle:anguloRumbo(vt.view)')
one('if(QA){if(tA.material.map=QA,', '''if(propia&&Y.phase==="ride"){
 const back=LA?espaldaPropia.jinete:espaldaPropia.pie,frame=c?1:0;
 Rs(back,8,6,V,frame,St);tA.material.map=back;
 tA.scale.set(LA?1.78:2.18,LA?1.48:2.7,1);
 tA.center.set(.5,LA?.035:.08);
 if(VA.userData.farRider)VA.userData.farRider.visible=false;
 if(VA.userData.legs)VA.userData.legs.visible=false;
 rumboDD.riderAsset=LA?"rider_back_"+atlasPropio[G][0]:atlasPropio[G][1];rumboDD.sprite="propio";
 }else if(QA){rumboDD.sprite="capas-"+G;if(tA.material.map=QA,''')
a0=s.index('}else if(LA){if(!VA.userData.legs){')
a1=s.index('}else{jt.events.includes("aterrizar")',a0)
s=s[:a0]+'''}else{tA.visible=false;if(VA.userData.legs)VA.userData.legs.visible=false;if(VA.userData.farRider)VA.userData.farRider.visible=false;}'''+s[a1:]
one('weaponOverride:d,lookMotion:D});VA.material.map=parcelaRelieve&&H&&["body_english_f","body_m_h"].includes(Ot)&&!Object.values(bioEquipped).some(Boolean)?y:$||y', 'weaponOverride:d,lookMotion:D,angle:anguloRumbo(vt.view)});VA.material.map=propia?y:$||y,rumboDD.sprite=propia?"propio":$?"capas-"+G:null')
one('VA.scale.set((H?2.01:2.25)*(($?.image.width||256)/256),2.8,1),VA.center.set(.5,$?.058:H?.08:.115)','VA.scale.set(propia?2.01:2.25*(($?.image.width||256)/256),2.8,1),VA.center.set(.5,propia?.08:$?.058:.115)')
one('Ye.aura?newenAngle:""].join("/")','newenAngle].join("/")')
one('testRelieveSitio:(which)=>', '''testRumbo:()=>rumboDD?{...rumboDD,faceMount:YE,artwork:JI,turn:vt.turn,qt:Qt,mounting:jt.phase}:null,testRumboInput:(dx,dz)=>{at.x=dx;at.y=dz;return true},testRelieveSitio:(which)=>''')
with a.output.open('xb') as f:
    f.write(s.encode('utf-8'))
print(hashlib.sha256(a.output.read_bytes()).hexdigest())
