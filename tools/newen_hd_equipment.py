"""Apply the 18.163 HD equipment rendering revision, without modifying saves."""
from pathlib import Path
import json, re, subprocess, sys

def replace(s, old, new):
    if s.count(old) != 1:
        raise RuntimeError("Unexpected source: " + old[:90])
    return s.replace(old, new, 1)

def patch(game):
    game = Path(game)
    assets = game / "assets"
    module = assets / "newen18161_modular.js"
    source = module.read_text(encoding="utf-8")
    meta = json.loads((assets/"modular18161/meta.json").read_text())
    assert len(meta["classes"]) == 22 and len(meta["skins"]) == 29
    names = ["body_"+k for k in meta["classes"]]
    names += [slot+"_"+k for slot in ("armor","back") for k in meta["skins"]+["r"+str(i) for i in range(6)]]
    for name in names:
        if not (assets/"modular18161"/(name+".webp")).is_file():
            raise RuntimeError("Missing atlas: "+name)
    if "HD equipment revision 2" in source:
        return
    source = replace(source, "/* 18.163:", "/* HD equipment revision 2. 18.163:")
    source = replace(source, "||root.Newen27Rules?.identity?.(a)||k||a.k;",
        "||(Object.hasOwn(flags,a.k)?a.k:null)||(Object.hasOwn(flags,k)?k:null)||root.Newen27Rules?.identity?.(a)||k||a.k;")
    source = replace(source, "if(!body)return false;", "if(!body||(q.armor&&!armor)||(q.back&&!back))return false;")
    source = replace(source, "const r=rank(it);if(/disco", "if(/carcaj|tambor|amuleto|collar|pendiente|\\baros?\\b/i.test(kind))return null;const r=rank(it);if(/disco")
    source = replace(source, "function render(c,a,k,sex,pose,u,h,g){", r"""
// Separate visible gear pieces, anchored to the original animated rig.
function extraGear(c,a,g,p,behind){
 const kind=(it)=>String(it?.k||'')+' '+String(it?.n||'');
 function piece(it,anchor,pts,offset=[0,0]){
  if(!it||!anchor)return;const pal=E.palette(it,null,null);
  c.save();try{
   c.translate(anchor[0]-D.foot[0]+offset[0],anchor[1]-D.foot[1]+offset[1]);
   c.lineJoin='round';c.lineCap='round';
   const gr=c.createLinearGradient(-10,-12,10,8);
   gr.addColorStop(0,pal[0]);gr.addColorStop(.45,pal[1]);gr.addColorStop(.62,pal[2]);gr.addColorStop(1,pal[0]);
   c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
   c.fillStyle=gr;c.fill();c.strokeStyle=pal[0];c.lineWidth=1.4;c.stroke();
   c.strokeStyle=pal[2];c.lineWidth=.8;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);c.lineTo(pts[1][0],pts[1][1]);c.stroke();
  }finally{c.restore();}
 }
 const b=g.back, bk=kind(b).toLowerCase(), skinBack=D.skins.includes(g.sb);
 const head=[p.x,23+p.y],hip=p.hip;
 if(behind){
  if(b&&!skinBack&&/carcaj/.test(bk)){
   piece(b,p.left,[[-15,-12],[-5,-15],[5,38],[-6,43]]);
   for(let i=0;i<3;i++)piece(b,p.left,[[-13+i*4,-24],[-10+i*4,-32],[-6+i*4,-24],[-9+i*4,8],[-11+i*4,8]]);
  }else if(b&&!skinBack&&/tambor/.test(bk)){
   piece(b,hip,[[-34,-12],[-12,-12],[-9,10],[-31,14]]);
  }
  return;
 }
 // Clothing cosmetics override the armor atlas, not independently equipped boots or gloves.
 for(const q of [p.shoulder,p.left])piece(a.shoulders,q,[[-9,-6],[0,-10],[10,-4],[8,8],[-7,7]]);
 for(const q of [p.hand,p.other])piece(a.gloves,q,[[-5,-8],[4,-8],[6,3],[2,8],[-5,5]]);
 for(const f of p.feet){
  const shin=[f[0]*.72+hip[0]*.28,f[1]*.62+hip[1]*.38];
  piece(a.legs,shin,[[-6,-10],[5,-10],[6,14],[-4,15]]);
  piece(a.feet,f,[[-6,-15],[5,-15],[8,-3],[11,1],[-7,1]]);
 }
 if(b&&!skinBack&&/amuleto|collar/.test(bk)){
  piece(b,[p.x,48+p.y],[[-8,-5],[0,6],[8,-5],[1,9],[-1,9]]);
  piece(b,[p.x,58+p.y],[[0,-5],[5,0],[0,6],[-5,0]]);
 }
 if(b&&!skinBack&&/pendiente|\baros?\b/.test(bk))piece(b,head,[[-9,3],[-6,3],[-5,9],[-8,13],[-11,9]]);
}
function render(c,a,k,sex,pose,u,h,g){""")
    source = replace(source, "c.imageSmoothingEnabled=true;paint(c,back,n);paint(c,body,n);paint(c,armor,n);helmet(c,a,p,q.id);",
      "c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';paint(c,back,n);extraGear(c,a,g,p,true);paint(c,body,n);paint(c,armor,n);helmet(c,a,p,q.id);extraGear(c,a,g,p,false);")
    source = replace(source, "k.split('_')[0].length>1&&!riding&&(local||preview)", "!riding&&(preview||local&&k.split('_')[0].length>1)")
    source = replace(source, "!(actor.b||actor.h||actor.weaponItem||actor.w)", "!(actor.b||actor.h||actor.a||actor.weaponItem||actor.w||actor.w1||actor.w2||actor.shoulders||actor.gloves||actor.legs||actor.feet)")
    source = replace(source, "?v=18163'", "?v=18163hd2'")
    selector=assets/"newen269_hero_renderer.js"
    sel=selector.read_text(encoding="utf-8")
    sel=replace(sel, " spr(c,im,pose.frame,dx,dy,w,h);", r"""
 let actor={k,sex};
 try{
   if(typeof newenShowNewCharacterForm!=='undefined'&&!newenShowNewCharacterForm&&typeof newen249SelectedCharacterId!=='undefined'&&typeof newen249Key==='function'){
     const id=newen249SelectedCharacterId||(typeof newen249ActiveId==='function'?newen249ActiveId():null);
     const saved=id?JSON.parse(localStorage.getItem(newen249Key(id))||'null')?.P:null;
     if(saved&&saved.k===k&&(saved.sex||'h')===sex)actor=saved;
   }
 }catch(_){}
 const phase=pose.step==='strike'?'attack':pose.step==='prepare'?'skill':'idle';
 if(!window.Newen18161Modular?.render(c,actor,k,sex,phase,pose.u,h*.88))spr(c,im,pose.frame,dx,dy,w,h);""")
    module.write_text(source,encoding="utf-8")
    selector.write_text(sel,encoding="utf-8")
    for file in (module,selector):
        subprocess.run(["node","--check",str(file)],check=True)
    index=game/"index.html"
    page=index.read_text(encoding="utf-8")
    for file in (module,selector):
        page=re.sub(r'(assets/'+re.escape(file.name)+r')(?:\?[^"\'<> ]*)?',r'\1?v=18163hd2',page)
    index.write_text(page,encoding="utf-8")
    print("HD equipment revision 2:",len(meta["classes"]),"variants;",len(meta["skins"]),"skins;",len(names),"atlases")

if __name__ == "__main__":
    patch(sys.argv[1])
