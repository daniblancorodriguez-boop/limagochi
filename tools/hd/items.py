# Objetos de la casa HD: dibujo procedural (el ajuste al hueco de cada objeto lo hace tools/build_hd_items.py).
from lib import *
WOOD=['#3e1f05','#6e3a0c','#975012','#b8742a','#d9a054']
OR=['#8a2e00','#c24a05','#ff6a10','#ff8a3a','#ffb070']
LG=['#1c5a1c','#2f8a2a','#4cb43a','#7fd94f','#b4f07a']
BR=['#4a2a10','#7a4a1e','#a8692e','#c98a4a','#e5b273']
def glow(c,cx,cy,r,col=(255,240,160)):
    for y in range(c.h):
        for x in range(c.w):
            d=math.hypot(x-cx,y-cy)
            if d<r and (1-d/r)*.55>B[y%4,x%4]: c.a[y,x]=col+(255,)
def shadow(c,cx,y,rx):
    pass
def bed():
    c=C(); shadow(c,32,60,30)
    m,i=c.rr(8,8,55,34,3); c.paint(m,i,WOOD,'#2a1404')
    for x in(8,50):
        m,i=c.ell(x+2.5,8,3.5,3.5); c.paint(m,i,WOOD,'#2a1404')
    m,i=c.rr(7,28,56,50,4); c.paint(m,i,['#3f8a48','#5ea866','#8fe680','#b9e9aa'],'#1f4a24')
    m,i=c.rr(13,21,35,33,4); c.paint(m,i,['#aab2c0','#cdd4de','#eef2f8','#ffffff'],'#5a6478')
    m,i=c.rr(8,36,55,47,2); c.paint(m,i,['#3f8a48','#5ea866','#74c768','#9ce38c','#c3f2b4'],'#1f4a24')
    c.pts([(x,38) for x in range(10,54)],'#d8f8c8')
    m,i=c.rr(6,46,57,57,3); c.paint(m,i,WOOD,'#2a1404')
    for x in(6,51):
        m,i=c.rr(x,56,x+6,61,1); c.paint(m,i,WOOD,'#2a1404')
    return c
def sofa():
    c=C(); shadow(c,32,59,30)
    m,i=c.rr(8,14,55,38,6); c.paint(m,i,OR,'#5a1c00')
    for x in(20,32,44): c.pts([(x,22),(x+1,22),(x,23),(x+1,23)],'#8a2e00')
    m,i=c.rr(6,44,57,54,2); c.paint(m,i,OR[:4],'#5a1c00')
    for x0,x1 in((11,31),(32,52)):
        m,i=c.rr(x0,32,x1,47,4); c.paint(m,i,OR,'#5a1c00')
    for x0,x1 in((2,12),(51,61)):
        m,i=c.rr(x0,24,x1,52,5); c.paint(m,i,OR,'#5a1c00')
    for x in(8,54): m,i=c.rr(x,53,x+2,59,0); c.paint(m,i,WOOD,'#2a1404')
    return c
def tv(on=True):
    c=C(); K=['#0e1018','#1b1f2b','#2d3445','#454e66']
    m,i=c.rr(2,12,61,52,3); c.paint(m,i,K,'#05060a')
    sm,_=c.rr(6,16,57,47,1)
    for y in range(16,48):
        t=(y-16)/31
        col=(int(30+60*t),int(60+90*t),int(130+80*t)) if on else (int(16+10*t),int(20+12*t),int(30+16*t))
        for x in range(6,58):
            if sm[y,x]: c.a[y,x]=col+(255,)
    if on:
        for x,y in[(12,21),(21,19),(40,22),(50,20),(30,24)]: c.px(x,y,'#ffffff')
        mm,ii=c.ell(47,26,4,4); c.paint(mm,ii,['#e8c860','#fff3a8'],None,clip=sm)
        h1,hi=c.ell(18,52,30,13); c.paint(h1,hi,['#1c5a2a','#2f8a44','#59c25a'],None,clip=sm&(c.Y>36))
        h2,hi=c.ell(46,54,26,15); c.paint(h2,hi*.8,['#16402a','#1f6a38','#3f9a52'],None,clip=sm&(c.Y>38))
    for x0 in range(6,58,14):
        for y in range(16,48):
            x=int(x0+(47-y)*.9)
            if 6<=x<=57 and (x+y)%2==0: c.a[y,x]=(c.a[y,x]*.78+255*.22).astype(np.uint8)
    c.px(56,49,'#ff4040' if on else '#5a1010')
    return c
