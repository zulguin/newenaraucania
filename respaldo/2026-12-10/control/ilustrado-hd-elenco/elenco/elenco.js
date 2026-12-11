/* Newen pincel HD · cuerpos existentes, luz y material; sin alterar alfa/pivotes. */
const NewenElencoHD=(()=>{
 const active=!new URLSearchParams(location.search).has("arte-hd-anterior");
 const byFamily={
  m:[.57,1.12,.23],k:[.42,1.04,.32],s:[.72,.96,.13],n:[.46,1.01,.25],b:[.38,1.16,.36],c:[.31,1.08,.48],
  spanish:[.63,1.19,.26],english:[.39,1.12,.38],french:[.58,1.12,.38],dutch:[.66,1.07,.32],italian:[.60,1.11,.24]
 };
 const textures=new WeakMap();
 const clip=(x,a,b)=>x<a?a:x>b?b:x;
 function paint(image,input,family,atlas){
  if(!active)return image;
  const p=byFamily[family];if(!p)return image;
  const {width:w,height:h,data:d}=image,src=input??d.slice(),[warm,contrast,cool]=p;
  const lum=new Float32Array(w*h);
  for(let i=0,j=0;i<lum.length;++i,j+=4)lum[i]=.213*src[j]+.715*src[j+1]+.072*src[j+2];
  const denom=atlas?.43:.30;
  for(let y=2;y<h-2;y++){
   for(let x=2;x<w-2;x++){
    const k=y*w+x,j=k<<2;
    if(src[j+3]<104)continue;
    const edge=Math.min(src[j+3],src[j+7],src[j-1],src[j-w*4+3],src[j+w*4+3])/255;
    if(edge<.39)continue;
    const r=src[j],g=src[j+1],b=src[j+2],L=lum[k],span=Math.max(r,g,b)-Math.min(r,g,b);
    const local=(lum[k]+lum[k-2]+lum[k+2]+lum[k-w*2]+lum[k+w*2])*.20;
    const small=(L-(lum[k-1]+lum[k+1]+lum[k-w]+lum[k+w])*.25);
    const grade=(L-102)*.105*contrast;
    const relief=(L-local)*(atlas?.41:.57)+small*denom;
    const light=clip((L-103)/115,0,1);
    const shade=clip((93-L)/70,0,1);
    const top=clip(((lum[k+w]-lum[k-w])*.18+(lum[k+1]-lum[k-1])*.10),0,8);
    const silver=clip((39-span)/39,0,1)*light,skin=clip((r-b-18)/45,0,1)*clip((r-g-10)/27,0,1)*clip((L-52)/85,0,1);
    const gain=clip(grade+relief+top*.48,-19,23)*edge;
    const neutral=(1-.77*skin)*edge;
    d[j]+=gain+edge*(light*(3+warm*12)+3*skin)-neutral*shade*(2+cool*4)-silver*2;
    d[j+1]+=gain+edge*(light*(2+warm*5)+1.5*skin)+neutral*shade*cool*.6+silver*1.5;
    d[j+2]+=gain+neutral*(light*(1+cool*4)+shade*(3+cool*9))+silver*5;
   }
  }
  return image;
 }
 function native(im,id){
  if(!active||!im||!byFamily[id.split('_')[0]])return im;
  let out=textures.get(im);
  if(out)return out;
  const cv=document.createElement("canvas");cv.width=im.width;cv.height=im.height;
  const c=cv.getContext("2d",{willReadFrequently:true});c.drawImage(im,0,0);
  out=c.getImageData(0,0,cv.width,cv.height);paint(out,null,id.split('_')[0],false);c.putImageData(out,0,0);
  textures.set(im,cv);return cv;
 }
 function atlas(out,original,id){
  if(active&&id)paint(out,original,id.split('_')[0],true);
 }
 function stance(t,age,mounted){
  if(!active||mounted||age<0||age>=.7)return;
  // The original visual clock already uses the true release and impact. Add three
  // smooth, foot-anchored beats; don't move the physics or the network state.
  const envelope=(x,a,b)=>x<=a||x>=b?0:Math.sin(Math.PI*(x-a)/(b-a))**2;
  const coil=envelope(age,0,.266),strike=envelope(age,.235,.466),finish=envelope(age,.405,.69);
  t.tilt+=t.side*(-.056*coil+.075*strike-.023*finish);
  t.bob-=.016*coil+.005*finish;
 }
 return Object.freeze({native,atlas,stance,active});
})();
