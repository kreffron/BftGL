"""Export the geography the battlefields are built from (Natural Earth land, lakes and rivers, plus the hand-placed ridges,
hills, relief, wetlands and open country of terrain.py) as fieldterrain.js, so the game can build a battlefield for any spot
where two armies meet in the open. Coordinates are lon/lat in 1e-4 degrees, delta-coded as zigzag varints in base64.
Run from map/: python3 build_fieldterrain.py [output path]"""
import sys, os, math, json, base64
import numpy as np
import terrain as T
import proj

BBm = (-93.6, 33.4, -58.4, 50.6)
def inbb(bb): return not (bb[2] < BBm[0] or bb[0] > BBm[2] or bb[3] < BBm[1] or bb[1] > BBm[3])
def metres(a):
    lat0 = a[:, 1].mean(); return np.stack([a[:, 0] * 111320 * math.cos(math.radians(lat0)), a[:, 1] * 110574], 1)
def dp(a, tol):
    P = metres(a)
    if len(P) < 3: return a
    keep = np.zeros(len(P), bool); keep[0] = keep[-1] = True; st = [(0, len(P) - 1)]
    while st:
        i, j = st.pop()
        if j <= i + 1: continue
        p0, p1 = P[i], P[j]; ab = p1 - p0; L = np.hypot(*ab); seg = P[i + 1:j]
        d = np.hypot(*(seg - p0).T) if L < 1e-9 else np.abs(ab[0] * (seg[:, 1] - p0[1]) - ab[1] * (seg[:, 0] - p0[0])) / L
        k = int(np.argmax(d))
        if d[k] > tol: m = i + 1 + k; keep[m] = True; st += [(i, m), (m, j)]
    return a[keep]
def enc(a):
    q = np.round(a * 1e4).astype(np.int64); out = bytearray(); px = py = 0
    for x, y in q:
        for v in (int(x) - px, int(y) - py):
            z = (v << 1) ^ (v >> 63)
            while True:
                b = z & 127; z >>= 7
                if z: out.append(b | 128)
                else: out.append(b); break
        px, py = int(x), int(y)
    return base64.b64encode(bytes(out)).decode()
def area_m2(a):
    m = metres(a); return abs(.5 * np.sum(m[:, 0] * np.roll(m[:, 1], -1) - np.roll(m[:, 0], -1) * m[:, 1]))
def rings(src):
    out = []
    for i, a, outer, bb in src:
        if not inbb(bb) or area_m2(a) < 1.5e6: continue      # islets under 1.5 km² do not matter on a 5 km field
        s = dp(a, 40)
        if len(s) >= 3: out.append([1 if outer else 0, round(bb[0], 3), round(bb[1], 3), round(bb[2], 3), round(bb[3], 3), enc(s)])
    return out
riv = []
for nm, cls, w, a, bb in T.RIV:
    if not inbb(bb): continue
    s = dp(a, 30)
    riv.append([nm, cls, w, round(bb[0], 3), round(bb[1], 3), round(bb[2], 3), round(bb[3], 3), enc(s)])
out = {'land': rings(T.LAND), 'lakes': rings(T.LAKES), 'riv': riv,
       'ridges': [[n, h, pts] for n, h, pts in T.RIDGES], 'hills': T.HILLS, 'relief': T.RELIEF, 'flat': T.FLAT, 'wet': T.WET, 'open': T.OPEN,
       'proj': {'p1': 40, 'p2': 47, 'lat0': 43.5, 'lon0': -76, 'xmin': proj.XMIN, 'xmax': proj.XMAX, 'ymax': proj.YMAX, 'w': 2880}}
dst = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fieldterrain.js')
txt = '/* Geography for battlefields in open country (map/build_fieldterrain.py). Generated. */\nwindow.FTERR=' + json.dumps(out, separators=(',', ':')) + ';\n'
open(dst, 'w').write(txt)
print('wrote', dst, len(txt) // 1024, 'KB', 'land', len(out['land']), 'lakes', len(out['lakes']), 'rivers', len(riv))
