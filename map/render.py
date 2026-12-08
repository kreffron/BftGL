"""Render the 1812 Great Lakes campaign map from Natural Earth (public domain) data."""
import math, json, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
from shp import read_shp, read_dbf

D = __import__('os').environ.get('NEDATA', '/tmp/nedata/')
import sys
OUT_W = int(sys.argv[1]) if len(sys.argv) > 1 else 2880
TAG = sys.argv[2] if len(sys.argv) > 2 else ''
#          # final image width in px
SS = int(__import__("os").environ.get("SS", 2))                 # supersampling for vector drawing
DATA_BB = (-101, 32, -50, 55)

# ---------- Lambert conformal conic ----------
P1, P2, LAT0, LON0 = math.radians(40), math.radians(47), math.radians(43.5), math.radians(-76)
n = math.log(math.cos(P1) / math.cos(P2)) / math.log(math.tan(math.pi / 4 + P2 / 2) / math.tan(math.pi / 4 + P1 / 2))
F = math.cos(P1) * math.tan(math.pi / 4 + P1 / 2) ** n / n
R0 = F / math.tan(math.pi / 4 + LAT0 / 2) ** n
def lcc(lon, lat):
    la = math.radians(max(-89, min(89, lat)))
    r = F / math.tan(math.pi / 4 + la / 2) ** n
    t = n * (math.radians(lon) - LON0)
    return r * math.sin(t), R0 - r * math.cos(t)

# frame: west of the head of Lake Superior to Cape Breton, 37N to 50N
samples = [lcc(lo, la) for lo in np.linspace(-93, -59, 60) for la in (34, 50)] + [lcc(lo, la) for lo in (-93, -59) for la in np.linspace(34, 50, 40)]
xs = [p[0] for p in samples]; ys = [p[1] for p in samples]
XMIN, XMAX, YMIN, YMAX = min(xs), max(xs), min(ys), max(ys)
padx, pady = (XMAX - XMIN) * .015, (YMAX - YMIN) * .02
XMIN -= padx; XMAX += padx; YMIN -= pady; YMAX += pady
CROP = [float(v) for v in sys.argv[3:7]] if len(sys.argv) > 6 else None
if CROP:
    S0 = 2880 / (XMAX - XMIN)
    XMIN, XMAX, YMAX, YMIN = XMIN + CROP[0] / S0, XMIN + CROP[2] / S0, YMAX - CROP[1] / S0, YMAX - CROP[3] / S0
SCALE = OUT_W / (XMAX - XMIN)
OUT_H = int(round((YMAX - YMIN) * SCALE))
print('map size', OUT_W, OUT_H)
def px(lon, lat, s=1):
    x, y = lcc(lon, lat)
    return ((x - XMIN) * SCALE * s, (YMAX - y) * SCALE * s)

W2, H2 = OUT_W * SS, OUT_H * SS
def ring_xy(ring, s=SS):
    return [px(lo, la, s) for lo, la in ring]
def area(pts):
    a = 0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        a += x1 * y2 - x2 * y1
    return a / 2

# ---------- masks ----------
def poly_mask(shapes, min_area=0, size=(W2, H2)):
    im = Image.new('L', size, 0); d = ImageDraw.Draw(im)
    for _, st, parts in shapes:
        rings = [ring_xy(r) for r in parts]
        for pts in rings:
            if len(pts) < 3: continue
            a = area(pts)
            if a <= 0 and abs(a) >= min_area: d.polygon(pts, fill=255)   # shapefile outer rings are clockwise (negative in y-down? check below)
        for pts in rings:
            if len(pts) < 3: continue
            if area(pts) > 0: d.polygon(pts, fill=0)
    return im

land_sh = read_shp(D + 'ne_10m_land.shp', DATA_BB)
# figure out ring orientation convention after projection (y flipped): test the largest ring
big = max((r for _, _, p in land_sh for r in p), key=len)
ORIENT = 1 if area(ring_xy(big)) > 0 else -1
print('outer ring sign', ORIENT)
def poly_mask2(shapes, min_area=0, size=(W2, H2), fill=255, base=None):
    im = base if base is not None else Image.new('L', size, 0); d = ImageDraw.Draw(im)
    for _, st, parts in shapes:
        for r in parts:
            pts = ring_xy(r)
            if len(pts) < 3: continue
            a = area(pts) * ORIENT
            if a > 0 and a >= min_area: d.polygon(pts, fill=fill)
        for r in parts:
            pts = ring_xy(r)
            if len(pts) < 3: continue
            if area(pts) * ORIENT < 0: d.polygon(pts, fill=0)
    return im

