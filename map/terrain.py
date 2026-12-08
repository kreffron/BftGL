"""Per-settlement battlefield terrain from Natural Earth data plus hand-placed landforms.
Writes terrain.json: {sid: {...}} used by gen_campdata.py.

Local frame: metres, x east, y south, origin at the settlement's battle anchor.
"""
import math, json, base64, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from shp import read_shp, read_dbf
import proj
from campaign_data import S as SETS

D = '/tmp/nedata/'
BB = (-96, 32, -57, 52)
PX = proj.make(2880)

# ---------------- source geometry ----------------
def rings(path):
    out = []
    for i, st, parts in read_shp(path, BB):
        for p in parts:
            a = np.array(p)
            if len(a) < 3: continue
            x, y = a[:, 0], a[:, 1]
            ar = .5 * np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y)
            out.append((i, a, ar < 0, (x.min(), y.min(), x.max(), y.max())))
    return out
LAND = rings(D + 'ne_10m_land.shp')
LAKES = rings(D + 'ne_10m_lakes.shp') + rings(D + 'ne_10m_lakes_north_america.shp')
lkn = read_dbf(D + 'ne_10m_lakes.dbf'); lkn2 = read_dbf(D + 'ne_10m_lakes_north_america.dbf')

# rivers: (name, width_m or 0 for stream, class) ; classes: big (impassable water), mid (water with fords), stream (fordable creek)
BIGW = {'Niagara': 550, 'St. Clair': 750, 'Saint Lawrence': 1800, 'Ohio': 500, 'Mississippi': 900, 'Missouri': 400, 'Hudson': 900,
        'Ottawa': 700, 'R. des Outaouais': 700, 'Potomac': 500, 'Delaware': 400, 'Richelieu': 330, 'Connecticut': 280, 'Tennessee': 380,
        'Arkansas': 300, 'Allegheny': 260, 'Monongahela': 230, 'Saguenay': 1000, 'Detroit': 900, "Saint Mary's": 500, 'Susquehanna': 550,
        'Saint John': 400, 'Savannah': 250, 'Alabama': 250}
MIDW = {'Wabash': 140, 'Cumberland': 180, 'Illinois': 180, 'Kentucky': 110, 'Scioto': 80, 'Muskingum': 110, 'Mohawk': 110, 'Genesee': 80,
        'Maumee': 150, 'Grand': 90, 'Kanawha': 180, 'James': 200, 'Roanoke': 140, 'Holston': 120, 'Chattahoochee': 140, 'Tombigbee': 140,
        'Wisconsin': 200, 'Fox': 90, 'Rock': 110, 'Des Moines': 140, 'Saginaw': 140, 'Thames': 70, 'Shenandoah': 90, 'Rappahannock': 100,
        'Kennebec': 200, 'Penobscot': 250, 'Merrimack': 140, 'Gatineau': 200, 'St.-Maurice': 250, 'Chaudière': 120, 'Sandusky': 60,
        'Great Miami': 80, 'St. Joseph': 70, 'Kalamazoo': 60, 'Osage': 120, 'Kaskaskia': 60, 'Cuyahoga': 50, 'Tippecanoe': 60,
        'Clinch': 90, 'French Broad': 110, 'Oostanaula': 90, 'Etowah': 80, 'Licking': 70, 'Big Sandy': 100, 'Green': 100,
        'Yadkin': 120, 'Catawba': 110, 'Neuse': 90, 'Tar': 80, 'Cape Fear': 120, 'Rideau': 80, 'Trent': 90, 'Yamaska': 70,
        'Saint-François': 120, 'Juniata': 90, 'Lehigh': 80, 'Schuylkill': 90, 'Passaic': 60, 'Housatonic': 60, 'Winooski': 60,
        'Raisin': 40, 'Huron': 40, 'Rouge': 40, 'Miami': 120, 'Moira': 50, 'Saugeen': 70, 'Maitland': 60, 'Severn': 70}
