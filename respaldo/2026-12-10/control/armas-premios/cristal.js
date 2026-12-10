// A physical crystal weapon silhouette replaces the small square inventory illustration.
const arenaTopoSprites=new Map();
function arenaTopoFisico(row,art){
 if(!row?.topo||!art||!["topo-titan-weapon","topo-lord-weapon","topo-king-weapon"].includes(row.model))return art;
 if(arenaTopoSprites.has(row.model))return {...art,image:arenaTopoSprites.get(row.model),pivote:[.505,.685]};
 const c=document.createElement("canvas");c.width=192;c.height=256;const p=c.getContext("2d");
 const staff=row.model==="topo-king-weapon",lav=row.model==="topo-lord-weapon",t=staff?"#e1a4ff":lav?"#e9a46a":"#a5dcaf";
 function path(points,fill,stroke,width=2){
  p.beginPath();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();p.fillStyle=fill;p.fill();
  if(stroke){p.strokeStyle=stroke;p.lineWidth=width;p.stroke();}
 }
 const shaft=p.createLinearGradient(83,0,107,0);
 shaft.addColorStop(0,"#252436");shaft.addColorStop(.61,"#987d86");shaft.addColorStop(1,"#332736");
 path([[91,89],[106,82],[107,199],[103,241],[94,247],[87,239],[88,189]],shaft,"#191923",2.5);
 for(let y=163;y<211;y+=7){path([[89,y],[105,y-4],[104,y+2],[89,y+6]],"#634c51","#33303c",1);}
 path([[84,94],[98,77],[114,88],[111,108],[96,118],[84,107]],"#64596a","#ddc5ae",2.8);
 const a=p.createLinearGradient(54,0,130,105);a.addColorStop(0,t);a.addColorStop(.42,staff?"#7f48ba":lav?"#aa512e":"#56836a");a.addColorStop(1,"#302741");
 path(staff?[[97,12],[121,37],[125,65],[111,91],[91,91],[68,65],[75,40]]:[[96,26],[124,33],[142,62],[127,82],[114,106],[88,99],[59,82],[49,60],[72,33]],a,t,3);
 path([[97,staff?12:28],[109,46],[103,83],[89,73],[75,53]],"#ffffff38",t,1.4);
 path([[106,45],[staff?120:139,59],[staff?113:119,88],[103,82]],"#17172c56",t,1.5);
 path([[93,105],[75,91],[66,71],[87,81],[96,97]],"#584963",t,2);
 path([[104,99],[119,83],[126,67],[133,78],[121,103]],"#3e3450",t,2);
 p.fillStyle="#e8fbfa";for(const [x,y,r] of [[104,49,2.6],[79,52,1.5],[95,25,1.8]]){p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill();}
 arenaTopoSprites.set(row.model,c);
 return {...art,image:c,pivote:[.505,.685]};
}
