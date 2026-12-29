extends RefCounted
# Boot splash already displays VIGS. This lightweight illustrated sequence plays
# once, over the ready main menu or resumes from the web loading overlay.
const REVISION=5
const DURATION=7.2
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
 layers.clear()
 for shot in SHOTS:
  var tex=cinematic_texture(shot)
  if not is_instance_valid(tex):layers.clear();return false
  layers.append(tex)
 final_mark=texture("intro650/title")
 if not is_instance_valid(final_mark):layers.clear();return false
 started_ms=0;last_t=start_offset;active=true
 # Timing begins only after the first visible frame, not while shaders load.
 RenderingServer.frame_post_draw.connect(func():
  if active and started_ms==0:started_ms=Time.get_ticks_msec()
 ,CONNECT_ONE_SHOT)
 if is_instance_valid(h.g.music):
  audio_ref=h.g.music;audio_was_paused=audio_ref.stream_paused;audio_ref.stream_paused=true
 h.queue_redraw();return true
func elapsed()->float:
 return start_offset if started_ms==0 else start_offset+maxf(0.,float(Time.get_ticks_msec()-started_ms)/1000.)
func finish(h,remember:bool=true):
 if not active:return
 active=false;layers.clear();final_mark=null;backdrop=null
 if is_instance_valid(audio_ref):audio_ref.stream_paused=audio_was_paused
 audio_ref=null
 h.queue_redraw()
func tick(h):
 if not active:return
 if not h.g or h.g.mode!="start" or elapsed()>=DURATION:finish(h);return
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
func shot_draw(h,tex:Texture2D,screen:Vector2,origin:Vector2,local_t:float,alpha:float,index:int,tall:bool):
 var ts=tex.get_size()
 var k=clampf(local_t,0.,1.)
 var zoom=1.035+k*.09
 if tall:
  # Keep both flanks of the illustrated battle visible on a phone.
  # Fill the upper/lower dark space with a subdued crop; no cut-off composition.
  var back_dims=ts*maxf(screen.x/ts.x,screen.y/ts.y)
  h.draw_texture_rect(tex,Rect2(origin+(screen-back_dims)*.5,back_dims),false,Color(.22,.25,.32,alpha))
  zoom=1.+k*.018
 var scale= minf(screen.x/ts.x,screen.y/ts.y) if tall else maxf(screen.x/ts.x,screen.y/ts.y)
 var dims=ts*scale*zoom
 var drift=Vector2((k-.5)*screen.x*.025*(-1. if index==1 else 1.),(k-.5)*screen.y*.025)
 if tall:drift*=.4
 h.draw_texture_rect(tex,Rect2(origin+(screen-dims)*.5+drift,dims),false,Color(1.,1.,1.,alpha))
func power650(h,screen:Vector2,origin:Vector2,t:float,vertical:bool):
 if t<4.18 or t>5.67:return
 var reveal=clampf((t-4.18)/.84,0.,1.)
 var fade=1.-smoothstep(5.20,5.53,t)
 var impact=origin+Vector2(screen.x*.5,screen.y*.44)
 var top=screen.y*.29 if vertical else screen.y*.28
 var bottom=screen.y*.61 if vertical else screen.y*.86
 for side in [-1.,1.]:
  var points=PackedVector2Array()
  var from=origin+Vector2(screen.x*(.5+.36*side),bottom)
  var col=Color(.22,.78,1.) if side<0. else Color(1.,.63,.16)
  for i in range(36):
   var k=float(i)/35.*reveal
   var cur=from.lerp(impact,k)
   cur.x+=sin(k*PI)*screen.x*.075*side
   cur.y-=sin(k*PI)*minf(screen.y*.18,top*.40)
   cur.x+=sin(k*24.+t*6.)*3.*sin(k*PI)
   points.append(cur)
  for band in [27.,12.,4.]:
   var aura=.11 if band>15. else .28 if band>5. else .93
   var light=Color(.90,.97,1.,fade*aura) if band<=4. else Color(col,fade*aura)
   h.draw_polyline(points,light,band*(.8 if vertical else 1.),true)
  h.draw_circle(points[points.size()-1],5.,Color(.99,.98,1.,fade))
 if t>=4.94:
  var k=clampf((t-4.94)/.67,0.,1.)
  var a=(1.-k)*.72
  var radius=8.+k*minf(screen.x,screen.y)*.28
  h.draw_circle(impact,12.+k*23.,Color(.90,.97,1.,a))
  for i in range(3):
   h.draw_arc(impact,radius+float(i)*13.,0.,TAU,64,Color(.86,.82,.46,a*.45),2.,true)
  # One broad, soft impact fade into the title (no strobe).
  var flash=smoothstep(5.03,5.24,t)*(1.-smoothstep(5.24,5.61,t))
  h.draw_rect(Rect2(origin,screen),Color(.87,.94,1.,flash*.65))
