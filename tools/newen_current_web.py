"""Build the actual 18.291 patch chain and export its real assets for Pages."""
import hashlib, json, re, subprocess, sys, tempfile, zipfile, shutil, io, os
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
from resolve_web_release import entries, MAX
BASE = ("18.264", "Newen_Survival_V317_18_264_Web.zip")
PATCHES = [
 ("v317.18.288-beta", "Newen_18288.1.zip", "4cfee4a2420ca97914c1a6e550173b0f1dac9fefd0b8a55e37c07912f63bb8fa", "v317.18.288"),
 ("v317.18.291-beta", "Newen_18.291_Personajes_Regionales_Acumulativo.zip", "e0292190fe84e09ce54e6f7b498f7cdc508a032a67e2ea466c94c79a84abd82a", "v317.18.291"),
]
ART_PATCH = ("v317.18.292-beta", "Newen_18.292_Arte_y_Personajes.zip", "93e48c1823e3342cd1aa829ac294b6474ec6d8ec8aa311d93db3e693397f1a2e", "v317.18.292")
if os.environ.get("NEWEN_ART_18292") == "1":
    PATCHES.append(ART_PATCH)
    if os.environ.get("NEWEN_ART_18293") == "1":
        PATCHES.append(("v317.18.293-beta", "Newen_18.293_Arte_Masculino_y_Mazmorras.zip", "4fc69d1843cedea58f139b5049caa3356d0bbdeef3d49f4f21406011dd466c61", "v317.18.293"))
def get(repo, tag, name, digest, folder):
    subprocess.run(["gh","release","download",tag,"--repo",repo,"--pattern",name,"--dir",str(folder)],check=True)
    p=folder/name
    with p.open("rb") as f:
        if hashlib.file_digest(f,"sha256").hexdigest()!=digest:
            raise ValueError("Invalid SHA256: "+name)
    return p
def version(z):
    return json.loads(z.read("version.json"))["version"]
def patches(repo, folder):
    result=[]
    for tag,name,digest,expected in PATCHES:
        z=zipfile.ZipFile(get(repo,tag,name,digest,folder))
        entries(z)
        if version(z)!=expected: raise ValueError("Unexpected patch version")
        result.append(z)
    return result
def overlay(zs):
    result={}
    for z in zs:
        for n,i in entries(z).items():
            if n in ("index.html","version.json") or n.startswith("assets/"):
                result[n]=(z,i)
    return result
class Scripts(HTMLParser):
    def __init__(self):
        super().__init__();self.refs=[]
    def handle_starttag(self,tag,attrs):
        s=dict(attrs).get("src")
        if tag=="script" and s:
            u=urlsplit(s)
            if not u.scheme and not u.netloc:
                self.refs.append(unquote(u.path).removeprefix("./"))
def rebuild(repo,base_digest,out):
    with tempfile.TemporaryDirectory() as tmp:
        d=Path(tmp)
        b=zipfile.ZipFile(get(repo,*BASE,base_digest,d))
        if version(b)!="v317.18.264": raise ValueError("Wrong base")
        zs=[b]+patches(repo,d)
        files=overlay(zs)
        # Preserve root runtime files from the complete base, not patch instructions.
        files.update({n:(b,i) for n,i in entries(b).items() if n not in files})
        parser=Scripts(); parser.feed(files["index.html"][0].read("index.html").decode())
        missing=[n for n in parser.refs if n not in files]
        if missing or not parser.refs: raise ValueError("Missing runtime scripts: "+str(missing))
        if sum(i.file_size for z,i in files.values())>MAX: raise ValueError("Too large")
        with zipfile.ZipFile(out,"x",zipfile.ZIP_DEFLATED,compresslevel=3) as dest:
            for n,(z,i) in sorted(files.items()):
                with z.open(i) as src,dest.open(n,"w") as dst: shutil.copyfileobj(src,dst)
        built_version=version(zs[-1])
        for z in zs:z.close()
        print("Rebuilt "+built_version+":",len(files),"files,",len(parser.refs),"local script references")
