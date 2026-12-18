"""HD de la clase Cosmos: hojas docs/hd/cosmos_<forma>.png (8 fotogramas × 20 expresiones de 64 px) y docs/hd_cosmos.js.
Cada cuerpo se construye a partir del sprite clásico (sin cara) reescalado ×2,5 con volumen y tramado, y reutiliza
las mismas 20 expresiones animadas de las formas HD originales.
Uso: python3 tools/cosmos/cosmos_hd.py   (necesita numpy, pillow y scipy)"""
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
sys.path.insert(0, HERE)
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
import build as RB                       # sprites de la Cosmos (regenera cosmos_art.js, es idempotente)
for m in ('lib', 'gen', 'build'): sys.modules.pop(m, None)       # el «lib» de Cosmos se aparta: poses usa el de tools/hd
sys.path.remove(HERE); sys.path[:0] = [os.path.join(ROOT, 'tools'), os.path.join(ROOT, 'tools', 'hd')]
import poses, lib
import build_hd as BH

K = 2.5                                   # píxeles HD por píxel del sprite clásico
PALX = dict(RB.GAME); PALX.update(RB.newpal)
def rgb(ch): h = PALX[ch].lstrip('#'); return [int(h[i:i+2], 16) for i in (0, 2, 4)]
BAYER = lib.B

def faceless(g):
    """Quita ojos, mejillas, boca y cejas del idle. Devuelve (rejilla, anclas)."""
    l, r, ey, mx, my = RB.anchors(g)
    body = g[ey][l + 2]
    h = [row[:] for row in g]
    for x0 in (l, r):
        for y in (ey, ey + 1):
            for x in (x0, x0 + 1): h[y][x] = body
    for x in range(l - 3, r + 5):
        if h[ey + 2][x] == 'p': h[ey + 2][x] = body
    for y in (my, my + 1, my + 2):
        for x in range(mx - 4, mx + 5):
            if h[y][x] in 'Kwr': h[y][x] = body
    for x in list(range(l - 1, l + 3)) + list(range(r - 1, r + 3)):
        if h[ey - 1][x] == 'K': h[ey - 1][x] = body
    return h, (l, r, ey, mx, my)

def render(g, face_clear=True):
    """Rejilla 24×24 de caracteres -> canvas HD 64×64 (RGBA uint8) + caja del cuerpo."""
    n = 24
    A = np.array([[c != '.' for c in row] for row in g], float)
    OUT = np.array([[c in 'kK' for c in row] for row in g])
    col = np.zeros((n, n, 3))
    for y in range(n):
        for x in range(n):
            if g[y][x] != '.': col[y, x] = rgb(g[y][x])
    # quita el contorno antes de interpolar: se rellena con el color del vecino de cuerpo más cercano
    body = A.astype(bool) & ~OUT
    idx = ndi.distance_transform_edt(~body, return_distances=False, return_indices=True)
    fill = col[idx[0], idx[1]]
    col2 = np.where(body[..., None], col, fill)
    rows = np.nonzero(A.any(1))[0]; b = rows.max()
    S = 64
    oy = 58 - (b + 1) * K; ox = 32 - 12 * K
    # coordenadas HD -> coordenadas de rejilla (centros de píxel)
    Y, X = np.mgrid[0:S, 0:S]
    gy = (Y + .5 - oy) / K - .5; gx = (X + .5 - ox) / K - .5
    def samp(arr, order=1):
        return ndi.map_coordinates(arr, [gy, gx], order=order, mode='constant', cval=0)
    # silueta suave: se interpola la máscara con un suavizado ligero
    mask = ndi.gaussian_filter(samp(A, 0), 1.0) > .5                       # silueta redondeada sin perder los rasgos finos
    mask = ndi.binary_closing(mask, iterations=1) | (samp(A, 0) > .5) & ndi.binary_dilation(mask, iterations=1)
    colh = np.stack([samp(ndi.gaussian_filter(col2[..., i], .85), 1) for i in range(3)], -1)
    # contorno HD: anillo de 1 píxel; su color es el del contorno del sprite en ese punto (más oscuro)
    er = ndi.binary_erosion(mask, iterations=1)
    ring = mask & ~er
    nn = np.stack([samp(col[..., i], 0) for i in range(3)], -1)
    oc = samp(OUT.astype(float), 0) > .5
    dark = np.stack([samp(ndi.gaussian_filter(col2[..., i], .8), 1) for i in range(3)], -1) * .32 + np.array([10, 8, 6])
    ringc = np.where(oc[..., None], nn, dark)
    # volumen: luz desde arriba-izquierda sobre la altura suavizada de la silueta
    hgt = ndi.gaussian_filter(mask.astype(float), 3.2)
    gyy, gxx = np.gradient(hgt)
    shade = 1 + (-(gxx * .6 + gyy * .8)) * 5.5
    shade = np.clip(shade, .78, 1.2)
    img = np.clip(colh * shade[..., None], 0, 255)
    # tramado ordenado (estilo pixel-art): 9 niveles por canal
    L = 13; v = img / 255 * (L - 1); lo = np.floor(v); f = v - lo
    th = BAYER[Y % 4, X % 4][..., None]
    img = np.clip((lo + (f > th)) / (L - 1) * 255, 0, 255)
    out = np.zeros((S, S, 4), np.uint8)
    out[mask, :3] = img[mask].astype(np.uint8); out[mask, 3] = 255
    out[ring, :3] = np.clip(ringc[ring], 0, 255).astype(np.uint8)
    # sombra en el suelo
    ys, xs = np.nonzero(mask); bot = ys.max()
    wrow = np.nonzero(mask[max(0, bot - 4)])[0]
    rx = max(8, (wrow.max() - wrow.min()) / 2 * .95) if len(wrow) else 14
    sh = ((X - 32) / rx) ** 2 + ((Y - 57.5) / 3) ** 2 <= 1
    sh &= ~mask
    out[sh] = [0xc9, 0xc3, 0xa6, 255]
    return out, (ox, oy)

