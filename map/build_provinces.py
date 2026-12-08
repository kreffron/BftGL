"""Provinces, roads and Indigenous lands for the campaign layer. Writes the campaign board image + campaign.json."""
import json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
from proj import make
from campaign_data import S, R, US_FRONTIER, US_WEST, DETROIT_1807, GB_FRONTIER, HALDIMAND, NY_RESERVES, CHEROKEE, CHICKASAW, OSAGE_ARK

W = 2880
f = make(W)
P = np.load('P.npy'); land = np.load('land.npy').astype(np.float32); lake = np.load('lake.npy').astype(np.float32)
H = P.shape[0]
KEYS = ['UC', 'LC', 'NB', 'NS', 'CB', 'PE', 'NF', 'RL', 'ME', 'MA', 'NH', 'VT', 'NY', 'CT', 'RI', 'NJ', 'PA', 'DE', 'MD', 'VA', 'KY', 'TN', 'NC', 'OH', 'IN', 'IL', 'MI', 'MO']
GBK = {'UC', 'LC', 'NB', 'NS', 'CB', 'PE', 'NF', 'RL'}
gbmask = np.isin(P, [KEYS.index(k) + 1 for k in GBK])
isLand = land > .5

def poly_mask(rings):
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
    for ring in rings:
        d.polygon([f(lo, la) for la, lo in ring], fill=255)
    return np.asarray(im) > 0
us_front = poly_mask([US_FRONTIER, US_WEST, CHEROKEE, CHICKASAW, OSAGE_ARK])
det = poly_mask([DETROIT_1807])
gb_front = poly_mask([GB_FRONTIER])
hald = poly_mask([HALDIMAND])
res = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(res)
for la, lo, km in NY_RESERVES:
    x, y = f(lo, la); r = km * 1.3
    dr.ellipse([x - r, y - r, x + r, y + r], fill=255)
res = np.asarray(res) > 0
IND = isLand & (((~gbmask) & us_front & ~det) | (gbmask & gb_front) | hald | res)
CLS = np.zeros((H, W), np.int8)   # 0 water, 1 gb, 2 us, 3 ind
CLS[isLand & gbmask] = 1; CLS[isLand & ~gbmask] = 2; CLS[IND] = 3

# ---------- provinces: nearest capital of the same land class
caps = list(S)  # every settlement is the seat of its own region
def cls_at(x, y):
    x, y = int(round(x)), int(round(y))
    best = None
    for r in range(0, 30):
        ys, xs = slice(max(0, y - r), y + r + 1), slice(max(0, x - r), x + r + 1)
        vals = CLS[ys, xs]
        nz = vals[vals > 0]
        if nz.size: return int(np.bincount(nz).argmax())
    return 0
cap_cls = []
for s in caps:
    x, y = f(s[3], s[2]); c = cls_at(x, y)
    if s[0] in ('grandriver', 'kahnawake', 'akwesasne', 'tyendinaga', 'buffalocreek', 'oneida', 'catawba'): c = 3
    cap_cls.append(c)
PROV = np.full((H, W), -1, np.int32)
# One region per settlement. Each settlement also gets a board position: where its piece stands and its region grows from.
# Settlements that sit almost on top of each other (forts facing each other across the Niagara, a mission beside a fort)
# are pushed apart, each staying on dry land on its own side of the border.
SIDE = np.zeros((H, W), np.int8); SIDE[isLand & gbmask] = 1; SIDE[isLand & ~gbmask] = 2
pos = [list(f(s[3], s[2])) for s in caps]
orig = [p[:] for p in pos]
def side_at(x, y):
    xi, yi = int(round(x)), int(round(y))
    for r in range(0, 40):
        v = SIDE[max(0, yi - r):yi + r + 1, max(0, xi - r):xi + r + 1]
        nz = v[v > 0]
        if nz.size: return int(np.bincount(nz).argmax())
    return 2
side = [1 if s[4] == 'gb' else 2 if s[4] == 'us' else side_at(*orig[i]) for i, s in enumerate(caps)]
def onside(x, y, sd):
    xi, yi = int(round(x)), int(round(y))
    if not (0 <= xi < W and 0 <= yi < H): return False
    return SIDE[yi, xi] == sd and ndimage_ok(xi, yi)
LANDDEEP = ndimage.binary_erosion(isLand, iterations=3)
def ndimage_ok(xi, yi): return LANDDEEP[yi, xi]
# a settlement standing on the shore (or on the wrong bank at this scale) first steps onto firm land on its own side
for i in range(len(pos)):
    if onside(*pos[i], side[i]): continue
    x0, y0 = int(round(pos[i][0])), int(round(pos[i][1])); best = None
    for r in range(1, 30):
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if max(abs(dx), abs(dy)) != r: continue
                if onside(x0 + dx, y0 + dy, side[i]):
                    d = dx * dx + dy * dy
                    if best is None or d < best[0]: best = (d, x0 + dx, y0 + dy)
        if best: break
    if best: pos[i] = [best[1], best[2]]
