/* V317.10: cached, world-space underground environments. Pure rendering. */
(function(){'use strict';
const TAU=Math.PI*2, palettes={
 normal:{name:'Cueva antigua',icon:'◈',bg:'#080c10',floor:'#46483f',low:'#202b2b',rock:'#555e58',hi:'#a5aa90',shade:'#222b2b',accent:'#71e4bf',water:'#24596a',deep:'#102e3b',foam:'#b5f5e6'},
 night:{name:'Gruta nocturna',icon:'☾',bg:'#080916',floor:'#454258',low:'#24243c',rock:'#56516a',hi:'#a29ab9',shade:'#25243b',accent:'#c1a1ff',water:'#434c84',deep:'#202544',foam:'#e0d4ff'},
 volcanic:{name:'Cueva volcánica',icon:'♨',bg:'#100807',floor:'#504039',low:'#2d211e',rock:'#635048',hi:'#9a7965',shade:'#291d1d',accent:'#ff9c40',water:'#ce3e12',deep:'#6e1e0b',foam:'#ffef93'},
 ice:{name:'Cueva helada',icon:'❄',bg:'#07131e',floor:'#496776',low:'#243e50',rock:'#547e92',hi:'#b4dde9',shade:'#253f53',accent:'#95edff',water:'#3e7caa',deep:'#1b496c',foam:'#e6fcff'},
 aquatic:{name:'Cueva acuática',icon:'≈',bg:'#061418',floor:'#355c59',low:'#1a343a',rock:'#49716e',hi:'#8db8aa',shade:'#183b40',accent:'#5af4db',water:'#1387a0',deep:'#104257',foam:'#c5fff2'}
};
const day=['normal','volcanic','ice','aquatic'];
function choose(seed,night){return night?'night':day[((Math.floor(Number(seed)||0)%4)+4)%4];}
function theme(key,night=false){return palettes[key]||palettes[night?'night':'normal'];}
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const cache=new Map();
function oval(c,a,b,rx,ry,fill){c.fillStyle=fill;c.beginPath();c.ellipse(a,b,rx,ry,0,0,TAU);c.fill();}
function path(c,pts){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();}
function poly(c,pts,fill,stroke){path(c,pts);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}}
function line(c,pts,color,w=1){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.lineWidth=w;c.stroke();}
function glow(c,a,b,r,color,alpha=.28){c.save();c.globalAlpha=alpha;const g=c.createRadialGradient(a,b,1,a,b,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');oval(c,a,b,r,r,g);c.restore();}
function stone(c,a,b,w,h,r,p,bright=false){c.save();c.translate(a,b);const pts=[[-w*.54,-h*.06],[-w*.47,-h*.55],[-w*.17,-h*.95],[w*.19,-h],[w*.49,-h*.69],[w*.56,-h*.18],[w*.33,h*.08],[-w*.28,h*.13]].map(([u,v])=>[u+(r()-.5)*w*.14,v+(r()-.5)*h*.1]);oval(c,w*.08,h*.08,w*.59,h*.20,'#04080c66');const g=c.createLinearGradient(-w*.3,-h,w*.4,0);g.addColorStop(0,p.hi);g.addColorStop(.36,p.rock);g.addColorStop(1,p.shade);poly(c,pts,g,p.shade);c.save();path(c,pts);c.clip();poly(c,[pts[1],pts[2],pts[3],[w*.08,-h*.57],[-w*.19,-h*.45]],p.rock+'aa');poly(c,[pts[3],pts[4],pts[5],pts[6],[w*.08,-h*.57]],p.shade+'99');for(let i=0;i<9;i++){const v=-h*r(),u=(r()-.5)*w;line(c,[[u,v],[u+w*.12,v+h*.02],[u+w*.20,v+h*.12]],i%2?p.hi+'36':p.shade+'77',.6+r());}if(bright)line(c,[pts[1],pts[2],pts[3]],p.accent+'88',2);c.restore();c.restore();}
function crystal(c,a,b,h,p,seed){const r=rng(seed);c.save();c.translate(a,b);glow(c,0,-h*.28,h*.9,p.accent,.24);oval(c,0,2,h*.44,h*.14,'#050c1666');for(let j=0;j<3;j++){const xx=(j-1)*h*.2,hh=h*(j===1?1:.5+r()*.2),tilt=(j-1)*h*.18,ww=hh*.22;const pts=[[xx-ww,0],[xx-ww*.9,-hh*.62],[xx+tilt,-hh],[xx+ww,-hh*.68],[xx+ww,0]];const g=c.createLinearGradient(xx-ww,0,xx+ww,-hh);g.addColorStop(0,p.shade);g.addColorStop(.4,p.accent);g.addColorStop(1,p.foam);poly(c,pts,g,p.accent+'88');poly(c,[[xx,0],[xx+tilt,-hh],pts[3],pts[4]],p.deep+'88');line(c,[[xx-ww*.9,-hh*.62],[xx+tilt,-hh],[xx+ww,-hh*.68]],p.foam+'bb',1.2);}c.restore();}
function river(c,rx,ry){c.beginPath();c.moveTo(-rx*.96,-ry*.12);c.bezierCurveTo(-rx*.55,ry*.18,-rx*.12,-ry*.26,rx*.15,-ry*.05);c.bezierCurveTo(rx*.45,ry*.16,rx*.71,-ry*.02,rx*.96,ry*.18);}
function course(rx,ry,u){const a=u<.5?[[-.96,-.12],[-.55,.18],[-.12,-.26],[.15,-.05]]:[[.15,-.05],[.45,.16],[.71,-.02],[.96,.18]];const t=u<.5?u*2:(u-.5)*2,k=1-t;return [rx*(k*k*k*a[0][0]+3*k*k*t*a[1][0]+3*k*t*t*a[2][0]+t*t*t*a[3][0]),ry*(k*k*k*a[0][1]+3*k*k*t*a[1][1]+3*k*t*t*a[2][1]+t*t*t*a[3][1])];}
function rounded(c,rx,ry){c.beginPath();c.roundRect(-rx,-ry,rx*2,ry*2,38);}
function build(key,rx,ry,seed,ritual){const p=theme(key),r=rng(seed),pad=92,cv=document.createElement('canvas');cv.width=Math.ceil(2*(rx+pad));cv.height=Math.ceil(2*(ry+pad));const c=cv.getContext('2d');c.translate(rx+pad,ry+pad);
 const rim=c.createRadialGradient(0,0,rx*.3,0,0,rx+pad);rim.addColorStop(0,p.low);rim.addColorStop(.75,p.shade);rim.addColorStop(1,p.bg+'00');oval(c,0,0,rx+pad,ry+pad,rim);
 // Broad accessible floor follows the existing rectangular movement bounds.
 rounded(c,rx+8,ry+8);const g=c.createRadialGradient(-rx*.2,-ry*.38,35,0,0,rx*1.25);g.addColorStop(0,p.floor);g.addColorStop(.72,p.low);g.addColorStop(1,p.shade);c.fillStyle=g;c.fill();
 c.save();rounded(c,rx+8,ry+8);c.clip();
 // Fine-grain texture and irregular slabs, generated once, no per-frame random noise.
 for(let i=0;i<5500;i++){const a=(r()*2-1)*rx,b=(r()*2-1)*ry;const s=.6+r()*2.3;c.fillStyle=(i%3?p.hi:p.shade)+(i%3?'13':'28');c.fillRect(a,b,s,s*.75);}
 for(let row=0;row<Math.ceil(ry*2/28);row++){for(let j=0;j<Math.ceil(rx*2/39);j++){const a=-rx+j*39+(row%2)*17+(r()-.5)*15,b=-ry+row*28+(r()-.5)*12,w=22+r()*28,h=13+r()*18;const pts=[[a-w*.5,b],[a-w*.3,b-h*.5],[a+w*.15,b-h*.65],[a+w*.55,b-h*.18],[a+w*.4,b+h*.4],[a-w*.1,b+h*.5]];poly(c,pts,(j+row)%3?p.rock+'1b':p.shade+'35',p.shade+'55');line(c,[pts[0],pts[1],pts[2]],p.hi+'36',.8);}}
 if(key==='ice'){for(let i=0;i<20;i++){const a=(r()*2-1)*rx,b=(r()*2-1)*ry;line(c,[[a-30,b+8],[a,b],[a+13,b+20],[a+45,b+12]],'#b8e7f052',1.2);line(c,[[a,b],[a+10,b-16]],'#e5fcff3b',.9);}}
 if(key==='volcanic'){for(let i=0;i<12;i++){const a=(r()*2-1)*rx,b=(r()*2-1)*ry;const q=[[a-20,b+10],[a,b],[a+13,b+17],[a+32,b+9]];line(c,q,'#26140d',5);line(c,q,'#f869204f',1.5);}}
 c.lineCap='round';river(c,rx,ry);c.strokeStyle=p.shade;c.lineWidth=key==='aquatic'?64:46;c.stroke();river(c,rx,ry);c.strokeStyle=p.deep;c.lineWidth=key==='aquatic'?52:34;c.stroke();river(c,rx,ry);c.strokeStyle=p.water;c.lineWidth=key==='aquatic'?42:25;c.stroke();
 for(const [u,v,sz] of [[-.7,.57,1],[.72,-.57,1.1],[-.70,-.54,.85],[.7,.57,.95]]){const a=rx*u,b=ry*v,w=45*sz*(key==='aquatic'?1.4:1);oval(c,a,b,w+9,w*.43,p.shade);oval(c,a,b,w,w*.34,p.deep);const gr=c.createLinearGradient(a,b-w*.4,a,b+w*.4);gr.addColorStop(0,p.water);gr.addColorStop(1,p.deep);oval(c,a,b,w-3,w*.31,gr);}
 // Temple / moon ritual pavement beneath combat, not an obstacle.
 if(ritual){c.save();c.translate(0,-ry*.35);for(let j=0;j<3;j++){c.strokeStyle=p.accent+'60';c.lineWidth=2;c.beginPath();c.ellipse(0,0,53+j*30,23+j*13,0,0,TAU);c.stroke();}for(let i=0;i<12;i++){const a=i*TAU/12;c.save();c.translate(Math.cos(a)*110,Math.sin(a)*48);c.rotate(a);poly(c,[[0,-6],[4,0],[0,6],[-4,0]],p.accent+'aa');c.restore();}c.restore();}
 c.restore();
 // Layered jagged walls with irregular silhouettes and mineral seams, outside play area.
 for(let j=0;j<3;j++){const row=j*14;for(let a=-rx-25;a<rx+25;a+=29+r()*22){const h=38+r()*43;stone(c,a,-ry+8-row,44+r()*36,h,r,p,j===0&&r()<.13);}}
 for(const side of [-1,1]){for(let b=-ry+30;b<ry+32;b+=32+r()*16){stone(c,side*(rx+16+r()*14),b,37+r()*32,32+r()*37,r,p,r()<.1);}for(let a=side*55;side*a<rx;a+=side*(34+r()*13)){stone(c,a,ry+20+r()*13,40+r()*35,24+r()*23,r,p);}}
 // Stalactite silhouettes and deposits at the ceiling; irregular shafts of mineral light.
 for(let i=0;i<16;i++){const a=-rx+26+i*(2*rx-52)/15+(r()-.5)*18,b=-ry-8,h=16+r()*36,w=7+r()*10;const gr=c.createLinearGradient(a-w,b,a+w,b+h);gr.addColorStop(0,p.rock);gr.addColorStop(.5,p.shade);gr.addColorStop(1,p.hi);poly(c,[[a-w,b],[a+w,b-5],[a+w*.4,b+h*.4],[a+2,b+h],[a-w*.5,b+h*.32]],gr,p.shade);}
 // Tall mineral formations on the edges; leave the central room and exit clear.
 for(const [a,b,h] of [[-.85,-.69,55],[-.42,-.87,44],[.36,-.85,63],[.84,-.70,48],[-.89,.38,45],[.89,.31,58],[-.80,.81,40],[.80,.82,43]]){const xx=rx*a,yy=ry*b;stone(c,xx,yy,43,18,r,p);crystal(c,xx,yy,h*(key==='ice'?1.2:1),p,Math.floor(r()*1e6));}
 if(key==='aquatic'){for(let i=0;i<10;i++){const a=(i%2?-1:1)*rx*.84,b=-ry*.65+(i%5)*ry*.32;c.save();c.translate(a,b);for(let j=0;j<5;j++){c.strokeStyle=j%2?'#509c84':'#2a726d';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo((j-2)*8,-10,(j-2)*5,-19-j%3*6);c.stroke();}c.restore();}}
 return {cv,pad};}
function paint(c,key,wx,wy,rx,ry,seed=1,ritual=false,clock=performance.now()*.001){key=palettes[key]?key:'normal';const p=theme(key),id=[key,rx,ry,seed,ritual].join('/');let art=cache.get(id);if(!art){art=build(key,rx,ry,seed,ritual);if(cache.size>=7)cache.delete(cache.keys().next().value);cache.set(id,art);}c.save();c.fillStyle=p.bg;c.fillRect(-cam.x,-cam.y,WW,WH);c.translate(wx-cam.x,wy-cam.y);c.drawImage(art.cv,-rx-art.pad,-ry-art.pad);
 // Animated current is clipped to the chamber; only cosmetics, never damaging terrain.
 c.save();rounded(c,rx,ry);c.clip();c.lineCap='round';
 c.save();river(c,rx,ry);c.lineWidth=key==='aquatic'?40:23;c.strokeStyle=p.water+'66';c.stroke();
 // Broken, multi-layer flowing highlights, with lava veins and foam rather than a dashed centreline.
 for(let j=0;j<3;j++){c.beginPath();for(let i=0;i<=100;i++){const u=i/100,[a,b]=course(rx,ry,u),off=(j-1)*7+Math.sin(u*25-clock*1.8+j)*2.5;i?c.lineTo(a,b+off):c.moveTo(a,b+off);}c.lineWidth=j===1?2.2:1.0;c.strokeStyle=p.foam+(key==='volcanic'?(j===1?'a8':'50'):(j===1?'29':'44'));c.stroke();}
 for(let i=0;i<44;i++){const u=(i*.173+clock*(key==='ice'?.018:.046))%1,[a,b]=course(rx,ry,u),off=Math.sin(i*2.4)*((key==='aquatic'?15:8));c.globalAlpha=.13+.24*(.5+.5*Math.sin(i+clock*2));if(key==='volcanic'){oval(c,a,b+off,3+i%5,1.1,p.foam);}else{line(c,[[a-4-i%7,b+off+1],[a,b+off-1],[a+6+i%5,b+off]],p.foam,.9+i%2*.5);}}c.globalAlpha=1;c.restore();
 for(const [u,v,sz] of [[-.7,.57,1],[.72,-.57,1.1],[-.7,-.54,.85],[.7,.57,.95]]){const a=rx*u,b=ry*v,w=45*sz*(key==='aquatic'?1.4:1);for(let j=0;j<3;j++){const f=(clock*(key==='ice'?.23:.46)+j/3)%1;c.globalAlpha=(1-f)*.38;c.strokeStyle=p.foam;c.lineWidth=1.2;c.beginPath();c.ellipse(a,b,3+f*(w-6),2+f*w*.27,0,0,TAU);c.stroke();}c.globalAlpha=1;}
 const count=key==='aquatic'?38:24;for(let i=0;i<count;i++){const u=((i*0.618033+clock*(key==='volcanic'?.045:.014))%1),a=(u*2-1)*rx*.93,b=((i*.381966+clock*.018)%1*2-1)*ry*.87;c.globalAlpha=.20+.28*(.5+.5*Math.sin(clock*2+i));if(key==='aquatic'){c.strokeStyle=p.foam;c.lineWidth=1;c.beginPath();c.arc(a,b,2+i%4,0,TAU);c.stroke();}else if(key==='ice'){line(c,[[a-3,b],[a+3,b]],p.foam,1);line(c,[[a,b-3],[a,b+3]],p.foam,1);}else{oval(c,a,b,1+i%2,key==='volcanic'?2.5:1.2,i%3?p.accent:p.foam);}}c.globalAlpha=1;
 // Drift of illuminated mist / heat / cold across the floor.
 /* V317.18.33: no illuminated mist. */
 if(key==='aquatic'||key==='ice'){for(let i=0;i<5;i++){const a=rx*.65*Math.sin(clock*.28+i*1.3),b=ry*.57*Math.cos(clock*.23+i*2);c.globalAlpha=.10;line(c,[[a-21,b],[a-5,b-5],[a+14,b+2],[a+26,b-3]],p.foam,2); }c.globalAlpha=1;}
 c.restore();c.restore();}
window.newen321Caves={palettes,theme,choose,paint,cache};
})();
