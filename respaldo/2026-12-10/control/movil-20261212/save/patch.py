from pathlib import Path
import sys

src,dst=map(Path,sys.argv[1:])
s=src.read_text()
def replace(old,new):
    global s
    if s.count(old)!=1: raise ValueError(f'Expected unique anchor: {old[:110]} ({s.count(old)})')
    s=s.replace(old,new,1)

replace('ACTIVE="newen-25d-perfil-recuperado-v1";',
        'ACTIVE="newen-25d-perfil-recuperado-v1", LAST="newen-25d-perfil-principal-v1", NORMAL="2.5d";')
replace('    const previous=valid(reg?.active)?read(s,"newen_character_v1_"+reg.active):null;\n','')
replace('    if(legacy&&legacy!==previous&&!found.some(x=>x.raw===legacy)){',
        '    if(legacy&&!found.some(x=>x.raw===legacy)){')
replace('''    // The tab may stay on a recovered copy even if original sources later disappear.
    const id=read(tab,ACTIVE);
    if(valid(id)&&!found.some(x=>x.id===id)){
      const x=summary(id,parse(read(s,ROOT+id+"/base"))?.raw); if(x)found.push(x);
    }
    return found;
  }
  function base(s,id){
    if(!valid(id))return null;
    const st=parse(read(s,ROOT+id+"/base"));
    if(st?.schema!==1||!st.events||!st.entry||!summary(id,st.raw)?.hero)return null;
    return st;
  }''','''    // A profile remains selectable even if the original registry is missing.
    for(const id of recovered(s)){
      if(found.some(x=>x.id===id))continue;
      const x=summary(id,base(s,id)?.raw); if(x)found.push(x);
    }
    const id=activeId(s,tab);
    return found.sort((a,b)=>Number(b.id===id)-Number(a.id===id));
  }
  function base(s,id){
    if(!valid(id))return null;
    const st=parse(read(s,ROOT+id+"/base")), rec=summary(id,st?.raw);
    if(st?.schema!==1||number(st.events?.seed,null)===null||!rec?.hero||st.entry?.hero!==rec.hero)return null;
    return st;
  }
  function recovered(s) {
    const found=[];
    try {
      for(let i=0;i<s.length&&found.length<250;i++){
        const k=s.key(i);
        if(typeof k!=="string"||!k.startsWith(ROOT)||!k.endsWith("/base"))continue;
        const id=k.slice(ROOT.length,-5);
        if(base(s,id))found.push(id);
      }
    } catch {}
    return found;
  }
  function activeId(s,tab) {
    const saved=read(s,LAST);
    if(saved!==null)return saved!==NORMAL&&base(s,saved)?saved:null;
    const previous=read(tab,ACTIVE);
    if(base(s,previous))return previous;
    const candidates=recovered(s);
    // Older builds lost the tab pointer on app restart. Recover an unambiguous
    // previously selected copy only; never guess among multiple old profiles.
    return candidates.length===1?candidates[0]:null;
  }
  function setActive(s,tab,id){
    s.setItem(LAST,id);
    if(s.getItem(LAST)!==id)throw Error("No se pudo guardar la elección principal.");
    try {
      if(id===NORMAL)tab?.removeItem(ACTIVE);
      else tab?.setItem(ACTIVE,id);
    } catch {}
  }
  function principal(s,tab){
    const id=activeId(s,tab), first=base(s,id);
    if(first){
      const rec=summary(id,first.raw);
      const saved=parse(read(s,ROOT+id+"/datos/"+EVENTS));
      const level=number(saved?.level,rec.level);
      return {hero:rec.hero,name:rec.name,level:level>0?Math.min(100,level):rec.level};
    }
    const native=parse(read(s,EVENTS)), entry=parse(read(s,ENTRY));
    if(!entry?.hero||number(native?.seed,null)===null||!Number.isSafeInteger(native.level)||native.level<1)return null;
    return {hero:entry.hero,name:null,level:Math.min(100,native.level)};
  }''')
replace('    const id=read(tab,ACTIVE), first=base(s,id);',
        '    const id=activeId(s,tab), first=base(s,id);')
replace('    const options=slots(s,tab), active=read(tab,ACTIVE);',
        '    const options=slots(s,tab), active=activeId(s,tab);')
replace('    const position=doc.getElementById("entryResume");',
        '    const position=doc.getElementById("entrySaved")||doc.getElementById("entryResume");')
replace('''try{copy(s,record);tab.setItem(ACTIVE,record.id);location.reload()}''',
        '''try{copy(s,record);setActive(s,tab,record.id);location.reload()}''')
replace('''try{tab.removeItem(ACTIVE);location.reload()}''',
        '''try{setActive(s,tab,NORMAL);location.reload()}''')