land = poly_mask2(land_sh)
lakes_sh = read_shp(D + 'ne_10m_lakes.shp', DATA_BB) + read_shp(D + 'ne_10m_lakes_north_america.shp', DATA_BB)
lakes = poly_mask2(lakes_sh, min_area=60 * SS * SS)

# ---------- polities of 1812 ----------
adm = read_dbf(D + 'ne_10m_admin_1_states_provinces.dbf')
adm_sh = read_shp(D + 'ne_10m_admin_1_states_provinces.shp', DATA_BB)
POL = {
 'Ontario': 'UC', 'Québec': 'LC', 'New Brunswick': 'NB', 'Nova Scotia': 'NS', 'Prince Edward Island': 'PE', 'Newfoundland and Labrador': 'NF', 'Manitoba': 'RL', 'Nunavut': 'RL',
 'Maine': 'ME', 'Massachusetts': 'MA', 'New Hampshire': 'NH', 'Vermont': 'VT', 'New York': 'NY', 'Connecticut': 'CT', 'Rhode Island': 'RI', 'New Jersey': 'NJ', 'Pennsylvania': 'PA',
 'Delaware': 'DE', 'Maryland': 'MD', 'District of Columbia': 'MD', 'Virginia': 'VA', 'West Virginia': 'VA', 'Kentucky': 'KY', 'Tennessee': 'TN', 'North Carolina': 'NC', 'Ohio': 'OH',
 'Indiana': 'IN', 'Illinois': 'IL', 'Wisconsin': 'IL', 'Michigan': 'MI', 'Minnesota': 'IL', 'Iowa': 'MO', 'Missouri': 'MO', 'Arkansas': 'MO', 'North Dakota': 'MO', 'South Dakota': 'MO', 'Nebraska': 'MO', 'Kansas': 'MO', 'Oklahoma': 'MO',
 'South Carolina': 'SC', 'Georgia': 'GA', 'Alabama': 'AL', 'Mississippi': 'MS', 'Louisiana': 'MO', 'Texas': 'MO'}
KEYS = ['UC', 'LC', 'NB', 'NS', 'CB', 'PE', 'NF', 'RL', 'ME', 'MA', 'NH', 'VT', 'NY', 'CT', 'RI', 'NJ', 'PA', 'DE', 'MD', 'VA', 'KY', 'TN', 'NC', 'OH', 'IN', 'IL', 'MI', 'MO', 'SC', 'GA', 'AL', 'MS']
GB = {'UC', 'LC', 'NB', 'NS', 'CB', 'PE', 'NF', 'RL'}
COL = {'UC': '#d9877a', 'LC': '#e2a083', 'NB': '#d99a92', 'NS': '#e0a88e', 'CB': '#d48a80', 'PE': '#d99a92', 'NF': '#e0b39c', 'RL': '#e6c6a6',
       'ME': '#9db6cc', 'MA': '#9db6cc', 'NH': '#b8c5a4', 'VT': '#c9c08c', 'NY': '#a9bcd6', 'CT': '#c9c08c', 'RI': '#b8c5a4', 'NJ': '#c3b2c9', 'PA': '#c9c08c',
       'DE': '#a9bcd6', 'MD': '#b8c5a4', 'VA': '#a6b8c9', 'KY': '#c3b2c9', 'TN': '#b8c5a4', 'NC': '#c9c08c', 'OH': '#b8c5a4', 'IN': '#c9c3a6', 'IL': '#bfc7b8', 'MI': '#c3b2c9', 'MO': '#c9c9b4', 'SC': '#c3b2c9', 'GA': '#b8c5a4', 'AL': '#c9c08c', 'MS': '#bfc7b8'}
pid = Image.new('L', (W2, H2), 0); dp = ImageDraw.Draw(pid)
for i, st, parts in adm_sh:
    nm = adm[i]['name']; key = POL.get(nm)
    if not key: continue
    for r in parts:
        pts = ring_xy(r)
        if len(pts) < 3 or area(pts) * ORIENT <= 0: continue
        k = key
        if nm == 'Nova Scotia':
            cx = sum(p[0] for p in r) / len(r); cy = sum(p[1] for p in r) / len(r)
            if cx > -61.45 and cy > 45.55: k = 'CB'
        dp.polygon(pts, fill=KEYS.index(k) + 1)
# ---------- downsample masks ----------
def down(im, nearest=False):
    return im.resize((OUT_W, OUT_H), Image.NEAREST if nearest else Image.LANCZOS)
