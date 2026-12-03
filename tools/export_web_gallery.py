"""Export lightweight website previews from the published game ZIP, not game code."""
import io, json, os, re, sys, zipfile
from pathlib import Path
from PIL import Image, ImageDraw
z=zipfile.ZipFile(sys.argv[1])
root=Path(sys.argv[2]); root.mkdir(parents=True,exist_ok=True)
version=sys.argv[3]
paths={Path(n).name:n for n in z.namelist() if '/assets/' in '/'+n and not n.endswith('/')}
manifest={"version":version,"heroes":{},"bosses":{},"mounts":{}}
def sheet(name):
    return Image.open(io.BytesIO(z.read(paths[name]))).convert("RGBA")
def frames(name,c,r,seq):
    im=sheet(name); w,h=im.size
    return [im.crop((round((i%c)*w/c),round((i//c)*h/r),round((i%c+1)*w/c),round((i//c+1)*h/r))) for i in seq]
def normalize(items,size=224):
    # Use one shared scale across all frames, preserving relative character scale and animation.
    mx=max(max(i.size) for i in items)
    out=[]
    for im in items:
        w,h=im.size; k=(size-8)/mx
        im=im.resize((max(1,round(w*k)),max(1,round(h*k))),Image.Resampling.LANCZOS)
        canvas=Image.new("RGBA",(size,size)); canvas.alpha_composite(im,((size-im.width)//2,size-im.height-4))
        out.append(canvas)
    return out
def emit(key,items,duration=145):
    items=normalize(items); dest=key+".webp"
    items[0].save(root/dest,save_all=True,append_images=items[1:],duration=duration,loop=0,quality=75,method=4)
    return dest
def add(group,key,name,c,r,seqs):
    if name not in paths: return
    result={}
    for action,seq in seqs.items():
        result[action]=emit(group+"-"+key+"-"+action,frames(name,c,r,seq),260 if action=="idle" else 145)
    manifest[group][key]=result
seq16={"idle":[0,1,2,3],"walk":[4,5,6,7],"attack":[8,9,10,11],"skill":[8,9,10,11],"ultimate":[12,13,14,15]}
seq32={"idle":[0,1,2,3],"walk":[4,5,6,7],"attack":[8,9,10,11,12,13,14,15],"skill":[20,21,22,23],"ultimate":[24,25,26,27]}
# Specialized hero renderers take precedence over legacy sheets.
for key,filename,c,r,seq in [
("mh","newen312_mapuche.png",4,4,{"idle":[0],"walk":[1,2,3,2],"attack":[4,5,6,7],"skill":[8,9,10,11],"ultimate":[12,13,14,15]}),
("mf","newen288_hero_mf_32.webp",4,8,seq32),
("kh","newen291_hero_kh_32.webp",4,8,seq32),("kf","newen291_hero_kf_32.webp",4,8,seq32),
("sh","newen307_atacameno.png",4,4,seq16),("sf","newen307_atacamena.png",4,4,seq16),
("nh","newen288_hero_nh_32.webp",4,8,seq32),("nf","newen309_selknam_f.png",4,4,seq16),
("bh","newen308_cacu_brujo.png",4,4,seq16),("bf","newen308_cacu_bruja.png",4,4,seq16),
("ch","newen313_chono_h.png",4,4,{"idle":[0,1],"walk":[4,5,4,5],"attack":[6,7,8],"skill":[9,10,11],"ultimate":[12,13,14,15]}),
("cf","newen313_chono_f.png",4,4,{"idle":[0,1],"walk":[4,5,4,5],"attack":[6,7,8],"skill":[9,10,11],"ultimate":[12,13,14,15]})]:
    add("heroes",key,filename,c,r,seq)
# Special boss transformations use separate source sheets.
for key,stem in [("caicai","caicai"),("tenten","tenten")]:
    if "newen279_"+stem+"_human_16.webp" in paths:
        add("bosses",key,"newen279_"+stem+"_human_16.webp",4,4,{"idle":[0,1,2,3],"walk":[4,5,6,7],"attack":[8,9,10,11],"skill":[12,13,14,15]})
        if "newen279_"+stem+"_serpent_16.webp" in paths:
            a=frames("newen279_"+stem+"_human_16.webp",4,4,[0,1,2])+frames("newen279_"+stem+"_serpent_16.webp",4,4,[0,1,2,3,8,9,10,11])
            manifest["bosses"][key]["transform"]=emit("bosses-"+key+"-transform",a,180)
            for action,seq in {"serpent_idle":[0,1,2,3],"serpent_walk":[4,5,6,7],"serpent_attack":[8,9,10,11],"serpent_skill":[12,13,14,15]}.items():
                manifest["bosses"][key][action]=emit("bosses-"+key+"-"+action,frames("newen279_"+stem+"_serpent_16.webp",4,4,seq))
for key in ["millalobo","maite","kuyen","rabbit"]:
    add("bosses",key,"newen314_"+key+".webp",4,4,{"idle":[0,1,2,3],"attack":[4,5,6,7],"ultimate":[12,13,14,15]})
if "millalobo" in manifest["bosses"] and "newen314_beast.webp" in paths:
    a=frames("newen314_millalobo.webp",4,4,[0,1,2,3])+frames("newen314_beast.webp",4,4,[0,1,2,3,8,9,10,11])
    manifest["bosses"]["millalobo"]["transform"]=emit("bosses-millalobo-transform",a,180)
for key,filename,c,r in [("k","newen296_mount_k_24.webp",6,4),("s","newen296_mount_s_24.webp",6,4),("n","newen296_mount_n_24.webp",6,4),("b","newen296_mount_b_24.webp",6,4),("kong","newen296_mount_kong_24.webp",6,4),("m","newen297_mount_m_24.webp",6,4),("carm","newen297_mount_carm_24.webp",6,4),("quetz","newen300_mount_quetz_24.webp",6,4),("camahueto","newen314_camahueto.webp",4,4),("cipactli","newen303_cipactli_mount.webp",4,4)]:
    count=c*r
    add("mounts",key,filename,c,r,{"idle":list(range(min(c,count))),"walk":list(range(c,min(2*c,count))),"skill":list(range(2*c,count))})
# Chono canoe is drawn procedurally by the original game, not stored as an atlas.
if "newen313_chono_h.png" in paths:
    out=[]
    import math
    for i in range(6):
        im=Image.new("RGBA",(320,320));d=ImageDraw.Draw(im); dy=round(math.sin(i*math.tau/6)*4)
        rider=frames("newen313_chono_h.png",4,4,[0,1,2,3,0,1][i:i+1])[0]
        rider.thumbnail((205,205));im.alpha_composite(rider,((320-rider.width)//2,235-rider.height+dy))
        d.ellipse((22,233+dy,298,260+dy),fill="#43bfe5",outline="#9df5ff",width=3)
        d.polygon([(28,211+dy),(80,232+dy),(160,239+dy),(240,232+dy),(292,211+dy),(274,252+dy),(220,266+dy),(100,266+dy),(46,252+dy)],fill="#754425",outline="#ce9a59",width=4)
        out.append(im)
    manifest["mounts"]["c"]={"idle":emit("mounts-c-idle",out,170)}
if "newen253_selection_forest.webp" in paths:
    im=sheet("newen253_selection_forest.webp"); im.thumbnail((1100,620)); im.convert("RGB").save(root/"forest.webp",quality=83);manifest["forest"]="forest.webp"
# Extra bosses, only when corresponding original atlases exist.
for key in ["llorona","machi_oscura","puma","trauco","mapin","caleu","pihuy","carm","chupa","quetz","silbon","anchi","cadejo","patasola","kong"]:
    fname="newen315_boss_"+key+"_48.webp"
    if fname in paths:
        add("bosses",key,fname,8,6,{"idle":[0,1,2,3,4,5]})
# Pincoya: only the approved red-haired, green-dress atlas used by the game.
add("bosses","pincoya","newen280_boss_pincoya_16.webp",4,4,{"idle":[0,1,2,3],"walk":[4,5,6,7],"attack":[8,9,10,11],"skill":[12,13,14,15]})
# Chalo: use the same 16-frame combat atlas as the current game.
chalo_atlas="newen3174_chalo_16.webp"
if chalo_atlas not in paths:
    raise SystemExit("Missing current Chalo atlas; no obsolete fallback")
if sheet(chalo_atlas).size!=(1280,1280):
    raise SystemExit("Unexpected Chalo atlas dimensions")
actions={}
for action,row,duration in [("idle",0,240),("walk",1,105),("attack",2,140),("ultimate",3,200)]:
    actions[action]=emit("bosses-chalo-current-"+action,frames(chalo_atlas,4,4,list(range(row*4,row*4+4))),duration)
def chalo_pair(frame):
    cv=Image.new("RGBA",(320,240))
    sprite=frame.resize((146,146),Image.Resampling.LANCZOS)
    cv.alpha_composite(sprite.transpose(Image.Transpose.FLIP_LEFT_RIGHT),(7,82))
    cv.alpha_composite(sprite,(167,82))
    return cv
idle=frames(chalo_atlas,4,4,[0,1,2,3])
duo=[chalo_pair(frame) for frame in idle]
before=Image.new("RGBA",(320,240))
before.alpha_composite(idle[0].resize((224,224),Image.Resampling.LANCZOS),(48,8))
actions["transform"]=emit("bosses-chalo-current-transform",[before]*4+duo*2,180)
actions["split"]=emit("bosses-chalo-current-split",duo,240)
if "newen244_bag_camping.png" in paths:
    actions["reward"]=emit("bosses-chalo-current-reward",[sheet("newen244_bag_camping.png")])
manifest["bosses"]["chalo"]=actions
# Export the actual active hero poses from the release, including compact colonial atlases.
def js_object(filename, marker):
    if filename not in paths: return {}
    text = z.read(paths[filename]).decode("utf-8")
    return json.JSONDecoder().raw_decode(text.split(marker,1)[1])[0]
def anchored_frame(im,rect,height,size=256):
    sx,sy,sw,sh,cx,foot,top=rect[:7]
    crop=im.crop((sx,sy,sx+sw,sy+sh))
    k=min(174/max(1,height), (size-8)/max(sw,sh))
    crop=crop.resize((max(1,round(sw*k)),max(1,round(sh*k))),Image.Resampling.LANCZOS)
    cv=Image.new("RGBA",(size,size))
    cv.alpha_composite(crop,(round(size/2-cx*k),round(size-12-foot*k)))
    return cv
def emit_aligned(key,items,duration):
    name=key+".webp"
    items[0].save(root/name,save_all=True,append_images=items[1:],duration=duration,loop=0,quality=84,method=4)
    return name
hd=js_object("newen331_playable_overhaul.js","HD=")
for key,d in hd.items():
    im=sheet(d["file"])
    actions={}
    for action,source in [("idle","idle"),("walk","walk"),("attack","attack"),("skill","skill"),("ultimate","ulti")]:
        seq=d["seq"].get(source,d["seq"]["idle"])
        actions[action]=emit_aligned("heroes-"+key.replace("_","")+"-"+action,[anchored_frame(im,d["rects"][n],d["height"]) for n in seq],260 if action=="idle" else 145)
    manifest["heroes"][key.replace("_","")]=actions
manifest["colonials"]={}
for key,d in js_object("newen1862_combat.js","META=").items():
    im=sheet(d["file"])
    faction,sex=key.split("_")
    rows={"idle":0,"walk":1,"attack":2 if faction=="dutch" and sex=="h" else 3,"skill":4,"ultimate":5}
    actions={}
    for action,row in rows.items():
        items=[]
        for n in range(row*4,row*4+4):
            cell=d.get("cells",list(range(32)))[n]
            rect=[cell%4*384,cell//4*384,384,384,*d["anchors"][n]]
            items.append(anchored_frame(im,rect,d["height"]))
        actions[action]=emit_aligned("colonials-"+key+"-"+action,items,260 if action=="idle" else 145)
    manifest["colonials"][key]=actions
for key in ["caicai","tenten"]:
    filename="newen1852_"+key+"_48.webp"
    if filename in paths and key in manifest["bosses"]:
        actions=manifest["bosses"][key]
        for action,row in [("serpent_idle",0),("serpent_walk",1),("serpent_attack",2),("serpent_skill",3),("ultimate",4)]:
            actions[action]=emit("bosses-"+key+"-"+action,frames(filename,8,6,list(range(row*8,row*8+8))))
        # This is a preview montage of the two forms, not an in-game transformation recording.
        a=frames("newen279_"+key+"_human_16.webp",4,4,[0,1,2,3])+frames(filename,8,6,list(range(8)))
        actions["transform"]=emit("bosses-"+key+"-transform",a,180)


# Standalone showcase: use the same frame metadata and pure drawing routines as
# the released client. No game state, saves, network or inventory actions.
def export_skin_preview():
    required=("newen1897_equipment.js","newen1899_celestial.js","newen18107_legendary.js","newen18103_identity_art.js","newen18104_motion.js")
    if not all(n in paths for n in required) or not all(k in hd for k in ("b_h","b_f")):
        print("Skin showcase unavailable for this release")
        return
    eq=z.read(paths[required[0]]).decode("utf-8")
    theme=z.read(paths[required[1]]).decode("utf-8")
    eq_start=eq.index("const ranks=")
    eq_end=eq.index("const oldMesh=",eq_start)
    theme_start=theme.index("const THEMES=")
    theme_end=theme.index("function equip(",theme_start)
    metadata=json.dumps({k:hd[k] for k in ("b_h","b_f")},ensure_ascii=False)
    module="(function(root){'use strict';const D=document;\n"+theme[theme_start:theme_end]+"\nroot.Newen1899={themes:THEMES,behind,front};})(window);\n"
    module+="(function(root){'use strict';\n"+eq[eq_start:eq_end]+"\nconst meta="+metadata+";\n"
    module+="""
function file(sex){return meta['b_'+(sex==='f'?'f':'h')].file;}
function paint(cv,im,sex,id,mode,t){
 sex=sex==='f'?'f':'h';const key='b_'+sex,d=meta[key],actor={k:'b',sex},legacy=id==='legacy',theme=legacy?null:id;
 if(!legacy&&!Object.hasOwn(root.Newen1899.themes,id))throw Error('Unknown theme');
 const m=root.Newen18104Motion.preview(mode,t),seq=d.seq[m.kind]||d.seq.idle,r=d.rects[seq[Math.min(seq.length-1,Math.floor(m.u*seq.length))]],unit=132/d.height,h=Math.max(95,Math.min(147,(r[5]-(r[7]??r[6]))*unit));
 const tag=sex==='f'?'reskina':'chanatos',g={key,source:im,theme,weapon:legacy?null:{k:'maza'},armor:null,back:null,sw:legacy?tag+'_weapon':null,sa:legacy?tag+'_armor':null,sb:legacy?tag+'_back':null};
 const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);c.save();
 try{c.translate(cv.width/2,cv.height*.84);const scale=Math.min(cv.width/340,cv.height/260);c.scale(scale,scale);
 if(theme)root.Newen1899.behind(c,theme,t,false,actor,m);
 back(c,g,h,m.u,m.kind);const a=armorFrame(im,r,g),q=a?a.r:r;
 c.drawImage(a?a.im:im,q[0],q[1],q[2],q[3],-q[4]*unit,-q[5]*unit,q[2]*unit,q[3]*unit);
 weapon(c,g,h,m.kind,m.u);if(theme)root.Newen1899.front(c,theme,t,false,actor,m);
 }finally{c.restore();}
}
root.NewenWebSkinPreview={file,paint};})(window);
"""
    (root/"skin-preview.js").write_text(module,encoding="utf-8")
    print("Generated real game skin preview drawing module")
try:
    export_skin_preview()
except (KeyError,ValueError) as e:
    print("Skin preview unavailable:",e)


# 18.163: web-only animation strips and lightweight thumbnails from the real
# modular atlases. The game assets remain untouched.
def export_modular():
    marker="assets/modular18161/meta.json"
    if marker not in z.namelist(): return
    d=json.loads(z.read(marker))
    if d.get("cols")!=8 or d.get("rows")!=5 or d.get("poses")!=["idle","walk","attack","skill","ulti"]:
        raise ValueError("Unexpected modular frame layout")
    folder=root/"modular"
    folder.mkdir(exist_ok=True)
    source=[n for n in z.namelist() if n.startswith("assets/modular18161/") and n.endswith(".webp")]
    expected={"body_"+key for key in d["classes"]}|{slot+"_"+key for slot in ("armor","back") for key in ["r"+str(i) for i in range(6)]+d["skins"]}
    if {Path(n).stem for n in source}!=expected: raise ValueError("Incomplete modular atlas set")
    total_in=total_out=0
    manifest["modular"]={"version":version,"atlases":len(source),"frame_size":[128,160]}
    manifest["stills"]={}
    (folder/"meta.json").write_text(json.dumps(d,separators=(",",":")),encoding="utf-8")
    for n in sorted(source):
        stem=Path(n).stem
        raw=z.read(n);total_in+=len(raw)
        with Image.open(io.BytesIO(raw)) as original:
            im=original.convert("RGBA")
        w,h=im.size
        if w%8 or h%5: raise ValueError("Invalid modular atlas: "+n)
        fw,fh=w//8,h//5
        for row,pose in enumerate(d["poses"]):
            strip=Image.new("RGBA",(8*128,160))
            pics=[]
            for col in range(8):
                cell=im.crop((col*fw,row*fh,(col+1)*fw,(row+1)*fh))
                strip.alpha_composite(cell.resize((128,160),Image.Resampling.LANCZOS),(col*128,0))
                if stem.startswith("body_"):
                    cell.thumbnail((208,208),Image.Resampling.LANCZOS)
                    preview=Image.new("RGBA",(224,224))
                    preview.alpha_composite(cell,((224-cell.width)//2,218-cell.height))
                    pics.append(preview)
            dest=folder/(stem+"_"+pose+".webp")
            strip.save(dest,quality=78,method=4,alpha_quality=100)
            total_out+=dest.stat().st_size
            if pics:
                key=stem[5:]
                group="heroes" if len(key.split("_")[0])==1 else "colonials"
                entry=key.replace("_","") if group=="heroes" else key
                action="ultimate" if pose=="ulti" else pose
                name=group+"-"+entry+"-"+action+".webp"
                still=name.replace(".webp","-still.webp")
                pics[0].save(root/name,save_all=True,append_images=pics[1:],duration=138 if pose=="idle" else 98 if pose=="walk" else 115,loop=0,quality=80,method=4)
                pics[0].save(root/still,quality=78,method=4)
                manifest[group].setdefault(entry,{})[action]=name
                manifest["stills"][name]=still
    assert len(manifest["heroes"])==12 and len(manifest["colonials"])==10
    assert len(manifest["stills"])==110 and len(list(folder.glob("*.webp")))==len(source)*5
    manifest["modular"].update(source_bytes=total_in,preview_bytes=total_out)
    print("Modular web:",len(source),"atlases;",len(source)*5,"strips;",total_in,"->",total_out,"bytes")
export_modular()

(root/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False),encoding="utf-8")
print("Generated",sum(map(len,[manifest["heroes"],manifest["bosses"],manifest["mounts"]])),"entries from",version)