replace('  return {storage,installMenu};','''  function readMenuProfile(s,tab){return parse(base(s,activeId(s,tab))?.raw)?.P??null;}
  return {storage,installMenu,principal,readMenuProfile};''')
replace('#entryPlay,#entryResume{width:', '''#entrySaved[hidden]{display:none}
#entrySaved{display:grid;gap:6px;margin:0 0 14px;padding:10px;border:1px solid #dfbf77;border-radius:11px;background:#172b23;color:#fff0c6}
#entrySaved small{display:block;color:#ead497;font-weight:700}
#entrySaved strong{display:block;overflow-wrap:anywhere}
#entryContinue{min-height:44px;cursor:pointer;border:1px solid #dfbf77;border-radius:7px;background:#e4c586;color:#241d16;font-weight:800;padding:6px 11px;text-align:center}
#entryContinue:disabled{opacity:.62;cursor:wait}
#newenClassicRecovery{position:relative;z-index:2}
#newenClassicRecovery summary{cursor:pointer;min-height:38px;line-height:38px}
#newenClassicRecovery :is(button,select){min-height:40px}
#entryPlay,#entryResume{width:''')
replace('''function Hp({heroes:t,art:A,storage:e,previewHero:i,onEnter:a,onOpen:o})''',
        '''function Hp({heroes:t,art:A,storage:e,previewHero:i,onEnter:a,onOpen:o,principal:loadedMain})''')
replace('''return l.onclick=async()=>{if(Q)return;Q=!0,l.disabled=!0,E.disabled=!0,g.disabled=!0;''',
'''const head=s.querySelector(".entryPanelHead"), savedCard=document.createElement("section");
savedCard.id="entrySaved";savedCard.hidden=true;savedCard.setAttribute("aria-label","Partida principal");
const savedLabel=document.createElement("small"), savedTitle=document.createElement("strong"), savedGo=document.createElement("button");
savedLabel.textContent="Partida principal";savedGo.id="entryContinue";savedGo.type="button";savedGo.textContent="Continuar partida";
savedCard.append(savedLabel,savedTitle,savedGo);head.before(savedCard);
const savedMain=t.some(([id])=>id===loadedMain?.hero)?loadedMain:null;
async function startEntry(resuming=false){if(Q)return;Q=!0,l.disabled=!0,E.disabled=!0,g.disabled=!0;savedGo.disabled=true;''')
replace('''X=H(f,I,t.find(([id])=>id===I)?.[1],m);''',
        '''X=resuming?{wait:Promise.resolve(),commit:()=>{}}:H(f,I,t.find(([id])=>id===I)?.[1],m);''')
replace('''l.disabled=!1,E.disabled=!1,g.disabled=!1;for(let MA of h)MA.disabled=!1}},g.onclick''',
        '''l.disabled=!1,E.disabled=!1,g.disabled=!1;savedGo.disabled=false;for(let MA of h)MA.disabled=!1}}
savedGo.onclick=()=>{if(Q)return;if(B){O();return}if(savedMain){F(savedMain.hero);startEntry(true)}};
return l.onclick=()=>startEntry(false),g.onclick''')
replace('''open({hero:f="",returning:X=!1}={}){f&&t.some(([MA])=>MA===f)&&(I=f),B=X,''',
'''open({hero:f="",returning:X=!1,level:liveLevel}={}){const main=X&&t.some(([id])=>id===f)?{hero:f,name:f===savedMain?.hero?savedMain?.name:null,level:liveLevel}:savedMain;savedCard.hidden=!main;
const heading=head.querySelector("h2");if(heading)heading.textContent=main?"Explora otros personajes":"Elige tu origen";
if(main)savedTitle.textContent=(main.name||t.find(([id])=>id===main.hero)?.[1]||"Personaje")+(Number.isSafeInteger(main.level)?" · Nv. "+main.level:"");
const next=f||main?.hero;next&&t.some(([MA])=>MA===next)&&(I=next),
B=X,''')
replace('''g.hidden=!X,s.hidden=!1''','''g.hidden=!X||!!main,s.hidden=!1''')
replace('''M.textContent="",F(I),S(),o?.(),l.focus({preventScroll:!0}),c&&D()''',
        '''M.textContent="",F(I),S(),o?.(),(main?savedGo:l).focus({preventScroll:!0}),c&&D()''')
replace('''storage:$i,previewHero:spriteActualSelector,onOpen:''',
        '''storage:$i,previewHero:spriteActualSelector,principal:(()=>{try{return NewenRecuperacion.principal(window.localStorage,window.sessionStorage)}catch{return null}})(),onOpen:''')
replace('''yo.open({hero:Pt().id,returning:!0})''',
        '''yo.open({hero:Pt().id,returning:!0,level:Lo().level})''')
dst.write_text(s)
