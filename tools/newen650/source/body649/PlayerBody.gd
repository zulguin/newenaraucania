extends RefCounted
# Actor scale is cosmetic and applied to the entire rig and all attached worn
# equipment together. Never change collision radius, stats, reach or movement.
const OLD=preload("res://physique485/BodyFit.gd")
const HEIGHT_KEY="height649"
const BUILD_KEY="build649"
const WORDS=[
 ["Rostro y pelo","Cuerpo","Altura","Bajo","Medio","Alto","Contextura","Original","Atlético","Musculoso","Robusto","Delgado","Ajustes de aspecto, sin ventaja de combate."],
 ["Face and hair","Body","Height","Short","Average","Tall","Build","Original","Athletic","Muscular","Stocky","Slim","Appearance only, no combat advantage."],
 ["Visage et cheveux","Corps","Taille","Petit","Moyen","Grand","Corpulence","Original","Athlétique","Musclé","Robuste","Mince","Aspect uniquement, sans avantage de combat."],
 ["面部与头发","体型","身高","矮","中等","高","体格","默认","健美","肌肉","壮实","苗条","仅外观，不影响战斗。"],
 ["顔と髪","体型","身長","低め","標準","高め","体格","初期","運動型","筋肉質","がっしり","細身","外見のみ。戦闘能力は変わりません。"],
 ["Gesicht und Haare","Körper","Größe","Klein","Mittel","Groß","Körperbau","Original","Athletisch","Muskulös","Stämmig","Schlank","Nur Aussehen, kein Kampfvorteil."],
 ["Rosto e cabelo","Corpo","Altura","Baixo","Médio","Alto","Tipo físico","Original","Atlético","Musculoso","Robusto","Magro","Apenas aparência, sem vantagem de combate."]
]
static func words(lang:int)->Array:return WORDS[clampi(lang,0,6)]
static func bounded(v:Variant,lo:int,hi:int,fallback:int)->int:
 if typeof(v) in [TYPE_INT,TYPE_FLOAT] and is_finite(float(v)) and v>=lo and v<=hi and floorf(v)==v:return int(v)
 return fallback
static func height(p:Dictionary)->int:return bounded(p.get(HEIGHT_KEY,1),0,2,1)
static func build(p:Dictionary,id:int)->int:
 return bounded(p.get(BUILD_KEY,OLD.choice(p,id)),0,4,OLD.choice(p,id))
static func choose(p:Dictionary,id:int,key:String,n:int)->bool:
 if id<0 or id>=22:return false
 if key==HEIGHT_KEY and n>=0 and n<=2:
  if n==1:p.erase(HEIGHT_KEY)
  else:p[HEIGHT_KEY]=n
  return true
 if key==BUILD_KEY and n>=0 and n<=4:
  if n==0:p.erase(BUILD_KEY)
  else:p[BUILD_KEY]=n
  if OLD.applies(id):OLD.select(p,id,n if n in [1,2] else 0)
  return true
 return false
static func dimensions(p:Dictionary,id:int)->Vector3:
 var b=build(p,id)
 var h=[.90,1.,1.10][height(p)]
 # Preserve the approved existing muscular morph exactly for legacy originarios.
 # Stocky emphasizes torso depth, slim reduces girth, muscular emphasizes width.
 var xz=[Vector2.ONE,Vector2(1.055,1.035),Vector2(1.13,1.06),Vector2(1.13,1.21),Vector2(.87,.90)][b]
 if OLD.applies(id) and b in [1,2]:xz=Vector2.ONE
 return Vector3(xz.x,h,xz.y)
static func apply(a:Node3D,id:int,p:Dictionary):
 if not is_instance_valid(a):return
 if not a.has_meta("body649_base_scale"):a.set_meta("body649_base_scale",a.scale)
 var base:Vector3=a.get_meta("body649_base_scale")
 var wanted:Vector3=base*dimensions(p,id)
 if not a.scale.is_equal_approx(wanted):
  # Some approved bow/weapon visual controllers deliberately use top_level.
  # Move those attached visuals by the same actor-relative transform during
  # body preview/build, without changing their subsequent hand-follow logic.
  var old_global:Transform3D=a.global_transform
  var detached=[]
  for n in a.find_children("*","Node3D",true,false):
   if n.top_level:detached.append([n,n.global_transform])
  a.scale=wanted
  a.force_update_transform()
  var delta:Transform3D=a.global_transform*old_global.affine_inverse()
  for item in detached:
   if is_instance_valid(item[0]):item[0].global_transform=delta*item[1]
 a.set_meta("body649_visual",{"height":height(p),"build":build(p,id),"dimensions":dimensions(p,id)})
 preload("res://face650/FaceFinish.gd").update_material(a,id,build(p,id))
