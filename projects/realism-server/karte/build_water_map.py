#!/usr/bin/env python3
"""Wasser-Ökosystem-Karte (Ozean, Küste, Brackwasser, Süßwasser) für den eigenen Realism-Server.

Liest zonen-wasser.json, die nachgezeichneten POI-Umrisse (data/map/regions.json), die
Kartenebenen (data/map/layers/base-clean.png, water.png) und für die blassen Landgrenzen
zonen-land.json. Schreibt:

  oekosysteme-wasser.html  eigenständige Seite: Karte mit Vektor-Zonen und Legende
  oekosysteme-wasser.png   Bild davon (2x), gerendert mit Chrome headless

Jede Wasserfläche bekommt die Zone des POI, in dem sie liegt. Schnitte teilen einen POI
entlang einer Linie (waagerecht: nord/süd, senkrecht: west/ost). Wasser außerhalb aller
POI-Umrisse bekommt die nächstgelegene Zone.

Aufruf:  python projects/realism-server/karte/build_water_map.py
Braucht: numpy, opencv-python, pillow und Google Chrome.
"""
import json
import shutil
import subprocess
import sys
import tempfile
from html import escape

import cv2
import numpy as np

from build_map import (CHROME, HERE, ROOT, H, S, W, base_image_uri, fill, lighten, shown,
                       smooth_partition, to_path, water_raster, zone_raster)

OUT_HTML = HERE / 'oekosysteme-wasser.html'
OUT_PNG = HERE / 'oekosysteme-wasser.png'


def load():
    cfg = json.loads((HERE / 'zonen-wasser.json').read_text(encoding='utf8'))
    land = json.loads((HERE / cfg['landzonen']).read_text(encoding='utf8'))
    data = json.loads((ROOT / 'data/map/regions.json').read_text(encoding='utf8'))
    return cfg, land, {r['id']: r for r in data['regions']}


def cut_mask(cut, side):
    """Eine Seite einer Schnittlinie (Original-Pixel). Die Linie wird bis zum Kartenrand verlängert."""
    pts = [(round(x * S), round(y * S)) for x, y in cut['linie']]
    if cut['richtung'] == 'senkrecht':          # von oben nach unten, Seiten west/ost
        west = [(0, 0), (pts[0][0], 0)] + pts + [(pts[-1][0], H * S), (0, H * S)]
        poly, first = west, side == 'west'
    else:                                       # von links nach rechts, Seiten nord/süd
        north = [(0, 0), (W * S, 0), (W * S, pts[-1][1])] + pts[::-1] + [(0, pts[0][1])]
        poly, first = north, side == 'nord'
    m = np.zeros((H * S, W * S), np.uint8)
    cv2.fillPoly(m, [np.array(poly, np.int32)], 1)
    return m if first else 1 - m


def water_zones(cfg, regions, water):
    """Zonen-Raster der Wasserfläche: 1..n Ökosysteme, n+1 ausgenommen (Oasen), 0 kein Wasser."""
    zones = cfg['zonen'] + [cfg['ausgenommen']]
    lab = np.zeros((H * S, W * S), np.uint8)
    for i, zone in enumerate(zones, 1):
        for part in zone['teile']:
            m = fill(regions[part['poi']]['shape']['points'])
            if 'schnitt' in part:
                m &= cut_mask(cfg['schnitte'][part['schnitt']], part['seite'])
            lab[(m == 1) & (lab == 0)] = i
    # Wasser außerhalb aller Umrisse (Ufer, Lücken an den Grenzlinien): die nächste Zone.
    dist = np.stack([cv2.distanceTransform((lab != i).astype(np.uint8), cv2.DIST_L2, 5)
                     for i in range(1, len(zones) + 1)])
    lab = np.where(lab == 0, (dist.argmin(0) + 1).astype(np.uint8), lab)
    part = smooth_partition(lab, len(zones), 1.0 * S)
    part[~water] = 0
    return part


