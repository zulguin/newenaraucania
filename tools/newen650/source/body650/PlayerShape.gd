extends RefCounted
## Adult female player-only conservative local visual morph. Apply the same
## smooth injective rest-space field to body and fitted clothing/armor, with
## authored topology, UVs, materials, bone weights and colliders unchanged.
## All data is optional; the neutral choice returns the exact original meshes.
const CHEST="chest650"
const HIPS="hips650"
const META="body650_sources"
const REPORT="body650_report"
const WORDS=[
 ["Torso","Cadera","Estrecho","Original","Amplio"],
 ["Upper torso","Hips","Narrow","Original","Wide"],
 ["Torse","Hanches","Étroit","Original","Large"],
 ["上身","髋部","较窄","默认","较宽"],
 ["上半身","腰回り","細め","初期","広め"],
 ["Oberkörper","Hüfte","Schmal","Original","Breit"],
 ["Tronco","Quadril","Estreito","Original","Largo"]
]
static func words(lang:int)->Array:return WORDS[clampi(lang,0,6)]
static func supports(id:int,age:int)->bool:return id>=1 and id<=21 and id%2==1 and age==1
static func choice(profile:Dictionary,key:String)->int:
 var v=profile.get(key,1)
 if typeof(v) in [TYPE_INT,TYPE_FLOAT] and is_finite(float(v)) and v>=0 and v<=2 and floorf(v)==v:return int(v)
 return 1
static func select(profile:Dictionary,id:int,age:int,key:String,pick:int)->bool:
 if not supports(id,age) or key not in [CHEST,HIPS] or pick<0 or pick>2:return false
 if pick==1:profile.erase(key)
 else:profile[key]=pick
 return true
static func sd(a:float,b:float,v:float)->float:
 if v<=a or v>=b:return 0.
 var t=(v-a)/(b-a)
 return 6.*t*(1.-t)/(b-a)
static func band(y:float,lo:float,mid1:float,mid2:float,hi:float)->Vector2:
 var a=smoothstep(lo,mid1,y);var b=1.-smoothstep(mid2,hi,y)
 return Vector2(a*b,sd(lo,mid1,y)*b-a*sd(mid2,hi,y))
static func field(p:Vector3,c:float,h:float)->Dictionary:
 # Broad chest/hip proportion rather than exaggerated isolated anatomy:
 # at most 8% width / 7% depth and no changes to the head/limbs/height.
 var x=absf(p.x)
 if (p.y<=.73 or p.y>=1.49 or x>=.33):return {}
 var wx=1.-smoothstep(.18,.33,x)
 var wdx=-sd(.18,.33,x)*signf(p.x)
 var chest=band(p.y,1.16,1.29,1.40,1.49)
 var hips=band(p.y,.73,.86,.99,1.12)
 var w=Vector2(.080*c*chest.x+.085*h*hips.x,.065*c*chest.x+.055*h*hips.x)
 var wy=Vector2(.080*c*chest.y+.085*h*hips.y,.065*c*chest.y+.055*h*hips.y)
 if w==Vector2.ZERO:return {}
 var v=w*wx
 var dx=w*wdx;var dy=wy*wx
 var z=p.z+.02
 var q=Vector3(p.x*(1.+v.x),p.y,z*(1.+v.y)-.02)
 var jac=Basis(Vector3(1.+v.x+p.x*dx.x,0.,z*dx.y),Vector3(p.x*dy.x,1.,z*dy.y),Vector3(0.,0.,1.+v.y))
 return {"p":q,"jac":jac}
static func excluded(a:Node3D,n:MeshInstance3D)->bool:
 if is_instance_valid(a.weapon) and (n==a.weapon or a.weapon.is_ancestor_of(n)):return true
 var cur:Node=n
 while is_instance_valid(cur) and cur!=a:
  var label=str(cur.name).to_lower()
  for token in ["creatorhair","mechones","faceframe","eyebrow","eyes","beard","hair","head","wing","ala455","cape","capa","arco","weapon","shotgun","escopeta"]:
   if token in label:return true
  cur=cur.get_parent()
 return false
