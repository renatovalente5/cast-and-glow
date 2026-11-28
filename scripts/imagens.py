#!/usr/bin/env python3
"""As fotografias do site em versões para a web (correr quando mudar alguma coisa em media/fotos/).

Lê   media/fotos/*.jpg (as fotografias da marca, já cortadas por _cliente/ferramentas/fotos.py)
Escreve assets/img/<nome>-<largura>.webp (+ <nome>-<largura>.jpg da maior, para as partilhas) e content/imagens.json

    python3 scripts/imagens.py
"""
import json, os, site, sys
sys.path.append(site.getusersitepackages())
from PIL import Image, ImageOps

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
ORIGEM = os.path.join(RAIZ, 'media', 'fotos')
SAIDA = os.path.join(RAIZ, 'assets', 'img')
LARGURAS = [400, 800, 1200, 1600]
os.makedirs(SAIDA, exist_ok=True)
manifesto = {}
anterior = {}
caminho_manifesto = os.path.join(RAIZ, 'content', 'imagens.json')
if os.path.exists(caminho_manifesto):
    anterior = json.load(open(caminho_manifesto))

for f in sorted(os.listdir(ORIGEM)):
    if not f.lower().endswith('.jpg'):
        continue
    nome = f[:-4]
    origem = os.path.join(ORIGEM, f)
    im = ImageOps.exif_transpose(Image.open(origem)).convert('RGB')
    ws = [w for w in LARGURAS if w < im.width] + [im.width]
    marca = int(os.path.getmtime(origem))
    feito = anterior.get(nome)
    if feito and feito.get('origem') == marca and all(os.path.exists(os.path.join(SAIDA, f'{nome}-{w}.webp')) for w in ws):
        manifesto[nome] = feito
        continue
    for w in ws:
        h = round(im.height * w / im.width)
        r = im if w == im.width else im.resize((w, h), Image.LANCZOS)
        r.save(os.path.join(SAIDA, f'{nome}-{w}.webp'), 'WEBP', quality=82, method=6)
    r.save(os.path.join(SAIDA, f'{nome}-{ws[-1]}.jpg'), 'JPEG', quality=85, optimize=True, progressive=True)
    manifesto[nome] = {'w': im.width, 'h': im.height, 'larguras': ws, 'origem': marca}
    print(nome, im.size, ws)

json.dump(manifesto, open(caminho_manifesto, 'w'), indent=1, ensure_ascii=False)
print(len(manifesto), 'fotografias')