func draw(h,tall:bool):
 h.spots=[];h.entry.hide()
 var screen=Vector2(h.get_tree().root.content_scale_size)
 if screen.x<=0. or screen.y<=0.:screen=Vector2(648,1152) if tall else Vector2(1152,648)
 var origin=-h.position
 var t=elapsed();last_t=t
 var vertical=screen.y>screen.x
 h.draw_rect(Rect2(origin,screen),Color("060b13"))
 if layers.size()!=3:return
 # Three richly illustrated scenes, with animated camera motion and a brisk
 # crossfade to the next: sea serpent, legendary horde, allied charge.
 var starts=[0.0,1.9,3.7]
 var ends=[2.15,3.95,5.65]
 var index=0 if t<starts[1] else 1 if t<starts[2] else 2
 if index>0 and t<starts[index]+.25:
  var mix_alpha=smoothstep(starts[index],starts[index]+.25,t)
  shot_draw(h,layers[index-1],screen,origin,1.,1.,index-1,vertical)
  shot_draw(h,layers[index],screen,origin,(t-starts[index])/(ends[index]-starts[index]),mix_alpha,index,vertical)
 else:
  shot_draw(h,layers[index],screen,origin,(t-starts[index])/(ends[index]-starts[index]),1.,index,vertical)
 # Movement accents: a brief soft gold/blue light pulse at the join, and tiny
 # drifting embers on the allied charge. No authored particles/world loading.
 for cut in [1.9,3.7]:
  var pulse=pow(maxf(0.,1.-absf(t-cut)/.10),2.)*.21
  if pulse>0.:h.draw_rect(Rect2(origin,screen),Color(.77,.88,1.,pulse))
 if t>=3.7 and t<5.7 and not vertical:
  for i in range(12):
   var x=fposmod(screen.x*(.073*float(i)+.016*t),screen.x)
   var y=fposmod(screen.y*(.13*float(i)-.035*t),screen.y)
   h.draw_circle(origin+Vector2(x,y),1.3+float(i%3)*.55,Color(.98,.66,.24,.28))
 power650(h,screen,origin,t,vertical)
 # Restrained cinematic dark edges, not text panels over the main action.
 for i in range(12):
  var depth=screen.y*.098/12.
  var a=(1.-float(i)/12.)*.047
  h.draw_rect(Rect2(origin+Vector2(0,depth*float(i)),Vector2(screen.x,depth)),Color(0.,0.,0.,a))
  h.draw_rect(Rect2(origin+Vector2(0,screen.y-depth*float(i+1)),Vector2(screen.x,depth)),Color(0.,0.,0.,a))
 # Final NEWEN SURVIVAL title, then small localized Godot credit. Keep studio
 # intro out of this sequence because VIGS was already shown at boot.
 if t>=5.27:
  var fade=smoothstep(5.27,5.78,t)
  h.draw_rect(Rect2(origin,screen),Color(.024,.043,.075,.86*fade))
  var mark_scale=minf(screen.x*.79/final_mark.get_width(),screen.y*.36/final_mark.get_height())
  var mark_dims=final_mark.get_size()*mark_scale*(.95+.05*fade)
  var center=origin+Vector2(screen.x*.5,screen.y*.47)
  h.draw_texture_rect(final_mark,Rect2(center-mark_dims*.5,mark_dims),false,Color(1.,1.,1.,fade))
  if t>=6.25:
   var ca=smoothstep(6.25,6.58,t)
   var language=clampi(h.g.language,0,6)
   var font_to_use:Font=credit_font650(h,language)
   label650(h,font_to_use,CREDIT_LOCALE[language],origin.x,origin.y+screen.y*.78,screen.x,clampi(int(screen.x*.022),16,21),Color(.82,.87,.93,ca*.88))
 # The prompt is optional and low-contrast; input is ignored before .8 s.
 if t>.8 and t<5.27:
  var language=clampi(h.g.language,0,6)
  var font_to_use:Font=credit_font650(h,language)
  label650(h,font_to_use,SKIP[language],origin.x,origin.y+screen.y*.968,screen.x,15,Color(.83,.88,.92,.67),1)
func draw_credit(h,tall:bool):
 if not ensure_credit():return
 var area=Rect2(493,30,137,58) if tall else Rect2(372,522,221,64)
 if not tall:h.box(365,517,235,74,Color("07111ddd"),Color("68548d99"))
 var fit=minf(area.size.x/credit.get_size().x,area.size.y/credit.get_size().y)
 var s=credit.get_size()*fit
 h.draw_texture_rect(credit,Rect2(area.get_center()-s*.5,s),false,Color(1.,1.,1.,.95))
