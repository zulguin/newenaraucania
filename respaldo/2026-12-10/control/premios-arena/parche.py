from pathlib import Path
from hashlib import sha256
import sys
src,dest=map(Path,sys.argv[1:3]);b=src.read_bytes()
assert sha256(b).hexdigest()=="1533074ddc4b6e0af6372cb8b0663a23a36dd937e29827eaf0e8197c3a6d6414"
s=b.decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
d=Path(__file__).parent
one('content="newen-arenas-317.18.370"','content="newen-premios-arena-prueba"')
one('var hS=GB(',d.joinpath("premios.js").read_text()+"\n"+d.joinpath("espectros.js").read_text()+"\n"+d.joinpath("juego.js").read_text()+"\narenaPrizeMounts();var hS=GB(")
one('id="practiceFight" type="button">Jugar contra bots</button>','id="practiceFight" type="button">Jugar contra bots</button><button id="arenaPrizeMenu" type="button">🎫 Premios</button>')
one('<dialog id="newenDailyBoard"',d.joinpath("tienda.html").read_text()+'\n<dialog id="newenDailyBoard"')
one('id="practiceExit" type="button">Salir</button>','id="practiceExit" type="button">Salir</button><button id="arenaPrizeResult" type="button" hidden>🎫 Premios</button>')
one('function wK(){q("practiceMenu").onclick=mS,','function wK(){q("arenaPrizeMenu").onclick=arenaPrizeOpen;q("arenaPrizeResult").onclick=arenaPrizeOpen;q("practiceMenu").onclick=mS,')
one('remoteSeats:t.remoteSeats}}function uK','remoteSeats:t.remoteSeats,onlinePractice:r||Object.hasOwn(t,"remoteSeats")}}function uK')
one('q("practiceAgain").hidden=!0,q("practiceHud").hidden=!1','q("practiceAgain").hidden=!0,q("arenaPrizeResult").hidden=!0,q("practiceHud").hidden=!1')
one('q("message").textContent=q("practiceResult").textContent}}function pk()', 'q("arenaPrizeResult").hidden=!1,q("practiceResult").textContent+=arenaPrizeRound(eA),q("message").textContent=q("practiceResult").textContent}}function pk()')
one('let A=(await Lg(t.skin)).clone();A.generateMipmaps=', 'let A=arenaPrizeTintMount((await Lg(t.skin)).clone(),t);A.generateMipmaps=')
one('function bS(t){if(t==="n267RoyalHorse")','function bS(t){if(arenaPremios.by(t)?.kind==="mount")return arenaPrizeOwned(t);if(t==="n267RoyalHorse")')
one('return spec&&al(spec.src)?.naturalWidth?{...spec,id:row.id,model:row.model,image:al(spec.src)}:null;', 'return arenaPrizeWeapon(row,spec&&al(spec.src)?.naturalWidth?{...spec,id:row.id,model:row.model,image:al(spec.src)}:null);')
one('function Ug(t){return vd[typeof t=="string"?t:t?.id]||_d}', 'function Ug(t){return vd[typeof t=="string"?t:t?.arenaBase||t?.id]||_d}')
# QA functions do not ship in the arena candidate.
if '--qa' in sys.argv[3:]:
 one('var da=false','var da=new URLSearchParams(location.search).has("test")')
 one('testArenaBio:(op)=>{','''testArenaPrizes:(op,arg)=>{
 if(op==="seed"){const store=arenaPremios.load($i);$i.setItem("newen:arena:practica-premios:v1",JSON.stringify({...store,balance:arg}));}
 if(op==="finish"&&eA&&!eA.outcome)Ik(arg);
 if(op==="settleAgain"&&eA)arenaPrizeRound(eA);
 if(op==="mountState")return {id:Bi().id,texture:Hg?.image instanceof HTMLCanvasElement,mode:pe.mode};
 return arenaPremios.load($i);
 },testArenaBio:(op)=>{''')
dest.write_bytes(s.encode())
