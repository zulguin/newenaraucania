from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
p=Path(__file__).parent
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
one('</head>','<script>'+(p/'materiales.js').read_text()+'</script></head>')
one(' function relief(id,col,row,kind){',' function relief(id,col,row,kind,owner="",pose=null){')
one("const key=kind+'/'+id+'/'+row+'/'+col;if(cache.has(key))","const key=(owner==='spanish_h'?owner+'/':'')+kind+'/'+id+'/'+row+'/'+col;if(cache.has(key))")
a=s.index(' function relief(');b=s.index('p.putImageData(image,0,0)',a)
s=s[:b]+'if(owner==="spanish_h")newenLectura.colono(image,original,pose,owner,id);\n  '+s[b:]
one("relief(d.body,col,row,'body')","relief(d.body,col,row,'body',id,pose)")
one("relief(d.armor,col,row,'armor')","relief(d.armor,col,row,'armor',id,pose)")
one('return Np(p,r,m,hr,Ja,{low:E}),M={canvas:h,rig:m,W:I}', 'return Np(p,newenLectura.mapuche(r,t,A),m,hr,Ja,{low:E}),M={canvas:h,rig:m,W:I}')
if '--qa' in sys.argv:
 one('var da=false;window.NewenWorldTour=', 'var da=true;window.NewenWorldTour=')
 one('testSoundEvents:()=>Si.drain()', '''testLectura:async (cmd,id,arm,face=1,row=0)=>{
 if(cmd==="start"){
  ai=id; if(!await co(id==="m_f"?"america":"europe",null,null,false))return null;
  let anchor=st.find(n=>n.kind==="village"||n.kind==="forest")||st[0];
  W.set(anchor.x,yA(anchor.x,anchor.z),anchor.z+1.6);qt.set(0,0,0);
  ut.position.copy(W).add(new b(-2.8,7.5,8.6));ni.copy(W).add(new b(.6,.95,-1.2));ut.lookAt(ni);
 }
 AI({weapon:arm,skin:false,armor:arm,back:false});Oo();
 for(let i=0;i<3;i++)LE(1/60,true);
 const cv=document.createElement("canvas");cv.width=512;cv.height=320;const cx=cv.getContext("2d");
 cx.translate(128,0);const im=Pt();const old={...ii};
 try {
  ii.armor=arm;ii.weapon=arm;ii.back=false;xn(cx,{row,col:row?3:0,face,options:{angle:face<0?"left":"game"},low:false});
 }finally{Object.assign(ii,old);}
 return {id:im.id,art:im.artMode,zone:JA,hp:fA,x:W.x,z:W.z,anchor:tB?.hand||null,png:cv.toDataURL(),draw:ho.info.render.calls};
 },testSoundEvents:()=>Si.drain()''')
Path(sys.argv[2]).write_text(s)
