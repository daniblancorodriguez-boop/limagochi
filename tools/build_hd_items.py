#!/usr/bin/env python3
"""Genera docs/hd/items.png (atlas de objetos HD) y añade LIMA.HDI a docs/hd.js.
Cada objeto se ajusta al MISMO hueco que el objeto clásico (w×h unidades lógicas, 3 px de dibujo por unidad → se pinta a 2 px del búfer),
así posiciones, solapes (sofá/cama tapan a la mascota) y colisiones no cambian. Uso: python3 tools/build_hd_items.py"""
import os, sys, re, json
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'hd'))
import numpy as np
from PIL import Image
import items as I
import props as PR
DOCS = os.path.join(os.path.dirname(__file__), '..', 'docs')
src = open(os.path.join(DOCS, 'items.js'), encoding='utf-8').read()
data = json.loads(src[src.index('LIMA.ITEMS = ') + 13: src.rindex('};')+1])
def foot(k):
    r = data[k]['hd']['rows'][0]; return (len(r[0]) + 1) // 2, (len(r) + 1) // 2
def fit(img, tw, th):
    bb = img.getbbox(); img = img.crop(bb); s = min(tw / img.width, th / img.height)
    w, h = max(1, round(img.width * s)), max(1, round(img.height * s))
    im = img.resize((w, h), Image.LANCZOS if s < 1 else Image.BICUBIC)
    a = np.array(im); a[..., 3] = np.where(a[..., 3] > 110, 255, 0); im = Image.fromarray(a, 'RGBA')
    out = Image.new('RGBA', (tw, th), (0, 0, 0, 0)); out.alpha_composite(im, ((tw - w) // 2, th - h)); return out
rows = []; meta = {}
for k, fns in I.ITEMS.items():
    w, h = foot(k); tw, th = w * 3, h * 3
    rows.append([fit(f().img(), tw, th) for f in fns]); meta[k] = {'w': tw, 'h': th, 'v': []}
PROPS = {                                   # objetos que se dibujan a su tamaño exacto (px de dibujo; 3 por unidad lógica)
    'k_counter': [PR.counter(105, 24)],
    'k_fridge1': [PR.fridge(30, 45, False, False), PR.fridge(30, 45, False, True)],
    'k_fridge2': [PR.fridge(36, 63, True, False), PR.fridge(36, 63, True, True)],
    'k_stove':   [PR.stove(39, 36, -1)] + [PR.stove(39, 36, f) for f in range(4)],
    'k_coffee':  [PR.coffee(21, 27, st) for st in range(5)],
    'poop':      [PR.poop(0), PR.poop(1)],
}
for k, fr in PROPS.items():
    rows.append([c.img() for c in fr]); meta[k] = {'w': fr[0].w, 'h': fr[0].h, 'v': []}
names = list(I.ITEMS.keys()) + list(PROPS.keys())
W = max(sum(i.width for i in r) for r in rows); H = sum(r[0].height for r in rows)
atlas = Image.new('RGBA', (W, H), (0, 0, 0, 0)); y = 0
for k, r in zip(names, rows):
    x = 0
    for im in r: atlas.alpha_composite(im, (x, y)); meta[k]['v'].append([x, y]); x += im.width
    y += r[0].height
atlas.save(os.path.join(DOCS, 'hd', 'items.png'), optimize=True)
p = os.path.join(DOCS, 'hd.js'); t = open(p, encoding='utf-8').read(); t = re.sub(r'\nLIMA\.HDI = .*\n', '\n', t)
open(p, 'w', encoding='utf-8').write(t.rstrip('\n') + '\nLIMA.HDI = ' + json.dumps({'sheet': 'hd/items.png', 'items': meta}) + ';\n')
print('ok', atlas.size, {k: (m['w'], m['h']) for k, m in meta.items()})