def teddy():
    c=C(); shadow(c,32,60,17)
    for x in(21,43):
        m,i=c.ell(x,15,5.5,5.5); c.paint(m,i,BR,'#2a1404'); m,i=c.ell(x,16,2.6,2.6); c.paint(m,i,['#c2506a','#e0809a'],None)
    for sx,rot in((-1,.5),(1,-.5)):
        m,i=c.ell(32+sx*15,41,4.8,9,rot=rot*-1); c.paint(m,i,BR,'#2a1404')
    for x in(23,41):
        m,i=c.ell(x,56,6.5,5.5); c.paint(m,i,BR,'#2a1404'); m,i=c.ell(x,57,3,2.6); c.paint(m,i,['#c98a4a','#e5b273'],None)
    m,i=c.ell(32,43,13,14); c.paint(m,i,BR,'#2a1404')
    m,i=c.ell(32,45,7.5,8.5); c.paint(m,i,['#c9a070','#e5c898','#f7e6c0'],None)
    m,i=c.ell(32,25,13,11.5); c.paint(m,i,BR,'#2a1404')
    m,i=c.ell(32,29,6.5,5); c.paint(m,i,['#c9a070','#e5c898','#f7e6c0'],'#7a4a1e')
    m,i=c.ell(32,26.5,2.6,1.8); c.flat(m,'#2a1208')
    c.px(31,26,'#8a6a5a'); c.pts([(32,29),(32,30),(30,31),(34,31)],'#2a1208')
    for x in(26,38):
        for dy in range(-1,2): c.px(x,22+dy,'#1a0e08')
        c.px(x,21,'#1a0e08')
        c.px(x-0,21,'#ffffff') if False else None
    c.pts([(25,22),(37,22)],'#ffffff') if False else None
    for ang,(x,y) in((0,(27,37)),(1,(37,37))):
        m,i=c.ell(x,y,3.6,2.6,rot=.6 if ang==0 else -.6); c.paint(m,i,['#a01830','#d83850','#ff6a80'],'#601020')
    m,i=c.ell(32,37,2.2,2.2); c.paint(m,i,['#a01830','#d83850'],'#601020')
    return c
def ball():
    c=C(); shadow(c,32,58,18)
    m,i=c.ell(32,35,22,22); c.paint(m,i,['#8a90a0','#b8bccb','#e0e4ee','#f6f8fc','#ffffff'],'#14151f')
    D=['#05050c','#14151f','#2a2d3c']
    pent=lambda cx,cy,r,rot=0:[(cx+r*math.sin(math.radians(a+rot)),cy-r*math.cos(math.radians(a+rot))) for a in range(0,360,72)]
    pm,pi=c.poly(pent(32,35,8),.7,.2); c.paint(pm,pi,D,None,dither=False)
    for k in range(5):
        a=math.radians(k*72+36); x=32+19*math.sin(a); y=35-19*math.cos(a)
        qm,qi=c.poly(pent(x,y,7,k*72+36+180),.6,.2); c.paint(qm,qi,D,None,dither=False,clip=m)
        x1=32+8*math.sin(math.radians(k*72)); y1=35-8*math.cos(math.radians(k*72))
        for t in range(0,11):
            xx=x1+(32+13*math.sin(math.radians(k*72))-x1)*t/10; yy=y1+(35-13*math.cos(math.radians(k*72))-y1)*t/10
            c.px(xx,yy,'#1d1f2b')
    c.pts([(21,23),(22,22),(23,21),(24,21)],'#ffffff'); c.pts([(20,25),(20,26)],'#ffffff')
    return c
def lamp(on=True):
    c=C()
    m,i=c.ell(32,59,9,3); c.paint(m,i,['#2a1408','#4a2a14','#6e4426'],'#140a04')
    m,i=c.rr(30,16,33,58,1); c.paint(m,i,['#2a1408','#4a2a14','#6e4426','#8a5a36'],'#140a04')
    ramp=['#7a5e50','#a08474','#c8aa92','#ecd2ae','#fff0cc'] if on else ['#4a403c','#665a54','#80726a','#9a8a80','#b0a094']
    m,i=c.poly([(22,2),(42,2),(48,18),(16,18)],.9,.45); c.paint(m,i,ramp,'#3a2418')
    m,i=c.ell(32,18,16,2.6); c.paint(m,i,['#ffe6a0','#fff3c4','#ffffff'] if on else ['#8a7a68','#a89888'],'#8a6a3a')
    if on: c.pts([(29,5),(29,8),(28,12),(27,15)],'#fff7e0')
    return c
def plant():
    c=C()
    for x0,y0,x1,y1 in[(32,44,22,28),(32,44,42,28),(32,44,32,8),(32,44,24,16),(32,44,40,16),(32,44,27,38)]:
        for t in range(11): c.px(x0+(x1-x0)*t/10,y0+(y1-y0)*t/10,'#1f5a1f')
    for (x,y,rx,ry,rot) in[(20,28,7,3.6,-.6),(44,28,7,3.6,.6),(32,10,4,9,0),(24,15,6.5,3.4,-.5),(40,15,6.5,3.4,.5),(25,39,6,3,-.3)]:
        m,i=c.ell(x,y,rx,ry,rot=rot); c.paint(m,i,LG,'#0e3a10')
        for t in range(-int(rx)+2,int(rx)-1,2): c.px(x+t*math.cos(rot),y+t*math.sin(rot),'#b4f07a')
    m,i=c.poly([(22,46),(42,46),(39,61),(25,61)],.9,.4); c.paint(m,i,['#5a1c0a','#9a3a1c','#d0542f','#f08a6a'],'#3a1006')
    m,i=c.rr(20,43,44,48,2); c.paint(m,i,['#7a2a14','#b8421f','#e0583a','#f8a080'],'#3a1006')
    return c
