from pathlib import Path
from sys import argv
root=Path(__file__).resolve().parent
p, out=map(Path,argv[1:])
s=p.read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
sub('   <button id="entryPlay" type="button">', (root/'gallery.html').read_text()+'   <button id="entryPlay" type="button">')
anchor='</style>\n</head>'
if s.count(anchor)==1:
 sub(anchor,(root/'gallery.css').read_text()+anchor)
else:
 sub('<details id="entryGallery"', '<style>'+ (root/'gallery.css').read_text()+'</style>\n   <details id="entryGallery"')
sub('var Ih="./newen-media/',(root/'gallery.js').read_text()+'\nvar Ih="./newen-media/')
sub('let G=Le("entryCharacter")','const visualGallery=newenVisualEntryGallery(i,id=>{if(!Q){F(id);D();}});let G=Le("entryCharacter")')
sub(' m=mode;d.dataset.outfit=m;',' m=mode;d.dataset.outfit=m;visualGallery.mode(m);')
sub('K(f)}for(let f of h)f.onclick=', 'visualGallery.set(MA,f,X,m),K(f)}for(let f of h)f.onclick=')
sub('X!==sl(I)&&F(X?"spanish_h":"m_h"),D()','X!==sl(I)&&F(X?"spanish_h":"m_h"),visualGallery.expand(),D()')
out.write_text(s)
