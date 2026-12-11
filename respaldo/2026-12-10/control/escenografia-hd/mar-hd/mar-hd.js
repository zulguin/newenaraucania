// Ruinas Bajo el Mar: ventana de la ruina, tiburón y conchas. Solo escena local.
function marHDTexture(kind){
 const key="mar-hd-"+kind;
 if(arenaBioCache.has(key))return arenaBioCache.get(key);
 const c=arenaBioCanvas(kind==="shell"?256:512,256),p=c.getContext("2d"),rng=arenaBioRng(9018);
 const oval=(x,y,rx,ry,col)=>arenaBioOval(p,x,y,rx,ry,col),line=(ps,col,w)=>arenaBioLine(p,ps,col,w);
 function grad(x,y,x2,y2,stops){const g=p.createLinearGradient(x,y,x2,y2);for(const [a,b] of stops)g.addColorStop(a,b);return g;}
 const path=(d,f,s,w=1)=>{const pp=new Path2D(d);if(f){p.fillStyle=f;p.fill(pp);}if(s){p.lineWidth=w;p.strokeStyle=s;p.stroke(pp);}};
 if(kind==="water"||kind==="glass"){
  const shape="M 8 244 Q 13 135 68 87 Q 148 18 258 20 Q 383 20 450 87 Q 502 142 504 244 Q 391 253 255 252 Q 112 252 8 244 Z";
  if(kind==="water"){
   path(shape,grad(0,20,0,248,[[0,"#2d6471f8"],[.28,"#1a4f61f9"],[.8,"#16304bf9"],[1,"#0d1d30f3"]]));
   p.save();p.clip(new Path2D(shape));
   for(let i=0;i<16;i++){
    const x=i*36+8, out=x-145+i*4;
    path(`M ${x} 1 L ${x+7+rng()*24} 1 L ${out+123} 241 L ${out} 241 Z`,grad(0,16,0,220,[[0,"#b0ffed29"],[.34,"#a0eaff18"],[1,"#62f3e200"]]));
   }
   for(let i=0;i<105;i++){const x=rng()*512,y=44+rng()*201,r=.3+rng()*2;oval(x,y,r,r*.72,i%3?"#8ec8cb30":"#aacbc431");}
   p.restore();
  }else{
   path(shape,grad(0,12,0,254,[[0,"#94fff071"],[.24,"#7fe9d52d"],[.52,"#70d6db0a"],[.82,"#367aa420"],[1,"#60dadf4f"]]),"#0c2b40cf",11);
   path(shape,null,"#69c8cb95",3.4);
   path("M 24 234 Q 29 136 77 96 Q 146 41 222 33 M 285 34 Q 368 43 432 95 Q 474 130 487 222",null,"#b5fee36e",1.7);
   path("M 35 229 Q 78 221 118 237 M 391 238 Q 447 224 480 230",null,"#79e7d975",2.2);
   for(let i=0;i<18;i++){
    const x=23+i*26,y=243+Math.sin(i*.65)*2;
    line([[x,y],[x+19,y-1]],i%3?"#659e9ea4":"#a6c9b8",3+rng()*2);
   }
  }
 }else if(kind==="shark"){
  const hi=grad(0,50,0,210,[[0,"#133140"],[.32,"#215461"],[.57,"#528d91"],[.76,"#a9d9c9"],[1,"#427c85"]]);
  const silhouette="M 37 154 Q 42 132 100 120 Q 154 104 205 106 Q 224 54 260 35 Q 253 69 276 106 Q 355 118 388 136 C 407 134 422 88 459 70 Q 442 112 431 140 Q 440 177 466 190 Q 421 181 389 157 Q 338 176 248 181 Q 241 198 269 222 Q 226 225 194 186 Q 132 185 80 169 Q 45 168 37 154 Z";
  path(silhouette,hi,"#143c50",3.4);
  path("M 40 156 Q 87 153 131 139 Q 187 128 232 133 Q 320 141 388 145 Q 411 141 436 105 Q 419 141 393 151 Q 329 167 269 164 Q 217 158 194 174 Q 104 178 45 161 Z","#85b9b243");
  path("M 195 181 Q 219 190 258 211 Q 244 198 237 174 Q 213 164 195 170 Z",grad(195,159,257,219,[[0,"#30606b"],[1,"#163b52"]]),"#326270",1.5);
  path("M 66 157 Q 94 160 123 150 Q 112 163 72 162 Z","#193c4dcb");
  for(let i=0;i<4;i++)path(`M ${153+i*8} 137 q 3 9 -2 17`,null,"#1a4356",2.2);
  oval(96,137,5,3.7,"#092432");oval(95,136.1,1.1,.9,"#b6dec9");
  p.save();p.clip(new Path2D(silhouette));
  for(let i=0;i<145;i++)oval(56+rng()*369,99+rng()*119,.6+rng()*2.1,.3+rng()*.55,i%5?"#b7e6d021":"#103f5526");
  p.restore();
 }else if(kind==="crack"){
  const lines=[[[258,127],[230,116],[212,89],[184,76],[175,54]],[[258,127],[267,98],[261,72],[292,50],[306,25]],[[258,127],[284,136],[310,121],[344,129],[371,111],[407,117]],[[258,127],[247,153],[244,190],[223,214],[226,248]],[[258,127],[236,134],[195,130],[170,150],[125,146],[98,156]],[[258,127],[270,147],[292,155],[322,187],[335,216]],[[212,89],[204,62],[223,42]],[[261,72],[247,61],[233,57]],[[310,121],[324,100],[357,90]],[[292,155],[314,160],[337,157],[367,172]],[[244,190],[270,209],[283,243]],[[195,130],[167,107],[154,94]],[[170,150],[155,172],[127,187]]];
  for(const a of lines){line(a.map(([x,y])=>[x+1.1,y+2]),"#163b54b8",3.2);line(a,"#a1dbe1cb",2.1);line(a.map(([x,y])=>[x-.65,y-.7]),"#e4ffeee8",.8);}
  oval(258,127,8,5,"#d2fff17a");oval(258,127,3,2,"#effff8ae");
 }else{
  for(const [x,y,k,rot,h] of [[125,140,1,-.18,23],[175,172,.54,.32,149],[74,164,.62,-.49,5]]){
   p.save();p.translate(x,y);p.rotate(rot);p.scale(k,k);
   oval(0,19,63,15,"#10242e88");
   const rim=grad(0,-82,0,25,[[0,`hsl(${h} 52% 76%)`],[.43,`hsl(${h} 37% 57%)`],[1,`hsl(${h+9} 30% 29%)`]]);
   path("M -57 -19 Q -43 -68 -10 -79 Q 26 -86 56 -35 Q 63 -21 46 -2 Q 21 20 2 26 Q -16 28 -40 12 Q -62 -4 -57 -19 Z",rim,"#2b4549",2.8);
   for(let i=0;i<11;i++){
    const t=(i-5)*.24,rx=Math.sin(t)*57,ry=-12-Math.cos(t)*63;
    const ps=[[i-5,23],[rx*.38,4],[rx*.80,ry*.55],[rx,ry]];
    line(ps,"#473b3b9f",2.8);line(ps.map(([x,y])=>[x+2,y-1]),"#f0c9a8bc",1.55);
   }
   path("M -53 -14 Q -47 -35 -13 -49 Q 25 -59 53 -24 M -46 0 Q -17 -26 5 -29 Q 30 -25 48 -3",null,"#ffe0ba54",2.3);
   for(let i=0;i<45;i++){const x=(rng()-.5)*80,y=-55+rng()*65;if(Math.abs(x)<30+(-y)*.16)oval(x,y,.5+rng(),.35,"#edd9bc7f");}
   p.restore();
  }
 }
 const tex=new ce(c);tex.colorSpace=Ut;arenaBioCache.set(key,tex);return tex;
}
function marHDStart(a){
 if(!a.ruinaMar)return;
 const cx=a.x+a.rx*1.16,z=a.z-a.rz*.34, y=yA(cx,z)+1.29,w=a.rx*1.00,h=3.25;
 const make=(kind,width,height,x,baseY,depth,order,opacity=1)=>{
  const m=new Ht({map:marHDTexture(kind),opacity,transparent:true,depthWrite:false,alphaTest:.025,side:yt,toneMapped:false});
  const mesh=arenaBioMesh(a,new ot(new Ii(width,height),m));
  mesh.position.set(x,baseY,depth);mesh.renderOrder=order;return mesh;
 };
 const water=make("water",w,h,cx,y,z-.09,-5);
 const shark=make("shark",w*.80,h*.84,cx,y+.01,z-.04,-4);
 const glass=make("glass",w,h,cx,y,z,-3);
 const crack=make("crack",w,h,cx,y,z+.03,-2);crack.visible=false;
 for(const o of [water,shark,glass,crack])o.rotation.y=-.44;
 // Dos pequeños grupos de conchas, a ras de losas y sin collider.
 for(const [u,v,k,rot] of [[-.41,.34,1.27,.18],[.44,.30,1.29,-.35],[-.49,-.41,1.02,.39]]){
  const x=a.x+a.rx*u,d=a.z+a.rz*v;
  const m=make("shell",k*1.66,k*1.27,x,yA(x,d)+k*.50,d,8);
  m.rotation.set(-.52,rot,rot*.20);
 }
 a.marHD={cx,z,y,w,water,shark,glass,crack,amount:0,near:false};
}
function marHDTick(a){
 const s=a.marHD;if(!s)return;
 const p=a.me?.sp.position;if(!p)return;
 const motion=!arenaBioReduced.matches&&Rt.state().on;
 const secs=motion?pA:0;
 // El quiebre sólo es una lectura visual de la distancia del jugador local.
 s.near=Math.abs(p.x-s.cx)<s.w*.68&&Math.abs(p.z-s.z)<3.18;
 const target=s.near?1:0,blend=motion?.095:1;
 s.amount+=(target-s.amount)*blend;
 s.shark.position.x=s.cx+Math.sin(secs*.76-.48)*s.w*(motion&&s.near?.14:.11);
 s.shark.position.y=s.y-.06+Math.sin(secs*1.07)*.10;
 s.shark.rotation.z=Math.sin(secs*.82)*.04;
 s.glass.material.opacity=.89+.05*Math.sin(secs*.51);
 s.crack.visible=s.amount>.032;
 s.crack.material.opacity=s.amount*.96;
}
