"""Isolated follow-up: apply only to the pinned .066 Android migration layering."""
import hashlib
import sys
from pathlib import Path

game, wrapper=map(Path,sys.argv[1:3])
expected={
 game/"ClassicUpgrade.gd":"26f66714ed4ad5e92d6523c7f8146599e288c4bf781ea2fedd36d88ed7cef02d",
 game/"Hud.gd":"fd15da8c5c518230e3f9650767c549e9a6c9cdeb6225f853759a8b0a78ab9851",
 game/"Idioma.gd":"7f35d678494082414856e69718762d5082b6d43154aff70bfb145f964511b626",
 wrapper:"e8731ef1a98ace7fabea79252aa8adfc521caefcc7653d8c902e1dbd0576a347",
}
assert 'config/version="0.6.6"' in (game/"project.godot").read_text()
src={k:k.read_text() for k in expected}
for k,h in expected.items():
 assert hashlib.sha256(k.read_bytes()).hexdigest()==h,k.name
def change(k, before, after):
 assert src[k].count(before)==1,(k.name,before)
 src[k]=src[k].replace(before,after,1)

k=wrapper
change(k," const list=()=>{",''' // Read one already-allowed legacy key only to distinguish storage access
 // failure from an accessible store containing no recognized profiles.
 const storage_state=()=>{
  if(!is_android_upgrade_shell())return 'outside';
  const s=storage();if(!s)return 'unavailable';
  try{s.getItem('newen25d-entry-v1');return 'ready'}catch{return 'unavailable'}
 };
 const list=()=>{''')
change(k,"list,read,active_id,is_android_upgrade_shell,","list,read,active_id,is_android_upgrade_shell,storage_state,")

k=game/"ClassicUpgrade.gd"
change(k,'var notice:=""','var notice:=""\nvar scan_status:="outside"')
change(k," profiles.clear()\n if not OS.has_feature", " profiles.clear()\n scan_status=\"outside\"\n if not OS.has_feature")
change(k," var listing:Variant=shell.list_json()",''' scan_status="unavailable"
 if shell.storage_state!=null and shell.storage_state()!="ready":return
 var listing:Variant=shell.list_json()''')
change(k," var ids:={}"," var ids:={}\n var finished:=0\n scan_status=\"empty\"")
change(k,"   existing.read_save(g.state,g.maps)\n   if existing.loaded:continue",'''   var prior:Dictionary=existing.read_save(g.state,g.maps)
   var saved:Variant=prior.classic.get("upgrade_source","")
   # A stale per-profile marker cannot hide an unrelated 3D save or a
   # missing archive. Keep the profile visible, but never overwrite 3D.
   if existing.loaded and saved is String and saved.length()==64 and saved==done.get("source","") and not Receipt.get_raw("classic378.archive."+saved).is_empty():
    finished+=1
    continue''')
change(k,"func auto_import(g)->void:",''' if not profiles.is_empty():scan_status="pending"
 elif finished>0:scan_status="completed"

func can_open_recovery()->bool:
 return shell!=null and shell.is_android_upgrade_shell()==true

func retry_message()->String:
 match scan_status:
  "unavailable":return "No pudimos leer el guardado clásico. Revisa otra vez sin desinstalar."
  "completed":return "Las partidas reconocidas ya están recuperadas."
  _:return "No encontramos partidas clásicas pendientes. No se borró nada."

func auto_import(g)->void:''')
change(k," if not shell or profiles.is_empty():return\n var active",''' if not shell:return
 if profiles.is_empty():
  if scan_status=="unavailable":notice=retry_message()
  return
 var active''')

