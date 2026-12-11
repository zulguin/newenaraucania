let usarCasaSculta=true;
const partesCasaSculta=/*malla*/[];
function texturaSculta(tipo){
 const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d"),rand=kR(tipo==="teja"?725:531);
 if(tipo==="teja"){
   g.fillStyle="#a8937b";g.fillRect(0,0,128,128);
   for(let y=0;y<128;y+=14)for(let x=-(y%28===0?0:6);x<128;x+=12){
     const z=152+Math.floor(rand()*44);g.fillStyle="rgb("+z+","+Math.round(z*.84)+","+Math.round(z*.7)+")";
     g.fillRect(x,y,11,13);g.fillStyle="#27170a44";g.fillRect(x,y+11,11,2);g.fillStyle="#ffffff21";g.fillRect(x+1,y+1,2,10);
   }
 }else{
   g.fillStyle=tipo==="estuco"?"#f8eed9":"#d8bb91";g.fillRect(0,0,128,128);
   for(let i=0;i<420;i++){
     const a=rand()*.16+.025;
     g.fillStyle=i%2?"rgba(110,83,55,"+a+")":"rgba(255,246,219,"+a+")";
     g.fillRect(rand()*128,rand()*128,1+rand()*3,1+rand()*3);
   }
   if(tipo==="madera")for(let x=5;x<128;x+=14){g.fillStyle="#6a4c35a0";g.fillRect(x,0,1,128);g.fillStyle="#f2d2a833";g.fillRect(x+1,0,1,128);}
 }
 const t=new ce(c);t.colorSpace=Ut;t.needsUpdate=true;return t;
}
function casaSculta(gr,x,z,h){
 const w=1.78,d=1.65,at=yA(x,z)-.10;
 const named={estuco:texturaSculta("estuco"),tejado:texturaSculta("teja"),puerta:texturaSculta("madera")};
 const ref=[];
 for(const [name,pos,norm,idx,tone] of partesCasaSculta){
  const g=new Yt(),verts=[],cols=[],uv=[];
  for(let i=0;i<pos.length;i+=3){
   const a=pos[i],b=pos[i+1],c=pos[i+2],nx=norm[i],ny=norm[i+1],nz=norm[i+2];
   verts.push(x+a*(w/2.75),at+b*(.79*h/4.17),z+c*(d/2.14));
   const light=.69+.31*Math.max(0,nx*-.45+ny*.73+nz*.50);
   cols.push(...tone.map(v=>v*light));
   uv.push(Math.abs(nx)>.55?c*.23+.5:a*.19+.5,name==="tejado"?c*.23+.5:b*.29);
  }
  g.setAttribute("position",new Dt(verts,3));g.setAttribute("uv",new Dt(uv,2));g.setAttribute("color",new Dt(cols,3));g.setIndex(idx);
  const map=named[name]||null;
  const mesh=new ot(g,new Ht({map,vertexColors:true,side:yt,toneMapped:false}));
  if(map)mesh.userData.disposable=map;
  ht.add(mesh);ref.push(mesh);
 }
 casaRelieve={x,z,w,d,faces:116,source:"Sculta"};
 return true;
}
