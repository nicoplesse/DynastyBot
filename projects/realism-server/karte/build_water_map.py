#!/usr/bin/env python3
"""Wasser-Ökosystem-Karte (Ozean, Küste, Brackwasser, Süßwasser) für den eigenen Realism-Server.

Liest zonen-wasser.json, die nachgezeichneten POI-Umrisse (data/map/regions.json), die
Kartenebenen (data/map/layers/base-clean.png, water.png) und für die blassen Landgrenzen
zonen-land.json. Schreibt:

  oekosysteme-wasser.html  eigenständige Seite: Karte mit Vektor-Zonen und Legende
  oekosysteme-wasser.png   Bild davon (2x), gerendert mit Chrome headless

Jeder POI gehört ganz zu einem Wasser-Ökosystem: Eine Wasserfläche bekommt die Zone des POI,
in dem sie liegt, Wasser außerhalb aller POI-Umrisse die nächstgelegene Zone.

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
from PIL import Image

from build_map import (CHROME, HERE, ROOT, H, S, W, base_image_uri, fill, lighten, shown,
                       smooth_partition, to_path, water_raster, zone_raster)

OUT_HTML = HERE / 'oekosysteme-wasser.html'
OUT_PNG = HERE / 'oekosysteme-wasser.png'
DEPTHS = (4, 9, 16, 26, 40)   # Abstand zum Ufer in Kartenpixeln: ab hier wird das Wasser jeweils dunkler


def load():
    cfg = json.loads((HERE / 'zonen-wasser.json').read_text(encoding='utf8'))
    land = json.loads((HERE / cfg['landzonen']).read_text(encoding='utf8'))
    data = json.loads((ROOT / 'data/map/regions.json').read_text(encoding='utf8'))
    return cfg, land, {r['id']: r for r in data['regions']}


def water_mask():
    """Wasser der Karte, ohne die schwarzen POI-Grenzlinien, die die Grundkarte quer durchs Wasser zieht."""
    water, _ = water_raster()
    rgb = np.asarray(Image.open(ROOT / 'data/map/layers/base-clean.png').convert('RGB'))
    dark = cv2.resize((rgb.max(-1) < 40).astype(np.uint8), (W * S, H * S), interpolation=cv2.INTER_NEAREST)
    dark = cv2.dilate(dark, np.ones((3, 3), np.uint8)).astype(bool)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5 * S + 1, 5 * S + 1))
    closed = cv2.morphologyEx(water.astype(np.uint8), cv2.MORPH_CLOSE, k).astype(bool)
    return water | (closed & dark)


def zone_partition(zones, regions):
    """Ganze Karte in Zonen geteilt: POI-Umrisse, Lücken und Ränder bekommen die nächste Zone."""
    lab = np.zeros((H * S, W * S), np.uint8)
    for i, zone in enumerate(zones, 1):
        for part in zone['teile']:
            lab[(fill(regions[part['poi']]['shape']['points']) == 1) & (lab == 0)] = i
    dist = np.stack([cv2.distanceTransform((lab != i).astype(np.uint8), cv2.DIST_L2, 5)
                     for i in range(1, len(zones) + 1)])
    lab = np.where(lab == 0, (dist.argmin(0) + 1).astype(np.uint8), lab)
    return smooth_partition(lab, len(zones), 1.0 * S)


def build():
    cfg, land_cfg, regions = load()
    zones = cfg['zonen']
    excl = cfg['ausgenommen']
    allz = zones + [excl]
    water = water_mask()
    part = zone_partition(allz, regions)

    land_lab, sea = zone_raster(land_cfg, regions)
    land_part = smooth_partition(land_lab, len(land_cfg['zonen']), 1.4 * S)
    playable = cv2.dilate(((land_lab > 0) | (sea > 0)).astype(np.uint8),
                          cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (4 * S + 1, 4 * S + 1)))
    playable = cv2.GaussianBlur(playable.astype(np.float32), (0, 0), 2 * S) > 0.5

    counts = {i: int(((part == i) & water).sum()) for i in range(1, len(allz) + 1)}
    total = sum(counts[i] for i in range(1, len(zones) + 1))

    # Zonen als ganze Flächen: weich überblendet und erst durch die Wassermaske zugeschnitten.
    water_d = to_path(water, eps=0.6, min_area=S * S)
    zone_fills, labels, legend = [], [], []
    for i, z in enumerate(allz, 1):
        zone_fills.append(f'<path d="{to_path(part == i, eps=1.0)}" fill="{z["farbe"]}"/>')
        if 'label' in z:
            labels.append(f'<text class="zl" x="{z["label"]["x"]}" y="{z["label"]["y"]}" '
                          f'fill="{lighten(z["farbe"], .55)}">{escape(z["name"].upper())}</text>')
        pois = [regions[p['poi']]['name'] for p in z['teile']]
        is_excl = z is excl
        share = '' if is_excl else f'<span class="share">{round(100 * counts[i] / total)} %</span>'
        legend.append(
            f'<section class="zone{" excl" if is_excl else ""}" style="--c:{z["farbe"]}">'
            f'<span class="sw"></span><h2>{escape(z["name"])}{share}</h2>'
            f'<p class="desc">{escape(z["text"])}</p>'
            f'<p class="pois">{escape(" · ".join(pois))}</p></section>')

    # Tiefe: je weiter vom Ufer, desto dunkler; dazu feine Tiefenlinien.
    dist = cv2.distanceTransform(water.astype(np.uint8), cv2.DIST_L2, 5)
    shade, contours = [], []
    for k, t in enumerate(DEPTHS):
        d = to_path(dist > t * S, eps=1.0, min_area=(3 * S) ** 2)
        if not d:
            continue
        shade.append(f'<path d="{d}" fill="#04102a" fill-opacity=".16"/>')
        if k in (1, 3):
            contours.append(f'<path d="{d}" fill="none" stroke="#dff4ff" stroke-width=".5" stroke-opacity=".16"/>')

    # Blasse Landgrenzen und Landnamen zur Orientierung.
    land_lines, land_labels = [], []
    for i, z in enumerate(land_cfg['zonen'], 1):
        land_lines.append(f'<path d="{to_path(land_part == i, eps=1.0)}" fill="none" stroke="#e9edf2" '
                          f'stroke-width=".8" stroke-opacity=".22" stroke-dasharray="2 3"/>')
        land_labels.append(f'<text class="ll" x="{z["label"]["x"]}" y="{z["label"]["y"]}">'
                           f'{escape(z["name"].upper())}</text>')

    play_d = to_path(playable, eps=1.0)
    ocean = zones[0]['farbe']
    svg = f'''<svg viewBox="0 0 {W} {H}" width="{W}" height="{H}" xmlns="http://www.w3.org/2000/svg">
<defs>
  <filter id="tone"><feColorMatrix type="saturate" values=".35"/>
    <feComponentTransfer><feFuncR type="linear" slope=".62"/><feFuncG type="linear" slope=".64"/><feFuncB type="linear" slope=".7"/></feComponentTransfer></filter>
  <filter id="soft" x="-2%" y="-2%" width="104%" height="104%"><feGaussianBlur stdDeviation="2.4"/></filter>
  <filter id="deep" x="-2%" y="-2%" width="104%" height="104%"><feGaussianBlur stdDeviation="3.2"/></filter>
  <filter id="glow" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.6"/></filter>
  <mask id="water" maskUnits="userSpaceOnUse" x="0" y="0" width="{W}" height="{H}">
    <path d="{water_d}" fill="#fff" fill-rule="evenodd"/></mask>
  <radialGradient id="vignette" cx="50%" cy="45%" r="75%">
    <stop offset="60%" stop-color="#0e1116" stop-opacity="0"/><stop offset="100%" stop-color="#0e1116" stop-opacity=".55"/></radialGradient>
</defs>
<image href="{base_image_uri()}" width="{W}" height="{H}" filter="url(#tone)"/>
<path d="M0 0H{W}V{H}H0Z{play_d}" fill="#0e1116" fill-opacity=".82" fill-rule="evenodd"/>
<g>{''.join(land_lines)}</g>
<path d="{water_d}" fill="none" stroke="#9fe7ff" stroke-width="3" stroke-opacity=".18" filter="url(#glow)"/>
<g mask="url(#water)">
  <rect width="{W}" height="{H}" fill="{ocean}"/>
  <g filter="url(#soft)">{''.join(zone_fills)}</g>
  <g filter="url(#deep)">{''.join(shade)}</g>
  <g>{''.join(contours)}</g>
</g>
<path d="{water_d}" fill="none" stroke="#eefaff" stroke-width=".55" stroke-opacity=".55" stroke-linejoin="round"/>
<rect width="{W}" height="{H}" fill="url(#vignette)"/>
<g>{''.join(land_labels)}</g>
<g>{''.join(labels)}</g>
<text class="compass" x="{W - 26}" y="{H - 24}" text-anchor="end">N ↑</text>
</svg>'''

    html = f'''<!doctype html>
<html lang="de"><head><meta charset="utf-8">
<title>{escape(cfg["titel"])} · {escape(cfg["untertitel"])}</title>
<style>
:root {{ --bg:#0b0f15; --panel:#121821; --line:#222b37; --ink:#e9edf2; --mute:#8e99a6; }}
* {{ box-sizing:border-box; margin:0; }}
body {{ background:var(--bg); color:var(--ink); font:14px/1.45 "Segoe UI", system-ui, sans-serif; }}
.sheet {{ display:grid; grid-template-columns:{W}px 372px; gap:30px; padding:30px; width:max-content;
          background:radial-gradient(120% 90% at 30% 20%, #111a26 0%, var(--bg) 60%); }}
.map {{ width:{W}px; height:{H}px; border-radius:16px; overflow:hidden;
        box-shadow:0 0 0 1px var(--line), 0 24px 70px rgba(0,0,0,.6); }}
svg {{ display:block; }}
.zl {{ font:600 21px Bahnschrift, "Segoe UI", sans-serif; letter-spacing:.28em; text-anchor:middle;
       paint-order:stroke; stroke:#071020; stroke-width:5px; stroke-opacity:.8; stroke-linejoin:round; }}
.ll {{ font:600 12px Bahnschrift, "Segoe UI", sans-serif; letter-spacing:.34em; text-anchor:middle;
       fill:#e9edf2; fill-opacity:.32; paint-order:stroke; stroke:#0b0e12; stroke-width:3px; stroke-opacity:.5; }}
.compass {{ font:600 13px Bahnschrift, sans-serif; fill:#c9d1da; letter-spacing:.1em; opacity:.8; }}
aside {{ display:flex; flex-direction:column; gap:10px; height:{H}px; }}
.kicker {{ font:600 11px/1 Bahnschrift, "Segoe UI", sans-serif; letter-spacing:.2em; text-transform:uppercase;
           color:var(--mute); }}
h1 {{ font:600 29px/1.08 Bahnschrift, "Segoe UI", sans-serif; margin-top:8px; }}
.sub {{ color:var(--mute); margin-bottom:6px; }}
.zone {{ position:relative; display:grid; grid-template-columns:14px 1fr; gap:3px 12px; padding:11px 14px 11px 13px;
         background:linear-gradient(90deg, color-mix(in srgb, var(--c) 14%, var(--panel)) 0%, var(--panel) 55%);
         border:1px solid var(--line); border-left:3px solid var(--c); border-radius:11px; }}
.zone.excl {{ opacity:.75; }}
.sw {{ width:14px; height:14px; border-radius:50%; margin-top:3px; grid-row:span 3; background:var(--c);
       box-shadow:0 0 0 3px color-mix(in srgb, var(--c) 25%, transparent), 0 0 12px color-mix(in srgb, var(--c) 60%, transparent); }}
.zone h2 {{ font:600 17px/1.2 Bahnschrift, "Segoe UI", sans-serif; display:flex; justify-content:space-between;
            align-items:baseline; gap:8px; }}
.share {{ font:600 15px Bahnschrift, "Segoe UI", sans-serif; color:color-mix(in srgb, var(--c) 70%, white); }}
.desc {{ font-size:12.5px; line-height:1.38; color:#c8d0d9; }}
.pois {{ font-size:11.5px; line-height:1.4; color:var(--mute); }}
.note {{ margin-top:auto; font-size:11.5px; line-height:1.45; color:var(--mute); border-top:1px solid var(--line); padding-top:12px; }}
</style></head>
<body><div class="sheet">
<div class="map">{svg}</div>
<aside>
  <div><p class="kicker">Eigener Realism-Server · Entwurf</p>
  <h1>{escape(cfg["titel"])}</h1>
  <p class="sub">{escape(cfg["untertitel"])} · Stand {escape(cfg["stand"])}</p></div>
  {''.join(legend)}
  <p class="note">Jedes Gebiet gehört ganz zu einem Wasser-Ökosystem. Dunklere Töne = tieferes, offenes Wasser.<br>
  Grenzen = nachgezeichnete POI-Umrisse · gestrichelt die Land-Ökosysteme · Prozent = Anteil an der Wasserfläche ohne die Oasen.</p>
</aside>
</div></body></html>'''
    OUT_HTML.write_text(html, encoding='utf8')
    print(f'Wrote {shown(OUT_HTML)} ({len(html) // 1024} KB)')
    for i, z in enumerate(zones, 1):
        print(f"  {z['name']:<12} {round(100 * counts[i] / total):>3} %")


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