BODY = {}; LAYS = {}
def make(id_, face=False):
    g = [list(r) for r in RB.res[id_]['idle']] if id_ != 'c_egg' else [list(r) for r in RB.res[id_]['idle']]
    if id_ == 'c_egg':
        return render(g)[0], None
    h, anc = faceless(g)
    arr, (ox, oy) = render(h)
    l, r, ey, mx, my = anc
    ec = oy + (ey + 1) * K
    LAYS[id_] = (int(round(ec)), int(round((r - l) * K / 2)), 'oval', int(round(ec + 6)), int(round((r - l) * K / 2 + 4)), '#ffa0c0', int(round(ec + 9)), 'smile')
    return arr, anc

def cosmos_form(k, face=True):
    c = lib.C(); c.a = BODY[k].copy(); return c
orig_form = poses.form
poses.form = lambda k, face=True: cosmos_form(k, face) if k in BODY else orig_form(k, face)

def crack_egg(c):
    c.pts([(31, 32), (32, 34), (31, 36), (33, 38), (32, 40), (34, 42), (33, 44)], '#2e2118'); c.pts([(34, 42), (37, 43), (38, 45)], '#2e2118'); c.pts([(32, 38), (29, 39)], '#2e2118')
EGG = {'idle': [dict() for _ in range(2)], 'crack': [dict(x=[crack_egg]) for _ in range(2)]}

if __name__ == '__main__':
    only = sys.argv[1:]
    ids = [i for i in RB.res if not only or i in only]
    for i in ids: BODY[i] = make(i)[0]
    for i in ids: poses.LAY[i] = LAYS[i] if i in LAYS else None
    for i in [x for x in ids if poses.LAY.get(x) is None]: poses.LAY.pop(i, None)
    BH.out = os.path.join(ROOT, 'docs')
    for i in ids:
        sz = BH.build(i, EGG if i == 'c_egg' else BH.FACES, 'cosmos_' + i[2:] + '.png')
        fp = os.path.join(BH.out, 'hd', 'cosmos_' + i[2:] + '.png')       # paleta de 128 colores: mismo aspecto, la mitad de peso
        Image.open(fp).convert('RGBA').quantize(colors=128, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(fp, optimize=True)
        print(i, sz, os.path.getsize(os.path.join(BH.out, 'hd', 'cosmos_' + i[2:] + '.png')) // 1024, 'KB')
    HD = {k: v for k, v in BH.HD.items() if k.startswith('c_')}
    js = "/* GENERADO por tools/cosmos/cosmos_hd.py: sprites HD de la clase Cosmos (se añaden a LIMA.HD). */\nwindow.LIMA = window.LIMA || {};\nLIMA.HD = LIMA.HD || {};\nObject.assign(LIMA.HD, " + json.dumps(HD, ensure_ascii=False) + ");\n"
    open(os.path.join(ROOT, 'docs', 'hd_cosmos.js'), 'w').write(js)
