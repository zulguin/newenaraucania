from pathlib import Path
import sys,hashlib
base,out=map(Path,sys.argv[1:]);raw=base.read_bytes();s=raw.decode()
assert hashlib.sha256(raw).hexdigest()=='1c10575c6b06409a1ad8fed8ca6d3698c73502b6f452fd79d83cd24b467facfc'
def one(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:170])
    s=s.replace(a,b,1)
style=Path(__file__).with_name("hud.css").read_text()
one('</head>','<style id="newenHudTactil">'+style+'</style></head>')
one('const opcionPlanos=new URLSearchParams(location.search).get("planos")==="1";', '''const keyPlanos="newen-planos-breves-v1";
let opcionPlanos=true;
try{opcionPlanos=localStorage.getItem(keyPlanos)!=="0"}catch{}
const selectorPlanos=document.getElementById("newenPlanosOn");
selectorPlanos.checked=opcionPlanos;
selectorPlanos.addEventListener("change",()=>{
 opcionPlanos=selectorPlanos.checked;
 try{localStorage.setItem(keyPlanos,opcionPlanos?"1":"0")}catch{}
});
const botonMini=document.getElementById("mini");
const activarMapa=()=>{const btn=document.getElementById("menu");if(btn&&btn.getClientRects().length&&getComputedStyle(btn).visibility==="visible")btn.click();};
botonMini.addEventListener("click",activarMapa);
botonMini.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();activarMapa()}});
''')
one('function sp(){ut.aspect=innerWidth/innerHeight,ut.updateProjectionMatrix(),ho.setSize(innerWidth,innerHeight),ho.setPixelRatio(Math.min(devicePixelRatio,tt<40?1:1.35))}', 'function sp(){const w=document.documentElement.clientWidth||innerWidth,h=document.documentElement.clientHeight||innerHeight;ut.aspect=w/h,ut.updateProjectionMatrix(),ho.setSize(w,h,false),ho.setPixelRatio(Math.min(devicePixelRatio,tt<40?1:1.35))}')
one('id="mini" width="288" height="174" aria-label="Minimapa de rutas"', 'id="mini" width="288" height="174" role="button" tabindex="0" aria-label="Abrir mapa de rutas"')
one('<summary>Gráficos y rendimiento</summary>', '<summary>Gráficos y rendimiento</summary><label class="ajustePlanos"><input id="newenPlanosOn" type="checkbox" checked> Planos breves en exploración y combate</label>')
one('content="integrada-relieve-corcel-oleadas-triton-sobre-317.18.364"', 'content="integrada-relieve-corcel-oleadas-triton-camaras-hud-317.18.366"')
with out.open('xb') as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())
