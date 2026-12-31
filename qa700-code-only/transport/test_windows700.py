import argparse,json,sys,time
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0,str(Path.cwd()/'windows-base/tools/windows693'))
import test_windows693 as t
OLD_SHA='779106138d3c872d88b24bfd8d83a5f6957bcdd0aa6eb6640d26a9ed142da58a'
PCK='efbae948430c23d9e9b9c79a1a4e990cc29fff41f851115304a30614b2d06d88'
def subset(prior,after,label='profile'):
    if isinstance(prior,dict):
        assert isinstance(after,dict),label
        for k,v in prior.items():
            if k in ('checkpoint','visited','_newen_web_revision','_newen_web_prior'):continue
            subset(v,after.get(k),label+'.'+k)
    else:assert prior==after,(label,prior,after)
def continue_(page, label, out):
    initial=json.loads(t.read_slot(page));revision=initial['_newen_web_revision']
    page.locator('canvas').first.focus()
    page.wait_for_timeout(5000)
    page.keyboard.press('Enter')
    for i in range(3):
        try:page.wait_for_function('([k,r])=>JSON.parse(localStorage.getItem(k))._newen_web_revision>r',arg=[t.KEY,revision],timeout=35000);break
        except Exception:
            if i==2:raise
            page.keyboard.press('Enter')
    latest=json.loads(t.read_slot(page));subset(initial,latest)
    page.screenshot(path=str(out/(label+'.png')),timeout=30000)
    print(label+'_CONTINUE_PASS',len(latest),flush=True);return latest
def go(a):
    assert t.sha(a.old)==OLD_SHA
    a.out.mkdir(exist_ok=True)
    t.install(a.old);exe=t.exe_path();original=exe.resolve()
    with sync_playwright() as p:
        proc=t.launch(exe,9491);b=t.cdp(p,9491);page=t.get_page(b)
        try:
            page.wait_for_function('!document.getElementById("status") && !document.querySelector("video")',timeout=250000)
            old_url=page.url
            seed=json.loads(a.fixture.read_text(encoding='utf8'));seed['_newen_web_revision']=int(time.time()*1000)-60000;seed['_newen_web_prior']=''
            page.evaluate('([k,v,p])=>{localStorage.setItem(k,JSON.stringify(v));localStorage.setItem(p,JSON.stringify({lang:0,age:1}));}',[t.KEY,seed,t.PRESENT])
            page.reload(timeout=180000)
            page.wait_for_function('!document.getElementById("status") && !document.querySelector("video")',timeout=250000)
            before=continue_(page,'WINDOWS696',a.out)
        finally:t.close(b,proc)
        t.install(a.new);exe=t.exe_path();assert exe.resolve()==original
        pck=exe.parent/'resources/app.asar.unpacked/web/index.pck';assert pck.is_file() and t.sha(pck)==PCK
        proc=t.launch(exe,9492);b=t.cdp(p,9492);page=t.get_page(b)
        try:
            assert page.url==old_url
            page.wait_for_function('!document.getElementById("status") && !document.querySelector("video")',timeout=250000)
            subset(before,json.loads(t.read_slot(page)))
            assert page.evaluate('window.NewenWindowsShell.available') is True
            after=continue_(page,'WINDOWS700',a.out)
        finally:t.close(b,proc)
        proc=t.launch(exe,9493);b=t.cdp(p,9493);page=t.get_page(b)
        try:
            page.wait_for_function('!document.getElementById("status") && !document.querySelector("video")',timeout=250000)
            assert page.url==old_url
            subset(after,json.loads(t.read_slot(page)))
            print('WINDOWS700_REOPEN_SAVE_PASS',len(after),flush=True)
        finally:t.close(b,proc)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    for n in ('old','new','fixture','out'):p.add_argument('--'+n,type=Path,required=True)
    go(p.parse_args())
