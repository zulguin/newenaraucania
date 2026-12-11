/* Identidades adultas: dibujo vectorial sobre la misma cuadrícula de animación 2D. */
window.NewenIdentidadColona=(()=>{
 const looks={
  spanish_f:{head:'tricorne',cut:'corse',tone:'#792743',bright:'#cb5977',gold:'#e6b874',hair:['#341423','#8c3f37','#e8a36e'],width:21,length:0},
  english_f:{head:'bob',cut:'corse',tone:'#192e58',bright:'#4e73ac',gold:'#b8ceec',hair:['#333545','#83889f','#eee7d0'],width:17,length:-6},
  french_f:{head:'ribbon',cut:'libre',tone:'#63508a',bright:'#ac84be',gold:'#fff0dd',hair:['#322537','#905464','#e69a85'],width:27,length:8},
  dutch_f:{head:'scarf',cut:'libre',tone:'#23616a',bright:'#4d9d98',gold:'#e2c397',hair:['#2e2228','#85563c','#edb47b'],width:26,length:-6},
  italian_f:{head:'braid',cut:'corse',tone:'#21613e',bright:'#57a37f',gold:'#e1c794',hair:['#221f2e','#514058','#bc8c8d'],width:25,length:5},
 };
 const active=!new URLSearchParams(location.search).has('colonas-anteriores');
 function get(id){return active?looks[id]:null;}
 function style(c,path,fill,edge,w=.8){const p=new Path2D(path);if(fill){c.fillStyle=fill;c.fill(p);}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p);}}
 function grad(c,x,y,x2,y2,stops){const g=c.createLinearGradient(x,y,x2,y2);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;}
 function head(c,id,pose,rig,row,col){
  const l=get(id);if(!l||!pose?.shoulder||!pose?.left)return;
  const cx=(pose.shoulder[0]+pose.left[0])*.5, cy=(pose.shoulder[1]+pose.left[1])*.5;
  const shift=row===1?Math.sin(Math.PI*col*.25)*1.1:row===2?Math.sin(Math.PI*col*.25)*.8:0;
  c.save();c.scale(c.canvas.width/rig.w,c.canvas.height/rig.h);c.translate(cx,cy);
  const ink='#251a2c',cloth=grad(c,-16,-38,18,-31,[ink,l.tone,l.bright,ink]),h=grad(c,-9,-20,16,-21,l.hair);
  // Remove the shared hat but retain the original eyes, nose, jaw, neck, and arm pixels.
  c.globalCompositeOperation='destination-out';
  style(c,'M-69 -85H61V-33 Q32 -26 15 -28 L12 -29 7 -28 3 -25 -4 -22 -68 -22Z','#000');
  if(l.head!=='tricorne')style(c,l.head==='bob'?'M-66 -34H-9L2 -15 -6 -7 -14 3 -18 20H-66Z':'M-66 -36H-9L0 -16 -8 -2 -15 10 -22 22H-66Z','#000');
  c.globalCompositeOperation='source-over';c.lineCap='round';c.lineJoin='round';
  style(c,'M-13 -19 Q-15 -34 0 -37 Q12 -40 15 -30 L14 -25 Q11 -28 7 -26 Q4 -25 2 -19 L-2 -13 -5 -15 -6 -7 -10 -9Z',h,ink);
  style(c,'M-11 -24 Q-5 -38 8 -33 M-7 -24 Q0 -35 10 -31',l.hair[0]+'00',l.hair[2]+ '92',.95);
  if(l.head==='tricorne'){
   style(c,'M-25 -30Q-20 -25 -16 -41L-9 -43Q-3 -36 7 -43Q13 -37 24 -34Q21 -27 12 -26L3 -29Q-10 -22 -25 -30Z',cloth,l.gold,1.25);
   style(c,'M-15 -35 Q-23 -40 -23 -50 Q-10 -46 -9 -37 Q-10 -32 -15 -35Z','#cb6d75','#f1b081',.6);
   style(c,'M-21 -47Q-19 -41 -12 -35',null,'#f1b081',.75);
  } else if(l.head==='bob'){
   style(c,'M-14 -23Q-17 -2 -10 3Q-5 0 -3 -8L-4 -17Q-1 -19 1 -25Q0 -31 -5 -32Z',h,ink);
   style(c,'M-11 -23Q-14 -10 -8 -3 M-8 -25Q-11 -13 -6 -8',null,l.hair[2]+'a0',.85);
   style(c,'M-10 -26 -4 -29 -2 -27 -8 -24Z',l.gold,ink,.45);
  } else if(l.head==='ribbon'){
   style(c,`M-7 -28Q-22 -44 -20 -29Q-20 -23 -10 -25 L${-22+shift} -15 -17 -13 -6 -23Q2 -24 -7 -28Z`,cloth,l.gold,.64);
   style(c,'M-15 -27 Q-9 -33 -1 -31 M-11 -25 Q-4 -29 1 -27',null,'#ffe6d9',.85);
  } else if(l.head==='scarf'){
   style(c,`M-13 -27Q-8 -34 12 -30L14 -26Q9 -28 -9 -23L-12 -19Q-22 -13 ${-27+shift} -2L-32 -5Q-25 -18 -15 -24Z`,cloth,l.gold,.68);
   style(c,'M-10 -25Q2 -29 11 -28 M-20 -13Q-24 -8 -29 -5',null,'#8de0c8',.75);
   style(c,'M-10 -23 -7 -25 -5 -22 -8 -20Z',l.gold,ink,.4);
  } else {
   for(let k=0;k<7;k++){const xx=-7-k*.85+shift*k/6,yy=-15+k*4.5;style(c,`M${xx-3} ${yy-3}Q${xx+1} ${yy-6} ${xx+4} ${yy-1}Q${xx+3} ${yy+4} ${xx-2} ${yy+4}Z`,h,ink,.75);}
   style(c,'M-13 -29 Q-5 -35 10 -32 M-10 -27 Q-3 -32 9 -30',null,l.gold,1.05);
   style(c,'M-14 13 -7 12 -8 15 -13 16Z',l.gold,ink,.5);
  }
  c.restore();
 }
 function base(c,id,pose,row,col){
  const l=get(id);if(!l||!pose?.shoulder||!pose?.left)return;
  const [x,y]=pose.hip;const b=((pose.shoulder[0]+pose.left[0])*.5-x)*.55;
  const t=(pose.shoulder[1]+pose.left[1])*.5-y+8;
  const sw=row===1?Math.sin(col*Math.PI*.25)*3:row===2?Math.sin(col*Math.PI*.25)*1.5:0;
  const free=l.cut==='libre', p=l.head;
  c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
  const fabric=grad(c,-22,0,26,15,['#231d31',l.tone,l.bright,l.tone,'#1a2230']);
  const silk=grad(c,-17,t,17,0,['#302634','#e3c9bc',l.bright,'#faf0d7',l.tone]);
  const hem=p==='ribbon'?42:p==='scarf'?32:p==='braid'?37:p==='bob'?19:28;
  const w=free?l.width-3:p==='braid'?20:15;
  if(free){
   style(c,`M-12 -5Q-15 7 ${-w+sw} ${hem-5}Q${sw} ${hem+5} ${w+sw} ${hem-6}Q17 11 12 -5Z`,fabric,'#272332');
   style(c,`M${-w+sw} ${hem-6}Q${sw-2} ${hem+4} ${w+sw-1} ${hem-7}`,null,l.gold,1.15);
   for(let k=-2;k<=2;k++){const xx=k*4;style(c,`M${xx} 0Q${xx+sw*.24} 13 ${xx*1.9+sw} ${hem-4}`,null,k%2?l.gold+'70':'#241c357f',.85);}
   style(c,`M${b-11} ${t-2}Q${b-1} ${t+7} ${b+12} ${t-2}Q14 -18 13 -7Q1 -3 -12 -6Z`,silk,'#3e3248');
   style(c,`M${b-10} ${t-2}Q${b} ${t+9} ${b+12} ${t-2} M-12 -6Q0 -3 13 -7`,null,l.gold,1.55);
  }else{
   for(const s of [-1,1]){
    const end=hem+(s===-1?5:-3);
    style(c,`M${s*2} -3Q${s*15} -5 ${s*15} 4L${s*w+sw} ${end}Q${s*9+sw} ${end+4} ${s*5+sw} ${end-1}L${s*2} 2Z`,fabric,'#221822');
    style(c,`M${s*12} 2Q${s*13} 10 ${s*w+sw} ${end-1}L${s*5+sw} ${end-1}`,null,l.gold,.85);
   }
   style(c,`M${b-10} ${t}Q${b-5} ${t-4} ${b} ${t+3}Q${b+5} ${t-3} ${b+11} ${t}C${b+16} ${t+9} 11 -12 9 -4Q4 0 0 1Q-7 -1 -9 -4C-11 -13 ${b-15} ${t+10} ${b-10} ${t}Z`,fabric,l.gold,1.1);
   style(c,`M${b-8} ${t+3}Q${b-4} -16 -6 -5 M${b+8} ${t+3}Q${b+6} -16 6 -5`,null,l.gold+'bd',.85);
   for(let k=0;k<4;k++){const yy=-7-k*4;style(c,`M-3 ${yy} 3 ${yy-2} M3 ${yy} -3 ${yy-2}`,null,l.gold,.68);}
  }
  // Light catches the stitched panels, not the transparent space outside them.
  if(!free)for(const side of [-1,1])for(let j=0;j<2;j++){
   const a=side*(6+j*3),z=side*(8+j*3)+sw*.65;
   style(c,`M${a} 2Q${a+sw*.45} 9 ${z} ${hem-4}`,null,j?l.gold+'63':'#281f3d80',j?.52:1.02);
  }
  if(p==='ribbon')style(c,'M-12 -6Q0 -3 13 -7 M-9 -4Q0 -1 10 -5',null,l.gold+'a0',.55);
  if(p==='braid')style(c,'M-9 -1 Q0 2 10 -3 M-5 0 -2 4 2 0 4 3 7 -1',null,l.gold,.67);
  if(p==='scarf')style(c,`M-9 -10Q0 -6 12 -10L14 -5Q-1 2 -11 -4Z`,l.tone,l.gold);
  if(p==='ribbon')for(const S of [pose.left,pose.shoulder]){let a=S[0]-x,n=S[1]-y;style(c,`M${a-6} ${n+2}Q${a-9} ${n-7} ${a} ${n-7}Q${a+8} ${n-5} ${a+7} ${n+2}Q${a} ${n+5} ${a-6} ${n+2}Z`,silk,l.gold,.6);}
  c.restore();
 }
 return {get,head,base};
})();