DMIN, MAXS = 34.0, 42.0
for it in range(160):
    moved = False
    for a in range(len(pos)):
        for b in range(a + 1, len(pos)):
            dx, dy = pos[b][0] - pos[a][0], pos[b][1] - pos[a][1]; d = math.hypot(dx, dy)
            if d >= DMIN: continue
            if d < .5: ang = (a * 2.39996) % (2 * math.pi); dx, dy, d = math.cos(ang), math.sin(ang), 1.0
            push = (DMIN - d) * .25; ux, uy = dx / d, dy / d
            for k, sgn in ((a, -1), (b, 1)):
                # try straight away from the other piece, then a little to either side
                for rot in (0, .5, -.5, 1.0, -1.0):
                    c, s_ = math.cos(rot), math.sin(rot)
                    vx, vy = (ux * c - uy * s_) * sgn, (ux * s_ + uy * c) * sgn
                    nx_, ny_ = pos[k][0] + vx * push, pos[k][1] + vy * push
                    if onside(nx_, ny_, side[k]) and math.hypot(nx_ - orig[k][0], ny_ - orig[k][1]) < MAXS:
                        pos[k] = [nx_, ny_]; moved = True; break
    if not moved: break
# regions: nearest board position, but a region pays a toll for crossing onto the other side of the border, and
# crowded regions get a head start (an additively weighted Voronoi) until none is smaller than a floor
from scipy.spatial import cKDTree
ly, lx = np.nonzero(CLS > 0)
tree = cKDTree(np.array(pos))
dk, ik = tree.query(np.stack([lx, ly], 1).astype(np.float32), k=20)
dk = dk.astype(np.float32); ik = ik.astype(np.int16)
sides = np.array(side, np.int8)
toll = np.where(sides[ik] != SIDE[ly, lx][:, None], 150.0, 0.0).astype(np.float32)
w = np.zeros(len(pos), np.float32)
base_cost = dk + toll
lab = ik[:, 0][np.arange(len(lx)), ] if False else ik[np.arange(len(lx)), np.argmin(base_cost, 1)]
area0 = np.bincount(lab, minlength=len(pos)).astype(np.float32)
floor = .35 * np.median(area0)
target = np.maximum(area0, floor)      # small regions grow to the floor; no other region drops below where it started
for it in range(300):
    lab = ik[np.arange(len(lx)), np.argmin(base_cost - w[ik], 1)]
    area = np.bincount(lab, minlength=len(pos)).astype(np.float32)
    short = np.sqrt(target / np.pi) - np.sqrt(area / np.pi)
    if short.max() < .8: break
    w = w + .5 * np.clip(short, -3, 3); w = np.clip(w - np.median(w), -300, 300)