k=game/"Hud.gd"
change(k,' elif not g.classic_upgrade.profiles.is_empty():button(499,22,149,"Partidas clásicas","classic_upgrade",false,41)',' elif g.classic_upgrade.can_open_recovery():button(499,22,149,"Partidas clásicas","classic_upgrade",false,41)')
change(k,''' g.classic_upgrade.probe(g)
 if g.classic_upgrade.profiles.is_empty():return
 var choices:Array=g.classic_upgrade.profiles.duplicate()
 classic_confirm=ConfirmationDialog.new()
 add_child(classic_confirm)
 classic_confirm.title="Elegir la partida clásica que vas a recuperar"
 classic_confirm.ok_button_text="Confirmar y recuperar"
 classic_confirm.cancel_button_text="Cancelar"''',''' g.classic_upgrade.probe(g)
 if not g.classic_upgrade.can_open_recovery():return
 classic_confirm=ConfirmationDialog.new()
 add_child(classic_confirm)
 classic_confirm.cancel_button_text=translator.render("Cerrar",g.language)
 if g.classic_upgrade.profiles.is_empty():
  classic_confirm.title=translator.render("Partidas clásicas",g.language)
  classic_confirm.dialog_text=translator.render(g.classic_upgrade.retry_message(),g.language)
  classic_confirm.ok_button_text=translator.render("Revisar otra vez",g.language)
  var previous:=classic_confirm
  previous.confirmed.connect(func():
   classic_confirm=null
   previous.queue_free()
   show_upgrade_profiles.call_deferred())
  previous.canceled.connect(func():previous.queue_free())
  previous.close_requested.connect(func():previous.queue_free())
  previous.popup_centered(Vector2i(650,180))
  return
 var choices:Array=g.classic_upgrade.profiles.duplicate()
 classic_confirm.title=translator.render("Elegir partida clásica",g.language)
 classic_confirm.ok_button_text=translator.render("Confirmar y recuperar",g.language)''')
change(k,' note.text="No se reemplaza una partida 3D existente ni se toca el original."',' note.text=translator.render("No se reemplaza una partida 3D existente ni se toca el original.",g.language)')

k=game/"Idioma.gd"
add="""Partidas clásicas|Classic saves|Sauvegardes classiques|经典存档|旧版セーブ|Klassische Spielstände|Partidas clássicas
Cerrar|Close|Fermer|关闭|閉じる|Schließen|Fechar
Revisar otra vez|Check again|Vérifier à nouveau|再次检查|再確認|Erneut prüfen|Verificar novamente
Elegir partida clásica|Choose a classic save|Choisir une sauvegarde classique|选择经典存档|旧版セーブを選択|Klassischen Spielstand wählen|Escolher partida clássica
Confirmar y recuperar|Confirm and recover|Confirmer et récupérer|确认并恢复|確認して復元|Bestätigen und wiederherstellen|Confirmar e recuperar
No pudimos leer el guardado clásico. Revisa otra vez sin desinstalar.|Couldn't read the classic save. Check again without uninstalling.|Sauvegarde classique illisible. Réessayez sans désinstaller.|无法读取经典存档。请勿卸载并再次检查。|旧版セーブを読み取れません。アンインストールせず再確認してください。|Klassischer Spielstand nicht lesbar. Ohne Deinstallation erneut prüfen.|Não foi possível ler a partida clássica. Verifique novamente sem desinstalar.
Las partidas reconocidas ya están recuperadas.|Recognized saves have already been recovered.|Les sauvegardes reconnues sont déjà récupérées.|已恢复识别到的存档。|認識できたセーブは復元済みです。|Erkannte Spielstände wurden bereits wiederhergestellt.|As partidas reconhecidas já foram recuperadas.
No encontramos partidas clásicas pendientes. No se borró nada.|No classic saves pending recovery. Nothing was deleted.|Aucune sauvegarde classique à récupérer. Rien n’a été supprimé.|没有待恢复的经典存档。未删除任何内容。|復元待ちの旧版セーブはありません。データは削除されていません。|Keine klassischen Spielstände zur Wiederherstellung. Nichts wurde gelöscht.|Nenhuma partida clássica pendente. Nada foi excluído.
No se reemplaza una partida 3D existente ni se toca el original.|Existing 3D saves and the original won't be changed.|Les sauvegardes 3D existantes et l’original restent intacts.|不会覆盖现有 3D 存档或修改原存档。|既存の3Dセーブと元のデータは変更されません。|Bestehende 3D-Spielstände und das Original bleiben unverändert.|Partidas 3D existentes e o original não serão alterados.
"""
change(k,'const LINES="""Idioma|','const LINES="""'+add+'Idioma|')
for k,v in src.items():k.write_text(v)
print("RETRY_ONLY_066 patched:",",".join(x.name for x in src))
