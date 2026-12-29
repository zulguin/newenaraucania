extends RefCounted
# Original, limited rest-space shape refinement for adult players.
# A continuous local deformation, inspired by documented MakeHuman facial
# modifiers; uses only existing Newen topology, existing UVs and weights.
static var mesh_cache:Dictionary={}
static var shader_cache:Dictionary={}
static func bell(x:float)->float:return exp(-x*x)
static func warp(p:Vector3,female:bool)->Vector3:
 var y=p.y-(0. if female else .045)
 var x=absf(p.x)
 var guard=smoothstep(1.53,1.557,y)*(1.-smoothstep(1.718,1.748,y))*(1.-smoothstep(.081,.108,x))*smoothstep(.022,.060,p.z)
 if guard<.0001:return p
 var jaw=bell((y-1.557)/.034)
 var cheek=bell((y-1.622)/.025)*bell((x-.051)/.029)
 var bridge=bell((y-1.650)/.025)*bell(x/.016)
 var nose=bell((y-1.615)/.020)*bell(x/.022)
 var chin=bell((y-1.548)/.017)*bell(x/.032)
 var mouth=bell((y-1.587)/.017)*bell(x/.029)
 var smile=bell((y-1.590)/.010)*bell((x-.026)/.010)
 var r=p
 # Keep eye socket and brows at original coordinates. Cheekbone, lips,
 # jaw/chin and nose profile are localized; a defined male lower jaw and
 # a softer adult female jaw remain distinct without changing selected face.
 r.x+=p.x*guard*((-.044 if female else .055)*jaw+(.026 if female else .038)*cheek)
 r.z+=guard*((.0027 if female else .0038)*cheek+(.0016 if female else .0027)*bridge+(-.0018 if female else .0008)*nose+(-.0007 if female else .0033)*chin+(.0014 if female else .0008)*mouth)
 r.y+=guard*((.0014 if female else .00065)*smile)
 return r
static func shape(p:Vector3,female:bool,brow:bool)->Vector3:
 if not brow:return warp(p,female)
 # Soften the inner edge of the angular default brow without overriding
 # the selected arch/thickness or inherited brow color. A subtle lift
 # gives the woman a calmer gaze and leaves the man's firmer structure.
 var x=absf(p.x)
 var inner=bell((x-.019)/.018)
 var outer=bell((x-.063)/.021)
 return p+Vector3(0.,(.0044 if female else .0017)*inner-(.0013 if female else .0004)*outer,0.)
static func transform_normal(p:Vector3,female:bool,brow:bool)->Basis:
 var d=.0007
 return Basis((shape(p+Vector3(d,0,0),female,brow)-shape(p-Vector3(d,0,0),female,brow))/(2.*d),(shape(p+Vector3(0,d,0),female,brow)-shape(p-Vector3(0,d,0),female,brow))/(2.*d),(shape(p+Vector3(0,0,d),female,brow)-shape(p-Vector3(0,0,d),female,brow))/(2.*d))
static func copy_mesh(old:ArrayMesh,female:bool,brow:bool=false)->Dictionary:
 if old.get_blend_shape_count()!=0:return {"mesh":old,"changed":0,"max_shift":0.}
 var key=str(old.get_instance_id())+str(female)+str(brow)
 if mesh_cache.has(key):return mesh_cache[key].result
 var out=ArrayMesh.new()
 var count=0;var shift=0.
 for i in old.get_surface_count():
  var a=old.surface_get_arrays(i)
  var v:PackedVector3Array=a[Mesh.ARRAY_VERTEX]
  var n:PackedVector3Array=a[Mesh.ARRAY_NORMAL] if a[Mesh.ARRAY_NORMAL] is PackedVector3Array else PackedVector3Array()
  var t:PackedFloat32Array=a[Mesh.ARRAY_TANGENT] if a[Mesh.ARRAY_TANGENT] is PackedFloat32Array else PackedFloat32Array()
  for j in v.size():
   var p=v[j];var q=shape(p,female,brow)
   var s=p.distance_to(q)
   if s<.0000001:continue
   var J=transform_normal(p,female,brow)
   if J.determinant()<.25:continue
   v[j]=q;count+=1;shift=maxf(shift,s)
   if n.size()==v.size():n[j]=(J.inverse().transposed()*n[j]).normalized()
   if t.size()==v.size()*4:
    var u=(J*Vector3(t[j*4],t[j*4+1],t[j*4+2])).normalized()
    if n.size()==v.size():u=(u-n[j]*n[j].dot(u)).normalized()
    t[j*4]=u.x;t[j*4+1]=u.y;t[j*4+2]=u.z
  a[Mesh.ARRAY_VERTEX]=v
  if n.size()==v.size():a[Mesh.ARRAY_NORMAL]=n
  if t.size()==v.size()*4:a[Mesh.ARRAY_TANGENT]=t
  var flags=old.surface_get_format(i)&Mesh.ARRAY_FLAG_USE_8_BONE_WEIGHTS
  for k in range(4):
   var ix=Mesh.ARRAY_CUSTOM0+k
   if a[ix]!=null and a[ix].size()>0:flags|=old.surface_get_format(i)&(7<<(Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT+k*3))
   else:a[ix]=null
  out.add_surface_from_arrays(old.surface_get_primitive_type(i),a,[],{},flags)
  out.surface_set_name(i,old.surface_get_name(i))
  out.surface_set_material(i,old.surface_get_material(i))
 var r={"mesh":out if count>0 else old,"changed":count,"max_shift":shift}
 if mesh_cache.size()>=6:mesh_cache.clear()
 mesh_cache[key]={"source":old,"result":r}
 return r
