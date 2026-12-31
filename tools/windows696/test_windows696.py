#!/usr/bin/env python3
"""Windows actual installer upgrade chain .378 -> .654 -> .693 -> .696.
Reuse the previously passing .693 migration, then upgrade with the exact same
installed path, file origin and preserved roster. Synthetic fixture only."""
import argparse,json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'windows693'))
import test_windows693 as t
PREVIOUS693_SHA='47879a608e877d3e2410454e872126e80e90a88fa939f123d929cc3bb3a8a3cd'
FINAL696_PCK_SHA='1249c1a7863026f64adef8787fa6f83f763f443a57683fab2fe6aa8e2813e918'
def test(a):
    assert t.sha(a.previous693)==PREVIOUS693_SHA, 'Wrong previous installer bytes'
    assert a.new696.is_file()
    a.out.mkdir(exist_ok=True)
    t.test(a.old,a.previous654,a.previous693,a.fixture,a.out)
    exe=t.exe_path();original=exe.resolve()
    with sync_playwright()as p:
        proc=t.launch(exe,9491);b=t.cdp(p,9491);page=t.get_page(b)
        try:
            page.wait_for_function('!document.getElementById("status")',timeout=250000)
            old_url=page.url
            before=t.read_slot(page)
            assert t.fields(before)==t.fields(json.loads(a.fixture.read_text(encoding="utf8"))[t.KEY])
            classic_data={k:page.evaluate('(k)=>localStorage.getItem(k)',k) for k in (t.CLASSIC_ENTRY,t.CLASSIC_EVENTS)}
            assert all(classic_data.values())
            profiles=json.loads(page.evaluate('window.NewenClassicUpgrade.list_json()'))
            assert any(x['hero']=='c_f' and x['level']==12 and x['nickname']=='WinClassic693' for x in profiles)
            print('WINDOWS693_PREVIOUS_SAVE_AND_ROSTER_VERIFIED',json.loads(before)['_newen_web_revision'],flush=True)
        finally:t.close(b,proc)
        t.install(a.new696);exe=t.exe_path();assert exe.resolve()==original,'Install path changed'
        pck=exe.parent/'resources'/'app.asar.unpacked'/'web'/'index.pck'
        assert pck.is_file() and t.sha(pck)==FINAL696_PCK_SHA
        video=pck.parent/'intro653'/'intro.mp4'
        assert video.is_file() and t.sha(video)=='6f0054f661ce5a3f26ce30fed6eba9b985dcfbb4d4e3c2ffb616c3ae24647108'
        assert t.sha(video.with_name('intro654.webm'))=='d14052c1d19b601bfa3a3ccc7316544bf978c39be44e9295c34f048041fbfe8d'
        print('WINDOWS696_EXACT_INSTALLED_PATH_PCK_AND_INTRO_PASS',flush=True)
        proc=t.launch(exe,9492);b=t.cdp(p,9492);page=t.get_page(b)
        page.on('console',lambda m: print('WINDOWS696_CONSOLE',m.type,m.text[:400],flush=True) if m.type in ('error','warning') else None)
        page.on('pageerror',lambda e:print('WINDOWS696_PAGE_ERROR',e,flush=True))
        try:
            assert page.url==old_url,'Original storage file URL changed'
            page.wait_for_function('!document.getElementById("status") && !document.querySelector("video")',timeout=250000)
            state=page.evaluate('window.NewenIntro650.state()')
            assert state['started'] and state['complete'] and state['handed'] and state['played']>=8.0 and not state['failed'],state
            assert page.evaluate('window.NewenWindowsShell.available') is True
            assert page.evaluate('typeof require')=='undefined'
            assert t.fields(t.read_slot(page))==t.fields(before)
            for k,v in classic_data.items():assert page.evaluate('(k)=>localStorage.getItem(k)',k)==v,k
            assert json.loads(page.evaluate('window.NewenClassicUpgrade.list_json()'))==profiles
            print('WINDOWS696_ROSTER_CLASSIC_AND_MODERN_SAVE_PRESERVED',state,flush=True)
            after=t.actual_continue(page,t.fields(before),'WINDOWS696',a.out)
        finally:t.close(b,proc)
        proc=t.launch(exe,9493);b=t.cdp(p,9493);page=t.get_page(b)
        try:
            page.wait_for_function('!document.getElementById("status")',timeout=250000)
            assert page.url==old_url
            assert t.fields(t.read_slot(page))==t.fields(after)
            for k,v in classic_data.items():assert page.evaluate('(k)=>localStorage.getItem(k)',k)==v,k
            assert json.loads(page.evaluate('window.NewenClassicUpgrade.list_json()'))==profiles
            print('WINDOWS696_REOPEN_SAVE_PASS',json.loads(t.read_slot(page))['_newen_web_revision'],flush=True)
        finally:t.close(b,proc)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    for field in ('old','previous654','previous693','new696','fixture','out'):
        p.add_argument('--'+field,type=Path,required=True)
    test(p.parse_args())
