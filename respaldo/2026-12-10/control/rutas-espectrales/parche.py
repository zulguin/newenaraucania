from pathlib import Path
from hashlib import sha256
import sys
src,out=map(Path,sys.argv[1:3]);qa='--qa' in sys.argv[3:];raw=src.read_bytes()
assert sha256(raw).hexdigest()==("36bc0965444cb48464f53bcc044c5654ee18cfbf0283e7ec97d214fb3fb99ad8" if qa else "1aa13566ef26347f18eaea8605d8a0ade05c39f3a8ac5fea6f15d8893ab5de79")
s=raw.decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('function BB(t){',Path(__file__).with_name('rutas.js').read_text()+'\nfunction BB(t){')
one('} else {\n     cuv.y-=sin(c+u*4.)*.018*w;\n    }','''} else if(nMountStyle<4.5) {
     cuv.y-=sin(c+u*4.)*.018*w;
    } else if(nMountStyle<5.5) {
     // Cuélebre has a one-frame atlas: move the two wing areas without moving head or saddle.
     float farWing=(1.-smoothstep(.25,.43,u))*smoothstep(.52,.64,v)*(1.-smoothstep(.89,.99,v));
     float nearWing=smoothstep(.69,.86,u)*smoothstep(.31,.42,v)*(1.-smoothstep(.59,.70,v));
     cuv.y-=(farWing*sin(c)+nearWing*sin(c+.54)*.85)*.112*w;
     cuv.x+=(farWing-nearWing)*cos(c)*.026*w;
    } else if(nMountStyle<6.5){
     // Gallop: front/rear suspension and alternating contact stay below the saddle.
     float legs=(1.-smoothstep(.07,.42,v))*smoothstep(.07,.18,u)*(1.-smoothstep(.90,.99,u));
     float beat=sin(c+smoothstep(.34,.69,u)*2.12);
     cuv.x-=legs*(beat*.060+.017*sin(c*2.))*w;
     cuv.y-=legs*(max(0.,beat)*.043+max(0.,-beat)*.009)*w;
    } else {
     // Puma: low bound, rear push then paired front support. Spine moves less than the paws.
     float legs=(1.-smoothstep(.10,.48,v))*smoothstep(.06,.20,u)*(1.-smoothstep(.90,.99,u));
     float stride=sin(c+smoothstep(.38,.66,u)*3.14159);
     cuv.x-=stride*legs*.058*w;
     cuv.y-=legs*max(0.,stride)*.045*w;
     cuv.y-=sin(c*2.)*.010*w*smoothstep(.23,.53,v)*smoothstep(.20,.43,u)*(1.-smoothstep(.62,.83,u));
    }''')
one('let w=Math.hypot(W.x-s,W.z-n),K=Qt,F=Bi();if(jt=On', '''let w=Math.hypot(W.x-s,W.z-n),K=Qt,F=Bi();rutaAndar(F,w,t,pe.mode==="ride");if(jt=On''')
one('else c&&(UA=Y.mountCol%2?1:3);if(JI=', 'else c&&(UA=Y.mountCol%2?1:3);if(!$)UA=rutaAlaFrame(F,ge,UA);rutaPaso.row=UA;if(JI=')
one('oI(Og?{}:F,BE,jt.phase,m,f,pA)+espePoseActual.lift', 'rutaMonturaShader(Og?{}:F,BE,jt.phase,oI(Og?{}:F,BE,jt.phase,m,f,pA))+espePoseActual.lift')
if qa:
 one('testEspectral:(op)=>{','''testRutas:async(op,c={})=>{
 if(!da)return null;
 if(op==="setup"){
  qt.set(0,0,0);at.x=at.y=0;oe.clear();
  if(!await co(c.map,null,null,true))return null;
  const matches=st.filter(n=>c.anchor&&n.id===c.anchor);
  const center=matches[0]??st.find(n=>n.kind==="village")??st[0];
  if(!center)return null;
  const arr=js.map(([a,b])=>[a,b,Math.min(Math.hypot(center.x-a.x,center.z-a.z),Math.hypot(center.x-b.x,center.z-b.z)),Math.hypot(a.x-b.x,a.z-b.z)])
   .filter(row=>row[3]>11).sort((a,b)=>a[2]-b[2]);
  const line=arr[0];if(!line)return null;
  let [a,B]=line;if(Math.hypot(center.x-B.x,center.z-B.z)<Math.hypot(center.x-a.x,center.z-a.z))[a,B]=[B,a];
  const dx=(B.x-a.x)/line[3],dz=(B.z-a.z)/line[3],lead=Math.min(3.4,line[3]*.13);
  W.set(a.x+dx*lead,yA(a.x+dx*lead,a.z+dz*lead),a.z+dz*lead);
  ut.position.copy(W).add(new b(-2.8,7.5,8.6));ni.copy(W).add(new b(0,.95,-1.8));ut.lookAt(ni);Ut===undefined||0;
  dA.award([{id:c.id,name:"Montura QA",kind:"montura",slot:"mount"}]);
  const key="newen:arena:practica-premios:v1",wallet=arenaPremios.load($i);
  if(c.id.startsWith("arena-")&&!wallet.owned.includes(c.id))$i.setItem(key,JSON.stringify({...wallet,owned:[...wallet.owned,c.id]}));
  if(!await oh(c.id))return null;
  return {dir:[dx,dz],zone:JA,segment:line[3],anchor:center.label};
 }
 if(op==="move"){at.x=c.x;at.y=c.z;}
 if(op==="targets"){
  const found=Jt.filter(t=>t.sp&&!t.human&&!t.n.boss);
  if(found.length<2)return null;
  const mat=ut.matrixWorld.elements,dx=St*mat[0],dz=St*mat[2],selected=found.slice(0,2);
  for(const [i,u] of selected.entries()){
   const l=i? -2.3:2.55,x=W.x+dx*l,z=W.z+dz*l;
   u.quest=null;u.eligible=true;u.hp=u.maxHp=12;u.clock=0;u.phase=false;u.sp.position.set(x,yA(x,z),z);
  }
  window.rutaTargets=selected;zE=pA-1;
  return selected.map(x=>x.n.label);
 }
 return {id:Bi().id,zone:JA,face:St,phase:pe.mode,locomotion:{...rutaPaso},wingShader:BE.kind.value,bodyY:VA.position.y,riderY:VA.userData.rider?.position.y,pos:[W.x,W.z],targets:window.rutaTargets?.map(u=>({name:u.n.label,hp:u.hp,locked:espectralEstados.has(u)})),cracks:espectralGrietas.length,fx:espeCapas.map(o=>o.kind)};
 },testEspectral:(op)=>{'''.replace('Ut===undefined||0;',''))
out.write_bytes(s.encode())