landA = np.asarray(down(land), dtype=np.float32) / 255
lakeA = np.asarray(down(lakes), dtype=np.float32) / 255
P = np.asarray(down(pid, True)).astype(np.int16)
# fill polity ids into land that admin polygons missed (small gaps): nearest polity
mask_missing = (P == 0)
if mask_missing.any():
    idx = ndimage.distance_transform_edt(mask_missing, return_distances=False, return_indices=True)
    P = P[idx[0], idx[1]]
waterA = np.clip(1 - landA + lakeA, 0, 1)   # 1 = water (ocean or lake)
landOnly = 1 - waterA
if TAG in ('', '_layers'):
    np.save('P.npy', P); np.save('land.npy', landOnly.astype(np.float16)); np.save('lake.npy', lakeA.astype(np.float16))

rng = np.random.default_rng(7)
def noise(scale, amp):
    small = rng.random((OUT_H // scale + 2, OUT_W // scale + 2)).astype(np.float32)
    im = Image.fromarray((small * 255).astype(np.uint8)).resize((OUT_W + scale * 2, OUT_H + scale * 2), Image.BICUBIC)
    return (np.asarray(im, dtype=np.float32)[:OUT_H, :OUT_W] / 255 - .5) * amp
def hexc(h): return np.array([int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16)], dtype=np.float32)

# ---------- paint ----------
paper = hexc('#eadfc4')
img = np.zeros((OUT_H, OUT_W, 3), np.float32) + paper
tex = noise(3, .05) + noise(17, .07) + noise(90, .09)
img *= (1 + tex)[..., None]
# polity washes and border bands
pcol = np.zeros((len(KEYS) + 1, 3), np.float32) + paper
for i, k in enumerate(KEYS): pcol[i + 1] = hexc(COL[k])
polC = pcol[P]
edge = np.zeros_like(P, dtype=bool)
edge[:, 1:] |= P[:, 1:] != P[:, :-1]; edge[1:, :] |= P[1:, :] != P[:-1, :]
dist = ndimage.distance_transform_edt(~edge)
band = np.clip(1 - dist / 18, 0, 1) ** 1.6
wash = .22 + .5 * band
img = img * (1 - wash[..., None] * landOnly[..., None]) + polC * (wash * landOnly)[..., None]
# water: ocean and lakes with water-lining (period engraving style)
water_col = hexc('#a9c0c4'); deep = hexc('#94afb6')
dW = ndimage.distance_transform_edt(waterA > .5)
wcol = water_col + (deep - water_col) * np.clip(dW / 120, 0, 1)[..., None]
wcol = wcol * (1 + noise(40, .05) + noise(6, .03))[..., None]
lines = np.zeros_like(dW)
for k in range(1, 7):
    d0 = k * 7.0
    lines = np.maximum(lines, np.clip(1 - np.abs(dW - d0) / .9, 0, 1) * (1 - k / 8))
wcol = wcol * (1 - .16 * lines[..., None])
img = img * (1 - waterA[..., None]) + wcol * waterA[..., None]
# shoreline: dark ink line with a soft shadow on the land side
shore = np.clip(1 - np.abs(dW - .5) / 1.1, 0, 1) * (waterA > 0.02)
dL = ndimage.distance_transform_edt(waterA < .5)
landshadow = np.clip(1 - dL / 6, 0, 1) * landOnly * .18
img *= (1 - landshadow)[..., None]
ink = hexc('#4a5a5c')
img = img * (1 - .85 * shore[..., None]) + ink * (.85 * shore[..., None])

im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))

# ---------- rivers (drawn at 2x, then merged) ----------
riv = Image.new('L', (W2, H2), 0); dr = ImageDraw.Draw(riv)
def draw_lines(shapes, recs, maxrank, wfun):
    for i, st, parts in shapes:
        r = recs[i]
        if r.get('featurecla', '').startswith('Lake'): continue
        sr = r.get('scalerank') or 12
        if sr > maxrank: continue
        w = max(1, int(round(wfun(sr) * SS)))
        for part in parts:
            pts = ring_xy(part)
            if len(pts) > 1: dr.line(pts, fill=255, width=w, joint='curve')
