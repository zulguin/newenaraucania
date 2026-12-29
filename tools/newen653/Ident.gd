extends RefCounted
# Boot splash already displays VIGS. This lightweight illustrated sequence plays
# once, over the ready main menu or resumes from the web loading overlay.
const REVISION=6
const DURATION=8.2
const BASE="res://vigs638/"
const CREDIT_NAME="Victoria Interactive Game Studios"
const CREDIT_LOCALE=["Creado con Godot","Made with Godot","Créé avec Godot","使用 Godot 制作","Godot で制作","Erstellt mit Godot","Criado com Godot"]
const SKIP=["Toca o pulsa para continuar","Tap or press to continue","Touchez ou appuyez pour continuer","轻触或按键继续","タップまたはキーで続行","Tippen oder Taste drücken","Toque ou pressione para continuar"]
const SHOTS=["oleaje","leyendas","alianza"]
var active=false
var started_ms=0
var start_offset=0.0
var layers:Array=[]
var credit:Texture2D
var audio_was_paused=false
var audio_ref:AudioStreamPlayer
var last_t=0.
var final_mark:Texture2D
var backdrop:Texture2D
var fonts650:Dictionary={}
var player:VideoStreamPlayer
var video_texture:Texture2D
var video_failed=false
var first_frame:Texture2D
func texture(name:String)->Texture2D:
 var path=BASE+name+".png"
 if FileAccess.file_exists(path):
  var img=Image.new()
  if img.load_png_from_buffer(FileAccess.get_file_as_bytes(path))==OK and not img.is_empty():return ImageTexture.create_from_image(img)
 if ResourceLoader.exists(path):
  var tex=load(path)
  if tex is Texture2D:return tex
 return null
func cinematic_texture(name:String)->Texture2D:
 var path=BASE+"intro650/"+name+".jpg"
 if FileAccess.file_exists(path):
  var img=Image.new()
  if img.load_jpg_from_buffer(FileAccess.get_file_as_bytes(path))==OK and not img.is_empty():return ImageTexture.create_from_image(img)
 if ResourceLoader.exists(path):
  var tex=load(path)
  if tex is Texture2D:return tex
 return null
func ensure_credit()->bool:
 if not is_instance_valid(credit):credit=texture("credit")
 return is_instance_valid(credit)
func begin(h,force:bool=false)->bool:
 if not h.g or h.g.mode!="start" or active:return false
 ensure_credit()
 if not force and (h.g.qa or DisplayServer.get_name()=="headless"):return false
 start_offset=0.0
 if not force and OS.has_feature("web"):
  var bridge=JavaScriptBridge.get_interface("NewenIntro650")
  if bridge!=null:
   var played=bridge.takeOver()
   if played!=null:start_offset=clampf(float(played),0.,DURATION)
 if start_offset>=DURATION:return false
 var path=BASE+"intro653/intro.ogv"
 if not FileAccess.file_exists(path):return false
 var stream=VideoStreamTheora.new()
 stream.file=path
 player=VideoStreamPlayer.new()
 player.name="NewenAnime653"
 player.stream=stream
 player.mouse_filter=Control.MOUSE_FILTER_IGNORE
 player.position=Vector2(-3000,-3000)
 player.size=Vector2(1,1)
 player.expand=true
 player.volume_db=-80.
 h.add_child(player)
 var first=Image.new()
 if first.load_jpg_from_buffer(FileAccess.get_file_as_bytes(BASE+"intro653/first.jpg"))==OK:
  first_frame=ImageTexture.create_from_image(first)
 started_ms=0;last_t=start_offset;active=true;video_failed=false
 RenderingServer.frame_post_draw.connect(func():
  if active and is_instance_valid(player) and started_ms==0:
   started_ms=Time.get_ticks_msec()
   player.play()
   if start_offset>0.:
    player.stream_position=start_offset
 ,CONNECT_ONE_SHOT)
 if is_instance_valid(h.g.music):
  audio_ref=h.g.music;audio_was_paused=audio_ref.stream_paused;audio_ref.stream_paused=true
 h.queue_redraw();return true
func elapsed()->float:
 if started_ms==0:return start_offset
 if is_instance_valid(player) and player.is_playing():return clampf(player.stream_position,0.,DURATION)
 return start_offset+maxf(0.,float(Time.get_ticks_msec()-started_ms)/1000.)
