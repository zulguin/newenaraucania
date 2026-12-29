extends RefCounted
# Pure presentation: no gameplay RNG, save fields, damage, animation or equipment mutations.
# Safe default is the restrained age<18 presentation. Unknown creatures are not biological.
const BIOLOGICAL={
 "jabali":true,"cerdo":true,"n319_pig":true,"n319_pig_boss":true,"zorro":true,"puma":true,"ciervo":true,"faisan":true,"pavo":true,"rabbit_temple":true,"kong":true,"yowie":true,"chupa":true,"chupacabras":true,"kraken":true,"cipactli":true,"dragonA":true,"dragonB":true,"purple_dragon":true,"wawel":true,"lindwurm":true,"tatzelwurm":true,"hidra-coronada":true,"tarasca":true,"bestia-gevaudan":true,"cuelebre":true,"nguru":true,"leviatan-fosas":true,"sierpe-kala":true,"sierpe-velo":true,
 "ladron":true,"guard":true,"scout":true,"raider":true,"indio":true,"inca":true,"maya":true,"guerrera_mapuche":true,"hechicera_selknam":true,"machi_oscura":true,"sacerdotisa_inca":true,"pirata_capitan":true,"pirata_sable":true,"pirata_artillera":true,"pirata_bruja":true,"jefa_feria":true,"jefa_mercado":true,"saladin":true,"dario":true,"harald":true,"samira":true,"balduino":true,"castle_alarico":true,"castle_azrak":true,"castle_gwydion":true,"castle_heinrich":true,"castle_jacques":true,"castle_naotora":true,"castle_solcorona":true,"castle_urien":true,"castle_wulfar":true,"paladin":true,"principe":true
}
const BLADES=["espada","espadon","corvo","daga","hacha"]
const LIMIT=24
const STAIN_TTL=3.4
var pool:MultiMeshInstance3D
var rows:Array=[]
var cursor:int=0
var active:int=0
var chain:int=0
var last_hit:float=-100.
var age_seen:int=-2
var rng:=RandomNumberGenerator.new()
var wearer:Node3D
var weapon_key:String=""
var effects_key:String=""
var spare_stains:Array[ShaderMaterial]=[]
var wear_left:float=0.
var stains:Array=[]
var stain_shader:Shader
# Gameplay always runs the same tests; the age switch only changes these counts.
func biological(e:Dictionary)->bool:
 var species:String=str(e.get("name_id",""))
 return BIOLOGICAL.has(species) or species.begins_with("shark")
func current_weapon(g)->Node3D:
 if not is_instance_valid(g.hero) or not is_instance_valid(g.hero.weapon):return null
 return g.hero.weapon
func identity(g)->String:
 return str(g.s.hero)+":"+str(g.s.weapon)+":"+str(g.s.gear)+":"+str(g.s.skin)+":"+g.family()
func blade_ok(g,k:int)->bool:
 return k==0 and g.weapon_visible647() and g.s.weapon==0 and g.family() in BLADES and not g.cerbero_whip_active() and not is_instance_valid(g.pet) and is_instance_valid(current_weapon(g))
func init_pool(g)->void:
 if is_instance_valid(pool):return
 rng.seed=6502026
 var m:=SphereMesh.new();m.radial_segments=6;m.rings=3;m.radius=.5;m.height=1.
 var mat:=StandardMaterial3D.new();mat.vertex_color_use_as_albedo=true;mat.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
 mat.roughness=.92
 var mm:=MultiMesh.new();mm.transform_format=MultiMesh.TRANSFORM_3D;mm.use_colors=true;mm.mesh=m;mm.instance_count=LIMIT
 pool=MultiMeshInstance3D.new();pool.name="Blood650_Motes";pool.multimesh=mm;pool.material_override=mat;pool.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
 pool.visible=false;g.add_child(pool)
 # Fixed pool, no object allocation per hit.
 rows.resize(LIMIT)
 for i in LIMIT:
  rows[i]={"life":0.,"total":1.,"pos":Vector3.ZERO,"vel":Vector3.ZERO,"size":.03,"stretch":1.,"color":Color.BLACK}
  mm.set_instance_transform(i,Transform3D(Basis.IDENTITY.scaled(Vector3.ZERO),Vector3.ZERO))