static func prepare(a:Node3D,id:int):
 if not is_instance_valid(a) or id<1 or id>21 or id%2!=1 or a.has_meta(META):return
 a.force_update_transform()
 var inv=a.global_transform.affine_inverse()
 var rows=[]
 var unsupported=[]
 for n in a.find_children("*","MeshInstance3D",true,false):
  if not n.mesh or not n.is_visible_in_tree() or excluded(a,n):continue
  var rel=inv*n.global_transform
  var bb=rel*n.mesh.get_aabb()
  if bb.end.y<=.73 or bb.position.y>=1.49 or bb.end.x<=-.33 or bb.position.x>=.33:continue
  # Keep small rigid ornaments (beads/brooches/clasps) intact; relocate
  # their center on the same field rather than changing their geometry.
  # Their transforms often have very small determinants by design.
  var rigid=n.skin==null and bb.size.length()<.15 and n.get_parent() is Node3D
  if n.top_level and rigid:continue
  if n.top_level or (not rigid and absf(rel.basis.determinant())<.000000000001) or (not rigid and n.mesh is ArrayMesh and n.mesh.get_blend_shape_count()>0):
   unsupported.append(str(n.name));continue
  var parent_rel=inv*n.get_parent().global_transform if rigid else Transform3D.IDENTITY
  if rigid and absf(parent_rel.basis.determinant())<.000000000001:continue
  var source=n.mesh
  var overrides=[]
  for i in source.get_surface_count():overrides.append(n.get_surface_override_material(i))
  rows.append({"node":n,"source":source,"rel":rel,"override":overrides,"global_override":n.material_override,"rigid":rigid,"local":n.transform,"parent_rel":parent_rel,"center":bb.get_center()})
 a.set_meta(META,{"rows":rows,"unsupported":unsupported,"pick":Vector2i(1,1)})
static func restore(row:Dictionary):
 var n=row.node
 if not is_instance_valid(n):return
 if row.rigid:n.transform=row.local
 if n.mesh==row.source:return
 n.mesh=row.source;n.material_override=row.global_override
 for i in row.override.size():n.set_surface_override_material(i,row.override[i])
