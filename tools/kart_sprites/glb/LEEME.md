Atlas con el kart de Meshy (Red Rocket Racer): el .glb (17 MB, 719k triángulos) NO está en el repo.
Colócalo como `kart.glb` junto a `kart_glb.html`, instala three@0.160 en `node_modules` de esa carpeta y lanza
`NODE_PATH=$(npm root -g) node render.js full '[colores decimales x8]'` -> `out/f_<color>_<ángulo>.png` (192 px);
después se reducen a 96 px, se montan 16x8 y se cuantizan a 128 colores (ver README v3.75.0).
