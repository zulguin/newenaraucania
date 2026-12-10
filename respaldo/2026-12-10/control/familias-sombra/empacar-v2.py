"""Pack painted RGBA sprite poses for Newen. Does not redraw source art."""
from PIL import Image
from PIL.Image import Resampling
from pathlib import Path
from io import BytesIO
from base64 import b64encode
import re,sys
HERE=Path(__file__).parent
packed=len(sys.argv)>3 and sys.argv[3]=='--packed'
combat=None if packed else Image.open(HERE/'sombra-redibujo-v2.png').convert('RGBA')
walk=Image.open(sys.argv[3]).convert('RGBA') if len(sys.argv)>3 and not packed else None
STEP=192
def clean(c):
    # Generated transparent sheet has faint alpha of 1–10 outside subjects.
    a=c.getchannel('A').point(lambda v: 0 if v<24 else v)
    c.putalpha(a)
    return c
def sprite(c, dest, anchor=None, airborne=0, factor=.382):
    c=clean(c)
    l,t,r,b=c.getbbox()
    if r-l<25 or b-t<16:
        raise ValueError(('no_sprite',c.size,(l,t,r,b)))
    pivot=((l+r)/2 if anchor is None else anchor)-l
    c=c.crop((l,t,r,b));c=c.resize((round(c.width*factor),round(c.height*factor)),Resampling.LANCZOS)
    x=max(2,min(190-c.width,round(96-pivot*factor)));y=166-airborne-c.height
    assert 1<=x and x+c.width<=191 and y>=0,(x,y,c.size)
    dest.alpha_composite(c,(x,y))
def read_combat(role):
    if role=='boss':
        bounds=[(15,12,400,490),(430,8,830,490),(865,60,1374,490),(1375,60,1725,490)]
        anchors=[194,199,227,158]
    else:
        bounds=[(20,532,400,836),(450,544,835,836),(885,538,1320,838),(1354,544,1730,838)]
        anchors=[180,205,213,172]
    cells=[]
    for i,(box,anchor) in enumerate(zip(bounds,anchors)):
        c=Image.new('RGBA',(STEP,STEP))
        sprite(combat.crop(box),c,anchor,airborne=21 if role=='guard' and i==2 else 0)
        cells.append(c)
    return cells
def build(role):
    n,w,a,r=read_combat(role)
    pose_walk=[n]*4; hurt=r; defeated=r
    if walk:
        poses=[];width,height=walk.size;row=int(role=='guard')
        for i in range(6):
            c=Image.new('RGBA',(STEP,STEP))
            box=(round(i*width/6),round(row*height/2),round((i+1)*width/6),round((row+1)*height/2))
            pic=walk.crop(box)
            scale=.401 if role=="boss" else .375
            sprite(pic,c,factor=scale)
            poses.append(c)
        pose_walk=poses[:4];hurt,defeated=poses[4:]
    out=Image.new('RGBA',(STEP*4,STEP*6))
    for i,line in enumerate([[n]*4,pose_walk,[a,a,r,r],[n,w,w,w],[hurt]*4,[defeated]*4]):
        for j,cell in enumerate(line):
            out.alpha_composite(cell,(j*STEP,i*STEP))
    return out
if __name__=='__main__':
    src,out=map(Path,sys.argv[1:3])
    s=src.read_bytes().decode()
    for role in ('boss','guard'):
        filename=HERE/f'sombra-{role}-v2.webp'
        if not packed:
            build(role).save(filename,quality=87,alpha_quality=100,method=5)
        value=b64encode(filename.read_bytes()).decode()
        s,count=re.subn(r'("sombra_'+role+r'":"data:image/webp;base64,)[^"]+',lambda m:m[1]+value,s,count=1)
        assert count==1
    s=s.replace('newen-prueba-familias-sombra','newen-prueba-familias-sombra-v2',1)
    s=s.replace('if(tr.mini)unit.sp.scale.multiplyScalar(.77);','if(tr.mini)unit.sp.scale.multiplyScalar(1.02);',1)
    before='if(a.cols===4&&a.rows===1&&(g=l===3?1'
    assert s.count(before)==1
    s=s.replace(before,'''if(a.source==="newen/familias-sombra"&&t.hp>0&&t.phase&&t.clock<.46){l=2;g=t.clock<.18?0:t.clock<.27?1:t.clock<.36?2:3}
 if(a.cols===4&&a.rows===1&&(g=l===3?1''',1)
    out.write_bytes(s.encode())
