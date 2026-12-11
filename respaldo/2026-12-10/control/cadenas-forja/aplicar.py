from pathlib import Path
import sys
src,dst=sys.argv[1:3]
p=Path(__file__).parent
s=Path(src).read_text()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('<section id="skinOther" hidden></section>','<button id="cadOpen" type="button">Forja y expediciones</button><section id="skinOther" hidden></section>')
one('</head>','<style>'+ (p/'panel.css').read_text()+'</style>\n<script>'+(p/'core.js').read_text()+'</script></head>')
one('We=Pp($i,dA.unlocked,dA.award)', 'We=Pp($i,dA.unlocked,dA.award)')
one('function DR(t){', (p/'juego.js').read_text()+'\nfunction DR(t){')
one('xS=t=>!t.n.pirateGroup', 'xS=t=>cadReplay&&JA===mA.map?!cadReplay.done&&t.n.id===mA.final:!t.n.pirateGroup')
one('return We.stage===3?Pe("Luc','return We.stage===3&&cadModal("odran")?true:We.stage===3?Pe("Luc')
one('if(st.cleared&&st.reported)return Pe(d.by','if(st.cleared&&st.reported&&id==="aljibe"&&cadModal(id))return true;\n if(st.cleared&&st.reported)return Pe(d.by')
one('function YR(t){let A=t.n,e=Re();','function YR(t){let A=t.n,e=Re();if(A.id===mA.final)cadNotify(cadWin("odran",t,We.stage>=2));')
one('if(!it&&t===mA.map&&JA!==mA.map&&!xo)', 'if(cadReplay&&!cadReplay.loading&&t!==mA.map)cadReplay=null;if(!it&&t===mA.map&&JA!==mA.map&&!xo&&!cadReplay?.loading)')
one('JA!==mA.map&&yi.reward&&', 'JA!==mA.map&&yi.reward&&!cadReplay?.loading&&')
one(' run.won=true;Xi();',' run.won=true;Xi();\n const chainReward=run.id==="aljibe"?cadWin("aljibe",run,!!dA.marcaStatus(run.hero,run.id)?.cleared):null;')
one(' return Pe("Victoria registrada · "+d.title+". Vuelve con "+d.by+".");',' cadNotify(chainReward);\n return Pe("Victoria registrada · "+d.title+". Vuelve con "+d.by+".");')
one('function Xi(){if(marcaObjetivo())return;', 'function Xi(){if(cadReplay&&JA===mA.map){q("chain").textContent="REVANCHA · ODRÁN";q("step").textContent=cadReplay.done?"Vuelve al muelle":"Derrota a Odrán";q("hint").textContent=cadReplay.done?"Sal por la pasarela.":"Esquiva el golpe de ancla.";ki=NI(cadReplay.done?mA.exit:mA.final);return;}if(cadGuide()||marcaObjetivo())return;')
one('q("wardrobe").onclick=', 'q("cadOpen").onclick=()=>{rr(false);cadModal();};q("wardrobe").onclick=')
one('if(!Qi||!ht||DE||ui||waveDialog?.open', 'if(!Qi||!ht||DE||ui||cadPanel?.open||waveDialog?.open')
one('t.lastPlan=hm(B,o,W,t.topo?false:t.pirate?Q===1:c),', 't.lastPlan=cadSpell(t,o)||hm(B,o,W,t.topo?false:t.pirate?Q===1:c),')
one('caption:t.pirate.attacks[Q]', 'caption:U.caption?.startsWith("Ancla de la Marea")?U.caption:t.pirate.attacks[Q]')
one('t.hp--,t.hit=.23', 't.hp=Math.max(0,t.hp-cadDamage(t,e)),t.hit=.23')
one('if(!t.hp){if(it)return ee(t)', 'if(!t.hp){if(cadReplay&&!cadReplay.done&&JA===mA.map&&t.n.id===mA.final)return cadReplayKill(t);if(it)return ee(t)')
one('t.fillRect(-4,42,7,2.2)}t.restore()', 't.fillRect(-4,42,7,2.2);cadLine(t,o)}t.restore()')
if '--qa' in sys.argv:
 one('var da=false;window.NewenWorldTour=', 'var da=true;window.NewenWorldTour=')
 one('testSoundEvents:()=>Si.drain()', '''testCadenas:async(op)=>{
  const near=n=>{if(!n)return false;W.set(n.x,yA(n.x,n.z),n.z);qt.set(0,0,0);Zt=n;return true;};
  if(op==="firstSetup"){ai="french_f";await co("europe",null,null,false);We.accept();xo=true;await co(mA.map,null,mA.final,false);
   const t=Jt.find(u=>u.n.id===mA.final);if(!t)return null;yi.rescued=true;yi.duo=new Set(mA.duo);t.eligible=true;return t.hp;}
  if(op==="kill"){const t=Jt.find(u=>u.n.id===mA.final);let c=0;while(t?.hp>0&&c++<20)if(!ZE(t,{quiet:true}))break;return t?.hp??null;}
  if(op==="dock"){ai="french_f";await co("europe",null,mA.pier,false);return near(st.find(n=>n.id===mA.pier));}
  if(op==="chapter"){return DR(true);}
  if(op==="spell"){const t=Jt.find(u=>u.n.id===mA.final);if(!t)return null;t.turn=2;const v=cadSpell(t,t.sp.position);return v&&[v.caption,v.shape];}
  if(op==="aljibeStart"||op==="aljibeRepeat"){
   ai="french_f";try{await co("marcha",null,"aljibe",false);}catch(e){return {error:String(e),bad:(e?.target?.currentSrc||e?.target?.src||"").slice(0,150),zone:JA};}
   if(op==="aljibeStart")dA.profile(48,0,0);
   if(!near(st.find(n=>n.id==="aljibe")))return false;
   const result=marcaViaje();await yS;return {result,zone:JA,hero:cadId(),run:marcaExpedicion?.id,level:Lo().level};
  }
  if(op==="aljibeKill"){
   let out=[];for(const t of Jt.filter(x=>marcaCapas.aljibe.guards.includes(x.n.bestiary))){
   t.eligible=true;let k=0;while(t.hp>0&&k++<100)if(!ZE(t,{quiet:true}))break;out.push([t.n.bestiary,t.hp]);}
   return out;
  }
  if(op==="aljibeHub"){await co("marcha",null,"nura",false);return near(st.find(n=>n.id==="nura"));}
  if(op==="open"){return cadModal(JA==="marcha"?"aljibe":"odran");}
  if(op==="bonus"){const mob=Jt.find(x=>x.n?.kind==="hunt"&&!x.n.boss&&!x.quest&&!x.pirate&&x.hp>2);if(!mob)return null;mob.eligible=true;const before=mob.hp;ZE(mob,{quiet:true});return before-mob.hp;}
  if(op==="render"){ut.position.copy(W).add(new b(-3,7.8,9));ni.copy(W).add(new b(.3,1,-1));ut.lookAt(ni);LE(1/60,true);return true;}
  return {zone:JA,msg:q("message").textContent,loot:q("loot").textContent,it,eA:!!eA,raw:localStorage.getItem(NewenChains.key),hero:cadId(),stage:We.stage,dagger:cadHas("odran"),sword:cadHas("aljibe"),
   odran:cadDone("odran"),aljibe:cadDone("aljibe"),worn:cadWeaponLive(),replay:cadReplay&&{done:cadReplay.done,loading:cadReplay.loading,hero:cadReplay.hero},gold:Ne,route:cadTarget?.id||null};
 },testSoundEvents:()=>Si.drain()''')
Path(dst).write_text(s)
