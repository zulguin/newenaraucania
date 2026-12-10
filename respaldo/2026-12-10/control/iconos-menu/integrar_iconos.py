from pathlib import Path
import sys,json,hashlib
base,out=map(Path,sys.argv[1:]);raw=base.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="954a1677aa894f6768df523bb85657f9c5a07d1afe8fc1a9dad076c49da41528"
s=raw.decode();symbols=json.loads(Path(__file__).with_name("iconos.json").read_text())
def one(a,b):
    global s
    assert s.count(a)==1,(a[:90],s.count(a))
    s=s.replace(a,b,1)
def svg(key):
    return '<svg class="menuGlyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+symbols[key]+'</svg>'
one('gd=t=>{let A=kt("span","skinGlyph");return A.innerHTML=Vn(t),A}',
    'menuIconos='+json.dumps({k:svg(k) for k in symbols},ensure_ascii=False,separators=(',',':'))+',gd=t=>{let A=kt("span","skinGlyph");A.setAttribute("aria-hidden","true");return A.innerHTML=t.startsWith("menu:")?menuIconos[t.slice(5)]||Vn("star"):Vn(t),A}')
one('JQ=[["person","Personaje","club"],["loot","Inventario","travel"],["skins","Skins","raven"],["mounts","Monturas","mount"],["titles","T\\xEDtulos","star"],["achievements","Logros","earth"]]',
    'JQ=[["person","Personaje","menu:personaje"],["loot","Inventario","menu:mochila"],["skins","Skins","menu:ropaje"],["mounts","Monturas","menu:montura"],["titles","T\\xEDtulos","menu:titulo"],["achievements","Logros","menu:medalla"]]')
one('Md=[["all","Todos","swap"],["armor","Vestimenta","blade"],["weapon","Arma","shot"],["back","Espalda","raven"],["aura","Aura","fire"]]',
    'Md=[["all","Todos","menu:cuadricula"],["armor","Vestimenta","menu:ropaje"],["weapon","Arma","menu:espada"],["back","Espalda","menu:ala"],["aura","Aura","menu:aura"]]')
for old,label,key in [
 ('<button id="menu" type="button" aria-expanded="false">Mapas</button>','Mapas','mapa'),
 ('<button id="wardrobe" type="button" aria-expanded="false">Equipo</button>','Equipo','mochila'),
 ('<button id="newenDailyMaps" type="button">Ranking mundial</button>','Ranking mundial','trofeo'),
 ('<button id="practiceMenu" class="practiceEntry" type="button">Arenas 1v1 · 3v3 · 5v5</button>','Arenas 1v1 · 3v3 · 5v5','espada'),
 ('<button id="apply">Viajar</button>','Viajar','viaje'),
 ('<button id="skinSave" type="button">Guardar</button>','Guardar','guardar'),
 ('<summary>Música ambiental</summary>','Música ambiental','musica'),
 ('<summary>Gráficos y rendimiento</summary>','Gráficos y rendimiento','ajustes'),
 ]:
    one(old,old.replace('>'+label+'<','>'+svg(key)+'<span>'+label+'</span><'))
one('</head>','''<style id="newen-menu-iconos">
.menuGlyph{display:inline-block;width:1.28em;height:1.28em;flex:none;vertical-align:middle;color:#efc881}
#skinMainTabs .menuGlyph,#skinFilters .menuGlyph{width:18px;height:18px}
#skinMainTabs button[aria-pressed=true] .menuGlyph,#skinFilters button[aria-pressed=true] .menuGlyph{color:#fff0c8}
:is(#menu,#wardrobe,#newenDailyMaps,#practiceMenu,#apply,#skinSave)>.menuGlyph{margin-right:4px}
:is(#zoneAudioPanel,#graphicsOptions)>summary>.menuGlyph{margin-right:5px}
@media (orientation:landscape) and (max-height:550px) and (max-width:1100px) {
  body:not(.gallery):not(.practiceActive) :is(#menu,#wardrobe){width:73px;min-width:73px;padding:5px 3px}
  body:not(.gallery):not(.practiceActive) #wardrobe{right:calc(var(--hud-der) + 77px)}
  :is(#skinMainTabs,#skinFilters) button{min-height:40px}
  :is(#skinMainTabs,#skinFilters) .menuGlyph{width:16px;height:16px}
}
</style></head>''')
one('content="integrada-relieve-corcel-oleadas-triton-camaras-hud-317.18.366"', 'content="newen-integrada-iconos-hud-camaras-317.18.367"')
with out.open("xb") as f:f.write(s.encode())
print(hashlib.sha256(out.read_bytes()).hexdigest())
