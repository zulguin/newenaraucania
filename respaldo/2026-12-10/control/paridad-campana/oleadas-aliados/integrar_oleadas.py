import hashlib,json,re,sys
from pathlib import Path
from zipfile import ZipFile
base,apk,out=map(Path,sys.argv[1:])
s=base.read_text(encoding='utf-8')
assert hashlib.sha256(base.read_bytes()).hexdigest()=='ecd21908bfe3285a7321d28fab14c81fa46ff250db40689c80fbd669bf40f456'
with ZipFile(apk) as z: old=z.read("assets/public/assets/newen332_dungeons.js").decode()
defs=old.split('const DUNGEONS={',1)[1].split('const imgs=',1)[0]
themes={}
for id, body in re.findall(r"(\w+):\{(file:[^{}]+)\}",old.split("const SPRITES={",1)[1].split("const DUNGEONS",1)[0]):
    entries={k:v for k,v in re.findall(r"(\w+):'([^']+)'",body)}
    themes[id]={field:entries[k] for field,k in (("name","name"),("weapon","weapon"),("back","back"),("tone","aura"))}
assert len(themes)==10
plans={}
for key,chunk in zip(('submundo','elite'),re.split(r'\n  elite:',defs)):
    title=re.search(r"name:'([^']+)'",chunk)[1]
    stages=[]
    for name,contents in re.findall(r"name:'([^']+)', spawns:\[(.*?)\]",chunk):
        spawns=[]
        for fields in re.findall(r'{([^{}]+)}',contents):
            params={m[1]:m[2].strip("'") for m in re.finditer(r"(\w+):('[^']+'|[.\d]+)",fields)}
            spawns.append(dict(key=params['key'],count=int(params['count']),tier=int(params['tier']),hp=float(params['hp']),damage=float(params['dmg'])))
        stages.append(dict(name=name,spawns=spawns))
    assert len(stages)==3
    plans['dungeon-'+key]=dict(title=title,stages=stages)
def one(a,b):
    global s
    assert s.count(a)==1,(a[:115],s.count(a))
    s=s.replace(a,b,1)
point='gm(Gi,Mm,dA.seed);em(Gi,we,dA.seed);wQ(Gi);'
runtime=Path(__file__).with_name("waves-runtime.js").read_text()
one(point,'const wavePlans='+json.dumps(plans,ensure_ascii=False,separators=(',',':'))+';\nconst waveThemes='+json.dumps(themes,ensure_ascii=False,separators=(',',':'))+';\n'+runtime+'\n'+point+'waveExtend(Gi);')
one('function PR(t,A){if(t.topo)', 'function PR(t,A){if(t.n.oldWave!=null){const r=waveRun;t.eligible=r?.dest===JA&&r.stage===t.n.oldWave&&r.hero===Pt().id&&(!t.n.waveSummoner||t.waveAppeared);if(t.eligible&&!t.waveScaled){t.waveScaled=true;t.hp=t.maxHp=Math.round(t.maxHp*(t.n.waveSummoner?1:waveDifficulty[r.difficulty].hp));}return}if(t.topo)')
one('it&&hK(),roseTick(),castleTick(),cerbTick(),topoTick();','it&&hK(),roseTick(),castleTick(),cerbTick(),topoTick(),waveTick();')
one('if(!t||pachaDialog?.open||castleDialog?.open)return!1;if(t===castleMap)', 'if(!t||pachaDialog?.open||castleDialog?.open||waveDialog?.open)return!1;if(waveRun?.dest===JA&&Zt?.id==="exit")return waveFinish(false);if(wavePlans[t])return wavePortal(t);if(t===castleMap)')
one('if(!Gi.has(t))return!1;if(t===castleMap', 'if(!Gi.has(t))return!1;if(wavePlans[t]&&!wavePass)return Pe("Entra por el portal del subsuelo."),false;if(t===castleMap')
one('if(t.topo){ee(t);t.down=pA;', 'if(t.n.oldWave!=null){ee(t);t.down=pA;_e.add(t.n.id);return waveDrop(t)}if(t.topo){ee(t);t.down=pA;')
one('return{topoOre:', '''return{waveAward:item=>{
     i.waveLootSerial=(Number(i.waveLootSerial)||0)+1;
     return G([{id:"n332-drop:"+i.waveLootSerial,...item}]);
 },waveWins:(key,difficulty,increment=false)=>{
     if(!["submundo","elite"].includes(key)||!["normal","hard","inferno"].includes(difficulty))return 0;
     const id=key+":"+difficulty;
     i.n332Clears??={};const count=Number(i.n332Clears[id])||0;
     if(increment){i.n332Clears[id]=count+1;a();return count+1;}return count;
 },topoOre:''')
one('if(!Qi||!ht||DE||ui||!q("practiceSetup").hidden)return;', 'if(!Qi||!ht||DE||ui||waveDialog?.open||!q("practiceSetup").hidden)return;')
one('t.siege?Math.max(3,Math.round(M.damage*.4)):M.damage', 't.siege?Math.max(3,Math.round(M.damage*.4)):t.n.oldWave!=null?Math.max(1,Math.round(M.damage*t.n.oldWaveDamage*(waveDifficulty[waveRun?.difficulty]?.damage||1))):M.damage')
one('if(it){sh(!1);return}if(t.siege){fA=100,Wg(', 'if(it){sh(!1);return}if(t.n.oldWave!=null&&waveRun?.dest===JA){fA=100;waveFinish(false);return}if(t.siege){fA=100,Wg(')
one('I=new Set(["cerb_pet_art",','I=new Set(["cerb_pet_art",...wavePlans[t]?waveGuardSpecs.map(x=>x.from):[],')
one('cerbWorld(m);topoBuildNPC(m);','cerbWorld(m);topoBuildNPC(m);waveBuildAllies(m);')
one('testTopo:()=>','testWave:waveState,testWaveWins:(variant,diff)=>dA.waveWins(variant,diff),testTopo:()=>')
with out.open('x',encoding='utf-8') as f:f.write(s)
print(hashlib.sha256(out.read_bytes()).hexdigest())