static func render_mesh(row:Dictionary,c:float,h:float)->Dictionary:
 var source=row.source
 if row.rigid:
  var f=field(row.center,c,h)
  var delta:Vector3=Vector3.ZERO if f.is_empty() else f.p-row.center
  return {"mesh":source,"moved":0,"max_shift":delta.length(),"shift":row.parent_rel.basis.inverse()*delta}
 var rel:Transform3D=row.rel
 var inv=rel.affine_inverse()
 var out=ArrayMesh.new()
 var moved=0;var max_shift=0.
 for s in source.get_surface_count():
  var ar=source.surface_get_arrays(s)
  if ar.is_empty() or not ar[Mesh.ARRAY_VERTEX] is PackedVector3Array:return {}
  var points:PackedVector3Array=ar[Mesh.ARRAY_VERTEX]
  var normals=ar[Mesh.ARRAY_NORMAL]
  var tangents=ar[Mesh.ARRAY_TANGENT]
  var has_n=normals is PackedVector3Array and normals.size()==points.size()
  var has_t=tangents is PackedFloat32Array and tangents.size()==points.size()*4
  for j in points.size():
   var p=rel*points[j]
   var f=field(p,c,h)
   if f.is_empty():continue
   var q:Vector3=f.p
   var d=p.distance_to(q)
   if d<=.0000001:continue
   points[j]=inv*q;moved+=1;max_shift=maxf(max_shift,d)
   var jac:Basis=inv.basis*f.jac*rel.basis
   if has_n:normals[j]=(jac.inverse().transposed()*normals[j]).normalized()
   if has_t:
    var t=(jac*Vector3(tangents[j*4],tangents[j*4+1],tangents[j*4+2])).normalized()
    if has_n:t=(t-normals[j]*normals[j].dot(t)).normalized()
    tangents[j*4]=t.x;tangents[j*4+1]=t.y;tangents[j*4+2]=t.z
  ar[Mesh.ARRAY_VERTEX]=points
  if has_n:ar[Mesh.ARRAY_NORMAL]=normals
  if has_t:ar[Mesh.ARRAY_TANGENT]=tangents
  var flags=0
  var lods={}
  if source is ArrayMesh:
   var fmt=source.surface_get_format(s)
   flags=fmt&Mesh.ARRAY_FLAG_USE_8_BONE_WEIGHTS
   for k in 4:
    var ch=Mesh.ARRAY_CUSTOM0+k
    if ar[ch]!=null and ar[ch].size()>0:flags|=fmt & (7 << (Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT+k*3))
    else:ar[ch]=null
   # ArrayMesh serializes optional LOD indices as alternating threshold/
   # packed-byte entries. Rebuild their exact indices, preserving each LOD.
   var stored=source.get("_surfaces")
   if stored is Array and s<stored.size():
    var raw=stored[s].get("lods",[])
    if raw.size()%2!=0:return {}
    var stride=4 if points.size()>65535 else 2
    for k in range(0,raw.size(),2):
     var data=raw[k+1]
     if not data is PackedByteArray or data.size()%stride!=0:return {}
     var indices=PackedInt32Array()
     for off in range(0,data.size(),stride):
      indices.append(data.decode_u32(off) if stride==4 else data.decode_u16(off))
     lods[raw[k]]=indices
  var prim=source.surface_get_primitive_type(s) if source is ArrayMesh else Mesh.PRIMITIVE_TRIANGLES
  out.add_surface_from_arrays(prim,ar,[],lods,flags)
  out.surface_set_material(s,source.surface_get_material(s))
  if source is ArrayMesh:out.surface_set_name(s,source.surface_get_name(s))
  if out.get_surface_count()!=s+1:return {}
 return {"mesh":out if moved>0 else source,"moved":moved,"max_shift":max_shift}
static func apply(a:Node3D,id:int,p:Dictionary,age:int)->Dictionary:
 if not is_instance_valid(a) or id<1 or id>21 or id%2!=1:return {}
 prepare(a,id)
 var state=a.get_meta(META)
 var wanted=Vector2i(choice(p,CHEST),choice(p,HIPS)) if supports(id,age) else Vector2i.ONE
 if state.pick==wanted and a.has_meta(REPORT):return a.get_meta(REPORT)
 for row in state.rows:restore(row)
 var report={"requested":wanted,"applied":Vector2i.ONE,"meshes":0,"vertices":0,"ornaments":0,"max_shift":0.,"unsupported":state.unsupported}
 if wanted==Vector2i.ONE or not state.unsupported.is_empty():
  state.pick=wanted;a.set_meta(REPORT,report);return report
 # Compute ALL meshes before replacing even one; fail closed for this
 # loadout on an unsupported surface, preserving exact approved fit.
 var builds=[]
 for row in state.rows:
  var res=render_mesh(row,float(wanted.x-1),float(wanted.y-1))
  if res.is_empty():
   report.unsupported=state.unsupported+[str(row.node.name)]
   state.pick=wanted;a.set_meta(REPORT,report);return report
  builds.append(res)
 for i in state.rows.size():
  var row=state.rows[i];var res=builds[i];var n=row.node
  if not is_instance_valid(n):continue
  if row.rigid:
   var t:Transform3D=row.local;t.origin+=res.shift;n.transform=t
   if res.shift!=Vector3.ZERO:report.ornaments+=1
   report.max_shift=maxf(report.max_shift,float(res.max_shift))
   continue
  if int(res.moved)<=0:continue
  n.mesh=res.mesh;n.material_override=row.global_override
  for s in row.override.size():n.set_surface_override_material(s,row.override[s])
  report.meshes+=1;report.vertices+=int(res.moved)
  report.max_shift=maxf(report.max_shift,float(res.max_shift))
 report.applied=wanted;state.pick=wanted;a.set_meta(REPORT,report)
 return report