RIV = []
for f in ['ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_north_america']:
    rec = read_dbf(D + f + '.dbf')
    for i, st, parts in read_shp(D + f + '.shp', BB):
        r = rec[i]
        if r.get('featurecla', '').startswith('Lake'): continue
        nm = (r.get('name') or '').strip(); sr = r.get('scalerank') or 12
        if nm in BIGW: cls, w = 'big', BIGW[nm]
        elif nm in MIDW: cls, w = 'mid', MIDW[nm]
        elif sr <= 9: cls, w = 'mid', 110
        elif sr <= 11: cls, w = 'stream', 0
        else: cls, w = 'brook', 0
        for p in parts:
            a = np.array(p)
            if len(a) > 1: RIV.append((nm, cls, w, a, (a[:, 0].min(), a[:, 1].min(), a[:, 0].max(), a[:, 1].max())))
# rivers Natural Earth lacks at this scale
MANUAL = [('Detroit', 'big', 900, [(-82.93, 42.345), (-82.99, 42.34), (-83.04, 42.325), (-83.08, 42.305), (-83.11, 42.28), (-83.13, 42.24), (-83.135, 42.19), (-83.125, 42.13), (-83.12, 42.08), (-83.14, 42.03)]),
          ('Raisin', 'mid', 45, [(-83.62, 41.98), (-83.52, 41.93), (-83.44, 41.915), (-83.38, 41.905), (-83.33, 41.9)]),
          ('Thames', 'mid', 70, [(-81.25, 42.98), (-81.6, 42.75), (-81.86, 42.6), (-81.95, 42.56), (-82.05, 42.52), (-82.18, 42.43), (-82.35, 42.37), (-82.45, 42.33)]),
          ('Tippecanoe', 'mid', 55, [(-86.70, 40.60), (-86.80, 40.52), (-86.85, 40.48), (-86.89, 40.47)]),
          ('Wabash', 'mid', 140, [(-86.6, 40.6), (-86.80, 40.47), (-86.89, 40.45), (-86.95, 40.42), (-87.2, 40.3), (-87.4, 40.1)]),
          ('Chippawa Creek', 'mid', 60, [(-79.3, 43.06), (-79.15, 43.05), (-79.06, 43.055)]),
          ('Maumee', 'mid', 150, [(-84.4, 41.29), (-83.9, 41.4), (-83.65, 41.55), (-83.55, 41.62), (-83.47, 41.69)]),
          ('Sandusky', 'mid', 60, [(-83.25, 40.85), (-83.17, 41.2), (-83.12, 41.35), (-83.05, 41.42)]),
          ('Chateauguay', 'mid', 70, [(-74.0, 45.0), (-73.85, 45.17), (-73.75, 45.32)]),
          ]
for nm, cls, w, pts in MANUAL:
    a = np.array(pts); RIV.append((nm, cls, w, a, (a[:, 0].min(), a[:, 1].min(), a[:, 0].max(), a[:, 1].max())))

