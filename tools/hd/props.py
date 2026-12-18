# Objetos HD de cocina (nevera, fogón, cafetera, encimera) y cacas. Cada función dibuja a tamaño exacto (px de dibujo = 3 por unidad lógica).
from lib import *
STEEL=['#5a6674','#7f8c9a','#a8b4c0','#cfd8e0','#eef2f6']
WHITE=['#8f9ca8','#b8c4ce','#dde6ee','#f4f8fb','#ffffff']
DK='#1d2330'
def fridge(w,h,steel,opened):
    c=C(w,h); R=STEEL if steel else WHITE; ol='#3a4452'
    m,i=c.rr(0,0,w-1,h-2,3); c.paint(m,i,R,ol)
    sy=int(h*.38)
    if not opened:
        c.pts([(x,sy) for x in range(2,w-2)],'#7f8c9a'); c.pts([(x,sy+1) for x in range(2,w-2)],'#ffffff')
        for y0,y1 in((sy-9,sy-2),(sy+4,sy+16)):
            m,i=c.rr(w-7,y0,w-6,y1,0); c.paint(m,i,['#3a4452','#5a6674','#8f9ca8'],None)
        for (x,y,col) in((5,sy+5,'#ff8fb1'),(9,sy+9,'#ffd84d'),(6,sy+13,'#6ec6ff')):
            m,i=c.ell(x+1,y+1,2,2); c.paint(m,i,[col,'#ffffff'],'#3a4452')
        if steel:
            m,i=c.rr(5,5,12,11,1); c.paint(m,i,['#1a3a2a','#2f8a5a','#8fe0a8'],'#1d2330')
    else:
        m,i=c.rr(2,2,w-3,h-4,2); c.paint(m,np.zeros(m.shape)+.85,['#c9dae8','#eef6ff','#ffffff'],None,dither=False)
        top=2; shelves=[sy-2,int(h*.62),h-9]
        for s_ in shelves: c.pts([(x,s_) for x in range(3,w-3)],'#9fc6dc'); c.pts([(x,s_+1) for x in range(3,w-3)],'#6a96b0')
        # comida
        m,i=c.rr(6,shelves[0]-8,12,shelves[0]-1,1); c.paint(m,i,['#c9d8e8','#ffffff'],'#4a6a88'); c.pts([(7,shelves[0]-5),(8,shelves[0]-5),(9,shelves[0]-5)],'#4a8ad8')
        m,i=c.ell(18,shelves[0]-3,3,3); c.paint(m,i,['#a82020','#e0392f','#ff7a6a'],'#601010')
        m,i=c.rr(21,shelves[0]-5,w-5,shelves[0]-1,1); c.paint(m,i,['#c89a10','#ffd84d','#fff08a'],'#7a5a08')
        m,i=c.ell(10,shelves[1]-3,4,3); c.paint(m,i,['#a86a20','#e0a050','#ffd890'],'#6a3a08')
        m,i=c.rr(17,shelves[1]-8,w-8,shelves[1]-1,1); c.paint(m,i,['#2f6a2a','#4cb43a','#9be07a'],'#1d4a18')
        m,i=c.ell(10,shelves[2]-3,3,3); c.paint(m,i,['#c0601a','#ff9a3c'],'#703008')
        m,i=c.rr(16,shelves[2]-6,w-6,shelves[2]-1,1); c.paint(m,i,['#c87090','#ffa0c0','#ffe0ec'],'#7a3a58')
        # puerta abierta, en perspectiva, a la izquierda
        m,i=c.poly([(0,1),(5,4),(5,h-6),(0,h-3)],.8,.45); c.paint(m,i,R,ol)
        c.pts([(2,sy),(3,sy+1)],'#7f8c9a')
    return c
