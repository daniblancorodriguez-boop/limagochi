# Expresiones: ojos, boca, extras y transformaciones (squash, salto, tinte).
from chars import form, G
from lib import *
import math
from PIL import ImageFont
EYE='#1a1230'
def heart(c,x,y,s=1,col='#ff4f87'):
    P=[(0,0),(1,0),(3,0),(4,0),(0,1),(1,1),(2,1),(3,1),(4,1),(1,2),(2,2),(3,2),(2,3)] if s>=1 else [(0,0),(2,0),(0,1),(1,1),(2,1),(1,2)]
    for a,b in P: c.px(x+a,y+b,col)
    if s>=1: c.px(x+1,y,'#ffd0e0')
def spark(c,x,y,col='#ffe27a'):
    c.pts([(x,y),(x+1,y),(x-1,y),(x,y+1),(x,y-1)],col); c.px(x,y,'#ffffff')
def zz(c,x,y,n=3):
    for i in range(n):
        s=2+i; xx=x+i*3; yy=y-i*5
        for t in range(s+1): c.px(xx+t,yy,'#cfe0ff'); c.px(xx+t,yy+s,'#cfe0ff'); c.px(xx+s-t,yy+t,'#cfe0ff')
def vein(c,x,y,col='#e0302a'):
    c.pts([(x,y),(x+1,y),(x,y+1),(x+4,y),(x+3,y),(x+4,y+1),(x,y+4),(x+1,y+4),(x,y+3),(x+4,y+4),(x+3,y+4),(x+4,y+3)],col)
def puff(c,x,y,r,col='#f4f4fb'):
    m,i=c.ell(x,y,r,r*.8); c.paint(m,i,['#b8bccb','#e0e4ee','#ffffff'],None,dither=False)
def bang(c,x,y,col='#ffd84d'):
    for t in range(6): c.pts([(x,y+t),(x+1,y+t)],col)
    c.pts([(x,y+8),(x+1,y+8)],col)
    c.pts([(x-1,y),(x-1,y+1),(x+2,y),(x+2,y+1)],'#1d2a12') if False else None
def tear(c,x,y): c.pts([(x,y),(x,y+1),(x-1,y+2),(x,y+2),(x+1,y+2),(x,y+3)],'#6ec6ff'); c.px(x,y+2,'#d8f2ff')
def burger(c,x,y):
    m,i=c.ell(x,y-3,6,3.4); c.paint(m,i,['#a8692e','#d89a50','#f2c27a'],'#5a2a0a')
    c.pts([(x+a,y-3) for a in(-2,0,2)],'#fff0c0')
    c.pts([(x+a,y) for a in range(-6,7)],'#4cb43a'); c.pts([(x+a,y+1) for a in range(-5,6)],'#2f8a2a')
    c.pts([(x+a,y+2) for a in range(-6,7)],'#7a3a1a'); c.pts([(x+a,y+3) for a in range(-6,7)],'#5a2410')
    m,i=c.rr(x-6,y+4,x+6,y+6,1); c.paint(m,i,['#a8692e','#d89a50'],'#5a2a0a')
def bubble(c,x,y,food=True):
    m,i=c.ell(x,y,11,8); c.paint(m,np.zeros(m.shape)+.9,['#f4f4fb','#ffffff'],'#6a6a88',dither=False)
    for (a,b,r) in[(x-10,y+10,2),(x-13,y+14,1.2)]:
        mm,ii=c.ell(a,b,r,r); c.paint(mm,ii*0+.9,['#f4f4fb','#ffffff'],'#6a6a88',dither=False)
    if food: burger(c,x,y-1)
def note(c,x,y,col='#7a5cff'):
    c.pts([(x+2,y+t) for t in range(5)],col); c.pts([(x,y+5),(x+1,y+5),(x,y+4),(x+1,y+4)],col); c.pts([(x+3,y),(x+4,y+1)],col)