# ---------------- landforms ----------------
# ridges: polyline (lon,lat), height in game units (~metres), name; the high side is to the right of travel
RIDGES = [
 ('The escarpment', 70, [(-81.66, 45.25), (-81.4, 45.0), (-81.05, 44.62), (-80.6, 44.5), (-80.3, 44.45), (-80.1, 44.1), (-80.0, 43.85), (-79.96, 43.64),
   (-79.89, 43.5), (-79.9, 43.33), (-79.95, 43.27), (-79.87, 43.245), (-79.7, 43.225), (-79.56, 43.19), (-79.4, 43.165), (-79.24, 43.135), (-79.1, 43.15),
   (-79.052, 43.153), (-79.03, 43.158), (-78.85, 43.165), (-78.69, 43.17), (-78.4, 43.18), (-78.0, 43.17), (-77.6, 43.14), (-77.2, 43.12), (-76.9, 43.1)]),
 ('Cap Diamant', 75, [(-71.21, 46.812), (-71.23, 46.800), (-71.26, 46.785), (-71.30, 46.765)]),
 ('Coteau Sainte-Geneviève', 35, [(-71.27, 46.795), (-71.23, 46.808), (-71.21, 46.812)]),
 ('Burlington Heights', 25, [(-79.93, 43.28), (-79.89, 43.275), (-79.87, 43.27)]),
 ('Chickasaw Bluffs', 45, [(-90.08, 35.05), (-90.06, 35.15), (-90.05, 35.25)]),
 ('Ohio bluffs', 60, [(-84.6, 39.08), (-84.51, 39.105), (-84.42, 39.11)]),
 ('Allegheny Front', 120, [(-78.0, 41.4), (-78.2, 41.0), (-78.45, 40.6), (-78.7, 40.2), (-78.9, 39.8), (-79.1, 39.5), (-79.4, 39.1)]),
 ('Blue Ridge', 140, [(-77.6, 39.5), (-78.0, 39.0), (-78.5, 38.3), (-79.0, 37.8), (-79.6, 37.3), (-80.3, 36.8), (-81.0, 36.4), (-81.8, 36.0), (-82.6, 35.6), (-83.5, 35.2)]),
]
# hills: (lon, lat, radius m, height, name)
HILLS = [(-73.587, 45.506, 900, 70, 'Mount Royal'), (-79.04, 43.255, 400, 8, None), (-71.215, 46.808, 420, 30, 'Citadel hill'),
         (-80.0, 40.44, 700, 40, 'Grant\'s Hill'), (-77.03, 38.89, 400, 15, None), (-73.47, 44.69, 500, 15, None),
         (-84.5, 38.04, 700, 20, None), (-79.96, 40.43, 900, 60, 'Mount Washington'), (-71.06, 42.36, 400, 20, 'Beacon Hill'),
         (-71.06, 42.376, 300, 20, 'Breed\'s Hill'), (-76.47, 44.23, 350, 18, 'Point Henry'), (-75.9, 43.95, 300, 6, None)]
# relief: (lon, lat, radius km, roughness 0..1)  (0.3 is the default rolling country)
RELIEF = [(-79.5, 38.6, 160, .95), (-80.5, 37.5, 150, .95), (-82.5, 36.0, 150, .95), (-83.6, 35.6, 80, 1.0), (-84.6, 35.9, 90, .75),
          (-78.6, 40.6, 130, .85), (-77.0, 41.4, 120, .7), (-81.0, 39.4, 120, .65), (-82.8, 38.0, 100, .7), (-85.3, 36.6, 120, .55),
          (-74.3, 44.0, 90, .9), (-74.3, 42.2, 50, .8), (-72.8, 44.1, 90, .8), (-71.4, 44.2, 70, .95), (-72.6, 46.9, 220, .75),
          (-78.4, 45.4, 140, .7), (-80.2, 46.6, 220, .65), (-89.6, 46.7, 80, .6), (-87.5, 48.3, 120, .7), (-84.4, 47.8, 130, .7),
          (-67.0, 48.8, 120, .8), (-91.0, 37.3, 160, .6), (-92.6, 36.0, 150, .65), (-84.5, 38.1, 60, .38), (-90.8, 43.0, 120, .55),
          (-76.3, 42.6, 90, .5), (-75.3, 42.3, 120, .65)]
FLAT = [(-83.9, 41.25, 75, .05), (-87.3, 41.2, 60, .05), (-89.0, 40.3, 200, .08), (-88.0, 41.9, 80, .08), (-76.45, 36.6, 120, .05),
        (-76.6, 37.6, 120, .1), (-73.6, 45.4, 90, .07), (-72.5, 46.2, 70, .1), (-82.4, 42.4, 70, .05), (-83.9, 43.4, 70, .07),
        (-90.4, 38.9, 60, .1), (-86.5, 40.4, 90, .1), (-84.8, 40.3, 80, .12), (-78.6, 43.1, 50, .12), (-80.3, 42.8, 60, .12),
        (-75.5, 39.5, 90, .07), (-89.9, 35.5, 120, .05), (-83.4, 42.25, 50, .07)]
