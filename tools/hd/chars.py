# Personajes HD: generador procedural (cuerpo + accesorio por forma). Sin cara si face=False.
from lib import *
G=['#27401a','#3b5a26','#5a8a34','#7fae45','#a9d05f','#d0e888','#ecf7b8']
LEAF=['#1f5a2e','#2f8a44','#59c25a','#8fe07a']
EYE='#1a1230'
def shadow(c,cx,y,rx):
    m,_=c.ell(cx,y,rx,3); c.flat(m,'#c9c3a6')
def sprout(c,x,y,two=False,droop=False,col=LEAF):
    for i in range(7): c.px(x+(i//4 if not droop else 0),y-i,'#1f5a2e'); c.px(x+1+(i//4 if not droop else 0),y-i,'#2f8a44')
    if two:
        for sx,rot in((-1,.7),(1,-.7)):
            m,i=c.ell(x+sx*5+.5,y-9,5.5,2.6,rot=rot*sx*-1 if False else (-.6*sx)); c.paint(m,i,col,'#16402a')
    elif droop:
        m,i=c.ell(x+7,y-3,6,2.8,rot=.9); c.paint(m,i,['#5a5a1c','#7f7a2a','#a8a04a'],'#3a3a10')
    else:
        m,i=c.ell(x+5,y-8,6,2.8,rot=-.5); c.paint(m,i,col,'#16402a')
        c.pts([(x+2,y-6),(x+4,y-7),(x+6,y-8)],'#b8f0a0')
def eyes(c,cx,cy,sp=8,kind='oval',color=EYE):
    for sx in(-1,1):
        ex=cx+sx*sp
        if kind=='oval':
            for dy,(a,b) in zip(range(-3,3),[(0,1),(-1,2),(-1,2),(-1,2),(-1,2),(0,1)]):
                for dx in range(a,b+1): c.px(ex+dx,cy+dy,color)
            c.pts([(ex-1,cy-2),(ex,cy-2),(ex-1,cy-1)],'#ffffff'); c.pts([(ex+1,cy+1),(ex+1,cy+2)],'#7aa8ff')
        elif kind=='star':
            c.pts([(ex,cy-3),(ex,cy+3),(ex-3,cy),(ex+3,cy),(ex,cy),(ex-1,cy-1),(ex+1,cy-1),(ex-1,cy+1),(ex+1,cy+1)],'#ffd84d')
            c.pts([(ex,cy-1),(ex,cy+1),(ex-1,cy),(ex+1,cy)],'#fff7b0')
        elif kind=='angry':
            m,_=c.ell(ex,cy+1,2,2.4); c.flat(m,color); c.pts([(ex-1,cy),(ex,cy)],'#ffffff')
            for k in range(4): c.px(ex+sx*(-2+k)*-1,cy-3-(1 if k<2 else 0)+ (0),'#1d2a12')
            c.pts([(ex-sx*3,cy-4),(ex-sx*2,cy-4),(ex-sx*1,cy-3),(ex,cy-3),(ex+sx*1,cy-2)],'#1d2a12')
        elif kind=='dot':
            m,_=c.ell(ex,cy,1.8,2.2); c.flat(m,color); c.px(ex-1,cy-1,'#ffffff')
def cheeks(c,cx,cy,rx,col='#ff8fb1'):
    for sx in(-1,1):
        c.pts([(cx+sx*rx+i,cy+j) for i in(-2,-1,0,1) for j in(0,1) if not(abs(i)==2 and j==1)],col)
def mouth(c,cx,my,kind='smile'):
    k='#4a1f2e'
    if kind=='smile': c.pts([(cx-3,my),(cx-2,my+1),(cx-1,my+1),(cx,my+1),(cx+1,my+1),(cx+2,my+1),(cx+3,my)],k)
    elif kind=='smirk': c.pts([(cx-2,my+1),(cx-1,my+1),(cx,my+1),(cx+1,my),(cx+2,my),(cx+3,my-1)],k)
    elif kind=='frown': c.pts([(cx-3,my+2),(cx-2,my+1),(cx-1,my),(cx,my),(cx+1,my),(cx+2,my+1),(cx+3,my+2)],k)
    elif kind=='grin':
        m,_=c.ell(cx,my+1,4,2.5); c.flat(m,'#5a1a2a'); c.pts([(cx-1,my+2),(cx,my+2),(cx+1,my+2)],'#ff7aa0'); c.pts([(cx-3,my),(cx+3,my)],'#ffffff')
    elif kind=='fangs':
        c.pts([(cx-3,my),(cx-2,my),(cx-1,my),(cx,my),(cx+1,my),(cx+2,my),(cx+3,my)],k); c.pts([(cx-3,my+1),(cx-3,my+2),(cx+3,my+1),(cx+3,my+2)],'#ffffff')
    elif kind=='tongue':
        c.pts([(cx-3,my),(cx-2,my+1),(cx-1,my+1),(cx,my+1),(cx+1,my+1),(cx+2,my+1),(cx+3,my)],k); c.pts([(cx,my+2),(cx+1,my+2),(cx,my+3),(cx+1,my+3)],'#ff6f9a')
def blob(c,cx=32,cy=40,rx=21,ry=17,ramp=G,out='#1d2a12',belly=True):
    shadow(c,cx,cy+ry+1,rx*.9)
    m,i=c.ell(cx,cy,rx,ry); c.paint(m,i*.8,ramp,out)
    return m
def form(k,face=True):
    c=C(); cx,cy=32,40
    if k=='egg':
        shadow(c,32,57,17)
        m,i=c.ell(32,38,16,19); c.paint(m,i,['#9ab08a','#c4d4b0','#e6efd8','#fbfff2'],'#1d2a12')
        for (x,y,rx,ry) in[(26,30,4,3),(38,40,5,4),(28,46,3,2.5),(36,27,2.5,2)]:
            m2,i2=c.ell(x,y,rx,ry); c.paint(m2,i2,['#4f7a2c','#7d9f45','#a8c860'],None,clip=m)
        return c
    if k=='baby':
        blob(c,32,46,13,11); sprout(c,32,35); eyes(c,32,45,5); cheeks(c,32,48,9); mouth(c,32,50); return c
    if k=='gominola':
        P=['#7a1f4a','#b0326e','#e0508f','#ff7ab0','#ffb0d0','#ffe0ee']
        shadow(c,32,58,19); m,i=c.ell(32,38,18,18); c.paint(m,i,P,'#5a1238')
        m2,i2=c.ell(32,55,19,3.5); c.paint(m2,i2,['#7a1f4a','#b0326e','#e0508f'],'#5a1238')
        c.pts([(24,28),(25,27),(26,26),(27,26),(28,26)],'#ffffff'); c.pts([(23,30),(23,31)],'#ffffff')
        eyes(c,32,38,8,'dot'); cheeks(c,32,42,12,'#ff4f87'); mouth(c,32,46,'smile'); return c
    ramp=G
    body=dict(rx=21,ry=17)
    if k=='marchita': ramp=['#3a3410','#5a5018','#7f7424','#a39a4a','#c0b868','#dad48e','#ece8b4']
    if k=='glotona': blob(c,32,44,25,14,ramp)
    else: blob(c,32,40,21,17,ramp)
    top=23; mid=40
    if k=='glotona': top=30; mid=44
    if k in('child_good','teen_good','guerrera','glotona'): sprout(c,32,top+1)
    if k=='teen_good':
        for (x,y) in[(52,26),(14,22)]:
            c.pts([(x,y-3),(x,y+3),(x-3,y),(x+3,y),(x,y)],'#ffd84d'); c.px(x,y,'#fff7b0')
    if k in('child_naughty','teen_naughty'):
        for i,x in enumerate(range(24,41,3)):
            h=6+(i%2)*2
            for yy in range(h): c.px(x,top+2-yy,'#1d2a12'); c.px(x+1,top+2-yy,'#27401a' if yy<h-1 else '#1d2a12')
        for x,y in[(20,42),(23,46),(42,45)]: c.px(x,y,'#6b4a1f')
    if k=='teen_naughty':
        m,i=c.rr(11,32,53,36,1); c.paint(m,i,['#b85a10','#e0802a','#ffa84a'],'#8a3a08')
        c.pts([(54,34),(55,35),(56,37),(55,38),(57,36)],'#f29a3c'); c.pts([(8,50),(8,51),(9,52),(8,53)],'#ffd84d')
    if k=='flor':
        c.pts([(32,24),(32,23),(32,22)],'#2f8a44')
        for dx,dy in[(0,-4),(4,-1),(-4,-1),(-2,3),(2,3)] if False else[(0,-5),(4,-2),(-4,-2),(-3,3),(3,3)]:
            m,i=c.ell(32+dx,18+dy,3.2,3.2); c.paint(m,i,['#b83e72','#e0609a','#ff8fb1','#ffc0d6'],'#7a1f4a')
        m,i=c.ell(32,18,2.6,2.6); c.paint(m,i,['#e0a020','#ffd84d','#fff08a'],'#a06a08')
    if k=='brote': sprout(c,32,top+1,two=True)
    if k=='marchita': sprout(c,32,top+1,droop=True); c.pts([(45,35),(45,36),(46,37),(45,38),(44,37)],'#6ec6ff'); c.px(45,36,'#c4ecff'); c.pts([(22,41),(22,42),(22,43)],'#6ec6ff')
    if k=='guerrera':
        m,i=c.rr(11,32,53,36,1); c.paint(m,i,['#8a2a20','#c23d2b','#e8604a'],'#5a1810')
        c.pts([(53,35),(55,36),(57,38),(56,40),(58,39),(54,37)],'#c23d2b'); c.pts([(55,37),(56,38),(57,40)],'#8a2a20')
    if k=='grunona':
        for sx in(-1,1):
            c.pts([(32+sx*(14+j),25-j*1) for j in range(0)],'#000000')
            m,i=c.poly([(32+sx*10,28),(32+sx*18,15),(32+sx*19,28)],.9,.5); c.paint(m,i,['#b85a10','#e0802a','#ffa84a'],'#6a3008')
        for (x,y) in[(50,28),(54,28),(52,26),(52,30),(48,26),(56,30),(48,30),(56,26)]:
            pass
        m,i=c.ell(51,28,5,5); c.paint(m,i,['#8a1818','#c23030','#ff5a50'],'#5a0e0e')
        c.pts([(50,27),(52,29),(50,29),(52,27)],'#ffd0c0')
    if k=='rebelde':
        pts=[(22,30),(24,17),(28,24),(32,12),(36,24),(40,17),(42,30)]
        m,i=c.poly(pts,.9,.5); c.paint(m,i,['#7a1410','#b8261c','#e84c3a','#ff7a60'],'#4a0a08')
    if k=='piruleta':
        c.pts([(32,y) for y in range(15,26)],'#e8e0d0'); c.pts([(33,y) for y in range(15,26)],'#b8b0a0')
        m,i=c.ell(32,12,8,8); c.paint(m,i,['#c24a7a','#e86a9a','#ffa0c0','#fff0f6'],'#7a1f4a')
        for t in range(0,40):
            a=t*.32; r=.7+t*.17; c.px(32+r*math.cos(a),12+r*math.sin(a),'#ffffff')
    if k=='estrella':
        for (x,y) in[(10,18),(54,20),(8,36),(56,34)]:
            c.pts([(x,y-3),(x,y+3),(x-3,y),(x+3,y),(x,y)],'#ffe27a'); c.px(x,y,'#ffffff')
        P5=[(32+9*math.sin(math.radians(a)),15-9*math.cos(math.radians(a))) for a in range(0,360,72)]
        pts=[]
        for n in range(5):
            a=math.radians(n*72); b=math.radians(n*72+36)
            pts+= [(32+9*math.sin(a),16-9*math.cos(a)),(32+4*math.sin(b),16-4*math.cos(b))]
        m,i=c.poly(pts,.95,.55); c.paint(m,i,['#c08a10','#f0b820','#ffd84d','#fff08a'],'#7a5408')
    if not face: return c
    # face
    ey=cy-3 if k!='glotona' else cy-2
    kind={'piruleta':'star','estrella':'star','grunona':'angry','rebelde':'angry'}.get(k,'oval')
    if k=='guerrera' or k=='teen_naughty': ey=cy+1
    sp=8 if k!='glotona' else 11
    eyes(c,cx,ey,sp,kind)
    if k in('rebelde',): pass
    cheeks(c,cx,cy+3 if k!='glotona' else cy+3,13 if k!='glotona' else 17,'#ffa0c0' if k in('piruleta','estrella','flor','child_good','teen_good','brote','glotona') else '#ff8fb1')
    mk={'child_naughty':'smirk','teen_naughty':'smirk','marchita':'frown','guerrera':'grin','grunona':'fangs','rebelde':'smirk','glotona':'tongue','piruleta':'smile','estrella':'smile'}.get(k,'smile')
    mouth(c,cx,cy+7,mk)
    if k=='glotona': c.pts([(34,cy+11),(34,cy+12),(34,cy+13)],'#6ec6ff'); c.px(34,cy+14,'#c4ecff')
    return c
