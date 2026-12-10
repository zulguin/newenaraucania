from pathlib import Path
P=Path(__file__).resolve().parent
ROOT=P.parents[1]

def swap(src,a,b):
 n=src.count(a)
 if n!=1:raise ValueError(f'Arena anchor {a[:120]!r}: {n}')
 return src.replace(a,b,1)

def apply(source):
 s=source['world.js'].decode()
 # The original integration already supplies animation/FX hooks and campaign isolation.
 original=(ROOT/'.newen-pvp-native'/'pvp.js').read_text()
 start=s.index('const PRACTICE=\'arena-practica-local\';')
 end=s.index('\ninstallPractice();',start)
 # Independent module patches may change the former local-duel implementation; keep the
 # surrounding world hooks and fail if the original boundaries change substantially.
 assert 'function openPractice(' in s[start:end] and 'function installPractice(' in s[start:end]
 s=s[:start]+(P/'squad.js').read_text()+s[end:]
 def e(a,b):
  nonlocal s
  s=swap(s,a,b)
 e("function strike(slot=0){\n if(practiceBusy||practice?.outcome", """function strike(slot=0){
 if(practice&&(hp<=0||practice.awaiting||practice.outcome))return false;
 if(practice?.guest){
  if(!Number.isInteger(slot)||slot<0||slot>2||practice.awaiting||practice.outcome||chrono<skillUntil[slot])return false;
  return practiceGuestInput(practice.guestX||0,practice.guestZ||0,0,slot);
 }
 if(practiceBusy||practice?.outcome""")
 e("  if(target!==practice.rival||practice.outcome)return false;\n  target.hp=Math.max(0,target.hp-(lastWorldSkill?.slot===1?13:10));target.hit=.19;\n  practiceLog('player',{label:lastWorldSkill?.name,slot:lastWorldSkill?.slot,kind:activePowers()[lastWorldSkill?.slot]?.kind},'damage');\n  if(!target.hp)practiceFinish('win');\n  return true;", "  return practiceDamage(practice.me,target,lastWorldSkill?.slot??0);")
 e("if(move.damage>1&&enemy.hp>0&&enemy!==transforming&&p.slot===2)", "if(!practice&&move.damage>1&&enemy.hp>0&&enemy!==transforming&&p.slot===2)")
 e("practiceLog('player',{...move,slot},'wind');","practiceLog('player',{...move,slot},'wind',pending.end);")
 e("practiceLog('player',{...move,slot:p.slot},'release');","practiceLog('player',{...move,slot:p.slot},'release',p.end);")
 e("practiceLog('player',{...move,slot:p.slot},'hit');","practiceLog('player',{...move,slot:p.slot},'hit',p.end);")
 e(" chrono+=dt;routeClock+=dt;", " if(!practice?.guest)chrono+=dt;routeClock+=dt;")
 e(" const mag=Math.hypot(x,z),spd=(practice?.outcome||!$('practiceSetup').hidden?0:", " if(practice?.guest){practice.guestX=x;practice.guestZ=z;practiceGuestInput(x,z,dt);}\n const mag=Math.hypot(x,z),spd=(practice&&(practice.guest||hp<=0||practice.outcome)||!$('practiceSetup').hidden?0:")
 e("mounted?9.8:held.has('shift')?8.9:6.6","mounted?9.8:!practice&&held.has('shift')?8.9:6.6")
 e(".slice(0,low?3:5):target&&Math.hypot", ".slice(0,practice?5:low?3:5):target&&Math.hypot")
 e("const speed=vel.length(),moving=speed>.34,age=chrono-lastAttack;","const speed=practice?.guest?practice.me.velocity.length():vel.length(),moving=speed>.34,age=chrono-lastAttack;")
 e("locomotion(anim,{dt,speed,dx:vel.x,dz:vel.z,clock:chrono,attackAge,mounted});","locomotion(anim,{dt,speed,dx:vel.x,dz:vel.z,clock:chrono,attackAge,mounted});\n if(practice?.guest){anim.side=practice.me.netSide||anim.side;if(moving&&practice.me.remoteRow===1){anim.row=1;anim.col=practice.me.remoteCol;}}")
 e("  if(practice){W.x+=(practice.rival.sp.position.x-pos.x)*.28;W.z+=(practice.rival.sp.position.z-pos.z)*.28;}","  if(practice)practiceCamera(W,camGoal);")
 e("if(i<3)btn.disabled=left>0||!!duel?.done||!!practice?.outcome;", "if(i<3)btn.disabled=left>0||!!duel?.done||!!practice?.outcome||!!(practice&&(hp<=0||practice.awaiting));")
 if "DUELO LOCAL 1 CONTRA 1" in s:
  e("DUELO LOCAL 1 CONTRA 1","COMBATE EN EQUIPO · 2.5D")
 source['world.js']=s.encode()

def patch_html(s):
 def e(x,y):return swap(s,x.encode(),y.encode())
 s=e('>Duelo 1 contra 1</button>','>Arenas 1v1 · 3v3 · 5v5</button>')
 s=e('<small>ARENA DE PRÁCTICA · 2.5D</small><h2 id="practiceTitle">Piedra del Duelo</h2>','<small>COMBATE EN EQUIPO · 2.5D</small><h2 id="practiceTitle">Arenas de Newen</h2>')
 s=e('<p>Un rival CPU usa los poderes de su clase. No hay monturas ni recompensas de campaña.</p>', '''<p>Los bots completan los cupos. No hay monturas ni recompensas de campaña.</p>
  <div class="arenaSizeLayout">
   <label>Tamaño <select id="practiceSize"><option value="1">1 contra 1</option><option value="3">3 contra 3</option><option value="5">5 contra 5</option></select></label>
   <label>Arena <select id="practiceLayout"><option value="0">Piedra del Duelo</option><option value="1">Cripta del Espejo</option><option value="2">Foso de las Brasas</option></select></label>
  </div>''')
 s=e('>Entrar al duelo</button>','>Jugar contra bots</button>')
 s=e('aria-label="Duelo local contra CPU"','aria-label="Combate de arena"')
 s=e('<small>DUELO DE PRÁCTICA · 1 CONTRA 1</small>', '<small id="practiceModeLabel">ARENA · 2.5D</small>')
 s=e('aria-label="Vida del rival CPU"','aria-label="Vida del equipo rival"')
 s=e('</head>', '<style id="practiceTeamsStyle">'+(P/'squad.css').read_text()+'</style></head>')
 return s
