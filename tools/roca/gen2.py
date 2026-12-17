from lib import *
import json
# paletas de tono: E (luz) e (base) h (sombra) a (oscuro) -> letras propias
TONES={
 'hierro':  dict(E='#e3e8ee',e='#aab4c0',h='#74808e',a='#47505c'),
 'oxido':   dict(E='#f0c39a',e='#d08a52',h='#a35a2c',a='#6e3a1c'),
 'escoria': dict(E='#8a8480',e='#5e5953',h='#3f3b37',a='#262321'),
 'cuarzo':  dict(E='#ffe3ee',e='#f3b6cf',h='#d98aab',a='#a85d80'),
 'ambar':   dict(E='#ffe29a',e='#f2b13a',h='#c47f1c',a='#8a520f'),
 'terron':  dict(E='#ffffff',e='#f1ece4',h='#d6cdbf',a='#b3a692'),
 'liquen':  dict(E='#e6efd0',e='#bccaa0',h='#8da07a',a='#5f7050'),
 'mohosa':  dict(E='#9aa58a',e='#76806a',h='#566048',a='#37402c'),
 'gneis':   dict(E='#dcd6cc',e='#b3aa9d',h='#82786b',a='#544c42'),
 'conglo':  dict(E='#e8d3b2',e='#c4a47a',h='#957552',a='#634b33'),
 'penasco': dict(E='#dccbb0',e='#b49b78',h='#85705a',a='#574636'),
 'piedra':  dict(E='#f1e6c4',e='#d2bd93',h='#a38a68',a='#6a5440'),
}
EXTRA={}   # letra -> color
def tone(name):
    t=TONES[name]; m={}
    for k,c in t.items():
        ch=name[:2]+k  # clave de 2 letras para vista previa; se renombra a 1 carácter al integrar
        EXTRA[ch]=c; m[k]=ch
    return m
def adult_body(g,name,rx=9.4,ry=8,n=2.6,seed=1,cy=15,flat=False):
    return body(g,12,cy,rx,ry,n,seed=seed,tone=tone(name))
def eyes(g,cx,y,mood='smile',gap=4,cheeks=True):
    face(g,cx,y,mood,cheeks,gap)
def mkv(name,fn): 
    g=blank(); fn(g); SPR[name]=[ ''.join(r) if all(isinstance(c,str) and len(c)==1 for c in r) else None for r in g]
    # filas con claves de 2 letras: se guardan como listas
    SPR[name]=[list(r) for r in g]
# --- helper: recorrer grid con celdas de 1 o 2 caracteres
def sp(name,fn,seed=1):
    g=blank(); fn(g); SPR[name]=g
SPR={}
def reuse(name):   # sprites del primer lote
    import lib; return [list(r) for r in lib.SPR[name]]
for k in ['egg','baby','canto','grava','firme','rodada','granito','geoda','musgo','diamante']: SPR[k]=reuse(k)
# --- adolescentes nuevas
def lisa(g):
    body(g,12,16,8.4,7,2.1,seed=21,tone=tone('gneis')); leaf(g,10,8,LEAF); face(g,12,14,'open',gap=4)
    for x in range(8,16): g[17][x]='gh' if False else g[17][x]
    put(g,15,10,[".w","w."]); put(g,7,12,[".w","w."])    # pulida por el río: destellos
sp('lisa',lisa)
def musgosa(g):
    body(g,12,16,8.6,7.2,2.4,seed=22); leaf(g,10,8,LEAF)
    for y in range(8,14):
        for x in range(24):
            if g[y][x] in ('E','e','h','a') and (x*7+y*3)%5<3: g[y][x]='u'
    face(g,12,14,'flat',gap=4); put(g,15,18,["uU","KU"])
sp('musgosa',musgosa)
# --- matriz dieta × constancia
def deco_vetas(g,col,seed,n=18):
    import random; r=random.Random(seed); pts=[(x,y) for y in range(24) for x in range(24) if g[y][x] in ('E','e','h','a') or (isinstance(g[y][x],str) and len(g[y][x])==2)]
    r.shuffle(pts)
    for x,y in pts[:n]: g[y][x]=col
def liquen(g):
    adult_body(g,'liquen',seed=31); 
    for (x,y) in [(8,9),(9,9),(14,10),(15,11),(7,16),(16,17),(12,19)]: g[y][x]='u'
    put(g,10,4,["..y..",".yoy.","..K.."]); leaf(g,8,2,[".KK","KlK"]); face(g,12,13,'smile'); 
sp('liquen',liquen)
def mohosa(g):
    adult_body(g,'mohosa',seed=32)
    for (x,y) in [(7,9),(8,9),(9,10),(15,9),(16,10),(8,18),(15,18),(12,20),(6,14),(17,14)]: g[y][x]='U'
    put(g,10,3,["K.K.K","KKKKK"]); put(g,10,5,[".K.K."]); face(g,12,13,'grump'); brows(g,12,13)
