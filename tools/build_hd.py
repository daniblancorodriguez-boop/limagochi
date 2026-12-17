#!/usr/bin/env python3
"""Genera docs/hd/limita.png (hoja de sprites HD) y docs/hd.js (tabla de caras) para la forma 'child_good'.
Uso: python3 tools/build_hd.py   (necesita numpy y pillow)"""
import os, sys, json, math
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'hd'))
from PIL import Image
import poses as P
from poses import pose, tear, vein, bang, heart, note, spark
N = 8
RED = ((255, 70, 50), .14); GR = ((120, 200, 60), .35)
def hold(f): return [dict(f) for _ in range(N)]
FACES = {
 'idle':  [dict(sy=1.0), dict(sy=.985), dict(sy=.97), dict(sy=.985), dict(sy=1.0), dict(sy=1.0, el='closed'), dict(sy=1.0), dict(sy=.985)],
 'happy': [dict(el='happy', er='happy', m='grin', sy=1.0), dict(el='happy', er='happy', m='grin', sy=.98), dict(el='happy', er='happy', m='smile', sy=1.0), dict(el='happy', er='happy', m='grin', sy=1.02)] * 2,
 'sad':   [dict(el='sad', er='sad', m='frown', sy=.95, x=[lambda c, i=i: tear(c, 22, 38 + i * 2)]) for i in range(4)] + [dict(el='sad', er='sad', m='frown', sy=.95, x=[lambda c, i=i: tear(c, 42, 38 + i * 2)]) for i in range(3)] + [dict(el='closed', er='closed', m='frown', sy=.94)],
 'sleep': [dict(el='closed', er='closed', m='flat', sy=s) for s in (1, .985, .97, .96, .97, .985, 1, 1)],
 'eat':   [dict(el='open', m='o', sy=1.0), dict(el='open', m='chew', sy=1.03), dict(el='happy', er='happy', m='o', sy=1.0), dict(el='happy', er='happy', m='chew', sy=1.03)] * 2,
 'angry': [dict(el='angry', er='angry', m=('frown' if i % 2 == 0 else 'fangs'), dx=(-1 if i % 2 == 0 else 1), tint=RED, x=[(lambda c: vein(c, 46, 16)) if i % 2 == 0 else (lambda c: None)]) for i in range(N)],
 'shock': [dict(el='wide', er='wide', m='o', dy=(3 if i < 2 else 0), sy=(1.06 if i < 2 else 1.0), x=[lambda c: bang(c, 30, 4)]) for i in range(N)],
 'sick':  [dict(el=('swirl' if i < 4 else 'x'), er=('swirl' if i < 4 else 'x'), m='wavy', tint=GR, x=[lambda c: tear(c, 46, 22)]) for i in range(N)],
 'hungry':[dict(el=('sad' if i % 2 == 0 else 'wide'), er=('sad' if i % 2 == 0 else 'wide'), m='hungry', sy=(.97 if i % 2 == 0 else 1.0)) for i in range(N)],
 'bored': [dict(el='squint', m='flat', sy=.97, look=l) for l in (0, 1, 1, 0, -1, -1, 0, 0)],
 'yawn':  [dict(), dict(el='squint', m='flat'), dict(el='squint', m='o', sy=1.02), dict(el='closed', m='yawn', sy=1.04), dict(el='closed', m='yawn', sy=1.05, x=[lambda c: tear(c, 22, 38)]), dict(el='closed', m='yawn', sy=1.04, x=[lambda c: tear(c, 22, 40)]), dict(el='squint', m='o', sy=1.01), dict(el='squint', m='smile')],
 'kiss':  [dict(el='happy', er='happy', m='smile', cheek='#ff6f9a'), dict(el='closed', er='closed', m='kiss', cheek='#ff6f9a'), dict(el='closed', er='closed', m='kiss', cheek='#ff6f9a'), dict(el='happy', er='happy', m='kiss', cheek='#ff6f9a')] * 2,
}

PINK = '#ff6f9a'
def hearts(i):                         # corazones que suben (i = fotograma)
    def fn(c):
        for k in range(3):
            q = ((i + k * 2.7) % 8) / 8.0
            heart(c, 14 + k * 14 + (3 if k % 2 else -2), int(26 - q * 24), 0 if k == 1 else 1, '#ff4f87' if k != 1 else '#ff8fb1')
    return fn
def notes(i):
    def fn(c):
        for k in range(2):
            q = ((i + k * 4) % 8) / 8.0
            note(c, 6 + k * 46 + int(3 * math.sin(q * 6)), int(30 - q * 26), '#7a5cff' if k else '#ff6f9a')
    return fn
def sparks(i):
    def fn(c):
        for k, (x, y) in enumerate(((10, 24), (54, 20), (12, 40), (53, 38))):
            if (i + k) % 4 < 2: spark(c, x, y)
    return fn
