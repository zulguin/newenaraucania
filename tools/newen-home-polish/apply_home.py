"""Final homepage-only transform, run after all historic Pages transforms."""
from pathlib import Path
from hashlib import sha256
import sys,re
from html.parser import HTMLParser
OLD='95faed0d0539fbb999db7a20fdb4bb03049d1dac3f1f15b9a37c2ad396b5ae70'
NEW='712d72c60adafdc2a8da08ad6b17716bcae8982559495909235af42df7fff5a4'
CANDIDATE='3300cc821df7704efd164bb0272fb687d0eac109085dfcd5fec69365ccbb61dc'
def digest(data):return sha256(data).hexdigest()
class P(HTMLParser):
 def __init__(self):super().__init__();self.links=set();self.ids=set()
 def handle_starttag(self,t,a):
  d=dict(a)
  if 'href'in d:self.links.add(d['href'])
  if 'id'in d:self.ids.add(d['id'])
def parse(s):p=P();p.feed(s);return p
def transform(site,template):
 home=site/'index.html';before=home.read_text()
 if digest(home.read_bytes())==NEW or 'id="newen-home-polish-style"' in before:return before
 original=parse(before)
 # The exact approved snapshot can be applied only to the matching historical page.
 qa=site/'prueba654/jugar/index.html'
 available=qa.exists() and digest(qa.read_bytes())==CANDIDATE
 if digest(home.read_bytes())==OLD and available:
  after=template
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
 new=parse(after)
 assert original.links<=new.links and original.ids<=new.ids
 return after
if __name__=='__main__':
 site=Path(sys.argv[1]); template=Path(__file__).with_name('index.html').read_text()
 new=transform(site,template)
 (site/'index.html').write_text(new)
 print('NEWEN_HOMEPAGE_FINAL_TRANSFORM',len(new))
