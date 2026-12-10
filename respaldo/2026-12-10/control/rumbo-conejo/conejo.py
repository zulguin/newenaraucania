#!/usr/bin/env python3
"""Apply only the Rabbit Temple gameplay patch, retaining other edits to the input."""
from pathlib import Path
import argparse

p=argparse.ArgumentParser()
p.add_argument('input',type=Path)
p.add_argument('output',type=Path)
a=p.parse_args()
if a.input.resolve()==a.output.resolve(): p.error('refusing to overwrite input')
s=a.input.read_text(encoding='utf-8')
def one(old,new):
    global s
    n=s.count(old)
    if n!=1: raise ValueError(f'expected one anchor, got {n}: {old[:100]}')
    s=s.replace(old,new,1)

one('EB(Gi);LQ(Gi);var rR=',r'''EB(Gi);rabbitExtend(Gi);LQ(Gi);var rR=''')
one('function LQ(t){',r'''function rabbitKey(source){return "templo-conejo-"+source;}
function rabbitSource(map){return ["america","selva","cordillera"].find(source=>rabbitKey(source)===map);}
function rabbitExtend(worlds){
 for(const source of ["america","selva","cordillera"]){
  const world=worlds.get(source), gate=world.nodes.find(n=>n.id==="conejo"),
        quest=yn.find(q=>q.map===source&&q.boss==="conejo"), map=rabbitKey(source);
  if(!gate||!quest)throw Error("Falta una ruta lunar: "+source);
  gate.kind="portal";gate.label="Entrada al Templo del Conejo";gate.desc="Interactúa para entrar al templo lunar.";
  const approach=world.edges.find(e=>e.b==="conejo")?.a||world.nodes[0].id;
  world.chains=world.chains.filter(c=>c.id!==quest.chain);
  world.chains.push({id:source+"-camino-lunar",label:"Camino al Templo del Conejo",steps:[
    {node:approach,text:"Sigue el camino hasta la entrada del templo."},
    {node:"conejo",text:"Usa Interactuar para entrar al Templo del Conejo."}
  ]});
  quest.map=map;quest.rabbit=true;
  // Preserve the original four state indices and storage key for existing saves.
  quest.steps[0]={...quest.steps[0],node:"llegada",text:"Avanza desde la entrada al altar lunar."};
  quest.steps[1]={...quest.steps[1],text:"Usa Interactuar junto al altar para invocar al Conejo Lunar."};
  quest.steps[3]={...quest.steps[3],text:"Usa Interactuar junto al altar para reclamar tu sello."};
  worlds.set(map,{key:map,mode:"dungeon",world:world.world,title:"Templo del Conejo Lunar",
   width:870,height:500,nodes:[
    {id:"llegada",label:"Umbral lunar",kind:"junction",x:115,y:270},
    {id:"conejo",label:"Altar del Conejo Lunar",kind:"temple",x:470,y:270},
    {id:"salida-lunar",label:"Regreso a la superficie",kind:"portal",x:40,y:270}
   ],edges:[{a:"salida-lunar",b:"llegada",kind:"stone"},{a:"llegada",b:"conejo",kind:"temple"}],chains:[]});
 }
}
let rabbitPass=false,rabbitMoving=false;
function rabbitScale(quest){
 const level=Math.max(1,Math.floor(Number(Lo().level)||1));
 quest.rabbitLevel=level;quest.health=Math.min(14,4+Math.floor((level-1)/9));
 quest.rabbitDamage=Math.min(27,10+Math.floor((level-1)/6));
}
function rabbitTravel(){
 if(rabbitMoving)return false;
 const here=JA, source=rabbitSource(here), selected=Zt?.id;
 let target, chain, node;
 if(source&&selected==="salida-lunar"){
  target=source;chain=source+"-camino-lunar";node="conejo";
 }else if(["america","selva","cordillera"].includes(here)&&selected==="conejo"){
  if(Qt)return Ie("Desmonta para entrar al Templo del Conejo."),false;
  target=rabbitKey(here);chain=here+"-luna";node="llegada";
  const quest=rR.get(chain);rabbitScale(quest);
  wg.delete(target);
 }else return null;
 rabbitPass=true;rabbitMoving=true;
 try{yS=co(target,chain,node,true,Ot).finally(()=>{rabbitMoving=false})}
 finally{rabbitPass=false}
 return true;
}
function LQ(t){''')
one('var dI={[castleMap]:', '''var dI={...Object.fromEntries(["america","selva","cordillera"].map(key=>[rabbitKey(key),["#343448","#414258","cave_normal","paving_dark",["sub_pillar","brazier","crystal"],"altar","#a69bc2"]])),[castleMap]:''')
one('vI={america:{portal2:', '''vI={...Object.fromEntries(["america","selva","cordillera"].map(key=>[rabbitKey(key),{"salida-lunar":key}])),america:{conejo:rabbitKey("america"),portal2:''')
one('selva:{portal1:"america",portal3:', '''selva:{conejo:rabbitKey("selva"),portal1:"america",portal3:''')
one('cordillera:{portal2:"selva",portal4:', '''cordillera:{conejo:rabbitKey("cordillera"),portal2:"selva",portal4:''')
for key in ('america','selva','cordillera'):
    one(f'"{key}/conejo":["rabbit_temple"',f'[rabbitKey("{key}")+"/conejo"]:["rabbit_temple"')
one('if(!Gi.has(t))return!1;if(wavePlans[t]', '''if(!Gi.has(t))return!1;if(rabbitSource(t)&&!rabbitPass)return Pe("Entra por el portal del Templo del Conejo."),false;if(wavePlans[t]''')
one('if(t){const tr=topoInteract();', '''if(t){const lunar=rabbitTravel();if(lunar!==null)return lunar;const tr=topoInteract();''')
one('function hp(){if(ui||eA||it||Te)return!1;let t=', '''function hp(){if(ui||eA||it||Te)return!1;const lunar=rabbitTravel();if(lunar!==null)return lunar;let t=''')
one('if(l?.cd){let g=dA.reason(l);', '''if(l?.cd||i.rabbit){let g=l&&dA.reason(l);''')
one('return M?(ve.reset(i),Ke=', '''return M?(i.rabbit&&rabbitScale(i),ve.reset(i),Ke=''')
one('if(e.action==="ritual"){let s=nl(i.chain)', '''if(e.action==="ritual"){if(i.rabbit){rabbitScale(i);const boss=Jt.find(h=>h.quest===i);if(boss)boss.hp=i.health}let s=nl(i.chain)''')
one('let o=t.quest&&t.form==="serpiente"?i.damage+5:i.damage;', '''let o=t.quest?.rabbit?(t.quest.rabbitDamage||i.damage):t.quest&&t.form==="serpiente"?i.damage+5:i.damage;''')
one('testPlace:(t,A)=>', '''testRabbit:()=>{const boss=Jt.find(x=>x.quest?.rabbit);return boss&&{hp:boss.hp,max:boss.quest.health,level:boss.quest.rabbitLevel,damage:boss.quest.rabbitDamage,stage:Ke,claimed:ve.claimed(boss.quest),armed:ve.armed(boss.quest),map:JA}},testPlace:(t,A)=>''')
a.output.write_bytes(s.encode('utf-8'))
