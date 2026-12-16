# Efectos y comidas HD: corazón, Z, nota, comidas (4), lápida.
from lib import *
def heart():
    c=C(21,18)
    for (cx) in(6,14):
        m,i=c.ell(cx,6,5,5); c.paint(m,i,['#c02a60','#ff6fa8','#ffa8cc','#ffe0ee'],'#7a1038')
    m,i=c.poly([(1,8),(19,8),(10,17)],.8,.5); c.paint(m,i,['#c02a60','#ff6fa8','#ffa8cc'],'#7a1038')
    c.pts([(5,3),(6,2),(4,4)],'#ffffff'); return c
def z(n):
    c=C(n*3,n*3); s=n*3-1
    for t in range(0,s+1):
        for d in(0,1):
            c.px(t,d,'#2a2433'); c.px(t,s-d,'#2a2433'); c.px(s-t,t+(d if t<s-1 else 0),'#2a2433')
    return c
def note():
    c=C(12,15)
    m,i=c.ell(4,11,3.6,2.8,rot=-.4); c.paint(m,i,['#15101c','#2a2433','#4a3a6a'],'#15101c')
    for y in range(1,11): c.px(7,y,'#2a2433'); c.px(8,y,'#4a3a6a')
    c.pts([(8,1),(9,2),(10,3),(10,4),(9,5)],'#2a2433'); return c
def food(k):
    c=C(21,21)
    if k=='veg':
        m,i=c.rr(1,11,19,19,4); c.paint(m,i,['#a8a090','#e6e0d0','#ffffff'],'#4a4438')
        for (x,y,r,col) in((6,9,5,['#1f5a2a','#3f9a3c','#7ad266']),(12,8,5,['#27401a','#4cb43a','#9be07a']),(9,6,4,['#2f7d32','#58b84a','#b8f090'])):
            m,i=c.ell(x,y,r,r*.8); c.paint(m,i,col,'#143a1c')
        m,i=c.ell(15,9,2.2,2.2); c.paint(m,i,['#a02a20','#e0392f','#ff8a7a'],'#5a1410')
    elif k=='meat':
        m,i=c.ell(9,8,7,6,rot=-.4); c.paint(m,i,['#7a3a1a','#c0642a','#e8903c','#ffc070'],'#4a2008')
        for y in range(11,19): c.px(15,y,'#fff8e6'); c.px(16,y,'#d8d0b8'); c.px(14,y,'#b8b098')
        m,i=c.ell(15,19,3,2); c.paint(m,i,['#b8b098','#fff8e6'],'#6a6450'); m,i=c.ell(18,19,2,2); c.paint(m,i,['#b8b098','#fff8e6'],'#6a6450')
        c.pts([(6,5),(7,4),(8,4)],'#fff0c0')
    elif k=='candy':
        m,i=c.ell(10,10,5.5,5.5); c.paint(m,i,['#c24a7a','#ff7ab0','#ffb0d0','#fff0f6'],'#7a1f4a')
        for t in range(0,30): a=t*.4; r=.5+t*.17; c.px(10+r*math.cos(a),10+r*math.sin(a),'#ffffff')
        for s in(-1,1):
            m,i=c.poly([(10+s*5,10),(10+s*10,5),(10+s*10,15)],.8,.5); c.paint(m,i,['#e0508f','#ff9ac0'],'#7a1f4a')
    else:
        m,i=c.ell(10,10,8.5,8.5); c.paint(m,i,['#8a6a08','#e0b030','#ffd84d','#fff2a8'],'#5a4004')
        m,i=c.rr(0,16,20,18,1); c.paint(m,i,['#8a8a98','#cfd6de','#ffffff'],'#3a3a48')
        c.pts([(9,1),(10,0),(11,1)],'#cfd6de'); c.pts([(6,7),(7,6),(8,6)],'#ffffff')
    return c
def tomb():
    c=C(36,54)
    m,i=c.rr(3,6,32,51,10); c.paint(m,i,['#5a5a68','#8a8a98','#b8b8c4','#dcdce4'],'#2a2a34')
    m,i=c.rr(1,48,34,53,1); c.paint(m,i,['#5a5a68','#8a8a98','#b8b8c4'],'#2a2a34')
    for y in range(14,34): c.px(17,y,'#3a3a48'); c.px(18,y,'#6a6a78')
    for x in range(11,25): c.px(x,21,'#3a3a48'); c.px(x,22,'#6a6a78')
    for x,y in((7,46),(9,45),(28,47),(26,46)): c.px(x,y,'#3f9a3c'); c.px(x,y-1,'#58b84a')
    return c
