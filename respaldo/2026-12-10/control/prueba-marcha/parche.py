from pathlib import Path
import sys
base,out=map(Path,sys.argv[1:])
s=base.read_bytes().decode()
def one(old,new):
 global s
 n=s.count(old)
 if n!=1:raise ValueError((n,old[:90]))
 s=s.replace(old,new,1)
one('newen-rumbo-atlas-317.18.368','newen-prueba-marcha-cierre')
one('return{waveAward:item=>{','''const marcaRecord=(hero,id)=>{
 if(!["aljibe","ciudadela"].includes(id)||!/^[a-z]{1,12}_[hf]$/.test(hero))return null;
 const record=i.marcha2d??={};
 const slot=record[hero]??={};
 return slot[id]??={cleared:false,accepted:false,reported:false};
};
return{
 marcaStatus:(hero,id)=>{const z=marcaRecord(hero,id);return z&&{...z};},
 marcaAdvance:(hero,id,act,gold,tonics,loot=[])=>{
   const z=marcaRecord(hero,id);if(!z)return null;
   if(act==="accept"&&!z.accepted){z.accepted=true;a();return {fresh:true};}
   if(act==="clear"&&!z.cleared){z.cleared=true;i.backpackWallet={gold,tonics};const added=G(loot);a();return {fresh:true,added};}
   if(act==="report"&&z.cleared&&z.accepted&&!z.reported){z.reported=true;i.backpackWallet={gold,tonics};a();return {fresh:true};}
   return {fresh:false};
 },
 waveAward:item=>{''')
one('function hp(){if(ui||eA||it||Te)return!1;','''const marcaCapas={
 aljibe:{guards:["guard","samira"],npc:"nura",by:"Nura",min:44,title:"Aljibe de la Media Luna",pay:125,report:230,rank:3,color:"#71cfc0",armor:"Coraza de la Cisterna",weapon:"Cimitarra de la Media Luna"},
 ciudadela:{guards:["scout","idris"],npc:"safiya",by:"Safiya",min:48,title:"Ciudadela del Viento",pay:175,report:310,rank:4,color:"#d1a36b",armor:"Coraza del Cierzo",weapon:"Sable Curvo del Cierzo"}
};
let marcaExpedicion=null,marcaCarga=false;
function marcaDialogo(){
 if(JA!=="marcha")return null;
 const hero=Pt().id;
 const pair=Object.entries(marcaCapas).find(([id,d])=>Zt?.id===d.npc);
 if(!pair)return null;
 const [id,d]=pair,st=dA.marcaStatus(hero,id);
 if(!st||Lo().level<d.min)return null; // preserve earlier campaign/NPC dialogue
 if(st.cleared&&st.reported)return Pe(d.by+": Ya quedó registrada la victoria en "+d.title+".");
 if(!st.accepted)dA.marcaAdvance(hero,id,"accept");
 if(!st.cleared)return Pe(d.by+": Vence a la guardia y a su jefe en "+d.title+". Después vuelve a verme.");
 if(dA.marcaAdvance(hero,id,"report",Ne+d.report,Xe)?.fresh){
  Ne+=d.report;nr();
  q("loot").textContent="Misión entregada · "+d.title+" · +"+d.report+" monedas";
  q("loot").hidden=false;
  return Pe(d.by+": Misión completada. "+(id==="aljibe"?"Safiya te espera en la Ciudadela.":"Las caravanas pueden volver a pasar."));
 }
 return null;
}
function marcaViaje(){
 const marker=Zt?.id,hero=Pt().id;
 if(marcaCarga)return false;
 const cfg=marcaCapas[marker];
 if(JA==="marcha"&&cfg){
   if(Qt)return Pe("Desmonta antes de entrar a la mazmorra.");
   if(Lo().level<cfg.min)return Pe(cfg.title+" · Requiere nivel "+cfg.min+".");
   const run={id:marker,hero,won:false};
   marcaExpedicion=run;marcaCarga=true;wg.delete("marcha-"+marker);
   yS=co("marcha-"+marker,null,"arrival").then(ok=>{
     if(!ok){if(marcaExpedicion===run)marcaExpedicion=null;return;}
     Pe(dA.marcaStatus(hero,marker)?.cleared?"Revancha · La recompensa de primera victoria ya fue entregada.":"Vence a la guardia y al jefe. Puedes salir por el portal de entrada.");
   }).finally(()=>{marcaCarga=false;});
   return true;
 }
 const run=marcaExpedicion;
 if(run&&JA==="marcha-"+run.id&&marker==="exit"){
   marcaExpedicion=null;marcaCarga=true;
   yS=co("marcha",null,run.id).finally(()=>{marcaCarga=false;});
   return true;
 }
 return null;
}
function marcaUltimoGolpe(t){
 const run=marcaExpedicion;
 if(!run||run.won||JA!=="marcha-"+run.id||run.hero!==Pt().id)return false;
 const d=marcaCapas[run.id];
 if(!d.guards.includes(t.n.bestiary))return false;
 if(!d.guards.every(id=>Jt.some(x=>x.n.bestiary===id&&x.hp<=0))){
   return Pe("Enemigo vencido. Todavía queda uno para cerrar esta mazmorra.");
 }
 run.won=true;
 const loot=[
   {id:"marca-"+run.hero+"-"+run.id+"-armadura",name:d.armor,kind:"armadura",grade:d.rank,n332Kind:"armor",n332Set:"marca:"+run.id,tone:d.color},
   {id:"marca-"+run.hero+"-"+run.id+"-arma",name:d.weapon,kind:"arma",grade:d.rank,n332Kind:"weapon",n332Set:"marca:"+run.id,tone:d.color}
 ];
 const res=dA.marcaAdvance(run.hero,run.id,"clear",Ne+d.pay,Xe,loot);
 if(res?.fresh){Ne+=d.pay;nr();Ya(res.added);}
 return Pe("Victoria registrada · "+d.title+". Vuelve con "+d.by+".");
}
function hp(){if(ui||eA||it||Te)return!1;const marca=marcaViaje();if(marca!==null)return marca;''')
one('if(t){const lunar=rabbitTravel();','if(t){const marca=marcaViaje();if(marca!==null)return marca;const charla=marcaDialogo();if(charla!==null)return charla;const lunar=rabbitTravel();')
one('if(t.n.oldWave!=null){ee(t);t.down=pA;_e.add(t.n.id);return waveDrop(t)}','''if(marcaExpedicion&&JA==="marcha-"+marcaExpedicion.id&&marcaExpedicion.hero===Pt().id&&!marcaExpedicion.won&&marcaCapas[marcaExpedicion.id].guards.includes(t.n.bestiary)){ee(t);t.down=pA;_e.add(t.n.id);return marcaUltimoGolpe(t);}
 if(t.n.oldWave!=null){ee(t);t.down=pA;_e.add(t.n.id);return waveDrop(t)}''')
one('testRabbit:()=>','testMarca:id=>({state:dA.marcaStatus(Pt().id,id),gold:Ne,run:marcaExpedicion,events:Lo().loot,pending:Lo().pendingBackpackLoot}),testRabbit:()=>')
out.write_bytes(s.encode())
