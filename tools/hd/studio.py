# Objetos HD del estudio: caballete, escritorio, monitor (apagado / encendido) y folios.
from lib import *
WOOD=['#3a2008','#6b4a1f','#8a5a2c','#a8713a','#c88f55']
def easel():
    c=C(39,51)
    for (x0,y0,x1,y1) in((4,26,1,50),(29,26,32,50)):               # patas delanteras abiertas
        for t in range(0,26):
            x=x0+(x1-x0)*t/25; y=y0+(y1-y0)*t/25
            c.px(x,y,'#2a1404'); c.px(x+1,y,'#8a5a2c'); c.px(x+2,y,'#6b4a1f')
    for y in range(8,50): c.px(16,y,'#2a1404'); c.px(17,y,'#a8713a'); c.px(18,y,'#6b4a1f')   # pata trasera
    m,i=c.rr(0,0,32,26,2); c.paint(m,i,WOOD,'#2a1404')              # tablero
    m,i=c.rr(2,2,30,24,1); c.paint(m,np.zeros(m.shape)+.5,['#e6d8b8','#fff8e6','#fffdf2'],None,dither=False)
    c.rect=None
    for x in range(2,31): c.px(x,2,'#d6c9a6')
    m,i=c.rr(0,22,32,27,1); c.paint(m,i,WOOD,'#2a1404')              # repisa
    m,i=c.rr(30,38,36,49,1); c.paint(m,i,['#8a5a2c','#c98f4a','#e8b878'],'#3a2008')     # bote de pintura
    m,i=c.rr(30,38,36,41,1); c.paint(m,i,['#a02a20','#e0392f','#ff8a7a'],'#3a0a08')
    c.pts([(33,36),(33,35),(34,34)],'#6b4a1f')                         # pincel
    return c
def desk():
    c=C(45,27)
    m,i=c.rr(7,0,37,2,1); c.paint(m,i,['#6a7684','#9aa5b1','#cfd6de'],'#2a3440')       # teclado
    for x in range(9,36,3): c.px(x,1,'#e8eef4')
    m,i=c.rr(0,3,44,8,2); c.paint(m,i,WOOD,'#2a1404')                # tablero
    c.pts([(x,4) for x in range(2,43)],'#c88f55')
    for x0 in(2,39):
        m,i=c.rr(x0,9,x0+3,26,0); c.paint(m,i,WOOD[:4],'#2a1404')
    m,i=c.rr(4,17,40,18,0); c.paint(m,i,WOOD[:3],None)               # travesaño
    return c
def monitor(on):
    c=C(21,18)
    m,i=c.rr(0,0,20,14,2); c.paint(m,i,['#6a7684','#9aa5b1','#cfd6de','#e8eef4'],'#2a3440')
    scr='#fffdf4' if on else '#2a3a4f'
    for y in range(2,13):
        for x in range(2,19): c.px(x,y,scr)
    if not on:
        c.pts([(3,3),(4,3),(5,3),(3,4),(4,4),(3,5)],'#5a7090'); c.pts([(16,11),(17,11),(17,10)],'#3a5070')
    else: c.pts([(2,12),(3,12),(4,12)],'#e8e8d8')
    m,i=c.rr(8,15,12,17,0); c.paint(m,i,['#6a7684','#9aa5b1'],'#2a3440')
    m,i=c.rr(5,17,15,17,0); c.paint(m,i,['#6a7684','#9aa5b1'],'#2a3440')
    return c
def paper():
    c=C(15,9)
    for k,(dx,dy) in enumerate(((0,3),(1,1),(2,0))):
        m,i=c.rr(dx,dy,dx+10,dy+5,0); c.paint(m,np.zeros(m.shape)+.6,['#d0c8b0','#fff8e6','#ffffff'],'#8a7a58',dither=False)
    c.pts([(4,2),(5,2),(6,2),(7,2),(4,4),(5,4),(6,4)],'#8a7a58')
    return c