# wetlands: (lon, lat, radius km, wetness 0..1, name, drained by year)
WET = [(-83.9, 41.25, 70, 1.0, 'Black Swamp', 1870), (-87.3, 41.2, 55, .9, 'Kankakee marsh', 1905), (-76.45, 36.6, 30, 1.0, 'Dismal Swamp', 2000),
       (-76.75, 43.0, 12, .8, 'Montezuma marsh', 1910), (-82.5, 42.35, 18, .8, 'St. Clair marshes', 1900), (-80.3, 42.6, 12, .7, 'Long Point marsh', 2000),
       (-79.58, 44.05, 9, .8, 'Holland marsh', 1930), (-82.95, 41.45, 18, .7, 'Sandusky marshes', 1900), (-84.0, 43.45, 45, .5, 'Saginaw lowlands', 1890),
       (-82.05, 42.52, 10, .55, None, 1880), (-83.4, 41.9, 8, .5, None, 1880), (-86.88, 40.47, 6, .5, None, 1880), (-73.85, 45.17, 10, .5, None, 1880),
       (-90.1, 38.75, 25, .5, 'American Bottom', 1910), (-89.6, 37.1, 40, .5, None, 1900), (-75.95, 44.05, 10, .45, None, 1900)]
# open country: (lon, lat, radius km, forest cover 0..1)
OPEN = [(-89.0, 40.3, 220, .25), (-88.3, 41.5, 110, .3), (-91.5, 41.5, 220, .3), (-93.0, 39.5, 200, .35), (-87.6, 40.4, 90, .4),
        (-83.3, 40.2, 50, .5), (-84.5, 38.1, 60, .55), (-89.5, 43.0, 120, .45), (-85.3, 42.1, 60, .55), (-92.0, 38.5, 120, .45)]

HINT = {'ftniagara': 'w', 'ftgeorge': 'e', 'queenston': 'e', 'lewiston': 'w', 'fterie': 'e', 'buffalo': 'w', 'detroit': 's', 'amherstburg': 'w',
        'brownstown': 'e', 'cincinnati': 's', 'louisville': 'n', 'jeffersonville': 's', 'stlouis': 'e', 'stegenevieve': 'e', 'capegirardeau': 'e',
        'newmadrid': 'e', 'memphis': 'w', 'wheeling': 'w', 'henderson': 'n', 'montreal': 'e', 'quebec': 'e', 'troisrivieres': 's',
        'kingston': 's', 'prescott': 's', 'cornwall': 's', 'ogdensburg': 'n', 'kahnawake': 'n', 'coteau': 's', 'sackets': 'w', 'oswego': 'n',
        'york': 's', 'plattsburgh': 'e', 'burlingtonvt': 'w', 'albany': 'e', 'newyork': 's', 'philadelphia': 'e', 'baltimore': 's', 'washington': 's',
        'boston': 'e', 'halifax': 'e', 'saintjohn': 's', 'presqueisle': 'n', 'cleveland': 'n', 'sault': 's', 'milwaukee': 'e', 'fortdearborn': 'e',
        'burlington': 'n', 'ftwilliam': 'e', 'greenbay': 'n', 'portsmouth': 'e', 'portland': 'e', 'charlottetown': 's', 'norfolk': 'n', 'wilmington': 'w',
        'newbern': 'e', 'richmond': 's', 'petersburg': 'n', 'nashville': 'n', 'knoxville': 's', 'littlerock': 'n', 'arkpost': 'e', 'harrisburg': 'w',
        'trenton': 'w', 'newburgh': 'e', 'hartford': 'e', 'providence': 's', 'castine': 's', 'eastport': 'e', 'fredericton': 'n', 'annapolis': 'n',
        'longpoint': 's', 'oswego': 'n', 'chateauguay': 'n', 'lacolle': 'e', 'stjohns': 'e', 'chambly': 'e', 'kamouraska': 'n', 'miramichi': 'n'}
