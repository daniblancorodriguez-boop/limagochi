#!/usr/bin/env python3
"""Genera docs/hd/limita.png (hoja de sprites HD) y docs/hd.js (tabla de caras) para la forma 'child_good'.
Uso: python3 tools/build_hd.py   (necesita numpy y pillow)"""
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'hd'))
from PIL import Image
import poses as P
from poses import pose, tear, vein, bang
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
names = list(FACES)
sheet = Image.new('RGBA', (64 * N, 64 * len(names)), (0, 0, 0, 0))
meta = {}
for r, n in enumerate(names):
    for i, f in enumerate(FACES[n]):
        sheet.alpha_composite(pose(f), (i * 64, r * 64))
    meta[n] = [r, len(FACES[n])]
out = os.path.join(os.path.dirname(__file__), '..', 'docs')
os.makedirs(os.path.join(out, 'hd'), exist_ok=True)
sheet.save(os.path.join(out, 'hd', 'limita.png'), optimize=True)
open(os.path.join(out, 'hd.js'), 'w').write(
 "/* LIMAGOCHI · sprites HD (generado con tools/build_hd.py). Hoja de 64×64 px por fotograma; una fila por expresión: [fila, nº de fotogramas]. */\n"
 "window.LIMA = window.LIMA || {};\nLIMA.HD = " + json.dumps({'child_good': {'sheet': 'hd/limita.png', 'cell': 64, 'anchor': [32, 58], 'at': [12, 22], 'faces': meta}}, ensure_ascii=False) + ";\n")
print('ok', sheet.size, meta)

import subprocess; subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'build_hd_items.py')], check=True)   # añade LIMA.HDI (objetos) a hd.js
