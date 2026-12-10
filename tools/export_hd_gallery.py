"""Export HD gallery from actual runtime atlases, preserving frame layout."""
import io,json,re,sys,zipfile
from pathlib import Path
from PIL import Image
archive, dest, version = sys.argv[1:]
root=Path(dest); root.mkdir(parents=True,exist_ok=True)
z=zipfile.ZipFile(archive)
paths=set(z.namelist())
entries=[]
def obj(file, marker):
    return json.JSONDecoder().raw_decode(z.read("assets/"+file).decode().split(marker,1)[1])[0]
def read(file):
    with Image.open(io.BytesIO(z.read("assets/"+file))) as im:
        return im.convert("RGBA")
def add(group,key,title,file,cols,rows,seqs,note="Sprite del juego",image=None):
    if image is None and "assets/"+file not in paths:
        raise ValueError("Missing gallery source: "+file)
    im=read(file) if image is None else image; w,h=im.size
    if w<cols or h<rows: raise ValueError(file)
    actions={}
    for action,seq in seqs.items():
        if not seq or not all(0<=n<cols*rows for n in seq): raise ValueError(key+":"+action)
        pictures=[]
        for n in seq:
            cell=im.crop((round(n%cols*w/cols),round(n//cols*h/rows),round((n%cols+1)*w/cols),round((n//cols+1)*h/rows)))
            cell.thumbnail((312,312),Image.Resampling.LANCZOS)
            frame=Image.new("RGBA",(320,320));frame.alpha_composite(cell,((320-cell.width)//2,316-cell.height))
            pictures.append(frame)
        stem=group+"-"+key+"-"+action
        name=stem+".webp"; still=stem+"-still.webp"
        pictures[0].save(root/still,quality=87,method=4)
        pictures[0].save(root/name,save_all=True,append_images=pictures[1:],duration=220 if action=="idle" else 125,loop=0,quality=84,method=4)
        actions[action]={"image":name,"still":still,"frames":len(seq)}
    entries.append(dict(group=group,id=key,title=title,note=note,actions=actions))
if "assets/newen18110_skins.js" not in paths:
    (root/"manifest.json").write_text(json.dumps({"version":version,"entries":[]}),encoding="utf-8")
    raise SystemExit(0)
catalog=obj("newen18110_skins.js","const catalog=")
hd=obj("newen18110_skins.js","const hdFiles=")
themes={"celestial":"Celestial ancestral","fire":"Ígnea del Pillán","ice":"Glacial","night":"Estelar","forest":"Esencia del bosque","moon":"Lunar"}
names={"infernal_warrior":"Guerrero infernal","infernal_lord":"Señor infernal","infernal_maiden":"Doncella infernal","crimson_maiden":"Doncella carmesí","purple_dragon":"Dragón púrpura","purple_elite":"Élite púrpura","abyss_knight":"Caballero del abismo","abyss_king":"Rey del abismo","dark_warrior":"Guerrero oscuro","elite_maiden":"Doncella élite","bloodspirit":"Espíritu de sangre","wildqueen":"Reina silvestre","chanatos":"Chanatos","reskina":"Reskina","kuyen":"Kuyen","epunamun":"Epunamun","inti":"Inti"}
modular=json.loads(z.read("assets/modular18161/meta.json")) if "assets/modular18161/meta.json" in paths else None
def modular_skin(key):
    if not modular or key not in modular["skins"]: return None
    female=key.endswith("_f") or key in {"infernal_maiden","crimson_maiden","elite_maiden","wildqueen","reskina","kuyen"}
    prefix="modular18161/"
    body="body_b_"+("f" if female else "h")
    result=read(prefix+"back_"+key+".webp")
    result.alpha_composite(read(prefix+body+".webp"))
    result.alpha_composite(read(prefix+"armor_"+key+".webp"))
    return result
for key,d in catalog.items():
    theme,_,sex=key.rpartition("_")
    title=themes[theme]+(" · Mujer" if sex=="f" else " · Hombre") if theme in themes and sex in ("f","h") else names.get(key,key)
    image=modular_skin(key)
    if image is not None:
        cols=modular["cols"]
        seqs={("ultimate" if p=="ulti" else p):list(range(i*cols,(i+1)*cols)) for i,p in enumerate(modular["poses"])}
        add("skins",key,title,"",cols,modular["rows"],seqs,"Composición modular sobre Cacu · sin arma · apariencia sin estadísticas",image=image)
    else:
        add("skins",key,title,hd.get(key,d["file"]),d["cols"],d["rows"],d["seq"],"Atlas cosmético HD · sin cambios de estadísticas")
duo={"idle":[0,1],"walk":[2,3],"attack":[4,5,6],"skill":[4,7,6]}
for key,title,file in [("cacique","Cacique del Eclipse","newen18108_cacique.webp"),("machi","Machi de Lonquimay","newen18108_machi.webp"),("chanatos","Chanatos","newen1895_chanatos.webp"),("reskina","Reskina","newen1895_reskina.webp")]:
    add("bosses",key,title,"actors18135/"+file,4,2,duo,"Fotogramas originales HD · efectos y rituales se ejecutan en partida")
for key,title,seq in [
    ("kuyen","Kuyen",{"idle":[0,1,2,3],"walk":[4,5,6,7],"attack":[8,9,10,11],"skill":[12,13,14,15]}),
    ("epunamun","Epunamun",{"idle":[0,1,2,3],"walk":[4,5,6,7],"attack":[8,9,10,11],"skill":[12,13,14,15]}),
    ("inti","Inti / Antu",{"idle":[0,1],"walk":[2,3],"skill":[4,5,6,7],"antu_idle":[8,9,10,11],"antu_walk":[10,11],"antu_skill":[12,13,14,15]})]:
    add("bosses",key,title,"actors18135/newen1891_"+("inti_antu" if key=="inti" else key)+"_sheet.webp",4,4,seq)
pets={"anchi":"Anchimayén","cadejo":"Cadejo","caicai":"Cai Cai","caleu":"Caleuche","cerberus":"Cerberus","chupa":"Chupacabras","cipactli":"Cipactli","condor":"Cóndor","guina":"Güiña","llorona":"Llorona","mapin":"Mapinguarí","n314_crow":"Cuervo","n314_rabbit":"Conejo","n320_pet":"Compañero ancestral","pihuy":"Pihuychén","pincoya":"Pincoya","pudu":"Pudú","quetz":"Quetzalcóatl","silbon":"Silbón","tigre_rayo":"Tigre de rayo","zorro":"Zorro"}
for key,title in pets.items():
    add("pets",key,title,"actors18135/pets3171824__"+key+"_24.webp",4,6,{"idle":list(range(4)),"walk":list(range(4,8)),"attack":list(range(8,16)),"skill":list(range(16,20)),"support":list(range(20,24))})
for key,title in [("aldea","Guardia de aldea"),("colonial","Guardia colonial"),("resistencia","Guardia de resistencia")]:
    add("npcs",key,title,"actors18135/newen1887_guard_"+key+".webp",1,1,{"idle":[0]},"Arte HD del guardia")
# Use the original civilian idle/walk atlases first, as the runtime does.
for key,title in [("mercader","Comerciante"),("cosechadora","Cosechadora"),("anciana","Anciana"),("mensajero","Mensajero"),("herrero","Herrero"),("sabio","Sabio"),("viajero","Viajero"),("aprendiz","Aprendiz"),("guia","Guía"),("cronista","Cronista")]:
    original="newen315_npc_"+key+"_16.webp"
    if "assets/"+original in paths:
        add("npcs",key,title,original,4,4,{"idle":list(range(8)),"walk":list(range(8,16))},"Atlas animado original del habitante")
    elif "assets/actors18139/"+key+".webp" in paths:
        add("npcs",key,title,"actors18139/"+key+".webp",4,4,{"idle":list(range(8)),"walk":list(range(8,16))},"Recurso de respaldo HD con movimiento procedural")
# These alternative designs are not represented as active boss animations.
for key,title in [("amauta","Amauta"),("chono","Guía Chono"),("machi","Machi Wenu"),("selk","Anciano Selk'nam"),("anchi","Anchimayén"),("cadejo","Cadejo"),("caicai","Cai Cai Vilu"),("chupa","Chupacabras"),("condor","Cóndor"),("guina","Güiña"),("llama","Llama"),("mapin","Mapinguarí"),("pihuy","Pihuychén"),("quetz","Quetzalcóatl"),("tenten","Tren Tren Vilu"),("zorro","Zorro")]:
    add("art",key,title,"actors18140/"+key+".webp",1,1,{"idle":[0]},"Diseño alternativo del proyecto · no sustituye las animaciones originales")
(root/"manifest.json").write_text(json.dumps({"version":version,"entries":entries},ensure_ascii=False),encoding="utf-8")
print("HD gallery:",len(entries),"entries;",sum(len(e["actions"]) for e in entries),"sequences")
