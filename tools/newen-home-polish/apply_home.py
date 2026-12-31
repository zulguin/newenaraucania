"""Final homepage-only transform, run after all historic Pages transforms."""
from pathlib import Path
from hashlib import sha256
import sys,re,json
from html.parser import HTMLParser
OLD='95faed0d0539fbb999db7a20fdb4bb03049d1dac3f1f15b9a37c2ad396b5ae70'
NEW='3ae0f0d86ea32308da0a26fcd7f1fa8c0e7d9389b8a3531643b8e79903e55d53'
PREVIOUS='712d72c60adafdc2a8da08ad6b17716bcae8982559495909235af42df7fff5a4'
CANDIDATE='3300cc821df7704efd164bb0272fb687d0eac109085dfcd5fec69365ccbb61dc'
def digest(data):return sha256(data).hexdigest()
class P(HTMLParser):
 def __init__(self):super().__init__();self.links=set();self.ids=set()
 def handle_starttag(self,t,a):
  d=dict(a)
  if 'href'in d:self.links.add(d['href'])
  if 'id'in d:self.ids.add(d['id'])
def parse(s):p=P();p.feed(s);return p
def ensure_art(html,template,available):
 if 'id="arte-newen-batalla"' in html:return html
 style=re.search(r'<style id="newen-art-collection-style">.*?</style>',template,re.S)[0]
 battle=re.search(r'<section class="art-feature" id="arte-newen-batalla">.*?</section>',template,re.S)
 if not battle:
  battle=re.search(r'<section class="art-feature" id="arte-newen-batalla"[^>]*>.*?</section>',template,re.S)
 character=re.search(r'<figure class="art-character-feature" id="arte-armaduras">.*?</figure>',template,re.S)[0]
 art=battle[0]
 if not available:art=art.replace('href="prueba654/">Probar la beta .654','href="#descargas">Ver versiones disponibles')
 html=html.replace('</head>',style+'</head>',1)
 html=html.replace('<div class="hero-layout">',art+'<div class="hero-layout">',1)
 html=html.replace('<div class="selector-shot">',character+'<div class="selector-shot">',1)
 assert 'id="arte-newen-batalla"' in html and 'id="arte-armaduras"' in html
 return html
def preview693(site,html):
 qa=site/'prueba693/jugar/index.html'
 version=site/'prueba693/web-version.json'
 manifest=site/'prueba693/jugar/delta693.json'
 if not (qa.is_file() and version.is_file() and manifest.is_file()):return html
 if digest(qa.read_bytes())!='e099f8eaf4204b2695036e06c3982a137192a13d941f5dad5b4ce3cb8619148e':return html
 if json.loads(version.read_text()).get('build')!=693 or json.loads(manifest.read_text()).get('target_sha256')!='e28e711f59fa1e65947e7821510504a724c284793e0c45eb6408c54a0fa0af3b':return html
 if 'href="prueba693/"' in html:return html
 pairs=[
  ('<a class="btn primary" href="prueba654/">Probar beta .654</a>','<a class="btn primary" href="prueba693/">Probar beta .693 ↗</a>'),
  ('<a class="btn primary" href="prueba654/">Probar .654 gratis ↗</a>','<a class="btn primary" href="prueba693/">Probar .693 gratis ↗</a>')]
 for old,new in pairs:
  if old in html:html=html.replace(old,new+old,1)
 if 'href="prueba693/"' not in html:
  marker='<section id="descargas"'
  if marker in html:
   start=html.index('>',html.index(marker))+1
   html=html[:start]+pairs[0][1]+html[start:]
 return html

def transform(site,template):
 home=site/'index.html';before=home.read_text()
 if digest(home.read_bytes())==NEW:return preview693(site,before)
 original=parse(before)
 # The exact approved snapshot can be applied only to the matching historical page.
 qa=site/'prueba654/jugar/index.html'
 available=qa.exists() and digest(qa.read_bytes())==CANDIDATE
 if digest(home.read_bytes()) in (OLD,PREVIOUS) and available:
  after=template
 elif 'id="newen-home-polish-style"' in before:
  after=before
 else:
  # Keep any dynamically generated version labels, channels, hrefs and controls.
  # Apply the visual components, not the .654 version-specific promotion.
  style=re.search(r'<style>.*?</style>',template,re.S)
  assert style
  assert '</head>' in before and 'class="hero-art"' in before
  after=before.replace('</head>',style[0].replace('<style>','<style id="newen-home-polish-style">',1)+'</head>',1)
  if available:
   # The archive visuals are real captures of .654 and explicitly dated/labeled.
   cinema=re.search(r'<img class="cinema"[^>]+>',template)[0]
   after=after.replace('<figure class="hero-art"><img','<figure class="hero-art">'+cinema+'<img class="original-cover"',1)
   after=re.sub(r'(<figure class="hero-art">.*?<figcaption>).*?(</figcaption>)',r'\1Cinemática 2D · .654 · no es jugabilidad\2',after,count=1,flags=re.S)
   news=re.search(r'<section class="section contrast" id="novedades">.*?</section>',template,re.S)[0]
   news=news.replace('El próximo capítulo','Así evolucionó Newen').replace('Bitácora del estudio / .654','Archivo del estudio / .654')
   marker='<section class="section soft" id="aventura">'
   if marker in after and 'id="novedades"' not in after: after=after.replace(marker,news+marker,1)
  else:
   after=after.replace('<figure class="hero-art"><img','<figure class="hero-art"><img class="cinema"',1)
  # Current/future auto-generated links and version text remain intact.
 after=ensure_art(after,template,available)
 new=parse(after)
 assert original.links<=new.links and original.ids<=new.ids
 return preview693(site,after)
if __name__=='__main__':
 site=Path(sys.argv[1]); template=Path(__file__).with_name('index.html').read_text()
 from shutil import copyfile
 art=site/'portal/art';art.mkdir(parents=True,exist_ok=True)
 for filename in ('newen-batalla.webp','newen-armaduras.webp'):
  src=Path(__file__).with_name('art')/filename;dst=art/filename
  if dst.exists():assert digest(dst.read_bytes())==digest(src.read_bytes()),filename
  else:copyfile(src,dst)
 new=transform(site,template)
 from native696 import apply as native_downloads
 new=native_downloads(site,new)
 from promote696 import apply as web696
 new=web696(site,new)
 from contact696 import apply as contact
 new=contact(site,new)
 (site/'index.html').write_text(new)
 print('NEWEN_HOMEPAGE_FINAL_TRANSFORM',len(new))
