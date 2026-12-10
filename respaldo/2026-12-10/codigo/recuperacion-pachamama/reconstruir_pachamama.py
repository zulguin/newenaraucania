#!/usr/bin/env python3
"""Porta el rescate desde el APK .355 al respaldo web exacto .362-walk."""
from pathlib import Path
import argparse,base64,hashlib,json
from zipfile import ZipFile
BASE='474f3e82387c6002bf702f2bc4c966bbae89b467a2d36f8dd6bc7dc948baad16'
OLD='3bba42fdf6bcb7809e68fdcaeca3f1cdc97c0bd13fbb8af292d7868fbcbc58f6'
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('html',type=Path);p.add_argument('classic_apk',type=Path);p.add_argument('out',type=Path);a=p.parse_args()
 with a.classic_apk.open('rb') as f: assert hashlib.file_digest(f,'sha256').hexdigest()==OLD,'APK .355 distinto al oficial'
 raw=a.html.read_bytes(); assert hashlib.sha256(raw).hexdigest()==BASE,'Base web .362-walk distinta'
 s=raw.decode(); del raw
 def one(before,after):
  nonlocal s
  assert s.count(before)==1,(before,s.count(before))
  s=s.replace(before,after,1)
 with ZipFile(a.classic_apk) as z:
  art={}
  for key,name in {'best_pacha_kuyen':'kuyen_sheet','best_pacha_epunamun':'epunamun_sheet','best_pacha_inti':'inti_antu_sheet','pacha_cover':'pachamama_scene'}.items():
   data=z.read('assets/public/assets/newen1891_'+name+'.webp')
   art[key]='data:image/webp;base64,'+base64.b64encode(data).decode()
 one('<script type="module">','<script>Object.assign(window.__newenTourArt,'+json.dumps(art,separators=(',',':'))+')</script><script type="module">')
 runtime=Path(__file__).with_name('pachamama-runtime.js').read_text()
 one('gm(Gi,Mm,dA.seed);em(Gi,we,dA.seed);wQ(Gi);',runtime+'\ngm(Gi,Mm,dA.seed);em(Gi,we,dA.seed);wQ(Gi);pachaExtend(Gi);')
 one('var dI={[mA.map]:','var dI={pachamama:["#655355","#725d4b","cave_volcanic","paving_dark",["sub_pillar","sub_rock","brazier","sub_crystal"],"altar","#e4b875"],[mA.map]:')
 one('cordillera:{portal2:"selva",portal4:"frontier",stairs:"subsoil-2",cascada:"maule",volcan:"pukara"},','cordillera:{portal2:"selva",portal4:"frontier",stairs:"subsoil-2",cascada:"maule",volcan:"pukara",[pachaDoor]:pachaMap},pachamama:{[pachaExit]:"cordillera"},')
 one('VE={...Object.fromEntries(lg.map','VE={...Object.fromEntries(pachaFoes.map(f=>[pachaMap+"/"+f.id,[f.shade,4,4,285,f.color]])),...Object.fromEntries(lg.map')
 one('function PR(t,A){if(t.pirate)','function PR(t,A){if(t.pacha!=null){t.eligible=t.pacha===pachaRun?.stage;return}if(t.pirate)')
 one('Q=ER.get(s.id);if(Q){','Q=ER.get(s.id);if(JA===pachaMap){const i=pachaFoes.findIndex(f=>f.id===s.id);if(i>=0){const f=pachaFoes[i],hp=Math.round(f.base*(pachaRun?.tier?.factor??1));Object.assign(c,{pacha:i,beast:{asset:f.shade,cols:4,rows:4,foot:285,source:"newen1891",pose:[0,1,2,3,3,3],name:f.label},spawnX:c.sp.position.x,spawnZ:c.sp.position.z,maxHp:hp,hp:_e.has(s.id)?0:hp,turn:0,stride:0,heading:1,eligible:i===pachaRun?.stage})}}if(Q){')
 one('let r=NB(i[0],i[1],i[2],n,a);','let r=NB(i[0],i[1],i[2],n,a);if(t.pacha!=null){const frame=(t.pacha===2?(pachaRun?.antu?8:0)+(n>=2?4:0)+(a%4):(n>=2?12:n===1?4:0)+(a%4));r=[frame%4,Math.floor(frame/4)]}')
 one('if(eA)return mk(eA.me,t,Be?.slot??0);let e=t.quest;', 'if(eA)return mk(eA.me,t,Be?.slot??0);if(pachaHit(t))return true;let e=t.quest;')
 one('if(Ne+=t.n.boss?18:6,','if(t.pacha!=null){ee(t);t.down=pA;_e.add(t.n.id);return pachaKill(t)}if(Ne+=t.n.boss?18:6,')
 one('function gp(t=!0){if(ui||eA)return!1;','function gp(t=!0){if(ui||eA||pachaDialog?.open)return!1;if(t){const solar=pachaInteract();if(solar!==null)return solar}')
 one('let t=vI[JA]?.[Zt?.id];if(!t)return!1;','let t=vI[JA]?.[Zt?.id];if(!t||pachaDialog?.open)return!1;if(t===pachaMap)return pachaChoose();if(JA===pachaMap&&t==="cordillera"){const n=OR(pachaExit);No(n.x,n.z,0xffd46d,3);yS=co("cordillera",null,pachaDoor);return true}')
 one('async function co(t,A,e,i=!0,a=null){if(!Gi.has(t))return!1;','async function co(t,A,e,i=!0,a=null){if(!Gi.has(t))return!1;if(t===pachaMap&&!pachaPass)return Pe("Entra por el altar de Cordillera.")&&false;')
 one('let M=a||(t===mA.map?', 'let M=a||(t===pachaMap?Ot:t===mA.map?')
 one('n=s==="fire"?"sc_volcan":','n=t===pachaMap?"pacha_cover":s==="fire"?"sc_volcan":')
 one('function yk({key:t,mode:A,node:e,wet:i}){','function yk({key:t,mode:A,node:e,wet:i}){if(t==="pachamama")return "submundo";')
 one('testBackpackGrant:t=>dA.award(t),','testPachaApproach:id=>{const x=OR(id);if(!x)return false;W.set(x.x,yA(x.x,x.z),x.z);qt.set(0,0,0);at.x=at.y=0;Zt=x;fA=100;return true},testPachaImpact:id=>{const f=Jt.find(a=>a.n.id===id);return !!f&&ZE(f,{quiet:true})},testPacha:()=>pachaRun?{stage:pachaRun.stage,antu:pachaRun.antu,tier:pachaRun.tier.min,visibleActors:Jt.filter(t=>t.pacha!=null).map(t=>[t.n.id,t.hp,t.eligible!==false,t.n.label])}:null,testBackpackGrant:t=>dA.award(t),')
 # Distinct private marker, not a stamped release. Shipped beta remains untouched.
 one('name="newen-build" content="paridad-privada-317.18.362-walk"', 'name="newen-build" content="prueba-privada-pachamama-sobre-317.18.362"')
 with a.out.open('xb') as f:f.write(s.encode())
 print(hashlib.sha256(a.out.read_bytes()).hexdigest())
if __name__=='__main__':main()