static func shader_finish(old:ShaderMaterial,female:bool,build:int)->ShaderMaterial:
 if not old.shader:return null
 var source=old.shader.code
 if not "model_p" in source or not "\n}\nvoid light()" in source:return null
 var hashkey=str(hash(source))+str(female)
 if not shader_cache.has(hashkey):
  # Single extra material pass: sculptural gradients around cheek/temple
  # and lip rather than a painted mask. No new sampler, texture or geometry.
  var addition="""
 float a650x=abs(model_p.x);
 float a650y=model_p.y-FACE650_OFFSET;
 float a650z=model_p.z;
 float a650front=smoothstep(.030,.082,a650z)*smoothstep(1.54,1.60,a650y);
 float a650cheek=exp(-pow((a650x-.049)/.029,2.)-pow((a650y-1.622)/.023,2.))*a650front;
 float a650temple=exp(-pow((a650x-.072)/.018,2.)-pow((a650y-1.661)/.029,2.))*a650front;
 float a650jaw=exp(-pow((a650x-.062)/.026,2.)-pow((a650y-1.563)/.026,2.))*a650front;
 float a650socket=exp(-pow((a650x-.041)/.020,2.)-pow((a650y-1.649)/.012,2.))*a650front;
 float a650lip=exp(-pow(a650x/.027,4.)-pow((a650y-1.590)/.009,2.))*a650front;
 float a650bridge=exp(-pow(a650x/.013,2.)-pow((a650y-1.640)/.026,2.))*a650front;
 // Retain value/complexion differences; take a little chroma out of
 // oversaturated orange in the exposed face without desaturating clothing.
 float a650lum=dot(ALBEDO,vec3(.2126,.7152,.0722));
 ALBEDO=mix(ALBEDO,vec3(a650lum),a650front*.15);
 ALBEDO*=1.+.060*a650cheek+.035*a650bridge-.050*a650temple-JAW650*a650jaw-.048*a650socket;
 ALBEDO=mix(ALBEDO,ALBEDO*vec3(1.035,.89,.92),a650cheek*CHEEK650);
 ALBEDO=mix(ALBEDO,ALBEDO*vec3(1.06,.78,.82),a650lip*LIP650);
 AO=clamp(AO-.045*a650temple-.035*a650socket-.035*a650jaw,.72,1.);
 ROUGHNESS=mix(ROUGHNESS,.82,a650front*.93);
 ROUGHNESS=mix(ROUGHNESS,.56,a650lip*.65);
 SPECULAR=mix(SPECULAR,.12,a650front*.92);
 EMISSION*=mix(1.,.30,a650front);
 // Broad muscle definition, stays on exposed skin and uses original rest
 // coordinates. No noisy normal map, sharp fake lines or extra lights.
 float a650body=a650_muscle;
 float a650shoulder=exp(-pow((a650x-SHOULDER650)/.075,2.)-pow((model_p.y-ARM650)/.065,2.));
 float a650bicep=exp(-pow((a650x-BICEP650)/.082,2.)-pow((model_p.z+.022)/.050,2.)-pow((model_p.y-ARM650)/.092,2.));
 float a650tricep=exp(-pow((a650x-BICEP650)/.085,2.)-pow((model_p.z+.087)/.044,2.)-pow((model_p.y-ARM650)/.085,2.));
 float a650fore=exp(-pow((a650x-FORE650)/.067,2.)-pow((model_p.z+.032)/.048,2.));
 float a650pect=exp(-pow((a650x-.102)/.069,2.)-pow((model_p.y-1.356)/.071,2.))*smoothstep(.02,.11,model_p.z);
 ALBEDO*=1.+a650body*(.045*a650shoulder+.035*a650bicep-.034*a650tricep+.027*a650fore+.030*a650pect);
 AO=clamp(AO-.028*a650tricep*a650body,.72,1.);
 """
  var values={"FACE650_OFFSET":"0.0" if female else ".045","JAW650":".025" if female else ".075","CHEEK650":".35" if female else ".22","LIP650":".33" if female else ".15","SHOULDER650":".245" if female else ".285","ARM650":"1.416" if female else "1.454","BICEP650":".33" if female else ".385","FORE650":".51" if female else ".59"}
  for k in values:addition=addition.replace(k,values[k])
  var code=source.replace("\n}\nvoid light()",addition+"\n}\nvoid light()")
  code=code.replace("void fragment(){","uniform float a650_muscle=.40;\nvoid fragment(){") if "void fragment(){" in code else code.replace("void fragment() {","uniform float a650_muscle=.40;\nvoid fragment() {")
  # Preserve existing diffuse, tone, texture, paint, skin color and all
  # uniforms. Reduce overly bright satin highlight on forehead/exposed skin.
  code=code.replace("mix(.080,.033","mix(.080,.006")
  code=code.replace("pow(max(dot(NORMAL,H),0.),34.)*.085*max(nl,0.)","pow(max(dot(NORMAL,H),0.),mix(34.,17.,smoothstep(1.54,1.64,model_p.y)))*mix(.085,.008,smoothstep(1.54,1.64,model_p.y))*max(nl,0.)")
  code=code.replace("warm*.37","warm*.37*(1.-.65*smoothstep(1.54,1.65,model_p.y))")
  var sh=Shader.new();sh.code=code;shader_cache[hashkey]=sh
 var out=ShaderMaterial.new();out.shader=shader_cache[hashkey]
 var rx=RegEx.new();rx.compile("uniform\\s+\\w+\\s+(\\w+)")
 for m in rx.search_all(source):
  var name=m.get_string(1);var value=old.get_shader_parameter(name)
  if value!=null:out.set_shader_parameter(name,value)
 out.set_shader_parameter("a650_muscle",muscle_strength(female,build))
 return out