func finish(h,remember:bool=true):
 if not active:return
 active=false;layers.clear();final_mark=null;backdrop=null;first_frame=null;video_texture=null
 if is_instance_valid(player):
  player.stop();player.queue_free()
 player=null
 if is_instance_valid(audio_ref):audio_ref.stream_paused=audio_was_paused
 audio_ref=null
 h.queue_redraw()
func tick(h):
 if not active:return
 if not h.g or h.g.mode!="start" or elapsed()>=DURATION-.035 or (started_ms!=0 and Time.get_ticks_msec()-started_ms>int((DURATION+3.)*1000.)):finish(h);return
 if is_instance_valid(player) and started_ms!=0:
  if player.is_playing():
   var tex=player.get_video_texture()
   if tex!=null and tex.get_width()>0:video_texture=tex
  # Never trap a player on a failed decoder or missing stream.
  elif elapsed()>start_offset+.65:
   finish(h);return
 h.queue_redraw()
func skip_event(ev:InputEvent)->bool:
 if elapsed()<.8:return false
 return (ev is InputEventKey and ev.pressed and not ev.echo) or (ev is InputEventScreenTouch and ev.pressed) or (ev is InputEventMouseButton and ev.pressed) or (ev is InputEventJoypadButton and ev.pressed)
func credit_font650(h,language:int)->Font:
 if language!=3 and language!=4:return h.font
 if fonts650.has(language):return fonts650[language]
 var path=BASE+"intro650/"+("sc" if language==3 else "jp")+".otf"
 if FileAccess.file_exists(path):
  var f=FontFile.new()
  f.data=FileAccess.get_file_as_bytes(path)
  if f.has_char(0x5236):fonts650[language]=f;return f
 return h.opening_font_sc if language==3 else h.opening_font_jp
func label650(h,fr:Font,text:String,x:float,baseline:float,width:float,size:int,color:Color,outline:int=2):
 h.draw_string_outline(fr,Vector2(x,baseline),text,HORIZONTAL_ALIGNMENT_CENTER,width,size,outline,Color("060b13"))
 h.draw_string(fr,Vector2(x,baseline),text,HORIZONTAL_ALIGNMENT_CENTER,width,size,color)
func draw(h,tall:bool):
 h.spots=[];h.entry.hide()
 var screen=Vector2(h.get_tree().root.content_scale_size)
 if screen.x<=0. or screen.y<=0.:screen=Vector2(648,1152) if tall else Vector2(1152,648)
 var origin=-h.position
 var t=elapsed();last_t=t
 h.draw_rect(Rect2(origin,screen),Color("060b13"))
 var tex:Texture2D=video_texture if video_texture!=null else first_frame
 if tex!=null:
  var ts=tex.get_size()
  if ts.x>0. and ts.y>0.:
   var fit=minf(screen.x/ts.x,screen.y/ts.y)
   var dims=ts*fit
   if screen.y>screen.x:
    var back=ts*maxf(screen.x/ts.x,screen.y/ts.y)
    h.draw_texture_rect(tex,Rect2(origin+(screen-back)*.5,back),false,Color(.19,.21,.28))
   h.draw_texture_rect(tex,Rect2(origin+(screen-dims)*.5,dims),false)
 if t>=7.12:
  var lang=clampi(h.g.language,0,6)
  var f=credit_font650(h,lang)
  label650(h,f,CREDIT_LOCALE[lang],origin.x,origin.y+screen.y*.78,screen.x,clampi(int(screen.x*.022),16,21),Color(.82,.87,.93,smoothstep(7.12,7.45,t)))
 if t>.8 and t<6.05:
  var lang=clampi(h.g.language,0,6)
  label650(h,credit_font650(h,lang),SKIP[lang],origin.x,origin.y+screen.y*.968,screen.x,15,Color(.83,.88,.92,.67),1)
func draw_credit(h,tall:bool):
 if not ensure_credit():return
 var area=Rect2(493,30,137,58) if tall else Rect2(372,522,221,64)
 if not tall:h.box(365,517,235,74,Color("07111ddd"),Color("68548d99"))
 var fit=minf(area.size.x/credit.get_size().x,area.size.y/credit.get_size().y)
 var s=credit.get_size()*fit
 h.draw_texture_rect(credit,Rect2(area.get_center()-s*.5,s),false,Color(1.,1.,1.,.95))