def stove(w,h,fr,oven=True,ex=0):
    c=C(w,h); cook=fr>=0; fy=h-19-ex
    m,i=c.rr(0,fy,w-1,h-1,2); c.paint(m,i,WHITE,'#3a4452')
    m,i=c.rr(2,fy+2,w-3,fy+5,1); c.paint(m,i,['#2a2f3a','#454e5c','#7f8c9a'],'#1d2330')
    for k in range(4):
        x=7+k*((w-14)//3); m,i=c.ell(x,fy+10,2.6,2.6); c.paint(m,i,['#454e5c','#8f9ca8','#dde6ee'],'#1d2330'); c.pts([(x,fy+8),(x,fy+9)],'#ff5a4a' if cook and k==0 else '#2a2f3a')
    if oven:
        m,i=c.rr(4,fy+12,w-5,h-3,1); c.paint(m,i,['#1d2330','#2f3a4a','#5a6a80'],'#1d2330'); c.pts([(x,fy+13) for x in range(8,w-9)],'#8fb0d0')
    else:                                                     # fogón solo: armarito de madera con tirador
        m,i=c.rr(4,fy+12,w-5,h-3,1); c.paint(m,i,['#7a5230','#a8743c','#d09a58'],'#3a2410'); c.pts([(w//2,fy+12),(w//2,fy+13),(w//2,fy+14),(w//2,fy+15),(w//2,fy+16)],'#3a2410')
        c.pts([(w//2-3,fy+14),(w//2-3,fy+15),(w//2+3,fy+14),(w//2+3,fy+15)],'#e8d8a8')
    # rejilla
    c.pts([(x,fy-1) for x in range(2,w-2)],'#2a2f3a'); 
    for x in range(4,w-4,5): c.pts([(x,fy-2),(x,fy-3)],'#2a2f3a')
    if cook:
        cx=w//2-4
        for k,dx in enumerate((-9,-3,3,9)):
            hh=4+((fr+k)%3); bx=cx+dx
            for t in range(hh):
                half=max(0,(hh-t)//2) if t>1 else 1
                for q in range(-half,half+1): c.px(bx+q,fy-3-(hh-1-t) if False else fy-3-t,'#ff9a2a' if t<hh-2 else '#ffe27a')
            c.px(bx,fy-3,'#4aa8ff')
        m,i=c.rr(cx-12,fy-17,cx+13,fy-6,2); c.paint(m,i,['#2a2f3a','#454e5c','#7f8c9a','#aab4c0'],'#14181f')
        m,i=c.rr(cx-14,fy-19,cx+15,fy-16,1); c.paint(m,i,['#454e5c','#7f8c9a','#cfd8e0'],'#14181f'); c.pts([(cx,fy-21),(cx+1,fy-21),(cx,fy-20),(cx+1,fy-20)],'#cfd8e0')
        for k in range(3):
            q=((fr/4)+k/3)%1; sx=cx-6+k*6+int(math.sin(q*7+k)*2); sy=int(fy-22-q*(fy-6))
            if sy>=0: c.pts([(sx,sy),(sx+1,sy),(sx,sy+1)],'#ffffff')
    else:
        m,i=c.rr(w//2-12,fy-8,w//2+11,fy-2,2); c.paint(m,i,['#2a2f3a','#454e5c','#7f8c9a'],'#14181f')
    return c
def coffee(w,h,st):
    c=C(w,h)
    m,i=c.rr(2,0,w-3,h-1,2); c.paint(m,i,['#14101a','#2a2433','#454052','#6a6478'],'#0b0b12')
    m,i=c.rr(4,2,w-5,10,1); c.paint(m,i,['#8fb8d8','#c4e4f8','#eef8ff'],'#2a3a4a')
    lvl=[2,2,4,6,8][st]; 
    if lvl: m,i=c.rr(5,10-lvl,w-6,9,0); c.paint(m,i,['#4a8ac0','#6aaad8'],None,dither=False)
    c.pts([(x,12) for x in range(5,w-5)],'#0b0b12'); c.pts([(w//2,13),(w//2,14)],'#3a3446')
    m,i=c.rr(4,h-9,w-5,h-2,1); c.paint(m,i,['#2a2433','#454052'],'#0b0b12')
    cx=w//2
    m,i=c.rr(cx-5,h-8,cx+5,h-2,2); c.paint(m,i,['#cfd8e0','#eef2f6','#ffffff'],'#3a4452')
    lev=[0,2,4,5,5][st]
    if lev: m,i=c.rr(cx-4,h-3-lev+1,cx+4,h-3,0); c.paint(m,i,['#3a1f0a','#6a3a14','#8a5a28'],None,dither=False)
    if st in(1,2,3): 
        for k in range(lev if False else 1): c.pts([(cx,14),(cx,15+(st%3)),(cx,16+2*(st%3))],'#5a3010')
    if st>=1:
        for k in range(3):
            sx=cx-3+k*3+((st+k)%2); sy=2-((st+k)%3)*2
            c.pts([(sx,max(0,h-14-sy-k*2)),(sx,max(0,h-15-sy-k*2))],'#e8ecf4')
    return c
def counter(w,h):
    c=C(w,h)
    m,i=c.rr(0,0,w-1,5,1); c.paint(m,i,['#5a6674','#8f9ca8','#cfd8e0','#f0f4f8'],'#3a4452')
    m,i=c.rr(1,6,w-2,h-1,1); c.paint(m,i,['#6a3e14','#a8713a','#c98f4a','#e0a860'],'#4a2808')
    n=3; cw=(w-4)//n
    for k in range(n):
        x0=3+k*cw; m,i=c.rr(x0,9,x0+cw-3,h-3,1); c.paint(m,i,['#7a4a1c','#b07a3a','#d8a45a'],'#4a2808')
        c.pts([(x0+cw//2-1,12),(x0+cw//2,12),(x0+cw//2+1,12),(x0+cw//2-1,13),(x0+cw//2+1,13)],'#fff1c0')
    return c
def poop(frame):
    c=C(24,24); P=['#4a2808','#7a4a1c','#a8692e','#c98a4a']
    for (cx,cy,rx,ry) in((12,19,9,4),(12,13,7,4),(12,8,4.5,3.5)):
        m,i=c.ell(cx,cy,rx,ry); c.paint(m,i,P,'#2a1404')
    c.pts([(12,3),(13,2),(13,4)],'#7a4a1c')
    c.pts([(8,12),(9,11),(9,12)],'#e0b080'); c.pts([(14,17),(15,16)],'#e0b080')
    c.pts([(8,16),(8,17)],'#1a1230'); c.pts([(15,16),(15,17)],'#1a1230'); c.pts([(11,19),(12,19),(13,19)],'#2a1404')
    # moscas
    f=[(3,6+frame%2),(20,9-frame%2)]
    for (x,y) in f: c.pts([(x,y),(x+1,y),(x-1,y-1),(x+2,y-1)],'#cfe8ff'); c.px(x,y+1,'#1d2330'); c.px(x+1,y+1,'#1d2330')
    for k in range(2): c.pts([(7+k*9,0+frame%2),(8+k*9,1),(7+k*9,2-frame%2)],'#a8e08a')
    return c

def oven_glow(w,h,f,ex=0):
    """Horno + fogón juntos (cocina completa) con el horno encendido: cristal naranja que parpadea."""
    c=stove(w,h,-1,True,ex); fy=h-19-ex
    m,i=c.rr(6,fy+14,w-7,h-5,1); c.paint(m,i,['#c2410c','#ff8a2a','#ffd27a'] if f==0 else ['#a8360a','#ff7a1a','#ffc060'],None,dither=False)
    c.pts([(x,fy+13) for x in range(8,w-9)],'#8fb0d0')
    c.pts([(w//2-6+k*4,fy+17+(f+k)%2) for k in range(4)],'#fff3c0')
    return c
def oven(w,h,f,ex=0):
    """Horno suelto (sin fogón): panel de mandos arriba, puerta con cristal oscuro; f>=0 = encendido."""
    c=C(w,h); fy=h-19-ex; hot=f>=0
    m,i=c.rr(0,fy-4,w-1,h-1,2); c.paint(m,i,STEEL,'#3a4452')
    m,i=c.rr(2,fy-2,w-3,fy+3,1); c.paint(m,i,['#2a2f3a','#454e5c','#7f8c9a'],'#1d2330')
    for k in range(4):
        x=7+k*((w-14)//3); m,i=c.ell(x,fy,2.6,2.6); c.paint(m,i,['#454e5c','#8f9ca8','#dde6ee'],'#1d2330'); c.pts([(x,fy-2),(x,fy-1)],'#ff5a4a' if hot and k==0 else '#2a2f3a')
    m,i=c.rr(3,fy+5,w-4,h-3,1); c.paint(m,i,['#1d2330','#2f3a4a','#5a6a80'],'#1d2330')
    c.pts([(x,fy+6) for x in range(5,w-6)],'#cfd8e0'); c.pts([(x,fy+7) for x in range(5,w-6)],'#7f8c9a')
    m,i=c.rr(6,fy+9,w-7,h-5,1)
    c.paint(m,i,(['#c2410c','#ff8a2a','#ffd27a'] if f%2==0 else ['#a8360a','#ff7a1a','#ffc060']) if hot else ['#0b0e14','#1d2a3a','#3a5068'],None,dither=False)
    if hot: c.pts([(w//2-6+k*4,h-7+(f+k)%2) for k in range(4)],'#fff3c0')
    else: c.pts([(8,fy+10),(9,fy+10),(10,fy+11)],'#8fb0d0')
    return c
def hood(w,h):
    """Campana extractora de acero con dos luces cálidas (sobre el fogón + horno)."""
    c=C(w,h); cx=w//2
    m,i=c.rr(cx-6,0,cx+6,h-6,0); c.paint(m,i,STEEL,'#3a4452')
    m,i=c.poly([(cx-6,h-9),(cx+6,h-9),(w-2,h-3),(1,h-3)],.9,.5); c.paint(m,i,STEEL,'#3a4452')
    m,i=c.rr(1,h-4,w-2,h-1,1); c.paint(m,i,['#7f8c9a','#a8b4c0','#cfd8e0'],'#3a4452')
    for x in (cx-10,cx+10): c.pts([(x,h-2),(x+1,h-2),(x,h-1),(x+1,h-1)],'#ffe9a8')
    c.pts([(cx-3+k*2,h-7) for k in range(4)],'#2a2f3a')
    return c
