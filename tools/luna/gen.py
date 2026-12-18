"""Sprites base 24×24 de la clase LUNA (31 formas + huevo). Reutiliza el motor de cuerpos de tools/roca/lib.py."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'roca'))
from lib import *
def T(E, e, h, a): return dict(E=E, e=e, h=h, a=a)
TONES = {
 'lunita': T('#f2eaff', '#cdbbf5', '#9a82d8', '#5e4a98'), 'creciente': T('#eaf0ff', '#b8c8f5', '#7f96d8', '#4a5a98'), 'menguante': T('#e0d0f0', '#b090d0', '#7a5aa8', '#483470'),
 'noctambula': T('#b8b0e8', '#7a70c0', '#4a4290', '#2a2458'), 'sonadora': T('#ffeaf6', '#f4bde0', '#d88cc0', '#9a5a88'), 'eclipse': T('#4a3a78', '#32285a', '#201a3c', '#120e24'), 'penumbra': T('#e4e0ee', '#bdb6d2', '#8c84a8', '#5a5474'),
 'plenilunio': T('#fffde8', '#f6efb8', '#d8cc86', '#9a8c52'), 'cuarto': T('#f4f6fa', '#d0d6e4', '#9aa4bc', '#626c86'), 'nueva': T('#46507c', '#2e3860', '#1e2644', '#10162a'),
 'rocio': T('#e0f6ee', '#a8e0c8', '#68b898', '#3c7a62'), 'sereno': T('#e4f2ff', '#a8d2f6', '#6aa2dc', '#3c68a0'), 'bruma': T('#e6ecf0', '#bcc8d4', '#8c9cae', '#5a6a7c'),
 'lobo': T('#e4e2f0', '#b4b0cc', '#7c78a0', '#4a4668'), 'murcielago': T('#a898c8', '#6a5a9a', '#41346e', '#241a42'), 'buho': T('#e8dcd0', '#c0a896', '#8a6e60', '#54403a'),
 'estrella': T('#fffadc', '#ffe58a', '#f0b84a', '#b07a22'), 'luciernaga': T('#4c5a74', '#34425a', '#222c42', '#121828'), 'bombon': T('#ffe0f0', '#f6a8d0', '#d070a8', '#8e3e72'),
 'nube': T('#ffffff', '#e8eaf8', '#c4c8e6', '#8a90be'), 'algodon': T('#fff0f8', '#ffd2ea', '#f2a4cc', '#c06c9e'), 'lunallena': T('#ffffff', '#fffbe0', '#fff0a8', '#e8d070'),
 'nana': T('#eef6ff', '#c4def8', '#8cb8e8', '#5a84b8'), 'eclipsetotal': T('#2c2a44', '#1c1a30', '#100e20', '#08060f'), 'claroscuro': T('#ffffff', '#dcdcec', '#8a8aa8', '#2a2a44'),
 'lunario': T('#fff6e0', '#f0dcb0', '#c8aa74', '#8a6e3c'), 'nocturno': T('#6a78c0', '#4a5698', '#323c70', '#1c2244'), 'mochi': T('#ffffff', '#f6f6ee', '#dcdcd0', '#a8a89a'),
 'cometa': T('#e0f4ff', '#9adcf8', '#52aee0', '#2a74a8'), 'dondiego': T('#ffe0f6', '#ee9ee0', '#c860b8', '#8a3a84'), 'reflejo': T('#d8fcf6', '#8ae8dc', '#46b8b0', '#287e7e'),
}
EXTRA = {'M': '#d86ac0'}
def tone(name):
    m = {}
    for k, c in TONES[name].items():
        ch = 'L' + name[:2] + name[-2:] + k
        EXTRA[ch] = c; m[k] = ch
    return m
SPR = {}
def sp(name, fn): g = blank(); fn(g); SPR[name] = g
def B(g, name, rx=9, ry=7.8, n=2.5, seed=1, cy=15.5, bump=None):
    return body(g, 12, cy, rx, ry, n, seed=seed, tone=tone(name), bump=bump)
CRES = [".kkk.", "kyyk.", "kyk..", "kyk..", "kyyk.", ".kkk."]
CRESL = ["..kkk.", ".kyyk.", "..kyyk", "..kyyk", ".kyyk.", "..kkk."]
STAR = ["..y..", ".yyy.", "yyyyy", ".yyy.", "..y.."]
STAR2 = [".y.", "yyy", ".y."]
CLOUD = [".kkk..", "kwwwkk", "kwwwwwk", ".kkkkk."][:3]
def stars(g, pts, c='y'):
    for (x, y) in pts:
        if 0 <= y < 24 and g[y][x] == '.': g[y][x] = c
def fc(g, mood='smile', gap=4, y=14, cheeks=True): face(g, 12, y, mood, cheeks, gap)
def egg(g):
    body(g, 12, 16, 6.3, 6.8, 2.1, seed=2, tone=tone('lunita'))
    stars(g, [(10, 13), (14, 16), (9, 18)], 'y'); put(g, 11, 17, ["yy", "y."]) ; stars(g, [(13, 12)], 'w')
sp('egg', egg)
def baby(g): B(g, 'lunita', 7.4, 6, 2.5, 3, cy=17); put(g, 10, 8, [".yy", "yy.", "yy.", ".yy"]); fc(g, 'smile', 3, 14); stars(g, [(5, 9), (18, 8)])
sp('baby', baby)
def creciente(g): B(g, 'creciente', 8.2, 6.8, 2.4, 4, cy=16); put(g, 9, 3, CRES); fc(g, 'smile', 4, 14); stars(g, [(4, 6), (19, 8)], 'w')
sp('creciente', creciente)
def menguante(g): B(g, 'menguante', 8.2, 6.8, 2.2, 5, cy=16); put(g, 9, 3, CRESL); brows(g, 12, 14); fc(g, 'grump', 4, 14); stars(g, [(4, 7)], 'w')
sp('menguante', menguante)
def noctambula(g): B(g, 'noctambula', 8.8, 7.4, 2.6, 6); put(g, 9, 2, CRES); fc(g, 'open', 4, 13); put(g, 16, 4, STAR2); stars(g, [(4, 6), (19, 14), (3, 19), (20, 6)], 'w')
sp('noctambula', noctambula)
def sonadora(g): B(g, 'sonadora', 8.8, 7.4, 2.6, 7); put(g, 12, 1, ["..kkkk", ".kwwwk", "kwwwk.", "kkkk.."]) ; put(g, 4, 4, ["z", ".", "z"][:1]); fc(g, 'flat', 4, 14); stars(g, [(18, 5), (5, 8)], 'w'); put(g, 5, 2, ["zz", ".z", "zz"])
sp('sonadora', sonadora)
def eclipse(g):
    B(g, 'eclipse', 9, 7.6, 2.6, 8)
    for y in range(7, 24):
        for x in range(24):
            pass
    put(g, 8, 1, [".kkkkkkk.", "kyyyyyyyk"][:0] or [".kyyyyyk.", "kyk...kyk", ".kyyyyyk."]); fc(g, 'smile', 4, 14); stars(g, [(3, 10), (20, 10), (4, 20)], 'y')
sp('eclipse', eclipse)
def penumbra(g): B(g, 'penumbra', 8.6, 7.2, 2.3, 9); put(g, 9, 3, [".kkk.", "kwwwk", ".kkk."][:3]); put(g, 8, 4, ["kk", "k."][:0] or ["..", ".."]); fc(g, 'flat', 4, 14); stars(g, [(5, 8), (18, 9)], 'w')
sp('penumbra', penumbra)
# adultos: matriz dieta × nocturnidad
def plenilunio(g):
    B(g, 'plenilunio', 9.6, 8.2, 2.3, 11); fc(g, 'smile', 5, 13)
    for (x, y) in [(6, 9), (7, 9), (17, 10), (7, 18), (16, 19), (15, 8)]: g[y][x] = 'h' if False else g[y][x]
    stars(g, [(3, 4), (20, 5), (2, 16), (21, 17)], 'y'); put(g, 10, 20, ["kk"]) if False else None
    for (x, y) in [(6, 10), (7, 10), (7, 11), (16, 18), (17, 18), (16, 19)]: g[y][x] = 'n'
sp('plenilunio', plenilunio)
def cuarto(g):
    B(g, 'cuarto', 9.4, 8, 2.5, 12); fc(g, 'smile', 5, 13); put(g, 9, 2, CRES); stars(g, [(4, 6), (19, 7), (3, 20)], 'w')
    for y in range(9, 21): 
        if g[y][20] not in '.k': g[y][20] = 'k' if False else g[y][20]
sp('cuarto', cuarto)
def nueva(g): B(g, 'nueva', 9.4, 8, 2.5, 13); fc(g, 'flat', 5, 13); stars(g, [(5, 8), (18, 9), (7, 19), (16, 18), (12, 20), (4, 14), (19, 15)], 'w'); put(g, 11, 3, STAR2)
sp('nueva', nueva)
def rocio(g): B(g, 'rocio', 9.4, 8, 2.4, 14); put(g, 10, 2, [".c.", "ccc", ".c."][:0] or [".z.", "zdz", ".z."]); fc(g, 'smile', 5, 13); stars(g, [(5, 9), (18, 10), (8, 19)], 'd')
sp('rocio', rocio)
def sereno(g): B(g, 'sereno', 9.4, 8, 2.5, 15); put(g, 9, 3, CRES); fc(g, 'smile', 5, 13); put(g, 4, 6, [".kkk.", "kwwwk"]); stars(g, [(18, 5)], 'w')
sp('sereno', sereno)
def bruma(g): B(g, 'bruma', 9.4, 8, 2.5, 16); put(g, 4, 3, ["kkk..", "kwwkk.", "kwwwwk"]); put(g, 14, 2, [".kkk", "kwwk", "kwwwk"]); fc(g, 'flat', 5, 13)
sp('bruma', bruma)
def lobo(g):
    B(g, 'lobo', 9.4, 8, 2.5, 17); put(g, 5, 2, ["kk....kk", "kwk..kwk", "kwwkkwwk", "kkkkkkkk"][:3]); fc(g, 'grump', 5, 13); brows(g, 12, 13, 5); put(g, 9, 17, ["kk", "kk"][:0] or ["ww"]); stars(g, [(3, 8), (20, 8)], 'y')
sp('lobo', lobo)
def murcielago(g):
    B(g, 'murcielago', 8.6, 7.4, 2.5, 18, cy=16); put(g, 0, 8, ["kk....", "kvkk..", "kvvvkk", ".kvvvk", "..kkvk", "....kk"][:0] or ["kk.....", "kRkk...", "kRRRkk.", ".kRRRk.", "..kkRk.", "....kk."]); put(g, 17, 8, [".....kk", "...kkRk", ".kkRRRk", ".kRRRk.", ".kRkk..", ".kk...."]); put(g, 8, 3, ["k....k", "kk..kk", "kRkkRk"]); fc(g, 'open', 4, 13)
sp('murcielago', murcielago)
def buho(g): B(g, 'buho', 9.4, 8, 2.5, 19); put(g, 5, 3, ["kk....kk", "kkk..kkk", "kBkkkkBk"][:2]); fc(g, 'open', 5, 13); put(g, 9, 18, ["kkkkkk"][:0] or ["nn", "nn"]); put(g, 4, 11, ["k"]) if False else None; stars(g, [(3, 6), (20, 6)], 'y')
sp('buho', buho)
def estrella(g): B(g, 'estrella', 9.4, 8, 2.5, 20); put(g, 10, 0, STAR); fc(g, 'open', 5, 13); stars(g, [(3, 8), (20, 8), (4, 20), (19, 20)], 'w')
sp('estrella', estrella)
def luciernaga(g): B(g, 'luciernaga', 9.4, 8, 2.5, 21); fc(g, 'smile', 5, 12); put(g, 9, 19, ["kyyyyk", "kyyyyk", ".kkkk."]); stars(g, [(3, 18), (20, 17), (5, 4), (18, 4)], 'y'); put(g, 5, 2, ["k.k", ".k."]); put(g, 16, 2, ["k.k", ".k."])
sp('luciernaga', luciernaga)
def bombon(g): B(g, 'bombon', 9.4, 8, 2.5, 22); put(g, 9, 2, ["kk...kk", "kpk.kpk", "kppkppk", ".kpppk.", "kppkppk"][:3]); fc(g, 'open', 5, 13); stars(g, [(3, 9), (20, 10), (4, 20)], 'w'); put(g, 11, 4, ["y"])
sp('bombon', bombon)
def nube(g):
    B(g, 'nube', 10.4, 8.4, 2.9, 23, cy=15)
    put(g, 3, 5, [".kkk..", "kwwwk."]); put(g, 16, 4, [".kkkk.", "kwwwwk"]); put(g, 10, 2, ["kkkk", "kwwk"]); fc(g, 'smile', 5, 12); stars(g, [(12, 22)], 'w')
sp('nube', nube)
def algodon(g):
    B(g, 'algodon', 10.4, 8.4, 2.9, 24, cy=15); put(g, 3, 5, [".kkk..", "kppwk."]); put(g, 16, 4, [".kkkk.", "kwppwk"]); fc(g, 'open', 5, 12); stars(g, [(5, 20), (18, 20), (11, 3)], 'y')
sp('algodon', algodon)
def lunallena(g):
    B(g, 'lunallena', 9.4, 8, 2.2, 25)
    for (x, y) in [(2, 12), (3, 12), (20, 12), (21, 12), (11, 0), (12, 0), (11, 1), (12, 1), (11, 22), (12, 22)]: g[y][x] = 'y'
    stars(g, [(4, 4), (19, 4), (4, 21), (19, 21), (7, 1), (16, 1)], 'w'); fc(g, 'smile', 5, 13)
    for (x, y) in [(6, 9), (7, 10), (17, 9), (7, 17), (16, 18), (15, 8)]: g[y][x] = 'o'
sp('lunallena', lunallena)
def nana(g): B(g, 'nana', 9.4, 8, 2.5, 26); put(g, 8, 17, ["kkkkkkkk", "kbbbbbbk"][:1] + ["kppppppk", "kkkkkkkk"]); put(g, 9, 3, [".kk.", "kyyk", "kkyk", ".kk."][:0] or CRES); fc(g, 'flat', 5, 12); put(g, 17, 3, ["z", ".z"][:0] or ["zz", ".z", "zz"])
sp('nana', nana)
def eclipsetotal(g):
    B(g, 'eclipsetotal', 8.2, 7, 2.3, 27, cy=15.6)
    for (x, y) in [(6, 4), (8, 2), (12, 1), (16, 2), (18, 4), (3, 9), (21, 9), (3, 16), (21, 16), (5, 21), (18, 21), (12, 23)]: g[y][x] = 'y'
    for (x, y) in [(7, 3), (10, 2), (14, 2), (17, 3), (4, 12), (20, 12), (4, 19), (20, 19)]: g[y][x] = 'o'
    fc(g, 'flat', 4, 13)
sp('eclipsetotal', eclipsetotal)
def claroscuro(g):
    B(g, 'claroscuro', 9.4, 8, 2.5, 28)
    d = tone('eclipsetotal'); c = tone('claroscuro')
    inv = {c[k]: d[k] for k in 'EeHa'.replace('H', 'h')}
    for y in range(24):
        for x in range(12, 24):
            if g[y][x] in inv: g[y][x] = inv[g[y][x]]
    fc(g, 'smile', 5, 13); put(g, 9, 3, CRES)
sp('claroscuro', claroscuro)
def lunario(g): B(g, 'lunario', 9.4, 8, 2.5, 29); put(g, 9, 2, CRES); put(g, 7, 18, ["kkkkkkkkkk", "kwwkwwkwwk", "kkkkkkkkkk"]); fc(g, 'smile', 5, 12); stars(g, [(4, 7), (19, 6)], 'y')
sp('lunario', lunario)
def nocturno(g): B(g, 'nocturno', 9.4, 8, 2.6, 30); put(g, 4, 3, ["..ww", "..w.", "ww.w"][:3]); put(g, 17, 4, ["..yy", "..y.", "yy.y"][:3]); fc(g, 'open', 5, 13); put(g, 10, 18, ["kyyk", "kyyk"][:0] or ["ww", "ww"]); stars(g, [(3, 14), (20, 15)], 'w')
sp('nocturno', nocturno)
def mochi(g): B(g, 'mochi', 10, 7.4, 2.9, 31, cy=16.2); put(g, 10, 2, [".uu.", "uUUu", ".uu."]); fc(g, 'smile', 5, 13); put(g, 9, 21, ["kkkkkk"][:0] or [])
sp('mochi', mochi)
def cometa(g): B(g, 'cometa', 8.6, 7.4, 2.5, 32, cy=16); put(g, 0, 2, ["....cw", "...cw.", "..cw..", ".cw...", "cw...."][:5]); put(g, 8, 1, STAR2); fc(g, 'open', 4, 13); stars(g, [(18, 5), (3, 12)], 'w')
sp('cometa', cometa)
def dondiego(g): B(g, 'dondiego', 9.4, 8, 2.5, 33); put(g, 8, 1, [".kkkk.", "kMMMMk", "kMyyMk", ".kMMk."]); fc(g, 'smile', 5, 13); put(g, 18, 18, ["Uu", "uU"]); stars(g, [(4, 7)], 'w')
sp('dondiego', dondiego)
def reflejo(g): B(g, 'reflejo', 9.4, 8, 2.5, 34); put(g, 4, 20, ["zdzdzdzdzdzdzdzdzd"]); put(g, 9, 3, CRES); fc(g, 'smile', 5, 12); put(g, 6, 22, ["dzdzdzdzdzdz"][:1]); stars(g, [(18, 5)], 'w')
sp('reflejo', reflejo)
