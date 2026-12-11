from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
d=Path(__file__).parent
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('</head>','<script>'+(d/'elenco.js').read_text()+'</script></head>')
if "return Np(p,source,m,hr,Ja,{low:E})" in s:
 one("return Np(p,source,m,hr,Ja,{low:E})","return Np(p,NewenElencoHD.native(source,t),m,hr,Ja,{low:E})")
else:
 one('Np(p,newenLectura.mapuche(r,t,A),m,hr,Ja,{low:E})','Np(p,NewenElencoHD.native(newenLectura.mapuche(r,t,A),t),m,hr,Ja,{low:E})')
one('  if(owner==="spanish_h")newenLectura.colono(image,original,pose,owner,id);','''  if(owner==="spanish_h")newenLectura.colono(image,original,pose,owner,id);
  if(body)NewenElencoHD.atlas(image,d.slice(),owner);''')
one('t.tilt=l?(s<.24?-.065*Math.sin(s/.24*Math.PI):.1*Math.sin((s-.24)/.46*Math.PI))*t.side:E?Math.cos(p)*.028*t.side:0,t}', 't.tilt=l?(s<.24?-.065*Math.sin(s/.24*Math.PI):.1*Math.sin((s-.24)/.46*Math.PI))*t.side:E?Math.cos(p)*.028*t.side:0,NewenElencoHD.stance(t,s,n),t}')
if '--qa' in sys.argv:
 one('var da=false;window.NewenWorldTour=', 'var da=true;window.NewenWorldTour=')
 one('testSoundEvents:()=>Si.drain()', '''testElenco:async({op,id,row=0,col=0,face=1,gear=false,age=.33})=>{
   if(op==="list")return Sa();
   if(op==="load")return await aB(id);
   if(op==="stance"){
    const art={side:face,gait:0};EI(art,{dt:1/60,speed:0,dx:0,dz:0,clock:2,attackAge:age,mounted:gear});
    return {tilt:art.tilt,bob:art.bob,row:art.row,side:art.side};
   }
   let cv=document.createElement("canvas");cv.width=512;cv.height=320;let p=cv.getContext("2d");p.translate(128,0);
   AI({weapon:true,armor:gear,skin:gear,back:gear});
   const tex=Xc({row,col,face,t:3.250,lookMotion:{pose:col,gait:col,speed:row===1?6:0},low:false});
   return {id:Pt().id,art:Pt().artMode,ancla:tB?{u:tB.u,v:tB.v,weapon:tB.weapon}:null,pose:{row,col,face},
    pix:tex.image.toDataURL(),health:fA,maps:Gi.size};
 },testSoundEvents:()=>Si.drain()''')
Path(sys.argv[2]).write_text(s)