def eye(c,ex,cy,kind,s,look=0):
    ex+=look
    if kind=='open':
        for dy,(a,b) in zip(range(-3,3),[(0,1),(-1,2),(-1,2),(-1,2),(-1,2),(0,1)]):
            for dx in range(a,b+1): c.px(ex+dx,cy+dy,EYE)
        c.pts([(ex-1,cy-2),(ex,cy-2),(ex-1,cy-1)],'#ffffff'); c.pts([(ex+1,cy+1),(ex+1,cy+2)],'#7aa8ff')
    elif kind=='closed': c.pts([(ex-2,cy),(ex-1,cy+1),(ex,cy+1),(ex+1,cy+1),(ex+2,cy)],EYE)
    elif kind=='happy': c.pts([(ex-2,cy+1),(ex-1,cy),(ex,cy-1),(ex+1,cy-1),(ex+2,cy),(ex+3,cy+1)],EYE)
    elif kind=='squint':
        for dx in range(-1,3): c.px(ex+dx,cy,EYE); c.px(ex+dx,cy+1,EYE)
        c.pts([(ex-1,cy+2),(ex,cy+2),(ex+1,cy+2)],EYE) if False else None
        c.pts([(ex-2,cy-1),(ex-1,cy-1),(ex,cy-1),(ex+1,cy-1),(ex+2,cy-1),(ex+3,cy-1)],'#3b5a26')
    elif kind=='wide':
        m,_=c.ell(ex+.5,cy,3.4,4.2); c.flat(m,'#ffffff','#1a1230')
        for dx in(0,1): 
            for dy in(0,1,2): c.px(ex+dx+look,cy+dy-1,EYE)
    elif kind=='heart': heart(c,ex-2,cy-2,1,'#ff3a78')
    elif kind in('angry','sad'):
        eye(c,ex-look,cy,'open',s,look)
        P=[(-2,-5),(-1,-5),(0,-4),(1,-4),(2,-3)] if kind=='angry' else [(-2,-3),(-1,-4),(0,-4),(1,-5),(2,-5)]
        for dx,dy in P:
            xx=ex+dx if s<0 else ex+1-dx
            c.px(xx,cy+dy,'#1d2a12'); c.px(xx,cy+dy-1,'#1d2a12')
    elif kind=='x':
        for t in range(5): c.px(ex-2+t,cy-2+t,EYE); c.px(ex+2-t,cy-2+t,EYE)
    elif kind=='swirl':
        for a in range(0,14): r=.5+a*.2; c.px(ex+.5+r*math.cos(a*.9),cy+r*math.sin(a*.9),EYE)
def mouth(c,cx,my,kind,t=0):
    k='#4a1f2e'
    if kind=='smile': c.pts([(cx-3,my),(cx-2,my+1),(cx-1,my+1),(cx,my+1),(cx+1,my+1),(cx+2,my+1),(cx+3,my)],k)
    elif kind=='flat': c.pts([(cx-2,my+1),(cx-1,my+1),(cx,my+1),(cx+1,my+1),(cx+2,my+1)],k)
    elif kind=='frown': c.pts([(cx-3,my+2),(cx-2,my+1),(cx-1,my),(cx,my),(cx+1,my),(cx+2,my+1),(cx+3,my+2)],k)
    elif kind=='grin':
        m,_=c.ell(cx,my+1,4.2,3); c.flat(m,'#5a1a2a'); c.pts([(cx-2,my+2),(cx-1,my+2),(cx,my+2),(cx+1,my+2),(cx+2,my+2)],'#ff7aa0'); c.pts([(cx-3,my-1),(cx-2,my-1),(cx-1,my-1),(cx,my-1),(cx+1,my-1),(cx+2,my-1),(cx+3,my-1)],'#ffffff')
    elif kind=='o':
        m,_=c.ell(cx,my+1,2,2.4); c.flat(m,'#5a1a2a')
    elif kind=='yawn':
        m,_=c.ell(cx,my+2,3.6,4.6); c.flat(m,'#5a1a2a'); c.pts([(cx-2,my+4),(cx-1,my+4),(cx,my+4),(cx+1,my+4),(cx+2,my+4),(cx-1,my+3),(cx,my+3),(cx+1,my+3)],'#ff7aa0')
    elif kind=='hungry':
        m,_=c.ell(cx,my+1.5,3.4,3); c.flat(m,'#5a1a2a'); c.pts([(cx,my+3),(cx+1,my+3),(cx-1,my+3)],'#ff7aa0')
        c.pts([(cx+3,my+3),(cx+3,my+4),(cx+3,my+5)],'#6ec6ff'); c.px(cx+3,my+6,'#c4ecff')
    elif kind=='kiss':
        c.pts([(cx-1,my),(cx,my),(cx+1,my),(cx-1,my+1),(cx+1,my+1),(cx-1,my+2),(cx,my+2),(cx+1,my+2)],'#e0305a'); c.px(cx,my+1,'#7a1030')
    elif kind=='wavy': c.pts([(cx-3,my+1),(cx-2,my),(cx-1,my+1),(cx,my),(cx+1,my+1),(cx+2,my),(cx+3,my+1)],k)
    elif kind=='tongue': mouth(c,cx,my,'smile'); c.pts([(cx,my+2),(cx+1,my+2),(cx,my+3),(cx+1,my+3)],'#ff6f9a')
    elif kind=='chew':
        m,_=c.ell(cx,my+1,3,2); c.flat(m,'#5a1a2a')
    elif kind=='fangs': c.pts([(cx-3,my),(cx-2,my),(cx-1,my),(cx,my),(cx+1,my),(cx+2,my),(cx+3,my),(cx-3,my+1),(cx+3,my+1)],k); c.pts([(cx-3,my+1),(cx+3,my+1)],'#ffffff')
