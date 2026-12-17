import json
from PIL import Image,ImageDraw,ImageFont
d=json.load(open('/tmp/roca/roca2.json')); PAL=d['PAL']; SPR=d['SPR']
def render(rows,sc=6):
    im=Image.new('RGBA',(24*sc,24*sc),(0,0,0,0)); px=im.load()
    for y,r in enumerate(rows):
        for x,c in enumerate(r):
            if c!='.':
                if c not in PAL: print('missing',c); continue
                col=PAL[c].lstrip('#'); rgb=tuple(int(col[i:i+2],16) for i in(0,2,4))+(255,)
                for j in range(sc):
                    for i in range(sc): px[x*sc+i,y*sc+j]=rgb
    return im
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FR='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
fN=ImageFont.truetype(FB,17); fH=ImageFont.truetype(FR,12); fT=ImageFont.truetype(FB,38); fS=ImageFont.truetype(FB,22)
N={'egg':'Huevo de arena','baby':'Guijarro','canto':'Canto','grava':'Grava','firme':'Peña firme','rodada':'Peña rodada','lisa':'Peña lisa','musgosa':'Peña musgosa',
'granito':'Lima Granito','gneis':'Lima Gneis','conglo':'Lima Conglomerado','musgo':'Lima Musgo','liquen':'Lima Liquen','mohosa':'Lima Mohosa','hierro':'Lima Hierro','oxido':'Lima Óxido','escoria':'Lima Escoria','cuarzo':'Lima Cuarzo','ambar':'Lima Ámbar','terron':'Lima Terrón',
'diamante':'Lima Diamante','geoda':'Lima Geoda','penasco':'Lima Peñasco','turron':'Lima Turrón','obelisco':'Lima Obelisco','petroglifo':'Lima Petroglifo','menhir':'Lima Menhir','litofono':'Lima Litófono','horno':'Lima Horno','escaladora':'Lima Escaladora','rocalla':'Lima Rocalla','ribera':'Lima Ribera'}
rows=[('ETAPAS',['egg','baby','canto','grava']),('ADOLESCENTES',['firme','rodada','lisa','musgosa']),
('ADULTOS · EQUILIBRADA (nada > 50 %)  ·  constancia alta / media / baja',['granito','gneis','conglo']),
('ADULTOS · VERDURAS',['musgo','liquen','mohosa']),('ADULTOS · CARNE',['hierro','oxido','escoria']),('ADULTOS · DULCES',['cuarzo','ambar','terron']),
('ESPECIALES',['diamante','geoda','penasco','turron','obelisco']),('ADULTOS POR TALENTO',['petroglifo','menhir','litofono','horno','escaladora','rocalla','ribera'])]
CW,CH=190,200;M=36;W=7*CW+2*M
H=M+80+sum(52+CH for _ in rows)+20
img=Image.new('RGB',(W,H),(36,30,26));g=ImageDraw.Draw(img)
g.text((M,M-8),'LIMAGOCHI · clase ROCA · todas las formas',font=fT,fill=(241,230,196)); y=M+64
for t,items in rows:
    g.rectangle((M,y,W-M,y+3),fill=(163,138,104)); y+=10; g.text((M,y),t,font=fS,fill=(255,216,77)); y+=36
    x0=(W-len(items)*CW)//2
    for i,k in enumerate(items):
        cx=x0+i*CW+CW//2
        g.rounded_rectangle((cx-88,y,cx+88,y+CH-14),12,fill=(56,47,40))
        s=render(SPR[k],6); img.paste(s,(cx-s.width//2,y+6),s)
        nm=N[k]; w=g.textlength(nm,font=fN); g.text((cx-w/2,y+CH-50),nm,font=fN,fill=(240,240,240))
    y+=CH
img.save('/tmp/limagochi_roca_todas.jpg',quality=92); print(img.size)
