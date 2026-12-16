# Objetos HD del jardín: huerto, manzano, piscina, tumbona, flores, regadera y la mascota tomando el sol / en la piscina.
from lib import *
GRN=['#1f5a2a','#2f8a44','#4cb43a','#7fd94f','#b4f07a']
G2=['#27401a','#3b5a26','#5a8a34','#7fae45','#a9d05f','#d0e888']
def stem(c,x,y0,y1,col='#2f7d32'):
    for y in range(y1,y0+1): c.px(x,y,col)
def leaf(c,x,y,rx=3,ry=1.6,rot=-.5,ramp=GRN):
    m,i=c.ell(x,y,rx,ry,rot=rot); c.paint(m,i,ramp,'#143a1c')
def ball(c,x,y,r,ramp,ol):
    m,i=c.ell(x,y,r,r); c.paint(m,i,ramp,ol)
RED=['#7a1410','#c02a20','#ee4a3a','#ff8a7a']; ORG=['#a04a08','#e07a18','#ff9a3c','#ffc47a']; YEL=['#b8860a','#ffd84d','#fff08a']
PUR=['#3a1a5a','#6a3a9a','#9a6ad0','#cfa8f0']
def plant(kind,stage):
    c=C(12,18); g=17
    if stage==0:
        m,i=c.ell(6,g-1,4,2); c.paint(m,i,['#3a2008','#6b4a1f','#8a5a2c'],None); c.pts([(5,g-3),(6,g-3)],'#c8a060'); return c
    if stage==1:
        stem(c,6,g-6,g-1); leaf(c,4,g-6,2.2,1.2,-.6); leaf(c,8,g-6,2.2,1.2,.6); return c
    if kind=='zanahoria':
        for dx,rot,h in((-3,-.9,8),(0,0,10),(3,.9,8)): leaf(c,6+dx,g-h//2-2,1.4,h/2,rot)
        if stage==3:
            m,i=c.poly([(3,g-3),(9,g-3),(6,g+1)],.9,.5); c.paint(m,i,ORG,'#6a3008')
    elif kind=='tomate':
        stem(c,6,2,g); leaf(c,3,g-9,3,1.4,-.6); leaf(c,9,g-6,3,1.4,.6); leaf(c,4,g-4,2.5,1.2,-.3)
        for (x,y) in((3,g-5),(9,g-9),(7,g-2)): ball(c,x,y,2.2,RED if stage==3 else ['#2f6a1a','#5aa83a','#9be07a'],'#3a0a08' if stage==3 else '#1d4a18')
    elif kind=='lechuga':
        r=3 if stage==2 else 5
        for k,rot in enumerate((-.9,.9,-.4,.4,0)): leaf(c,6+(k-2)*1.5,g-r+1-(k%2),r*.8,r*.5,rot,['#2f7a2a','#5ab04a','#9be07a','#d0f4a8'])
    elif kind=='fresa':
        for dx,rot in((-3,-.5),(3,.5),(0,0)): leaf(c,6+dx,g-3,3,1.5,rot)
        if stage==3:
            for (x,y) in((3,g-2),(9,g-3),(6,g)): 
                m,i=c.poly([(x-2,y-2),(x+2,y-2),(x,y+2)],.9,.4); c.paint(m,i,RED,'#3a0a08'); c.px(x,y-1,'#ffe27a')
        else: c.pts([(6,g-6),(5,g-6),(7,g-6),(6,g-7)],'#ffffff'); c.px(6,g-6,'#ffd84d')
    elif kind=='seta':
        cap=['#5a3a18','#8a5a2c','#b88048'] if stage==2 else ['#8a1410','#c02a20','#ee4a3a','#ff8a7a']
        r=3 if stage==2 else 5
        m,i=c.rr(5,g-6,7,g,0); c.paint(m,i,['#c8b890','#f4ecd8'],'#6a5a38')
        m,i=c.ell(6,g-7,r,r*.7); c.paint(m,i,cap,'#2a0a08')
        if stage==3: c.pts([(4,g-8),(8,g-9),(6,g-7),(3,g-6)],'#ffffff')
    elif kind=='pimiento':
        stem(c,6,2,g); leaf(c,3,g-8,3,1.4,-.5); leaf(c,9,g-5,3,1.4,.5)
        for (x,y) in((3,g-3),(9,g-8)):
            m,i=c.poly([(x-2,y-2),(x+2,y-2),(x+1,y+3),(x-1,y+3)],.9,.4); c.paint(m,i,RED if stage==3 else ['#1d4a18','#4cb43a','#9be07a'],'#3a0a08' if stage==3 else '#143a1c')
    elif kind=='uva':
        for y in range(2,g): c.px(6,y,'#4a6a2a')
        leaf(c,3,g-12,3,2,-.4); leaf(c,9,g-9,3,2,.4)
        if stage==3:
            for k,(x,y) in enumerate(((4,g-6),(6,g-6),(8,g-6),(5,g-4),(7,g-4),(6,g-2))): ball(c,x,y,1.6,PUR,'#1a0a2a')
        else:
            for (x,y) in((5,g-5),(7,g-5),(6,g-3)): ball(c,x,y,1.3,['#2f6a1a','#5aa83a','#9be07a'],'#1d4a18')
    elif kind=='calabaza':
        leaf(c,3,g-9,3,2,-.5); leaf(c,9,g-8,3,2,.5)
        r=2.4 if stage==2 else 4.2
        m,i=c.ell(6,g-r,r*1.2,r); c.paint(m,i,ORG if stage==3 else ['#1d4a18','#4cb43a','#9be07a'],'#5a2008' if stage==3 else '#143a1c')
        if stage==3: c.pts([(4,g-5),(4,g-3),(8,g-5),(8,g-3)],'#c05a10'); c.pts([(6,g-9),(6,g-8)],'#2f7d32')
    elif kind=='girasol':
        stem(c,6,5,g); leaf(c,3,g-6,3,1.4,-.4); leaf(c,9,g-4,3,1.4,.4)
        if stage==3:
            for a in range(0,360,45): c.pts([(6+3.6*math.cos(math.radians(a)),4+3.6*math.sin(math.radians(a)))],'#ffd84d'); c.pts([(6+2.6*math.cos(math.radians(a+22)),4+2.6*math.sin(math.radians(a+22)))],'#ffc41a')
            ball(c,6,4,2,['#3a2008','#6b4a1f','#8a5a2c'],None)
        else: ball(c,6,5,2.2,['#2f7d32','#4cb43a','#9be07a'],'#143a1c')
    else:  # florlunar
        stem(c,6,6,g,'#3f6a8a'); leaf(c,3,g-5,3,1.3,-.5,['#1a3a5a','#3f6a8a','#6a9ad0','#a8c8f0']); leaf(c,9,g-3,3,1.3,.5,['#1a3a5a','#3f6a8a','#6a9ad0','#a8c8f0'])
        if stage==3:
            for a in range(0,360,60): c.pts([(6+3.4*math.cos(math.radians(a)),5+3.4*math.sin(math.radians(a)))],'#dfe9ff'); c.pts([(6+2.4*math.cos(math.radians(a)),5+2.4*math.sin(math.radians(a)))],'#ffffff')
            ball(c,6,5,1.6,['#e0b030','#ffe98a'],None); c.pts([(2,1),(10,2),(1,7)],'#ffffff')
        else: ball(c,6,6,2,['#3f6a8a','#9fb8e0'],'#1a3a5a')
    return c
def soil():
    c=C(36,27)
    m,i=c.rr(0,0,35,26,2); c.paint(m,i,['#8a6a3a','#c8a86a','#e6cd92'],'#5a4020')
    m,i=c.rr(3,3,32,23,1); c.paint(m,np.zeros(m.shape)+.5,['#3a2008','#5a3a18','#7a5428'],None)
    for y in(10,17):
        c.pts([(x,y) for x in range(4,32)],'#2a1606'); c.pts([(x,y+1) for x in range(4,32)],'#8a6a3a')
    for k in range(40): c.px(4+(k*7)%28,4+(k*11)%19,'#9a7438')
    return c
def tree(stage,fruits):
    c=C(33,54); cx=16
    if stage==1:
        stem(c,cx,44,52,'#7a4a1e'); stem(c,cx+1,44,52,'#5a3a14'); leaf(c,cx-3,44,3,1.6,-.6); leaf(c,cx+4,42,3,1.6,.6); leaf(c,cx,40,2.5,1.4,-.2); return c
    th=26 if stage==3 else 16; cr=14 if stage==3 else 9; top=53-th
    m,i=c.rr(cx-3,top,cx+3,53,1); c.paint(m,i,['#3a2008','#6b4a1f','#8a5a2c','#a8713a'],'#2a1404')
    m,i=c.poly([(cx-3,52),(cx-7,53),(cx-3,53)],.7,.5); c.paint(m,i,['#6b4a1f','#8a5a2c'],None)
    cy=top-cr+8
    for (dx,dy,r,ramp) in((-cr*.45,cr*.15,cr*.62,GRN),(cr*.45,cr*.2,cr*.62,GRN),(0,-cr*.1,cr*.78,GRN),(-cr*.15,-cr*.4,cr*.5,GRN)):
        m,i=c.ell(cx+dx,cy+dy,r,r*.9); c.paint(m,i*.85+.1,['#1a4a22','#2f7d32','#3f9a3c','#58b84a','#8fdc66'],'#12361a')
    if stage==3:
        for k,(dx,dy) in enumerate(((-9,-1),(6,-8),(10,2))):
            if k<fruits: ball(c,cx+dx,cy+dy,2.6,RED,'#3a0a08'); c.pts([(cx+dx-1,cy+dy-1)],'#ffd0c0'); c.px(cx+dx,cy+dy-3,'#3a2a14')
    return c
def flowers(n,fr):
    c=C(n*6,12); cols=[('#ff8fb1','#ffd0e0'),('#ffd84d','#fff7b0'),('#ffffff','#eef2ff'),('#b99cff','#e0d4ff'),('#ff7a5c','#ffc0b0')]
    for k in range(n):
        x=3+k*6; sw=1 if (fr+k)%2 else 0; y=3+(k%3)
        stem(c,x,y+1,11); leaf(c,x-2,8,2,1,-.5); 
        a,b=cols[k%5]
        for (dx,dy) in((-1,0),(1,0),(0,-1),(0,1)): ball(c,x+sw+dx*1.6,y+dy*1.6,1.4,[a,b],None)
        c.pts([(x+sw,y)],'#ffd84d')
    return c
def can():
    c=C(15,12); R=['#2a6a9a','#4aa8e0','#6ec6ff','#cfeeff']
    m,i=c.rr(2,4,10,11,1); c.paint(m,i,R,'#123a5a')
    m,i=c.poly([(10,6),(15,2),(15,4),(10,9)],.8,.5); c.paint(m,i,R,'#123a5a')
    for k in range(3): c.pts([(3+k*0,2+k*0)],'#123a5a')
    c.pts([(3,3),(4,2),(5,2),(6,2),(7,3)],'#123a5a'); c.pts([(2,6),(2,7),(1,7)],'#123a5a')
    return c
def lounger():
    c=C(33,18); B=['#1a4a7a','#2b7fc4','#4aa8e8','#8fd3ff']
    for x in(4,27): m,i=c.rr(x,13,x+2,17,0); c.paint(m,i,['#8f9ca8','#cfd6de','#ffffff'],'#4a5460')
    m,i=c.poly([(0,2),(11,8),(11,14),(0,9)],.85,.4); c.paint(m,i,B,'#0e2a48')
    m,i=c.rr(10,9,32,14,1); c.paint(m,i,B,'#0e2a48')
    for x in range(14,31,4): c.pts([(x,10),(x,11),(x,12)],'#ffffff')
    m,i=c.rr(0,2,4,6,1); c.paint(m,i,['#e0d0a8','#fff8e6'],'#6a5a38')
    m,i=c.rr(28,10,32,14,1); c.paint(m,i,['#a82020','#e0523f','#ff8a7a'],'#5a1010')
    return c
def pool(fr,ring):
    c=C(54,30)
    m,i=c.rr(0,0,53,29,4); c.paint(m,i,['#bdb49c','#e9e4d6','#fffdf2'],'#6a6450')
    m,i=c.rr(4,5,49,25,3); c.paint(m,np.zeros(m.shape)+.5,['#1a5aa0','#2b7fc4','#3b9be0','#5ab4f0'],'#1a4a80')
    for k,y in enumerate(range(8,24,4)):
        for x in range(6+((k+fr)%2)*3,46,8): c.pts([(x,y),(x+1,y),(x+2,y),(x+3,y)],'#8fd3ff')
    for k in range(6): c.px(7+k*8+(fr*2)%5,6+(k*5)%17,'#dff3ff')
    for x in(7,12): m,i=c.rr(x,0,x+1,11,0); c.paint(m,i,['#8f9ca8','#cfd6de','#ffffff'],'#4a5460')
    c.pts([(x,2) for x in range(7,13)],'#cfd6de'); c.pts([(x,8) for x in range(7,13)],'#9aa5b1')
    if ring:
        m,i=c.ell(33,17+(fr%2),8,5); c.paint(m,i,['#c02a50','#ff6a8a','#ffa0b8','#ffd0dc'],'#6a1028')
        m,i=c.ell(33,17+(fr%2),3.5,2); c.paint(m,np.zeros(m.shape)+.2,['#1a5aa0','#2b7fc4'],None,dither=False)
        for a in range(0,360,60): c.px(33+6.3*math.cos(math.radians(a)),17+(fr%2)+3.7*math.sin(math.radians(a)),'#ffffff')
    return c
def poolfront(fr):
    c=C(48,9)
    m,i=c.rr(0,0,47,8,2); c.paint(m,np.zeros(m.shape)+.55,['#2b7fc4','#3b9be0','#5ab4f0'],None)
    c.pts([(x,0) for x in range(48)],'#8fd3ff')
    for x in range(fr*3,45,6): c.pts([(x+1,4),(x+2,4),(x+3,4)],'#8fd3ff')
    for k in range(3):
        q=((fr/3)+k/3)%1; c.px(10+k*12,int(1-q*0),'#dff3ff')
    return c
BODY=[['#27401a','#3b5a26','#5a8a34','#7fae45','#9cbf58','#b8d474','#dcec9c'],
      ['#3a3410','#5a5018','#7f7424','#a39a4a','#c0b868','#dad48e','#ece8b4'],
      ['#7a1f4a','#b0326e','#e0508f','#ff7ab0','#ffb0d0','#ffe0ee','#fff0f6']]
_V=[0]
def _crit(c,cx,cy,rx,ry):
    m,i=c.ell(cx,cy,rx,ry); c.paint(m,i*.8,BODY[_V[0]],'#1d2a12' if _V[0]!=2 else '#5a1238'); return m
def glasses(c,x,y,w):
    c.pts([(xx,y) for xx in range(x,x+w)],'#15151f'); c.pts([(xx,y+1) for xx in range(x,x+w)],'#15151f')
    c.pts([(x+1,y),(x+w-3,y)],'#8a9ac0'); c.pts([(x+w//2,y-1),(x+w//2,y)],'#15151f')
def pet_sun(fr,v=0):
    _V[0]=v; c=C(36,24); cy=15
    _crit(c,18,cy,16,8+(fr%2)*.5)
    stem(c,6,6,9,'#2f7d32'); leaf(c,9,7,3,1.5,-.4)
    glasses(c,9,cy-4,10); glasses(c,22,cy-4,6) if False else None
    c.pts([(10,cy+1),(11,cy+1)],'#ffa0c0'); c.pts([(24,cy+1),(25,cy+1)],'#ffa0c0')
    c.pts([(15,cy+3),(16,cy+4),(17,cy+4),(18,cy+3)],'#4a1f2e')
    if fr%2: c.pts([(30,3),(30,5),(29,4),(31,4)],'#fff8c0')
    return c
def pet_pool(fr,v=0):
    _V[0]=v; c=C(33,27); y0=6+(fr%2)
    m=_crit(c,16,y0+9,13,9)
    stem(c,16,y0-4,y0,'#2f7d32'); leaf(c,19,y0-3,3,1.5,-.4)
    for sx in(-1,1):
        x=16+sx*5; 
        for dy in range(-3,3):
            for dx in range(0,2): c.px(x+dx-(1 if sx>0 else 0),y0+8+dy,'#1a1230')
        c.pts([(x-(1 if sx>0 else 0),y0+6)],'#ffffff')
    c.pts([(10,y0+12),(11,y0+12),(21,y0+12),(22,y0+12)],'#ffa0c0'); c.pts([(14,y0+14),(15,y0+15),(16,y0+15),(17,y0+14)],'#4a1f2e')
    m,i=c.ell(16,y0+18,15,5); c.paint(m,i,['#c02a50','#ff6a8a','#ffa0b8','#ffd0dc'],'#6a1028')
    m,i=c.ell(16,y0+18,9,2.4); c.paint(m,np.zeros(m.shape)+.2,['#1a5aa0','#2b7fc4'],None,dither=False)
    return c
def umbrella():
    c=C(36,30); cx=18
    for y in range(11,30): c.px(cx,y,'#6b4a1f'); c.px(cx+1,y,'#4a321a'); c.px(cx-1,y,'#a8713a') if y>12 else None
    for y in range(1,13):                                   # casquete: semielipse con gajos
        hw=int(17*math.sqrt(max(0,1-((12-y)/11.0)**2)))
        for x in range(cx-hw,cx+hw+1):
            band=((x-(cx-17))//4)%2
            base=['#e0523f','#fff8e6'][band]
            sh=(x-cx)/17.0
            col=mix_(base,'#000000',.12+.12*max(0,sh)) if sh>0 else mix_(base,'#ffffff',.18*(-sh))
            c.px(x,y,col)
    for x in range(cx-17,cx+18):                            # borde festoneado
        if (x-cx+17)%4 in (0,1): c.px(x,12,'#7a1410')
    c.pts([(cx,0),(cx,1)],'#ffd84d'); c.px(cx-5,4,'#ffffff')
    return c
def mix_(a,b,t):
    A=[int(a[i:i+2],16) for i in (1,3,5)]; B=[int(b[i:i+2],16) for i in (1,3,5)]
    return '#%02x%02x%02x'%tuple(round(x+(y-x)*t) for x,y in zip(A,B))