HV = {'n': (0, -1), 's': (0, 1), 'e': (1, 0), 'w': (-1, 0)}

def settle_year(sid, lat, lon, kind0):
    """When the land around a place began to be cleared by farmers."""
    if lon > -71.5 or (lon > -74.5 and lat < 42.8) or (lat > 45.2 and lon > -74.6 and lat < 47.2): y = 1700   # seaboard, Hudson, St. Lawrence seigneuries
    elif lon > -78.5 and lat < 41.5: y = 1745                       # Pennsylvania, Virginia piedmont
    elif lon > -77 and lat < 44: y = 1770                           # upstate New York east
    elif lat < 39.3 and lon > -87: y = 1790                         # Kentucky, Tennessee, upper South
    elif lat < 45 and lon > -80.5: y = 1798                         # Upper Canada front, western New York, Ohio valley
    elif lat < 41.2 and lon > -85: y = 1805                         # Ohio interior
    elif lat < 41.8 and lon > -88: y = 1820                         # Indiana, southern Illinois
    elif lat < 43.5: y = 1832                                       # Michigan, northern Illinois, Wisconsin
    else: y = 1865                                                  # north woods
    if kind0 == 'city': y = min(y, 1720)
    elif kind0 == 'town': y = min(y, y - 15)
    return y

# ---------------- helpers ----------------
def local(lat0, lon0):
    kx = 111320 * math.cos(math.radians(lat0)); ky = 110574
    return lambda a: np.stack([(a[:, 0] - lon0) * kx, -(a[:, 1] - lat0) * ky], 1)

def gauss_sum(lon, lat, lst, base):
    v, wt = base, 1.0
    for item in lst:
        lo, la, r = item[0], item[1], item[2]
        d = math.hypot((lon - lo) * 81, (lat - la) * 111)
        w = math.exp(-(d / r) ** 2)
        if w > .02: v = v * (1 - w) + item[3] * w
    return v

HALF = 6000; CELL = 50; N = 2 * HALF // CELL
def raster(lat, lon):
    L = local(lat, lon)
    win = (lon - .12, lat - .09, lon + .12, lat + .09)
    hit = lambda bb: not (bb[2] < win[0] or bb[0] > win[2] or bb[3] < win[1] or bb[1] > win[3])
    im = Image.new('L', (N, N), 0); d = ImageDraw.Draw(im)
    tp = lambda a: [tuple(p) for p in ((L(a) + HALF) / CELL)]
    for i, a, outer, bb in LAND:
        if hit(bb) and outer: d.polygon(tp(a), fill=1)
    for i, a, outer, bb in LAND:
        if hit(bb) and not outer: d.polygon(tp(a), fill=0)
    for i, a, outer, bb in LAKES:
        if hit(bb) and outer: d.polygon(tp(a), fill=0)
    for i, a, outer, bb in LAKES:
        if hit(bb) and not outer: d.polygon(tp(a), fill=1)
    names = set()
    for nm, cls, w, a, bb in RIV:
        if cls == 'big' and hit(bb):
            pts = tp(a); d.line(pts, fill=0, width=max(1, int(round(w / CELL)))); names.add(nm)
            for p in pts: r = w / CELL / 2; d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=0)
    return np.array(im, dtype=np.uint8), L

def clip_line(P, lim):
    """split a polyline (metres) into pieces inside the square |x|,|y|<lim, resampled every ~90 m"""
    out, cur = [], []
    for k in range(len(P) - 1):
        a, b = P[k], P[k + 1]; n = max(1, int(np.hypot(*(b - a)) / 90))
        for t in range(n):
            p = a + (b - a) * t / n
            if abs(p[0]) < lim and abs(p[1]) < lim: cur.append([round(float(p[0])), round(float(p[1]))])
            elif cur:
                if len(cur) > 2: out.append(cur)
                cur = []
    if len(cur) > 2: out.append(cur)
    return out

