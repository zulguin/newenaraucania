#!/usr/bin/env python3
"""Clean Windows runner: install old official .378 then overinstall .654 and .693 (no uninstall)."""
import argparse, hashlib,json,os,subprocess,time,urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright
OLD_SHA='d5b5d117f2d4d667cccc1feb1405c0464e962b54fa757d1b28c774c92da976ce'
PREVIOUS_QA_SHA='404ccf58193c96c4803dec797ef4b23a15cb888d38198d78c77dc211a2227051'
PREVIOUS_PCK_SHA='53dbf4a3fe5779e49f330ab6003f0ee9a38a48f189571105f9152ecd65028da4'
PCK_SHA='e28e711f59fa1e65947e7821510504a724c284793e0c45eb6408c54a0fa0af3b'
KEY='newenaraucania.survival3d.browser-save.v1.f0.h00'
PRESENT='newenaraucania.survival3d.browser-save.v1.presentation'
CLASSIC_ENTRY='newen25d-entry-v1'
CLASSIC_EVENTS='newen-25d-rutas-eventos-20261208-v1'
def sha(p):
    with open(p,'rb')as f:return hashlib.file_digest(f,'sha256').hexdigest()
def install(p):
    # Run with fresh runner, same NSIS per-user install path. No uninstall command.
    cmd=[str(p.resolve()),'/S']
    r=subprocess.run(cmd,timeout=240);assert r.returncode==0
def exe_path():
    root=Path(os.environ['LOCALAPPDATA'])/'Programs'/'Newen Araucania'
    p=root/'Newen Araucania.exe'
    assert p.is_file(),f'Expected original NSIS per-user path missing: {p}'
    return p
def cdp(p,port):
    for i in range(90):
        try:
            with urllib.request.urlopen('http://127.0.0.1:'+str(port)+'/json/version',timeout=2)as r:assert r.status==200
            return p.chromium.connect_over_cdp('http://127.0.0.1:'+str(port))
        except Exception:
            time.sleep(1)
    raise AssertionError('No Electron CDP endpoint')
def launch(exe,port):
    return subprocess.Popen([str(exe),'--remote-debugging-port='+str(port),'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking'],cwd=exe.parent)
def get_page(browser):
    for _ in range(60):
        for c in browser.contexts:
            for page in c.pages:
                if page.url.lower().startswith('file:') and page.url.endswith('/web/index.html'):return page
        time.sleep(1)
    raise AssertionError('No original file-scheme game page')
def close(browser,proc):
    # Browser.close shuts the app, ensuring old storage is persisted before upgrade.
    try:browser.new_browser_cdp_session().send('Browser.close')
    except Exception:pass
    try:proc.wait(timeout=30)
    except subprocess.TimeoutExpired:
        # Only the test process started on this isolated CI runner.
        subprocess.run(['taskkill','/PID',str(proc.pid),'/T','/F'],capture_output=True,check=False)
        proc.wait(timeout=20)
def norm(v):
    d=json.loads(v);d.pop('_newen_web_revision',None);return d
def fields(v):
    d=json.loads(v)
    return {k:d[k] for k in ('nick','hero','xp','coins','gear','skin','weapon','equipment_ledger','bag541','paths','mount')}
def read_slot(page):
    return page.evaluate('(k)=>localStorage.getItem(k)',KEY)
def click_logical(page,x,y):
    box=page.locator('canvas').first.bounding_box()
    assert box is not None
    scale=min(box['width']/1152,box['height']/648)
    ox=box['x']+(box['width']-1152*scale)/2
    oy=box['y']+(box['height']-648*scale)/2
    page.mouse.click(ox+x*scale,oy+y*scale)
