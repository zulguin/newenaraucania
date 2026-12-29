/* Newen .650 illustrated cinematic during the existing PCK/engine load.
   No new network destinations, no storage writes, no blocking awaits for the engine.
   Godot resumes the exact elapsed visible time or skips if this sequence finished. */
(function(){
"use strict";
const DURATION=7.2, VIGS_HOLD=1100;
const credit=["Creado con Godot","Made with Godot","Créé avec Godot","使用 Godot 制作","Godot で制作","Erstellt mit Godot","Criado com Godot"],
skip=["Toca o pulsa para continuar","Tap or press to continue","Touchez ou appuyez pour continuer","轻触或按键继续","タップまたはキーで続行","Tippen oder Taste drücken","Toque ou pressione para continuar"];
const E=(a,b,v)=>{const k=Math.max(0,Math.min(1,(v-a)/(b-a)));return k*k*(3-2*k);};
let canvas=null,ctx=null,frames=[],mark=null,elapsed=0,raf=0,previous=0,stamp=0,live=false,handed=false,ready=false,heldElapsed=0;
let language=0;
try{language=Math.max(0,Math.min(6,Number(JSON.parse(localStorage.getItem("newenaraucania.survival3d.browser-save.v1.presentation")||"{}").lang||0)));}catch(_){}
if(language===3||language===4){try{const font=new FontFace("NewenIntro650CJK","url(intro650/"+(language===3?"sc":"jp")+".otf)");font.load().then(f=>document.fonts.add(f)).catch(()=>{});}catch(_){}}
const load=(name)=>new Promise((res,rej)=>{let im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src="intro650/"+name;});
function label(txt,y,w,h,size,alpha){ctx.globalAlpha=alpha;ctx.font=(language===3||language===4?"400 ":"600 ")+size+"px "+(language===3||language===4?"NewenIntro650CJK, ":"")+"system-ui, sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.shadowColor="#060b13";ctx.shadowBlur=5;ctx.fillStyle="#d4deed";ctx.fillText(txt,w*.5,y);ctx.shadowBlur=0;ctx.globalAlpha=1;}
function shot(im,w,h,k,alpha,index){
 const vert=h>w,srcW=im.naturalWidth,srcH=im.naturalHeight;
 k=Math.max(0,Math.min(1,k));let zoom=1.035+k*.09;
 ctx.globalAlpha=alpha;
 if(vert){const s=Math.max(w/srcW,h/srcH);const dw=srcW*s,dh=srcH*s;ctx.drawImage(im,(w-dw)/2,(h-dh)/2,dw,dh);ctx.globalAlpha=alpha*.82;ctx.fillStyle="#050a13";ctx.fillRect(0,0,w,h);zoom=1+k*.018;}
 ctx.globalAlpha=alpha;
 const s=(vert?Math.min(w/srcW,h/srcH):Math.max(w/srcW,h/srcH))*zoom,dw=srcW*s,dh=srcH*s;
 const drift=vert?.4:1;
 ctx.drawImage(im,(w-dw)/2+(k-.5)*w*.025*(index===1?-1:1)*drift,(h-dh)/2+(k-.5)*h*.025*drift,dw,dh);
 ctx.globalAlpha=1;
}
function power(w,h,t){
 if(t<4.18||t>5.67)return;
 const vert=h>w, reveal=Math.max(0,Math.min(1,(t-4.18)/.84)),fade=1-E(5.2,5.53,t),px=w*.5,py=h*.44,bottom=h*(vert?.61:.86),top=h*(vert?.29:.28);
 for(const side of [-1,1]){
  const sx=w*(.5+.36*side),pts=[];
  for(let i=0;i<36;i++){let k=i/35*reveal;pts.push([sx+(px-sx)*k+Math.sin(k*Math.PI)*w*.075*side+Math.sin(k*24+t*6)*3*Math.sin(k*Math.PI),bottom+(py-bottom)*k-Math.sin(k*Math.PI)*Math.min(h*.18,top*.4)]);}
  for(const [band,a] of [[27,.11],[12,.28],[4,.93]]){ctx.lineWidth=band*(vert?.8:1);ctx.lineCap="round";ctx.strokeStyle=band<=4?"#e6faff":side<0?"#38c7ff":"#ffa128";ctx.globalAlpha=a*fade;ctx.beginPath();ctx.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);ctx.stroke();}
 }
 if(t>=4.94){const k=Math.max(0,Math.min(1,(t-4.94)/.67)),a=(1-k)*.72,r=8+k*Math.min(w,h)*.28;ctx.globalAlpha=a;ctx.fillStyle="#e6f7ff";ctx.beginPath();ctx.arc(px,py,12+k*23,0,Math.PI*2);ctx.fill();ctx.globalAlpha=a*.45;ctx.strokeStyle="#dbd375";ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(px,py,r+i*13,0,Math.PI*2);ctx.stroke();}ctx.globalAlpha=E(5.03,5.24,t)*(1-E(5.24,5.61,t))*.65;ctx.fillStyle="#deefff";ctx.fillRect(0,0,w,h);}
 ctx.globalAlpha=1;
}
function draw(){
 if(!canvas||!ready)return;
 const ratio=Math.min(1.5,window.devicePixelRatio||1), w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
 const cw=Math.round(w*ratio),ch=Math.round(h*ratio);
 if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
 ctx.setTransform(ratio,0,0,ratio,0,0);
 const t=Math.min(DURATION,elapsed),starts=[0,1.9,3.7],ends=[2.15,3.95,5.65];
 ctx.fillStyle="#060b13";ctx.fillRect(0,0,w,h);
 const i=t<1.9?0:t<3.7?1:2;
 if(i>0&&t<starts[i]+.25){shot(frames[i-1],w,h,1,1,i-1);shot(frames[i],w,h,(t-starts[i])/(ends[i]-starts[i]),E(starts[i],starts[i]+.25,t),i);}
 else shot(frames[i],w,h,(t-starts[i])/(ends[i]-starts[i]),1,i);
 for(const cut of [1.9,3.7]){const a=Math.pow(Math.max(0,1-Math.abs(t-cut)/.1),2)*.21;if(a){ctx.fillStyle="rgba(197,225,255,"+a+")";ctx.fillRect(0,0,w,h);}}
 power(w,h,t);
 const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgba(0,0,0,.38)");g.addColorStop(.12,"rgba(0,0,0,0)");g.addColorStop(.88,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.38)");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 if(t>=5.27){const fade=E(5.27,5.78,t);ctx.fillStyle="rgba(6,11,19,"+.86*fade+")";ctx.fillRect(0,0,w,h);const s=Math.min(w*.79/mark.naturalWidth,h*.36/mark.naturalHeight)*(.95+.05*fade);ctx.globalAlpha=fade;ctx.drawImage(mark,w/2-mark.naturalWidth*s/2,h*.47-mark.naturalHeight*s/2,mark.naturalWidth*s,mark.naturalHeight*s);ctx.globalAlpha=1;if(t>=6.25)label(credit[language],h*.76,w,h,Math.max(16,Math.min(21,w*.022)),.88*E(6.25,6.58,t));}
 if(t>.8&&t<5.27)label(skip[language],h*.885,w,h,14,.67);
}
function frame(now){
 if(!live||handed)return;
 if(document.visibilityState==="visible"){
  if(previous)elapsed=Math.min(DURATION,elapsed+Math.min((now-previous)/1000,.12));
  previous=now;draw();
 }else previous=0;
 if(elapsed<DURATION)raf=requestAnimationFrame(frame);else previous=0;
}
function key(e){if(elapsed>=.8&&live&&!handed&&elapsed<DURATION){elapsed=DURATION;draw();e.preventDefault();}}
function start(){
 if(live||handed)return;
 const parent=document.getElementById("status");if(!parent)return;
 live=true;stamp=performance.now();
 Promise.all([load("oleaje.jpg"),load("leyendas.jpg"),load("alianza.jpg"),load("title.png")]).then(images=>{
  if(!live||handed)return;frames=images.slice(0,3);mark=images[3];
  setTimeout(()=>{
   if(!live||handed)return;
   canvas=document.createElement("canvas");canvas.setAttribute("aria-hidden","true");canvas.style.cssText="position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;";
   // Retain existing loader and progress/notice elements above the illustration.
   const splash=document.getElementById("status-splash"),progress=document.getElementById("status-progress"),notice=document.getElementById("status-notice");
   if(progress)progress.style.zIndex="2";if(notice)notice.style.zIndex="3";
   parent.insertBefore(canvas,progress||notice||null);ctx=canvas.getContext("2d",{alpha:false});
   if(!ctx){canvas.remove();canvas=null;return;}
   ready=true;elapsed=0;previous=0;window.addEventListener("keydown",key,true);parent.addEventListener("pointerdown",key,true);window.addEventListener("resize",draw);
   raf=requestAnimationFrame(frame);
  },Math.max(0,VIGS_HOLD-(performance.now()-stamp)));
 }).catch(()=>{ready=false;}); // Loading errors never stop the game boot.
}
function takeOver(){
 // Engine now owns timing. Keep last DOM frame frozen until its status overlay
 // is removed, but release decoded image references and stop requestAnimationFrame.
 handed=true;cancelAnimationFrame(raf);const value=ready?elapsed:heldElapsed;frames=[];mark=null;window.removeEventListener("resize",draw);return value;
}
function stop(){if(ready)heldElapsed=elapsed;live=false;cancelAnimationFrame(raf);window.removeEventListener("keydown",key,true);window.removeEventListener("resize",draw);document.getElementById("status")?.removeEventListener("pointerdown",key,true);canvas?.remove();canvas=null;frames=[];mark=null;ready=false;}
window.NewenIntro650=Object.freeze({start,stop,takeOver});
})();
