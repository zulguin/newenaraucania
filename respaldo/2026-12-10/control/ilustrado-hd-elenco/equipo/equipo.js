// Native HD gear palette/paint. RGB only: never rewrites the alpha channel.
const newenEquipoHD=(()=>{
 const active=!new URLSearchParams(location.search).has("equipo-anterior"),assets=new Map();
 const sat=x=>Math.max(0,Math.min(1,x));
 const bell=(center,width,x)=>Math.max(0,1-Math.abs(center-x)/width);
 const snap=x=>Math.max(-37,Math.min(38,x));
 function tune(frame,raw,id,kind,pose){
  if(!active)return;
  const {width:w,height:h,data:d}=frame, rows=kind==="weapon"||kind==="cape"||kind==="shield";
  const armor=kind==="armor",wing=kind==="wing",aura=wing&&/wing|[en]ight|fire|ice|forest|celestial|dragon/.test(id);
  const leather=/nat_[hf]_r[01]|macana|arco|baston/.test(id);
  const lava=/lava|forja|obsidiana|cerbero/.test(id);
  const handX=pose?.hip?.[0]/128||.5,handY=pose?.hip?.[1]/160||.58;
  const sx=(rows?216:160)/w,sy=(rows?288:200)/h;
  const cols=new Float32Array(w);
  for(let x=0;x<w;x++)cols[x]=x*sx-handX*14;
  for(let y=1;y<h-1;y++){
   const v=y*sy-handY*20, wav=Math.sin(v*.14),phase=Math.sin(v*.034);
   for(let x=1;x<w-1;x++){
    const i=(y*w+x)*4,a=raw[i+3];if(a<96||d[i+3]<96)continue;
    const u=cols[x],r=raw[i],g=raw[i+1],b=raw[i+2],L=.22*r+.71*g+.07*b;
    const max=Math.max(r,g,b),min=Math.min(r,g,b),chroma=max-min;
    const mask=sat((Math.min(a,raw[i+7],raw[i-1],raw[i-w*4+3],raw[i+w*4+3])-96)/126);
    if(mask<.03)continue;
    const edge=.20*(raw[i+4]-raw[i-4])+.12*(raw[i+4*w+1]-raw[i-4*w+1]);
    const value=sat((L-26)/53)*sat((246-L)/43)*mask;
    const ember=lava?sat((r-b-42)/91)*sat((r-124)/89):0;
    const brass=sat((r-b-24)/48)*sat((g-b-8)/43)*sat((L-110)/75)*(1-ember);
    const warm=sat((r-b-11)/29)*sat((155-L)/72)*(1-brass)*(leather?1:.68);
    const steel=(1-warm)*(1-brass)*(1-ember)*sat((55-chroma)/37)*sat((L-54)/70);
    const pigment=(1-warm)*(1-steel)*(1-brass)*(1-ember);
    // Broad surfaces first, then restrained fine brush/bevel detail.
    const gleam=bell(rows?104:80,rows?65:47,u+v*.18+phase*5);
    const laid=Math.sin(u*.34-v*.08+wav*.3), scuff=Math.sin(u*1.07+v*.39)*Math.sin(v*1.28-u*.12);
    const woven=Math.sin(v*.71+u*.65)*Math.sin(u*.89-v*.13);
    const fiber=warm*(laid*5.6+woven*2.2), grit=pigment*scuff*(aura?2.8:1.8);
    const metal=steel*(gleam*12+Math.max(-14,Math.min(16,edge*.55))+scuff*1.5);
    const hammered=brass*(gleam*14+Math.max(-10,Math.min(11,edge*.42))+laid*3);
    const feather=aura?(laid*3+bell(0,15,u-80+(v-44)*.31)*8) : 0;
    const folds=kind==="cape"||wing&&!aura?5.5*phase+6*laid:0;
    const bodyTone=(L-114)*(armor?.085:.105)+fiber+metal+hammered+grit+feather+folds;
    d[i]+=snap((bodyTone+brass*10+ember*13+warm*5-steel*4)*value);
    d[i+1]+=snap((bodyTone+brass*4+ember*4-warm*2+steel*4)*value);
    d[i+2]+=snap((bodyTone+steel*12-brass*8-warm*5-ember*4)*value);
   }
  }
 }
 function asset(img,id,kind,base=null){
  if(!active||!img)return img;
  if(assets.has(img)){const c=assets.get(img);assets.delete(img);assets.set(img,c);return c;}
  const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
  if(!(w&&h)||w*h>1048576)return img;
  const c=document.createElement("canvas");c.width=w;c.height=h;
  const p=c.getContext("2d",{willReadFrequently:true});try{p.drawImage(img,0,0);const f=p.getImageData(0,0,w,h);const source=f.data.slice();tune(f,source,id,kind);
  if(base){const q=document.createElement("canvas");q.width=w;q.height=h;const qp=q.getContext("2d",{willReadFrequently:true});qp.drawImage(base,0,0,w,h);const ref=qp.getImageData(0,0,w,h).data,d=f.data;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;
    const difference=Math.abs(source[i]-ref[i])+Math.abs(source[i+1]-ref[i+1])+Math.abs(source[i+2]-ref[i+2]);
    const cloth=(ref[i+3]<95?1:sat((difference-51)/64))*sat((y/h-.24)*18)*sat((.91-y/h)*18);
    for(let j=0;j<3;j++)d[i+j]=source[i+j]+(d[i+j]-source[i+j])*cloth;
   }
  }
  p.putImageData(f,0,0);}catch(e){if(e?.name==="SecurityError")return img;throw e;}
  assets.set(img,c);while(assets.size>12)assets.delete(assets.keys().next().value);return c;
 }
 return {active,tune,asset};
})();
window.NewenEquipoHD=newenEquipoHD;