def picture():
    c=C(); shadow(c,32,57,26)
    m,i=c.rr(6,13,57,51,2); c.paint(m,i,WOOD,'#2a1404')
    m,i=c.rr(10,17,53,47,1); c.paint(m,i,['#d8c8a0','#f2e6c4','#fff8e0'],None)
    sm,_=c.rr(13,20,50,44,0)
    for y in range(20,45):
        t=(y-20)/24; col=(int(93+(198-93)*t),int(185+(236-185)*t),int(255+(255-255)*t))
        for x in range(13,51):
            if sm[y,x]: c.a[y,x]=col+(255,)
    mm,ii=c.ell(41,27,4.5,4.5); c.paint(mm,ii,['#f0a020','#ffd84d','#fff08a'],None,clip=sm)
    cm,ci=c.ell(22,26,6,2.6); c.paint(cm,ci,['#d8e8f4','#ffffff'],None,clip=sm,dither=False)
    h1,hi=c.ell(22,50,24,13); c.paint(h1,hi,['#2f7a3a','#4cb43a','#8fe060'],None,clip=sm)
    h2,hi=c.ell(46,52,20,12); c.paint(h2,hi*.8,['#1f5a2a','#2f8a44','#59c25a'],None,clip=sm)
    for x,y in[(24,40),(34,39),(44,41)]: c.pts([(x,y),(x+1,y)],'#ff7aa0')
    for k in range(3):
        for y in range(18,46):
            x=int(14+k*13+(46-y)*.7)
            if 11<=x<=52 and (y%2==0): c.a[y,x]=(c.a[y,x]*.65+255*.35).astype(np.uint8)
    return c
def rug():
    c=C(); 
    for k in range(-13,14,2):
        for sx in(-1,1):
            c.px(32+sx*31,40+k*.8,'#fff0d6')
    m,i=c.ell(32,40,30,17); c.paint(m,i*.7+.2,['#a83a5a','#d0587e','#ee82a0','#ffb4c8'],'#6a1a34')
    m,i=c.ell(32,40,23,12); c.paint(m,i*.5+.4,['#f0d8b8','#fff0d6','#fffaf0'],'#c0587a',dither=False)
    m,i=c.ell(32,40,16,8); c.paint(m,i*.7+.2,['#d0587e','#ee82a0','#ffb4c8'],'#a83a5a')
    m,i=c.ell(32,40,8,3.8); c.paint(m,i*.5+.4,['#f0d8b8','#fff0d6','#fffaf0'],'#c0587a',dither=False)
    for a in range(0,360,20):
        c.px(32+19.5*math.cos(math.radians(a)),40+10*math.sin(math.radians(a)),'#c0587a')
        c.px(32+26.5*math.cos(math.radians(a+10)),40+14.2*math.sin(math.radians(a+10)),'#ffe4ec')
    return c
def piano():
    c=C(); shadow(c,32,60,28)
    K=['#07070d','#14141f','#262636','#3c3c52']
    for x in(12,45):
        m,i=c.rr(x,44,x+3,60,0); c.paint(m,i,K,'#000000')
    m,i=c.poly([(8,30),(50,30),(60,9),(28,10)],.8,.4); c.paint(m,i,K,'#000000')
    c.pts([(30,12),(36,12),(42,11),(50,10),(55,10)],'#5a5a78')
    
    for x,y in((26,31),(27,32)): pass
    m,i=c.rr(6,28,57,44,4); c.paint(m,i,K,'#000000')
    c.pts([(x,29) for x in range(9,54)],'#5a5a78')
    m,i=c.rr(8,41,55,47,0); c.paint(m,i,['#c8ccd8','#e8ecf4','#ffffff'],'#000000')
    for x in range(8,56,3): c.pts([(x,y) for y in range(42,47)],'#9aa0b0')
    for x in range(11,54,3):
        if (x-11)//3%7 not in(2,6):
            m,i=c.rr(x,41,x+1,44,0); c.flat(m,'#14141f')
    m,i=c.rr(18,49,40,53,1); c.paint(m,i,WOOD,'#2a1404')
    c.pts([(54,22),(55,22),(55,18),(55,19),(55,20),(55,21),(56,18)],'#ffd84d')
    c.pts([(60,28),(61,28),(61,24),(61,25),(61,26),(61,27)],'#ffd84d') if False else None
    return c

ITEMS={'bed':[bed],'sofa':[sofa],'tv':[lambda:tv(False),lambda:tv(True)],'teddy':[teddy],'ball':[ball],'lamp':[lambda:lamp(False),lambda:lamp(True)],'plant':[plant],'picture':[picture],'rug':[rug],'piano':[piano]}
