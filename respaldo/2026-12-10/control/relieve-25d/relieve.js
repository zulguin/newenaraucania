const volumenDemo=new URLSearchParams(location.search).get("relieve")==="1";
let parcelaRelieve=null,casaRelieve=null,vistaRelieve="frente o perfil";
function sueloRelieve(x,z){
 const p=parcelaRelieve;
 if(!p)return 0;
 const dx=(x-p.x+10)/20,dz=(z-p.z+15)/16,r=dx*dx+dz*dz;
 if(r>=1)return 0;
 return 2.4*(1-r)*(1-r);
}
function texturaCasaRelieve(tipo,source,piedra){
 const c=document.createElement("canvas");c.width=c.height=128;
 const g=c.getContext("2d"),rand=kR(tipo==="teja"?514:885);
 // Sample material from Newen's own inn: reuse the stone and slate, no bundled sheets.
 if(tipo==="teja"){
  g.fillStyle="#4f4336";g.fillRect(0,0,128,128);
  for(let y=0;y<128;y+=32)for(let x=0;x<128;x+=64){
    g.drawImage(source,143,52,57,34,x,y,64,32);
  }
 }else{
  g.fillStyle="#5e5042";g.fillRect(0,0,128,128);
  g.drawImage(piedra,0,0,128,128);
  g.fillStyle="#59463733";g.fillRect(0,0,128,128);
  if(tipo!=="posterior"){
   const left=tipo==="frente"?[23,86]:[49];
   for(const x of left)g.drawImage(source,283,224,26,35,x,45,25,34);
  }
 }
 const tex=new ce(c);tex.colorSpace=Ut;tex.needsUpdate=true;return tex;
}
function caraRelieve(vertices,ix,uv,tex,color){
 const g=new Yt();g.setAttribute("position",new Dt(vertices.flat(),3));
 g.setAttribute("uv",new Dt(uv.flat(),2));g.setIndex(ix);
 const m=new Ht({map:tex,color,side:yt,toneMapped:false}),o=new ot(g,m);
 ht.add(o);return o;
}
function construirCasaRelieve(gr,x,z,h){
 // A single closed shell: side and back are actual surfaces, not billboards.
 const w=1.78,d=1.65,floor=yA(x,z)-.35,top=floor+h*.48,ridge=floor+h*.77;
 const a=[x-w,floor,z+d],b=[x+w,floor,z+d],c=[x+w,top,z+d],d0=[x-w,top,z+d],
       a1=[x-w,floor,z-d],b1=[x+w,floor,z-d],c1=[x+w,top,z-d],d1=[x-w,top,z-d],
       f=[x,ridge,z+d],g=[x,ridge,z-d],quad=[0,1,2,0,2,3],uv=[[0,0],[1,0],[1,1],[0,1]];
 const art=gr.inn.image;
 const stone=gr.paving_stone.image,side=texturaCasaRelieve("lado",art,stone),roof=texturaCasaRelieve("teja",art,stone);
 const rear=texturaCasaRelieve("posterior",art,stone);
 const own=(mesh,tex)=>{mesh.userData.disposable=tex;return mesh;};

 own(caraRelieve([a1,b1,c1,d1],quad,uv,rear,0xe5dac8),rear);
 own(caraRelieve([b,b1,c1,c],quad,uv,side,0xc0b3a1),side);
 caraRelieve([a,a1,d1,d0],quad,uv,side,0xe4d8c3);
 own(caraRelieve([d0,d1,g,f],quad,uv,roof,0xf6e4c9),roof);
 caraRelieve([c,c1,g,f],quad,uv,roof,0xb9a28d);

 caraRelieve([d1,c1,g],[0,1,2],[[0,.2],[1,.2],[.5,.85]],rear,0xc0b3a1);
 Nt("inn",gr,x-.42,z+d*1.58,h);
 casaRelieve={x,z,w,d,faces:6};
 return true;
}
function bloqueaCasaRelieve(x,z){
 return casaRelieve&&Math.abs(x-casaRelieve.x)<casaRelieve.w+.2&&Math.abs(z-casaRelieve.z)<casaRelieve.d+.2;
}
