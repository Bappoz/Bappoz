"""Gera os SVG do README do perfil. Uso: uv run --with fonttools,brotli,pillow scripts/profile.py

O texto vira contorno: o GitHub mostra SVG como imagem, sem acesso às fontes.
"""
import base64
import io
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "node_modules"
ARCHIVO = FONTS / "@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2"
HANKEN = FONTS / "@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2"
DELA = FONTS / "@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2"
PAPER, BLUE, RED, YELLOW = "#eef1f0", "#1428aa", "#ff4830", "#ffcd00"
cache = {}


def font(path, **axes):
    key = (path, tuple(axes.items()))
    if key not in cache:
        f = TTFont(path)
        cache[key] = instantiateVariableFont(f, axes) if axes else f
    return cache[key]


def text(f, value, x, y, size, fill, track=0.0):
    """Devolve (path, x final) com a linha de base em y."""
    glyphs, cmap, scale = f.getGlyphSet(), f.getBestCmap(), size / f["head"].unitsPerEm
    pen = SVGPathPen(glyphs, ntos=lambda n: f"{n:.1f}".rstrip("0").rstrip("."))
    for char in value:
        name = cmap[ord(char)]
        glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, x, y)))
        x += glyphs[name].width * scale + track * size
    return f'<path fill="{fill}" d="{pen.getCommands()}"/>', x


def width(f, value, size, track=0.0):
    return text(f, value, 0, 0, size, "", track)[1]


def fitted(value, target, low=62, high=125, weight=900):
    """Escolhe a largura da Archivo para a palavra caber em `target` = (largura, corpo)."""
    goal, size = target
    for _ in range(6):
        mid = (low + high) / 2
        if width(font(ARCHIVO, wght=weight, wdth=mid), value, size, -0.02) > goal:
            high = mid
        else:
            low = mid
    return font(ARCHIVO, wght=weight, wdth=low)


def image(name, w, quality=70):
    im = Image.open(ROOT / f"public/art/{name}.webp").convert("RGBA")
    im = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
    out = io.BytesIO()
    im.save(out, "WEBP", quality=quality, alpha_quality=60, method=6)
    return "data:image/webp;base64," + base64.b64encode(out.getvalue()).decode()


def save(name, w, h, body, label):
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
        f'role="img" aria-label="{label}">{body}</svg>\n'
    )
    path = ROOT / f"assets/{name}.svg"
    path.write_text(svg)
    print(path.name, f"{len(svg) / 1000:.0f} KB")


def banner():
    w, h = 1200, 664
    first, _ = text(fitted("LUCAS", (690, 360)), "LUCAS", 40, 316, 360, RED, -0.02)
    last, _ = text(fitted("ZANETTI", (1120, 226)), "ZANETTI", 40, 600, 226, BLUE, -0.02)
    role, x = text(font(HANKEN, wght=700), "AI Engineer", 42, 642, 22, BLUE)
    role2, _ = text(font(HANKEN, wght=500), "at DBS Web, Brasília", x + 7, 642, 22, BLUE)
    pw, ph = 440, 587
    px, py = 712, 26
    plate = lambda name, cls: (
        f'<image class="{cls}" href="{image(name, 640, 60)}" x="{px}" y="{py}" width="{pw}" height="{ph}"/>'
    )
    css = (
        "image{mix-blend-mode:multiply}.p{mix-blend-mode:normal}"
        ".r,.b,.l,.p{animation:12s cubic-bezier(.7,0,.12,1) infinite}"
        ".r{animation-name:r}.b{animation-name:b}.l{animation-name:l}.p{animation-name:l}"
        "@keyframes r{0%,45%,100%{transform:none}58%,88%{transform:translateX(-320px)}}"
        "@keyframes b{0%,45%,100%{transform:none}58%,88%{transform:translateX(-640px)}}"
        "@keyframes l{0%,45%,100%{opacity:1}52%,94%{opacity:0}}"
        "@media (prefers-reduced-motion:reduce){*{animation:none!important}}"
    )
    body = (
        f'<style>{css}</style><rect width="{w}" height="{h}" fill="{PAPER}"/>'
        f'<g class="l">{first}</g>'
        f'<g style="isolation:isolate"><rect width="{w}" height="{h}" fill="{PAPER}" opacity="0"/>'
        + plate("tinta-papel", "p") + plate("tinta-amarela", "y")
        + plate("tinta-vermelha", "r") + plate("tinta-azul", "b")
        + f'</g><rect y="600" width="{w}" height="64" fill="{PAPER}"/>{last}{role}{role2}'
    )
    save("studio", w, h, body, "Lucas Zanetti, AI Engineer at DBS Web, Brasília")


def lines(f, value, x, y, size, fill, limit, leading=1.35):
    out, row = "", ""
    for word in value.split():
        probe = f"{row} {word}".strip()
        if width(f, probe, size) > limit and row:
            out += text(f, row, x, y, size, fill)[0]
            y, row = y + size * leading, word
        else:
            row = probe
    return out + text(f, row, x, y, size, fill)[0]


def poster(name, before, after, art, em, drop, paper, ink, copy):
    w, h, dela = 400, 330, font(DELA)
    ratio = Image.open(ROOT / f"public/art/{art}.webp")
    ratio = ratio.height / ratio.width
    unit = width(dela, before, 1, -0.035) + em + 0.03 + width(dela, after, 1, -0.035)
    size = 352 / unit
    base = 176
    a, x = text(dela, before, 24, base, size, ink, -0.035)
    iw = em * size
    pic = (
        f'<image href="{image(art, round(iw * 2.4), 78)}" x="{x:.1f}" y="{base + drop * size - iw * ratio:.1f}" '
        f'width="{iw:.1f}" height="{iw * ratio:.1f}"/>'
    )
    b, _ = text(dela, after, x + iw + 0.03 * size, base, size, ink, -0.035) if after else ("", 0)
    note = lines(font(HANKEN, wght=500), copy, 24, 250, 21, ink, 352)
    save(name, w, h, f'<rect width="{w}" height="{h}" fill="{paper}"/>{a}{b}{pic}{note}', copy)


def tile(name, label, paper, ink):
    w, h = 300, 76
    f = font(ARCHIVO, wght=850, wdth=100)
    size = 30
    x = (w - width(f, label, size, -0.01)) / 2
    save(name, w, h, f'<rect width="{w}" height="{h}" fill="{paper}"/>{text(f, label, x, 48, size, ink, -0.01)[0]}', label)


banner()
poster("work-0", "NEX", "", "nexo", 1.42, 0.12, "#f2a5b9", "#5c0b22", "Turn a codebase into a guided tour and a podcast. MLH award winner.")
poster("work-1", "FARO", "", "farol", 0.44, 0.1, YELLOW, "#0d3b45", "A local-first job tracker and résumé builder.")
poster("work-2", "PERCEPT", "R", "perceptor", 0.86, 0.07, "#0c0c0d", PAPER, "Computer vision in Rust, from pure kernels to a pipeline.")
tile("portfolio", "Portfolio", BLUE, PAPER)
tile("lab", "Robotics lab", "#0c0c0d", "#ff7a66")
tile("linkedin", "LinkedIn", RED, "#3b0508")
tile("youtube", "YouTube", YELLOW, BLUE)
