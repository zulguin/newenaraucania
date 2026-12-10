from pathlib import Path
import sys
src,dest=map(Path,sys.argv[1:])
s=src.read_bytes().decode()
needle='testRutas:async(op,c={})=>{'
assert s.count(needle)==1
s=s.replace(needle,'''testArmasArena:async id=>{
 if(!da)return null;
 const tint=arenaPremios.by(id);
 if(!tint||tint.kind!=="dye")return null;
 ai=id==="arena-subsuelo-azul"?"m_h":"spanish_h";
 await Er();
 const choices=Object.values(BIOBIO_GEAR).filter(r=>arenaPrizeFits(tint,r)&&eligibleBioItem(r,bioContext())&&BIO_MEDIA[r.model]);
 const row=choices.find(r=>id==="arena-latigo-verde"?r.id.endsWith("-2"):id==="arena-castillo-violeta"?r.id==="castillo-normal-0-arma":r.model==="topo-king-weapon")||choices[0];
 if(!row)return {error:"sin arma compatible",choices:choices.map(r=>r.id),hero:Pt().id};
 dA.award([{id:row.id,name:row.name,kind:"arma",slot:"weapon"}]);
 if(bioEquipped.weapon!==row.id&&!await bioToggle(row.id))return {error:"no se equipó",weapon:row.id};
 const k="newen:arena:practica-premios:v1";
 const cur=arenaPremios.load($i);$i.setItem(k,JSON.stringify({...cur,balance:500,dye:""}));
 Wn="";const stats=JSON.stringify(bE());const original=bioArt(row);
 if(!arenaPremios.redeem($i,id)||!arenaPremios.equipDye($i,id))return {error:"no se canjeó",row:row.id};
 Wn="";const colored=bioArt(row);const thumb=vc;
 const canvas=document.createElement("canvas"),old=document.createElement("canvas");
 old.width=original?.image.naturalWidth||original?.image.width||1;old.height=original?.image.naturalHeight||original?.image.height||1;
 if(original?.image)old.getContext("2d").drawImage(original.image,0,0);
 canvas.width=512;canvas.height=640;
 const look=Pt();thumb(canvas,{...look,weapon:true,angle:"right"});
 return {id,weapon:row.name,base:row.id,hero:Pt().id,price:tint.price,equipped:Pt().bioGear.weapon,stable:stats===JSON.stringify(bE()),
  balance:arenaPremios.load($i).balance,original:old.toDataURL("image/png"),tinted:colored?.image.toDataURL?.("image/png")||null,equippedPNG:canvas.toDataURL("image/png")};
 },testRutas:async(op,c={})=>{''',1)
dest.write_bytes(s.encode())