sp('mohosa',mohosa)
def hierro(g):
    adult_body(g,'hierro',seed=33,n=3.0)
    for (x,y) in [(6,11),(17,11),(6,18),(17,18),(11,8),(13,8)]: g[y][x]='w'
    for x in range(7,17): g[11][x]=g[11][x] if g[11][x]=='k' else 'hh'.replace('hh','h')
    put(g,10,3,[".kkkk.","kwEEwk","kkkkkk"]); leaf(g,15,1,[".KK","KlK"]); face(g,12,13,'flat',gap=4)
sp('hierro',hierro)
def oxido(g):
    adult_body(g,'oxido',seed=34)
    for (x,y) in [(8,10),(9,11),(14,9),(15,13),(10,19),(11,19),(16,17),(7,16)]: g[y][x]='nn' if False else 'n'
    put(g,10,3,[".kkk.","kooek","kkkkk"]); leaf(g,15,1,[".KK","KlK"]); face(g,12,13,'smile')
sp('oxido',oxido)
def escoria(g):
    adult_body(g,'escoria',seed=35,n=2.2)
    for (x,y) in [(9,12),(10,13),(11,14),(14,16),(13,17),(8,18)]: g[y][x]='r'
    for (x,y) in [(10,12),(12,18)]: g[y][x]='o'
    put(g,10,3,["K.K.K.","kKkKkK"]); face(g,12,12,'grump'); brows(g,12,12)
sp('escoria',escoria)
def cuarzo(g):
    adult_body(g,'cuarzo',seed=36,n=2.4)
    put(g,9,2,["..kk....","kkqqkkkk","kqffqfqk","kkqqkqkk","..kkkk.."][:0] or [".kk..kk.","kfqkkqfk","kfpqqpfk","kkqqqqkk"]); put(g,6,6,[".w.","wfw",".w."]); put(g,18,10,[".w.","wfw",".w."])
    face(g,12,13,'smile')
sp('cuarzo',cuarzo)
def ambar(g):
    adult_body(g,'ambar',seed=37,n=2.5)
    put(g,10,12,["..kk..",".kKKk.","kKKwKk",".kKKk.","..kk.."][:0] or [".kkkk.","kKKKKk","kKwKKk",".kkkk."]) if False else None
    put(g,9,17,["K.K..K","KKKKKK"][:0] or [".K..K.","KKKKKK",".K..K."]); leaf(g,10,2,LEAF); face(g,12,12,'smile')
sp('ambar',ambar)
def terron(g):
    adult_body(g,'terron',seed=38,n=3.2,rx=8.6)
    for (x,y) in [(8,9),(9,9),(15,12),(16,12),(8,17),(14,18),(11,20),(12,6),(7,13)]: g[y][x]='w'
    put(g,8,18,["w.w"]); put(g,15,20,["w.w"]); leaf(g,10,2,LEAF); face(g,12,12,'open'); put(g,14,22,["...."]) 
sp('terron',terron)
def gneis(g):
    adult_body(g,'gneis',seed=39,n=2.8)
    for y in (10,13,16,19):
        for x in range(5,19):
            if g[y][x] not in ('k','.'): g[y][x]='ga' if False else 'g' if False else ('E' if (x+y)%3==0 else g[y][x])
    for y in (11,14,17):
        for x in range(5,19):
            if g[y][x] not in ('k','.'): g[y][x]='h' if x%2 else 'a'
    put(g,10,2,[".kkkk.","kEeehk","kkkkkk"]); leaf(g,15,0,[".KK","KlK"]); face(g,12,12,'smile')
sp('gneis',gneis)
def conglo(g):
    adult_body(g,'conglo',seed=40,n=2.5)
    import random; r=random.Random(5)
    for _ in range(10):
        x=r.randint(6,17); y=r.randint(8,20)
        if g[y][x] in ('E','e','h','a') and g[y][x+1] in ('E','e','h','a'): g[y][x]='k'; g[y][x+1]='S'
    put(g,10,3,["kkkk","kSSk"]); put(g,13,1,["kk","kk"]); leaf(g,15,0,[".KK","KlK"]); face(g,12,12,'flat')
sp('conglo',conglo)
def penasco(g):
    body(g,12,14.5,10.6,9,2.6,seed=41,tone=tone('penasco'))
    leaf(g,10,0,LEAF); face(g,12,11,'flat',gap=5)
    for (x,y) in [(5,16),(6,17),(18,16),(17,17),(11,20),(12,20)]: g[y][x]='a' if False else 'a'
    put(g,3,5,["..uu","uUuU"]); 
