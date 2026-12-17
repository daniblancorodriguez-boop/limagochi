import json,math,random
PAL={"K":"#1d2a12","G":"#3f5a28","g":"#7d9f45","l":"#b8d474","w":"#f7fbe6","p":"#ff8fb1","P":"#d95f86","y":"#ffd84d","o":"#f29a3c","n":"#6b4a1f","c":"#6ec6ff",
 "k":"#2e2118","a":"#6a5440","h":"#a38a68","e":"#d2bd93","E":"#f1e6c4","u":"#7fae4a","U":"#4f7a2c","z":"#7fe3ff","Z":"#2f9fd0","d":"#d9f6ff","q":"#b9a4ff","S":"#8d7b66"}
W=24
def blank(): return [['.']*W for _ in range(W)]
def inside(x,y,cx,cy,rx,ry,n): return (abs((x-cx)/rx)**n+abs((y-cy)/ry)**n)<=1
def body(g,cx,cy,rx,ry,n=2.4,pal='stone',bump=None,seed=1,tone=None):
    rnd=random.Random(seed); mask=[[False]*W for _ in range(W)]
    for y in range(W):
        for x in range(W):
            ok=inside(x+.5,y+.5,cx,cy,rx,ry,n)
            if bump and ok: pass
            mask[y][x]=ok
    if bump:
        for (x,y,v) in bump: mask[y][x]=v
    def out(x,y): return not(0<=x<W and 0<=y<W) or not mask[y][x]
    for y in range(W):
        for x in range(W):
            if not mask[y][x]: continue
            if any(out(x+dx,y+dy) for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): g[y][x]='k'; continue
            t=((x-cx)/rx)*.5+((y-cy)/ry)*.9
            bands=[(-.62,'E'),(.12,'e'),(.62,'h'),(9,'a')]
            col=None
            for i,(th,c) in enumerate(bands):
                if t<th:
                    col=c
                    if i<3 and abs(t-th)<.09 and (x+y)%2==0: col=bands[i+1][1]
                    break
            g[y][x]=(tone or {}).get(col,col)
    return mask
def put(g,x,y,s):
    for j,row in enumerate(s):
        for i,c in enumerate(row):
            if c!='.' and 0<=y+j<W and 0<=x+i<W: g[y+j][x+i]=c
LEAF=["...KKK...",".KlllK...","KlllgK...","KlllggK..",".KGGKKK..",".KGGK...."]   # hoja de la familia
LEAF_S=["..KKK.","KllllK","KlllgK",".KGGK.",".KGK.."]
def leaf(g,x,y,s=LEAF): put(g,x,y,s)
def face(g,cx,y,mood='smile',cheeks=True,gap=4):
    for dx in(-gap,gap-1):
        x=cx+dx; g[y][x]='K'; g[y+1][x]='K'; g[y][x+1]='w'; g[y+1][x+1]='K'     # ojo 2x2 como el resto del juego (lo reconoce faces.js)
    if cheeks:
        g[y+2][cx-gap-2]='p'; g[y+2][cx-gap-1]='p'; g[y+2][cx+gap]='p'; g[y+2][cx+gap+1]='p'
    my=y+3
    if mood=='smile': g[my][cx-2]='K'; g[my][cx+1]='K'; g[my+1][cx-1]='K'; g[my+1][cx]='K'
    elif mood=='flat': g[my+1][cx-1]='K'; g[my+1][cx]='K'
    elif mood=='grump': g[my+1][cx-2]='K'; g[my+1][cx-1]='K'; g[my+1][cx]='K'; g[my+1][cx+1]='K'; g[my][cx-3]='K'; g[my][cx+2]='K'
    elif mood=='open': g[my][cx-1]='K'; g[my][cx]='K'; g[my+1][cx-1]='K'; g[my+1][cx]='K'
def brows(g,cx,y,gap=4):
    g[y-1][cx-gap-1]='K'; g[y-1][cx-gap]='K'; g[y-1][cx+gap-1]='K'; g[y-1][cx+gap]='K'
def spots(g,mask,cols,n,seed):
    rnd=random.Random(seed); pts=[(x,y) for y in range(W) for x in range(W) if g[y][x] in 'Eeha' ]
    rnd.shuffle(pts)
    for (x,y) in pts[:n]: g[y][x]=rnd.choice(cols)
SPR={}
def mk(name,fn): g=blank(); fn(g); SPR[name]=[''.join(r) for r in g]
# huevo
def egg(g):
    cx,cy=12,16
    body(g,cx,cy,6.3,6.8,2.1,seed=2)
    for (x,y) in [(10,14),(11,14),(14,17),(15,17),(15,18),(9,18),(10,18),(12,12),(13,20),(8,16)]: g[y][x]='a' if (x+y)%2 else 'h'
    g[13][9]='E'; g[12][10]='E'
mk('egg',egg)
# bebé: guijarro
def baby(g):
    cx,cy=12,17
    body(g,cx,cy,7.2,6,2.5,seed=3); leaf(g,9,8,LEAF_S); g[14][8]='E'
    face(g,cx,14,'smile',gap=3)
