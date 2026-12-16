# Decoración de Navidad en HD: árbol (2 fotogramas de luces), regalos, corona y guirnalda de luces.
from lib import *
LIGHTS=['#ff4a3a','#ffd84d','#4ac0ff','#ff8fd0']
def tree(f):
    c=C(33,42)
    m,i=c.rr(14,36,18,41,1); c.paint(m,i,['#4a2c12','#7a4a22','#a06a34'],'#2a1408')
    for k,(y0,y1,hw) in enumerate([(24,38,15),(13,28,12),(3,18,9)]):
        m,i=c.poly([(16,y0-4+ (0 if k==2 else 0)),(16-hw,y1),(16+hw,y1)],top=.9,bot=.25)
        c.paint(m,i,['#17401f','#2b6a2e','#44913d','#6cb850'],'#0c2410')
    # espumillón dorado
    for (x0,y0,x1,y1) in [(6,30,26,35),(9,20,23,24),(12,10,20,13)]:
        n=x1-x0
        for t in range(n+1):
            c.px(x0+t,y0+(t*(y1-y0))//n+ (1 if t%3==0 else 0),'#ffd84d')
    # bolas y luces (parpadean)
    spots=[(9,34),(23,33),(16,29),(12,24),(21,22),(16,16),(12,15),(20,12),(16,8),(10,29),(22,28)]
    for n,(x,y) in enumerate(spots):
        on=(n+f)%2==0; col=LIGHTS[n%4]
        c.px(x,y,col if on else '#8a6a3a'); 
        if on: c.pts([(x-1,y),(x+1,y),(x,y-1),(x,y+1)],'#ffffff' if n%3==0 else col); c.px(x,y,'#ffffff')
    # estrella
    m,i=c.ell(16,2,3.2,3.2); c.paint(m,i,['#d89a10','#ffd84d','#fff4a0'],'#8a5a08')
    if f: c.pts([(16,-1),(12,2),(20,2)],'#fff4a0')
    return c
def gifts():
    c=C(30,14)
    def box(x0,y0,x1,y1,col,rib):
        m,i=c.rr(x0,y0,x1,y1,1); c.paint(m,i,col,'#1d1020')
        for y in range(y0,y1+1): c.px((x0+x1)//2,y,rib)
        for x in range(x0,x1+1): c.px(x,y0+(y1-y0)//2,rib)
        c.pts([((x0+x1)//2-2,y0-1),((x0+x1)//2-1,y0-2),((x0+x1)//2+1,y0-2),((x0+x1)//2+2,y0-1)],rib)
    box(1,5,12,13,['#8a1c28','#c8323f','#ee5a62'],'#ffd84d')
    box(13,2,22,13,['#1c4a8a','#3a7ac8','#6aa8f0'],'#f7fbe6')
    box(21,7,29,13,['#1c7a4a','#3aae6a','#6ad898'],'#ff8fb1')
    return c
def wreath():
    c=C(21,21)
    m,i=c.ell(10,10,10,10)
    r=(c.X-10)**2+(c.Y-10)**2; ring=(r<=100)&(r>=30)
    idx=np.clip(.5+.5*np.sin(c.X*1.3+c.Y*.9),0,1)*.6+.2
    c.paint(ring,idx,['#17401f','#2b6a2e','#44913d','#6cb850'],'#0c2410')
    for (x,y,col) in [(3,6,'#e0392f'),(17,5,'#e0392f'),(4,15,'#ffd84d'),(16,16,'#e0392f'),(10,1,'#ffd84d'),(10,19,'#e0392f')]:
        c.px(x,y,col); c.px(x+1,y,col); c.px(x,y+1,col)
    # lazo
    c.pts([(7,18),(8,19),(8,20),(7,20),(13,18),(12,19),(12,20),(13,20),(9,19),(10,19),(11,19),(10,20)],'#e0392f')
    c.pts([(10,19)],'#ff8a7a')
    return c
def garland(f):
    c=C(144,9)
    pts=[]
    for x in range(144):
        y=1+int(round(2.6*(1-abs(((x%36)-18)/18.0)**2)*1.0))+ 0
        y=int(round(1+4*(1-((x%36)-18)**2/324.0)))
        c.px(x,y,'#17401f'); c.px(x,y+1,'#2b6a2e')
        if x%36==18 or x%9==4:
            n=x//9; on=(n+f)%2==0; col=LIGHTS[n%4]
            c.px(x,y+2,'#3a3a3a'); c.px(x,y+3,col if on else '#6a5a4a')
            if on: c.pts([(x-1,y+3),(x+1,y+3),(x,y+4)],col)
    return c
