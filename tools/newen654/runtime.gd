extends SceneTree
var b=OS.get_environment("PWD")+"/intro654/"
func _initialize():call_deferred("go")
func snap(tag:String):
 await process_frame;await RenderingServer.frame_post_draw
 var image=root.get_texture().get_image()
 if image.get_width()>image.get_height():image.resize(960,540)
 else:image.resize(540,960)
 image.save_jpg(b+"frames/"+tag+".jpg",.88)
func go():
 assert(ProjectSettings.load_resource_pack(b+"../integrate650/patch.pck",true))
 assert(ProjectSettings.load_resource_pack(b+"../intro650/overlay.pck",true))
 assert(ProjectSettings.load_resource_pack(b+"patch.pck",true))
 var g=load("res://Main.tscn").instantiate()
 root.add_child(g);await process_frame
 var ident=g.hud.vigs_ident
 assert(ident.active and ident.DURATION==8.2 and is_instance_valid(ident.player))
 print("INTRO654_START")
 var marks=[.3,1.15,2.0,3.1,4.25,4.8,5.5,5.75,7.45]
 var ix=0
 var pos=[]
 while ident.active and ix<marks.size():
  await process_frame
  if not ident.active:break
  if ident.elapsed()>=marks[ix]:
   await snap("shot_%02d"%ix)
   if not ident.active:break
   pos.append([ident.elapsed(),ident.player.stream_position,ident.video_texture!=null])
   ix+=1
 while ident.active:await process_frame
 assert(ix==marks.size(),"only "+str(ix)+" positions "+str(pos))
 assert(pos[1][1]>0.4 and pos[4][1]>3.0 and pos[7][2],"video did not decode "+str(pos))
 assert(not ident.active and g.mode=="start" and not g.music.stream_paused and not is_instance_valid(ident.player))
 g.age=1;g.hud.language_panel=false;g.hud.rank_view=false;g.hud.queue_redraw()
 await snap("menu")
 print("INTRO654_REAL_GAME_PASS ",pos)
 # Restart forced only for regression, skip and verify cleanup
 assert(ident.begin(g.hud,true));while ident.active and ident.elapsed()<.85:await process_frame
 var ev=InputEventKey.new();ev.pressed=true;ev.keycode=KEY_SPACE
 assert(ident.skip_event(ev))
 ident.finish(g.hud)
 assert(not ident.active and not g.music.stream_paused and g.mode=="start")
 print("INTRO654_SKIP_PASS")
 quit()
