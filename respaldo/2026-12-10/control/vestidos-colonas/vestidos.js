/* Capas de vestuario 2D; usan la cadera, hombros y reloj del sprite original. */
const NewenVestidos=(()=>{
 const adultas=new Set(["spanish_f","english_f","french_f","dutch_f","italian_f"]);
 const on=!new URLSearchParams(location.search).has("vestidos-anteriores");
 const get=(id,p)=>on&&adultas.has(id)&&p?p.layout:null;
 const name=["Vestido de viaje","Vestido de guerra","Gala de duelo"];
 function paint(c,id,p,pose,row,col,time,part){
  let spec=p?.parts?p.parts[part]||null:p;
  const cut=get(id,spec);if(cut==null||!pose?.hip||!pose?.shoulder||!pose?.left)return false;
  p=spec;
  const hip=pose.hip,x=hip[0],y=hip[1];
  const ax=(pose.shoulder[0]+pose.left[0])*.5,ay=(pose.shoulder[1]+pose.left[1])*.5;
  const chest=Math.min(-17,ay-y+3);
  const bend=Math.max(-7,Math.min(7,(ax-x)*.58));
  const phase=(row===1?Math.sin(col*Math.PI*.25)*2.8:row===2?Math.sin(col*Math.PI*.15)*1.5:0)+Math.sin(time*4)*.42;
  const turnout=row===2?3.4:0;
  const [shadow,mid,high]=p.colors;
  const tones=cut===0?["#192f3a",mid,"#e1d7be"]:cut===1?["#202730","#536875",high]:["#281e31",mid,"#ead3a0"];
  const [low,lit,edge]=tones;
  const split=cut===1||cut===2;
  const len=cut===0?42:cut===1?35:52;
  const wide=cut===0?27:cut===1?22:33;
  c.save();c.translate(x,y);c.lineCap="round";c.lineJoin="round";
  function ink(s,a="#1a202a",w=.79){c.strokeStyle=a;c.lineWidth=w;c.stroke(s);}
  function ribbon(panel,side,back=false){
   const g=c.createLinearGradient(-wide,-7,wide,20);
   g.addColorStop(0,low);g.addColorStop(.29,lit);g.addColorStop(.56,shadow);g.addColorStop(.84,lit);g.addColorStop(1,low);
   c.fillStyle=g;c.fill(panel);ink(panel,low,.76);
   c.save();c.clip(panel);
   const fall=c.createLinearGradient(0,0,0,len+16);
   fall.addColorStop(0,"#110e234a");fall.addColorStop(.48,"#09182500");fall.addColorStop(1,"#10122166");
   c.fillStyle=fall;c.fillRect(-wide-14,-8,wide*2+39,len+31);
   for(let j=0;j<(back?3:5);j++){
    const u=side*(1+j*3.2),v=side*(3+j*4.7),t=phase+(side>0?2:0),end=len+(back?6:0);
    const P=new Path2D();P.moveTo(u,-1);P.bezierCurveTo(u+side*1.2,13,v-side*2.2,29,v+t,end);
    ink(P,"#14232c60",1.9+j*.17);
    const L=new Path2D();L.moveTo(u+1,3);L.bezierCurveTo(u+side*1.2+1,18,v-side*2.2+1,29,v+t+1,end-3);
    c.globalAlpha*=.60;ink(L,cut===1?"#a6bacb":edge,.54+j*.06);c.globalAlpha/=.60;
   }
   c.restore();
  }
  function hemEdge(side,x,y,b=0){
   const p1=new Path2D();p1.moveTo(side*2,y-4+b);
   p1.bezierCurveTo(side*9,y+4+b,x-side*5,y+1+b,x,y-11+b);
   ink(p1,cut===0?"#e9dfcb":edge,cut===2?1.35:1.02);
   if(cut===2)ink(p1,"#57957445",3.1);
  }
  if(part==="back"){
   if(cut===1){
    const a=new Path2D();a.moveTo(bend-9,chest+4);a.bezierCurveTo(bend-20,chest+3,-20,10,-30+phase,22);
    a.bezierCurveTo(-25,30,-10,37,4,33);a.bezierCurveTo(-6,10,7,chest+6,bend-9,chest+4);a.closePath();
    ribbon(a,-1,true);
   } else if(cut===2){
    for(const s of [-1,1]){
     const a=new Path2D();a.moveTo(bend+s*6,chest+4);a.bezierCurveTo(bend+s*16,chest-4,s*19,16,s*34+phase,48);
     a.bezierCurveTo(s*40+phase,51,s*33+phase,62,s*20+phase,62);a.bezierCurveTo(s*16,33,s*8,chest+1,bend+s*6,chest+4);a.closePath();
     ribbon(a,s,true);
    }
   }else{
    const a=new Path2D();a.moveTo(bend-5,chest+2);a.bezierCurveTo(-18,chest+4,-16,6,-23+phase,22);
    a.quadraticCurveTo(-11,24,-6,17);a.quadraticCurveTo(-9,-8,bend-5,chest+2);a.closePath();ribbon(a,-1,true);
   }
   c.restore();return true;
  }
  if(split){
   for(const s of [-1,1]){
    const S=(xx)=>s*xx;
    const a=new Path2D();a.moveTo(S(1.8),-2);a.bezierCurveTo(S(8),-5,S(12),-2,S(14),5);
    a.bezierCurveTo(S(19),15,S(wide-3)+phase,len-12,S(wide)+phase,len-9);
    a.bezierCurveTo(S(wide-2)+phase,len-1,S(12)+phase,len+2,S(6)+phase,len-1);
    a.bezierCurveTo(S(8)+s*turnout,len-16,S(3),16,S(1.8),-2);a.closePath();
    ribbon(a,s);hemEdge(s,S(wide)+phase,len);
   }
  }else{
   const a=new Path2D();a.moveTo(-10,-5);a.bezierCurveTo(-13,8,-24+phase,22,-wide+phase,len-5);
   a.bezierCurveTo(-12+phase,len+4,14+phase,len+6,wide+phase,len-5);
   a.bezierCurveTo(23+phase,15,15,6,10,-5);a.closePath();
   ribbon(a,-1);const st=new Path2D();st.moveTo(-wide+phase,len-6);st.quadraticCurveTo(3+phase,len+4,wide+phase,len-7);
   ink(st,edge,1.7);ink(st,"#cbb9a3",.70);
  }
  const top=new Path2D();top.moveTo(bend-10,chest+.2);top.quadraticCurveTo(bend,chest+(cut===1?5:8),bend+11,chest+.4);
  top.bezierCurveTo(bend+15,chest+8,12,-9,9.5,-1.4);top.quadraticCurveTo(3,4,-9,-1.7);
  top.bezierCurveTo(-12,-11,bend-14,chest+9,bend-10,chest+.2);top.closePath();
  const f=c.createLinearGradient(-14,0,13,0);f.addColorStop(0,low);f.addColorStop(.25,lit);f.addColorStop(.55,shadow);f.addColorStop(.81,lit);f.addColorStop(1,low);
  c.fillStyle=f;c.fill(top);ink(top,edge,.78);
  c.save();c.clip(top);
  const neck=new Path2D();neck.moveTo(bend-12,chest+3);neck.quadraticCurveTo(bend-1,chest+11,bend+13,chest+3);
  ink(neck,cut===0?"#eadfca":edge,cut===0?2.25:1.13);
  for(let j=-1;j<=1;j++){
   const a=new Path2D();a.moveTo(bend+j*6,chest+8);a.bezierCurveTo(bend+j*7,chest+12,j*6, -13,j*4,-2);
   ink(a,cut===1?"#b0c6d9":edge,cut===1?1.12:.61);
  }
  if(cut===2||cut===1){
   c.fillStyle=cut===1?"#d5dce7":edge;
   for(let j=0;j<4;j++)for(const s of [-1,1]){c.beginPath();c.ellipse(s*(4.4+j*.85),-5-j*3.5,.78,.64,0,0,Math.PI*2);c.fill();}
  }
  c.restore();
  const belt=new Path2D();belt.moveTo(-10,-2);belt.quadraticCurveTo(1,2,11,-2);
  ink(belt,low,2.3);ink(belt,edge,1.24);
  c.fillStyle=edge;c.strokeStyle=low;c.lineWidth=.65;c.beginPath();c.ellipse(.8,.25,1.65,1.03,0,0,Math.PI*2);c.fill();c.stroke();
  // Small cap sleeves sit over shoulder anchors; never paint over the forearm or hand.
  for(const point of [pose.shoulder,pose.left]){
   const sx=point[0]-x,sy=point[1]-y;
   if(Math.abs(sx-bend)>25||sy>chest+15)continue;
   c.save();c.translate(sx,sy);c.rotate(sx<0?-.21:.22);
   const a=new Path2D();
   a.moveTo(-5,.5);a.bezierCurveTo(-5,-4.2,2.5,-5.5,5,-.5);a.bezierCurveTo(4,3,1,4.4,-5,.5);a.closePath();
   const g=c.createLinearGradient(0,-4,0,4);
   g.addColorStop(0,cut===0?"#fff0d8":"#e2c9aa");g.addColorStop(.55,cut===0?"#d1bfab":lit);g.addColorStop(1,low);
   c.fillStyle=g;c.fill(a);ink(a,low,.50);
   c.restore();
  }
  c.restore();return true;
 }
 return Object.freeze({get,paint,name});
})();

window.NewenVestidos=NewenVestidos;
