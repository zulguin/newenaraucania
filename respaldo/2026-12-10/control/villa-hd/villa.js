/* One village only. Shared, seeded materials; does not alter walk masks, entities or rewards. */
let villaHDActivo=true,villaHDStats=null;
const villaTonos=[0xffecd3,0xe7e8df,0xe8e2d7,0xf5e0cf,0xdbe5e0,0xfaebdb,0xe9e4d2,0xe5eddf];
function villaEs(t){return villaHDActivo&&JA==="europe"&&t===parcelaRelieve;}
function villaPavimento(src){
 const canvas=document.createElement("canvas");canvas.width=canvas.height=256;
 const g=canvas.getContext("2d"),rand=kR(81886);
 g.fillStyle="#535349";g.fillRect(0,0,256,256);
 const end=256;
 for(let r=0;r<8;r++){
   const h=32,y=r*h;
   for(let c=-1;c<9;c++){
     const x=c*32+(r%2)*15,w=32,h0=h-2,v=rand(),warm=Math.floor(rand()*15);
     const pt=[x+1+v*3,y+2,x+w-1,y+h0];
     const [l,t,p,b]=pt;
     g.save();g.beginPath();g.moveTo(l,t+3);g.lineTo(l+3,t+1);g.lineTo(p-3,t);
     g.lineTo(p,t+4);g.lineTo(p-1,b-4);g.lineTo(p-5,b);g.lineTo(l+4,b-1);g.lineTo(l,b-4);g.closePath();
     g.clip();
     const vals=[100+warm+v*22,105+warm*.50+v*23,96+warm*.4+v*21];
     const grad=g.createLinearGradient(l,t,p,b);grad.addColorStop(0,"rgb("+vals.map(z=>Math.round(z+28)).join(",")+")");grad.addColorStop(1,"rgb("+vals.map(z=>Math.round(z-3)).join(",")+")");
     g.fillStyle=grad;g.fillRect(l,t,w,h);
     if(src?.naturalWidth||src?.width){
       g.globalAlpha=.37;const sw=src.width*.38,sh=src.height*.38;g.drawImage(src,rand()*(src.width-sw),rand()*(src.height-sh),sw,sh,l,t,w,h);g.globalAlpha=1;
     }
     g.fillStyle="#aaa17a43";g.fillRect(l+3,t+2,w-7,1.6);
     g.fillStyle="#35332343";g.fillRect(l+2,b-3,w-4,2.2);
     if(rand()<.39){g.strokeStyle="#3d3a3157";g.lineWidth=.62;g.beginPath();g.moveTo(l+11,t);g.lineTo(l+15,t+9);g.lineTo(l+13,t+18);g.stroke();}
     g.restore();
    }
 }
 for(let i=0;i<12;i++){
  const x=rand()*end,y=rand()*end,z=16+rand()*26,shade=g.createRadialGradient(x,y,0,x,y,z);
  shade.addColorStop(0,i%3?"rgba(32,46,49,.15)":"rgba(87,99,53,.24)");shade.addColorStop(1,"#ffffff00");
  g.fillStyle=shade;g.fillRect(x-z,y-z,2*z,2*z);
 }
 const tex=new ce(canvas);tex.wrapS=tex.wrapT=Mn;tex.colorSpace=Ut;tex.needsUpdate=true;
 return new Ht({map:tex,color:0xfff4e5,side:yt,toneMapped:false});
}
function villaBorde(x,z,r){
  // Broken-up curbstones. Leave the entrances where the main paths meet the plaza.
  const rand=kR(811),g=new Yt(),p=[],cl=[],ix=[];
  for(let i=0;i<62;i++){
   const theta=i*Math.PI*2/62, gap=.78+rand()*.13, ux=Math.cos(theta),uz=Math.sin(theta);
   if(xE(x+ux*r,z+uz*r).d<1.92)continue;
   const L=(Math.PI*r*2/62)*gap*.5, h=.15+rand()*.12;
   const shade=new OA([0x897a66,0x97866e,0x8a826f,0xa2957c,0x7b7363][i%5]);
   const base=p.length/3;
   for(const [dr,dw] of [[-h,-L],[-h,L],[h,L],[h,-L]]){
     const X=x+ux*(r+dr)-uz*dw,Z=z+uz*(r+dr)+ux*dw;
     p.push(X,yA(X,Z)+.109,Z);cl.push(shade.r,shade.g,shade.b);
   }
   ix.push(base,base+1,base+2,base,base+2,base+3);
  }
  g.setAttribute("position",new Dt(p,3));g.setAttribute("color",new Dt(cl,3));g.setIndex(ix);
  const edge=new ot(g,new Ht({vertexColors:true,side:yt,toneMapped:false}));
  ht.add(edge); // World-space mesh: don't cull by its origin.
}
function villaSoporte(x,z,plot){
 const contact=new ot(vE,XE);contact.rotation.x=-Math.PI/2;
 contact.scale.set(plot<2?2.45:2.15,1.04,1);contact.position.set(x,yA(x,z)+.079,z+.60);
 ht.add(contact);Ka.push(contact);
}
function villaLuces(a,o,builds){
 let count=0;
 for(let i=0;i<14&&count<4;i++){
  const k=.40+i*Math.PI/7,x=a+6.6*Math.cos(k),z=o+6.6*Math.sin(k);
  if(xE(x,z).d<2.08||builds.some(b=>Math.hypot(b.x-x,b.z-z)<2.17))continue;
  const y=yA(x,z);
  iS(new ba(.26,.2,.26),new Ht({color:0x796d55,toneMapped:false}),x,y+.1,z);
  iS(new ba(.10,1.00,.10),new Ht({color:0x3c3023,toneMapped:false}),x,y+.65,z);
  iS(new ba(.25,.30,.25),new Ht({color:0xf8bc5d,toneMapped:false}),x,y+1.20,z);
  iS(new ba(.33,.07,.33),new Ht({color:0x553a25,toneMapped:false}),x,y+1.40,z);
  count++;
 }
 return count;
}
