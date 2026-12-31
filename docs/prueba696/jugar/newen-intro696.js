/* Newen .654: silent video of independently animated sprites. Runs during
 * existing loading, never writes storage, no duplicate cinematic after handoff.
 * Native Godot retains its Theora fallback when browser video cannot start. */
(function(){
"use strict";
const DURATION=8.2, HOLD=1100;
const CREDIT=["Creado con Godot","Made with Godot","Créé avec Godot","使用 Godot 制作","Godot で制作","Erstellt mit Godot","Criado com Godot"];
const SKIP=["Toca o pulsa para continuar","Tap or press to continue","Touchez ou appuyez pour continuer","轻触或按键继续","タップまたはキーで続行","Tippen oder Taste drücken","Toque ou pressione para continuar"];
let lang=0;try{lang=Math.max(0,Math.min(6,Number(JSON.parse(localStorage.getItem("newenaraucania.survival3d.browser-save.v1.presentation")||"{}").lang||0)));}catch(_){}
if(lang===3||lang===4){try{const f=new FontFace("NewenCJK","url(../../prueba693/jugar/intro650/"+(lang===3?"sc":"jp")+".otf)");f.load().then(x=>document.fonts.add(x)).catch(()=>{});}catch(_){}}
const VIDEO_URL="https://raw.githubusercontent.com/zulguin/newenaraucania/13299ea48d1c3aac1261209957efe4632c183999/tools/newen654-release/intro653/intro.mp4";
const VIDEO_SHA="6f0054f661ce5a3f26ce30fed6eba9b985dcfbb4d4e3c2ffb616c3ae24647108";
let container=null,vid=null,credit=null,skip=null,live=false,started=false,complete=false,handed=false,timer=0,loadStart=0,raf=0,failed=false,videoAbort=null,videoObjectUrl=null;
function detach(){
 if(!container)return;
 container.style.cssText="position:fixed;inset:0;z-index:9999;background:#060b13;pointer-events:auto;display:flex;align-items:center;justify-content:center;overflow:hidden;";
 document.body.appendChild(container);
}
function drop(){
 clearTimeout(timer);cancelAnimationFrame(raf);window.removeEventListener("keydown",key,true);
 if(videoAbort){videoAbort.abort();videoAbort=null;}
 if(vid){vid.pause();vid.removeAttribute("src");vid.load();}
 if(videoObjectUrl){URL.revokeObjectURL(videoObjectUrl);videoObjectUrl=null;}
 container?.remove();container=null;vid=null;credit=null;skip=null;live=false;
}
function finish(){
 complete=true;
 if(vid)vid.pause();
 if(credit)credit.style.opacity=1;
 if(skip)skip.style.opacity=0;
 if(handed){drop();document.querySelector("canvas")?.focus();}
}
function tick(){
 if(!vid||!live)return;
 let t=vid.currentTime||0;
 if(credit)credit.style.opacity=String(Math.max(0,Math.min(1,(t-7.12)/.33)));
 if(skip)skip.style.opacity=t>.8&&t<6.05?".75":"0";
 if(t>=DURATION-.06||vid.ended){finish();return;}
 raf=requestAnimationFrame(tick);
}
function key(e){if(vid&&started&&!complete&&vid.currentTime>=.8){e.preventDefault();e.stopPropagation();finish();}}
function start(){
 if(live||handed||failed)return;
 const p=document.getElementById("status");if(!p)return;live=true;loadStart=performance.now();
 vid=document.createElement("video");vid.muted=true;vid.playsInline=true;vid.preload="auto";vid.setAttribute("aria-label","Newen Survival");
 vid.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;background:#060b13;";
 vid.addEventListener("error",()=>{failed=true;drop();},{once:true});
 // The full-quality film is served by the immutable release commit rather than
 // duplicating it in the Pages artifact (which has a 1 GB publishing budget).
 videoAbort=new AbortController();
 (async()=>{
  try{
   const response=await fetch(VIDEO_URL,{mode:"cors",credentials:"omit",cache:"force-cache",signal:videoAbort.signal});
   if(!response.ok)throw new Error("Intro no disponible");
   const bytes=await response.arrayBuffer();
   if(bytes.byteLength!==1896071)throw new Error("Intro incompleta");
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
   if(digest!==VIDEO_SHA)throw new Error("Intro no verificada");
   if(!live||handed||!vid)return;
   videoObjectUrl=URL.createObjectURL(new Blob([bytes],{type:"video/mp4"}));
   vid.src=videoObjectUrl;
  }catch(_){if(live&&!handed){failed=true;drop();}return;}
 timer=setTimeout(async()=>{
  if(!live||handed||!vid)return;
  container=document.createElement("div");container.style.cssText="position:absolute;inset:0;z-index:0;background:#060b13;pointer-events:auto;overflow:hidden;";
  credit=document.createElement("span");credit.textContent=CREDIT[lang];credit.style.cssText="position:absolute;left:0;right:0;top:76%;text-align:center;font:600 clamp(16px,2vw,21px) NewenCJK,system-ui,sans-serif;color:#d4deed;opacity:0;text-shadow:0 1px 4px #000;";
  skip=document.createElement("span");skip.textContent=SKIP[lang];skip.style.cssText="position:absolute;left:0;right:0;bottom:3%;text-align:center;font:500 14px NewenCJK,system-ui,sans-serif;color:#d4deed;opacity:0;text-shadow:0 1px 3px #000;";
  container.append(vid,credit,skip);
  const progress=document.getElementById("status-progress"),notice=document.getElementById("status-notice");
  if(progress)progress.style.zIndex="2";if(notice)notice.style.zIndex="3";
  p.insertBefore(container,progress||notice||null);
  container.addEventListener("pointerdown",key,true);window.addEventListener("keydown",key,true);
  try{await vid.play();if(!live||!vid)return;started=true;raf=requestAnimationFrame(tick);}catch(_){failed=true;drop();}
 },Math.max(0,HOLD-(performance.now()-loadStart)));
 })();
}
function takeOver(){
 if(handed)return started||complete?DURATION:0;
 handed=true;clearTimeout(timer);
 if(started&&vid&&!complete){detach();return DURATION;}
 if(complete){drop();return DURATION;}
 drop();return 0;
}
function stop(reason){
 // The engine's "hidden" callback can precede or follow Godot _ready.
 if(reason==="handoff"){takeOver();return;}
 drop();
}
window.NewenIntro650=Object.freeze({start,stop,takeOver});
})();
