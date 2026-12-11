// Same billboard footprint at gameplay scale. Locally painted and reused by
// the existing 2 variants per biome; no downloads or extra meshes.
function patioPerimetroPintar(p,c,k,variant){
 const rng=arenaBioRng(947+k.length*17+variant*53);
 p.save();
 p.globalCompositeOperation="source-atop";
 // Material grain is generated while the sprite texture is made, not per frame.
 for(let j=0;j<560;j++){
  const x=25+rng()*105,y=24+rng()*128,length=.4+rng()*3.4;
  if(rng()<.61){p.fillStyle=rng()<.52?"#f7ebc92c":"#0a152530";p.fillRect(x,y,length,.43+rng()*.75);}
  else{p.strokeStyle=rng()<.5?"#fff2c528":"#17101948";p.lineWidth=.42+rng()*.6;p.beginPath();p.moveTo(x,y);p.lineTo(x+length,y+rng()*1.5);p.stroke();}
 }
 if(k==="osario"){
  const stone=p.createLinearGradient(45,55,113,74);stone.addColorStop(0,"#cfb7957a");stone.addColorStop(.35,"#88786b48");stone.addColorStop(1,"#29293895");
  arenaBioPoly(p,[[45,139],[48,61],[65,48],[94,48],[106,65],[109,139]],stone);
  for(const a of [[56,85,68,81,79,83],[57,92,84,91,95,88],[57,98,71,95,82,98]])arenaBioLine(p,[[a[0],a[1]],[a[2],a[3]],[a[4],a[5]]],"#342b35",1.8);
  arenaBioLine(p,[[99,70],[92,83],[97,91],[93,101],[99,123]],"#352d39",2.0);
  arenaBioLine(p,[[100,71],[93,83],[99,91],[94,101]],"#bdab926a",1.15);
 }else if(k==="muelle"||k==="bastion"){
  for(let j=0;j<11;j++){const x=60+rng()*26;aWood(p,x,rng);}
  if(k==="bastion"){
   const f=p.createLinearGradient(78,49,127,60);f.addColorStop(0,"#d4836277");f.addColorStop(.34,"#542238b9");f.addColorStop(.66,"#893c54a1");f.addColorStop(1,"#da8a5c94");
   arenaBioPoly(p,[[79,43],[126,47],[128,98],[105,85],[79,96]],f);
   arenaBioLine(p,[[122,52],[123,70],[119,83],[121,91]],"#fed586",1.8);
   arenaBioLine(p,[[95,80],[101,73],[107,76],[113,67]],"#de9b688c",1.1);
   arenaBioLine(p,[[101,50],[110,64],[103,73],[95,62],[101,50]],"#f5d58d",1.5);
  }else{
   arenaBioLine(p,[[95,62],[111,60],[112,73],[96,75],[95,62]],"#fff2b4",1.25);
   for(const y of [46,51,56])arenaBioLine(p,[[91,y],[97,y+2],[102,y+1]],"#5a433c",1.3);
  }
 }else if(k==="mar"){
  for(const [x,y,col] of [[48,111,"#ffb3b395"],[81,101,"#ffe0ad97"],[106,118,"#d6a7e9ad"]]){
   arenaBioLine(p,[[x-5,y-22],[x-6,y-4],[x-2,y+15]],col,1.6);
   for(let j=0;j<11;j++){const X=x+rng()*6-2,Y=y-26+rng()*45;arenaBioOval(p,X,Y,.8+rng()*1.2,.7,col);}
  }
  arenaBioLine(p,[[57,142],[70,137],[77,139],[89,130],[99,136]],"#b1d6cc80",2.0);
 }else if(k==="hielo"||k==="cueva"||k==="magia"){
  const base=k==="hielo"?"#51bcef":k==="magia"?"#bd83ed":"#9e89d4";
  const f=p.createLinearGradient(50,135,83,34);f.addColorStop(0,"#1119309e");f.addColorStop(.48,base+"40");f.addColorStop(1,"#f3f4ffb2");
  arenaBioPoly(p,[[50,142],[55,80],[73,25],[83,75],[91,128],[76,143]],f);
  arenaBioLine(p,[[73,34],[68,67],[78,96],[68,126]],"#eeeaffb9",1.9);
  arenaBioLine(p,[[86,89],[72,112],[81,134]],base+"c3",1.05);
  arenaBioLine(p,[[42,95],[39,111],[47,123],[41,140]],"#e5f6ff76",1.1);
 }else if(k==="volcan"){
  arenaBioPoly(p,[[41,138],[53,107],[69,99],[80,109],[93,103],[107,122],[114,140]],"#452b35b0");
  arenaBioLine(p,[[50,137],[63,120],[73,125],[89,104],[98,119]],"#b24b37",4.0);
  arenaBioLine(p,[[50,135],[63,120],[73,124],[89,105]],"#ffd28a",1.55);
 }else if(k==="forja"){
  const m=p.createLinearGradient(42,122,101,99);m.addColorStop(0,"#776761");m.addColorStop(.51,"#998a80");m.addColorStop(.60,"#beb5a4");m.addColorStop(1,"#494a51");
  arenaBioPoly(p,[[46,138],[58,107],[80,101],[98,109],[108,136]],m);
  arenaBioLine(p,[[54,128],[63,114],[84,114],[94,108]],"#ded3bead",1.85);
  for(const [x,y] of [[56,129],[63,121],[82,121],[99,131]]){arenaBioOval(p,x,y,2.4,2.1,"#38333b");arenaBioOval(p,x-.45,y-.52,1.15,1.05,"#c1ab88");}
 }
 p.restore();
}
function aWood(p,x,rng){
 const y=38+rng()*27,v=116+rng()*20;
 arenaBioLine(p,[[x,y],[x+1.7,(y+v)*.5],[x-.18,v]],rng()<.52?"#d0a17656":"#1b1a244e",.6+rng()*.6);
}