func clear_stain()->void:
 for row in stains:
  if is_instance_valid(row.mesh) and row.mesh.material_overlay==row.mat:row.mesh.material_overlay=null
  if spare_stains.size()<4:spare_stains.append(row.mat)
 stains.clear();wear_left=0.;wearer=null;weapon_key=""
func clear()->void:
 clear_stain()
 chain=0;last_hit=-100.;active=0;effects_key=""
 if is_instance_valid(pool):
  pool.visible=false
  for i in LIMIT:
   rows[i].life=0.
   pool.multimesh.set_instance_transform(i,Transform3D(Basis.IDENTITY.scaled(Vector3.ZERO),Vector3.ZERO))
func begin_wear(g)->void:
 var w:Node3D=current_weapon(g)
 if not is_instance_valid(w):return
 var key:String=identity(g)
 if wearer!=w or weapon_key!=key:clear_stain()
 if stains.is_empty():
  var box:=AABB();var have:bool=false;var eligible:Array=[]
  var inv:Transform3D=w.global_transform.affine_inverse()
  for n in w.find_children("*","MeshInstance3D",true,false):
   if not n.is_visible_in_tree() or n.mesh==null:continue
   # Preserve any pre-existing skin/elemental overlay.
   if n.material_overlay!=null:continue
   if str(n.name).to_lower().contains("glow") or str(n.name).to_lower().contains("aura"):continue
   var local:Transform3D=inv*n.global_transform
   var a:AABB=local*n.get_aabb()
   if a.size.length()<.07:continue
   box=box.merge(a) if have else a;have=true;eligible.append([n,local,a])
  if not have:return
  var axis:int=box.size.max_axis_index()
  var low:float=box.position[axis];var high:float=box.end[axis]
  var sign_:float=1. if absf(high)>=absf(low) else -1.
  var span:float=high-low
  if span<.16:return
  var start:float=(low+span*.47) if sign_>0. else -(high-span*.47)
  if stain_shader==null:
   stain_shader=Shader.new();stain_shader.code="""shader_type spatial;
render_mode blend_mix,depth_draw_never,cull_back;
uniform vec3 blade_axis;
uniform float blade_offset;
uniform float blade_start;
uniform float blade_scale;
uniform float wear : hint_range(0.0,1.0)=1.0;
varying vec3 local_p;
varying float blade_p;
void vertex(){local_p=VERTEX;blade_p=(dot(blade_axis,VERTEX)+blade_offset-blade_start)*blade_scale;}
void fragment(){
 float distal=smoothstep(.02,.20,blade_p)*(1.-smoothstep(.89,1.12,blade_p));
 float patches=smoothstep(.06,.52,sin(blade_p*14.0+sin(local_p.x*19.+local_p.z*17.)*1.5)*.8+.2);
 ALBEDO=vec3(.28,.035,.055);ROUGHNESS=.82;METALLIC=.1;
 ALPHA=distal*patches*wear*.48;
}"""
  for row in eligible:
   if stains.size()>=4:break
   var n:MeshInstance3D=row[0];var tr:Transform3D=row[1];var a:AABB=row[2]
   if (a.end[axis] if sign_>0. else -a.position[axis])<=start:continue
   var sm:ShaderMaterial=ShaderMaterial.new() if spare_stains.is_empty() else spare_stains.pop_back()
   sm.shader=stain_shader;sm.set_shader_parameter("wear",1.0)
   sm.set_shader_parameter("blade_axis",Vector3(tr.basis.x[axis],tr.basis.y[axis],tr.basis.z[axis])*sign_)
   sm.set_shader_parameter("blade_offset",tr.origin[axis]*sign_)
   sm.set_shader_parameter("blade_start",start)
   sm.set_shader_parameter("blade_scale",1./maxf(.08,span*.53))
   n.material_overlay=sm
   stains.append({"mesh":n,"mat":sm})
 if not stains.is_empty():wearer=w;weapon_key=key;wear_left=STAIN_TTL
