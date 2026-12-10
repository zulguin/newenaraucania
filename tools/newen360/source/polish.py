from pathlib import Path
import json
folder=Path(__file__).parent

def apply(source):
 def edit(name,pairs):
  src=source[name].decode()
  for old,new in pairs:
   assert src.count(old)==1,(name,old,src.count(old))
   src=src.replace(old,new,1)
  source[name]=src.encode()
 curves=json.dumps(json.loads((folder/'curves.json').read_text()),separators=(',',':'))
 edit('hd-motion-mesh.js',[
  ('function mixAt(track,v){','// CC0 Quaternius UAL2 sampled poses, adapted to Newen\'s sprite silhouettes.\nconst combatCurves='+curves+';\nconst polishedMove={m_h:"macana",c_h:"arpon",b_h:"baston"};\nfunction mixAt(track,v){'),
  ('activity,phase,speed){','activity,phase,speed,mounted=false){'),
  (' const track=rhythms', ' const polished=attack&&polishedMove[id]===item?combatCurves[item]:null;\n const track=polished||rhythms'),
  ('clamp(raw[1],-24,16)','clamp(raw[1],polished?-34:-24,16)'),
  ('const splay=attack?','const splay=polished?mixAt(polished.body,a)*(mounted?.78:1):attack?'),
  (' const leg=(side)=>{',' const dip=polished?mixAt(polished.dip,a)*(mounted?.55:1):0;\n const leg=(side)=>{\n  if(polished){if(mounted)return [0,0,0];const x=mixAt(polished.step,a);return side===1?[x,-Math.max(0,x-8)*.2,x*.2]:[-x*.22,0,0];}'),
  ('  const wN=n*','  if(polished){\n   const waist=mounted?1-s((ny-.29)/.24):1-s((ny-.52)/.37), torso=s((ny-.04)/.2)*waist;\n   xx=x(nx)+splay*(waist*(mounted?.50:.30)+(nx-.5)*torso*(mounted?1:1.35));\n   yy+=dip*waist+(nx-.5)*splay*torso*(mounted?.24:.32);\n  }\n  const wN=n*')
 ])
 edit('hd-newen-rig.js',[
  ('gait,speed,im,low){','gait,speed,im,low,mounted){'),
  ('gait,speed,low].join','gait,speed,low,mounted].join'),
  ('age,gait,speed);','age,gait,speed,mounted);'),
  ('*3:0,im,low);','*3:0,im,low,mounted);')
 ])
 edit('boss-motion.js',[
  ('const finite=', '''const supported=f=>boss(f)||!!f.beast||f.d?.[0]!=null;
const finite='''),
  (' if(!boss(f))return;\n const o=', ' if(!supported(f))return;\n const o='),
  ('cue.set(f,{x,z,side:', 'cue.set(f,{x,z,minor:!boss(f),side:'),
  ("['agua','lava','arcana','viento','hielo','raices','sombra','veneno','luz'].includes(f.type||f.n.profile)", "['agua','lava','arcana','viento','hielo','raices','sombra','veneno','luz','marea','rayo'].includes(f.type||f.n.profile)"),
  (' if(!boss(f))return;\n const c=', ' if(!supported(f))return;\n const c='),
  (' const m=obj.material,st=shaderState.get(m)||install(m),map=m.map;\n const d=cue.get(f);let push=0,edge=low?0:.44;', ''' const m=obj.material,d=cue.get(f);
 const old=shaderState.get(m);
 if(!d&&!old&&!boss(f))return;
 const st=old||install(m),map=m.map;
 let push=0,edge=low||!boss(f)?0:.44;'''),
  (' set2(st.offset,',' if(d?.minor){push*=d.ranged?.61:.75;edge*=.64;}\n set2(st.offset,'),
  (' // Shadows and role labels',' f.motionCue=d?{push,minor:d.minor,phase:d.release==null?"preparación":"lanzamiento"}:null;\n // Shadows and role labels')
 ])
 edit('world.js',[
  ("if(!f.phase&&last<1.17&&f.clock>=1.17)enemyFxHD.play(f,cue,'wind',null,.28);","if(!f.phase&&last<1.17&&f.clock>=1.17){beginBossCue(f,{...cue,windup:.41},pos,chrono);enemyFxHD.play(f,cue,'wind',null,.28);}"),
  ("if(!f.phase&&f.clock>1.58){beginBossCue(f,null,pos,chrono);releaseBossCue", "if(!f.phase&&f.clock>1.58){releaseBossCue"),
  ('  else {f.clock=0;f.phase=false;}\n  f.hit=Math.max(0,f.hit-dt);','  else {f.clock=0;f.phase=false;clearBossCue(f);}\n  f.hit=Math.max(0,f.hit-dt);'),
  ('f.drawInfo,shadow:f.contact.visible','f.drawInfo,motionCue:f.motionCue??null,shadow:f.contact.visible')
 ])
