extends SceneTree

func _initialize():
 call_deferred("run")

func need(ok:bool,reason:String):
 if not ok:
  push_error(reason)
  OS.kill(OS.get_process_id())

func run():
 if not OS.has_feature("windows") or not OS.has_environment("GITHUB_ACTIONS"):
  quit(2)
  return
 for faction in [0,1]:
  var g=load("res://Main.tscn").instantiate()
  root.add_child(g)
  await process_frame
  g.hud.press("age1")
  g.choose_faction(faction)
  var hn="WinQaOrigen" if faction==0 else "WinQaColono"
  g.hud.identity()
  g.hud.entry.text=hn
  g.hud.press("begin")
  need(g.mode=="play" and g.s.nick==hn,"No se pudo iniciar héroe de prueba")
  var home=Vector2i(g.s.world,g.s.point)
  await process_frame
  var weapon:int=g.s.weapon
  g.s.coins=27
  g.save()
  need(not g.progress.problem and FileAccess.file_exists(g.progress.FILE),"No se escribió el archivo de partida")
  g.queue_free()
  await process_frame
  var resume=load("res://Main.tscn").instantiate()
  root.add_child(resume)
  await process_frame
  need(resume.progress.loaded and resume.faction==faction and resume.s.nick==hn,"No se abrió el héroe guardado")
  need(Vector2i(resume.s.world,resume.s.point)==home and resume.s.weapon==weapon and resume.s.coins==27,"Ubicación, arma o monedas cambiaron")
  resume.queue_free()
  await process_frame
 print("WINDOWS_SAVE_PASS: se reabrieron héroes de ambos bandos y sus armas")
 quit()
