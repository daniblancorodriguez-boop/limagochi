# Insectos HD (11 especies). Tamaño = 3 px de dibujo por cada píxel del bicho clásico; en el juego se pintan a la mitad (6 px de búfer por unidad... ver drawProp con escala .5).
from lib import *
K='#2a2433'
def mk(w9,h9): return C(w9*3,h9*3)
def body(c,cx,cy,rx,ry,ramp,ol=K,rot=0):
    m,i=c.ell(cx,cy,rx,ry,rot=rot); c.paint(m,i,ramp,ol); return m
def wing(c,cx,cy,rx,ry,ramp,rot,ol='#3a2030'):
    m,i=c.ell(cx,cy,rx,ry,rot=rot); c.paint(m,i,ramp,ol)
def butterfly(w9,h9,main,dark,spot,fr):
    c=mk(w9,h9); W=c.w; H=c.h; cx=W//2; cy=H//2
    R=[dark,main,main,spot]
    if fr==0:
        for s in(-1,1):
            wing(c,cx+s*W*.27,cy-H*.12,W*.24,H*.3,[dark,main,spot],s*-.5); wing(c,cx+s*W*.22,cy+H*.25,W*.15,H*.2,[dark,main],s*.5)
            c.pts([(cx+s*W*.3,cy-H*.15),(cx+s*W*.3+1,cy-H*.15)],'#ffffff')
    else:
        for s in(-1,1): wing(c,cx+s*3,cy,3,H*.38,[dark,main,spot],s*.1)
    body(c,cx,cy,1.4,H*.38,['#15101c',K,'#4a3a5a'],'#15101c')
    c.pts([(cx-2,cy-H*.38),(cx-3,cy-H*.38-2),(cx+2,cy-H*.38),(cx+3,cy-H*.38-2)],K)
    return c
def mariquita():
    c=mk(9,6); W,H=c.w,c.h; cx=W//2
    body(c,cx,H*.55,W*.38,H*.42,['#8a1810','#e0392f','#ff6a5a','#ffb0a0'],K)
    c.pts([(cx,y) for y in range(3,H-2)],K)
    for (x,y) in((cx-6,H*.4),(cx+6,H*.4),(cx-5,H*.72),(cx+5,H*.72)): m,_=c.ell(x,y,1.8,1.8); c.flat(m,K)
    m,i=c.ell(cx,3,4,2.6); c.paint(m,i,['#15101c',K,'#4a3a5a'],'#15101c'); c.pts([(cx-2,2),(cx+2,2)],'#ffffff')
    return [c]
def caracol():
    out=[]
    for f in range(2):
        c=mk(10,6); W,H=c.w,c.h
        m,i=c.rr(1,H-7,W-3,H-2,3); c.paint(m,i,['#8a8a5a','#c8c090','#efe8c0'],'#4a4a2a')
        c.pts([(W-3,H-6),(W-2,H-8-f),(W-1,H-10-f)],'#8a8a5a'); c.pts([(W-5,H-6),(W-5,H-8-f),(W-6,H-10-f)],'#8a8a5a')
        c.px(W-1,H-10-f,K); c.px(W-6,H-10-f,K)
        m,i=c.ell(W*.38,H*.42,H*.4+1,H*.4+1); c.paint(m,i,['#5a3a14','#8a5a2c','#c98f4a','#ecc084'],'#3a2008')
        for a in range(0,40): r=.5+a*.1; c.px(W*.38+r*math.cos(a*.5),H*.42+r*math.sin(a*.5),'#5a3a14')
        out.append(c)
    return out
def saltamontes():
    out=[]
    for f in range(2):
        c=mk(10,5); W,H=c.w,c.h
        body(c,W*.45,H*.5,W*.36,H*.22,['#2a6a24','#3e8f3a','#6cc24a','#a8e07a'],'#1d3a14')
        m,i=c.ell(W*.86,H*.35,4,3.4); c.paint(m,i,['#2a6a24','#6cc24a','#a8e07a'],'#1d3a14'); c.px(W*.9,H*.3,K)
        c.pts([(W*.88,H*.18),(W*.92,H*.05)],'#1d3a14')
        c.pts([(x,H*.7+(x-W*.45)*.5*(1 if f else -.2)) for x in range(int(W*.1),int(W*.4))],'#1d3a14')
        c.pts([(W*.55+t,H*.65+t*(.9 if f else .3)) for t in range(0,9)],'#1d3a14')
        out.append(c)
    return out
def hormiga():
    out=[]
    for f in range(2):
        c=mk(9,4); W,H=c.w,c.h
        for (x,rx) in((W*.2,5),(W*.5,3.4),(W*.78,3.6)): body(c,x,H*.5,rx,H*.3,['#3a1a0a','#7a3f1d','#b3622f','#d98a50'],'#2a1408')
        for k in range(3): c.pts([(W*.45+k*4,H*.8+f*(k%2)),(W*.45+k*4-1,H-1)],'#3a1a0a')
        c.pts([(W*.9,H*.2),(W-1,H*.05)],'#3a1a0a')
        out.append(c)
    return out
