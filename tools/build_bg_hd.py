#!/usr/bin/env python3
"""Fondos de las salas en alta definición: docs/bg/hd/<sala>.png (288×216; se dibujan a 144×108 y se amplían ×2 sin suavizar).
Mismos horizontes que los fondos clásicos (docs/bg/*.png, 96×72), así los muebles y la mascota siguen en su sitio.
Los exteriores (jardín, playa) se guardan además sin cielo (_k) para el atardecer y la noche. Uso: python3 tools/build_bg_hd.py"""
import os, random
import numpy as np
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '..', 'docs', 'bg', 'hd')
os.makedirs(OUT, exist_ok=True)
W, H = 144, 108
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0

def rgb(c):
    if not isinstance(c, str): return np.array(c, dtype=float)
    return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], dtype=float)
def mix(a, b, t): return rgb(a) * (1 - t) + rgb(b) * t
def hexs(v): return '#%02x%02x%02x' % tuple(int(max(0, min(255, round(x)))) for x in v)

class Cv:
    def __init__(self): self.a = np.zeros((H, W, 4), np.uint8)
    def px(self, x, y, c, al=255):
        if 0 <= x < W and 0 <= y < H: self.a[int(y), int(x)] = list(rgb(c).astype(np.uint8)) + [al]
    def rect(self, x, y, w, h, c):
        x0, y0, x1, y1 = max(0, int(x)), max(0, int(y)), min(W, int(x + w)), min(H, int(y + h))
        if x1 > x0 and y1 > y0: self.a[y0:y1, x0:x1] = list(rgb(c).astype(np.uint8)) + [255]
    def dgrad(self, y0, y1, c1, c2, x0=0, x1=W):        # degradado vertical con tramado ordenado (dos colores, sin tonos intermedios)
        for y in range(y0, y1):
            t = (y - y0) / max(1, y1 - y0 - 1)
            for x in range(x0, x1): self.px(x, y, c2 if t > BAY[y % 4, x % 4] else c1)
    def shade(self, y0, y1, c, t0, t1, x0=0, x1=W):     # oscurece/aclara con un color encima, con tramado (para sombras suaves)
        for y in range(y0, y1):
            t = t0 + (t1 - t0) * (y - y0) / max(1, y1 - y0 - 1)
            for x in range(x0, x1):
                if t > BAY[y % 4, x % 4] and self.a[y, x, 3]: self.px(x, y, c)
    def save(self, name, sky_cut=None):
        im = Image.fromarray(self.a, 'RGBA')
        im = im.resize((W * 2, H * 2), Image.NEAREST); im.save(os.path.join(OUT, name + '.png'), optimize=True)

def planks(cv, y0, y1, base, var, rng, ph=7, plen=40, grain=None):
    for k, y in enumerate(range(y0, y1, ph)):
        off = (k * 17) % plen
        for x0 in range(-off, W, plen):
            c = hexs(mix(base, var, rng.random() * .6))
            cv.rect(x0, y, plen, ph, c)
            cv.rect(x0, y, plen, 1, hexs(mix(c, '#ffffff', .18))); cv.rect(x0, y + ph - 1, plen, 1, hexs(mix(c, '#000000', .28)))
            cv.rect(x0 + plen - 1, y, 1, ph, hexs(mix(c, '#000000', .35)))
            for _ in range(rng.randint(3, 6)):                       # vetas
                gx = x0 + rng.randint(1, plen - 8); gy = y + rng.randint(2, ph - 3)
                for i in range(rng.randint(4, 12)): cv.px(gx + i, gy, hexs(mix(c, '#000000', .16)))
            if rng.random() < .25:                                    # nudo
                nx, ny = x0 + rng.randint(4, plen - 5), y + 3; cv.px(nx, ny, hexs(mix(c, '#000000', .45))); cv.px(nx + 1, ny, hexs(mix(c, '#000000', .3)))

