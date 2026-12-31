extends SceneTree
var g
const FPS=24.0
func _initialize():
 call_deferred("go")
func frames(n:int):
 for k in n:
  await process_frame
func aim(target:Vector3):
 var d=(target-g.pos)
 d.y=0
 var v=d.normalized().rotated(Vector3.UP,-g.yaw)
 g.hud.stick=Vector2(v.x,v.z)
func idle(n:int):
 g.hud.stick=Vector2.ZERO
 await frames(n)
func shore_walk(w:int,i:int,dest:String,maxframes:int):
 g.travel(w,i)
 await idle(20)
 var gate:Dictionary={}
 for e in g.zone.crossings:
  if g.maps[e.world].nodos[e.point].id==dest:
   gate=e
   break
 print("SCENE ",g.world.id,"/",g.here.id," TO ",dest," GATE ",gate)
 if gate.is_empty():
  return
 # Stage the capture near a real path, then walk with the normal joystick and cross normally.
 var normal=Vector3(gate.pos.x,0,gate.pos.z).normalized()
 g.pos=g.zone.constrain(gate.pos-normal*8.0)
 g.yaw=atan2(-normal.x,-normal.z)
 g.facing=atan2(normal.x,normal.z)
 g.locate(0.,false)
 g.camera(0.)
 await idle(10)
 var initial=g.s.point
 var distance:float=0.
 for f in maxframes:
  var p=g.pos
  if g.s.point!=initial:
   aim(g.pos+normal*8.)
  elif g.zone.road644_active:
   aim(g.road644_marker()+normal*1.3)
  else:
   aim(gate.pos+normal*4.)
  await process_frame
  if g.s.point==initial:distance+=p.distance_to(g.pos)
  if g.s.point!=initial and f>maxframes-24:break
 g.hud.stick=Vector2.ZERO
 print("TRAVERSE ",g.world.id,"/",g.here.id," distance ",distance," streamed ",g.vecino_usados)
 await idle(18)
func go():
 g=load("res://Main.tscn").instantiate()
 root.add_child(g)
 await frames(2)
 g.age=1
 g.s.music=false
 g.s.nick="Newen"
 g.s.xp=1000000
 g.s.quest=3
 g.s.starter647=3
 g.s.gear=1
 g.s.skin=0
 g.s.ride=false
 g.s.light=false
 g.hud.open("play",false,true)
 g.dist=6.8
 g.hp=g.maxhp()
 g.quality()
 await shore_walk(0,0,"ribera-caleta",200)
 # Colonial sector: separate recorded gameplay take, not continuous world teleport.
 g.read_faction(1,13)
 g.s.nick="Newen"
 g.s.xp=1000000
 g.s.quest=3
 g.s.colono_inicio=4
 g.s.starter647=3
 g.s.gear=1
 g.s.skin=0
 g.s.music=false
 g.s.ride=false
 g.hp=g.maxhp()
 g.hud.open("play",false,true)
 await shore_walk(3,0,"retorno",250)
 # A distinct dungeon take: the existing mandatory cultural intro runs normally.
 g.read_faction(0,8)
 g.s.nick="Newen"
 g.s.xp=1000000
 g.s.quest=3
 g.s.starter647=3
 g.s.gear=1
 g.s.skin=0
 g.s.music=false
 g.s.ride=false
 g.hp=g.maxhp()
 g.hud.open("play",false,true)
 g.travel(16,3)
 await frames(20)
 print("BOSS Intro ",g.mode," ",g.guardian_intro.get("kind","")," enemies ",g.enemies.size())
 if g.mode=="play":g.guardian_start(g.world.id+"/"+g.here.id)
 for f in 345:
  await process_frame
  if g.mode=="play" and not g.enemies.is_empty():
   var e=g.enemies[0]
   var p:Vector3=e.node.position
   if g.pos.distance_to(p)>2.5:aim(p)
   else:
    g.hud.stick=Vector2.ZERO
    g.request_power(0)
 g.hud.stick=Vector2.ZERO
 print("BOSS FINISH ",g.mode," guardian read ",g.s.guardian_intros," hp ",g.hp)
 print("CAPTURE_TRACE_END")
 quit()
