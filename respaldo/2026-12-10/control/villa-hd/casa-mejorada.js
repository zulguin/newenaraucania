let usarCasaSculta=true;
const partesCasaSculta=/*malla*/[];
// Acabado pintado: altura y relieve dibujados en Canvas, sin sumar geometría.
function texturaSculta(tipo){
 const size=128,c=document.createElement("canvas");c.width=c.height=size;
 const g=c.getContext("2d"), R=kR({teja:725,estuco:531,madera:317,postigo:238,piedra:913,ventana:822,ladrillo:919}[tipo]||531);
 const paint=(style,x=0,y=0,w=128,h=128)=>{g.fillStyle=style;g.fillRect(x,y,w,h);};
 function line(color,w,points){
  g.strokeStyle=color;g.lineWidth=w;g.lineCap="round";g.lineJoin="round";g.beginPath();
  for(let i=0;i<points.length;i++)g[i?"lineTo":"moveTo"](...points[i]);g.stroke();
 }
 function polygon(style, p){
  g.fillStyle=style;g.beginPath();p.forEach(([x,y],i)=>g[i?"lineTo":"moveTo"](x,y));g.closePath();g.fill();
 }
 const grad=(x,y,a,b, stops)=>{const p=g.createLinearGradient(x,y,a,b);stops.forEach(([s,v])=>p.addColorStop(s,v));return p;};
 if(tipo==="teja"){
  paint("#4d2e26");
  const tw=15,th=18;
  for(let y=-th;y<129;y+=th)for(let x=(y/th%2)?-9:0;x<130;x+=tw){
   const d=R(), lx=x+.55,rx=x+14.1,ty=y+.2,by=y+17.9; 
   const base=d<.24?["#69352c","#a6644a","#bf8260","#4a2a25"]:d<.78?["#61372d","#a55e45","#c57f58","#523026"]:["#64382e","#985942","#ab765d","#4c2c22"];
   const roll=grad(lx,y,rx,y,[[0,base[0]],[.28,base[1]],[.48,base[2]],[.73,base[1]],[1,base[3]]]);
   polygon(roll,[[lx+.7,ty],[rx-1.1,ty],[rx,by-3],[rx-1.4,by-1],[x+6,by],[lx,by-2]]);
   line("#2919149c",1.6,[[lx+1,by-2],[x+6.8,by-.7],[rx-.7,by-2.4]]);
   line("#eaa37d5e",.7,[[lx+2,ty+1.5],[x+7,ty+1],[rx-3,ty+1.7]]);
   if(R()<.52)line("#4a2c2755",.7,[[x+5,y+6],[x+4+R()*3,y+11],[x+9,y+13]]);
   if(R()<.21)polygon("#74684742",[[x+2,y+12],[x+5,y+9],[x+9,y+11],[x+10,y+16],[x+4,y+15]]);
  }
  for(let i=0;i<285;i++)paint(i%2?"#ad887533":"#31160b37",R()*128,R()*128,1+R()*1.4,.4+R());
 }else if(tipo==="estuco"){
  paint(grad(0,0,13,128,[[0,"#e7d7b8"],[.14,"#d7c2a2"],[.4,"#ebddbf"],[.71,"#dfc9a6"],[.91,"#c5af8d"],[1,"#a68f72"]]));
  for(let i=0;i<84;i++){
   const x=R()*128,y=R()*128,z=R()*7+2;g.fillStyle=i%3?"#99795714":"#fff2d730";g.beginPath();g.ellipse(x,y,z,z*.53,0,0,Math.PI*2);g.fill();
  }
  for(let i=0;i<640;i++)paint(i%4?"#72564224":"#fff4db69",R()*128,R()*128,.3+R()*1.5,.35+R());
  for(let i=0;i<19;i++){
   const x=R()*128,y=R()*128,w=R()*9+3,h=R()*5+2;
   if(i%2||y>73)line("#8062472f",.55,[[x,y],[x+w*.37,y+h*.1],[x+w*.52,y+h*.65],[x+w*.82,y+h*.74],[x+w,y+h]]);
  }
  // La salpicadura del terreno despega el estuco junto al zócalo.
  for(let i=0;i<36;i++){
   const x=R()*128,y=109+R()*15,h=3+R()*11,w=3+R()*11;
   const color=i%4===0?"#79815b5e":"#926f4e54";
   polygon(color,[[x,y],[x+w*.48,y-h*.24],[x+w,y+h*.36],[x+w*.8,y+h],[x-2,y+h*.74]]);
  }
  for(let i=0;i<5;i++){
   const x=R()*128,y=93+R()*24;
   polygon("#946c526a",[[x,y],[x+8,y-1],[x+12,y+1],[x+9,y+3],[x+2,y+4]]);
   line("#c1a38d78",.65,[[x+1,y-.4],[x+8,y-1],[x+11,y+.3]]);
  }
 }else if(tipo==="madera"||tipo==="postigo"){
  const shutter=tipo==="postigo", vertical=shutter?24:23;
  paint(shutter?"#56604f":"#5a3c29");
  for(let x=-1;x<130;x+=vertical){
   const d=R(), palette=shutter?["#34453c","#626f56","#839077","#4a5c4c"]:["#4c3225",d>.5?"#8e6347":"#79543d",d>.5?"#ac805a":"#91694c","#513525"];
   paint(grad(x,0,x+vertical,0,[[0,palette[0]],[.28,palette[1]],[.51,palette[2]],[.94,palette[3]],[1,palette[0]]]),x,0,vertical,128);
   for(let i=0;i<23;i++){
    const a=x+1+R()*(vertical-2),b=R()*128,m=4+R()*49;
    line(i%3?"#39271c45":"#d6ad7d55",.45+R()*.7,[[a,b],[a+(R()-.5)*5,b+m*.3],[a+R()*2,b+m*.74],[a-.7,b+m]]);
   }
   if(d>.40){
    const kx=x+vertical*.47,ky=21+R()*93;
    g.strokeStyle="#422b2377";g.lineWidth=1.2;g.beginPath();g.ellipse(kx,ky,2.1,5.2,.12,0,Math.PI*2);g.stroke();
   }
  }
  for(const y of [18,102]){
   paint("#2b2726",3,y,121,8);paint("#7d7060",3,y+1,121,1);paint("#241f1c",3,y+6,121,2);
   for(const x of [8,32,61,89,117]){paint("#131413",x,y+2,2,2);paint("#b5a38b",x,y+2,1,1);}
  }
  if(!shutter){
   const x=91,y=68;
   g.strokeStyle="#2e241b";g.lineWidth=5;g.beginPath();g.arc(x,y,6.8,0,Math.PI*2);g.stroke();
   g.strokeStyle="#c0a071";g.lineWidth=2;g.beginPath();g.arc(x,y,6.8,3.3,7.1);g.stroke();
   paint("#6e5940",x-2,y-10,4,3);
  }
  for(let i=0;i<145;i++)paint(shutter?"#eee4c936":"#fee0aa24",R()*128,R()*128,R()*2+.3,R()*2+.25);
 }else if(tipo==="ventana"){
  paint("#483b31");
  paint("#706052",4,3,120,119);
  paint("#342c25",9,9,110,107);
  const flame=g.createRadialGradient(56,75,1,63,65,66);
  flame.addColorStop(0,"#ffe0a2");flame.addColorStop(.35,"#d7965e");flame.addColorStop(.75,"#986048");flame.addColorStop(1,"#43383a");
  paint(flame,13,13,102,101);
  polygon("#f5d8ac46",[[19,14],[37,14],[97,113],[85,113]]);
  polygon("#f2bc864a",[[69,14],[74,14],[106,68],[104,76]]);
  paint("#594032",61,12,7,104);paint("#9a7456",61,13,1,102);paint("#382e25",67,12,2,104);
  paint("#664a39",10,59,109,7);paint("#a07956",12,59,104,1);paint("#433126",12,66,105,1);
  paint("#937b60",4,115,120,5);paint("#4d3b31",4,121,120,3);
  for(let i=0;i<150;i++)paint("#ead9c630",R()*128,R()*128,R()*.8+.35,R()*.7+.6);
 }else{
  const brick=tipo==="ladrillo", ht=brick?16:22, wt=brick?29:33;
  paint(brick?"#938170":"#6a6659");
  for(let y=-ht;y<129;y+=ht)for(let x=y/ht%2?-16:-5;x<130;x+=wt){
   const d=R();const dark=brick?"#79513d":d>.46?"#6d6556":"#7a7364", lit=brick?d>.46?"#b38264":"#ac7558":d>.46?"#9c9481":"#aaa191";
   const p=[[x+2,y+1],[x+wt-3,y+2],[x+wt-1,y+5],[x+wt-2,y+ht-3],[x+wt-5,y+ht-1],[x+2,y+ht-1],[x,y+ht-3],[x+1,y+5]];
   polygon(grad(x,y,x+14,y+ht,[[0,lit],[.72,dark],[1,brick?"#5f4537":"#4d4840"]]),p);
   line(brick?"#d0a48675":"#ded4ad74",.8,[[x+3,y+2],[x+wt-4,y+2],[x+wt-2,y+4]]);
   line("#3d30269c",.75,[[x+2,y+ht-2],[x+wt-5,y+ht-2],[x+wt-2,y+ht-5]]);
   if(d<.28)line("#48372b6f",.6,[[x+7,y+5],[x+8,y+9],[x+13,y+11],[x+14,y+14]]);
  }
  for(let i=0;i<390;i++)paint(i%3?"#352b232a":"#ddd5ae39",R()*128,R()*128,R()*1.8+.4,.6+R());
  if(brick)paint(grad(0,0,0,43,[[0,"#282625ca"],[1,"#35332a00"]]),0,0,128,43);
 }
 const map=new ce(c);map.colorSpace=Ut;map.needsUpdate=true;return map;
}
function casaSculta(gr,x,z,h){
 const w=1.78,d=1.65,at=yA(x,z)-.10;
 const teja=texturaSculta("teja"),piedra=texturaSculta("piedra"),madera=texturaSculta("madera"),postigo=texturaSculta("postigo");
 const named={estuco:texturaSculta("estuco"),tejado:teja,puerta:madera,ventana:texturaSculta("ventana"),chimenea:texturaSculta("ladrillo"),viga:madera,pedestal:piedra,escalon:piedra,postigo1:postigo,postigo2:postigo};
 const mapped=new Set();
 const ref=[];
 for(const [name,pos,norm,idx,tone] of partesCasaSculta){
  const g=new Yt(),verts=[],cols=[],uv=[];
  for(let i=0;i<pos.length;i+=3){
   const a=pos[i],b=pos[i+1],c=pos[i+2],nx=norm[i],ny=norm[i+1],nz=norm[i+2];
   verts.push(x+a*(w/2.75),at+b*(.79*h/4.17),z+c*(d/2.14));
   const light=.69+.31*Math.max(0,nx*-.45+ny*.73+nz*.50);
   const tint=name==="tejado"?[.88,.84,.79]:name==="ventana"?[.88,.87,.78]:name==="estuco"?[.96,.91,.83]:[.84,.82,.78];
   cols.push(...(named[name]?tint:tone).map(v=>v*light));
   const side=Math.abs(nx)>.55, flat=Math.abs(ny)>.92, u=side?c:a;
   if(name==="tejado"){
    uv.push(ny>.3?(c+2.12)/4.24:(a+2.7)/5.4,ny>.3?1-Math.abs(a)/2.7:(b-2.72)/1.22);
   }else if(name==="ventana"){
    uv.push(side?(c-1.835)/.06:(a-.83)/.84,(b-1.26)/.68);
   }else if(name==="puerta"){
    uv.push(side?(c-1.83)/.07:(a+1.155)/.95,(b-.2)/1.72);
   }else if(name==="postigo1"||name==="postigo2"){
    const lo=pos.filter((_,k)=>k%3===0).reduce((m,v)=>Math.min(m,v),Infinity);
    uv.push(side?(c-1.85)/.08:(a-lo)/.24,(b-1.23)/.73);
   }else if(name==="chimenea"){
    uv.push(side?(c+.95)/.5:(a-.87)/.5,(b-3.11)/1.06);
   }else if(name==="estuco"){
    uv.push(side?(c+1.85)/3.7:(a+2.45)/4.9,flat?(c+1.85)/3.7:(b-.2)/2.56);
   }else if(name==="viga"){
    uv.push((a+2.48)/4.96,(b-2.60)/.16);
   }else{
    uv.push(side?(c+2.1)/4.2:(a+2.75)/5.5,flat?(c+2.14)/4.28:(b%1)*3.2);
   }
  }
  g.setAttribute("position",new Dt(verts,3));g.setAttribute("uv",new Dt(uv,2));g.setAttribute("color",new Dt(cols,3));g.setIndex(idx);
  const map=named[name]||null;
  let mat=new Ht({map,vertexColors:true,side:yt,toneMapped:false});
  if(name==="tejado"){
   const stucco=new Ht({map:named.estuco,vertexColors:true,side:yt,toneMapped:false});
   let mPrev=-1, start=0;
   for(let k=0;k<idx.length;k+=3){
    const group=Math.abs(norm[idx[k]*3+1])>.22?0:1;
    if(group!==mPrev){if(k)g.addGroup(start,k-start,mPrev);mPrev=group;start=k;}
   }
   g.addGroup(start,idx.length-start,mPrev);const list=[mat,stucco];list.dispose=()=>{for(const m of list)m.dispose();};mat=list;
  }
  const mesh=new ot(g,mat);
  if(map&&!mapped.has(map)){mesh.userData.disposable=map;mapped.add(map);}
  ht.add(mesh);ref.push(mesh);
 }
 casaRelieve={x,z,w,d,faces:116,source:"Sculta"};
 return true;
}
