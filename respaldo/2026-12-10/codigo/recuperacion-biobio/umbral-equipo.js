const bioGearSave="newen-biobio-gear-v1:";
let bioEquipped={weapon:"",armor:"",back:""};
function bioContext(){return {id:Pt().id,kit:de.names[Pt().id]?.weapon,native:Xo(Pt().id)};}
function bioOwns(id){return dA.unlocked(id);}
async function bioLoadVisual(row){
 const spec=BIO_MEDIA[row?.model];
 if(spec)await Hk(spec.src);
}
function bioArt(row){
 const spec=BIO_MEDIA[row?.model];
 return spec&&al(spec.src)?.naturalWidth?{...spec,id:row.id,model:row.model,image:al(spec.src)}:null;
}
function bioSync(){
 Wn="";Oo();
 const panel=q("bioWardrobe"); if(!panel)return;
 const items=Object.values(BIOBIO_GEAR).filter(r=>bioOwns(r.id));
 panel.hidden=!items.length;
 const list=q("bioWardrobeList");list.replaceChildren();
 for(const r of items){
  const b=document.createElement("button"),on=bioEquipped[r.slot]===r.id;
  b.type="button";b.dataset.bioLoot=r.id;b.textContent=(on?"Quitar · ":"Equipar · ")+r.name;
  b.setAttribute("aria-pressed",String(on));b.disabled=!eligibleBioItem(r,bioContext());
  b.onclick=()=>bioToggle(r.id);list.append(b);
 }
}
function bioStore(){
 try{$i?.setItem(bioGearSave+Pt().id,JSON.stringify(bioEquipped));}catch{}
 bioSync();
}
function bioEnable(slot){
 if(slot==="weapon"){q("pirateWeaponGear").value="";ii.weapon=true;}
 if(slot==="armor"){q("pirateCostume").value="";ii.armor=true;Ba("armor","gear");}
 if(slot==="back"){ii.back=true;Ba("aura","");Ba("back","cape");}
 Fs();
}
async function bioSyncHero(){
 const hero=Pt().id;
 let saved=null;try{saved=JSON.parse($i?.getItem(bioGearSave+hero)||"null");}catch{}
 const next=checkedBioSet(saved,bioContext(),bioOwns);
 bioEquipped={weapon:"",armor:"",back:""};
 await Promise.all(Object.values(next).filter(Boolean).map(id=>bioLoadVisual(BIOBIO_GEAR[id])));
 if(hero!==Pt().id)return;
 bioEquipped=next;
 for(const [s,id] of Object.entries(next))if(id)bioEnable(s);
 bioSync();
}
async function bioToggle(id){
 const r=BIOBIO_GEAR[id],hero=Pt().id;
 if(!r||!bioOwns(id)||!eligibleBioItem(r,bioContext()))return false;
 if(bioEquipped[r.slot]===id){
  bioEquipped[r.slot]="";
  if(r.slot==="armor"){ii.armor=false;Ba("armor","base");}
  if(r.slot==="back"){ii.back=false;Ba("back","none");}
  if(r.slot==="weapon")ii.weapon=false;
 }else{
  await bioLoadVisual(r); if(hero!==Pt().id)return false;
  bioEnable(r.slot); bioEquipped[r.slot]=id;
 }
 bioStore();return true;
}
function bioClear(slot){
 if(!bioEquipped[slot])return;
 bioEquipped[slot]="";bioStore();
}
