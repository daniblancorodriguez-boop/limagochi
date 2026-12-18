"""Sprites base 24×24 de la clase FUEGO (31 formas + huevo). Reutiliza el motor de cuerpos de tools/roca/lib.py."""
import os, sys, random
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'roca'))
from lib import *
TONES = {
 'brasa':   dict(E='#ffe9a0', e='#ffae3c', h='#e5662a', a='#a83a1c'),
 'llama':   dict(E='#fff0b0', e='#ffb84a', h='#f07a2a', a='#b8421c'),
 'ascua':   dict(E='#f0b070', e='#d9743a', h='#a8482a', a='#6e2c1c'),
 'dorada':  dict(E='#fffbd0', e='#ffe070', h='#f2b02a', a='#b8781a'),
 'solar':   dict(E='#ffffe0', e='#ffe85a', h='#ffb020', a='#d07a10'),
 'tenue':   dict(E='#f6efe6', e='#dccbb8', h='#b09a88', a='#7a6658'),
 'zarza':   dict(E='#f2e9a0', e='#c9b24a', h='#8d8a2c', a='#58581c'),
 'rescoldo':dict(E='#e8c890', e='#c8683a', h='#8a4028', a='#4e2a1c'),
 'hojarasca':dict(E='#d8d0b0', e='#a89a70', h='#766a4c', a='#4a4234'),
 'dragon':  dict(E='#ffb8a0', e='#e0402a', h='#a82418', a='#6a1410'),
 'salamandra':dict(E='#ffd0a0', e='#f08a30', h='#c0581c', a='#7a3414'),
 'carbon':  dict(E='#6e6862', e='#3e3a38', h='#2a2624', a='#161212'),
 'bengala': dict(E='#fff0f6', e='#ffb8d4', h='#f088b0', a='#b8588a'),
 'malvavisco':dict(E='#fffaf0', e='#f2e2c4', h='#d4b88a', a='#9a7a4a'),
 'crema':   dict(E='#fff2c8', e='#f0c878', h='#c8903a', a='#8a5a1c'),
 'magma':   dict(E='#5a3a34', e='#3a2422', h='#241614', a='#120a0a'),
 'fondant': dict(E='#b88868', e='#7a4a32', h='#4e2c1c', a='#2e180e'),
 'fenix':   dict(E='#fff0a8', e='#ff9a2a', h='#e0402a', a='#9a1e1e'),
 'hogar':   dict(E='#f0c0a0', e='#d0785a', h='#a04a38', a='#662a22'),
 'supernova':dict(E='#ffffff', e='#fff6c0', h='#ffe070', a='#f0b030'),
 'carbonilla':dict(E='#ffc890', e='#e8803a', h='#b84e22', a='#7a2c14'),
 'codice':  dict(E='#f6dcb0', e='#d8a468', h='#a8703c', a='#6e4220'),
 'tambor':  dict(E='#ffb890', e='#e0602e', h='#a83a1c', a='#6a2010'),
 'parrilla':dict(E='#d8c8c0', e='#a8847a', h='#7a5048', a='#4a2c26'),
 'meteoro': dict(E='#ffe0b0', e='#ff9040', h='#d85a22', a='#8e3014'),
 'pirofita':dict(E='#d6e8a0', e='#8ab04a', h='#5c8230', a='#38551c'),
 'fumarola':dict(E='#d0d8e0', e='#98a8b8', h='#68788a', a='#414e5e'),
}
EXTRA = {}
def tone(name):
    m = {}
    for k, c in TONES[name].items():
        ch = name[:3] + name[-1] + k            # clave única de 5 letras (la vista previa y build.py la renombran a 1 carácter)
        EXTRA[ch] = c; m[k] = ch
    return m
SPR = {}
def sp(name, fn): g = blank(); fn(g); SPR[name] = g
def B(g, name, rx=9, ry=7.8, n=2.5, seed=1, cy=15.5, bump=None):
    return body(g, 12, cy, rx, ry, n, seed=seed, tone=tone(name), bump=bump)
# --- llamas (arriba de la cabeza)
F1 = ["..k...", ".kyk..", ".kyok.", "kyoork", "korrok", ".kkkk."]            # llama pequeña
F2 = ["...k....", "..kyk...", ".kyyok..", ".kyook.k", "kyoorkok", "korrrrok", ".kkkkkk."]    # llama grande
F3 = ["..k..k.", ".kyk.kk", ".kyokyk", "kyooyok", "korrrok", ".kkkkk."]     # doble punta
def recolor(p, a):
    t = str.maketrans(a); return [r.translate(t) for r in p]
