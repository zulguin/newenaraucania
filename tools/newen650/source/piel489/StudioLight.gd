extends RefCounted
const KEY="skin489_studio"
static func enter(g):
 if not is_instance_valid(g.stage) or not is_instance_valid(g.cam) or not g.stage.visible:return
 var st=g.stage
 var lights=st.find_children("*","OmniLight3D",true,false)
 if lights.size()>=2 and not st.has_meta("skin489_lights"):
  var front:OmniLight3D;var back:OmniLight3D
  for l in lights:
   if l.position.z>0. and not is_instance_valid(front):front=l
   elif l.position.z<0. and not is_instance_valid(back):back=l
  if is_instance_valid(front) and is_instance_valid(back):
   # Existing stage is isolated at y=80; reuse lights, never change sun or world lights.
   front.light_color=Color("fff4ed");front.light_energy=1.78;front.position=Vector3(.98,2.15,2.25);front.omni_range=4.5
   front.shadow_enabled=not g.s.light and not OS.has_feature("web") and not OS.has_feature("mobile")
   back.light_color=Color("b9c9e8");back.light_energy=1.05;back.position=Vector3(-1.36,2.1,-1.28);back.omni_range=4.
   back.shadow_enabled=false
   st.set_meta("skin489_lights",true)
 if st.has_meta(KEY):
  var memo=st.get_meta(KEY)
  if g.cam.environment==memo.studio:return
  st.remove_meta(KEY)
 var original=g.cam.environment
 if original==null:return
 var studio=original.duplicate() as Environment
 studio.background_mode=Environment.BG_COLOR;studio.background_color=Color("111620")
 studio.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR;studio.ambient_light_color=Color("e4e8f0");studio.ambient_light_energy=.65
 studio.fog_enabled=false
 # Compatibility-safe tonemapping without requiring SSAO or Forward+ features.
 studio.tonemap_mode=Environment.TONE_MAPPER_FILMIC
 g.cam.environment=studio;st.set_meta(KEY,{"world":original,"studio":studio})
static func leave(g):
 if not is_instance_valid(g.stage) or not g.stage.has_meta(KEY):return
 var st=g.stage;var memo=st.get_meta(KEY)
 if g.cam.environment==memo.studio:g.cam.environment=memo.world
 st.remove_meta(KEY)
