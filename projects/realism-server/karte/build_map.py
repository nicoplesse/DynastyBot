#!/usr/bin/env python3
"""Ökosystem-Karte (Land & Flieger) für den eigenen Realism-Server.

Liest zonen-land.json, die nachgezeichneten POI-Umrisse (data/map/regions.json) und die
Kartenebenen (data/map/layers/base-clean.png, water.png) und schreibt:

  oekosysteme-land.html  eigenständige Seite: Karte mit Vektor-Zonen und Legende
  oekosysteme-land.png   Bild davon (2x), gerendert mit Chrome headless

Aufruf:  python projects/realism-server/karte/build_map.py
Braucht: numpy, opencv-python, pillow und Google Chrome.
"""
import base64
import io
import json
import shutil
import subprocess
import sys
import tempfile
from html import escape
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
W, H = 948, 874          # gemeinsame Projektion aller Dynasty-Karten
S = 3                    # Rasterfaktor: Zonen werden 3x gerechnet und als Vektor ausgegeben
OUT_HTML = HERE / 'oekosysteme-land.html'
OUT_PNG = HERE / 'oekosysteme-land.png'
CHROME = [
    Path('C:/Program Files/Google/Chrome/Application/chrome.exe'),
    Path('C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'),
]


def shown(path):
    return path.relative_to(ROOT) if path.is_relative_to(ROOT) else path


def load():
    cfg = json.loads((HERE / 'zonen-land.json').read_text(encoding='utf8'))
    data = json.loads((ROOT / 'data/map/regions.json').read_text(encoding='utf8'))
    return cfg, {r['id']: r for r in data['regions']}


def poly_px(points):
    return np.array([[round(x * W * S), round(y * H * S)] for x, y in points], np.int32)


def fill(points):
    m = np.zeros((H * S, W * S), np.uint8)
    cv2.fillPoly(m, [poly_px(points)], 1)
    return m


def side_mask(line, side):
    """Alles nördlich bzw. südlich einer Schnittlinie (Original-Pixel, links nach rechts)."""
    pts = [(round(x * S), round(y * S)) for x, y in line]
    north = [(0, 0), (W * S, 0), (W * S, pts[-1][1])] + pts[::-1] + [(0, pts[0][1])]
    m = np.zeros((H * S, W * S), np.uint8)
    cv2.fillPoly(m, [np.array(north, np.int32)], 1)
    return m if side == 'nord' else 1 - m


def zone_raster(cfg, regions):
    zones = cfg['zonen']
    lab = np.zeros((H * S, W * S), np.uint8)
    for i, zone in enumerate(zones, 1):
        for part in zone['teile']:
            m = fill(regions[part['poi']]['shape']['points'])
            if 'schnitt' in part:
                m &= side_mask(cfg['schnitte'][part['schnitt']]['linie'], part['seite'])
            lab[(m == 1) & (lab == 0)] = i
    sea = np.zeros_like(lab)
    for sid in cfg['meer']:
        sea |= fill(regions[sid]['shape']['points'])
    # Die POI-Umrisse liegen innerhalb der schwarzen Grenzlinien: Lücken bis 4 px füllt die nächste Zone.
    dist = np.stack([cv2.distanceTransform((lab != i).astype(np.uint8), cv2.DIST_L2, 5)
                     for i in range(1, len(zones) + 1)])
    gap = (lab == 0) & (sea == 0) & (dist.min(0) <= 4 * S)
    lab[gap] = (dist.argmin(0) + 1).astype(np.uint8)[gap]
    return lab, sea


def smooth_partition(lab, classes, sigma):
    """Weichgezeichnete One-hot-Masken, pro Pixel gewinnt die stärkste: glatte, lückenlose Grenzen."""
    best = cv2.GaussianBlur((lab == 0).astype(np.float32), (0, 0), sigma)
    arg = np.zeros(lab.shape, np.uint8)
    for i in range(1, classes + 1):
        b = cv2.GaussianBlur((lab == i).astype(np.float32), (0, 0), sigma)
        win = b > best
        best[win] = b[win]
        arg[win] = i
    return arg


