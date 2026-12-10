/* 18.144: optional outdoor discoveries, caches and regional hunts. Local character persistence. */
(function(root){'use strict';
if(root.Newen18144Events)return;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),types=['cache','lookout','hunt'];
const labels={cache:'Alijo olvidado',lookout:'Mirador secreto',hunt:'Rastros de criaturas'};
const outside=()=>root.Newen18143Map?.outdoors()&&gw<3&&!room;
function book(p,create=false){if(!p)return null;let b=p.newen18144Events;if(!b||typeof b!=='object'||Array.isArray(b)){if(!create)return null;b=p.newen18144Events={};}return b;}
function progress(p,s,create=false){const b=book(p,create);if(!b)return null;let r=b[s.id];if(!r||typeof r!=='object'||Array.isArray(r)){if(!create)return null;r=b[s.id]={seen:false,started:false,kills:0,done:false};}return r;}
function generate(world,zones,land,segment,points){const out=[];for(const [i,z] of zones.entries()){if(!land(z,30))continue;for(const [j,kind] of types.entries()){
 for(let k=0;k<24;k++){const a=(i+1)*1.61+j*2.094+k*2.39996323,r=Math.min(z.r-55,205+(k%4)*38);if(r<100)continue;const p={x:Math.round(z.x+Math.cos(a)*r),y:Math.round(z.y+Math.sin(a)*r)};
 if(!land(p,42)||!segment(z,p,q=>land(q,18))||out.some(s=>dist(s,p)<145)||points.some(q=>dist(q,p)<135))continue;
 out.push({...p,id:`w${world}_${z.id}_${kind}`,kind,zone:z.id,name:z.name,min:z.min,max:z.max,mobs:z.mobs,cx:z.x,cy:z.y,r:z.r});break;
 }}}return out;}
let layout=null,cache=[],owner=null,world=-1;
function sites(){if(!outside())return [];const e=root.Newen18136Explore,l=e?.refresh();if(!l)return [];if(l===layout&&P===owner&&world===gw)return cache;layout=l;owner=P;world=gw;cache=generate(gw,root.Newen18137Expansion?.sites?.()||[],e.land,e.segment,l.points||[]);return cache;}
function grant(s,r){if(r.done)return false;r.done=true;r.seen=true;const cu=Math.round((s.kind==='hunt'?12:s.kind==='cache'?8:4)+s.min*(s.kind==='hunt'?1.7:s.kind==='cache'?1.1:.6));P.cu=(Number(P.cu)||0)+cu;if(s.kind==='hunt')gainXp(8+s.min*2,'exploration');say(`${labels[s.kind]} · ${s.name} · +${money(cu)}`,'#ffe1a0');save();return true;}
function interact(s){if((typeof newenMenuPaused==='function'&&newenMenuPaused())||!outside()||!s||!sites().includes(s)||dist(P,s)>92||P.lvl<Math.max(1,s.min-3))return false;const r=progress(P,s,true);if(r.done)return false;r.seen=true;if(s.kind==='hunt'){if(r.started)return false;r.started=true;r.kills=0;say(`Rastros en ${s.name}: derrota 3 criaturas de la región.`,'#e8d4a0');save();return true;}return grant(s,r);}
function activeHunts(){return sites().filter(s=>s.kind==='hunt'&&progress(P,s)?.started&&!progress(P,s)?.done);}
function countKill(e){if(!outside()||!e||e.tier!==0||e.k==='llama'||!Number.isFinite(e.x)||!Number.isFinite(e.y))return false;for(const s of activeHunts()){if(!s.mobs.includes(e.k)||e.newenQuestArea!==s.zone||Math.hypot(e.x-s.cx,e.y-s.cy)>s.r+90||Math.hypot(P.x-s.cx,P.y-s.cy)>s.r+90)continue;const r=progress(P,s);r.kills=Math.min(3,Math.max(0,Number(r.kills)||0)+1);if(r.kills===3)grant(s,r);else{say(`Rastros · ${s.name}: ${r.kills}/3`,'#e8d4a0');save();}return true;}return false;}
let btn=null,current=null;
function hide(){if(btn){btn.hidden=true;btn.style.display='none';}current=null;}
function prompt(){if(!outside()||(typeof newenMenuPaused==='function'&&newenMenuPaused())){hide();return;}const ss=sites();let dirty=false;for(const s of ss){if(dist(P,s)>155)continue;const r=progress(P,s,true);if(!r.seen){r.seen=true;dirty=true;}}if(dirty)save();current=ss.filter(s=>dist(P,s)<=92&&!progress(P,s)?.done&&!progress(P,s)?.started).sort((a,b)=>dist(P,a)-dist(P,b))[0]||null;
 if(!btn){btn=document.createElement('button');btn.id='n144-event';btn.type='button';btn.style.cssText='position:fixed;left:50%;top:34%;transform:translateX(-50%);z-index:64;max-width:78vw;padding:9px 14px;border:1px solid #d7b371;border-radius:10px;background:#19292cee;color:#ffe6b3;font:bold 12px system-ui';btn.onclick=()=>{if(interact(current))prompt();};document.body.appendChild(btn);}btn.hidden=!current;btn.style.display=current?'block':'none';if(current){btn.disabled=P.lvl<Math.max(1,current.min-3);btn.textContent=btn.disabled?`${labels[current.kind]} · Nv ${current.min-3}+`:current.kind==='cache'?'Abrir alijo':current.kind==='lookout'?'Descubrir mirador':'Examinar rastros · caza 0/3';}}
function paint(c){if(!outside())return;const zoom=Math.max(.65,Number(root.newenViewZoom)||1),pad=Math.max(W,H)*Math.max(0,1/zoom-1)*.5+100;for(const s of sites()){const a=s.x-cam.x,b=s.y-cam.y,r=progress(P,s),d=dist(P,s);if(a< -pad||a>W+pad||b< -pad||b>H+pad||d>420||r?.done)continue;c.save();try{
 const art=root.Newen18117Art;let drawn=false;if(s.kind==='cache'&&typeof newen188WorldSprite==='function')drawn=newen188WorldSprite('chest',a,b,42);else if(s.kind==='lookout')drawn=!!art?.paint(c,art.asset('supplies'),a,b,44,40);if(!drawn){c.fillStyle=s.kind==='hunt'?'#cfb383':'#c99e5c';c.strokeStyle='#392b23';c.lineWidth=2;c.beginPath();c.ellipse(a,b-3,9,5,0,0,Math.PI*2);c.fill();c.stroke();if(s.kind==='hunt'){for(let i=0;i<3;i++){c.beginPath();c.ellipse(a+i*8-8,b-i*7,3,5,-.4,0,Math.PI*2);c.fill();}}}
 if(d<=155){c.font='bold 11px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#162327';const text=r?.started?`Caza ${r.kills||0}/3`:labels[s.kind];c.strokeText(text,a,b-50);c.fillStyle='#ffdf9e';c.fillText(text,a,b-50);}
 }finally{c.restore();}}}
function map(c,w,h){if(!outside())return;for(const s of sites()){const r=progress(P,s);if(!r?.seen||r.done||!root.Newen18143Map.visible(P,gw,WW,WH,s))continue;const a=s.x/WW*w,b=s.y/WH*h;c.save();c.fillStyle=s.kind==='hunt'?'#eea477':'#f4d38b';c.strokeStyle='#17232a';c.lineWidth=1.5;c.beginPath();c.moveTo(a,b-4);c.lineTo(a+4,b);c.lineTo(a,b+4);c.lineTo(a-4,b);c.closePath();c.fill();c.stroke();c.restore();}}
const oldUpdate=update;update=function(){const v=oldUpdate.apply(this,arguments);if(T%20===0||!outside())prompt();return v;};
const oldKill=onKill;onKill=function(e){const before=kills,character=P,w=gw;const v=oldKill.apply(this,arguments);if(P===character&&gw===w&&kills>before)countKill(e);return v;};
root.Newen18144Events={generate,progress,sites,interact,countKill,paint,map,prompt,hide};
})(window);
