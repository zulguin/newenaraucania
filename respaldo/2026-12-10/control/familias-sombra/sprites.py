"""Original Newen sprites, generated at build time. Rows: idle, walk, hit release, anticipation, hurt, defeat."""
from PIL import Image, ImageDraw
from math import sin, pi
from pathlib import Path
W,H=192,192
def frame(role,row,col):
    im=Image.new('RGBA',(W*2,H*2));d=ImageDraw.Draw(im)
    def poly(p,c,edge='#171321',w=2):
        p=[(round(x*2),round(y*2)) for x,y in p];d.polygon(p,fill=c);d.line(p+[p[0]],fill=edge,width=w*2,joint='curve')
    def line(p,c,w):
        d.line([(round(x*2),round(y*2)) for x,y in p],fill=c,width=w*2,joint='curve')
    dark='#292239'; light='#62536e'; iron='#3d384c'; glint='#e5c47f'; pale='#c1adc6'; fx='#bb8de9'
    wave=sin(col*pi/2); pull=(col+1)/4 if row==3 else 0
    snap=(1-col*.23) if row==2 else 0
    stride=wave*(12 if row==1 else 0)
    sway=wave*2 if row in (0,1) else 0
    dx=-8*pull+13*snap-(5 if row==4 else 0)
    dy=sway+7*pull+min(23,col*6) if row==5 else sway+7*pull
    if role=='boss':
        poly([(81+dx,62+dy),(59,79),(47-8*wave,103),(30-8*pull,144),(56,135),(69,154),(80,135),(104,147),(111+dx,77+dy)],'#3c2547')
        poly([(81+dx,70+dy),(66,97),(53,134),(65,128),(76,138),(85,110)],'#593255')
        for x,a,colr in [(100,-stride,'#352b40'),(77,stride,'#524458')]:
            poly([(x+14+dx,105+dy),(x+18+dx,124+dy),(x+6+a*.45,142+dy/3),(x+10+a,160),(x+25+a,164),(x-4+a,167),(x-9+a,144+dy/3),(x-5+dx,116+dy)],colr)
            line([(x+6+a*.45,139+dy/3),(x+1+a,151),(x+9+a,161)],'#877182',2)
        poly([(75+dx,66+dy),(90+dx,60+dy),(115+dx,70+dy),(113+dx,91+dy),(105+dx,102+dy),(107+dx,117+dy),(91+dx,126+dy),(77+dx,115+dy),(80+dx,96+dy),(70+dx,84+dy)],iron)
        poly([(84+dx,78+dy),(112+dx,74+dy),(106+dx,98+dy),(91+dx,105+dy),(77+dx,94+dy),(91+dx,92+dy)],'#795977')
        line([(78+dx,107+dy),(93+dx,113+dy),(106+dx,108+dy)],glint,3)
        for off in (-11,14):
            x=95+dx+off
            poly([(x,46+dy),(x-7,35+dy),(x-9,19+dy),(x-1,9+dy),(x+7,10+dy),(x+3,17+dy),(x-1,22+dy),(x+2,34+dy),(x+8,44+dy)],'#393246')
            line([(x-6,23+dy),(x-1,14+dy),(x+4,12+dy)],'#9c7897',2)
        poly([(86+dx,42+dy),(104+dx,37+dy),(112+dx,50+dy),(107+dx,65+dy),(97+dx,70+dy),(85+dx,61+dy)],pale)
        poly([(85+dx,40+dy),(96+dx,36+dy),(93+dx,52+dy),(89+dx,62+dy),(75+dx,81+dy),(74+dx,71+dy)],'#ded0dc')
        line([(97+dx,52+dy),(107+dx,50+dy)],'#ffb8d5',3)
        line([(101+dx,60+dy),(106+dx,60+dy)],dark,2)
        hx=124-25*pull+27*snap+dx; hy=89-22*pull+16*snap+dy
        poly([(104+dx,69+dy),(116+dx,65+dy),(123+dx,75+dy),(119+dx,83+dy),(hx+8,hy),(hx+1,hy+8),(112+dx,93+dy),(103+dx,85+dy)],light)
        line([(hx-2,hy-4),(hx+7,hy+5)],glint,4)
        vx=22-40*pull-17*snap;vy=-27-31*pull-11*snap
        poly([(hx+5,hy),(hx+vx*.53-5,hy+vy*.7-9),(hx+vx,hy+vy),(hx+vx*.9+7,hy+vy*.65),(hx+12,hy+7)],'#9290ab')
        line([(hx+8,hy-1),(hx+vx,hy+vy)],'#ded5ee',2)
    else:
        dx*=1.1
        dy+=8+8*pull-14*snap
        poly([(64+dx,123+dy),(44,117+dy),(24-8*wave,104+dy),(14-5*wave,88+dy),(26,95+dy),(35,91+dy),(32,102+dy),(56,107+dy),(76+dx,111+dy)],'#4e3556')
        for x,a,c in [(132,-stride,'#332b40'),(76,stride,'#392f43'),(62,-stride,'#5c4b63'),(116,stride,'#68536d')]:
            poly([(x+dx,107+dy),(x+14+dx,111+dy),(x+5+a*.6+(11*snap if x>90 else 0),137+dy*.45),(x-2+a+(25*snap if x>90 else 0),158),(x+13+a+(25*snap if x>90 else 0),163),(x-9+a+(25*snap if x>90 else 0),165),(x-9+a*.6,141+dy*.45),(x-12+dx,119+dy)],c)
        poly([(47+dx,117+dy),(53+dx,103+dy),(67+dx,95+dy),(72+dx,86+dy),(80+dx,97+dy),(91+dx,88+dy),(100+dx,96+dy),(109+dx,84+dy),(121+dx,94+dy),(128+dx,85+dy),(143+dx,103+dy),(128+dx,132+dy),(91+dx,130+dy),(73+dx,126+dy)],dark)
        poly([(55+dx,113+dy),(70+dx,101+dy),(83+dx,108+dy),(105+dx,96+dy),(120+dx,100+dy),(117+dx,114+dy),(97+dx,117+dy),(76+dx,114+dy)],light)
        for x,y in [(104,101),(112,100),(118,102)]:
            line([(x+dx,y+dy),(x+2+dx,y+17+dy)],'#aea0a4',2)
        poly([(124+dx,103+dy),(122+dx,91+dy),(130+dx,69+dy),(137+dx,88+dy),(144+dx,79+dy),(146+dx,96+dy),(154+dx,102+dy),(168+dx,109+dy),(165+dx,119+dy),(152+dx,119+dy),(139+dx,127+dy),(128+dx,119+dy)],iron)
        poly([(148+dx,114+dy),(165+dx,113+dy),(160+dx,122+dy),(150+dx,125+dy),(143+dx,120+dy)],'#201526')
        line([(150+dx,116+dy),(153+dx,119+dy),(155+dx,115+dy),(158+dx,118+dy),(160+dx,114+dy)],'#f0dfc9',2)
        line([(147+dx,103+dy),(153+dx,105+dy)],'#ffe486',3)
    if pull or snap:
        for i in range(5):
            x=94+i*16-9*pull; y=148-(i*17+col*10)%50
            d.ellipse((x*2,y*2,(x+3)*2,(y+3)*2), fill=fx)
    im=im.resize((W,H),Image.Resampling.LANCZOS)
    if row==5:
        h=int(H*(.9-col*.12));im=im.resize((W,h));down=Image.new('RGBA',(W,H));down.alpha_composite(im,(0,167-int(167*h/H)));im=down
    return im
def atlas(role):
    out=Image.new('RGBA',(W*4,H*6))
    for row in range(6):
        for col in range(4):out.alpha_composite(frame(role,row,col),(col*W,row*H))
    return out
if __name__=='__main__':
    out=Path(__file__).parent
    for role in ('boss','guard'):atlas(role).save(out/f'sombra-{role}.png',optimize=True)