def aura(i):
    def fn(c):
        for a in range(0, 360, 30):
            r = 25 + (i % 4) * .6
            x, y = 32 + r * math.cos(math.radians(a + i * 6)), 38 + r * .75 * math.sin(math.radians(a + i * 6))
            if (a // 30 + i) % 3 == 0: c.px(x, y, '#cfe0ff'); c.px(x + 1, y, '#9ec0ff')
    return fn
FACES.update({
 'back':  [dict(back=True, sy=s) for s in (1.0, .99, .98, .99, 1.0, 1.0, .99, 1.0)],
 'love':  [dict(el='heart', er='heart', m='smile', cheek='#ff6f9a', sy=(1.0 if i % 2 else 1.02), x=[hearts(i)]) for i in range(8)],
 'dance': [dict(el='happy', er='happy', m='grin', dx=(-2, 0, 2, 0)[i % 4], dy=(0, 3, 0, 3)[i % 4], sy=(1.0, 1.04, 1.0, 1.04)[i % 4], x=[notes(i)]) for i in range(8)],
 'sing':  [dict(el=('closed' if i % 4 < 2 else 'happy'), er=('closed' if i % 4 < 2 else 'happy'), m=('o' if i % 2 == 0 else 'smile'), sy=(1.0 if i % 2 else 1.03), x=[notes(i)]) for i in range(8)],
 'wave':  [dict(el='happy', er='happy', m='smile', dx=(0, 1, 0, -1)[i % 4], cheek='#ff6f9a', x=[sparks(i)]) for i in range(8)],
 'clap':  [dict(el='happy', er='happy', m='grin', dy=(0, 2, 0, 2)[i % 4], sy=(1.0, 1.03, 1.0, 1.03)[i % 4], x=[sparks(i)]) for i in range(8)],
 'zen':   [dict(el='closed', er='closed', m=('smile' if i % 8 > 3 else 'flat'), dy=2 + (1 if i % 8 > 3 else 0), sy=(1.0, .99)[i % 2], x=[aura(i)]) for i in range(8)],
 'laugh': [dict(el='happy', er='happy', m='grin', dy=(0, 2, 4, 2)[i % 4], sy=(1.0, 1.02, 1.04, 1.02)[i % 4], x=[(lambda c, i=i: tear(c, 18 + (i % 2) * 2, 38 + (i % 4))), (lambda c, i=i: tear(c, 46 - (i % 2) * 2, 38 + (i % 4)))]) for i in range(8)],
})
def crack(c):
    c.pts([(30,24),(31,26),(30,28),(32,30),(31,32),(33,34),(32,36)],'#1d2a12'); c.pts([(33,34),(36,35),(37,37)],'#1d2a12'); c.pts([(31,30),(28,31)],'#1d2a12')
EGG = {'idle': [dict() for _ in range(2)], 'crack': [dict(x=[crack]) for _ in range(2)]}
FORMS = ['child_good', 'child_naughty', 'teen_good', 'teen_naughty', 'flor', 'brote', 'marchita', 'guerrera', 'grunona', 'rebelde', 'piruleta', 'glotona', 'gominola', 'estrella', 'baby']
out = os.path.join(os.path.dirname(__file__), '..', 'docs'); os.makedirs(os.path.join(out, 'hd'), exist_ok=True)
HD = {}
def build(k, faces, fname):
    sheet = Image.new('RGBA', (64 * N, 64 * len(faces)), (0, 0, 0, 0)); meta = {}
    for r, n in enumerate(faces):
        for i, f in enumerate(faces[n]): sheet.alpha_composite(pose(f, k), (i * 64, r * 64))
        meta[n] = [r, len(faces[n])]
    sheet.save(os.path.join(out, 'hd', fname), optimize=True)
    top = int(np.where(np.array(sheet.crop((0, 0, 64, 64)))[..., 3].max(axis=1) > 0)[0].min())      # fila más alta del dibujo (para el gorro)
    HD[k] = {'sheet': 'hd/' + fname, 'cell': 64, 'anchor': [32, 58], 'at': [12, 22], 'top': top, 'faces': meta}
    return sheet.size
if __name__ == '__main__':
    for k in FORMS: print(k, build(k, FACES, 'limita.png' if k == 'child_good' else k + '.png'))
    print('egg', build('egg', EGG, 'egg.png'))
    open(os.path.join(out, 'hd.js'), 'w').write(
     "/* LIMAGOCHI · sprites HD (generado con tools/build_hd.py). Hoja de 64×64 px por fotograma; una fila por expresión: [fila, nº de fotogramas]. */\n"
     "window.LIMA = window.LIMA || {};\nLIMA.HD = " + json.dumps(HD, ensure_ascii=False) + ";\n")
    import subprocess; subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'build_hd_items.py')], check=True)   # añade LIMA.HDI (objetos) a hd.js