static func muscle_strength(female:bool,build:int)->float:
 return ([.36,.64,.91,.46,.24][clampi(build,0,4)] if not female else [.20,.45,.68,.28,.13][clampi(build,0,4)])
static func update_material(a:Node3D,id:int,build:int)->void:
 if not is_instance_valid(a) or not a.has_meta("face650"):return
 var found=false
 for n in a.body.find_children("*","MeshInstance3D",true,false):
  if str(n.name).to_lower() not in ["superhero_female","superhero_male"] or not n.mesh:continue
  for i in n.mesh.get_surface_count():
   var m=n.get_active_material(i)
   if m is ShaderMaterial and m.shader and "a650_muscle" in m.shader.code:
    m.set_shader_parameter("a650_muscle",muscle_strength(id%2==1,build));found=true
 var info:Dictionary=a.get_meta("face650");info.build=build;a.set_meta("face650",info)
 if not found:
  # BodyFit's legacy reset can restore original material. Reapply once,
  # harmonizing its freshly reshaped body before rendering rather than
  # rebuilding the rig/actor.
  var choices:Dictionary=info.get("choices",{})
  a.remove_meta("face650")
  apply(a,id,{"creator_v1":choices},build,false)
static func apply(actor:Node3D,id:int,profile:Dictionary,build:int,do_brow:bool=true)->Dictionary:
 if id<0 or id>=22 or not is_instance_valid(actor) or actor.has_meta("face650") or not is_instance_valid(actor.rig) or actor.rig.get_bone_count()!=65:return {}
 var female=id%2==1
 var changed=0;var shift=0.;var surfaces=0
 for node in actor.body.find_children("*","MeshInstance3D",true,false):
  var brow=str(node.name).to_lower()=="eyebrows"
  if (not brow and str(node.name).to_lower() not in ["superhero_female","superhero_male"]) or (brow and not do_brow) or not node.mesh is ArrayMesh or not node.skin:continue
  var old:ArrayMesh=node.mesh
  var materials:Array=[]
  for i in old.get_surface_count():materials.append(node.get_active_material(i))
  var result=copy_mesh(old,female,brow)
  if int(result.changed)>0:
   node.mesh=result.mesh;changed+=int(result.changed);shift=maxf(shift,float(result.max_shift))
  for i in materials.size():
   var m=materials[i]
   if not brow and m is ShaderMaterial:
    var material=shader_finish(m,female,build)
    if material!=null:m=material;surfaces+=1
   node.set_surface_override_material(i,m)
 var result={"changed":changed,"max_shift":shift,"surfaces":surfaces,"id":id,"build":build,"rig":actor.rig.get_bone_count(),"choices":profile.get("creator_v1",{}).duplicate(true)}
 actor.set_meta("face650",result)
 return result