def baseboard(cv, y, h, c, hi, lo):
    cv.rect(0, y, W, h, c); cv.rect(0, y, W, 1, hi); cv.rect(0, y + 1, W, 1, hexs(mix(c, hi, .4))); cv.rect(0, y + h - 1, W, 1, lo)

def salon():
    rng = random.Random(11); cv = Cv()
    cv.rect(0, 0, W, 74, '#fcecc9')
    for ty in range(0, 54, 12):                                      # papel pintado: rombos de damasco
        for tx in range(0, W, 12):
            ox = 6 if (ty // 12) % 2 else 0; cx, cy = tx + ox, ty + 6
            for d in range(-3, 4):
                cv.px(cx + d, cy + 3 - abs(d), '#f3dcab'); cv.px(cx + d, cy - 3 + abs(d), '#f3dcab')
            cv.px(cx, cy, '#e8c98a'); cv.px(cx - 1, cy, '#f1d9a4'); cv.px(cx + 1, cy, '#f1d9a4'); cv.px(cx, cy - 1, '#f1d9a4'); cv.px(cx, cy + 1, '#f1d9a4')
    cv.shade(6, 16, '#e6c98f', .35, 0, 0, W)                           # luz: más sombra arriba
    cv.rect(0, 0, W, 4, '#c98f4a'); cv.rect(0, 0, W, 1, '#e6b878'); cv.rect(0, 4, W, 1, '#8a5a2c'); cv.rect(0, 5, W, 1, '#d9b684')   # moldura del techo
    cv.rect(0, 52, W, 3, '#a8713a'); cv.rect(0, 52, W, 1, '#e0b078'); cv.rect(0, 54, W, 1, '#6b4a1f')                                   # barra de la boiserie
    cv.rect(0, 55, W, 19, '#e8cd98')
    for x0 in range(0, W, 24):                                          # paneles
        cv.rect(x0 + 2, 57, 20, 14, '#d9b982'); cv.rect(x0 + 3, 58, 18, 12, '#efd7a6')
        cv.rect(x0 + 2, 57, 20, 1, '#b98f58'); cv.rect(x0 + 2, 57, 1, 14, '#b98f58'); cv.rect(x0 + 21, 58, 1, 13, '#fff1cc'); cv.rect(x0 + 3, 70, 19, 1, '#fff1cc')
    baseboard(cv, 74, 6, '#7a4a22', '#c8935a', '#3a2008')
    cv.rect(0, 80, W, 28, '#d9a15a'); planks(cv, 80, 108, '#e8b46c', '#c98f4a', rng, 7, 44)
    cv.shade(80, 82, '#3a2008', .55, .55)
    cv.save('salon')

def cuarto():
    rng = random.Random(23); cv = Cv()
    cv.rect(0, 0, W, 76, '#a9b4dc')
    for x in range(0, W, 8): cv.rect(x, 0, 4, 62, '#b6c0e4'); cv.rect(x + 4, 0, 1, 62, '#98a4d0')
    for ty in range(5, 56, 14):                                         # estrellitas y lunas
        for tx in range(4, W, 16):
            ox = 8 if (ty // 14) % 2 else 0; x = tx + ox
            for d in (-1, 0, 1): cv.px(x + d, ty, '#fff6c8'); cv.px(x, ty + d, '#fff6c8')
            cv.px(x, ty, '#ffffff')
    cv.shade(4, 16, '#6e7ab8', .3, 0)
    cv.rect(0, 0, W, 3, '#ffffff'); cv.rect(0, 3, W, 1, '#8f9ccc')
    cv.rect(0, 62, W, 3, '#ffffff'); cv.rect(0, 62, W, 1, '#ffffff'); cv.rect(0, 64, W, 1, '#aab4dc')   # barra
    cv.rect(0, 65, W, 10, '#e4eaff')
    for x in range(0, W, 4): cv.rect(x, 65, 1, 10, '#c4cdf0'); cv.rect(x + 1, 65, 1, 10, '#f6f8ff')   # friso acanalado
    baseboard(cv, 75, 7, '#ffffff', '#ffffff', '#9aa6d6')
    cv.rect(0, 82, W, 26, '#f6d7b2'); planks(cv, 82, 108, '#f8dcb8', '#e8c496', rng, 8, 48)
    cv.shade(82, 84, '#7a5a8a', .5, .5)
    cv.save('cuarto')

def cocina():
    rng = random.Random(37); cv = Cv()
    cv.rect(0, 0, W, 66, '#f1e9ce')
    for x in range(0, W, 6): cv.rect(x, 0, 1, 20, '#e8dcb4')
    cv.rect(0, 0, W, 3, '#d6c394'); cv.rect(0, 3, W, 1, '#a8955c')
    cv.rect(0, 20, W, 5, '#fff8e6')                                     # cenefa decorativa
    for x in range(0, W, 6):
        cv.rect(x, 21, 4, 3, '#3b82d6'); cv.rect(x + 1, 22, 2, 1, '#cfe6ff'); cv.px(x + 4, 22, '#fff8e6')
    cv.rect(0, 20, W, 1, '#8fb4e0'); cv.rect(0, 25, W, 1, '#c9bb90')
    for k, y in enumerate(range(26, 66, 6)):                            # azulejos de metro
        off = 0 if k % 2 == 0 else 6
        for x in range(-off, W, 12):
            cv.rect(x, y, 12, 6, '#d8d0b8'); cv.rect(x, y, 11, 5, '#fffaf0'); cv.rect(x, y, 11, 1, '#ffffff'); cv.rect(x + 10, y + 1, 1, 4, '#eee6d0'); cv.rect(x, y + 4, 11, 1, '#efe8d4')
            if rng.random() < .12: cv.px(x + rng.randint(2, 8), y + 2, '#e8e0c8')
    baseboard(cv, 66, 4, '#7a4a3a', '#c07a5a', '#3a1a10')
    for y in range(70, 108, 6):                                         # suelo de damero
        for x in range(0, W, 12):
            dark = ((x // 12) + ((y - 70) // 6)) % 2 == 0
            c = '#d77a5a' if dark else '#f0d8a8'
            cv.rect(x, y, 12, 6, c); cv.rect(x, y, 12, 1, hexs(mix(c, '#ffffff', .25))); cv.rect(x, y + 5, 12, 1, hexs(mix(c, '#000000', .25))); cv.rect(x + 11, y, 1, 6, hexs(mix(c, '#000000', .18)))
            if rng.random() < .3: cv.px(x + rng.randint(2, 9), y + 3, hexs(mix(c, '#000000', .12)))
    cv.shade(70, 72, '#3a1a10', .5, .5)
    cv.save('cocina')

def estudio():
    rng = random.Random(41); cv = Cv()
    cv.rect(0, 0, W, 63, '#f7e8c3')
    for x in range(0, W, 8): cv.rect(x, 0, 2, 50, '#efdcae'); cv.rect(x + 2, 0, 1, 50, '#fff3d6')
    cv.shade(5, 15, '#c9a96a', .3, 0)
    cv.rect(0, 0, W, 4, '#6b4a1f'); cv.rect(0, 0, W, 1, '#a8713a'); cv.rect(0, 4, W, 1, '#3a2008')                     # moldura del cuadro
    cv.rect(0, 50, W, 3, '#6b4a1f'); cv.rect(0, 50, W, 1, '#b87a44'); cv.rect(0, 53, W, 1, '#3a2008')
    cv.rect(0, 54, W, 8, '#4a6a4a')                                      # friso verde botella
    for x in range(0, W, 18): cv.rect(x + 1, 56, 16, 5, '#5a7a58'); cv.rect(x + 1, 56, 16, 1, '#7a9a74'); cv.rect(x + 1, 60, 16, 1, '#2f4a30')
    baseboard(cv, 62, 5, '#5a3a1a', '#a8713a', '#2a1404')
    cv.rect(0, 67, W, 41, '#b07a46'); planks(cv, 67, 108, '#b8844c', '#8f5f34', rng, 7, 40)
    for _ in range(26):                                                    # salpicaduras de pintura
        x, y = rng.randint(4, W - 6), rng.randint(70, 105); c = rng.choice(['#e0392f', '#3b82d6', '#ffd84d', '#2f7d32', '#b99cff', '#ff8fb1'])
        r = rng.randint(1, 2)
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if dx * dx + dy * dy <= r * r + 1: cv.px(x + dx, y + dy, c)
        cv.px(x - 1, y - 1, hexs(mix(c, '#ffffff', .5)))
        if r == 2 and rng.random() < .5:
            for i in range(rng.randint(2, 4)): cv.px(x + 3 + i, y, c)
    cv.shade(67, 69, '#2a1404', .5, .5)
    cv.save('estudio')

def sky(cv, y1, c1, c2): cv.dgrad(0, y1, c1, c2)

def hills_and_fence(cv, rng, sky_rows):
    # arbustos y árboles al fondo
    cv.rect(0, 38, W, 16, '#6aa84a')
    x = -6
    while x < W + 6:
        r = rng.randint(7, 12); cy = 42 + rng.randint(-3, 2)
        for dy in range(-r, r // 2 + 1):
            for dx in range(-r, r + 1):
                if dx * dx + dy * dy * 1.3 <= r * r:
                    t = (dx * -.6 + dy * -.8) / r
                    c = '#2f7d32' if t < -.1 else '#4b9a44' if t < .45 else '#7ad266'
                    cv.px(x + dx, cy + dy, c)
        if rng.random() < .6:
            for _ in range(5): cv.px(x + rng.randint(-r // 2, r // 2), cy + rng.randint(-r // 2, 0), '#e8f8b0')
        x += rng.randint(9, 15)
    # valla de madera
    cv.rect(0, 46, W, 10, '#4b8a3a')
    for x in range(0, W, 7):
        cv.rect(x, 43, 6, 14, '#fff8e6'); cv.rect(x, 43, 6, 1, '#ffffff'); cv.px(x, 43, '#fff8e6'); cv.px(x + 5, 43, '#fff8e6')
        cv.px(x, 42, '#fff8e6'); cv.px(x + 5, 42, '#fff8e6'); cv.px(x + 1, 41, '#fff8e6'); cv.px(x + 4, 41, '#fff8e6'); cv.rect(x + 2, 40, 2, 1, '#fff8e6'); cv.rect(x + 1, 41, 4, 1, '#fff8e6')
        cv.rect(x + 5, 42, 1, 15, '#d6c9a6'); cv.rect(x, 56, 6, 1, '#c8b98a')
        cv.px(x + 2, 46 + rng.randint(0, 6), '#e6d8b8'); cv.px(x + 3, 50 + rng.randint(0, 5), '#e6d8b8')
    cv.rect(0, 47, W, 2, '#d6c9a6'); cv.rect(0, 47, W, 1, '#fffdf2'); cv.rect(0, 53, W, 2, '#d6c9a6'); cv.rect(0, 53, W, 1, '#fffdf2')
    for x in range(0, W, 36): cv.rect(x + 2, 38, 4, 20, '#e6d8b8'); cv.rect(x + 1, 37, 6, 2, '#fffdf2'); cv.rect(x + 5, 39, 1, 19, '#bfae80')

def lawn(cv, rng, y0):
    cv.rect(0, y0, W, H - y0, '#9bc868')
    for i, x in enumerate(range(-6, W, 20)):
        cv.rect(x, y0, 10, H - y0, '#8fc25f')
    cv.shade(y0, y0 + 6, '#2f6a2a', .35, 0)
    for _ in range(420):
        x, y = rng.randint(0, W - 1), rng.randint(y0 + 2, H - 1); t = (y - y0) / (H - y0)
        h = 1 + int(t * 2)
        c = rng.choice(['#b8de7c', '#c8eb90', '#6aa84a', '#5a9a3c'])
        for k in range(h): cv.px(x + (k // 2 if rng.random() < .3 else 0), y - k, c)
    for _ in range(16):
        x, y = rng.randint(2, W - 3), rng.randint(y0 + 6, H - 3); c = rng.choice(['#ffffff', '#ffe45c', '#ffb3d1'])
        cv.px(x, y, c); cv.px(x - 1, y, hexs(mix(c, '#9bc868', .5))); cv.px(x + 1, y, hexs(mix(c, '#9bc868', .5))); cv.px(x, y - 1, hexs(mix(c, '#9bc868', .5))); cv.px(x, y + 1, '#4b8a3a')

def jardin():
    rng = random.Random(53)
    full = Cv(); sky(full, 58, '#90d1e5', '#dcf1f8'); hills_and_fence(full, rng, 36); lawn(full, rng, 57); full.save('jardin')
    rng = random.Random(53); k = Cv(); hills_and_fence(k, rng, 36); lawn(k, rng, 57)
    k.a[:36, :, 3] = 0                                                  # solo se quita el cielo (las copas empiezan en la fila 36)
    k.save('jardin_k')

def playa():
    rng = random.Random(61)
    def body(cv):
        cv.dgrad(54, 62, '#2b7fc4', '#44abef')                           # mar
        cv.rect(0, 54, W, 1, '#8fd3ff')
        for _ in range(22):
            x, y = rng.randint(0, W - 8), rng.randint(56, 61); cv.rect(x, y, rng.randint(3, 8), 1, '#bfe6ff')
        cv.rect(0, 62, W, 2, '#ffffff'); cv.rect(0, 64, W, 1, '#dff3ff')    # espuma
        for x in range(0, W, 5): cv.px(x + rng.randint(0, 3), 64, '#ffffff')
        cv.rect(0, 65, W, 5, '#d9b06a'); cv.shade(65, 70, '#fff1cc', .35, 0)  # arena mojada
        cv.rect(0, 70, W, 38, '#eece7c'); cv.shade(70, 80, '#cfa85a', .5, 0)
        for r in range(75, 108, 6):                                       # ondulaciones de la arena
            for x in range(0, W):
                y = r + int(round(math_sin(x / 9.0 + r) * 1.2)); cv.px(x, y, '#e0bd68')
                if (x + r) % 3 == 0: cv.px(x, y + 1, '#f6dc92')
        for _ in range(260):
            x, y = rng.randint(0, W - 1), rng.randint(70, H - 1); cv.px(x, y, rng.choice(['#f6dc92', '#d9b06a', '#fff3c0']))
        for _ in range(5):                                                # conchas y guijarros
            x, y = rng.randint(6, W - 8), rng.randint(90, 105); c = rng.choice(['#ffd0dc', '#ffffff', '#d9a8a0'])
            cv.rect(x, y, 3, 2, c); cv.px(x + 1, y - 1, c); cv.px(x, y + 1, hexs(mix(c, '#000000', .3)))
        for _ in range(4):
            x, y = rng.randint(4, W - 6), rng.randint(88, 106); cv.rect(x, y, 2, 1, '#9a8a78'); cv.px(x, y + 1, '#7a6a58')
        x, y = 118, 98                                                    # estrella de mar
        for d in range(-3, 4): cv.px(x + d, y, '#e0523f'); cv.px(x, y + d, '#e0523f')
        for d in (-1, 1): cv.px(x + d, y + d, '#e0523f'); cv.px(x + d, y - d, '#e0523f')
        cv.px(x, y, '#ffb3a0')
    full = Cv(); full.dgrad(0, 54, '#3f9be6', '#a4dcff'); body(full); full.save('playa')
    rng = random.Random(61); k = Cv(); body(k); k.a[:54, :, 3] = 0; k.save('playa_k')

import math
math_sin = math.sin

if __name__ == '__main__':
    salon(); cuarto(); cocina(); estudio(); jardin(); playa(); print('ok', sorted(os.listdir(OUT)))
