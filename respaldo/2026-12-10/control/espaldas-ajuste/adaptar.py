from pathlib import Path
import sys,hashlib
src=Path(sys.argv[1]);dst=Path(sys.argv[2]);qa="--qa" in sys.argv[3:]
raw=src.read_bytes()
if not qa:assert hashlib.sha256(raw).hexdigest()=="99630e64b002e9c96e8d05344d4c0754b2f1de796e17c9296122d46adaef971c"
s=raw.decode()
def edit(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
# Retain the original wing outline; refine layers within the same feathered silhouette.
base=Path(__file__).with_name("alas-refinadas.js").read_text()
p=base.index(' if(id==="phantom-wings"){')
where=base.index(' if(id==="phantom-royal"){',p)
start=s.index(' if(id==="phantom-wings"){');end=s.index(' if(id==="phantom-royal"){',start)
s=s[:start]+base[p:where]+s[end:]
edit('y:Math.max(93,Math.min(146,shoulder+15)),spread,away,axial,diagonal,shoulder,torsoX};',
     'y:Math.max(93,Math.min(146,shoulder+15)),spread,away,axial,diagonal,shoulder,torsoX,phantomRig:{id:A,width,withArmor:!!(armor||s.armor)}};')
edit('const phantomStyles=new Set(["phantom-pvp","phantom-wings","phantom-royal"]);','''const phantomStyles=new Set(["phantom-pvp","phantom-wings","phantom-royal"]);
const phantomSillas={
  originario_h:{pitch:1.03,span:1.02,y:0,root:9,hem:1.00},
  originario_f:{pitch:.98,span:.94,y:-2,root:7,hem:.94},
  colono_h:{pitch:1,span:1.04,y:1,root:12,hem:.99},
  colono_f:{pitch:.98,span:.92,y:-3,root:9,hem:.93}
};
let phantomFitLast=null;
function phantomFit(id,angle,anchor,mounted){
 const {id:hero="m_h",width=105,withArmor=false}=anchor?.phantomRig||{};
 const family=/^(english|spanish|french|dutch|italian)_/.test(hero)?"colono":"originario";
 const key=family+(hero.endsWith("_f")?"_f":"_h"),style=phantomSillas[key];
 const z=Math.max(.91,Math.min(1.10,width/105)),m=mounted?.84:1;
 const flank=angle!=="front"&&angle!=="back",side=anchor?.away??1;
 const x=(anchor?.torsoX??128)+(flank?side*(style.root+(withArmor?3:0)+(id==="phantom-pvp"?20:id==="phantom-wings"?1:-5)):0);
 const y=Math.max(76,Math.min(148,(anchor?.shoulder??105)+style.y+(id==="phantom-pvp"?8:id==="phantom-royal"?3:4)-(withArmor?3:0)));
 const sx=m*style.span*(id==="phantom-royal"?.96:1)*Math.sqrt(z)*(withArmor?1.04:1);
 const sy=m*style.pitch*(id==="phantom-royal"?style.hem:1);
 return {x,y,sx,sy,key,hero,side,flank,withArmor,width};
}''')
edit('const flank=angle==="left"||angle==="right"||angle==="game"||angle.startsWith("diagonal");\n const side=angle==="left"?-1:angle==="right"?1:anchor?.away??-face;','const fit=phantomFit(id,angle,anchor,mounted),{flank,side}=fit;\n phantomFitLast={...fit,id,angle,shoulder:anchor?.shoulder??105};')
edit('const x=anchor?.torsoX??128,y=Math.max(87,Math.min(148,(anchor?.shoulder??110)+5));\n c.save();c.translate(x+(flank?side*(id==="phantom-royal"?36:24):0),y);\n c.globalAlpha*=mounted?.57:1;\n const scale=mounted?.84:1;c.scale(scale,scale);c.lineJoin="round";c.lineCap="round";','c.save();c.translate(fit.x,fit.y);\n c.globalAlpha*=mounted?.57:1;\n c.scale(fit.sx,fit.sy);c.lineJoin="round";c.lineCap="round";')
edit('c.translate(flank?side*16:17,1);c.rotate(flank?side*-.065:-.036);\n  const d=9*sway, w=flank?57:62;','''c.scale(flank?side:1,1);c.translate(flank?10:2,1);c.rotate(flank?-.045:-.026);
  const d=9*sway, w=flank?51:61;''')
edit('const shape=[["moveTo",-37,-13],["quadraticCurveTo",1,-3,35,-12],["bezierCurveTo",31,25,w+d,101,w+13+d,160],["bezierCurveTo",41+d,154,26+d,188,4+d,170],["bezierCurveTo",-16+d,158,-30+d,180,-54+d,170],["bezierCurveTo",-46+d,93,-34,45,-37,-13]];',
'''const shape=[["moveTo",-21,-9],["quadraticCurveTo",0,1,24,-12],["bezierCurveTo",28,25,w+d,101,w+16+d,155],["bezierCurveTo",43+d,153,29+d,180,9+d,168],["bezierCurveTo",-4+d,158,flank?-6+d:-29+d,179,flank?-23+d:-54+d,165],["bezierCurveTo",flank?-23:-38,87,-19,40,-21,-9]];''')
edit('phantomStar(c,-33,-10,6);phantomStar(c,32,-10,6);','phantomStar(c,-18,-8,4);phantomStar(c,22,-10,4);')
edit('c.moveTo(-37,-13);c.quadraticCurveTo(1,11,35,-12);','c.moveTo(-21,-9);c.quadraticCurveTo(1,9,24,-12);')
if qa:
 edit('testPhantomLive:()=>','''testEspaldaAjustada:async ({hero,id,angle,armor,frame=0,showWeapon=true})=>{
  if(le!==hero){ai=hero;if(!await Er())return null;}
  const c=document.createElement("canvas");c.width=512;c.height=640;
  phantomFitLast=null;
  const before={...bioEquipped};
  const ctx=c.getContext("2d");ctx.scale(2,2);
  xn(ctx,{row:frame?1:0,col:frame,face:angle==="left"?-1:1,t:.79+frame*.08,options:{angle,armor:armor?"gear":"base",aura:id,back:"none",slots:{...ii,armor,weapon:showWeapon}}});
  return {image:c.toDataURL(),fit:phantomFitLast,unchanged:JSON.stringify(before)===JSON.stringify(bioEquipped)};
 },testPhantomLive:()=>''')
dst.write_text(s)
