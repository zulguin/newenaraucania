extends RefCounted
## Only identical, opaque decorative static cylinders in the existing studio.
## Batch changes the draw submission, NOT the mesh, active material, transform,
## visual detail, shadows, collision, hero, pose, or stage lighting.
const META="stage648_batches"
static func key(n:MeshInstance3D)->String:
 var props=n.mesh.get_property_list()
 var shape=[n.mesh.get_class()]
 for p in props:
  if int(p.usage)&PROPERTY_USAGE_STORAGE and not p.name in ["resource_local_to_scene","resource_name","resource_path","material","custom_aabb"] and not str(p.name).begins_with("metadata/"):
   var v=n.mesh.get(p.name)
   if v!=null and not v is Resource:shape.append([p.name,v])
 shape.append(n.get_active_material(0).get_instance_id())
 shape.append([n.cast_shadow,n.layers,n.transparency,n.gi_mode,n.lod_bias,n.extra_cull_margin,n.ignore_occlusion_culling,n.visibility_range_begin,n.visibility_range_end,n.visibility_range_begin_margin,n.visibility_range_end_margin,n.visibility_range_fade_mode])
 return var_to_str(shape)
static func build(stage:Node3D)->Dictionary:
 if stage.has_meta(META):return stage.get_meta(META)
 var groups={}
 for n in stage.get_children():
  if not n is MeshInstance3D or n.get_script()!=null or not n.visible or not n.mesh is CylinderMesh:continue
  if n.mesh.get_surface_count()!=1 or not n.custom_aabb==AABB() or n.material_overlay!=null:continue
  var mat=n.get_active_material(0)
  if not mat is StandardMaterial3D or mat.transparency!=BaseMaterial3D.TRANSPARENCY_DISABLED:continue
  var k=key(n)
  if not groups.has(k):groups[k]=[]
  groups[k].append(n)
 var rows=[];var batched=0
 for list in groups.values():
  if list.size()<2:continue
  var first=list[0]
  # Compare the actual vertex/index/UV/normal arrays, not only parameters.
  var source=first.mesh.surface_get_arrays(0)
  if source.is_empty():continue
  var exact:Array=[]
  for n in list:
   if n.mesh.surface_get_arrays(0)==source:exact.append(n)
  if exact.size()<2:continue
  var multi=MultiMesh.new()
  multi.transform_format=MultiMesh.TRANSFORM_3D
  multi.mesh=first.mesh
  multi.instance_count=exact.size()
  var inst=MultiMeshInstance3D.new()
  inst.name="Stage648_ExactBatch"+str(rows.size())
  inst.multimesh=multi
  inst.material_override=first.get_active_material(0)
  inst.cast_shadow=first.cast_shadow
  inst.layers=first.layers
  inst.transparency=first.transparency
  inst.gi_mode=first.gi_mode
  inst.lod_bias=first.lod_bias
  inst.extra_cull_margin=first.extra_cull_margin
  inst.ignore_occlusion_culling=first.ignore_occlusion_culling
  inst.visibility_range_begin=first.visibility_range_begin
  inst.visibility_range_end=first.visibility_range_end
  inst.visibility_range_begin_margin=first.visibility_range_begin_margin
  inst.visibility_range_end_margin=first.visibility_range_end_margin
  inst.visibility_range_fade_mode=first.visibility_range_fade_mode
  stage.add_child(inst)
  var transforms:Array[Transform3D]=[]
  for j in exact.size():
   var x=exact[j].transform
   multi.set_instance_transform(j,x)
   transforms.append(x)
   exact[j].hide()
  rows.append({"batch":inst,"originals":exact,"transforms":transforms})
  batched+=exact.size()
 var report={"rows":rows,"originals":batched,"batches":rows.size()}
 stage.set_meta(META,report)
 return report
static func update(stage:Node3D):
 if not stage.has_meta(META):return
 # Maintain transform equivalence if a future studio animation moves one
 # of these decorations. Original nodes remain authoritative and untouched.
 var state=stage.get_meta(META)
 for row in state.rows:
  if not is_instance_valid(row.batch):continue
  for j in row.originals.size():
   var n=row.originals[j]
   if not is_instance_valid(n):continue
   if n.transform!=row.transforms[j]:
    row.batch.multimesh.set_instance_transform(j,n.transform)
    row.transforms[j]=n.transform
   if n.visible:n.hide()