print('weighted regions: floor', int(floor), 'px; smallest before', int(area0.min()), 'after', int(area.min()), 'px; weighted', int((w > 0).sum()), 'it', it)
PROV[ly, lx] = lab
cap_cls = [int(CLS[int(np.clip(orig[i][1], 0, H - 1)), int(np.clip(orig[i][0], 0, W - 1))]) or cls_at(*orig[i]) for i in range(len(caps))]
# wiggle the straight Voronoi borders: resample through a smooth random warp, keeping each pixel's land class
rng = np.random.default_rng(5)
def smooth_noise(scale, amp):
    small = rng.standard_normal((H // scale + 3, W // scale + 3)).astype(np.float32)
    big = np.asarray(Image.fromarray(small).resize(((W // scale + 3) * scale, (H // scale + 3) * scale), Image.BICUBIC))[:H, :W]
    return big / (big.std() + 1e-6) * amp
nx = smooth_noise(60, 11) + smooth_noise(18, 4); ny = smooth_noise(60, 11) + smooth_noise(18, 4)
yy, xx = np.mgrid[0:H, 0:W]
sx = np.clip((xx + nx).round().astype(int), 0, W - 1); sy = np.clip((yy + ny).round().astype(int), 0, H - 1)
warped = PROV[sy, sx]
ok = (warped >= 0) & (CLS[sy, sx] > 0)
PROV = np.where(ok & (CLS > 0), warped, PROV)
def force_discs(PR):
    for i, (x, y) in enumerate(pos):
        xi, yi = int(round(x)), int(round(y))
        for dy in range(-5, 6):
            for dx in range(-5, 6):
                if dx * dx + dy * dy <= 25 and 0 <= yi + dy < H and 0 <= xi + dx < W and CLS[yi + dy, xi + dx] > 0: PR[yi + dy, xi + dx] = i
def drop_specks(PR):
    # any piece of a region cut off from its main body goes to its largest neighbour
    for i in range(len(caps)):
        m = PR == i
        if not m.any(): continue
        lab_, n = ndimage.label(m)
        if n <= 1: continue
        sizes = ndimage.sum(m, lab_, range(1, n + 1)); keep = {int(np.argmax(sizes)) + 1, int(lab_[int(round(pos[i][1])), int(round(pos[i][0]))])}
        for k in range(1, n + 1):
            if k in keep or sizes[k - 1] > 4000: continue
            piece = lab_ == k
            ring = ndimage.binary_dilation(piece, iterations=2) & ~piece & (PR >= 0) & (PR != i)
            vals = PR[ring]
            if vals.size: PR[piece] = np.bincount(vals).argmax()
force_discs(PROV); drop_specks(PROV)
# round off the pixel stair-steps
from smooth import soft_regions, border_line
PROV, _, _ = soft_regions(PROV, 1.6, CLS > 0)
force_discs(PROV); drop_specks(PROV)
# small islands of a province cut off by water can stay; adjacency through shared land borders
adj = set()
a, b = PROV[:, 1:], PROV[:, :-1]; m = (a >= 0) & (b >= 0) & (a != b)
adj |= set(map(tuple, np.sort(np.stack([a[m], b[m]], 1), 1)))
a, b = PROV[1:, :], PROV[:-1, :]; m = (a >= 0) & (b >= 0) & (a != b)
adj |= set(map(tuple, np.sort(np.stack([a[m], b[m]], 1), 1)))
print('provinces', len(caps), 'adjacencies', len(adj))
np.save('PROV.npy', PROV.astype(np.int16))

# ---------- paint the campaign board
base = Image.open('great_lakes_1812.jpg').convert('RGB')
arr = np.asarray(base, dtype=np.float32)
landf = land[..., None]
# Indigenous lands: warm ochre wash over whatever polity colour is beneath
ochre = np.array([214, 178, 112], np.float32)
indw = ndimage.gaussian_filter(IND.astype(np.float32), 1.2)[..., None] * .42
arr = arr * (1 - indw) + ochre * indw
# province borders: fine dark line, plus a soft band in the owner's colour inside each province
owner_of = {}
for i, s in enumerate(caps): owner_of[i] = s[4]
OCOL = {'gb': np.array([181, 35, 43], np.float32), 'us': np.array([47, 90, 150], np.float32), 'ind': np.array([176, 112, 30], np.float32), 'n': np.array([107, 106, 96], np.float32)}
edge = np.zeros((H, W), bool)
edge[:, 1:] |= (PROV[:, 1:] != PROV[:, :-1]) & (PROV[:, 1:] >= 0) & (PROV[:, :-1] >= 0)
edge[1:, :] |= (PROV[1:, :] != PROV[:-1, :]) & (PROV[1:, :] >= 0) & (PROV[:-1, :] >= 0)
dist = ndimage.distance_transform_edt(~edge)
band = np.clip(1 - dist / 7, 0, 1) ** 1.5 * (PROV >= 0)
ocol = np.zeros((H, W, 3), np.float32)
for i, o in owner_of.items():
    ocol[PROV == i] = OCOL[o]
bw = (band * .38)[..., None]
arr = arr * (1 - bw) + ocol * bw
_lab, _m, _l2 = soft_regions(PROV, 1.2, PROV >= 0)
line = border_line(_m, _lab, _l2, 1.2, .8)
arr = arr * (1 - line[..., None]) + np.array([70, 55, 40], np.float32) * line[..., None]
img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
# --- game assets: plain base (borders, no owner colours) + province id map
arr2 = np.asarray(base, dtype=np.float32).copy()
arr2 = arr2 * (1 - line[..., None]) + np.array([70, 55, 40], np.float32) * line[..., None]
game_base = Image.fromarray(np.clip(arr2, 0, 255).astype(np.uint8))
GW_, GH_ = 1920, round(H * 1920 / W)
pid_small = np.asarray(Image.fromarray(np.where(PROV >= 0, PROV, 255).astype(np.uint8)).resize((GW_, GH_), Image.NEAREST))
edge_small = np.asarray(Image.fromarray((np.clip(1 - dist / 10, 0, 1) * 255 * (PROV >= 0)).astype(np.uint8)).resize((GW_, GH_), Image.BILINEAR))
# blue channel: for water, the nearest land region (so fog of war can follow the shore out onto the lakes)
_, (wy, wx) = ndimage.distance_transform_edt(pid_small == 255, return_indices=True)
near_small = np.where(pid_small == 255, pid_small[wy, wx], 255).astype(np.uint8)
Image.fromarray(np.stack([pid_small, edge_small, near_small], -1).astype(np.uint8)).save('provmap.png', optimize=True)
# roads
dd = None
SID = {s[0]: s for s in S}
BPOS = {s[0]: pos[i] for i, s in enumerate(caps)}
def dashed(p0, p1, col, w, on, off):
    L = math.dist(p0, p1); n = max(1, int(L / (on + off)))
    for k in range(n):
        t0, t1 = k * (on + off) / L, min(1, (k * (on + off) + on) / L)
        dd.line([(p0[0] + (p1[0] - p0[0]) * t0, p0[1] + (p1[1] - p0[1]) * t0), (p0[0] + (p1[0] - p0[0]) * t1, p0[1] + (p1[1] - p0[1]) * t1)], fill=col, width=w)
def bend(p0, p1, k=.08):
    # a gentle curve so roads don't read as ruler lines
    mx, my = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2
    nx, ny = -(p1[1] - p0[1]), p1[0] - p0[0]
    s = k if (hash((round(p0[0]), round(p1[1]))) % 2) else -k
    c = (mx + nx * s, my + ny * s)
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1]) for t in np.linspace(0, 1, 14)]
road_out = []
for a_, b_, kind in R:
    A, B = SID[a_], SID[b_]
    p0, p1 = tuple(BPOS[a_]), tuple(BPOS[b_])
    pts = bend(p0, p1)
    la1, lo1, la2, lo2 = map(math.radians, (A[2], A[3], B[2], B[3]))
    gc = 3959 * math.acos(min(1, math.sin(la1) * math.sin(la2) + math.cos(la1) * math.cos(la2) * math.cos(lo2 - lo1)))
    miles = round(gc * (1.2 if kind == 'road' else 1.35))
    road_out.append({'a': a_, 'b': b_, 'kind': kind, 'miles': miles, 'pts': [[round(x, 1), round(y, 1)] for x, y in pts]})
from roads import road_layer
_lay = road_layer(road_out, img.size)
img = Image.alpha_composite(img.convert('RGBA'), _lay).convert('RGB')
game_base = Image.alpha_composite(game_base.convert('RGBA'), _lay).convert('RGB')
img.save('campaign_board.jpg', quality=88)
game_base.save('game_base.jpg', quality=86)

# ---------- province records
provs = []
for i, s in enumerate(caps):
    ys, xs = np.nonzero(PROV[::4, ::4] == i)
    if len(xs) == 0: cx, cy, area = f(s[3], s[2]) + (0,)
    else: cx, cy, area = xs.mean() * 4, ys.mean() * 4, len(xs) * 16
    km2 = area * (2.75 ** 2)  # ~2.75 km per px at this scale
    members = []
    for t in S:
        x, y = f(t[3], t[2]); xi, yi = int(np.clip(x, 0, W - 1)), int(np.clip(y, 0, H - 1))
        if t[0] == s[0]: members.append(t[0])
    provs.append({'id': s[0], 'name': s[1], 'owner': s[4], 'land': ['', 'gb', 'us', 'ind'][cap_cls[i]], 'capital': s[0], 'settlements': members,
                  'label_xy': [round(cx / W * 1920), round(cy / W * 1920)], 'area_km2': round(km2, -2), 'note': s[9]})
nb = {p['id']: set() for p in provs}
for a_, b_ in adj:
    nb[caps[a_][0]].add(caps[b_][0]); nb[caps[b_][0]].add(caps[a_][0])
for p in provs: p['neighbours'] = sorted(nb[p['id']])
settl = [{'id': s[0], 'name': s[1], 'lat': s[2], 'lon': s[3], 'x': round(BPOS[s[0]][0], 1), 'y': round(BPOS[s[0]][1], 1), 'rx': round(f(s[3], s[2])[0], 1), 'ry': round(f(s[3], s[2])[1], 1), 'owner': s[4], 'kind': s[5], 'tier': s[6], 'garrison': s[7], 'note': s[9]} for s in S]
json.dump({'date': 'Autumn 1812', 'projection': 'Lambert conformal conic, parallels 40N/47N, origin 43.5N 76W', 'settlements': settl, 'roads': road_out, 'provinces': provs},
          open('campaign.json', 'w'), indent=1, ensure_ascii=False)
json.dump({p['id']: p['label_xy'] for p in provs}, open('labels.json', 'w'))
print('ok')