def seg_dist(p, P):
    best, bp = 1e18, None
    for k in range(len(P) - 1):
        a, b = P[k], P[k + 1]; ab = b - a; t = np.clip(np.dot(p - a, ab) / max(1e-9, np.dot(ab, ab)), 0, 1); q = a + ab * t
        dd = np.hypot(*(p - q))
        if dd < best: best, bp = dd, q
    return best, bp

OUTR = 2600; OC = 100; ON = 2 * OUTR // OC
def build(s, ports):
    sid, name, lat, lon, owner, kind = s[:6]
    m, L = raster(lat, lon)
    water = m == 0
    shift = np.zeros(2); c = N // 2
    port = sid in ports
    if sid in HINT:
        hv = np.array(HV[HINT[sid]], float); k = int(250 / CELL)
        # land cells whose neighbour a little way toward the hint is water: a shore facing that way
        ys, xs = np.nonzero(~water)
        ok = []
        for y, x in zip(ys, xs):
            yy, xx = int(y + hv[1] * k), int(x + hv[0] * k)
            if 0 <= yy < N and 0 <= xx < N and water[yy, xx]: ok.append((x, y))
        if ok:
            a = np.array(ok, float) - c; dd = np.hypot(a[:, 0], a[:, 1]); b = a[np.argmin(dd)] * CELL
            if dd.min() * CELL < 5000: shift = hv * 380 - b
    elif water[c, c]:
        dl, ind = ndimage.distance_transform_edt(water, return_indices=True)
        ly, lx = ind[0][c, c], ind[1][c, c]; u = np.array([lx - c, ly - c], float); dist = np.hypot(*u) * CELL
        if dist < 4000:
            u /= max(1e-9, np.hypot(*u)); shift = -u * (dist + 420)
    else:
        dw, ind = ndimage.distance_transform_edt(~water, return_indices=True)
        wy, wx = ind[0][c, c], ind[1][c, c]; u = np.array([wx - c, wy - c], float); dist = np.hypot(*u) * CELL
        if dist < (3600 if port else 1500) and dist > 0:
            u /= np.hypot(*u); shift = u * (420 - dist)
    mids, streams, rnames = [], [], []
    if not shift.any():
        # a town on a smaller river sits on its bank
        best = None
        for nm, cls, w, a, bb in RIV:
            if cls in ('mid', 'stream') and bb[0] < lon + .05 and bb[2] > lon - .05 and bb[1] < lat + .04 and bb[3] > lat - .04:
                dd, q = seg_dist(np.zeros(2), L(a))
                if dd < 1600 and (best is None or dd < best[0]): best = (dd, q, w)
        if best and best[0] > 1:
            u = best[1] / best[0]; shift = u * ((best[2] / 2 + 160 if best[2] else 200) - best[0])
    # sample the shifted water mask on the output grid (rows = y south, cols = x east)
    g = np.zeros((ON, ON), bool)
    for j in range(ON):
        for i in range(ON):
            x = -OUTR + (i + .5) * OC - shift[0]; y = -OUTR + (j + .5) * OC - shift[1]
            ii, jj = int((x + HALF) / CELL), int((y + HALF) / CELL)
            g[j, i] = water[jj, ii] if 0 <= ii < N and 0 <= jj < N else False
    if g[ON // 2, ON // 2] and g[ON // 2 - 15:ON // 2 + 15, ON // 2 - 15:ON // 2 + 15].all():
        jj, ii = np.mgrid[0:ON, 0:ON]; x = (ii + .5) * OC - OUTR; y = (jj + .5) * OC - OUTR; q = np.arctan2(y, x)
        g &= ((x / 1700) ** 2 + (y / 1150) ** 2) * (1 + .12 * np.sin(3 * q + 1) + .06 * np.sin(7 * q)) > 1
    wfrac = g.mean()
    wb = None
    if g.any():
        bits = np.packbits(g.flatten()); wb = base64.b64encode(bits.tobytes()).decode()
    # rivers that are not part of the mask
    for nm, cls, w, a, bb in RIV:
        if cls == 'big': continue
        if not (bb[0] < lon + .05 and bb[2] > lon - .05 and bb[1] < lat + .04 and bb[3] > lat - .04): continue
        P = L(a) + shift
        pieces = clip_line(P, OUTR + 200)
        if cls == 'brook' and seg_dist(np.zeros(2), P)[0] > 700: continue
        for pc in pieces:
            if cls == 'mid': mids.append({'w': w, 'p': pc, 'n': nm})
            else: streams.append(pc)
        if pieces and nm: rnames.append(nm)
    for nm, cls, w, a, bb in RIV:
        if cls == 'big' and bb[0] < lon + .05 and bb[2] > lon - .05 and bb[1] < lat + .04 and bb[3] > lat - .04:
            if seg_dist(np.zeros(2), L(a) + shift)[0] < OUTR + w: rnames.append(nm)
    ridges = []
    for nm, h, pts in RIDGES:
        P = L(np.array(pts)) + shift
        if seg_dist(np.zeros(2), P)[0] < OUTR + 1500:
            for pc in clip_line(P, OUTR + 1500): ridges.append({'h': h, 'p': pc, 'n': nm})
    hills = []
    for lo, la, r, h, nm in HILLS:
        p = L(np.array([[lo, la]]))[0] + shift
        if np.hypot(*p) < OUTR + r: hills.append([round(float(p[0])), round(float(p[1])), r, h, nm])
    lakename = None
    if wb:
        # the biggest named lake nearby
        best = 1e9
        for recs, rl in ((lkn, LAKES[:0]),):
            pass
    rough = gauss_sum(lon, lat, FLAT, gauss_sum(lon, lat, RELIEF, .3))
    wet, wetn, dry = 0, None, 2000
    for lo, la, r, w, nm, yr in WET:
        dd = math.hypot((lon - lo) * 81, (lat - la) * 111); k = w * math.exp(-(dd / r) ** 2)
        if k > wet: wet, wetn, dry = k, nm if dd < r else None, yr
    forest = gauss_sum(lon, lat, OPEN, .92)
    k1800 = s[5]
    return {k: v for k, v in {
        'w': wb, 'wf': round(float(wfrac), 3), 'sh': [round(float(shift[0])), round(float(shift[1]))],
        'mid': mids, 'st': streams, 'rd': ridges, 'hl': hills, 'rn': sorted(set(n for n in rnames if n))[:3],
        'ro': round(rough, 2), 'wet': round(wet, 2), 'wn': wetn, 'dry': dry, 'fo': round(forest, 2), 'y0': settle_year(sid, lat, lon, k1800),
        'gm': round(math.atan2(PX(lon, lat + .1)[0] - PX(lon, lat)[0], -(PX(lon, lat + .1)[1] - PX(lon, lat)[1])), 4)}.items() if v not in (None, [], 0)}

if __name__ == '__main__':
    from gen_campdata import LAKES as LK  # ports per lake
    ports = set(p for l in LK.values() for p in l['ports'])
    only = sys.argv[1:]
    out = {}
    for s in SETS:
        if only and s[0] not in only: continue
        out[s[0]] = build(s, ports)
        t = out[s[0]]
        print(s[0], 'water %.2f' % t.get('wf', 0), 'shift', t['sh'], 'rivers', t.get('rn'), 'mid', len(t.get('mid', [])), 'st', len(t.get('st', [])), 'ridges', [r['n'] for r in t.get('rd', [])], 'ro', t['ro'], 'fo', t.get('fo'), 'wet', t.get('wet'))
    json.dump(out, open('terrain.json' if not only else '/tmp/terrain_test.json', 'w'))