def actual_continue(page, expected, label, out):
    """Drive the existing character through the real game Continue control and require a verified web write."""
    before=read_slot(page);assert fields(before)==expected, label
    revision=json.loads(before)['_newen_web_revision']
    page.bring_to_front()
    page.locator('canvas').first.focus()
    # VIGS can absorb the first Enter while its noninteractive startup card fades.
    # Retry boundedly only while that exact saved hero has not committed a newer revision.
    page.wait_for_timeout(5500)
    print(label+'_CANVAS_START',page.evaluate("({width:innerWidth,height:innerHeight,active:document.activeElement?.id,hasFocus:document.hasFocus(),canvas:document.querySelector('canvas')?.getBoundingClientRect().toJSON(),intro:window.NewenIntro650?.state()})"),flush=True)
    # The clean Windows runner auto-imports the classic synthetic profile and
    # selects that newer imported hero. Select the first (Antü-QA693) card on the
    # actual saved-character strip; screenshots from retry confirmed both cards.
    # Coordinates are the fixed Godot logical viewport (not raw desktop pixels).
    page.screenshot(path=str(out/(label.lower()+'-roster-before.png')),timeout=90000)
    click_logical(page,187,602)
    page.wait_for_timeout(10000)
    page.screenshot(path=str(out/(label.lower()+'-selected-antu.png')),timeout=90000)
    click_logical(page,132,344)
    for attempt in range(3):
        try:
            page.wait_for_function('([k,r])=>{let x=JSON.parse(localStorage.getItem(k)||"{}");return x._newen_web_revision>r}',arg=[KEY,revision],timeout=60000)
            break
        except Exception:
            print(label+'_CONTINUE_RETRY',attempt,json.loads(read_slot(page)).get('_newen_web_revision'),flush=True)
            if attempt==2:raise
            assert fields(read_slot(page))==expected, label
            page.screenshot(path=str(out/(label.lower()+f'-retry-{attempt}.png')),timeout=90000)
            # Enter is the verified normal Continue shortcut after card selection.
            page.keyboard.press('Enter')
    after=read_slot(page);assert fields(after)==expected,(label,fields(after),expected)
    print(label+'_CONTINUE_NATIVE_SAVE_PASS', json.loads(after)['_newen_web_revision'],flush=True)
    try:page.screenshot(path=str(out/(label.lower()+'-continue.png')),timeout=30000)
    except Exception:pass
    return after
