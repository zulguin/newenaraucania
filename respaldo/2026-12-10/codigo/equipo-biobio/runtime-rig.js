// Geometry-neutral gear: only the art changes. The original class still owns timing and damage.
const bioImages=new Map();
const bioDyes=new WeakMap();
export function bioReady(){
 return Promise.all(Object.values(BIO_MEDIA).map(asset=>load(asset.src).then(()=>true,()=>false)));
}
export function bioArt(row){
 const spec=BIO_MEDIA[row?.model];
 return spec&&image(spec.src)?.naturalWidth?{...spec,id:row.id,model:row.model,image:image(spec.src)}:null;
}
function nativeBioDye(im,base,tone){
 if(!tone||!im?.naturalWidth||!base?.naturalWidth)return im;
 let dyes=bioDyes.get(im);
 if(!dyes){dyes=new Map();bioDyes.set(im,dyes);}
 if(dyes.has(tone))return dyes.get(tone);
 const c=document.createElement('canvas'),a=document.createElement('canvas');
 c.width=a.width=im.naturalWidth;c.height=a.height=im.naturalHeight;
 const ctx=c.getContext('2d',{willReadFrequently:true}),preview=a.getContext('2d',{willReadFrequently:true});
 const w=c.width,h=c.height, rgb=tone.match(/.{2}/g)?.map(v=>parseInt(v,16));
 if(!rgb||rgb.length!==3)return im;
 preview.drawImage(base,0,0,w,h);ctx.drawImage(im,0,0);
 const old=preview.getImageData(0,0,w,h).data,buf=ctx.getImageData(0,0,w,h),data=buf.data;
 for(let y=Math.ceil(h*.29);y<Math.floor(h*.88);y++){
  for(let x=Math.ceil(w*.13);x<Math.floor(w*.91);x++){
   const i=(y*w+x)*4;if(data[i+3]<96)continue;
   const dr=Math.abs(data[i]-old[i]),dg=Math.abs(data[i+1]-old[i+1]),db=Math.abs(data[i+2]-old[i+2]);
   if(dr+dg+db<58&&old[i+3]>96)continue;
   const lum=(data[i]*.24+data[i+1]*.64+data[i+2]*.12)/116;
   const t=Math.min(.46,(dr+dg+db)/400+.12);
   for(let k=0;k<3;k++)data[i+k]=Math.max(0,Math.min(255,data[i+k]*(1-t)+rgb[k]*Math.min(1.8,lum)*t));
  }
 }
 ctx.putImageData(buf,0,0);dyes.set(tone,c);return c;
}

