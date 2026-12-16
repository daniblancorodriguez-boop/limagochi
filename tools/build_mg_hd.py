#!/usr/bin/env python3
"""Fondos HD de los minijuegos: docs/bg/hd/mg_{cielo,noche,campo,suave}.png (288×216, dibujados en una rejilla de 144×108)."""
from PIL import Image, ImageDraw
import random, math, os
W, H = 144, 108
OUT = os.path.join(os.path.dirname(__file__), '..', 'docs', 'bg', 'hd')
mix = lambda a, b, t: tuple(int(x + (y - x) * t) for x, y in zip(a, b))
def grad(d, y0, y1, c1, c2):
    for y in range(y0, y1): d.line([(0, y), (W, y)], fill=mix(c1, c2, (y - y0) / max(1, y1 - y0 - 1)))
def blob(d, cx, cy, r, col, sh=None):
    for y in range(-r, r + 1):
        for x in range(-r, r + 1):
            if x * x + y * y <= r * r: d.point((cx + x, cy + y), fill=col)
    if sh:
        for x in range(-r + 1, r): d.point((cx + x, cy + r - 1), fill=sh)
def cloud(d, x, y, s=1.0):
    for dx, dy, r in ((0, 0, 5), (6, -2, 6), (13, 0, 5), (6, 2, 5)): blob(d, x + int(dx * s), y + int(dy * s), max(2, int(r * s)), (255, 255, 255), (214, 232, 250))
def save(im, n): im.resize((W * 2, H * 2), Image.NEAREST).save(os.path.join(OUT, n))

def cielo():
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im); grad(d, 0, 99, (112, 192, 255), (220, 242, 255))
    for x, y, s in ((10, 16, 1), (70, 30, .8), (108, 12, .7), (40, 8, .6)): cloud(d, x, y, s)
    for x in range(W): d.line([(x, 99 - int(14 + 7 * math.sin(x / 17) + 3 * math.sin(x / 6))), (x, 99)], fill=(150, 205, 150))
    for x in range(W): d.line([(x, 99 - int(6 + 4 * math.sin(x / 11 + 2))), (x, 99)], fill=(112, 184, 112))
    d.rectangle([0, 99, W, H], fill=(96, 168, 76)); d.rectangle([0, 99, W, 100], fill=(160, 218, 104)); d.rectangle([0, 101, W, 101], fill=(70, 138, 60))
    r = random.Random(3)
    for x in range(1, W, 6): y = 103 + r.randint(0, 3); d.rectangle([x, y, x + 1, y], fill=(72, 140, 60)); d.point((x + 3, y + 1), fill=(150, 210, 100))
    save(im, 'mg_cielo.png')

def noche():
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im); grad(d, 0, H, (34, 44, 92), (92, 74, 128)); r = random.Random(2)
    for _ in range(40): d.point((r.randint(0, W - 1), r.randint(0, 70)), fill=(225, 232, 255))
    blob(d, 118, 18, 7, (250, 244, 214), (228, 220, 180)); blob(d, 121, 16, 6, (34, 44, 92))
    d.polygon([(0, 90), (26, 62), (48, 82), (78, 54), (108, 84), (144, 64), (144, H), (0, H)], fill=(54, 52, 96))
    d.polygon([(0, 99), (40, 78), (90, 92), (144, 76), (144, H), (0, H)], fill=(44, 44, 84))
    d.rectangle([0, 99, W, H], fill=(70, 66, 104)); d.rectangle([0, 99, W, 100], fill=(132, 124, 172)); d.rectangle([0, 101, W, 101], fill=(52, 48, 84))
    for x in range(24, W, 24): d.line([(x, 102), (x, H)], fill=(90, 84, 124))
    save(im, 'mg_noche.png')

def campo():
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im); grad(d, 0, 66, (130, 205, 255), (214, 240, 255))
    for x, y, s in ((100, 8, .7), (14, 12, .6)): cloud(d, x, y, s)
    for x in range(W): d.line([(x, 66 - int(5 + 3 * math.sin(x / 9))), (x, 66)], fill=(110, 178, 110))
    for i, y in enumerate(range(66, H, 6)): d.rectangle([0, y, W, y + 5], fill=(72, 160, 70) if i % 2 else (86, 176, 80))
    gx0, gx1, gy0, gy1 = 18, 126, 21, 63                              # portería (6..42 × 7..21 en unidades lógicas, ×3)
    d.rectangle([gx0, gy0, gx1, gy1], fill=(34, 42, 52))
    for x in range(gx0, gx1, 4): d.line([(x, gy0), (x, gy1)], fill=(100, 112, 124))
    for y in range(gy0, gy1, 4): d.line([(gx0, y), (gx1, y)], fill=(100, 112, 124))
    d.rectangle([gx0 - 2, gy0 - 3, gx1 + 2, gy0 - 1], fill=(250, 250, 250)); d.rectangle([gx0 - 3, gy0 - 3, gx0 - 1, gy1 + 1], fill=(250, 250, 250)); d.rectangle([gx1 + 1, gy0 - 3, gx1 + 3, gy1 + 1], fill=(250, 250, 250))
    d.rectangle([gx0 - 3, gy0 - 3, gx0 - 2, gy1 + 1], fill=(200, 208, 216)); d.rectangle([gx1 + 3, gy0 - 3, gx1 + 3, gy1 + 1], fill=(200, 208, 216))
    d.rectangle([gx0 - 3, gy1 + 1, gx1 + 3, gy1 + 2], fill=(60, 120, 60))
    d.ellipse([66, 85, 78, 93], fill=(244, 248, 240))                  # punto de penalti
    save(im, 'mg_campo.png')

def suave():
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im); grad(d, 0, H, (226, 240, 196), (200, 224, 160)); r = random.Random(7)
    for _ in range(26): x, y = r.randint(0, W - 3), r.randint(0, H - 12); d.point((x, y), fill=(242, 250, 222)); d.point((x + 1, y), fill=(242, 250, 222))
    d.rectangle([0, 99, W, H], fill=(176, 204, 130)); d.rectangle([0, 99, W, 99], fill=(236, 248, 208)); d.rectangle([0, 100, W, 100], fill=(140, 172, 100))
    save(im, 'mg_suave.png')

for f in (cielo, noche, campo, suave): f()
print('fondos de minijuegos listos')