def abeja():
    out=[]
    for f in range(2):
        c=mk(9,6); W,H=c.w,c.h; cx=W//2
        for s in(-1,1): wing(c,cx+s*5,H*.2+f*3,5,3.6-f*1.2,['#9ad6ff','#dff3ff'],s*.6,'#6a9ac0')
        body(c,cx,H*.62,W*.36,H*.28,['#8a6a08','#ffd84d','#ffe88a'],K)
        for x in(cx-5,cx,cx+5):
            for y in range(int(H*.45),int(H*.78)): c.px(x,y,K); c.px(x+1,y,K)
        c.pts([(cx+W*.36,H*.7),(cx+W*.36+2,H*.78)],K)
        out.append(c)
    return out
def escarabajo():
    c=mk(8,7); W,H=c.w,c.h; cx=W//2
    body(c,cx,H*.58,W*.36,H*.36,['#143a78','#3b82d6','#6ec6ff','#cfeeff'],K)
    c.pts([(cx,y) for y in range(5,H-1)],'#143a78')
    m,i=c.ell(cx,4,5,3); c.paint(m,i,['#15101c',K,'#4a3a5a'],'#15101c')
    for s in(-1,1): c.pts([(cx+s*8,H*.3),(cx+s*10,H*.15)],K); c.pts([(cx+s*10,H*.6),(cx+s*12,H*.65)],K)
    return [c]
def libelula():
    out=[]
    for f in range(2):
        c=mk(11,5); W,H=c.w,c.h
        for s in(-1,1):
            wing(c,W*.28,H*.25+s*3.2*(1 if f==0 else 0.3)-(2 if f else 0),9,2.2,['#9ac6ff','#dff3ff','#ffffff'],s*.12,'#6a9ac0')
        body(c,W*.62,H*.55,W*.38,1.5,['#143a78','#3b82d6','#6ec6ff'],K)
        m,i=c.ell(W*.2,H*.55,3.4,3); c.paint(m,i,['#143a78','#3b82d6','#9ad6ff'],K); c.pts([(W*.16,H*.5),(W*.24,H*.5)],'#ffffff')
        out.append(c)
    return out
def luciernaga():
    out=[]
    for f in range(2):
        c=mk(9,5); W,H=c.w,c.h; cx=W//2
        for s in(-1,1): wing(c,cx+s*5,H*.3,4,3,['#c0d0ee','#e8f0ff'],s*.5,'#8aa0c0')
        body(c,cx,H*.5,2.6,H*.35,['#15101c',K,'#4a3a5a'],'#15101c')
        m,i=c.ell(cx,H*.82,3.4,3); c.paint(m,np.zeros(m.shape)+.8,['#b58a2a','#ffe44a','#fff9a0'] if f==0 else ['#6a5018','#b58a2a','#d8b84a'],'#6a5018',dither=False)
        if f==0:
            for a in range(0,360,45): c.px(cx+6*math.cos(math.radians(a)),H*.82+5*math.sin(math.radians(a)),'#fff9a0')
        out.append(c)
    return out
def dorada():
    out=[]
    for f in range(2):
        c=mk(11,6); W,H=c.w,c.h; cx=W//2
        if f==0:
            for s in(-1,1):
                wing(c,cx+s*W*.27,H*.34,W*.26,H*.34,['#a87408','#ffb300','#ffd84d','#fff8d0'],s*-.5,'#6a4808'); wing(c,cx+s*W*.22,H*.72,W*.15,H*.22,['#a87408','#ffb300','#ffd84d'],s*.5,'#6a4808')
                for (dx,dy) in((.3,.28),(.22,.62)): c.px(cx+s*W*dx,H*dy,'#ffffff')
        else:
            for s in(-1,1): wing(c,cx+s*3,H*.5,3,H*.4,['#a87408','#ffb300','#ffd84d'],s*.1,'#6a4808')
        body(c,cx,H*.5,1.5,H*.38,['#6a4808',K,'#8a6a18'],'#3a2808')
        out.append(c)
    return out
def all_bugs():
    return {'mariposa':[butterfly(9,5,'#ff8fb1','#a83a64','#ffd0e0',f) for f in range(2)],
            'mariquita':mariquita(),'caracol':caracol(),'saltamontes':saltamontes(),'hormiga':hormiga(),'abeja':abeja(),'escarabajo':escarabajo(),
            'mariposaazul':[butterfly(9,5,'#6ec6ff','#1f5aa8','#ffffff',f) for f in range(2)],
            'libelula':libelula(),'luciernaga':luciernaga(),'dorada':dorada()}
