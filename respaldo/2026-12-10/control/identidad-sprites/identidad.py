"""Use a faithful in-game rendering for both the full sprite and the portrait; presentation only."""
from pathlib import Path
import hashlib,sys
src=Path(sys.argv[1]);dst=Path(sys.argv[2])
raw=src.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="6b02d3592dd57b7e2a30f4e2564474475802f59a2514027443260a5c550d3c9b"
s=raw.decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:115],s.count(a))
 s=s.replace(a,b,1)
one('<canvas id="entryCharacter" width="320" height="320" role="img" aria-label="Vista del personaje seleccionado"></canvas>',
'''<div class="entryIdentityStudy">
<canvas id="entryCharacter" width="320" height="320" role="img" aria-label="Vista del personaje seleccionado"></canvas>
<div class="entryIdentityPortrait"><canvas width="144" height="156" id="entryPortrait" role="img" aria-label="Retrato del mismo personaje"></canvas><span>RETRATO</span></div>
</div>''')
one('.entryHeroFigure{position:relative;', '''.entryIdentityStudy{display:flex;align-items:center;justify-content:center;gap:clamp(2px,1.1vw,14px)}
.entryIdentityPortrait{display:grid;justify-items:center;gap:4px;flex:0 0 auto}
#entryPortrait{display:block;width:clamp(57px,13dvh,100px);height:auto;border:1px solid #cbb184a0;border-radius:9px;box-shadow:0 7px 18px #02080ba8;background:#102726}
.entryIdentityPortrait span{font:700 8px system-ui;letter-spacing:.16em;color:#eedab4}
.entryHeroFigure{position:relative;''')
one('let p={weapon:!0,armor:g,back:!1},I={armor:g,back:g};','let p={weapon:!!g,armor:g,back:!1},I={armor:g,back:g};')
one('id="entryGearNote">Solo vista previa','id="entryGearNote">Ropa base, sin equipo visible')
one('function Hp({heroes:', '''function dibujarRetratoNewen(render,out,side){
 const c=document.createElement("canvas");c.width=c.height=320;render(c,0,false);
 const src=c.getContext("2d").getImageData(0,0,320,320).data;
 let top=20;for(let y=0;y<155;y++){let n=0;for(let x=85;x<235;x++)if(src[(y*320+x)*4+3]>115)n++;if(n>=8){top=y;break}}
 let mean=0,n=0;for(let y=top+13;y<top+53;y++)for(let x=95;x<224;x++)if(src[(y*320+x)*4+3]>170){mean+=x;n++}
 const center=Math.min(189,Math.max(132,n?mean/n:160)),g=out.getContext("2d"),w=out.width,h=out.height;
 const ink=g.createRadialGradient(w*.42,h*.37,4,w*.5,h*.47,h*.70);
 for(const [f,cl] of (side==="europe"?[[0,"#775746"],[.63,"#333143"],[1,"#0f1825"]]:[[0,"#61744c"],[.62,"#243e35"],[1,"#101f23"]]))ink.addColorStop(f,cl);
 g.fillStyle=ink;g.fillRect(0,0,w,h);
 g.strokeStyle=side==="europe"?"#f4c88961":"#cad3a45e";g.lineWidth=1;g.beginPath();g.ellipse(w*.5,h*.42,w*.43,h*.39,0,0,Math.PI*2);g.stroke();
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";
 g.drawImage(c,center-62,Math.max(0,top-8),124,135,0,0,w,h);
 const glaze=g.createLinearGradient(0,h*.73,0,h);glaze.addColorStop(0,"#101b2500");glaze.addColorStop(1,"#101b257c");
 g.fillStyle=glaze;g.fillRect(0,h*.73,w,h*.27);
}
function Hp({heroes:''')
one('d.dataset.outfit=m?"advanced":"base",w()',
    'd.dataset.outfit=m?"advanced":"base",Le("entryGearNote").textContent=m?"Vista previa de progresión":"Ropa base, sin equipo visible",w()')
one('let X=++y;L=null,G.getContext("2d").clearRect(0,0,G.width,G.height),d.setAttribute("aria-busy","true")',
    'let X=++y,P=Le("entryPortrait");L=null,G.getContext("2d").clearRect(0,0,G.width,G.height),P.getContext("2d").clearRect(0,0,P.width,P.height),P.setAttribute("aria-label","Retrato del mismo personaje"),d.setAttribute("aria-busy","true")')
one('Z&&(d.dataset.character=f),w(),x||(x=setInterval(w,145))',
    'Z&&(d.dataset.character=f,dibujarRetratoNewen(Z,P,sl(f)?"europe":"america"),P.setAttribute("aria-label","Retrato de "+MA+" a partir del sprite")),w(),x||(x=setInterval(w,145))')
dst.write_bytes(s.encode())
