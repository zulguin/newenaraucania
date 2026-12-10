// Three hand-authored high-resolution arena finishes. No texture downloads; retain the weapon slot and move book.
const arenaForjaCache=new Map();
function arenaForjaDibuja(row,dye,art){
 const kind=dye.id==="arena-latigo-verde"?"cadena":dye.id==="arena-subsuelo-azul"?(row.model==="topo-king-weapon"?"baston":"macana"): /^castillo-(normal|dificil|infierno)-0-arma$/.test(row.id)?"alabarda":null;
 if(!kind)return null;
 const key=kind+":"+dye.id;if(arenaForjaCache.has(key))return arenaForjaCache.get(key);
 const c=document.createElement("canvas");c.width=384;c.height=512;const p=c.getContext("2d");
 p.scale(2,2);p.lineJoin="round";p.lineCap="round";
 let seed=201624;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const metal=(x,y,X,Y,colors)=>{const g=p.createLinearGradient(x,y,X,Y);colors.forEach(([a,b])=>g.addColorStop(a,b));return g;};
 function fig(v){p.beginPath();v.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();}
 function poly(v,fill,edge,wt=1){
  fig(v);if(fill){p.fillStyle=fill;p.fill();}if(edge){p.strokeStyle=edge;p.lineWidth=wt;p.stroke();}
 }
 function line(v,ink,wt=1){
   p.beginPath();v.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.strokeStyle=ink;p.lineWidth=wt;p.stroke();
 }
 function speck(v,x,y,w,h,n){
  p.save();fig(v);p.clip();
  for(let i=0;i<n;i++){
   p.fillStyle=i%3?"#ffffff14":"#08101b44";p.fillRect(x+rand()*w,y+rand()*h,.45+rand()*1.2,.45+rand()*1.75);
  }
  for(let i=0;i<13;i++){
   const a=x+rand()*w,b=y+rand()*h,l=3+rand()*13;line([[a,b],[a+l,b-l*.21]],i%2?"#c2d6e94d":"#02071168",.6+rand()*.7);
  }p.restore();
 }
 function rivet(x,y,r=2){
  p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fillStyle="#151c28";p.fill();p.beginPath();p.arc(x-.28,y-.40,r*.62,0,Math.PI*2);p.fillStyle="#dbe8f1";p.fill();
 }
 function sello(x,y,size,col){
  p.save();p.translate(x,y);p.scale(size,size);
  poly([[0,-13],[10,-7],[11,5],[0,13],[-11,5],[-10,-7]],"#151c2b","#cbd8e6",1.35);
  poly([[0,-9],[7,-5],[7,4],[0,9],[-7,4],[-7,-5]],col);
  line([[-4,-4],[4,5],[-3,-4]],"#f9eccc",1.45);line([[4,-4],[-4,5],[3,-4]],"#f9eccc",1.45);
  line([[-5,1],[-2,4]],"#f9eccc");line([[5,1],[2,4]],"#f9eccc");p.restore();
 }
 function grip(x,y,w,h,angle,acc){
  p.save();p.translate(x,y);p.rotate(angle);
  const v=[[-w*.52,-h*.52],[w*.50,-h*.54],[w*.45,h*.51],[-w*.48,h*.54]];
  poly(v,metal(-w*.55,0,w*.55,0,[[0,"#101720"],[.3,"#654638"],[.58,"#92705b"],[1,"#2f2228"]]),"#16151c",1.55);
  for(let j=-h*.47;j<h*.54;j+=5.8){
   poly([[-w*.48,j],[w*.46,j-2],[w*.47,j+1.3],[-w*.46,j+3]],"#372633");
   line([[-w*.42,j+.3],[w*.43,j-1.6]],acc,.58);
  }
  for(const j of [-h*.50,h*.49]){
   poly([[-w*.61,j-1.9],[w*.60,j-2],[w*.53,j+2.9],[-w*.53,j+3]],"#596a7c","#d4c8a9",.94);
   rivet(0,j+.15,1.5);
  }
  p.restore();
 }
 const sclr=kind==="cadena"?"#178b77":kind==="alabarda"?"#623f94":"#267fa6";
 if(kind==="cadena"){
  const pts=[];
  // The heavy links get slightly thinner toward the hooked head.
  for(let i=0;i<27;i++){
   const u=i/26,ang=2.12+u*5.02,r=77-u*22;
   pts.push([99+r*Math.cos(ang),164+(r*.78)*Math.sin(ang)]);
  }
  for(let i=0;i<pts.length;i++){
   const [x,y]=pts[i],next=pts[Math.min(i+1,pts.length-1)],prev=pts[Math.max(0,i-1)],r=Math.atan2(next[1]-prev[1],next[0]-prev[0]);
   p.save();p.translate(x,y);p.rotate(r);
   const size=(1-i*.012),rx=6.6*size,ry=(i%2===0?4.2:2.7)*size;
   p.beginPath();p.ellipse(0,0,rx,ry,0,0,6.283);p.lineWidth=3.2*size;p.strokeStyle="#14212a";p.stroke();
   p.lineWidth=1.9*size;p.strokeStyle=metal(-rx,-ry,rx,ry,[[0,"#565f6c"],[.27,"#d7efe8"],[.56,"#94e6d9"],[1,"#224047"]]);p.stroke();
   p.restore();
  }
  const [x,y]=pts[pts.length-1];p.save();p.translate(x,y);p.rotate(.43);
  const hook=[[0,-8],[14,-15],[30,-12],[36,-3],[29,11],[13,14],[23,3],[21,-4],[11,-4],[6,6],[-5,2]];
  poly(hook,metal(-7,0,30,14,[[0,"#1a3439"],[.36,"#b8e2d6"],[.57,"#49bbab"],[1,"#293a48"]]),"#152735",1.9);
  line([[12,-12],[27,-10],[33,-4],[27,8]],"#edfff6",1.3);speck(hook,-5,-16,41,32,72);p.restore();
  const start=pts[0];grip(start[0]-8,start[1]+13,10,31,.52,"#8caea0");
  sello(start[0]+2,start[1]-1,.66,sclr);
 }else{
  const shaft=[[90,70],[102,69],[104,219],[101,242],[94,250],[87,241],[85,220],[87,134]];
  poly(shaft,metal(83,0,107,0,[[0,"#101722"],[.18,"#3a4a5e"],[.50,"#8a9baa"],[.68,"#798594"],[1,"#2a2e3a"]]),"#151a24",1.8);
  speck(shaft,85,75,26,159,128);line([[93,83],[93,140],[91,171]],"#f3f7fa78",1.1);
  grip(95,176,16,53,-.02,"#c6a09d");
  poly([[88,222],[103,221],[104,236],[96,247],[88,238]],"#4a5a6a","#c9d8e4");rivet(96,230,1.7);
  if(kind==="alabarda"){
   const blade=[[98,21],[115,8],[124,30],[119,47],[129,51],[149,45],[170,32],[180,24],[177,65],[168,91],[151,111],[128,114],[114,100],[103,82],[88,88],[65,96],[46,91],[34,72],[56,75],[72,67],[84,51],[92,37]];
   poly(blade,metal(38,25,177,118,[[0,"#455265"],[.32,"#a4adbd"],[.49,"#313945"],[.78,"#5d6e85"],[.9,"#b2c5dd"],[1,"#3b4a5b"]]),"#161d2c",2);
   speck(blade,39,11,137,107,460);
   poly([[124,61],[145,59],[170,42],[165,70],[153,93],[137,97],[126,86]],metal(125,54,167,105,[[0,"#8066a3"],[.49,"#493b62"],[1,"#9976c5"]]),"#c7ace9",1.0);
   poly([[112,11],[121,28],[111,47],[105,33]],"#8c78a7","#d5c6e2",1);
   line([[177,29],[170,72],[155,100],[138,107],[128,106]],"#e8f4ff",2.2);
   line([[35,74],[51,89],[68,91],[86,82]],"#b7c9d6",1.35);
   line([[146,70],[148,77],[142,81],[145,85]],"#e9ccff",1.1);
   sello(102,68,1.04,sclr);rivet(101,100);rivet(97,117);
  }else{
   const stone=kind==="macana"?[[95,22],[119,28],[146,50],[138,76],[119,98],[98,111],[77,99],[52,78],[53,53],[70,32]]:
    [[100,9],[119,24],[134,56],[123,84],[105,108],[86,102],[65,82],[58,62],[69,36]];
   const body=metal(55,16,138,107,[[0,"#c1f4ff"],[.23,"#54b7db"],[.49,"#254778"],[.73,"#426b9a"],[1,"#a4dded"]]);
   poly(stone,body,"#22354e",2.65);speck(stone,55,12,87,100,290);
   poly([[100,11],[114,31],[111,62],[99,86],[83,59],[82,31]],metal(71,14,117,83,[[0,"#f6feff"],[.46,"#72cbee"],[1,"#2b5585"]]),"#c2ecff",1.25);
   poly([[81,32],[75,49],[78,74],[89,88],[70,76],[65,60]],"#52a1cb","#b6e5f5",.85);
   poly([[114,31],[130,55],[124,78],[110,91],[106,81],[114,62]],"#294f76","#6fb3dc",1);
   line([[94,30],[98,51],[94,67],[103,75],[97,91]],"#ddfbff",1.25);
   poly([[65,79],[87,91],[89,103],[102,111],[115,96],[132,82],[125,105],[108,122],[83,119],[70,107]],"#455e7a","#b8cedf",1.55);
   sello(97,107,.77,sclr);rivet(78,103,1.9);rivet(115,104,1.9);
  }
 }
 const image=c,pivote=kind==="cadena"?[.27,.82]:[.493,.687],result={image,pivote};
 arenaForjaCache.set(key,result);return result;
}