BLUE = dict(y='w', o='z', r='Z'); GREEN = dict(y='l', o='g', r='G'); PINK = dict(y='w', o='f', r='p'); WHITE = dict(y='w', o='y', r='o')
def flame(g, x, y, p=F1, col=None): put(g, x, y, recolor(p, col) if col else p)
def sparks(g, pts, c='y'):
    for (x, y) in pts:
        if g[y][x] == '.': g[y][x] = c
def fc(g, mood='smile', gap=4, y=14, cheeks=True): face(g, 12, y, mood, cheeks, gap)

# huevo y bebé
def egg(g):
    body(g, 12, 16, 6.3, 6.8, 2.1, seed=2, tone=tone('brasa'))
    for (x, y) in [(10, 14), (13, 13), (14, 18), (9, 18), (12, 20)]: g[y][x] = 'r' if (x + y) % 2 else 'y'
    for (x, y) in [(11, 15), (12, 16), (11, 17)]: g[y][x] = 'K'
sp('egg', egg)
def baby(g):
    B(g, 'llama', 7.4, 6, 2.5, 3, cy=17); flame(g, 9, 6, F1); fc(g, 'smile', 3, 14)
sp('baby', baby)
def llama(g):
    B(g, 'llama', 8.2, 6.8, 2.4, 4, cy=16); flame(g, 8, 3, F2); fc(g, 'smile', 4, 14)
sp('llama', llama)
def ascua(g):
    B(g, 'ascua', 8.2, 6.8, 2.2, 5, cy=16, bump=[(5,13,False),(6,12,False),(18,13,False),(17,12,False),(4,17,False),(19,17,False)])
    flame(g, 9, 5, F1); brows(g, 12, 14); fc(g, 'grump', 4, 14)
    for (x, y) in [(8, 19), (15, 18), (13, 20)]: g[y][x] = 'y'
sp('ascua', ascua)
# adolescentes
def brasa(g):
    B(g, 'brasa', 8.8, 7.4, 2.6, 6); flame(g, 8, 2, F2); fc(g, 'open', 4, 13)
    put(g, 15, 18, ["yy", "yo"])        # trofeo-chispa
sp('brasa', brasa)
def antorcha(g):
    B(g, 'brasa', 8.6, 7.4, 2.6, 7); flame(g, 8, 2, F3); fc(g, 'smile', 4, 13)
    put(g, 5, 8, ["wwww", "kkkk"]); put(g, 3, 12, ["w.w", ".w."])   # franja de velocidad
sp('antorcha', antorcha)
def hoguera(g):
    B(g, 'llama', 9, 7.4, 2.6, 8); flame(g, 8, 1, F2); flame(g, 3, 6, F1); flame(g, 15, 6, F1); fc(g, 'smile', 4, 14)
    put(g, 6, 21, ["nnnnnnnnnnnn"]); put(g, 8, 22, ["nnnnnnnn"])
sp('hoguera', hoguera)
def ceniza(g):
    B(g, 'tenue', 8.6, 7.2, 2.3, 9); put(g, 10, 5, [".k.k.", "kwkwk", ".kkk."]); fc(g, 'flat', 4, 14)
    for (x, y) in [(7, 10), (15, 11), (9, 19), (16, 18)]: g[y][x] = 'h' if False else g[y][x]
    put(g, 11, 2, ["..", "k."])
sp('ceniza', ceniza)
# adultos: matriz dieta × actividad
def solar(g):
    B(g, 'solar', 9.4, 8, 2.6, 11); flame(g, 8, 0, F2, WHITE); put(g, 2, 12, ["ww"]); put(g, 20, 12, ["ww"]); put(g, 11, 0, [".."]); fc(g, 'smile', 5, 13)
    for (x, y) in [(3, 5), (20, 5), (3, 20), (20, 20)]: g[y][x] = 'w'
sp('solar', solar)
def dorada(g):
    B(g, 'dorada', 9.4, 8, 2.6, 12); flame(g, 8, 1, F2); fc(g, 'smile', 5, 13)
    sparks(g, [(4, 9), (19, 9), (5, 21)], 'y')
sp('dorada', dorada)
def tenue(g):
    B(g, 'tenue', 9.4, 8, 2.5, 13); flame(g, 9, 3, F1, WHITE); fc(g, 'flat', 5, 13)
    put(g, 15, 1, ["w.", ".w", "w."])
sp('tenue', tenue)
def zarza(g):
    B(g, 'zarza', 9.4, 8, 2.4, 14); flame(g, 8, 1, F2, GREEN); put(g, 4, 17, ["uU", "KU"]); put(g, 17, 17, ["Uu", "UK"]); fc(g, 'smile', 5, 13)