mk('baby',baby)
# niño bueno: canto
def canto(g):
    cx,cy=12,16
    body(g,cx,cy,8,6.6,2.4,seed=4); leaf(g,10,8,LEAF); face(g,cx,14,'smile',gap=4)
    g[18][8]='a'; g[19][8]='a'
mk('canto',canto)
# niño travieso: grava (borde dentado + mohín)
def grava(g):
    cx,cy=12,16
    bump=[(5,13,False),(6,12,False),(18,13,False),(17,12,False),(7,21,False),(16,21,False),(4,17,False),(19,17,False)]
    body(g,cx,cy,8,6.7,2.2,bump=bump,seed=5)
    put(g,9,9,[".KK.KK..","KllKlllK","KgllKllK",".KGGKGK."]); brows(g,cx,14); face(g,cx,14,'grump',gap=4)
    for (x,y) in [(15,11),(16,12),(16,13)]: g[y][x]='a'
mk('grava',grava)
# adolescente: peña firme
def firme(g):
    cx,cy=12,15.5
    body(g,cx,cy,8.7,7.6,2.7,seed=6); leaf(g,10,7,LEAF); face(g,cx,13,'smile',gap=4)
    for x in range(7,17): g[19][x]='a' if g[19][x] not in 'k' else 'k'
    for (x,y) in [(6,16),(7,17),(17,17),(16,16),(14,9)]: g[y][x]='h'
    put(g,6,8,["..uu","uUuU"])
mk('firme',firme)
# adolescente: peña rodada
def rodada(g):
    cx,cy=12,16
    body(g,cx,cy,8.4,7,2.1,seed=7); leaf(g,10,8,LEAF); face(g,cx,14,'open',gap=4)
    for (x,y) in [(6,12),(6,13),(7,12),(16,18),(17,18),(16,11),(9,19)]: g[y][x]='a'
    put(g,3,20,["..kkk.","kheeek"]); put(g,17,21,["kkkk","ehek"])
mk('rodada',rodada)
# adulto: granito
def granito(g):
    cx,cy=12,15
    body(g,cx,cy,9.4,8,3.1,seed=8)
    spots(g,None,['a','w','h','E'],26,3)
    # cairn de piedrecitas
    put(g,10,0,[".kkkk.","kEeehk","kkkkkk"]); put(g,8,3,["..kkkkkk..",".kEeeeehk.","kEeehhhhak"]); leaf(g,15,0,[".KK","KlK"])
    face(g,cx,13,'flat',gap=5)
mk('granito',granito)
# adulto: geoda
def geoda(g):
    cx,cy=12,15
    body(g,cx,cy,9.3,8,2.5,seed=9)
    # grieta con cristales en el vientre
    put(g,7,16,["...kkkkkkk...","..kZzzzdzzZk.","..kZzdzzzZZk.","...kZZzZZZk..","....kkkkkk..."])
    put(g,9,2,["..kk......","..kdk.kk..","kkzzkkzzk.","kzzdzzzdzk","kZzzdzzZZk","kkZZzZZkk."])
    leaf(g,16,5,[".KK","KlK"])
    face(g,cx,11,'smile',gap=4)
mk('geoda',geoda)
# adulto: musgo
def musgo(g):
    cx,cy=12,15
    body(g,cx,cy,9.4,8.2,2.4,seed=10)
    # manto de musgo cubriendo la mitad superior con borde irregular
    for y in range(4,14):
        for x in range(W):
            if g[y][x] in 'Eeha':
                lim=13-int(2*math.sin(x*1.3))
                if y<lim-1: g[y][x]='u' if (x+y)%3 else 'U'
    for x in range(W):
        for y in range(W):
            if g[y][x]=='k' and y<8 and 0<x<23: pass
    put(g,8,2,["..y.....","y.y.K...","...KuK.."]); put(g,14,3,[".o.","ooo",".o."]); put(g,10,0,[".w.","wyw",".w."]) 
    put(g,15,17,["..K.","KuUK"])
    face(g,cx,13,'smile',gap=4); put(g,5,19,["kUu","KuU"])
    g[0][0]='.'
mk('musgo',musgo)
# adulto secreto: diamante
def diamante(g):
    cx,cy=12,15
    body(g,cx,cy,9.2,8,2.3,seed=11)
    for y in range(W):
        for x in range(W):
            c=g[y][x]
            if c in 'Eeha': g[y][x]={'E':'w','e':'d','h':'z','a':'Z'}[c]
    # facetas
    for i in range(7): g[8+i][7+i]='z' if g[8+i][7+i]!='k' else 'k'
    for i in range(6): g[9+i][17-i]='d' if g[9+i][17-i]!='k' else 'k'
    put(g,10,2,["..kk..",".kddk.","kdwzdk","kzzZZk",".kkkk."])
    put(g,2,6,[".w.","wcw",".w."]); put(g,19,10,[".w.","wcw",".w."]); put(g,19,3,["w"]); put(g,3,16,["w"])
    face(g,cx,13,'smile',gap=4)
mk('diamante',diamante)