# Disposición de la cara en cada forma: (y de ojos, separación, tipo de ojo base, y de mejillas, separación, color, y de boca, boca base)
PK='#ffa0c0'; PK2='#ff8fb1'
LAY={'child_good':(37,8,'oval',43,13,PK,47,'smile'),'teen_good':(37,8,'oval',43,13,PK,47,'smile'),'brote':(37,8,'oval',43,13,PK,47,'smile'),'flor':(37,8,'oval',43,13,PK,47,'smile'),
 'child_naughty':(37,8,'oval',43,13,PK2,47,'smirk'),'teen_naughty':(41,8,'oval',43,13,PK2,47,'smirk'),'marchita':(37,8,'oval',43,13,PK2,47,'frown'),
 'guerrera':(41,8,'oval',43,13,PK2,47,'grin'),'grunona':(37,8,'angry',43,13,PK2,47,'fangs'),'rebelde':(37,8,'angry',43,13,PK2,47,'smirk'),
 'glotona':(38,11,'oval',43,17,PK,47,'tongue'),'piruleta':(37,8,'star',43,13,PK,47,'smile'),'estrella':(37,8,'star',43,13,PK,47,'smile'),
 'baby':(45,5,'oval',48,9,PK2,50,'smile'),'gominola':(38,8,'dot',42,12,'#ff4f87',46,'smile')}
def pose(f, k='child_good'):
    """f dict -> 64x64 RGBA image (cara f sobre la forma k)"""
    c=form(k,face=False); cx=32
    if not f.get('back') and k in LAY:
        ey,sp,base,cy_,csp,ccol,my,mk=LAY[k]
        el=f.get('el','open'); er=f.get('er',el); look=f.get('look',0)
        if el==er=='open' and base!='oval' and not look:
            from chars import eyes as _eyes
            _eyes(c,cx,ey+f.get('ey',0),sp,base)
        else:
            eye(c,cx-sp,ey+f.get('ey',0),el,-1,look); eye(c,cx+sp,ey+f.get('ey',0),er,1,look)
        ck=f.get('cheek',ccol)
        for sx in(-1,1): c.pts([(cx+sx*csp+i,cy_+j) for i in(-2,-1,0,1) for j in(0,1) if not(abs(i)==2 and j==1)],ck)
        mouth(c,cx+f.get('mx',0),my,f.get('m') or mk)
    sy=f.get('sy',1.0); sx=1/math.sqrt(sy); dy=f.get('dy',0); dx=f.get('dx',0)
    im=c.img(); w,h=round(64*sx),round(64*sy)
    im=im.resize((w,h),Image.NEAREST); out=Image.new('RGBA',(64,64),(0,0,0,0))
    out.alpha_composite(im,(32-round(32*sx)+dx,58-dy-round(58*sy)))
    c2=C(); c2.a=np.array(out)
    tint=f.get('tint')
    if tint:
        col,fa=tint; a=c2.a; mk_=a[...,3]>0
        a[...,:3][mk_]=(a[...,:3][mk_]*(1-fa)+np.array(col)*fa).astype(np.uint8)
    for fn in f.get('x',[]): fn(c2)
    return c2.img()