sp('penasco',penasco)
def turron(g):
    body(g,12,14.5,10.6,9,2.6,seed=42,tone=tone('terron'))
    for (x,y) in [(6,9),(7,9),(16,12),(17,12),(6,17),(15,19),(10,21),(11,5),(18,16)]: g[y][x]='w'
    for x in range(5,19):
        if g[18][x] not in ('k','.'): g[18][x]='n' if x%3==0 else g[18][x]
    leaf(g,10,0,LEAF); face(g,12,11,'open',gap=5)
sp('turron',turron)
# --- talentos en piedra
def petroglifo(g):
    body(g,12,15,9.2,8,2.6,seed=51,tone=tone('conglo')); put(g,7,10,[".rr.","rrrr","rr.r"]); put(g,15,12,[".cc.","cccc","c.cc"]); face(g,12,13,'smile'); put(g,16,2,["...KK","..KKo","Kkk.."]); leaf(g,9,0,[".KK","KlK"])
sp('petroglifo',petroglifo)
def menhir(g):
    body(g,12,12.5,6.8,11,3.2,seed=52,tone=tone('gneis')); face(g,12,10,'smile',gap=3)
    put(g,10,5,["c.c","ccc","c.c"][:0] or [".y.","yKy",".y."]); put(g,9,18,["k.k.k","kkkkk",".k.k."]); leaf(g,10,0,[".KK","KlK"])
sp('menhir',menhir)
def litofono(g):
    body(g,12,16,9.3,6.8,2.7,seed=53,tone=tone('piedra')); face(g,12,14,'open')
    put(g,5,6,["kkkkkkkkkkkkkk"]); 
    for i,c in enumerate(['rr','oo','yy','gg','cc','qq']): 
        for j in range(3): g[7+j][6+i*2]=c[0]; g[7+j][7+i*2]=c[0]
    put(g,18,2,["..K","..K",".K.","KK."])
sp('litofono',litofono)
def horno(g):
    body(g,12,15,9.3,8,2.6,seed=54,tone=tone('oxido')); put(g,16,4,["kkk","kak","kak"]); put(g,17,1,[".w.","w.w"]); face(g,12,11,'smile',gap=4)
    put(g,8,17,["kkkkkkkk","koooyyok","kooyyyok","kkkkkkkk"])
sp('horno',horno)
def escaladora(g):
    body(g,12,15,9.3,8,2.6,seed=55,tone=tone('gneis')); put(g,5,8,["rrrrrrrrrrrrr"]); put(g,17,8,["rr","r."]); face(g,12,13,'smile')
    put(g,19,12,["K..","KKK","K.K","K.."]); put(g,3,14,["...K","..K.","KK..","K..."]); leaf(g,9,0,[".KK","KlK"])
sp('escaladora',escaladora)
def rocalla(g):
    body(g,12,16,9.3,7,2.5,seed=56,tone=tone('piedra')); face(g,12,14,'smile')
    put(g,6,6,["ypy.o.","uUuUuU","KKKKKK"]); put(g,13,5,["q.y","uUu"]); put(g,16,7,["p","u"])
sp('rocalla',rocalla)
def ribera(g):
    body(g,12,15,9.3,7.6,2.6,seed=57,tone=tone('gneis')); face(g,12,12,'smile')
    for x in range(3,21): g[21][x]='c' if (x%3) else 'Z'
    put(g,19,3,["K..","K.K","K..","K..","Kc."][:0] or ["..K","..K",".K.","KK."]); put(g,20,8,[".o","oo"]); put(g,10,2,[".kkkk.","kcZZck","kkkkkk"][:0] or [])
sp('ribera',ribera)
def obelisco(g):
    mask=[[False]*24 for _ in range(24)]
    for y in range(1,22):
        half=1.5+ (y-1)*0.33 if y<7 else 3.6+(y-7)*0.18
        for x in range(24):
            if abs(x+.5-12)<=half: mask[y][x]=True
    def out(x,y): return not(0<=x<24 and 0<=y<24) or not mask[y][x]
    for y in range(24):
        for x in range(24):
            if not mask[y][x]: continue
            if any(out(x+dx,y+dy) for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): g[y][x]='k'
            else: g[y][x]= 'y' if y<5 else ('E' if x<10 else 'e' if x<14 else 'h')
    face(g,12,12,'smile',gap=3); 
    for y in (7,16): 
        for x in range(8,16):
            if g[y][x] not in ('k','.'): g[y][x]='y'
    put(g,3,6,[".w.","wcw",".w."]); put(g,19,12,[".w.","wcw",".w."])
sp('obelisco',obelisco)
# ids -> grid de celdas (1 o 2 letras)
out={k:[''.join(c if len(c)==1 else '\u2062' for c in r) for r in v] for k,v in SPR.items()}
PAL.update(EXTRA); PAL.update({'ga':'#000000','r':'#e0523f','f':'#ffb3d1'})
json.dump({'SPR':{k:v for k,v in SPR.items()},'PAL':PAL},open('roca2.json','w'))
print(len(SPR),sorted(SPR))
