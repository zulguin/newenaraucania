"""Build the actual 18.291 patch chain and export its real assets for Pages."""
import hashlib, json, re, subprocess, sys, tempfile, zipfile, shutil, io
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
from resolve_web_release import entries, MAX
BASE = ("18.264", "Newen_Survival_V317_18_264_Web.zip")
PATCHES = [
 ("v317.18.288-beta", "Newen_18288.1.zip", "4cfee4a2420ca97914c1a6e550173b0f1dac9fefd0b8a55e37c07912f63bb8fa", "v317.18.288"),
 ("v317.18.291-beta", "Newen_18.291_Personajes_Regionales_Acumulativo.zip", "e0292190fe84e09ce54e6f7b498f7cdc508a032a67e2ea466c94c79a84abd82a", "v317.18.291"),
]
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
        for z in zs:z.close()
        print("Rebuilt 18.291:",len(files),"files,",len(parser.refs),"local script references")
def gallery(repo,archive,out,game_version):
    from PIL import Image
    root=Path(out);root.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        stable=zipfile.ZipFile(archive)
        zs=patches(repo,Path(tmp))
        files=overlay([stable]+zs)
        items=[];load=[]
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
                    f.thumbnail((300,300),Image.Resampling.LANCZOS)
                    cv=Image.new("RGBA",(320,320));cv.alpha_composite(f,((320-f.width)//2,310-f.height));return cv
                actions_out={}
                for action,indices in actions.items():
                    seq=[frame(i) for i in indices]
                    fname=stem+"-"+action+".webp";still=stem+"-"+action+"-still.webp"
                    seq[0].save(root/still,quality=84)
                    seq[0].save(root/fname,save_all=True,append_images=seq[1:],duration=105 if action=="walk" else 155,loop=0,quality=80)
                    actions_out[action]={"image":fname,"still":still}
                thumb=next(iter(actions_out.values()))["still"]
            else:
                im.thumbnail((1600,1000) if loading else (640,640),Image.Resampling.LANCZOS)
                thumb=stem+".webp";im.save(root/thumb,quality=86);actions_out={}
            z,_=files[n]
            source="18.291" if z is zs[1] else "18.288" if z is zs[0] else game_version
            item={"title":title,"group":group,"source":source,"path":n,"thumb":thumb,"actions":actions_out}
            (load if loading else items).append(item)
        poses={p:list(range(i*8,(i+1)*8)) for i,p in enumerate(["idle","walk","attack","skill","ulti"])}
        for n in sorted(files):
            if not n.lower().endswith((".webp",".png",".jpg",".jpeg")):continue
            p=Path(n);folder=p.parent.name;stem=p.stem
            if folder.startswith("loading") or re.search(r"(?:intro_batalla|splash|loading_screen)",stem,re.I):
                emit(n,"loading",stem.replace("_"," ").title(),loading=True)
            elif folder=="modular18161" and stem.startswith("body_"):
                key,sex=stem[5:].rsplit("_",1)
                if key in names and sex in ("h","f"):emit(n,"heroes",names[key]+" · "+("Mujer" if sex=="f" else "Hombre"),(8,5),poses)
            elif folder=="modular18161" and stem.startswith(("armor_","back_")):
                emit(n,"equipment",stem.replace("armor_","Armadura · ").replace("back_","Espalda · ").replace("_"," "),(8,5),poses)
            elif folder=="pets3171824" and stem.endswith("_24"):
                emit(n,"pets",stem[:-3].replace("_"," ").title(),(4,6),{"idle":list(range(4)),"walk":list(range(4,8)),"attack":list(range(8,16)),"skill":list(range(16,20)),"support":list(range(20,24))})
            elif re.fullmatch(r"newen\d+_mount_.+_24",stem):
                emit(n,"mounts",stem.split("_mount_",1)[1][:-3].replace("_"," ").title(),(6,4),{"idle":list(range(6)),"walk":list(range(6,12)),"skill":list(range(12,24))})
            elif re.fullmatch(r"newen315_boss_.+_48",stem):
                emit(n,"bosses",stem[14:-3].replace("_"," ").title(),(8,6),{"idle":list(range(6))})
            elif folder.startswith(("actors181","bestiario","subsoil","cerberus","royal182","rig182","divine182")) or re.search(r"newen\d+_(?:boss|npc|mount)_",stem):
                emit(n,"actors",stem.replace("_"," ").title())
            elif folder.startswith(("world18","castillo","rios","materials","entrances","marcha")):
                emit(n,"world",stem.replace("_"," ").title())
            elif folder.startswith(("vfx","ui18")) or re.search(r"(?:weapon|arma|icon)",stem,re.I):
                if folder!="native-icons":emit(n,"effects",stem.replace("_"," ").title())
        if sum(x["group"]=="heroes" for x in items)!=22:raise ValueError("Expected 22 actual playable bodies")
        if len(load)<40:raise ValueError("Expected all 40 published loading assets")
        (root/"manifest.json").write_text(json.dumps({"version":"18.291","gameVersion":game_version,"items":items,"loading":load},ensure_ascii=False),encoding="utf-8")
        print("Gallery",len(items),"real assets and",len(load),"loading images")
        for z in [stable]+zs:z.close()
if __name__=="__main__":
    if sys.argv[1]=="rebuild":rebuild(*sys.argv[2:])
    elif sys.argv[1]=="gallery":gallery(*sys.argv[2:])
    else:raise SystemExit("Unknown mode")
