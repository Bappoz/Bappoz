"""Prepara os recortes do laboratório e as peças da mesa de orquestração.

Uso: uv run --with pillow,numpy,scipy scripts/cutouts.py PASTA_COM_PNG
As fontes são peças geradas em fundo verde; saem daqui com alfa, borda de papel e tamanho de uso.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

SRC, OUT = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / "public"
rng = np.random.default_rng(7)


def key(name):
    """Tira o verde: alfa pela diferença do canal e cor sem reflexo verde."""
    a = np.asarray(Image.open(SRC / f"{name}.png").convert("RGB")).astype(float)
    spill = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    alpha = np.clip(1 - (spill - 30) / 110, 0, 1)
    a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]) + 6)
    lab, n = nd.label(alpha > 0.5)
    big = 1 + np.argmax(nd.sum(alpha > 0.5, lab, range(1, n + 1)))
    near = nd.binary_dilation(lab == big, iterations=12)
    return a, alpha * near


def crop(rgb, alpha, pad=0):
    ys, xs = np.where(alpha > 0.05)
    y0, y1 = max(0, ys.min() - pad), ys.max() + pad + 1
    x0, x1 = max(0, xs.min() - pad), xs.max() + pad + 1
    return rgb[y0:y1, x0:x1], alpha[y0:y1, x0:x1]


def save(rgb, alpha, path, width, **opts):
    out = np.dstack([rgb, alpha * 255]).clip(0, 255).astype(np.uint8)
    im = Image.fromarray(out)
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    path = OUT / path
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, method=6, **(opts or {"quality": 82}))
    print(path.relative_to(OUT), im.size, path.stat().st_size)


def paper(h, w):
    """Papel velho: fibras, manchas e um tom quente."""
    fine = nd.gaussian_filter(rng.normal(size=(h, w)), 0.8)
    blot = nd.gaussian_filter(rng.normal(size=(h, w)), 38)
    shade = fine / fine.std() * 3.4 + blot / blot.std() * 6
    return np.array([236, 222, 190.0]) + shade[..., None] * np.array([1, 1.05, 1.25])


def cutout(name, width):
    rgb, alpha = key(name)
    rgb, alpha = np.pad(rgb, ((70, 70), (70, 70), (0, 0))), np.pad(alpha, 70)
    rgb, alpha = crop(rgb, alpha, 46)
    h, w = alpha.shape
    # a tesoura passa por fora do desenho, fecha os vãos pequenos e corta em retas curtas
    solid = nd.binary_closing(np.pad(alpha > 0.4, 60), iterations=34)[60:-60, 60:-60] | (alpha > 0.4)
    near = nd.distance_transform_edt(~nd.binary_fill_holes(solid)) < 21
    near = nd.gaussian_filter(near.astype(float), 7) > 0.5
    big = Image.new("L", (w, h))
    pen = ImageDraw.Draw(big)
    for loop in outline(near):
        pts = loop[:: max(1, 46 + int(rng.integers(0, 14)))]
        if len(pts) > 4:
            jitter = rng.normal(scale=1.6, size=(len(pts), 2))
            pen.polygon([tuple(p) for p in (pts + jitter)], fill=255)
    cut = nd.gaussian_filter(np.maximum(np.asarray(big) / 255, nd.binary_dilation(alpha > 0.5, iterations=5)), 0.9)
    base = paper(h, w)
    ink = rgb * 0.94 + base * 0.06
    save(base * (1 - alpha[..., None]) + ink * alpha[..., None], cut, f"lab/{name}.webp", width)


def outline(mask):
    """Contorno externo ordenado, sem depender de OpenCV."""
    lab, n = nd.label(mask)
    for i in range(1, n + 1):
        part = lab == i
        if part.sum() < 4000:
            continue
        ys, xs = np.where(part)
        start = (ys[0], xs[0])
        path, cur, back = [], start, 4
        ring = [(0, 1), (1, 1), (1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1)]
        h, w = mask.shape
        while True:
            path.append((cur[1], cur[0]))
            for k in range(1, 9):
                d = (back + k) % 8
                y, x = cur[0] + ring[d][0], cur[1] + ring[d][1]
                if 0 <= y < h and 0 <= x < w and part[y, x]:
                    cur, back = (y, x), (d + 4) % 8
                    break
            if (cur == start and len(path) > 8) or len(path) > 60000:
                break
        yield np.array(path, float)


for name, width in {
    "aviao": 760, "drone": 560, "helicoptero": 680, "carro": 600, "moto": 440,
    "rover": 480, "ratinho": 420, "sumo": 460, "submarino": 700,
}.items():
    if (SRC / f"{name}.png").exists():
        cutout(name, width)

for name, width in {"tomada": 160, "lampada": 96}.items():
    save(*crop(*key(name)), f"desk/{name}.webp", width)
save(*crop(*key("lente")), "art/perceptor.webp", 560)
rgb, alpha = crop(*key("pino"))
h = len(alpha)  # some a ponta que entra na tomada e encurta o cabo ribado
keep = np.r_[int(h * 0.31) : int(h * 0.62), int(h * 0.82) : h]
save(rgb[keep], alpha[keep], "desk/pino.webp", 54)
Image.open(SRC / "painel.png").convert("RGB").resize((1600, 1067), Image.LANCZOS).save(OUT / "desk/painel.webp", quality=58, method=6)

# grão de papel transparente, para as tiras de papel colorido
grain = nd.gaussian_filter(rng.normal(size=(260, 260)), 0.9, mode="wrap")
blot = nd.gaussian_filter(rng.normal(size=(260, 260)), 14, mode="wrap")
level = grain / grain.std() * 0.05 + blot / blot.std() * 0.05
tile = np.zeros((260, 260, 4))
tile[..., :3] = (level > 0)[..., None] * 255
tile[..., 3] = np.round(np.abs(level) * 255 / 9) * 9
Image.fromarray(tile.clip(0, 255).astype(np.uint8)).quantize(24).save(OUT / "lab/grao.png", optimize=True)
