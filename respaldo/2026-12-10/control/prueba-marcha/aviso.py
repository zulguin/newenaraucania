from pathlib import Path
import sys
src,dst=map(Path,sys.argv[1:])
s=src.read_bytes().decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:80],s.count(a))
 s=s.replace(a,b,1)
one('let marcaExpedicion=null,marcaCarga=false;', '''let marcaExpedicion=null,marcaCarga=false,marcaAvisoSerial=0;
function marcaAviso(tipo,d,beneficio,guia){
 let aviso=document.getElementById("marcaAviso");
 if(!aviso){
   aviso=document.createElement("aside");aviso.id="marcaAviso";
   aviso.setAttribute("role","status");aviso.setAttribute("aria-live","polite");
   aviso.style.cssText="position:fixed;z-index:22;pointer-events:none;top:clamp(52px,15vh,95px);left:50%;transform:translateX(-50%);width:max-content;max-width:min(54vw,390px);padding:8px 12px;text-align:center;background:#101d27ef;color:#fff1cd;border:1px solid #a98e59;border-radius:10px;box-shadow:0 3px 13px #0006;font:600 clamp(11px,2vh,15px)/1.32 system-ui";
   document.body.append(aviso);
 }
 const title=document.createElement("strong");title.style.cssText="display:block;color:#ffe0a0;font-size:1.16em";title.textContent=tipo;
 const name=document.createElement("span");name.style.cssText="display:block";name.textContent=d.title;
 const item=document.createElement("span");item.style.cssText="display:block;color:#bbf4d1";item.textContent=beneficio;
 const next=document.createElement("span");next.style.cssText="display:block;color:#d8e4e6";next.textContent=guia;
 aviso.replaceChildren(title,name,item,next);aviso.hidden=false;
 const serial=++marcaAvisoSerial;
 setTimeout(()=>{if(serial===marcaAvisoSerial)aviso.hidden=true;},4200);
}''')
one('q("loot").hidden=false;\n  return Pe(d.by+', 'q("loot").hidden=false;\n  marcaAviso("Misión entregada",d,"+"+d.report+" monedas",d.by+" registró tu avance.");\n  return Pe(d.by+')
one('if(res?.fresh){Ne+=d.pay;nr();Ya(res.added);}','''if(res?.fresh){Ne+=d.pay;nr();Ya(res.added);
 marcaAviso("Mazmorra completada",d,"+"+d.pay+" monedas · 2 piezas de equipo","Vuelve con "+d.by+" para entregar el encargo.");
 }else marcaAviso("Revancha completada",d,"Sin duplicar el botín de primera victoria","Regresa por la salida.");
''')
one('function Xi(){let t=LS();','function Xi(){if(marcaObjetivo())return;let t=LS();')
one('function marcaDialogo(){','''let marcaReclamo=null;
function marcaObjetivo(){
 const run=marcaExpedicion;
 if(run&&JA==="marcha-"+run.id&&run.hero===Pt().id){
   const d=marcaCapas[run.id],remain=Jt.filter(t=>d.guards.includes(t.n.bestiary)&&t.hp>0);
   q("chain").textContent=d.title.toUpperCase();
   q("step").textContent=run.won?"Victoria · Regresa a La Marca":remain.length===1?"Queda 1 enemigo":"Vence a la guardia y al jefe";
   q("hint").textContent=run.won?"Entrega el encargo a "+d.by+".":"La victoria cuenta cuando derrotes a los dos.";
   ki=run.won?NI("exit"):remain[0]?NI(remain[0].n.id):[];
   return true;
 }
 if(JA==="marcha"&&marcaReclamo?.hero===Pt().id){
   const d=marcaCapas[marcaReclamo.id],st=dA.marcaStatus(marcaReclamo.hero,marcaReclamo.id);
   if(!st?.cleared)return false;
   q("chain").textContent=d.title.toUpperCase();
   q("step").textContent=st.reported?"Misión entregada":"Entrega el encargo a "+d.by;
   q("hint").textContent=st.reported?"Tu victoria y los premios quedaron guardados.":"Busca al personaje que te dio la misión.";
   ki=st.reported?[]:NI(d.npc);
   return true;
 }
 return false;
}
function marcaDialogo(){''')
one('marcaExpedicion=run;marcaCarga=true;','marcaReclamo=null;marcaExpedicion=run;marcaCarga=true;')
one('marcaExpedicion=null;marcaCarga=true;\n   yS=co("marcha",null,run.id)', 'marcaReclamo=run.won?{id:run.id,hero:run.hero}:null;marcaExpedicion=null;marcaCarga=true;\n   yS=co("marcha",null,run.id)')
one('return Pe("Enemigo vencido. Todavía queda uno para cerrar esta mazmorra.");','Xi();return Pe("Enemigo vencido. Todavía queda uno para cerrar esta mazmorra.");')
one('run.won=true;\n const loot=', 'run.won=true;Xi();\n const loot=')
one('Ne+=d.report;nr();','Ne+=d.report;nr();Xi();')
dst.write_bytes(s.encode())