def test(old,previous,new,fixture,out):
    assert sha(old)==OLD_SHA and sha(previous)==PREVIOUS_QA_SHA
    assert old.exists()and new.exists()
    out.mkdir(exist_ok=True)
    install(old);exe=exe_path();original=exe.resolve()
    seeds=json.loads(fixture.read_text(encoding='utf8'))
    # Explicit synthetic legacy .378 save in a different slot; no real profiles.
    seeds[CLASSIC_ENTRY]=json.dumps({'hero':'c_f','nickname':'WinClassic693','preEntry':False},separators=(',',':'))
    seeds[CLASSIC_EVENTS]=json.dumps({'seed':693,'level':12,'xp':20,'equipoInicial':{'hero':'c_f'},'backpackWallet':{'gold':321,'tonics':7},'loot':{},'wins':{}},separators=(',',':'))
    with sync_playwright()as p:
        proc=launch(exe,9481);b=cdp(p,9481);page=get_page(b)
        try:
            page.wait_for_load_state('domcontentloaded',timeout=120000)
            url=page.url
            data=page.evaluate('(seed)=>{for(const [k,v] of Object.entries(seed))localStorage.setItem(k,v);return Object.fromEntries(Object.keys(seed).map(k=>[k,localStorage.getItem(k)]))}',seeds)
            assert data==seeds
            print('OLD378_SYNTHETIC_STORAGE_PASS',flush=True)
        finally:close(b,proc)
        install(previous);exe=exe_path();assert exe.resolve()==original,'Previous QA install path changed'
        pck=exe.parent/'resources'/'app.asar.unpacked'/'web'/'index.pck';assert pck.is_file()and sha(pck)==PREVIOUS_PCK_SHA
        proc=launch(exe,9484);b=cdp(p,9484);page=get_page(b)
        page.on('console',lambda m: print('WINDOWS654_CONSOLE',m.type,m.text[:400],flush=True) if m.type in ('error','warning') else None)
        page.on('pageerror',lambda e:print('WINDOWS654_PAGE_ERROR',e,flush=True))
        try:
            assert page.url==url,'Previous QA file-origin URL changed'
            page.wait_for_function('!document.getElementById("status")', timeout=250000)
            assert page.evaluate('window.NewenWindowsShell.available') is True
            assert norm(page.evaluate('(k)=>localStorage.getItem(k)',KEY))==norm(seeds[KEY])
            assert page.evaluate('(k)=>localStorage.getItem(k)',CLASSIC_ENTRY)==seeds[CLASSIC_ENTRY]
            print('WINDOWS654_PREVIOUS_QA_BOOT_AND_SAVE_PASS',flush=True)
            page.wait_for_function('!document.querySelector("video") && window.NewenIntro650?.state().handed',timeout=250000)
            previous_save=actual_continue(page,fields(seeds[KEY]),'WINDOWS654',out)
        finally:close(b,proc)
        install(new);exe=exe_path();assert exe.resolve()==original,'Install path changed'
        pck=exe.parent/'resources'/'app.asar.unpacked'/'web'/'index.pck';assert pck.is_file()and sha(pck)==PCK_SHA
        video=pck.parent/'intro653'/'intro.mp4'
        assert video.is_file() and sha(video)=='6f0054f661ce5a3f26ce30fed6eba9b985dcfbb4d4e3c2ffb616c3ae24647108'
        assert sha(video.with_name('intro654.webm'))=='d14052c1d19b601bfa3a3ccc7316544bf978c39be44e9295c34f048041fbfe8d'
        print('WINDOWS_OVERINSTALL_PATH_PCK_AND_INTRO_PASS',flush=True)
        proc=launch(exe,9482);b=cdp(p,9482);page=get_page(b)
        page.on('console',lambda m: print('WINDOWS693_CONSOLE',m.type,m.text[:400],flush=True) if m.type in ('error','warning') else None)
        page.on('pageerror',lambda e:print('WINDOWS693_PAGE_ERROR',e,flush=True))
        try:
            assert page.url==url,'File-origin URL changed'
            page.wait_for_load_state('domcontentloaded',timeout=120000)
            # The loader records actual media timeline progress, so a fast CI
            # machine that loads before we attach CDP cannot miss the evidence.
            page.wait_for_function("window.NewenIntro650?.state().started || window.NewenIntro650?.state().failed",timeout=60000)
            state=page.evaluate("window.NewenIntro650.state()");assert state['started'] and not state['failed'],state
            if page.locator('video').count():
                try:page.screenshot(path=str(out/'windows693-animation-start.png'),timeout=30000)
                except Exception:pass
            page.wait_for_function("window.NewenIntro650.state().played >= 5 || window.NewenIntro650.state().failed",timeout=30000)
            state=page.evaluate("window.NewenIntro650.state()");assert state['played']>=5 and not state['failed'],state
            if page.locator('video').count():
                try:page.screenshot(path=str(out/'windows693-animation-combat.png'),timeout=30000)
                except Exception:pass
            page.wait_for_function('!document.getElementById("status") && !document.querySelector("video")',timeout=250000)
            state=page.evaluate("window.NewenIntro650.state()");assert state['complete'] and state['handed'] and state['played']>=8.0 and not state['failed'],state
            print('WINDOWS693_ANIMATION_TIMELINE',state,flush=True)
            print('WINDOWS693_INSTALLED_ANIMATED_INTRO_AND_HANDOFF_PASS',flush=True)
            assert page.evaluate('window.NewenWindowsShell.available') is True
            assert page.evaluate('typeof require')=='undefined'
            saves=page.evaluate('Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))')
            for k in [CLASSIC_ENTRY,CLASSIC_EVENTS]:assert saves[k]==seeds[k],k
            assert fields(saves[KEY])==fields(previous_save)
            # This is the same verified migration adapter used by .393, gated on
            # the Windows Electron marker and original file origin; no write/delete.
            profiles=json.loads(page.evaluate('window.NewenClassicUpgrade.list_json()'))
            assert any(x['hero']=='c_f' and x['level']==12 and x['nickname']=='WinClassic693' for x in profiles)
            exported=json.loads(page.evaluate('window.NewenClassicUpgrade.read_json("2.5d","c_f")'))
            ent=exported['entries'][0];assert ent['coins']==321 and ent['level']==12 and ent['nickname']=='WinClassic693'
            print('WINDOWS_693_REAL_BOOT_AND_CLASSIC_STORAGE_PRESERVED',flush=True)
            page.screenshot(path=str(out/'windows693-roster.png'),timeout=90000)
            new_save=actual_continue(page,fields(previous_save),'WINDOWS693',out)
        finally:close(b,proc)
        # Full native relaunch from same installed EXE, independently reads saved state.
        proc=launch(exe,9483);b=cdp(p,9483);page=get_page(b)
        try:
            page.wait_for_function('!document.getElementById("status")',timeout=250000)
            assert fields(read_slot(page))==fields(new_save)
            assert page.evaluate('(k)=>localStorage.getItem(k)',CLASSIC_ENTRY)==seeds[CLASSIC_ENTRY]
            assert json.loads(page.evaluate('window.NewenClassicUpgrade.list_json()'))==profiles
            print('WINDOWS693_REOPEN_SAVE_PASS',flush=True)
        finally:close(b,proc)
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--old',type=Path,required=True);p.add_argument('--previous',type=Path,required=True);p.add_argument('--new',type=Path,required=True);p.add_argument('--fixture',type=Path,required=True);p.add_argument('--out',type=Path,required=True)
    a=p.parse_args();test(a.old,a.previous,a.new,a.fixture,a.out)