sp('zarza', zarza)
def rescoldo(g):
    B(g, 'rescoldo', 9.4, 8, 2.5, 15); flame(g, 9, 3, F1); fc(g, 'smile', 5, 13)
    for (x, y) in [(7, 10), (16, 11), (9, 19), (14, 19)]: g[y][x] = 'o'
    put(g, 5, 4, ["uu"])
sp('rescoldo', rescoldo)
def hojarasca(g):
    B(g, 'hojarasca', 9.4, 8, 2.5, 16); put(g, 10, 4, [".k.k.", "kkkkk"]); fc(g, 'flat', 5, 13)
    put(g, 4, 7, [".o.", "ooo"]); put(g, 18, 9, ["Uu", "uU"]); put(g, 6, 20, ["n.n"])
sp('hojarasca', hojarasca)
def dragon(g):
    B(g, 'dragon', 9.4, 8, 2.5, 17); put(g, 6, 3, [".k....k.", "kRk..kRk", "kRRkkRRk"]); flame(g, 10, 5, F1); brows(g, 12, 13, 5); fc(g, 'grump', 5, 13)
    put(g, 19, 17, ["k..", "kRk", ".kR", "..k"]); put(g, 3, 8, ["y"])
sp('dragon', dragon)
def salamandra(g):
    B(g, 'salamandra', 9.4, 8, 2.5, 18); flame(g, 9, 3, F1); fc(g, 'open', 5, 13)
    for (x, y) in [(6, 10), (17, 9), (7, 18), (16, 19), (12, 20), (5, 15)]: g[y][x] = 'k'
sp('salamandra', salamandra)
def carbon(g):
    B(g, 'carbon', 9.4, 8, 2.9, 19); put(g, 9, 3, ["k.k.k.", "kRkRkk"]); fc(g, 'flat', 5, 13)
    for (x, y) in [(7, 10), (8, 11), (16, 10), (15, 18), (10, 20), (6, 17)]: g[y][x] = 'o'
    for (x, y) in [(9, 11), (11, 19)]: g[y][x] = 'y'
sp('carbon', carbon)
def bengala(g):
    B(g, 'bengala', 9.4, 8, 2.5, 20); put(g, 11, 1, ["..y..", "y.w.y", ".ywy.", "y.w.y"]); put(g, 11, 5, ["w"]); fc(g, 'open', 5, 13)
    sparks(g, [(3, 6), (19, 4), (4, 20), (20, 19)], 'w')
sp('bengala', bengala)
def malvavisco(g):
    B(g, 'malvavisco', 9.4, 8, 2.7, 21); put(g, 11, 0, ["n", "n", "n", "n"]); put(g, 9, 3, [".yoy.", ".ooo."]); fc(g, 'smile', 5, 13)
    for (x, y) in [(7, 9), (8, 9), (15, 9), (16, 10), (7, 18), (16, 18)]: g[y][x] = 'n'
sp('malvavisco', malvavisco)
def crema(g):
    B(g, 'crema', 9.4, 8, 2.5, 22); put(g, 8, 4, ["..kkkk..", ".kwwwwk.", "kwwwwwwk"]); flame(g, 10, 0, F1) if False else None; fc(g, 'smile', 5, 13)
    for x in range(6, 19):
        if g[19][x] not in ('k', '.'): g[19][x] = 'n' if x % 3 == 0 else g[19][x]
    put(g, 14, 1, ["r", "k"])
sp('crema', crema)
def magma(g):
    B(g, 'magma', 10.4, 8.8, 2.6, 23, cy=14.8); flame(g, 8, 0, F2, dict(y='y', o='o', r='r'))
    for (x, y) in [(4, 14), (5, 15), (6, 16), (17, 15), (18, 14), (12, 20), (13, 21), (11, 19), (9, 9), (14, 8)]: g[y][x] = 'r' if (x + y) % 2 else 'o'
    fc(g, 'flat', 5, 11)
sp('magma', magma)
def fondant(g):
    B(g, 'fondant', 10.4, 8.8, 2.6, 24, cy=14.8); put(g, 7, 4, [".kkkkkkkk.", "kyoyooyoyk"]); flame(g, 10, 0, F1) if False else None
    put(g, 15, 0, ["o", "y"]); fc(g, 'open', 5, 11)
    for (x, y) in [(6, 18), (7, 19), (16, 18), (12, 21)]: g[y][x] = 'o'
