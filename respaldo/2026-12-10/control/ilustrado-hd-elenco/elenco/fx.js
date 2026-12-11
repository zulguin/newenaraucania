// Pincel de combate. Solo dibuja sobre el alfa existente; sin nuevos flashes/avisos.
const newenFxHD=!new URLSearchParams(location.search).has("fx-anterior");
function newenPincelFX(c,id){
 if(!newenFxHD)return;
 c.save();c.globalCompositeOperation="source-atop";c.lineCap="round";
 const cold=id==="shaft"||id==="birdTail";
 const seed=id==="edgeCut"?3:7;
 for(let i=0;i<11;i++){
  const x=60+i*14,y=78-(id==="edgeCut"?Math.pow(i/11,1.6)*41:0)+Math.sin(i*2.5+seed)*19;
  const gradient=c.createLinearGradient(x-11,y+5,x+16,y);
  gradient.addColorStop(0,"#fff2cb00");gradient.addColorStop(.67,cold?"#c0ffff91":"#fff3d98d");
  gradient.addColorStop(1,cold?"#e8fffd2b":"#ffeccc31");
  c.strokeStyle=gradient;c.lineWidth=i%3===0?1.1:.64;
  c.beginPath();c.moveTo(x-11,y+6);c.quadraticCurveTo(x,y+3,x+16,y);c.stroke();
 }
 c.restore();
}
function newenPulsoFX(tag,stage,k){
 if(!newenFxHD||stage==="wind")return 1;
 if(["edgeCut","slash","flash","muzzle","wave","foam","hex","ember","ice","bolt"].includes(tag)){
  // Visible contact first, soft falloff; same lifetime and fixed pool.
  const q=Math.max(0,Math.min(1,k));
  return (stage==="hit"?.89:.94)+(stage==="hit"?.16:.09)*Math.sin(Math.PI*Math.sqrt(q));
 }
 return 1;
}
