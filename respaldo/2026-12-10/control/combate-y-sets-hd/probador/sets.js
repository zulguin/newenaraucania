/* Newen · prototipo de vestuario; recetas locales, nunca inventario. */
const NewenWardrobe=(()=>{
 const grades=["Básico","Reforzado","Veterano","Épico","Legendario","Mítico"];
 const families=[
  {key:"bosque", name:"Bosque", names:["Sendero de Maqui","Guardia de Araucaria","Custodio del Sotobosque"],rgb:["#283b2e","#477b60","#c6df93"],detail:"cuero verde y costuras de hoja"},
  {key:"marea", name:"Marea", names:["Vigía del Estuario","Corsario de la Bruma","Guardián del Abismo"],rgb:["#1f344c","#417d9a","#a8f0ed"],detail:"acero salino y surcos de escama"},
  {key:"forja", name:"Forja", names:["Brasa del Camino","Centinela de Cobre","Temple de Obsidiana"],rgb:["#45282c","#aa4e3c","#ffd690"],detail:"cobre martillado y remaches"},
  {key:"cielo", name:"Cielo", names:["Explorador del Alba","Halcón de Altura","Vigía de la Estrella"],rgb:["#263857","#7365b1","#ead8ff"],detail:"acero violeta y biseles claros"},
  {key:"corona", name:"Corona", names:["Marcha del Umbral","Guardia del Escudo","Pacto de la Corona"],rgb:["#392c39","#8d6754","#f7d392"],detail:"paño burdeos y oro envejecido"}
 ];
 const models=families.flatMap((f,i)=>f.names.map((name,j)=>Object.freeze({id:f.key+"-"+(j+1),name,family:f.name,pattern:i,layout:j,colors:Object.freeze(f.rgb),finish:f.detail})));
 const bonusNames=["Guardián del bosque","Pulso de marea","Templanza de forja","Brillo del alba","Porte de la Corona"];
 const byId=new Map(models.map(m=>[m.id,m]));
 const slots=Object.freeze({armor:true,back:true,weapon:true}), cache=new Map(),painter=new Map();
 let cachePixels=0; const budget=3200000;
 const cap=(n,a,b)=>Math.min(b,Math.max(a,n));
 const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
 const grade=g=>cap(Math.trunc(Number(g)||0),0,5);
 const smooth=(a,b,v)=>{const t=cap((v-a)/(b-a),0,1);return t*t*(3-2*t);};
 function catalogue(id){
  if(!id||!Object.hasOwn(de.names,id))return [];
  const weapon=ta.heroes[id]?.weapon||de.names[id].weapon;
  return models.map(m=>{
   const setId=id+"/"+m.id,armor="Armadura · "+m.finish,back=["Capa","Doble caída","Manto abierto"][m.layout];
   const pieces=[["weapon","Arma",weapon],["armor","Armadura",armor],["back","Espalda",back]].map(([slot,label,look])=>({id:setId+"/"+slot,setId,hero:id,slot,label,look}));
   return {id:setId,hero:id,model:m.id,name:m.name,family:m.family,weapon,armor,back,pieces,bonus:{key:"set/"+setId,label:bonusNames[m.pattern],need:3},grades:grades.slice()};
  });
 }
 function selectedBonus(id,raw){
  if(!Array.isArray(raw)||raw.length!==3)return null;
  const sets=catalogue(id);
  return sets.find(s=>s.pieces.every(piece=>raw.some(a=>(typeof a==="string"?a:a?.id)===piece.id)))?.bonus??null;
 }
 function recipe(id,model,rank){const m=byId.get(model);if(!m||!Object.hasOwn(de.names,id))return null;const g=grade(rank);return {...m,g,hero:id,token:id+"/"+model+"/"+g};}
 function resolve(id,model,rank){
  const fit=recipe(id,model,rank),spec=fit?catalogue(id).find(x=>x.model===model):null;
  return spec?{...fit,setId:spec.id,weapon:spec.weapon,pieces:spec.pieces.map(x=>({...x,grade:fit.g})),bonus:spec.bonus}:null;
 }
 function material(im,p,kind,base=null){
  if(!p||!im)return im;
  const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!w||!h||w*h>1024*1024)return im;
  let record=cache.get(im);
  if(!record){record=new Map();cache.set(im,record);}
  cache.delete(im);cache.set(im,record);
  const key=p.token+"/"+kind;
  if(record.has(key)){const hit=record.get(key);record.delete(key);record.set(key,hit);return hit;}
  const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d",{willReadFrequently:true});
  g.drawImage(im,0,0);const frame=g.getImageData(0,0,w,h),d=frame.data,original=d.slice();
  let plain=null;
  if(base){
   g.clearRect(0,0,w,h);g.drawImage(base,0,0,w,h);plain=g.getImageData(0,0,w,h).data;g.clearRect(0,0,w,h);
  }
  const [lo,mid,hi]=p.colors.map(hex), details=[1.5,2.0,2.5,3.5,4.7,6.1][p.g],arm=kind==="armor";
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const i=4*(y*w+x),a=original[i+3];if(a<92)continue;
   const yy=y/h,xx=x/w, r=original[i],gg=original[i+1],b=original[i+2],L=.22*r+.71*gg+.07*b;
   const alpha=smooth(91,225,a),inside=smooth(80,232,Math.min(original[i-1],original[i+7],original[i-w*4+3],original[i+w*4+3]));
   let near=1;
   if(plain){
    const delta=Math.abs(plain[i]-r)+Math.abs(plain[i+1]-gg)+Math.abs(plain[i+2]-b);
    const skin=(r>b+28&&r>gg+16)&&yy<.48?smooth(.18,.49,yy):1;
    near=smooth(.23,.34,yy)*(1-smooth(.86,.94,yy))*(plain[i+3]<95?1:smooth(52,123,delta))*skin;
   }
   const slope=.06*(original[i-4]-original[i+4])+.12*(original[i-w*4+1]-original[i+w*4+1]);
   const p1=p.layout===0?Math.cos(xx*24+yy*34):p.layout===1?Math.cos(xx*50-yy*11):Math.cos(Math.abs(xx-.50)*39-yy*38);
   const o=p.pattern===0?Math.sin(xx*105+yy*25):p.pattern===1?Math.sin(yy*100+5*Math.sin(xx*40)):p.pattern===2?Math.sin(xx*113-yy*83):p.pattern===3?Math.cos(xx*81)*Math.sin(yy*70):Math.cos(xx*50+yy*103);
   let emblem=0;
   if(arm&&yy>.30&&yy<.59){
    const u=xx-.50,v=yy-.426;
    const width=.006+p.g*.0018;
    const ridge=p.layout===0?Math.abs(u+v*.53+.047):p.layout===1?Math.min(Math.abs(u-.062-v*.15),Math.abs(u+.063+v*.15)):Math.abs(Math.abs(u)*.66+Math.abs(v)*.96-.052);
    emblem=(1-smooth(width,width+.018,ridge))*smooth(.31,.35,yy)*(1-smooth(.56,.60,yy))*(15+p.g*2.5);
   }
   const emboss=(p1>1-details*.048?details*3.8:0)+o*1.9+Math.max(-7,Math.min(10,slope))*.66+emblem;
   const metal=smooth(94-p.g*3,217-p.g*4,L), lum=smooth(18,165,L), t=cap((arm?.72:.62)+p.g*.031,0,.91)*alpha*near;
   for(let z=0;z<3;z++){
    const palette=lo[z]+(mid[z]-lo[z])*lum+(hi[z]-mid[z])*metal*(.72+p.g*.052);
    const brush=(palette+emboss*inside)*(arm?.73:.68)+L*(arm?.27:.32);
    d[i+z]=original[i+z]+(brush-original[i+z])*t;
   }
  }
  g.putImageData(frame,0,0);record.set(key,c);cachePixels+=w*h;
  const evict=(list,k)=>{const prior=list.get(k);if(prior){cachePixels-=prior.width*prior.height;list.delete(k);}};
  while(record.size>3)evict(record,record.keys().next().value);
  while(cachePixels>budget||cache.size>13){
   const [source,list]=cache.entries().next().value;evict(list,list.keys().next().value);if(!list.size)cache.delete(source);
  }
  return c;
 }
 function back(c,p,x,y,h,time=0){
  if(!p)return false;
  const [dark,mid,light]=p.colors, sway=Math.sin(time*4.2)*h*.027;
  c.save();c.translate(x,y);c.scale(h,h);c.lineJoin="round";c.lineCap="round";
  const layout=p.layout,k=.6+p.pattern*.023,drift=sway/h,w=.32+p.pattern*.017;
  function ribbon(points,flip=1){
   c.save();c.scale(flip,1);
   const shape=new Path2D();shape.moveTo(...points[0]);for(let j=1;j<points.length;j++)shape.quadraticCurveTo(...points[j]);shape.closePath();
   const cloth=c.createLinearGradient(-w,-.1,w,k);cloth.addColorStop(0,dark);cloth.addColorStop(.31,mid);cloth.addColorStop(.54,dark);cloth.addColorStop(.71,mid);cloth.addColorStop(1,dark);
   c.fillStyle=cloth;c.strokeStyle="#172126";c.lineWidth=.018;c.fill(shape);c.stroke(shape);c.clip(shape);
   const n=5+p.g, edge=.008+p.g*.0011;
   c.strokeStyle=light;c.globalAlpha*=.69;c.lineWidth=edge;
   for(let j=0;j<n;j++){let a=-.40+j*.088;const v=p.pattern*.010;c.beginPath();c.moveTo(a,.016);c.quadraticCurveTo(a+v-.10,.40,a+drift-.074,k+.04);c.stroke();}
   c.lineWidth=.021+p.g*.001;
   c.beginPath();c.moveTo(-w,.52);c.quadraticCurveTo(-.03,k-.068,w,k-.12);c.stroke();
   c.lineWidth=.008;
   for(let j=0;j<2+p.g;j++){let a=(j-(1+p.g)/2)*.09,b=k-.16-(j%2)*.043;c.beginPath();c.moveTo(a-.022,b);c.lineTo(a,b-.034);c.lineTo(a+.023,b);c.lineTo(a,b+.033);c.closePath();c.stroke();}
   c.restore();
  }
  if(layout===0)ribbon([[-.07,-.02],[-.30,.06,-w-.062,.28],[-w+.015,k-.10,-w-.05+drift,k],[-.01,k+.025,.18,k-.08],[.20,.30,.025,.008]]);
  if(layout===1)for(const f of [-1,1])ribbon([[-.019,-.01],[-.14,-.03,-.24,.20],[-w-.03,.48,-w-.055+drift,k-.04],[-.20,k+.02,-.15,k-.04],[-.09,.39,.025,.08]],f);
  if(layout===2){
   const sweep=.44+p.pattern*.019;
   for(const f of [-1,1])ribbon([[-.005,.035],[-.26,-.16,-sweep,-.12],[-sweep,.20,-sweep+.05,.25],[-sweep+.055,.39,-.16+drift,k-.045],[-.12,.31,.005,.14]],f);
  }
  c.restore();return true;
 }
 async function render(canvas, id, model, rank, {row=0,col=0,face=1,t=0}={}){
  const fit=recipe(id,model,rank);if(!fit||!canvas)return false;
  let active=painter.get(id);
  if(!active){
   const q=de.names[id],assets=[q.body,q.armor,q.skinArmor,q.cape,q.skinBack,q.weapon,...Array.from({length:6},(_,i)=>q.armor?.replace(/r2$/,"r"+i))];
   const layer=NewenColonLayers.create(Object.fromEntries([...new Set(assets.filter(k=>k&&Hc[k]))].map(k=>[k,Hc[k]])),de);
   active=Promise.all([layer.ready,cr(id),gr()]).then(()=>layer);
   painter.set(id,active);while(painter.size>4)painter.delete(painter.keys().next().value);
  }
  const layer=await active,c=canvas.getContext("2d");
  c.clearRect(0,0,canvas.width,canvas.height);const f=Math.min(canvas.width/332,canvas.height/320);c.save();c.translate((canvas.width-256*f)*.5,(canvas.height-320*f)*.5);c.scale(f,f);
  try{
   const opts={wardrobe:fit,previewWidth:284,backAtlas:de.names[id].skinBack};
   if(Xo(id)&&ol(c,id,{row,col,face,equipped:slots,appearance:{armor:false,back:false},options:opts,visualRank:fit.g,t}))return true;
   return layer.draw(c,id,{x:128,y:302,height:320,row,col,face,slots,equipment:true,rank:fit.g,skin:false,polished:"new",bioLook:opts,wardrobeTime:t});
  }finally{c.restore();}
 }
 function open(id){
  if(document.getElementById("newenProbadorSets")?.open)return;
  const panel=document.createElement("dialog");panel.id="newenProbadorSets";panel.style.cssText="background:#122431;color:#e7edeb;border:1px solid #9bac9d;border-radius:13px;padding:15px;max-width:min(92vw,660px);max-height:92vh;overflow:auto";
  panel.innerHTML='<div style="display:flex;justify-content:space-between;gap:20px;align-items:center"><strong>Probador de sets ilustrados</strong><button data-close>Cerrar</button></div><p style="color:#bacdc9">Prueba visual. No equipa, guarda ni desbloquea objetos.</p><div style="display:flex;flex-wrap:wrap;gap:7px"><label>Personaje <select data-hero></select></label><label>Modelo <select data-model></select></label><label>Calidad <select data-rank></select></label></div><canvas width="520" height="360" style="display:block;width:min(520px,76vw);height:auto;max-height:40vh;object-fit:contain;background:radial-gradient(ellipse at center,#2c4b53,#132630);border-radius:8px;margin:10px auto"></canvas><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><button data-face>Girar</button><button data-walk>Caminar</button><button data-attack>Ataque</button><span data-status></span></div><ul data-pieces></ul><p data-bonus></p>';
  document.body.append(panel);const get=s=>panel.querySelector(s),hs=get("[data-hero]"),ms=get("[data-model]"),rs=get("[data-rank]"),out=get("[data-status]");
  for(const [key,name] of Sa())hs.add(new Option(name,key));for(const m of models)ms.add(new Option(m.name,m.id));for(let i=0;i<grades.length;i++)rs.add(new Option(grades[i],i));
  hs.value=id&&de.names[id]?id:hs.options[0]?.value;let face=1,row=0,revision=0;
  const canvas=get("canvas"),stage=document.createElement("canvas");stage.width=canvas.width;stage.height=canvas.height;
  async function draw(animation=false){const n=++revision,p=recipe(hs.value,ms.value,rs.value),r=row,f=face;
   const spec=p?catalogue(p.hero).find(s=>s.model===p.id):null;
   out.textContent=p?p.name+" · "+grades[p.g]:"Sin selección";
   const list=get("[data-pieces]");list.replaceChildren(...(spec?.pieces||[]).map(piece=>{const li=document.createElement("li");li.textContent=piece.label+": "+piece.look;return li;}));
   get("[data-bonus]").textContent=spec?"Bono 3/3: "+spec.bonus.label+" · Vista previa, sin aplicar en combate.":"";
   const tick=async j=>{if(n!==revision||!panel.open)return;try{
    const local=document.createElement("canvas");local.width=stage.width;local.height=stage.height;
    if(await render(local,hs.value,ms.value,rs.value,{row:r,col:j%8,face:f,t:j*.11})&&n===revision){
     const c=canvas.getContext("2d");c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(local,0,0);
    }
   }catch(e){if(n===revision)out.textContent="No se pudo cargar este retrato.";return;}
   if(animation&&j<7&&n===revision)setTimeout(()=>tick(j+1),125);};await tick(0);
  }
  panel.onclose=()=>{revision++;panel.remove();};get("[data-close]").onclick=()=>panel.close();
  get("[data-face]").onclick=()=>{face*=-1;draw();};get("[data-walk]").onclick=()=>{row=1;draw(true);};get("[data-attack]").onclick=()=>{row=2;draw(true);};
  for(const s of [hs,ms,rs])s.onchange=()=>{row=0;draw();};
  panel.showModal();draw();
 }
 const api=Object.freeze({catalogue,selectedBonus,resolve,roster:()=>Sa().map(([id,name])=>({id,name})),recipe,render,back,material,open,grades:Object.freeze(grades),models:Object.freeze(models)});
 if(new URLSearchParams(location.search).has("probador-sets")){
  const ready=()=>{const btn=document.createElement("button");btn.textContent="Probador de sets";btn.id="newenAbrirProbador";btn.style.cssText="position:fixed;right:12px;top:75px;z-index:92;background:#172935;color:#f4dea9;padding:8px 12px;border:1px solid #899988;border-radius:7px";btn.onclick=()=>open();document.body.append(btn);};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ready,{once:true});else setTimeout(ready,0);
 }
 return api;
})();
window.NewenWardrobe=NewenWardrobe;