func hit(g,e:Dictionary,k:int,damage:int,forward_:Vector3)->void:
 if damage<=0 or not biological(e) or not is_instance_valid(e.get("node")) or g.mode!="play":return
 if age_seen!=g.age:clear();age_seen=g.age
 var key:String=identity(g)
 if not effects_key.is_empty() and effects_key!=key:clear()
 effects_key=key
 init_pool(g)
 var adult:bool=g.age==1
 var now:float=g.elapsed
 if now-last_hit>.012:
  chain=mini(chain+1,5) if now-last_hit<=1.55 else 1
  last_hit=now
 var count:int=(4 if g.s.light else 6) if adult else 1
 if adult and chain>=2:count=mini(8,count+2)
 # Draw abstract motes beside the silhouette, never inside a large creature.
 # Offset toward the impact side and slightly toward the viewer, so the
 # player sees feedback without painting the enemy or making wounds.
 var outward:Vector3=-forward_.normalized()
 var beast:bool=e.get("beast",false)
 var boss:bool=e.get("boss",false)
 var toward_camera:Vector3=g.cam.global_position-e.node.global_position
 toward_camera.y=0.
 var height_:float=1.52 if boss else (1.02 if beast else .95)
 var surface_offset:float=1.12 if boss else (.69 if beast else .32)
 var p:Vector3=e.node.global_position+Vector3.UP*height_+outward*surface_offset+toward_camera.normalized()*.25
 for j in count:
  var row:Dictionary=rows[cursor];cursor=(cursor+1)%LIMIT
  var lateral:Vector3=Vector3(rng.randf_range(-.35,.35),rng.randf_range(.05,.30),rng.randf_range(-.35,.35))
  row.total=rng.randf_range(.26,.46) if adult else .23
  row.life=row.total;row.pos=p+lateral*.22
  row.vel=(outward*.48+lateral)*(1.45 if adult else .5)
  row.size=rng.randf_range(.065,.105) if adult else .035
  row.stretch=(1.85 if chain>=2 else 1.18) if adult else 1.
  row.color=Color("c84c5e").lerp(Color("8c2f43"),rng.randf()) if adult else Color("a66b72")
 active=1;pool.visible=true
 if adult and chain>=2 and blade_ok(g,k):begin_wear(g)
func tick(g,dt:float)->void:
 if age_seen!=g.age:
  if active>0 or not stains.is_empty():clear()
  age_seen=g.age
 if g.mode!="play":
  if active>0 or not stains.is_empty():clear()
  return
 if (active>0 or wear_left>0.) and not effects_key.is_empty() and identity(g)!=effects_key:clear();return
 var step:float=clampf(dt,0.,.10)
 if wear_left>0.:
  if g.age!=1 or not is_instance_valid(wearer) or current_weapon(g)!=wearer or identity(g)!=weapon_key or not blade_ok(g,0):clear_stain()
  else:
   wear_left=maxf(0.,wear_left-step)
   if wear_left<=0.:clear_stain()
   else:
    for row in stains:row.mat.set_shader_parameter("wear",minf(1.,wear_left/.75))
 if active<=0 or not is_instance_valid(pool):return
 active=0
 for i in LIMIT:
  var row:Dictionary=rows[i]
  if row.life<=0.:continue
  row.life=maxf(0.,row.life-step)
  if row.life<=0.:
   pool.multimesh.set_instance_transform(i,Transform3D(Basis.IDENTITY.scaled(Vector3.ZERO),Vector3.ZERO));continue
  active+=1
  row.pos+=row.vel*step
  row.vel*=maxf(0.,1.-step*2.0)
  var size_:float=row.size*sqrt(row.life/row.total)
  var direction_:Vector3=Vector3(row.vel)
  var shape:=Basis.IDENTITY
  if direction_.length_squared()>.0001:shape=Basis.looking_at(direction_.normalized(),Vector3.UP if absf(direction_.normalized().dot(Vector3.UP))<.98 else Vector3.RIGHT)
  shape=shape.scaled_local(Vector3(size_,size_,size_*row.stretch))
  pool.multimesh.set_instance_transform(i,Transform3D(shape,g.to_local(row.pos)))
  pool.multimesh.set_instance_color(i,row.color)
 if active<=0:pool.visible=false