def to_path(mask, eps=0.8, min_area=None):
    min_area = (2 * S) ** 2 if min_area is None else min_area
    contours, _ = cv2.findContours(mask.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    out = []
    for c in contours:
        if cv2.contourArea(c) < min_area:
            continue
        c = cv2.approxPolyDP(c, eps, True)
        if len(c) < 3:
            continue
        p = (c[:, 0, :] + 0.5) / S
        out.append('M' + ' '.join(f'{x:.1f} {y:.1f}' for x, y in p) + 'Z')
    return ''.join(out)


def water_raster():
    water = np.asarray(Image.open(ROOT / 'data/map/layers/water.png'))[..., 3] > 127
    # Schriftzüge im Meer und Kleinstinseln werden Wasser, einzelne Wasser-Sprenkel an Land werden Land.
    n, cc, st, _ = cv2.connectedComponentsWithStats((~water).astype(np.uint8), connectivity=8)
    small = st[:, cv2.CC_STAT_AREA] < 30
    small[0] = False
    water = water | small[cc]
    n, cc, st, _ = cv2.connectedComponentsWithStats(water.astype(np.uint8), connectivity=8)
    small = st[:, cv2.CC_STAT_AREA] < 12
    small[0] = False
    water = water & ~small[cc]
    up = cv2.resize(water.astype(np.float32), (W * S, H * S), interpolation=cv2.INTER_LINEAR)
    up = cv2.GaussianBlur(up, (0, 0), 0.5 * S) > 0.5
    # Offenes Wasser: Flüsse und Tümpel schmaler als ~8 px fallen weg, dort bleiben Zonengrenzen sichtbar.
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (8 * S + 1, 8 * S + 1))
    open_water = cv2.morphologyEx(up.astype(np.uint8), cv2.MORPH_OPEN, k) > 0
    return up, open_water