def gallery(repo,archive,out,game_version):
    from PIL import Image
    root=Path(out);root.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        stable=zipfile.ZipFile(archive)
        zs=patches(repo,Path(tmp))
        files=overlay([stable]+zs)
        items=[];load=[]
        seen_art=set()
        seen_static=set()
        # Only finished, individually identified scene art is promoted publicly.
        scenes={
          "sub1":"Bosque de Hongos","sub2":"Forjas del Eclipse","sub3":"Abismo de Cristal",
          "subcampana":"Minas de la Campana","submundo":"Camino al Submundo",
          "subrosa":"Galerías de la Rosa","templo":"Templo de la Rosa del Alba",
          "w3":"Costa de la Resistencia","w4":"Europa","w5":"La Marca del Pacto",
          "aljibe":"Aljibe de la Media Luna","atrio":"Atrio del Sol Roto","castillo":"Castillo de la Corona","ciudadela":"Ciudadela del Viento","contrabando":"Cueva del Contrabando","dragones":"Santuario de los Dos Alientos","elite":"Soldados Élite","peaje":"Gruta del Peaje"}
        art_sources={k:("18.293" if k in ["aljibe","atrio","castillo","ciudadela","contrabando","dragones","elite","peaje"] else "18.292") for k in scenes}  # All 18 user-approved cinematic illustrations, never legacy artwork.

        names={"m":"Mapuche","k":"Tehuelche","s":"Atacameño","n":"Selk’nam","b":"Cacu","c":"Chono","english":"Inglés","french":"Francés","dutch":"Neerlandés","italian":"Italiano","spanish":"Español"}
        def read(n):
            z,i=files[n]
            with Image.open(io.BytesIO(z.read(i))) as im:return im.convert("RGBA")
        def emit(n,group,title,grid=None,actions=None,loading=False):
            im=read(n); stem=hashlib.sha256(n.encode()).hexdigest()[:20]
            if grid:
                c,r=grid
                if im.width%c or im.height%r: raise ValueError("Bad atlas "+n)
                w,h=im.width//c,im.height//r
                def frame(i):
                    f=im.crop((i%c*w,i//c*h,(i%c+1)*w,(i//c+1)*h))
                    if not f.getchannel("A").getbbox(): return None
                    f.thumbnail((300,300),Image.Resampling.LANCZOS)
                    cv=Image.new("RGBA",(320,320));cv.alpha_composite(f,((320-f.width)//2,310-f.height));return cv
                actions_out={}
                for action,indices in actions.items():
                    seq=[frame(i) for i in indices]
                    if any(x is None for x in seq): continue
                    fname=stem+"-"+action+".webp";still=stem+"-"+action+"-still.webp"
                    seq[0].save(root/still,quality=84)
                    seq[0].save(root/fname,save_all=True,append_images=seq[1:],duration=105 if action=="walk" else 155,loop=0,quality=80)
                    actions_out[action]={"image":fname,"still":still}
                if not actions_out:return
                thumb=next(iter(actions_out.values()))["still"]
            else:
                if loading:
                    # Keep every illustrated pixel. Only trim the verified uniform
                    # bottom UI band, never the title, sides or character art.
                    rgb=im.convert("RGB")
                    bottom=rgb.getpixel((0,rgb.height-1))
                    from PIL import ImageChops
                    diff=ImageChops.difference(rgb,Image.new("RGB",rgb.size,bottom))
                    bbox=diff.getbbox()
                    if bbox and bbox[3]>=rgb.height*.7 and bbox[3]<rgb.height*.95:
                        im=im.crop((0,0,im.width,bbox[3]))
                else:
                    bbox=im.getchannel("A").getbbox()
                    if not bbox:return
                    im=im.crop(bbox)
                    if min(im.size)<12:return
                    key=(group,hashlib.sha256(im.tobytes()+str(im.size).encode()).hexdigest())
                    if key in seen_static:return
                    seen_static.add(key)
                im.thumbnail((1600,1000) if loading else (640,640),Image.Resampling.LANCZOS)
                thumb=stem+".webp";im.save(root/thumb,quality=86);actions_out={}
            z,_=files[n]
            source=version(z).removeprefix("v317.") if z in zs else game_version
            item={"title":title,"group":group,"source":source,"path":n,"thumb":thumb,"actions":actions_out}
            (load if loading else items).append(item)
        poses={p:list(range(i*8,(i+1)*8)) for i,p in enumerate(["idle","walk","attack","skill","ulti"])}
        # Exact runtime mount sources; joint-based rigs are stills, not invented animations.
        european={"tarasca":"Tarasca","kelpie":"Kelpie","nuckelavee":"Nuckelavee","wawel":"Dragón de Wawel","cuelebre":"Cuélebre","lindwurm":"Lindwurm","zlatorog":"Zlatorog","tatzelwurm":"Tatzelwurm","caceria":"Cacería salvaje","blackshuck":"Black Shuck"}
        classic={"k":"Montura tehuelche","s":"Montura atacameña","n":"Montura selk’nam","b":"Montura Cacu","m":"Montura mapuche","kong":"Kong","carm":"Carm","quetz":"Quetzalcóatl","quetz300":"Quetzalcóatl","camahueto":"Camahueto","cipactli":"Cipactli"}
        special={
            "assets/cerberus1877/mount.webp":("Cerberus",(4,4),{"idle":[0,1,2,3],"walk":[4,5,6,7],"attack":list(range(8,16))}),
            "assets/bestiario18257/dragonA.webp":("Dragón de fuego",(4,1),{"idle":[0],"walk":[1,3],"attack":[1,2,3]}),
            "assets/bestiario18257/dragonB.webp":("Dragón de hielo",(4,1),{"idle":[0],"walk":[1,3],"attack":[1,2,3]}),
            "assets/newen314_camahueto.webp":("Camahueto",(4,4),{"idle":list(range(4)),"walk":list(range(4,8)),"skill":list(range(8,16))}),
            "assets/newen303_cipactli_mount.webp":("Cipactli",(4,4),{"idle":list(range(4)),"walk":list(range(4,8)),"skill":list(range(8,16))}),
        }
        effects={"fire":"Fuego","ice":"Hielo","water":"Agua","nature":"Naturaleza","holy":"Luz","shadow":"Sombra","lightning":"Rayo","earth":"Tierra","slash":"Corte"}
        for n in sorted(files):
            if not n.lower().endswith((".webp",".png",".jpg",".jpeg")):continue
            p=Path(n);folder=p.parent.name;stem=p.stem
            if folder.startswith("loading") or re.search(r"(?:intro_batalla|splash|loading_screen)",stem,re.I):
                key=stem.rsplit("_",1)[0]
                source=version(files[n][0]).removeprefix("v317.") if files[n][0] in zs else ""
                if folder=="loading18272" and stem.endswith("_col") and key in art_sources and source==art_sources[key]:
                    emit(n,"loading",scenes[key],loading=True)
                    seen_art.add(key)
                continue
            elif folder=="modular18161" and stem.startswith("body_"):
                key,sex=stem[5:].rsplit("_",1)
                if key in names and sex in ("h","f"):emit(n,"heroes",names[key]+" · "+("Mujer" if sex=="f" else "Hombre"),(8,5),poses)
            # Uncomposited armor, back layers and technical rigs are not finished character renders.
            elif folder=="modular18161" and not stem.startswith("body_"):
                continue
            elif folder=="pets3171824" and stem.endswith("_24"):
                emit(n,"pets",stem[:-3].replace("_"," ").title(),(4,6),{"idle":list(range(4)),"walk":list(range(4,8)),"attack":list(range(8,16)),"skill":list(range(16,20)),"support":list(range(20,24))})
            elif n in special:
                title,grid,seq=special[n]
                emit(n,"mounts",title,grid,seq)
            elif folder=="rig18262" and stem in european:
                emit(n,"mounts",european[stem])
            elif re.fullmatch(r"newen\d+_mount_.+_24",stem):
                key=stem.split("_mount_",1)[1][:-3]
                emit(n,"mounts",classic.get(key,key.replace("_"," ").title()),(6,4),{"idle":list(range(6)),"walk":list(range(6,12)),"skill":list(range(12,24))})
            elif folder=="vfx18273" and stem in effects:
                emit(n,"effects",effects[stem],(6,2),{"effect":list(range(12))})
            elif (folder=="royal18268" and re.fullmatch(r"[a-z]+_(?:alabarda|hacha|lanza|daga|espada|machete|sable|arco|baston|báculo|martillo|guadana|cetro|tridente)_(?:2|3|4)",stem)) or (folder=="cerberus1877" and re.fullmatch(r"whip[1-4]",stem)):
                title=("Látigo de lava "+stem[4:] if stem.startswith("whip") else stem.replace("_"," ").title())
                emit(n,"weapons",title)
            # Never expose unknown weapon sheets or icon atlases as standalone weapons.
            elif re.fullmatch(r"newen315_boss_.+_48",stem):
                emit(n,"bosses",stem[14:-3].replace("_"," ").title(),(8,6),{"idle":list(range(6))})
            elif folder=="world18115" and re.fullmatch(r"(?:desert|forest|snow|coast)_(?:adobe|forge|hut|main|market|scroll|store|tent|weapons)",stem):
                emit(n,"world",stem.replace("_"," ").title())
            elif re.fullmatch(r"newen332_portal_(?:crystal|lava)",stem):
                emit(n,"world","Portal de "+("cristal" if stem.endswith("crystal") else "lava"))
            # Unknown spritesheets, texture tiles, duplicated legacy sheets, and UI icons remain in the game but are not promotional cards.
        if sum(x["group"]=="heroes" for x in items)!=22:raise ValueError("Expected 22 actual playable bodies")
        mount_paths={x["path"] for x in items if x["group"]=="mounts"}
        assert all("assets/rig18262/"+k+".webp" in mount_paths for k in european), "Missing European mount rig"
        assert all(n in mount_paths for n in special if n in files), "Missing special mount"
        assert sum(x["group"]=="effects" and "effect" in x["actions"] for x in items)==9, "Missing animated combat effects"
        assert any(x["group"]=="weapons" for x in items), "Missing weapon art"
        print("Mount assets:",len(mount_paths),"; weapons:",sum(x["group"]=="weapons" for x in items))
        expected_art={k for k,v in art_sources.items() if v in {version(z).removeprefix("v317.") for z in zs}}
        if seen_art!=expected_art:raise ValueError("Missing curated loading scenes: "+str(expected_art-seen_art))
        # Preserve the original gallery provenance; the new public display is curated.
        assert len(load)==len(expected_art), "Duplicate or missing artwork"
        print("Curated complete cinematic scenes:",len(load))
        (root/"manifest.json").write_text(json.dumps({"version":version(zs[-1]).removeprefix("v317."),"gameVersion":game_version,"items":items,"loading":load},ensure_ascii=False),encoding="utf-8")
        print("Gallery",len(items),"real assets and",len(load),"loading images")
        for z in [stable]+zs:z.close()
if __name__=="__main__":
    if sys.argv[1]=="rebuild":rebuild(*sys.argv[2:])
    elif sys.argv[1]=="gallery":gallery(*sys.argv[2:])
    else:raise SystemExit("Unknown mode")
