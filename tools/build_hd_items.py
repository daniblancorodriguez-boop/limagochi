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
import garden as GD
import studio as ST
import bugs as BG
import fx as FX
import radio as RD
import navidad as NV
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
    'k_counter2': [PR.counter(66, 24, 2)],
    'k_fridge1': [PR.fridge(30, 45, False, False), PR.fridge(30, 45, False, True)],
    'k_fridge2': [PR.fridge(36, 63, True, False), PR.fridge(36, 63, True, True)],
    'k_stove':   [PR.stove(39, 41, -1, False, 5)] + [PR.stove(39, 41, f, False, 5) for f in range(4)],
    'k_range':   [PR.stove(39, 41, -1, True, 5)] + [PR.stove(39, 41, f, True, 5) for f in range(4)] + [PR.oven_glow(39, 41, f, 5) for f in range(2)],
    'k_oven':    [PR.oven(39, 41, -1, 5), PR.oven(39, 41, 0, 5), PR.oven(39, 41, 1, 5)],
    'k_hood':    [PR.hood(39, 15)],
    'k_coffee':  [PR.coffee(21, 27, st) for st in range(5)],
    'poop':      [PR.poop(0), PR.poop(1)],
    'g_seed':    [GD.plant('zanahoria', 0)],
    'g_sprout':  [GD.plant('zanahoria', 1)],
    'g_soil':    [GD.soil()],
    'g_tree':    [GD.tree(1, 0), GD.tree(2, 0)] + [GD.tree(3, n) for n in range(4)],
    'g_flowers3': [GD.flowers(3, f) for f in range(2)],
    'g_flowers2': [GD.flowers(2, f) for f in range(2)],
    'st_easel': [ST.easel()], 'st_desk': [ST.desk()], 'st_monitor': [ST.monitor(False), ST.monitor(True)], 'st_paper': [ST.paper()],
    'g_umbrella': [GD.umbrella()],
    'g_can':     [GD.can()],
    'g_lounger': [GD.lounger()],
    'g_pool':    [GD.pool(f, r) for r in (False, True) for f in range(2)],
    'g_poolfront': [GD.poolfront(f) for f in range(2)],
    'g_pet_sun': [GD.pet_sun(f, v) for v in range(3) for f in range(2)],
    'g_pet_pool': [GD.pet_pool(f, v) for v in range(3) for f in range(2)],
    'g_zanahoria': [GD.plant('zanahoria', 2), GD.plant('zanahoria', 3)],
    'g_tomate': [GD.plant('tomate', 2), GD.plant('tomate', 3)],
    'g_lechuga': [GD.plant('lechuga', 2), GD.plant('lechuga', 3)],
    'g_fresa': [GD.plant('fresa', 2), GD.plant('fresa', 3)],
    'g_seta': [GD.plant('seta', 2), GD.plant('seta', 3)],
    'g_pimiento': [GD.plant('pimiento', 2), GD.plant('pimiento', 3)],
    'g_uva': [GD.plant('uva', 2), GD.plant('uva', 3)],
    'g_calabaza': [GD.plant('calabaza', 2), GD.plant('calabaza', 3)],
    'g_girasol': [GD.plant('girasol', 2), GD.plant('girasol', 3)],
    'g_florlunar': [GD.plant('florlunar', 2), GD.plant('florlunar', 3)],
}
PROPS.update({'fx_heart': [FX.heart()], 'fx_z': [FX.z(3), FX.z(5)], 'fx_note': [FX.note()], 'fx_tomb': [FX.tomb()], 'fx_food': [FX.food(k) for k in ('veg', 'meat', 'candy', 'gourmet')]})
PROPS['radio'] = [RD.radio(False), RD.radio(True)]
PROPS['xm_tree'] = [NV.tree(0), NV.tree(1)]; PROPS['xm_gifts'] = [NV.gifts()]; PROPS['xm_wreath'] = [NV.wreath()]; PROPS['xm_lights'] = [NV.garland(0), NV.garland(1)]
for _k, _fr in BG.all_bugs().items(): PROPS['b_' + _k] = _fr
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
