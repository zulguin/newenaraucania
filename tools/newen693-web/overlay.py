from pathlib import Path
import hashlib,json,re,sys,urllib.request
site=Path(sys.argv[1]);home=site/'index.html'
sha=lambda b:hashlib.sha256(b).hexdigest()
stable='321379acdcc04f2d8f00e6285feb08b44d24416b713a4f2aeb5539314c284616'
prior='3300cc821df7704efd164bb0272fb687d0eac109085dfcd5fec69365ccbb61dc'
def live(path):
 r=urllib.request.Request('https://zulguin.github.io/newenaraucania/'+path+'?qa693_guard=1',headers={'Cache-Control':'no-cache','User-Agent':'Newen693QA'})
 return urllib.request.urlopen(r,timeout=80).read()
assert sha((site/'prueba-3d/jugar/index.html').read_bytes())==stable
assert json.loads((site/'prueba-3d/web-version.json').read_text())['build']==420
assert sha((site/'prueba654/jugar/index.html').read_bytes())==prior
assert json.loads((site/'prueba654/web-version.json').read_text())['build']==654
assert sha((site/'prueba-3d/jugar/index.icon.png').read_bytes())=='bc26223a1661c9b5b51213bde9b13a7490ae8bcdff28371dcd67df3c77552a0a'
before=home.read_text()
assert sha(live('index.html'))==sha(before.encode()),'Live homepage differs from prior artifact; stop instead of rolling it back.'
assert sha(live('prueba-3d/jugar/index.html'))==stable
assert sha(live('prueba654/jugar/index.html'))==prior
assert 'Victoria Interactive Game Studios' in before and 'newen-n-bc26223a.png' in before
assert 'href="prueba693/"' not in before
link='<a class="btn primary" href="prueba693/">Probar beta .693 ↗</a>'
pattern='<a class="btn primary" href="prueba654/">Probar beta .654</a>'
assert before.count(pattern)==1
after=before.replace(pattern,link+pattern,1)
pattern2='<a class="btn primary" href="prueba654/">Probar .654 gratis ↗</a>'
assert after.count(pattern2)==1
link2='<a class="btn primary" href="prueba693/">Probar .693 gratis ↗</a>'
after=after.replace(pattern2,link2+pattern2,1)
assert after.replace(link,'').replace(link2,'')==before
assert after.count('href="prueba693/"')==2
assert (site/'prueba693/jugar/index.html').is_file()
home.write_text(after)
total=sum(x.stat().st_size for x in site.rglob('*') if x.is_file())
assert total<1_000_000_000,total
print('PAGES693_OVERLAY_ONLY',total,'prior home sha',sha(before.encode()),'new home sha',sha(after.encode()))
