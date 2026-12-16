# Radio HD: 2 fotogramas (apagada, encendida). 33×24 px de dibujo.
from lib import *
def radio(on):
    c=C(33,24)
    c.pts([(25,6),(26,5),(27,4),(28,3),(29,2),(30,1)],'#8a8a98'); c.pts([(30,0),(31,0),(31,1)],'#e0392f')
    m,i=c.rr(1,6,31,22,3); c.paint(m,i,['#5a2f14','#8a4a22','#b86a34','#d89050'],'#2a1408')
    m,i=c.rr(3,8,17,20,2); c.paint(m,i,['#2a2433','#4a4258','#6a6078'],'#15101c')           # altavoz
    for y in range(10,20,2):
        for x in range(5,16,2): c.px(x,y,'#15101c'); c.px(x+1,y,'#8a809a')
    m,i=c.rr(19,8,30,13,1); c.paint(m,i,['#2a2433','#d8e8c0','#fbffe8'] if on else ['#2a2433','#3a4a3a','#4a5a4a'],'#15101c',dither=False)
    for x in range(21,29,2): c.px(x,10,'#7a8a6a' if on else '#2a3a2a')
    if on: c.pts([(22,11),(23,11),(24,11)],'#e0392f')
    for cx in(22,27):
        m,i=c.ell(cx,17,2.6,2.6); c.paint(m,i,['#8a8a98','#cfd6de','#ffffff'],'#15101c')
        c.px(cx,15 if cx==22 else 16,'#15101c')
    c.pts([(4,23),(5,23),(27,23),(28,23)],'#2a1408')
    return c
