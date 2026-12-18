"""Sprites base 24×24 de la clase COSMOS (31 formas + huevo). Reutiliza el motor de cuerpos de tools/roca/lib.py."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'roca'))
from lib import *
def T(E, e, h, a): return dict(E=E, e=e, h=h, a=a)
TONES = {
 'polvito': T('#ffe6fb', '#f4b4ec', '#d072c8', '#8a3a8c'), 'nebulosa': T('#ffd8f6', '#f08ae0', '#b84cc0', '#6e2a8c'), 'asteroide': T('#d8d2e0', '#a8a0b8', '#78708e', '#473f5e'),
 'astronauta': T('#ffffff', '#e4e8f8', '#aab4dc', '#6a74a8'), 'satelite': T('#e4f0ff', '#a8c8f4', '#6a96d8', '#3a5a9c'), 'cometin': T('#e4fbff', '#9ae6f8', '#4cb4e0', '#2a78a8'), 'polvareda': T('#e6dcf0', '#bca8d4', '#8a72ac', '#54407a'),
 'terra': T('#d8f4ff', '#78c8f0', '#3a90d0', '#245a98'), 'orbita': T('#ece4ff', '#c0aef0', '#8e74d4', '#5a42a0'), 'vacio': T('#3c3470', '#2a2456', '#1a1638', '#0c0a1e'),
 'eden': T('#e2ffe0', '#98e8a0', '#4cb860', '#2a7a40'), 'oasis': T('#dcfff4', '#86e6cc', '#42b6a0', '#287c70'), 'liquen': T('#eef6d0', '#c6dc8c', '#8ea850', '#5a7430'),
 'marte': T('#ffe2d4', '#f4a082', '#d06444', '#8e3a24'), 'crater': T('#f0d8cc', '#cca090', '#9c7060', '#64443a'), 'bolido': T('#ffd2a0', '#f09040', '#c85a1a', '#8a3008'),
 'saturno': T('#fff6d0', '#f4dc8a', '#d4b04a', '#9a7422'), 'rosada': T('#ffe4f2', '#f8b4d8', '#e078b4', '#a04a82'), 'confeti': T('#fff0fa', '#f4c4ec', '#c890e8', '#8a5cb8'),
 'agujero': T('#4a3c70', '#2e2450', '#1a1334', '#0a0716'), 'gigante': T('#ffd0c0', '#ff8c6c', '#e04a30', '#962410'), 'alienigena': T('#e0ffd0', '#a4ec88', '#62bc48', '#388a28'),
 'galaxia': T('#f4e0ff', '#c88cf4', '#8a50d0', '#4e2a90'), 'aurora': T('#d8fff0', '#88f0cc', '#44c0a8', '#3a7ab8'), 'constelacion': T('#2c3a78', '#1e2858', '#141c3c', '#0a0e22'),
 'pulsar': T('#e8f0ff', '#a8c0ff', '#6a88f0', '#3a50b8'), 'banquete': T('#ffeccc', '#f8c880', '#e0903c', '#a05818'), 'meteoro': T('#fff0d0', '#ffcc7c', '#f0902c', '#b05010'),
 'vergel': T('#eaffd8', '#b0f090', '#6cc84c', '#3a8a30'), 'mareas': T('#d8f4ff', '#84d8f4', '#3ca4d8', '#2468a0'), 'universo': T('#2a2060', '#1c1444', '#100a2c', '#06041a'),
}
EXTRA = {'M': '#e040b0', 'V': '#8a4ae0', 'N': '#241a5e', 'B': '#4c8cff'}
def tone(name):
    m = {}
    for k, c in TONES[name].items():
        ch = 'C' + name[:2] + name[-2:] + k
        EXTRA[ch] = c; m[k] = ch
    return m
SPR = {}
def sp(name, fn): g = blank(); fn(g); SPR[name] = g
def B(g, name, rx=9, ry=7.8, n=2.5, seed=1, cy=15.5, bump=None): return body(g, 12, cy, rx, ry, n, seed=seed, tone=tone(name), bump=bump)
def fc(g, mood='smile', gap=4, y=14, cheeks=True): face(g, 12, y, mood, cheeks, gap)
def st(g, pts, c='y'):
    for (x, y) in pts:
        if 0 <= x < 24 and 0 <= y < 24 and g[y][x] == '.': g[y][x] = c
STAR = ["..y..", ".yyy.", "yyyyy", ".yyy.", "..y.."]
STAR2 = [".y.", "yyy", ".y."]
SPARK = ["y", ]
def above(g, x, rows, dy=0):                          # pone el adorno justo encima del cuerpo (que toque el borde, sin flotar)
    cx = x + len(rows[-1]) // 2
    y0 = next((y for y in range(24) if g[y][cx] != '.'), 8)
    put(g, x, y0 - len(rows) + 1 + dy, rows)
def glass(g, y0=3, y1=15, c='d'):                      # cúpula de cristal alrededor de la parte alta
    pts = []
    for y in range(y0, y1):
        for x in range(24):
            if g[y][x] == '.' and any(0 <= x + a < 24 and 0 <= y + b < 24 and g[y + b][x + a] == 'k' for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): pts.append((x, y))
    for (x, y) in pts: g[y][x] = c
def ring(g, y, c='y', x0=0, x1=24, o='k'):          # anillo plano a ambos lados del cuerpo
    for x in range(x0, x1):
        if g[y][x] == '.': g[y][x] = c
    for x in range(x0, x1):
        for yy in (y - 1, y + 1):
            if 0 <= yy < 24 and g[yy][x] == '.' and (g[y][x] == c): g[yy][x] = o
def swirl(g, cx, cy, c1, c2, r0=2, r1=7, arms=2, turn=1.1):
    import math
    for a in range(arms):
        for i in range(60):
            t = i / 59; rr = r0 + (r1 - r0) * t; ang = a * math.pi * 2 / arms + t * turn * math.pi * 2
            x = int(round(cx + math.cos(ang) * rr)); y = int(round(cy + math.sin(ang) * rr * .85))
            if 0 <= x < 24 and 0 <= y < 24 and g[y][x] not in '.kKw' : g[y][x] = c1 if t < .55 else c2
def egg(g):
    body(g, 12, 16, 6.3, 6.8, 2.1, seed=2, tone=tone('polvito'))
    st(g, [(10, 13)], 'y'); put(g, 12, 15, ["MM", "MM"]); put(g, 9, 18, ["V"]); put(g, 14, 18, ["y"]); put(g, 13, 12, ["w"]); put(g, 8, 15, ["w"])
sp('egg', egg)
def polvito(g): B(g, 'polvito', 7.4, 6, 2.5, 3, cy=17); fc(g, 'smile', 3, 14); above(g, 10, STAR2); st(g, [(5, 9), (18, 8), (7, 5), (17, 5)], 'y'); st(g, [(4, 14), (19, 15)], 'M')
sp('baby', polvito)
def nebulosa(g):
    B(g, 'nebulosa', 8.8, 7.2, 2.2, 4, cy=16); fc(g, 'smile', 4, 14)
    for (x, y) in [(5, 12), (6, 11), (7, 10), (17, 11), (18, 12), (16, 17), (7, 19)]: g[y][x] = 'q' if g[y][x] != 'k' else 'k'
    st(g, [(5, 5), (18, 5), (3, 11), (20, 10), (12, 3)], 'y'); st(g, [(8, 4), (16, 7), (4, 17)], 'w')
sp('nebulosa', nebulosa)
def asteroide(g):
    bump = [(4, 14, False), (5, 12, False), (19, 14, False), (18, 12, False), (7, 22, False), (17, 22, False), (6, 9, False), (18, 9, False)]
    B(g, 'asteroide', 8.8, 7.2, 2.2, 5, cy=16, bump=bump); brows(g, 12, 14); fc(g, 'grump', 4, 14)
    for (x, y) in [(7, 19), (8, 19), (16, 18), (15, 11), (8, 10)]: g[y][x] = 'a' if False else g[y][x]
    put(g, 15, 18, ["kk", "kk"]); put(g, 7, 10, ["kk"]); st(g, [(3, 6), (20, 7)], 'w')
sp('asteroide', asteroide)
def astronauta(g):
    B(g, 'astronauta', 9, 7.6, 2.5, 6); fc(g, 'smile', 4, 14)
    glass(g, 5, 17); above(g, 11, ["y", "k", "k"], dy=-1); put(g, 8, 11, ["BBBBBBBB"]) if False else None
    for x in range(7, 17):
        if g[11][x] in 'CcEeha' or g[11][x].startswith('C'): pass
    put(g, 3, 19, ["kM"]); put(g, 19, 19, ["Mk"]); st(g, [(2, 8), (21, 8)], 'y')
sp('astronauta', astronauta)
def satelite(g):
    B(g, 'satelite', 8.2, 7, 2.4, 7, cy=16); fc(g, 'open', 4, 14)
    put(g, 0, 11, ["kkkkk", "kBBBk", "kBBBk", "kkkkk"]); put(g, 19, 11, ["kkkkk", "kBBBk", "kBBBk", "kkkkk"]); above(g, 10, ["kMk", ".k.", ".k."]); st(g, [(9, 20), (15, 20)], 'y')
sp('satelite', satelite)
def cometin(g):
    B(g, 'cometin', 8.6, 7.2, 2.5, 8, cy=16); fc(g, 'open', 4, 14)
    put(g, 0, 4, ["....yw", "...yw.", "..yw..", ".yw...", "yw...."]); put(g, 0, 9, ["..yw", ".yw.", "yw.."]); above(g, 15, STAR2); st(g, [(21, 10), (2, 15)], 'w')
sp('cometin', cometin)
def polvareda(g):
    B(g, 'polvareda', 8.8, 7.2, 2.1, 9, cy=16); fc(g, 'flat', 4, 14)
    st(g, [(2, 8), (4, 5), (3, 13), (21, 9), (19, 5), (21, 14), (6, 3), (16, 3), (2, 18), (22, 18), (8, 22), (15, 22)], 'q'); st(g, [(5, 8), (19, 8)], 'w')
sp('polvareda', polvareda)
# --- matriz dieta × talentos ---
def terra(g):
    B(g, 'terra', 9.6, 8.2, 2.3, 11); fc(g, 'smile', 5, 13)
    put(g, 5, 9, ["GGg", "GGGg"]); put(g, 15, 17, ["GGg", ".GGG"]); put(g, 16, 8, ["GG"]); st(g, [(3, 4), (20, 5), (2, 17), (21, 16)], 'y'); put(g, 20, 3, ["ww"])
sp('terra', terra)
def orbita(g):
    B(g, 'orbita', 9.2, 7.8, 2.4, 12); fc(g, 'smile', 5, 13)
    for x in (0, 1, 2, 21, 22, 23): g[16][x] = 'y' if x in (0, 23) else g[16][x]
    put(g, 0, 7, ["..yy", ".y..", "y..."]); put(g, 20, 20, ["...y", "..y.", "yy.."]); st(g, [(2, 20), (20, 5)], 'w'); put(g, 1, 3, ["yy"])
sp('orbita', orbita)
def vacio(g): B(g, 'vacio', 9.4, 8, 2.5, 13); fc(g, 'flat', 5, 13); st(g, [(5, 8), (18, 9), (7, 19), (16, 18), (12, 20), (4, 14), (19, 15), (11, 3)], 'w'); st(g, [(9, 5), (15, 5)], 'M')
sp('vacio', vacio)
def eden(g):
    B(g, 'eden', 9.6, 8.2, 2.3, 14); fc(g, 'smile', 5, 13); put(g, 9, 1, [".GG.", "GggG", ".GG."]) if False else above(g, 10, ["..GG", ".GGg", "GGg."])
    put(g, 4, 9, ["pp", "pP"]); put(g, 18, 18, ["pp", "Pp"]); st(g, [(3, 17), (20, 8)], 'y')
sp('eden', eden)
def oasis(g):
    B(g, 'oasis', 9.4, 8, 2.4, 15); fc(g, 'smile', 5, 13); above(g, 9, ["kk.kk", "kGkGk", ".kGk."]); put(g, 4, 19, ["zzzz", ".zz."]) if False else put(g, 5, 19, ["zZzZ", ".zZz"]); st(g, [(18, 6), (3, 10)], 'w')
sp('oasis', oasis)
def liquen(g): B(g, 'liquen', 9.4, 8, 2.4, 16); fc(g, 'flat', 5, 13); put(g, 5, 8, ["Uu", "uU"]); put(g, 16, 18, ["uU", "Uu"]); put(g, 14, 8, ["u"]); put(g, 8, 19, ["Uu"]); st(g, [(18, 5), (4, 14)], 'w')
sp('liquen', liquen)
def marte(g):
    B(g, 'marte', 9.6, 8.2, 2.3, 17); fc(g, 'grump', 5, 13); brows(g, 12, 13, 5)
    put(g, 5, 9, ["kk", "kn"]) if False else None; put(g, 6, 9, ["oo"]); put(g, 16, 17, ["oo", ".o"]); put(g, 8, 20, ["o"]); st(g, [(3, 5), (20, 6)], 'w'); put(g, 20, 15, ["yy"])
sp('marte', marte)
def crater(g):
    B(g, 'crater', 9.4, 8, 2.4, 18); fc(g, 'open', 5, 13)
    put(g, 5, 8, ["kkk", "kak", ".k."]) ; put(g, 16, 17, ["kkk", "kak", ".k."]); put(g, 7, 19, ["kk", "k."]); st(g, [(3, 5), (19, 5)], 'w')
sp('crater', crater)
def bolido(g):
    B(g, 'bolido', 8.4, 7.2, 2.5, 19, cy=16.2); fc(g, 'open', 4, 13)
    put(g, 0, 3, ["....oy", "...oy.", "..oy..", ".oy...", "oy...."]); put(g, 0, 8, ["..oy", ".oy.", "oy.."]); above(g, 15, ["y.y", ".y.", "y.y"]); st(g, [(21, 10)], 'w')
sp('bolido', bolido)
def saturno(g):
    B(g, 'saturno', 8.2, 7, 2.4, 20, cy=15.8); fc(g, 'smile', 4, 13)
    for x in range(0, 24): 
        if g[17][x] == '.': g[17][x] = 'y' if 1 <= x <= 22 else '.'
    for x in range(1, 23):
        if g[16][x] == '.': g[16][x] = 'k'
        if g[18][x] == '.': g[18][x] = 'k'
    for x in range(7, 17):
        if g[17][x] not in '.': pass
    st(g, [(4, 4), (19, 5), (12, 2)], 'w')
sp('saturno', saturno)
def rosada(g):
    B(g, 'rosada', 9.4, 8, 2.5, 21); fc(g, 'open', 5, 13)
    above(g, 3, [".kkk.", "kppwk"]); above(g, 15, [".kkk.", "kwppk"]); put(g, 11, 20, ["pp"]); st(g, [(4, 17), (20, 17), (12, 2)], 'y')
sp('rosada', rosada)
def confeti(g):
    B(g, 'confeti', 9.4, 8, 2.5, 22); fc(g, 'open', 5, 13)
    for (x, y, c) in [(3, 6, 'y'), (20, 5, 'M'), (5, 20, 'z'), (19, 19, 'y'), (8, 3, 'M'), (15, 3, 'z'), (2, 13, 'p'), (21, 12, 'y'), (6, 9, 'M'), (17, 10, 'y'), (9, 21, 'z'), (14, 21, 'M')]:
        if g[y][x] != 'k': g[y][x] = c
sp('confeti', confeti)
# --- especiales ---
def agujero(g):
    B(g, 'agujero', 8.2, 6.8, 2.3, 23, cy=16)
    for x in range(0, 24):
        for y in (15, 16, 17):
            if g[y][x] == '.': g[y][x] = 'o' if y == 16 else ('y' if x % 3 else 'o') if False else 'o'
    for x in range(1, 23):
        if g[16][x] == 'o' and x % 2: g[16][x] = 'y'
    fc(g, 'flat', 4, 12); st(g, [(3, 4), (20, 4), (12, 22)], 'w')
sp('agujero', agujero)
def gigante(g):
    B(g, 'gigante', 10.8, 8.8, 2.6, 24, cy=15); fc(g, 'smile', 5, 12)
    put(g, 3, 5, ["rr", "rR"]) if False else None; swirl(g, 12, 15, 'o', 'y', 5, 9, 2, 0.5); above(g, 11, ["y.y", ".y.", "y.y"]); st(g, [(2, 4), (21, 4)], 'y')
sp('gigante', gigante)
def alienigena(g):
    B(g, 'alienigena', 9.4, 8, 2.5, 25); fc(g, 'open', 5, 13)
    above(g, 5, ["kMk", ".k.", ".k."]); above(g, 16, ["kMk", ".k.", ".k."]); put(g, 2, 14, ["k"]) if False else None; st(g, [(3, 9), (20, 9), (4, 20), (19, 19)], 'y')
sp('alienigena', alienigena)
def galaxia(g):
    B(g, 'galaxia', 9.8, 8.4, 2.3, 26); swirl(g, 12, 15, 'M', 'w', 3, 8, 3, 0.9); fc(g, 'smile', 5, 13)
    st(g, [(2, 4), (21, 4), (3, 19), (20, 20), (12, 1), (6, 22), (17, 22)], 'y'); st(g, [(8, 2), (16, 2), (1, 12), (22, 11)], 'w')
sp('galaxia', galaxia)
# --- talentos ---
def aurora(g):
    B(g, 'aurora', 9.4, 8, 2.5, 27); fc(g, 'smile', 5, 13)
    for x in range(5, 19):
        y0 = next(y for y in range(24) if g[y][x] != '.')
        for k in range(1, 4): g[y0 - k][x] = ['z', 'G', 'M', 'z'][(x // 2 + k) % 4] if y0 - k >= 0 else g[y0 - k][x]
    for (x, y) in [(5, 6), (18, 6)]: g[y][x] = 'z'
    put(g, 5, 8, ["M.M"]) if False else None
sp('aurora', aurora)
def constelacion(g):
    B(g, 'constelacion', 9.4, 8, 2.5, 28); fc(g, 'smile', 5, 13)
    pts = [(5, 8), (8, 6), (11, 9), (16, 7), (19, 10), (17, 18), (8, 19), (5, 16)]
    for (x, y) in pts: g[y][x] = 'y'
    for (a, b) in [(0, 1), (1, 2), (2, 3), (3, 4)]:
        (x0, y0), (x1, y1) = pts[a], pts[b]
        for t in range(1, 5):
            x = x0 + (x1 - x0) * t // 5; y = y0 + (y1 - y0) * t // 5
            if g[y][x] in 'CcoNMV' or g[y][x].startswith('C'): g[y][x] = 'w'
    st(g, [(3, 5), (21, 5), (2, 20), (21, 21), (12, 2)], 'w')
sp('constelacion', constelacion)
def pulsar(g):
    B(g, 'pulsar', 8.6, 7.4, 2.4, 29, cy=16); fc(g, 'open', 4, 13)
    above(g, 11, ["y", "y", "y", "w"])
    for (x, y) in [(0, 15), (1, 15), (0, 16), (1, 16), (22, 15), (23, 15), (22, 16), (23, 16), (2, 15), (21, 15), (2, 16), (21, 16)]: g[y][x] = 'y' if g[y][x] == '.' else g[y][x]
    st(g, [(4, 4), (19, 4), (5, 22), (18, 22)], 'w')
sp('pulsar', pulsar)
def banquete(g):
    B(g, 'banquete', 9.4, 8, 2.5, 30); fc(g, 'open', 5, 13)
    above(g, 8, [".kkkkk.", "kwwwwwk", "kkkkkkk"]) ; put(g, 9, 5, ["y"]) if False else None
    st(g, [(4, 6), (19, 6), (3, 19), (20, 19)], 'y'); put(g, 9, 19, ["kk", "kk"]) if False else None
sp('banquete', banquete)
def meteoro(g):
    B(g, 'meteoro', 8.8, 7.4, 2.5, 31, cy=16); fc(g, 'open', 4, 13)
    put(g, 0, 3, ["..ooyw", ".ooyw.", "ooyw.."]); put(g, 1, 8, ["..oy", ".oy.", "oy.."]); put(g, 3, 20, ["kkkk", "k..k"]) if False else None
    put(g, 19, 14, ["kk", "kk"]); put(g, 3, 14, ["kk", "kk"]); st(g, [(18, 3), (21, 8)], 'w')
sp('meteoro', meteoro)
def vergel(g):
    B(g, 'vergel', 9.4, 8, 2.5, 32); fc(g, 'smile', 5, 13)
    above(g, 6, ["..GG", ".GGg", "GGg."]); above(g, 14, ["GG..", "gGG.", ".gGG"]); above(g, 11, ["M", "y"])
    put(g, 4, 20, ["Mp", "pM"]); put(g, 18, 20, ["pM", "Mp"]); st(g, [(3, 9), (20, 9)], 'y')
sp('vergel', vergel)
def mareas(g):
    B(g, 'mareas', 9.4, 8, 2.5, 33); fc(g, 'smile', 5, 12)
    put(g, 3, 20, ["zZzZzZzZzZzZzZzZzZzZ"]); put(g, 4, 21, ["Zz"] * 9) if False else None
    put(g, 9, 3, ["kkk", "kzk", "kkk"]) if False else None; above(g, 10, [".zz.", "zZZz"]); st(g, [(4, 7), (19, 8)], 'w'); put(g, 6, 21, ["zZzZzZzZzZzZ"])
sp('mareas', mareas)
def universo(g):
    B(g, 'universo', 8.2, 7, 2.3, 34, cy=15.6)
    swirl(g, 12, 15, 'M', 'B', 2, 8, 3, 1.1)
    for (x, y) in [(6, 4), (8, 2), (12, 1), (16, 2), (18, 4), (3, 9), (21, 9), (3, 16), (21, 16), (5, 21), (18, 21), (12, 23)]: g[y][x] = 'y'
    for (x, y) in [(7, 3), (10, 2), (14, 2), (17, 3), (4, 12), (20, 12), (4, 19), (20, 19)]: g[y][x] = 'w'
    fc(g, 'smile', 4, 13)
sp('universo', universo)