sp('fondant', fondant)
def fenix(g):
    B(g, 'fenix', 9.2, 7.8, 2.4, 25, cy=16)
    put(g, 6, 0, ["..k...k...k..", ".kyk.kyk.kyk.", ".kyokkyokkyok", "kyorykyorykyor", "korrokkorrokk."][:0] or ["...k.k.k...", "..kyk.kyk..", ".kyoykyoyk.", "kyorokorryk", "korrrrrrrok"])
    put(g, 1, 10, ["kk...", "kRkk.", ".kRRk", "..kRk"]); put(g, 18, 10, ["...kk", ".kkRk", "kRRk.", "kRk.."])      # alas
    fc(g, 'smile', 4, 13)
sp('fenix', fenix)
def hogar(g):
    B(g, 'hogar', 9.4, 7.6, 2.8, 26, cy=16); put(g, 14, 1, ["kkkk", "kRRk", "kRRk", "kkkk"]); put(g, 14, 0, ["w"]); put(g, 15, -0 + 0, ["."]); put(g, 6, 2, [".y.", "yoy", "kkk"])
    put(g, 8, 17, ["kkkkkkkk", "koyyyyok", "kooyyook", "kkkkkkkk"]); fc(g, 'smile', 4, 11)
sp('hogar', hogar)
def supernova(g):
    B(g, 'supernova', 9.2, 7.8, 2.2, 27, cy=15.5)
    for (x, y) in [(11, 0), (12, 0), (11, 1), (12, 1), (1, 12), (2, 12), (21, 12), (22, 12), (11, 22), (12, 22)]: g[y][x] = 'y'
    for (x, y) in [(3, 3), (20, 3), (3, 21), (20, 21), (5, 1), (18, 1)]: g[y][x] = 'w'
    put(g, 9, 2, [".yy.", "yyyy"]); fc(g, 'open', 4, 13)
sp('supernova', supernova)
# formas de talento
def carbonilla(g):
    B(g, 'carbonilla', 9.3, 8, 2.6, 31); flame(g, 8, 1, F1); put(g, 3, 4, ["...kk", "..kok", "kkk.."]); put(g, 17, 6, ["rr", "rr", "yy"]); fc(g, 'smile', 4, 13); put(g, 9, 19, ["rrrrrr"])
sp('carbonilla', carbonilla)
def codice(g):
    B(g, 'codice', 9.3, 8, 2.6, 32); flame(g, 8, 1, F1); put(g, 15, 1, ["...kk", "..kwk", ".kwk.", "kkk.."]); put(g, 6, 18, ["kkkkkkkk", "kwwwwwwk", "kkkkkkkk"]); fc(g, 'smile', 4, 12)
sp('codice', codice)
def tambor(g):
    B(g, 'tambor', 9.3, 7.4, 2.7, 33, cy=16); flame(g, 8, 2, F1); fc(g, 'open', 4, 12); put(g, 4, 19, ["kkkkkkkkkkkkkkkk", "kwwwwwwwwwwwwwwk"][:0] or ["kkkkkkkkkkkkkkkk"]); put(g, 18, 6, ["nn", "n."]); put(g, 3, 8, ["nn", ".n"])
sp('tambor', tambor)
def parrilla(g):
    B(g, 'parrilla', 9.3, 7.6, 2.7, 34, cy=15); put(g, 6, 18, ["kkkkkkkkkkkk", "k.k.k.k.k.kk", "kkkkkkkkkkkk"]); flame(g, 8, 1, F2); put(g, 15, 3, ["y.", ".y"]); fc(g, 'smile', 4, 11)
sp('parrilla', parrilla)
def meteoro(g):
    B(g, 'meteoro', 8.6, 7.6, 2.5, 35, cy=16); flame(g, 8, 1, F3, dict(y='y', o='o', r='r')); put(g, 0, 3, ["..yo", ".yo.", "yo.."]); put(g, 0, 8, ["...o", "..y.", ".o.."]); fc(g, 'open', 4, 13)
sp('meteoro', meteoro)
def pirofita(g):
    B(g, 'pirofita', 9.3, 8, 2.5, 36); put(g, 5, 3, ["u.u.u.u", "uUuUuUu"]); flame(g, 9, 1, F1); put(g, 15, 2, ["p.p", ".y."]); put(g, 4, 18, ["uU", "KU"]); fc(g, 'smile', 4, 13)
sp('pirofita', pirofita)
def fumarola(g):
    B(g, 'fumarola', 9.3, 8, 2.6, 37); put(g, 10, 0, ["w.w.", ".w.w", "w.w.", ".w.w"]); put(g, 10, 5, [".kk.", "kwwk"]); fc(g, 'smile', 4, 13)
    put(g, 3, 21, ["zZzZzZzZzZzZzZzZzZ"])
sp('fumarola', fumarola)
