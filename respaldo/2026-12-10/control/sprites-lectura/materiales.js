// Materiales de lectura para los pintores nativos de Newen; no cambia RGBA alfa,
// pivotes, variantes, huesos, posición del arma, archivo del atlas ni jugabilidad.
const newenLectura=(()=>{
 const activo=!new URLSearchParams(location.search).has("arte-anterior");
 const cache=new WeakMap();
 const smooth=(a,b,x)=>{let t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
 const zone=(x,a,b,d)=>smooth(a-d,a,x)*(1-smooth(b,b+d,x));
 function lerp(arr,i,r,g,b,w){
  if(w<=.002)return;
  arr[i]+=(r-arr[i])*w;arr[i+1]+=(g-arr[i+1])*w;arr[i+2]+=(b-arr[i+2])*w;
 }
 function mapuche(img,id,mode){
  if(!activo||id!=="m_f"||!img||mode.startsWith("variant")||mode.includes("umbral"))return img;
  let hit=cache.get(img);if(hit)return hit;
  const cv=document.createElement("canvas"),w=cv.width=img.width,h=cv.height=img.height;
  const p=cv.getContext("2d",{willReadFrequently:true});p.drawImage(img,0,0);
  const frame=p.getImageData(0,0,w,h),d=frame.data;
  const cloth=mode==="base",sx=cloth?185:250;
  for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){
   const j=(yy*w+xx)*4,a=d[j+3];if(a<170)continue;
   const x=xx*sx/w,y=yy*480/h,r=d[j],g=d[j+1],b=d[j+2],L=.21*r+.72*g+.07*b,solid=smooth(179,236,a);
   if(!cloth){
    const blue=smooth(7,26,b-r)*smooth(3,13,b-g);
    const indigo=blue*zone(y,88,425,19)*solid;
    lerp(d,j,L*.80+11,L*.96+15,L*1.24+53,indigo*.85);
    // Retain the existing textile designs and silver ornaments; only refine their contrast.
    const silver=smooth(97,168,L)*(1-smooth(14,44,Math.max(r,g,b)-Math.min(r,g,b)))*zone(x,105,155,15)*zone(y,51,128,10)*solid;
    lerp(d,j,L*.97+27,L+23,L+18,silver*.72);
    const weave=zone(y,97,425,10)*smooth(97,156,L)*smooth(1,12,r-b)*(1-smooth(25,48,r-b))*solid;
    lerp(d,j,L*1.01+18,L*.99+14,L*.97+8,weave*.62);
    continue;
   }
   const fabric=zone(y,107,310,17)*zone(x,58,138,17)*(1-smooth(19,38,r-b))*smooth(36,62,L)*(1-smooth(110,138,L))*solid;
   const wave=Math.sin(x*.105-y*.047)*4+Math.sin(x*.48+y*.36)*2.1;
   lerp(d,j,L*.73+7+wave,L*1.04+22+wave,L*1.10+25+wave,fabric*.89);
   // A plain woven sash is part of the existing clothing, not a gear unlock.
   const belt=zone(x,64,136,8)*zone(y,174,183,3)*smooth(37,69,L)*(1-smooth(114,152,L))*solid;
   const yarn=(Math.floor((x+y*.42)/3)%2===0?6:-5);
   lerp(d,j,L*.72+71+yarn,L*.62+22+yarn,L*.55+16+yarn,belt*.90);
   const seam=zone(x,61,132,9)*zone(y,184,187,1.0)*belt;
   lerp(d,j,175+yarn,130+yarn,81+yarn,seam*.72);
  }
  p.putImageData(frame,0,0);cache.set(img,cv);return cv;
 }
 function colono(frame,raw,pose,role,asset){
  if(!activo||role!=="spanish_h"||!pose||!pose.hip)return;
  const {width:w,height:h,data:d}=frame,body=asset==="body_spanish_h";
  if(!body&&!/^armor197_col_h_r[0-5]$/.test(asset))return;
  const sx=w/160,sy=h/200;const [px,py]=pose.hip;const dx=(px-64)*1.12,dy=(py-90)*1.05;
  for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){
   const i=(Y*w+X)*4,alpha=raw[i+3];if(alpha<170)continue;
   const x=X/sx-dx,y=Y/sy-dy,r=raw[i],g=raw[i+1],b=raw[i+2],L=r*.2126+g*.7152+b*.0722,solid=smooth(177,237,alpha);
   if(!body){
    const metal=(1-smooth(12,45,Math.max(r,g,b)-Math.min(r,g,b)))*zone(y,52,156,11)*smooth(33,76,L)*solid;
    lerp(d,i,L*.77+18,L*.97+23,L*1.13+30,metal*.73);
    const edge=smooth(110,178,L)*smooth(11,25,r-b)*zone(y,48,153,12)*solid;
    lerp(d,i,L*1.08+22,L*.92+16,L*.62+8,edge*.67);
    continue;
   }
   const skin=smooth(33,65,r-b)*smooth(13,30,g-b)*smooth(100,163,L);
   const coat=zone(y,64,94,11)*zone(x,68,95,8)*smooth(11,37,r-g)*smooth(45,76,L)*(1-smooth(139,185,L))*(1-skin)*solid;
   const cut=(x-77)-(y-60)*.42;
   lerp(d,i,Math.min(188,L*1.12+45),L*.52+13,L*.72+31,coat*.90);
   const piping=zone(cut,-.75,1.1,1.0)*zone(y,58,86,3)*zone(x,69,94,4)*coat;
   lerp(d,i,203,160,103,piping*.76);
   const brim=zone(x,65,101,6)*zone(y,16,25,5)*solid;
   const dark=brim*(1-smooth(74,124,L))*smooth(34,63,L);
   lerp(d,i,L*.61+7,L*.79+9,L*.91+22,dark*.84);
   const braid=brim*smooth(149,198,L)*smooth(9,27,r-b);
   lerp(d,i,L+28,L*.91+28,L*.64+24,braid*.79);
  }
 }
 return {mapuche,colono};
})();
