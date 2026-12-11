from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
d=Path(__file__).parent
def one(a,b):
 global s
 assert s.count(a)==1,(s.count(a),a)
 s=s.replace(a,b,1)
one('const NewenOriginarias=(()=>{',(d/'vestidos.js').read_text()+'\nconst NewenOriginarias=(()=>{')
one("if(wardrobe){const [a,b]=pose.shoulder||pose.left;window.NewenWardrobe.back(c,wardrobe,a-4,b,rig.h*.78,wardrobeTime);}", "if(wardrobe){const [a,b]=pose.shoulder||pose.left;if(!window.NewenVestidos?.paint(c,id,wardrobe,pose,row,col,wardrobeTime,'back'))window.NewenWardrobe.back(c,wardrobe,a-4,b,rig.h*.78,wardrobeTime);}")
one("   const shield=bioLook?.bioOffhand;","   if(layer!=='back'&&layer!=='weapon'&&d.armor)window.NewenVestidos?.paint(c,id,wardrobe,pose,row,col,wardrobeTime,'armor');\n   const shield=bioLook?.bioOffhand;")
one('out.textContent=p?p.name+" · "+grades[p.g]:"Sin selección";','out.textContent=p?p.name+" · "+grades[p.g]:"Sin selección";\n   const gown=p?NewenVestidos.get(p.hero,p):null; if(gown!=null)out.textContent+=" · "+NewenVestidos.name[gown];')
Path(sys.argv[2]).write_text(s)