rv1 = read_dbf(D + 'ne_10m_rivers_lake_centerlines.dbf')
draw_lines(read_shp(D + 'ne_10m_rivers_lake_centerlines.shp', DATA_BB), rv1, 10, lambda s: max(.9, 3.4 - s * .28))
rv2 = read_dbf(D + 'ne_10m_rivers_north_america.dbf')
draw_lines(read_shp(D + 'ne_10m_rivers_north_america.shp', DATA_BB), rv2, 10, lambda s: max(.8, 2.6 - s * .2))
rivA = np.asarray(down(riv), dtype=np.float32) / 255 * landOnly
arr = np.asarray(im, dtype=np.float32)
rc = hexc('#6f93a3')
arr = arr * (1 - .9 * rivA[..., None]) + rc * (.9 * rivA[..., None])

# ---------- borders: international bold, internal fine ----------
gb = np.isin(P, [KEYS.index(k) + 1 for k in GB])
intl = np.zeros_like(edge)
intl[:, 1:] |= (gb[:, 1:] != gb[:, :-1]); intl[1:, :] |= (gb[1:, :] != gb[:-1, :])
ocean = (landA < .5) & (lakeA < .5)
intl &= (P > 0) & ~ocean
internal = edge & ~intl
# Maine was the District of Maine, part of Massachusetts: keep its line but lighter; nothing else merges here
di = ndimage.distance_transform_edt(~intl)
dint = ndimage.distance_transform_edt(~internal)
# dashed international line: modulate by a dash pattern along x+y (cheap approximation of a dash)
yy, xx = np.mgrid[0:OUT_H, 0:OUT_W]
dash = (((xx + yy) // 9) % 2 == 0)
intl_line = np.clip(1.8 - di, 0, 1) * (dash | (di < .6))
int_line = np.clip(.9 - dint, 0, 1) * ((((xx - yy) // 4) % 2) == 0) * .8
inkB = hexc('#6b2f24'); inkI = hexc('#6b5a40')
arr = arr * (1 - .9 * intl_line[..., None]) + inkB * (.9 * intl_line[..., None])
arr = arr * (1 - .55 * (int_line * landOnly)[..., None]) + inkI * (.55 * (int_line * landOnly)[..., None])
# international band glow on water (for the lake boundary)
glow = np.clip(1 - di / 5, 0, 1) * lakeA * .18
arr = arr * (1 - glow[..., None]) + hexc('#8a3a2a') * glow[..., None]

# ---------- hills (hachure glyphs) ----------
im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
dh = ImageDraw.Draw(im, 'RGBA')
HILLS = [  # (lat, lon, count, spread_deg)
 [(37.3, -81.3), (38.3, -80.0), (39.3, -79.0), (40.2, -78.2), (41.0, -77.0), (41.6, -75.8)], [(35.6, -83.5), (35.9, -82.6), (36.3, -81.7), (36.8, -81.0), (35.2, -84.0)], [(35.8, -85.2), (36.3, -84.6), (37.0, -83.8)], [(37.6, -79.6), (38.0, -79.2)],
 [(42.15, -74.3)], [(44.05, -74.2), (43.8, -74.6)], [(43.9, -72.9), (44.5, -72.6)], [(44.25, -71.35)],
 [(46.9, -72.2), (46.6, -74.0), (46.2, -75.5)], [(48.9, -65.8), (48.7, -67.0)], [(46.7, -89.6)], [(45.4, -78.4)], [(47.8, -84.4), (48.3, -87.5)]]
rr = random.Random(3)
for chain in HILLS:
    for la, lo in chain:
        for _ in range(26):
            a, b = la + rr.uniform(-.45, .45), lo + rr.uniform(-.6, .6)
            x, y = px(b, a)
            if not (0 < x < OUT_W and 0 < y < OUT_H) or waterA[int(y), int(x)] > .3: continue
            s = rr.uniform(5, 9)
            dh.arc([x - s, y - s * .7, x + s, y + s * .9], 200, 340, fill=(90, 74, 52, 170), width=2)
            for k in range(3):
                dh.line([x + s * .15 + k * 2.2, y - s * .35 + k * 1.2, x + s * .4 + k * 2.2, y + s * .25], fill=(90, 74, 52, 90), width=1)
# vignette + neatline
arr = np.asarray(im, dtype=np.float32)
vx = np.abs(xx / OUT_W - .5) * 2; vy = np.abs(yy / OUT_H - .5) * 2
vig = np.clip((np.maximum(vx, vy) - .82) / .18, 0, 1) ** 2 * .22
arr *= (1 - vig)[..., None]
out = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
out.save(f'great_lakes_1812{TAG}.jpg', quality=88, optimize=True)

json.dump({'w': OUT_W, 'h': OUT_H, 'xmin': XMIN, 'ymax': YMAX, 'scale': SCALE}, open(f'proj{TAG}.json', 'w'))
print('done')