def build():
    cfg, land_cfg, regions = load()
    zones = cfg['zonen']
    excl = cfg['ausgenommen']
    water, _ = water_raster()
    part = water_zones(cfg, regions, water)

    land_lab, sea = zone_raster(land_cfg, regions)
    land_part = smooth_partition(land_lab, len(land_cfg['zonen']), 1.4 * S)
    playable = cv2.dilate(((land_lab > 0) | (sea > 0)).astype(np.uint8),
                          cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (4 * S + 1, 4 * S + 1)))
    playable = cv2.GaussianBlur(playable.astype(np.float32), (0, 0), 2 * S) > 0.5

    counts = {i: int((part == i).sum()) for i in range(1, len(zones) + 2)}
    total = sum(counts[i] for i in range(1, len(zones) + 1))

    fills, strokes, labels, legend = [], [], [], []
    for i, z in enumerate(zones + [excl], 1):
        d = to_path(part == i, eps=0.7, min_area=S * S)
        color = z['farbe']
        is_excl = z is excl
        fills.append(f'<path d="{d}" fill="{color}" fill-opacity="{".9" if is_excl else ".86"}" '
                     f'fill-rule="evenodd"/>')
        strokes.append(f'<path d="{d}" fill="none" stroke="{lighten(color, .3)}" stroke-width=".7" '
                       f'stroke-opacity="{".5" if is_excl else ".9"}" stroke-linejoin="round"/>')
        if 'label' in z:
            labels.append(f'<text class="zl" x="{z["label"]["x"]}" y="{z["label"]["y"]}" '
                          f'fill="{lighten(color, .45)}">{escape(z["name"].upper())}</text>')
        pois = [p.get('anzeige') or regions[p['poi']]['name'] for p in z['teile']]
        share = '' if is_excl else f'<span class="share">{round(100 * counts[i] / total)} % Wasserfläche</span>'
        legend.append(
            f'<section class="zone{" excl" if is_excl else ""}"><span class="sw" style="background:{color}"></span>'
            f'<h2>{escape(z["name"])}{share}</h2>'
            f'<p class="pois">{escape(" · ".join(pois))}</p>'
            + (f'<p class="marks">{escape(z["text"])}</p>' if z.get('text') else '')
            + '</section>')

    # Blasse Landgrenzen und Landnamen zur Orientierung.
    land_lines, land_labels = [], []
    for i, z in enumerate(land_cfg['zonen'], 1):
        land_lines.append(f'<path d="{to_path(land_part == i, eps=1.0)}" fill="none" stroke="#e9edf2" '
                          f'stroke-width=".8" stroke-opacity=".28" stroke-dasharray="3 3"/>')
        land_labels.append(f'<text class="ll" x="{z["label"]["x"]}" y="{z["label"]["y"]}">'
                           f'{escape(z["name"].upper())}</text>')

    play_d = to_path(playable, eps=1.0)
    svg = f'''<svg viewBox="0 0 {W} {H}" width="{W}" height="{H}" xmlns="http://www.w3.org/2000/svg">
<defs>
  <filter id="tone"><feColorMatrix type="saturate" values=".45"/>
    <feComponentTransfer><feFuncR type="linear" slope=".72"/><feFuncG type="linear" slope=".72"/><feFuncB type="linear" slope=".72"/></feComponentTransfer></filter>
</defs>
<image href="{base_image_uri()}" width="{W}" height="{H}" filter="url(#tone)"/>
<rect width="{W}" height="{H}" fill="#0e1116" fill-opacity=".28"/>
<path d="M0 0H{W}V{H}H0Z{play_d}" fill="#0e1116" fill-opacity=".8" fill-rule="evenodd"/>
<g>{''.join(land_lines)}</g>
<g>{''.join(fills)}{''.join(strokes)}</g>
<g>{''.join(land_labels)}</g>
<g>{''.join(labels)}</g>
<text class="compass" x="{W - 26}" y="{H - 24}" text-anchor="end">N ↑</text>
</svg>'''

    cuts = ' '.join(c['notiz'] for c in cfg['schnitte'].values())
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
.zl {{ font:600 21px Bahnschrift, "Segoe UI", sans-serif; letter-spacing:.24em; text-anchor:middle;
       paint-order:stroke; stroke:#0b0e12; stroke-width:5px; stroke-opacity:.85; stroke-linejoin:round; }}
.ll {{ font:600 13px Bahnschrift, "Segoe UI", sans-serif; letter-spacing:.3em; text-anchor:middle;
       fill:#e9edf2; fill-opacity:.38; paint-order:stroke; stroke:#0b0e12; stroke-width:3px; stroke-opacity:.6; }}
.compass {{ font:600 13px Bahnschrift, sans-serif; fill:#c9d1da; letter-spacing:.1em; opacity:.8; }}
aside {{ display:flex; flex-direction:column; gap:9px; height:{H}px; }}
.kicker {{ font:600 11px/1 Bahnschrift, "Segoe UI", sans-serif; letter-spacing:.2em; text-transform:uppercase;
           color:var(--mute); }}
h1 {{ font:600 29px/1.08 Bahnschrift, "Segoe UI", sans-serif; margin-top:8px; }}
.sub {{ color:var(--mute); margin-bottom:4px; }}
.zone {{ display:grid; grid-template-columns:14px 1fr; gap:2px 12px; padding:9px 13px;
         background:var(--panel); border:1px solid var(--line); border-radius:11px; }}
.zone.excl {{ opacity:.8; }}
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
  <p class="note">{escape(cuts)}<br>
  Grenzen = nachgezeichnete POI-Umrisse · gestrichelt die Land-Ökosysteme · Prozent = Anteil an der Wasserfläche ohne die Oasen.</p>
</aside>
</div></body></html>'''
    OUT_HTML.write_text(html, encoding='utf8')
    print(f'Wrote {shown(OUT_HTML)} ({len(html) // 1024} KB)')
    for i, z in enumerate(zones, 1):
        print(f"  {z['name']:<12} {round(100 * counts[i] / total):>3} %")
    print(f"  {excl['name']}: {counts[len(zones) + 1] // (S * S)} px")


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
