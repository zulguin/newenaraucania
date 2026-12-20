extends RefCounted
## Local-only automatic migration from the official classic Android app.
const Importer=preload("res://ImportarClasica.gd")
const P=preload("res://Progress.gd")
const Receipt=preload("res://WebSaveMirror.gd")
var profiles:Array[Dictionary]=[]
var notice:=""
var shell:Variant=null
var id_rule:=RegEx.new()

func probe(g)->void:
 profiles.clear()
 if not OS.has_feature("web"):return
 # This interface is shipped only as part of the native bundle; the wrapper
 # checks exact local WebView origin and Capacitor platform independently.
 shell=JavaScriptBridge.get_interface("NewenClassicUpgrade")
 if not shell or shell.is_android_upgrade_shell()!=true:
  shell=null
  return
 var listing:Variant=shell.list_json()
 if not listing is String or listing.length()>100000:return
 var rows=JSON.parse_string(listing)
 if not rows is Array:return
 id_rule.compile("^(?:2\\.5d|legado|h_[a-zA-Z0-9_]{1,87})$")
 var ids:={}
 for raw in rows.slice(0,251):
  if not raw is Dictionary:continue
  var identifier=raw.get("id")
  var code=raw.get("hero")
  if not identifier is String or not id_rule.search(identifier) or not code is String:continue
  var slot:int=g.classes.find_custom(func(c):return c.id==code)
  if slot<0 or ids.has(identifier):continue
  ids[identifier]=true
  var suffix:String="classic378.done."+identifier
  var done:=Receipt.envelope(Receipt.get_raw(suffix))
  # Completion is a hint, not permission to overwrite. If the player removed
  # a modern slot, recover from the original again instead of falsely hiding it.
  if done.get("code","")==code:
   var existing=P.new(P.faction_for_hero(slot),slot)
   existing.read_save(g.state,g.maps)
   if existing.loaded:continue
  var label:=Importer.clean(raw.get("nickname",""),45)
  if label.is_empty():label=g.classes[slot].name
  profiles.append({"id":identifier,"code":code,"slot":slot,"label":label,"level":raw.get("level",0),"shared":raw.get("shared",true)!=false})

func auto_import(g)->void:
 probe(g)
 if not shell or profiles.is_empty():return
 var active:Variant=shell.active_id()
 var chosen:Dictionary={}
 if active is String and not active.is_empty():
  for profile in profiles:
   if profile.id==active and not profile.shared:
    chosen=profile
    break
 # A single independently bound profile is unambiguous even if an older
 # classic runtime did not record an explicit active selector key.
 if chosen.is_empty() and profiles.size()==1 and not profiles[0].shared and (not active is String or active.is_empty()):
  chosen=profiles[0]
 if chosen.is_empty():
  notice="Hay partidas clásicas por revisar. Ninguna se reemplazó."
  return
 var result:=import_one(g,chosen)
 notice=result.message
 probe(g)

func import_one(g,profile:Dictionary)->Dictionary:
 if not shell or shell.is_android_upgrade_shell()!=true:return {"message":"Solo se importa automáticamente en la APK local."}
 var raw:Variant=shell.read_json(profile.id,profile.code)
 if not raw is String or raw.is_empty() or raw.to_utf8_buffer().size()>Importer.MAX_BYTES:
  return {"message":"No se pudo verificar la partida clásica. El original no se cambió."}
 var doc:=Receipt.envelope(raw)
 var entries=Importer.records(doc)
 if not entries is Array or entries.size()!=1 or not entries[0] is Dictionary or entries[0].get("hero")!=profile.code:
  return {"message":"El respaldo no coincide con la clase elegida. El original no se cambió."}
 var digest:String=raw.sha256_text()
 var slot:int=profile.slot
 var side:int=P.faction_for_hero(slot)
 var existing=P.new(side,slot)
 var prior:Dictionary=existing.read_save(g.state,g.maps)
 if existing.loaded:
  if prior.classic.get("upgrade_source","")!=digest:
   return {"message":"Ya hay una partida 3D de esa clase. No se reemplazó.", "conflict":true}
  if not archive(raw,digest):
   return {"message":"No se pudo verificar el respaldo clásico. El original sigue intacto."}
  if not finish(profile,digest):
   return {"message":"La partida está disponible, pero no se pudo confirmar el respaldo local.","selected":slot}
  return {"message":"Se conservó la partida clásica ya incorporada.","selected":slot}
 if existing.unreadable:
  return {"message":"Ya hay datos 3D de esa clase. No se reemplazaron.", "conflict":true}
 var preview:=Importer.plan(g,raw,true)
 if preview.has("error") or preview.get("ready",[]).size()!=1:
  return {"message":"No se pudo validar el progreso clásico. El original no se cambió."}
 # A synchronous archive of the exact exporter payload must exist before
 # touching the new slot. Existing classic WebView keys are never written.
 if not archive(raw,digest):
  return {"message":"El teléfono bloqueó el respaldo. No se cambió la partida clásica."}
 var imported:=Importer.apply(g,raw,digest,legacy_evidence(profile))
 if imported.get("imported",[]).is_empty():
  return {"message":"No se pudo verificar la partida 3D. La copia clásica sigue intacta."}
 # Check the durable per-hero receipt, not merely Godot's virtual filesystem.
 var stored:=Receipt.envelope(Receipt.get_raw(Receipt.slot(side,slot)))
 var state=existing.decode(JSON.stringify(stored),g.state,g.maps)
 if state==null or state.hero!=slot or state.classic.get("upgrade_source","")!=digest:
  return {"message":"La partida está copiada; falta confirmar el guardado del teléfono.","selected":slot}
 if not finish(profile,digest):
  return {"message":"Se copió la partida; falta confirmar el respaldo local.","selected":slot}
 return {"message":"Partida clásica recuperada. El original quedó intacto.","selected":slot}

func legacy_evidence(profile:Dictionary)->Dictionary:
 # Optional extension, using the exact same character attestation. This is a
 # read-only archive, never mapped into 3D quests, seals or cleared encounters.
 if shell.legacy_progress_json==null:return {}
 var evidence_raw:Variant=shell.legacy_progress_json(profile.id,profile.code)
 if not evidence_raw is String or evidence_raw.length()>4000:return {}
 var evidence:=Receipt.envelope(evidence_raw)
 var retained:={}
 if Importer.integer(evidence.get("story",-1),0,100000000):retained.story=int(evidence.story)
 var chapter:=Importer.clean(evidence.get("chapter",""),100)
 if not chapter.is_empty():retained.chapter=chapter
 return retained

func archive(raw:String,digest:String)->bool:
 var key:="classic378.archive."+digest
 return Receipt.get_raw(key)==raw or Receipt.store(key,raw)

func finish(profile:Dictionary,digest:String)->bool:
 var marker:="classic378.done."+str(profile.id)
 return Receipt.store(marker,JSON.stringify({"v":1,"source":digest,"code":profile.code}))
