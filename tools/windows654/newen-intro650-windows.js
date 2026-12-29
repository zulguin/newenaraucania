/* Windows .654 preloader: isolated fixed local WebM of the exact approved animation.
   Uses the Electron shell's specific read-only clip bridge, never a general file
   reader. Holds VIGS for 1.1 s, keeps animation if the engine boots early, and
   relinquishes input/focus once both movie and loading handoff complete. */
(function(){
"use strict";
const DURATION=8.2,HOLD=1100;
const CREDIT=["Creado con Godot","Made with Godot","Créé avec Godot","使用 Godot 制作","Godot で制作","Erstellt mit Godot","Criado com Godot"];
const SKIP=["Toca o pulsa para continuar","Tap or press to continue","Touchez ou appuyez pour continuer","轻触或按键继续","タップまたはキーで続行","Tippen oder Taste drücken","Toque ou pressione para continuar"];
let lang=0;try{lang=Math.max(0,Math.min(6,Number(JSON.parse(localStorage.getItem("newenaraucania.survival3d.browser-save.v1.presentation")||"{}").lang||0)));}catch(_){}
if(lang===3||lang===4){try{const f=new FontFace("NewenCJK","url(intro650/"+(lang===3?"sc":"jp")+".otf)");f.load().then(x=>document.fonts.add(x)).catch(()=>{});}catch(_){}}
let container=null,vid=null,credit=null,skip=null,objectURL=null,live=false,started=false,complete=false,handed=false,timer=0,guard=0,raf=0,maxPlayed=0,failed="";
function detach(){
 if(!container)return;
 container.style.position="fixed";container.style.zIndex="9999";
 document.body.appendChild(container);
}
function drop(){
 clearTimeout(timer);clearTimeout(guard);cancelAnimationFrame(raf);
 window.removeEventListener("keydown",key,true);
 if(vid){vid.pause();vid.removeAttribute("src");vid.load();}
 if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null;}
 container?.remove();container=null;vid=null;credit=null;skip=null;live=false;
}
function fail(reason){failed=String(reason||"video");drop();document.querySelector("canvas")?.focus();}
function finish(){
 complete=true;
 if(vid){maxPlayed=Math.max(maxPlayed,vid.currentTime||0);vid.pause();}
 clearTimeout(guard);
 if(credit)credit.style.opacity=1;if(skip)skip.style.opacity=0;
 if(handed){drop();document.querySelector("canvas")?.focus();}
}
function tick(){
 if(!vid||!live)return;
 const t=vid.currentTime||0;maxPlayed=Math.max(maxPlayed,t);
 if(credit)credit.style.opacity=String(Math.max(0,Math.min(1,(t-7.12)/.33)));
 if(skip)skip.style.opacity=t>.8&&t<6.05?".75":"0";
 if(t>=DURATION-.06||vid.ended){finish();return;}
 raf=requestAnimationFrame(tick);
}
function key(e){if(vid&&started&&!complete&&vid.currentTime>=.8){e.preventDefault();e.stopPropagation();finish();}}
function start(){
 if(live||handed||failed)return;
 const p=document.getElementById("status");if(!p)return;
 if(typeof window.NewenWindowsShell?.intro654!=="function"){failed="clip bridge unavailable";return;}
 live=true;
 container=document.createElement("div");container.style.cssText="position:absolute;inset:0;z-index:0;background:#060b13 url('index.png') center/contain no-repeat;pointer-events:auto;overflow:hidden;display:flex;align-items:center;justify-content:center;";
 vid=document.createElement("video");const localVid=vid;
 vid.muted=true;vid.playsInline=true;vid.preload="auto";vid.setAttribute("aria-label","Newen Survival");
 vid.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;background:#060b13;visibility:hidden;";
 credit=document.createElement("span");credit.textContent=CREDIT[lang];credit.style.cssText="position:absolute;left:0;right:0;top:76%;text-align:center;font:600 clamp(16px,2vw,21px) NewenCJK,system-ui,sans-serif;color:#d4deed;opacity:0;text-shadow:0 1px 4px #000;";
 skip=document.createElement("span");skip.textContent=SKIP[lang];skip.style.cssText="position:absolute;left:0;right:0;bottom:3%;text-align:center;font:500 14px NewenCJK,system-ui,sans-serif;color:#d4deed;opacity:0;text-shadow:0 1px 3px #000;";
 container.append(vid,credit,skip);
 const progress=document.getElementById("status-progress"),notice=document.getElementById("status-notice");
 if(progress)progress.style.zIndex="2";if(notice)notice.style.zIndex="3";
 p.insertBefore(container,progress||notice||null);
 container.addEventListener("pointerdown",key,true);window.addEventListener("keydown",key,true);
 vid.addEventListener("error",()=>{if(live&&vid===localVid)fail("media error "+(vid?.error?.code||"unknown"));},{once:true});
 vid.addEventListener("timeupdate",()=>{if(vid===localVid)maxPlayed=Math.max(maxPlayed,localVid.currentTime||0);});
 vid.addEventListener("ended",()=>{if(vid===localVid)finish();},{once:true});
 // One fixed approved clip, relayed through a narrow IPC bridge. Blob avoids
 // ASAR file-protocol/H.264 decoder differences across Windows machines.
 const pending=window.NewenWindowsShell.intro654().then(encoded=>{
   if(!live||vid!==localVid)return false;
   const binary=atob(encoded),bytes=Uint8Array.from(binary,x=>x.charCodeAt(0));
   objectURL=URL.createObjectURL(new Blob([bytes],{type:"video/webm"}));
   localVid.src=objectURL;return true;
 }).catch(e=>{if(live&&vid===localVid)fail("clip bridge: "+e.message);return false;});
 timer=setTimeout(async()=>{
  if(!live||vid!==localVid)return;
  try{
   if(!await pending||!live||vid!==localVid)return;
   await localVid.play();
   if(!live||vid!==localVid)return;
   started=true;localVid.style.visibility="visible";raf=requestAnimationFrame(tick);
  }catch(e){if(live&&vid===localVid)fail("playback: "+e.message);}
 },HOLD);
 guard=setTimeout(()=>{if(!complete&&live)fail("intro timeout");},30000);
}
function takeOver(){
 if(handed)return started||complete||live?DURATION:0;
 handed=true;
 // If Godot starts before the short HOLD, keep the exact intro pending above
 // its canvas instead of skipping it or falling back to a second movie.
 if(live&&!complete){detach();return DURATION;}
 if(complete){drop();return DURATION;}
 drop();return 0;
}
function stop(reason){if(reason==="handoff"){takeOver();return;}drop();}
window.NewenIntro650=Object.freeze({start,stop,takeOver,state:()=>({started,complete,handed,live,played:maxPlayed,failed})});
})();
