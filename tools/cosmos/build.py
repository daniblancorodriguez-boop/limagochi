"""Genera docs/cosmos_art.js: paleta + 32 formas de la clase Cosmos con las 5 expresiones (idle happy sad sleep eat; el huevo: idle crack).
Uso: python3 tools/cosmos/build.py   (las caras extra enfadado/enfermo/etc. las crea docs/faces.js al cargar)"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import io, contextlib
with contextlib.redirect_stdout(io.StringIO()):
    import gen
from lib import PAL
PAL.update(gen.EXTRA); SPR = gen.SPR
NAMES = {
 'egg': 'Huevo cósmico', 'baby': 'Polvito', 'nebulosa': 'Nebulosa', 'asteroide': 'Asteroide', 'astronauta': 'Astronauta', 'satelite': 'Satélite', 'cometin': 'Cometín', 'polvareda': 'Polvareda',
 'terra': 'Lima Terra', 'orbita': 'Lima Órbita', 'vacio': 'Lima Vacío', 'eden': 'Lima Edén', 'oasis': 'Lima Oasis', 'liquen': 'Lima Líquen', 'marte': 'Lima Marte', 'crater': 'Lima Cráter', 'bolido': 'Lima Bólido',
 'saturno': 'Lima Saturno', 'rosada': 'Lima Rosada', 'confeti': 'Lima Confeti', 'agujero': 'Lima Agujero Negro', 'gigante': 'Lima Gigante Roja', 'alienigena': 'Lima Alienígena', 'galaxia': 'Lima Galaxia',
 'aurora': 'Lima Aurora', 'constelacion': 'Lima Constelación', 'pulsar': 'Lima Púlsar', 'banquete': 'Lima Banquete', 'meteoro': 'Lima Meteoro', 'vergel': 'Lima Vergel', 'mareas': 'Lima Mareas', 'universo': 'Lima Universo'}
assert set(NAMES) == set(SPR), set(NAMES) ^ set(SPR)
GAME = {'K': '#1d2a12', 'G': '#3f5a28', 'g': '#7d9f45', 'l': '#b8d474', 'w': '#f7fbe6', 'p': '#ff8fb1', 'P': '#d95f86', 'r': '#e0523f', 'R': '#a8362b',
        'y': '#ffd84d', 'o': '#f29a3c', 'n': '#6b4a1f', 'c': '#6ec6ff', 'f': '#ffb3d1'}
# colores propios -> un carácter único (no choca con la paleta del juego)
chmap, newpal, nxt = {}, {}, 0xA00
def ch(tok):
    global nxt
    if tok in GAME and PAL.get(tok, GAME[tok]).lower() == GAME[tok]: return tok
    if tok not in PAL: raise KeyError(tok)
    col = PAL[tok].lower()
    if col in newpal.values() and False: pass
    if tok not in chmap:
        chmap[tok] = chr(nxt); nxt += 1; newpal[chmap[tok]] = col
    return chmap[tok]
def conv(g): return [[ '.' if c == '.' else ch(c) for c in r] for r in g]
K, Wh = 'K', 'w'
def anchors(g):
    eyes = []
    for y in range(8, 22):
        for x in range(2, 22):
            if g[y][x] == Wh and g[y][x-1] == K and g[y+1][x-1] == K and g[y+1][x] == K: eyes.append((x-1, y))
    eyes.sort()
    row = [e for e in eyes if e[1] == eyes[0][1]]
    assert len(row) >= 2, 'sin ojos'
    l, r, ey = row[0][0], row[-1][0], row[0][1]
    return l, r, ey, (l + r + 1) // 2, ey + 3
def frames(g):
    l, r, ey, mx, my = anchors(g)
    body = g[ey][l+2]; assert body not in 'K.', body
    def mk():
        h = [row[:] for row in g]
        for (x0, y0, x1, y1) in [(l-1, ey-1, l+2, ey+2), (r-1, ey-1, r+2, ey+2), (mx-3, my-1, mx+4, my+1)]:
            for y in range(y0, y1+1):
                for x in range(x0, x1+1):
                    if h[y][x] in 'Kwc' and 4 < x < 20: h[y][x] = body
        return h
    def put(h, pts, c='K'):
        for x, y in pts:
            if h[y][x] != '.': h[y][x] = c
    out = {'idle': [row[:] for row in g]}
    h = mk(); put(h, [(x, ey) for x in (l+1, r+1)] + [(x, ey+1) for x in (l, l+2, r, r+2)] + [(mx-2, my), (mx+1, my), (mx-1, my+1), (mx, my+1)])
    put(h, [(mx-2, my), (mx-1, my), (mx, my), (mx+1, my), (mx-1, my+1), (mx, my+1)]); out['happy'] = h
    h = mk(); put(h, [(l, ey), (l, ey+1), (l+1, ey+1), (r, ey), (r, ey+1), (r+1, ey+1)]); put(h, [(l+1, ey), (r+1, ey)], 'w')
    put(h, [(mx-1, my), (mx, my), (mx-2, my+1), (mx+1, my+1)]); put(h, [(l, ey+2), (r+1, ey+2)], 'c'); out['sad'] = h
    h = mk(); put(h, [(x, ey+1) for x in (l, l+1, l+2, r, r+1, r+2)]); put(h, [(mx-1, my+1), (mx, my+1)]); out['sleep'] = h
    h = mk(); put(h, [(l, ey), (l, ey+1), (l+1, ey+1), (r, ey), (r, ey+1), (r+1, ey+1)]); put(h, [(l+1, ey), (r+1, ey)], 'w')
    put(h, [(mx-1, my), (mx, my), (mx-2, my+1), (mx+1, my+1), (mx-1, my+2), (mx, my+2)]); put(h, [(mx-1, my+1), (mx, my+1)], 'r'); out['eat'] = h
    return out
def egg_frames(g):
    h = [row[:] for row in g]
    for (x, y) in [(11, 13), (12, 14), (11, 15), (12, 16), (13, 17), (10, 16)]: 
        if h[y][x] != '.': h[y][x] = 'K'
    return {'idle': g, 'crack': h}
res = {}
for id_, g in SPR.items():
    g = conv(g)
    assert all(len(r) == 24 for r in g) and len(g) == 24, id_
    fr = egg_frames(g) if id_ == 'egg' else frames(g)
    res['c_' + id_] = {k: [''.join(r) for r in v] for k, v in fr.items()}
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
js = ["/* GENERADO por tools/cosmos/build.py: dibujos de la clase Cosmos (32 formas × 5 expresiones). No editar a mano. */",
      "(() => { const L = window.LIMA;", "Object.assign(L.PAL, " + json.dumps(newpal, ensure_ascii=False, separators=(',', ':')) + ");",
      "const S = " + json.dumps(res, ensure_ascii=False, separators=(',', ':')) + ";", "Object.keys(S).forEach(k => { L.SPR[k] = S[k]; });",
      "L.COSMOS_NAMES = " + json.dumps({'c_' + k: v for k, v in NAMES.items()}, ensure_ascii=False, separators=(',', ':')) + ";", "})();"]
open(os.path.join(root, 'docs', 'cosmos_art.js'), 'w').write('\n'.join(js) + '\n')
print(len(res), 'formas;', len(newpal), 'colores propios')