def base_image_uri():
    """Grundkarte ohne das Dynasty-Logo oben links (eigener Server): Logo-Pixel werden aus dem Gebirge ergänzt."""
    rgb = np.asarray(Image.open(ROOT / 'data/map/layers/base-clean.png').convert('RGB')).copy()
    x0, y0, x1, y1 = 12, 12, 186, 150
    box = rgb[y0:y1, x0:x1]
    logo = np.zeros(rgb.shape[:2], np.uint8)
    logo[y0:y1, x0:x1] = (box.min(-1) > 120).astype(np.uint8)
    logo = cv2.dilate(logo, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    rgb = cv2.inpaint(rgb, logo, 6, cv2.INPAINT_TELEA)
    im = Image.fromarray(rgb)
    buf = io.BytesIO()
    im.save(buf, 'JPEG', quality=90, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode()


def lighten(hex_color, t):
    r, g, b = (int(hex_color[i:i + 2], 16) for i in (1, 3, 5))
    return '#%02x%02x%02x' % tuple(round(c + (255 - c) * t) for c in (r, g, b))


def landmarks_by_zone(regions, lab, sea):
    found = {}
    for r in regions.values():
        if r['shape']['type'] != 'point':
            continue
        x, y = round(r['shape']['x'] * W * S), round(r['shape']['y'] * H * S)
        if sea[y, x]:
            continue
        win = lab[max(0, y - 4 * S):y + 4 * S + 1, max(0, x - 4 * S):x + 4 * S + 1]
        z = lab[y, x] or (np.bincount(win[win > 0].ravel()).argmax() if (win > 0).any() else 0)
        if z:
            found.setdefault(int(z), []).append(r['name'])
    return found


def build():
    cfg, regions = load()
    zones = cfg['zonen']
    lab, sea = zone_raster(cfg, regions)
    water, open_water = water_raster()
    part = smooth_partition(lab, len(zones), 1.4 * S)
    playable = cv2.dilate(((lab > 0) | (sea > 0)).astype(np.uint8),
                          cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (4 * S + 1, 4 * S + 1)))
    playable = cv2.GaussianBlur(playable.astype(np.float32), (0, 0), 2 * S) > 0.5

    land = ~water
    total = sum(int(((part == i) & land).sum()) for i in range(1, len(zones) + 1))
    marks = landmarks_by_zone(regions, lab, sea)

    defs, fills, glows, strokes, labels, legend = [], [], [], [], [], []
    for i, z in enumerate(zones, 1):
        d = to_path(part == i)
        color = z['farbe']
        zid = z['id']
        defs.append(f'<clipPath id="clip-{zid}"><path d="{d}" fill-rule="evenodd"/></clipPath>')
        if z.get('offen'):
            defs.append(
                f'<pattern id="hatch-{zid}" width="7" height="7" patternUnits="userSpaceOnUse" '
                f'patternTransform="rotate(45)"><rect width="7" height="7" fill="{color}" fill-opacity=".10"/>'
                f'<line x1="0" y1="0" x2="0" y2="7" stroke="{color}" stroke-width="1.6" stroke-opacity=".55"/></pattern>')
            fills.append(f'<path d="{d}" fill="url(#hatch-{zid})" fill-rule="evenodd"/>')
            strokes.append(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="1.2" '
                           f'stroke-dasharray="4 3" stroke-opacity=".9"/>')
        else:
            fills.append(f'<path d="{d}" fill="{color}" fill-opacity=".36" fill-rule="evenodd"/>')
            glows.append(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="9" stroke-opacity=".38" '
                         f'clip-path="url(#clip-{zid})"/>')
            strokes.append(f'<path d="{d}" fill="none" stroke="{lighten(color, .25)}" stroke-width="1.4" '
                           f'stroke-opacity=".95"/>')
        lx, ly = z['label']['x'], z['label']['y']
        cls = 'zl small' if z.get('offen') else 'zl'
        labels.append(f'<text class="{cls}" x="{lx}" y="{ly}" fill="{lighten(color, .35)}">'
                      f'{escape(z["name"].upper())}</text>')

        share = round(100 * int(((part == i) & land).sum()) / total)
        pois = [p.get('anzeige') or regions[p['poi']]['name'] for p in z['teile']]
        swatch = (f'background:repeating-linear-gradient(45deg,{color}88 0 2px,transparent 2px 5px);'
                  f'box-shadow:inset 0 0 0 1px {color}' if z.get('offen') else f'background:{color}')
        legend.append(
            f'<section class="zone"><span class="sw" style="{swatch}"></span>'
            f'<h2>{escape(z["name"])}<span class="share">{share} % Landfläche</span></h2>'
            f'<p class="pois">{escape(" · ".join(pois))}</p>'
            + (f'<p class="marks">{escape(", ".join(sorted(marks.get(i, []))))}</p>' if marks.get(i) else '')
            + '</section>')

    water_d = to_path(water, eps=0.7, min_area=S * S)
    open_d = to_path(open_water, eps=0.9)
    play_d = to_path(playable, eps=1.0)
    sea_names = ', '.join(regions[s]['name'] for s in cfg['meer'])

    svg = f'''<svg viewBox="0 0 {W} {H}" width="{W}" height="{H}" xmlns="http://www.w3.org/2000/svg">
<defs>
  <filter id="tone"><feColorMatrix type="saturate" values=".78"/>
    <feComponentTransfer><feFuncR type="linear" slope=".9"/><feFuncG type="linear" slope=".9"/><feFuncB type="linear" slope=".9"/></feComponentTransfer></filter>
  <mask id="land" maskUnits="userSpaceOnUse" x="0" y="0" width="{W}" height="{H}">
    <rect width="{W}" height="{H}" fill="#fff"/><path d="{water_d}" fill="#000" fill-rule="evenodd"/></mask>
  <mask id="notsea" maskUnits="userSpaceOnUse" x="0" y="0" width="{W}" height="{H}">
    <rect width="{W}" height="{H}" fill="#fff"/><path d="{open_d}" fill="#000" fill-rule="evenodd"/></mask>
  {''.join(defs)}
</defs>
<image href="{base_image_uri()}" width="{W}" height="{H}" filter="url(#tone)"/>
<path d="M0 0H{W}V{H}H0Z{play_d}" fill="#0e1116" fill-opacity=".78" fill-rule="evenodd"/>
<g mask="url(#land)">{''.join(fills)}{''.join(glows)}</g>
<g mask="url(#notsea)">{''.join(strokes)}</g>
<g>{''.join(labels)}</g>
<text class="compass" x="{W - 26}" y="{H - 24}" text-anchor="end">N ↑</text>
</svg>'''

    html = f'''<!doctype html>
<html lang="de"><head><meta charset="utf-8">
<title>{escape(cfg["titel"])} · {escape(cfg["untertitel"])}</title>
<style>
:root {{ --bg:#0e1116; --panel:#151a21; --line:#262d38; --ink:#e9edf2; --mute:#98a2ae; }}
* {{ box-sizing:border-box; margin:0; }}
body {{ background:var(--bg); color:var(--ink); font:14px/1.45 "Segoe UI", system-ui, sans-serif; }}
.sheet {{ display:grid; grid-template-columns:{W}px 372px; gap:30px; padding:30px; width:max-content; }}
.map {{ width:{W}px; height:{H}px; border-radius:16px; overflow:hidden;
        box-shadow:0 0 0 1px var(--line), 0 24px 70px rgba(0,0,0,.55); }}
svg {{ display:block; }}
.zl {{ font:600 25px Bahnschrift, "Segoe UI", sans-serif; letter-spacing:.26em; text-anchor:middle;
       paint-order:stroke; stroke:#0b0e12; stroke-width:5px; stroke-opacity:.82; stroke-linejoin:round; }}
.zl.small {{ font-size:13px; letter-spacing:.2em; }}
.compass {{ font:600 13px Bahnschrift, sans-serif; fill:#c9d1da; letter-spacing:.1em; opacity:.8; }}
aside {{ display:flex; flex-direction:column; gap:9px; height:{H}px; }}
.kicker {{ font:600 11px/1 Bahnschrift, "Segoe UI", sans-serif; letter-spacing:.2em; text-transform:uppercase;
           color:var(--mute); }}
h1 {{ font:600 29px/1.08 Bahnschrift, "Segoe UI", sans-serif; margin-top:8px; }}
.sub {{ color:var(--mute); margin-bottom:4px; }}
.zone {{ display:grid; grid-template-columns:14px 1fr; gap:2px 12px; padding:9px 13px;
         background:var(--panel); border:1px solid var(--line); border-radius:11px; }}
.sw {{ width:14px; height:14px; border-radius:4px; margin-top:3px; grid-row:span 3; }}
.zone h2 {{ font:600 16px/1.25 Bahnschrift, "Segoe UI", sans-serif; display:flex; justify-content:space-between;
            align-items:baseline; gap:8px; }}
.share {{ font:400 12px "Segoe UI", sans-serif; color:var(--mute); white-space:nowrap; }}
.pois {{ font-size:13px; line-height:1.38; }}
.marks {{ font-size:11.5px; line-height:1.38; color:var(--mute); }}
.note {{ margin-top:auto; font-size:11.5px; line-height:1.4; color:var(--mute); border-top:1px solid var(--line); padding-top:12px; }}
</style></head>
<body><div class="sheet">
<div class="map">{svg}</div>
<aside>
  <div><p class="kicker">Eigener Realism-Server · Entwurf</p>
  <h1>{escape(cfg["titel"])}</h1>
  <p class="sub">{escape(cfg["untertitel"])} · Stand {escape(cfg["stand"])}</p></div>
  {''.join(legend)}
  <p class="note">{escape(cfg["wasserhinweis"])} Meer: {escape(sea_names)}.<br>
  Grenzen = nachgezeichnete POI-Umrisse · Prozent = Anteil an der Landfläche ohne Gewässer.</p>
</aside>
</div></body></html>'''
    OUT_HTML.write_text(html, encoding='utf8')
    print(f'Wrote {shown(OUT_HTML)} ({len(html) // 1024} KB)')
    for i, z in enumerate(zones, 1):
        print(f"  {z['name']:<11} {round(100 * int(((part == i) & land).sum()) / total):>3} %  "
              f"{', '.join(sorted(marks.get(i, [])))}")
    return cfg


def render():
    chrome = next((c for c in CHROME if c.exists()), None) or shutil.which('chrome')
    if not chrome:
        print('Chrome nicht gefunden: PNG übersprungen.', file=sys.stderr)
        return
    width, height = 30 + W + 30 + 372 + 30, 30 + H + 30
    with tempfile.TemporaryDirectory() as profile:
        subprocess.run([str(chrome), '--headless=new', '--disable-gpu', '--hide-scrollbars',
                        f'--user-data-dir={profile}', '--force-device-scale-factor=2',
                        f'--window-size={width},{height}', f'--screenshot={OUT_PNG}',
                        OUT_HTML.as_uri()], check=True, capture_output=True, timeout=120)
    print(f'Wrote {shown(OUT_PNG)}')


if __name__ == '__main__':
    build()
    if '--no-png' not in sys.argv:
        render()
