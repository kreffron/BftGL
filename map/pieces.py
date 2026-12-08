"""SVG miniatures for the campaign board: settlements, armies, fleets. Everything returns SVG markup strings.
World units: X east, Y north (away from camera), Z up. Origin of each piece = centre of its footprint on the ground."""
import math, itertools

YAW = math.radians(28)
CA, SA = math.cos(YAW), math.sin(YAW)
TILT_Y, TILT_Z = .52, .86
_uid = itertools.count()

def P(X, Y, Z, ox, oy, s):
    sx = X * CA + Y * SA
    dep = -X * SA + Y * CA
    return (ox + sx * s, oy + (-dep * TILT_Y - Z * TILT_Z) * s)

def depth(X, Y): return -X * SA + Y * CA

def shade(hexc, k):
    h = hexc.lstrip('#'); r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    if k >= 1: r, g, b = (int(c + (255 - c) * (k - 1)) for c in (r, g, b))
    else: r, g, b = (int(c * k) for c in (r, g, b))
    return f'#{r:02x}{g:02x}{b:02x}'

def poly(pts, fill, stroke='#2a2118', sw=.6, extra=''):
    d = ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)
    st = f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"' if stroke else ''
    return f'<polygon points="{d}" fill="{fill}"{st}{extra}/>'

# ---------------------------------------------------------------- primitives
def box(X, Y, w, d, h, col, ox, oy, s, top=None, Z0=0):
    """axis-aligned box with SW-bottom corner at (X,Y,Z0). Faces: top, front (-Y), right (+X)."""
    p = lambda x, y, z: P(x, y, z, ox, oy, s)
    out = []
    out.append(poly([p(X, Y, Z0), p(X + w, Y, Z0), p(X + w, Y, Z0 + h), p(X, Y, Z0 + h)], shade(col, 1.0)))
    out.append(poly([p(X + w, Y, Z0), p(X + w, Y + d, Z0), p(X + w, Y + d, Z0 + h), p(X + w, Y, Z0 + h)], shade(col, .72)))
    out.append(poly([p(X, Y, Z0 + h), p(X + w, Y, Z0 + h), p(X + w, Y + d, Z0 + h), p(X, Y + d, Z0 + h)], top or shade(col, 1.18)))
    return ''.join(out)

def house(X, Y, w, d, h, wall, roof, ox, oy, s, rh=None, chimney=True):
    """gabled house, ridge along X"""
    rh = rh if rh is not None else d * .55
    p = lambda x, y, z: P(x, y, z, ox, oy, s)
    o = []
    o.append(poly([p(X, Y, 0), p(X + w, Y, 0), p(X + w, Y, h), p(X, Y, h)], shade(wall, 1.0)))
    o.append(poly([p(X + w, Y, 0), p(X + w, Y + d, 0), p(X + w, Y + d, h), p(X + w, Y + d / 2, h + rh), p(X + w, Y, h)], shade(wall, .74)))
    # windows on front
    if w * s > 9:
        for k in range(max(1, int(w / 3.2))):
            wx = X + (k + .5) * w / max(1, int(w / 3.2)) - .5
            o.append(poly([p(wx, Y, h * .45), p(wx + 1, Y, h * .45), p(wx + 1, Y, h * .75), p(wx, Y, h * .75)], '#3a2e22', None))
    # back roof slope peeks above ridge
    o.append(poly([p(X, Y + d / 2, h + rh), p(X + w, Y + d / 2, h + rh), p(X + w + .4, Y + d + .4, h - .2), p(X - .4, Y + d + .4, h - .2)], shade(roof, .62)))
    o.append(poly([p(X - .4, Y - .4, h - .2), p(X + w + .4, Y - .4, h - .2), p(X + w, Y + d / 2, h + rh), p(X, Y + d / 2, h + rh)], shade(roof, 1.0)))
    if chimney:
        o.append(box(X + w * .7, Y + d * .55, .9, .9, rh + 1.6, '#8c6a52', ox, oy, s, Z0=h))
    return ''.join(o)

def pyramid_roof(X, Y, w, d, h, rh, col, ox, oy, s):
    p = lambda x, y, z: P(x, y, z, ox, oy, s)
    apex = p(X + w / 2, Y + d / 2, h + rh)
    return (poly([p(X - .3, Y - .3, h), p(X + w + .3, Y - .3, h), apex], shade(col, 1.0)) +
            poly([p(X + w + .3, Y - .3, h), p(X + w + .3, Y + d + .3, h), apex], shade(col, .7)))

def church(X, Y, ox, oy, s, wall='#e8e0cf', roof='#6f5848', spire='#7d8a8c', twin=False):
    o = [house(X, Y, 5, 8, 5, wall, roof, ox, oy, s, rh=3.4, chimney=False)]
    towers = [(X + .2, Y - 1.4)] if not twin else [(X - .6, Y - 1.6), (X + 3.6, Y - 1.6)]
    for tx, ty in towers:
        o.append(box(tx, ty, 2.6 if twin else 3.2, 2.6, 9 if twin else 8.5, wall, ox, oy, s))
        tw = 2.6 if twin else 3.2
        o.append(pyramid_roof(tx, ty, tw, 2.6, 9 if twin else 8.5, 6 if not twin else 4, spire, ox, oy, s))
    return ''.join(o)

def tree(X, Y, ox, oy, s, h=4.5, col='#4f6b3a'):
    x, y = P(X, Y, 0, ox, oy, s)
    r = 1.9 * s
    return (f'<rect x="{x - .3 * s:.1f}" y="{y - h * .45 * s:.1f}" width="{.6 * s:.1f}" height="{h * .45 * s:.1f}" fill="#5a4330"/>'
            f'<path d="M{x:.1f} {y - h * 1.15 * s:.1f} L{x + r:.1f} {y - h * .35 * s:.1f} L{x - r:.1f} {y - h * .35 * s:.1f}Z" fill="{col}" stroke="{shade(col, .6)}" stroke-width=".5"/>'
            f'<path d="M{x:.1f} {y - h * .85 * s:.1f} L{x + r * 1.15:.1f} {y - h * .1 * s:.1f} L{x - r * 1.15:.1f} {y - h * .1 * s:.1f}Z" fill="{shade(col, .9)}" stroke="{shade(col, .6)}" stroke-width=".5"/>')

def ground(ox, oy, s, rx, ry, col='#c9b98a'):
    """soft terrain plinth under a settlement"""
    return (f'<ellipse cx="{ox + 2 * s:.1f}" cy="{oy + 2.5 * s:.1f}" rx="{rx * s:.1f}" ry="{ry * s:.1f}" fill="#3a2e1e" opacity=".25"/>'
            f'<ellipse cx="{ox:.1f}" cy="{oy:.1f}" rx="{rx * s:.1f}" ry="{ry * s:.1f}" fill="{col}" stroke="{shade(col, .7)}" stroke-width=".8"/>')

def flagpole(X, Y, Z0, ox, oy, s, side, h=10, fw=6, fh=4):
    x, y = P(X, Y, Z0, ox, oy, s)
    top = y - h * s
    return f'<line x1="{x:.1f}" y1="{y:.1f}" x2="{x:.1f}" y2="{top - 1:.1f}" stroke="#3b2a1c" stroke-width="{max(.7, .35 * s):.1f}"/>' + flag(x, top, fw * s, fh * s, side)

STATEFLAG = {'ny': ('#2a4a8e', 'disc', '#e8c35a'), 'pa': ('#1f3a6a', 'diamond', '#e8c35a'), 'car': ('#2a4a7e', 'crescent', '#f2efe6'),
             'oh': ('#2a3a6e', 'stripe', '#b22234'), 'ky': ('#2a4a8e', 'ring', '#f2efe6'), 'mo': ('#f2efe6', 'tricolor', ''), 'lc': ('#b22234', 'ensign', ''), 'mar': ('#1f3a7a', 'ensign', '')}
def _jack(w, h):
    t = h
    return (f'<rect width="{w:.1f}" height="{h:.1f}" fill="#1f3a7a"/>'
            f'<path d="M0 0 L{w:.1f} {h:.1f} M{w:.1f} 0 L0 {h:.1f}" stroke="#fff" stroke-width="{t * .3:.2f}"/>'
            f'<path d="M{w / 2:.1f} 0 V{h:.1f} M0 {h / 2:.1f} H{w:.1f}" stroke="#fff" stroke-width="{t * .34:.2f}"/>'
            f'<path d="M{w / 2:.1f} 0 V{h:.1f} M0 {h / 2:.1f} H{w:.1f}" stroke="#c8102e" stroke-width="{t * .2:.2f}"/>')
def flag(x, y, w, h, side):
    """flag with its hoist at (x, y) top-left, flying right"""
    if side == 'gb':
        t = h
        inner = (f'<rect width="{w:.1f}" height="{h:.1f}" fill="#1f3a7a"/>'
                 f'<path d="M0 0 L{w:.1f} {h:.1f} M{w:.1f} 0 L0 {h:.1f}" stroke="#fff" stroke-width="{t * .3:.2f}"/>'
                 f'<path d="M0 0 L{w:.1f} {h:.1f} M{w:.1f} 0 L0 {h:.1f}" stroke="#c8102e" stroke-width="{t * .1:.2f}"/>'
                 f'<path d="M{w / 2:.1f} 0 V{h:.1f} M0 {h / 2:.1f} H{w:.1f}" stroke="#fff" stroke-width="{t * .34:.2f}"/>'
                 f'<path d="M{w / 2:.1f} 0 V{h:.1f} M0 {h / 2:.1f} H{w:.1f}" stroke="#c8102e" stroke-width="{t * .2:.2f}"/>')
    elif side == 'us':
        st = ''.join(f'<rect y="{i * h / 15:.2f}" width="{w:.1f}" height="{h / 15:.2f}" fill="#b22234"/>' for i in range(0, 15, 2))
        cw, ch = w * .42, h * 8 / 15
        stars = ''.join(f'<circle cx="{cw * (i % 4 + .6) / 4.2:.2f}" cy="{ch * (i // 4 + .6) / 3.2:.2f}" r="{max(.25, h * .03):.2f}" fill="#fff"/>' for i in range(12))
        inner = f'<rect width="{w:.1f}" height="{h:.1f}" fill="#fff"/>{st}<rect width="{cw:.1f}" height="{ch:.1f}" fill="#2a3a6e"/>{stars}'
    elif side in STATEFLAG:
        bg, kind, fg = STATEFLAG[side]
        if kind == 'ensign':
            u = flag(0, 0, w * .46, h * .52, 'gb').replace('<svg', '<svg')
            inner = f'<rect width="{w:.1f}" height="{h:.1f}" fill="{bg}"/>' + _jack(w * .46, h * .52)
        elif kind == 'tricolor':
            inner = ''.join(f'<rect y="{i * h / 3:.2f}" width="{w:.1f}" height="{h / 3:.2f}" fill="{c}"/>' for i, c in enumerate(('#b22234', '#f2efe6', '#2a3a6e')))
        else:
            mark = {'disc': f'<circle cx="{w / 2:.2f}" cy="{h / 2:.2f}" r="{h * .28:.2f}" fill="{fg}"/>',
                    'diamond': f'<path d="M{w / 2:.2f} {h * .18:.2f} L{w * .66:.2f} {h / 2:.2f} L{w / 2:.2f} {h * .82:.2f} L{w * .34:.2f} {h / 2:.2f}Z" fill="{fg}"/>',
                    'crescent': f'<circle cx="{w * .3:.2f}" cy="{h * .3:.2f}" r="{h * .2:.2f}" fill="{fg}"/><circle cx="{w * .34:.2f}" cy="{h * .26:.2f}" r="{h * .17:.2f}" fill="{bg}"/>',
                    'stripe': f'<rect y="{h * .38:.2f}" width="{w:.1f}" height="{h * .24:.2f}" fill="{fg}"/>',
                    'ring': f'<circle cx="{w / 2:.2f}" cy="{h / 2:.2f}" r="{h * .26:.2f}" fill="none" stroke="{fg}" stroke-width="{h * .09:.2f}"/>'}[kind]
            inner = f'<rect width="{w:.1f}" height="{h:.1f}" fill="{bg}"/>' + mark
    elif side == 'csa':
        inner = (f'<rect width="{w:.1f}" height="{h:.1f}" fill="#b22234"/><rect y="{h / 3:.1f}" width="{w:.1f}" height="{h / 3:.1f}" fill="#f2efe6"/>'
                 f'<rect width="{w * .4:.1f}" height="{h * 2 / 3:.1f}" fill="#2a3a6e"/>' + ''.join(f'<circle cx="{w * .2 + w * .12 * __import__("math").cos(k * 1.257):.2f}" cy="{h / 3 + h * .2 * __import__("math").sin(k * 1.257):.2f}" r="{max(.3, h * .045):.2f}" fill="#fff"/>' for k in range(7)))
    elif side == 'pat':
        inner = f'<rect width="{w:.1f}" height="{h / 3:.1f}" fill="#2f7a3a"/><rect y="{h / 3:.1f}" width="{w:.1f}" height="{h / 3:.1f}" fill="#f2efe6"/><rect y="{2 * h / 3:.1f}" width="{w:.1f}" height="{h / 3:.1f}" fill="#b22234"/>'
    else:
        a, b = FLAGCOL.get(side, ('#c98a2e', '#7a2a1a'))
        inner = (f'<rect width="{w:.1f}" height="{h:.1f}" fill="{a}"/><rect y="{h * .36:.1f}" width="{w:.1f}" height="{h * .28:.1f}" fill="{b}"/>')
    return f'<svg x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" viewBox="0 0 {w:.1f} {h:.1f}" overflow="hidden"><g>{inner}</g><rect width="{w:.1f}" height="{h:.1f}" fill="none" stroke="#2a2118" stroke-width=".5"/></svg>'

# ---------------------------------------------------------------- settlements
FLAGCOL = {'miami': ('#9a8a3a', '#f2efe6'), 'lenape': ('#8a6a3a', '#f2efe6'), 'wyandot': ('#a0461e', '#f2efe6'), 'odawa': ('#3f8a5a', '#f2efe6'), 'ojibwe': ('#5f7a2a', '#e8c35a'), 'miss': ('#8aa03a', '#2a2118'), 'pota': ('#b07a5a', '#2a2118'), 'spain': ('#c8102e', '#f1bf00'), 'cherokee': ('#2f6b5a', '#f2efe6'), 'chickasaw': ('#7a4a2a', '#e0c070'), 'ne': ('#f2efe6', '#2f6b3a'), 'fen': ('#2f7a3a', '#e8c35a'), 'csa': ('#b22234', '#f2efe6'), 'pat': ('#2f7a3a', '#f2efe6'), 'ind': ('#c98a2e', '#7a2a1a'), 'conf': ('#c98a2e', '#7a2a1a'), 'three': ('#4f7a3a', '#f2efe6'), 'six': ('#5a3a7a', '#f2efe6'), 'sen': ('#f2efe6', '#6a4a8a'), 'sauk': ('#8a2a20', '#1d1a17'), 'free': ('#d8d0bc', '#7a7466')}
RIM = {'ny': '#2d6fa8', 'pa': '#3f4890', 'car': '#5f7a98', 'oh': '#1f7474', 'ky': '#163a50', 'mo': '#5d50a0', 'lc': '#b0482a', 'mar': '#6a1838', 'miami': '#7a6a2a', 'lenape': '#6a4a2a', 'wyandot': '#7a3416', 'odawa': '#2f6a44', 'ojibwe': '#4a5e1e', 'miss': '#6a7a2a', 'pota': '#8a5a40', 'spain': '#9a7a10', 'cherokee': '#2f5a4a', 'chickasaw': '#6a3a1a', 'ne': '#2f5a3a', 'fen': '#2f6b3a', 'csa': '#6a6a60', 'pat': '#3a6a3a', 'gb': '#8a1d22', 'us': '#22406e', 'ind': '#9a6418', 'n': '#5a5a50', 'conf': '#9a6418', 'three': '#3b5e2b', 'six': '#4a2f63', 'sen': '#6a4a8a', 'sauk': '#6a1c14', 'free': '#5a5a50'}
WOOD, WOOD_D, ROOF_W, ROOF_S, STONE, PLASTER = '#9a7550', '#6e5236', '#6b5040', '#5d6670', '#b8ad98', '#e6dcc6'

def village(ox, oy, s, side='n'):
    o = [ground(ox, oy, s, 12, 6)]
    items = [('t', -7, 3), ('h', -5, -2, 4, 3.5, 3, WOOD, ROOF_W), ('t', 6, 4), ('h', 1, 1, 4.5, 3.5, 3, PLASTER, ROOF_W), ('h', 2, -4, 3.5, 3, 2.6, WOOD, '#7a6048'), ('t', -2, -5)]
    for it in sorted(items, key=lambda i: -depth(i[1], i[2])):
        if it[0] == 't': o.append(tree(it[1], it[2], ox, oy, s))
        else: o.append(house(it[1], it[2], it[3], it[4], it[5], it[6], it[7], ox, oy, s))
    return ''.join(o)

def town(ox, oy, s, side='gb'):
    o = [ground(ox, oy, s, 17, 8.5)]
    items = [('h', -12, 0, 4.5, 3.5, 3.4, PLASTER, ROOF_W), ('h', -7, -4, 5, 3.5, 3.6, WOOD, '#7a6048'), ('c', -2, 0), ('h', 5, -3, 5, 3.6, 3.6, PLASTER, ROOF_S),
             ('h', 6, 3, 4.5, 3.4, 3.2, '#c9a87e', ROOF_W), ('h', -9, 5, 4, 3, 3, WOOD, ROOF_W), ('t', 12, 1), ('t', -14, -4), ('h', 1, -8, 4.5, 3.2, 3, PLASTER, ROOF_W)]
    for it in sorted(items, key=lambda i: -depth(i[1], i[2])):
        if it[0] == 't': o.append(tree(it[1], it[2], ox, oy, s))
        elif it[0] == 'c': o.append(church(it[1], it[2], ox, oy, s))
        else: o.append(house(it[1], it[2], it[3], it[4], it[5], it[6], it[7], ox, oy, s))
    return ''.join(o)

def city(ox, oy, s, side='gb'):
    """walled stone city: Montreal, Quebec"""
    o = [ground(ox, oy, s, 22, 11, '#c2b48a')]
    items = []
    for i, (x, y) in enumerate([(-15, 2), (-10, -3), (-15, -6), (6, -5), (11, 0), (10, 5), (-6, 6), (2, 7), (-3, -8), (5, -10), (14, -6)]):
        items.append(('h', x, y, 4.5 + (i % 2), 3.6, 4 + (i % 3) * .8, STONE if i % 3 else PLASTER, ROOF_S if i % 2 else '#4f5a62'))
    items.append(('c', -3, -1))
    o.append(box(-19.4, -13, 1.4, 19, 3.2, '#a39a86', ox, oy, s))
    o.append(box(-6, 8, 7, 4, 6, '#b8ad98', ox, oy, s))
    o.append(flagpole(-2.5, 10, 6, ox, oy, s, side, h=12, fw=7, fh=4.6))
    for it in sorted(items, key=lambda i: -depth(i[1], i[2])):
        if it[0] == 'c': o.append(church(it[1], it[2], ox, oy, s, wall='#d8cfbd', roof='#5d6670', spire='#6f7c80', twin=True))
        else: o.append(house(it[1], it[2], it[3], it[4], it[5], it[6], it[7], ox, oy, s))
    # front wall with gate bastion
    o.append(box(18, -13, 1.4, 19, 3.2, '#a39a86', ox, oy, s))
    o.append(box(-19, -13, 38, 1.4, 3.2, '#a39a86', ox, oy, s))
    o.append(box(-3, -16, 6, 3.6, 3.8, '#958c78', ox, oy, s))
    return ''.join(o)

def palisade_fort(ox, oy, s, side='gb'):
    """wooden fort: palisade square, corner blockhouses, barracks inside"""
    p = lambda x, y, z: P(x, y, z, ox, oy, s)
    o = [ground(ox, oy, s, 16, 8.5, '#b8a578')]
    L, H = 10, 3.4
    o.append(poly([p(-L, -L, .05), p(L, -L, .05), p(L, L, .05), p(-L, L, .05)], '#a8966a'))
    # back walls first
    o.append(box(-L, L - .8, 2 * L, .8, H, WOOD, ox, oy, s))
    o.append(box(-L, -L, .8, 2 * L, H, WOOD, ox, oy, s))
    o.append(house(-6, 2, 8, 4, 2.8, WOOD, ROOF_W, ox, oy, s, chimney=True))
    o.append(house(2, -5, 5, 3.4, 2.6, PLASTER, '#7a6048', ox, oy, s, chimney=False))
    o.append(flagpole(-1.5, -1, 0, ox, oy, s, side, h=15, fw=7, fh=4.6))
    o.append(box(L - .8, -L, .8, 2 * L, H, WOOD, ox, oy, s))
    o.append(box(-L, -L, 2 * L, .8, H, WOOD, ox, oy, s))
    # palisade stake tips on the front wall
    tips = []
    for k in range(21):
        x = -L + k * (2 * L / 20)
        a, b, c = p(x - .45, -L, H), p(x, -L, H + .9), p(x + .45, -L, H)
        tips.append(f'{a[0]:.1f},{a[1]:.1f} {b[0]:.1f},{b[1]:.1f} {c[0]:.1f},{c[1]:.1f}')
    o.append(f'<polyline points="{" ".join(tips)}" fill="{shade(WOOD, 1.05)}" stroke="#2a2118" stroke-width=".5"/>')
    for bx, by in [(-L - 1, L - 2), (L - 2, L - 2), (-L - 1, -L - 1), (L - 2, -L - 1)]:
        o.append(box(bx, by, 3.2, 3.2, 5.4, WOOD_D, ox, oy, s))
        o.append(pyramid_roof(bx, by, 3.2, 3.2, 5.4, 2.2, '#5a4434', ox, oy, s))
    return ''.join(o)

def star_fort(ox, oy, s, side='gb', stone=False):
    """bastioned earthwork (Fort George) or stone fort (Fort Niagara)"""
    p = lambda x, y, z: P(x, y, z, ox, oy, s)
    o = [ground(ox, oy, s, 19, 10, '#b5a67a')]
    # bastioned square outline
    R, b = 9.0, 4.2
    pts = []
    for cx, cy in [(-1, -1), (1, -1), (1, 1), (-1, 1)]:
        pts += [(cx * R, cy * R - cy * b * .0), (cx * (R + b), cy * (R + b))][::1]
    out = []
    corners = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    for i, (cx, cy) in enumerate(corners):
        nx, ny = corners[(i + 1) % 4]
        # bastion point then shoulder toward next corner
        out.append((cx * (R + b), cy * (R + b)))
        mx, my = (cx + nx) / 2, (cy + ny) / 2
        out.append((cx * R + (nx - cx) * 2.4 + (0 if mx == 0 else 0), cy * R + (ny - cy) * 2.4))
        out.append((nx * R - (nx - cx) * 2.4, ny * R - (ny - cy) * 2.4))
    H = 3.4
    inner = [(x * .78, y * .78) for x, y in out]
    earth, earth_t = ('#a39a86', '#c4bba6') if stone else ('#7c7a48', '#97945a')
    # draw slope faces from back to front
    faces = []
    for i in range(len(out)):
        a, b2 = out[i], out[(i + 1) % len(out)]
        ai, bi = inner[i], inner[(i + 1) % len(inner)]
        ex, ey = b2[0] - a[0], b2[1] - a[1]
        nx, ny = ey, -ex  # outward normal (ccw?)
        dep = depth(nx, ny)
        faces.append((depth((a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2), dep, a, b2, ai, bi))
    o.append(poly([p(x, y, H) for x, y in inner], earth_t))
    for fd, dep, a, b2, ai, bi in sorted(faces, key=lambda f: -f[0]):
        if dep < 0:
            light = 1.0 if abs(dep) > .5 else .8
            o.append(poly([p(a[0], a[1], 0), p(b2[0], b2[1], 0), p(bi[0], bi[1], H), p(ai[0], ai[1], H)], shade(earth, light)))
    o.append(poly([p(x * .62, y * .62, H) for x, y in inner], '#a89c74' if not stone else '#b2a894'))
    o.append(poly([p(x, y, H) for x, y in inner], 'none', stroke=shade(earth, .55), sw=1.1 * max(1, s / 2)))
    if stone:
        o.append(house(-4, 0, 8, 6, 6.5 + H, '#cfc6b2', '#4f5a62', ox, oy, s, rh=2.6, chimney=True))
    else:
        o.append(house(-5, 1, 7, 3.5, 2.6 + H, WOOD, ROOF_W, ox, oy, s))
        o.append(box(2.5, -3, 4, 4, 4.2, '#c9bfa8', ox, oy, s, Z0=H))
        o.append(pyramid_roof(2.5, -3, 4, 4, 4.2 + H, 2.4, '#5d6670', ox, oy, s))
    o.append(flagpole(-1, -3.5, H, ox, oy, s, side, h=14, fw=7.5, fh=4.8))
    return ''.join(o)

def naval_yard(ox, oy, s, side='us'):
    p = lambda x, y, z: P(x, y, z, ox, oy, s)
    o = [f'<ellipse cx="{ox + 2 * s:.1f}" cy="{oy + 2 * s:.1f}" rx="{19 * s:.1f}" ry="{9.5 * s:.1f}" fill="#3a2e1e" opacity=".2"/>',
         f'<ellipse cx="{ox:.1f}" cy="{oy:.1f}" rx="{19 * s:.1f}" ry="{9.5 * s:.1f}" fill="#8fb0bb" stroke="#5f8590" stroke-width=".8"/>',
         f'<path d="M{ox - 19 * s:.1f} {oy:.1f} A{19 * s:.1f} {9.5 * s:.1f} 0 0 1 {ox + 19 * s:.1f} {oy:.1f} L{ox + 12 * s:.1f} {oy - 1 * s:.1f} L{ox - 14 * s:.1f} {oy + 1 * s:.1f}Z" fill="#b8a578" stroke="#8a7a52" stroke-width=".6"/>']
    o.append(house(-14, 4, 6, 4, 3.2, WOOD, ROOF_W, ox, oy, s))
    o.append(house(-7, 6, 5, 3.6, 3, PLASTER, '#7a6048', ox, oy, s))
    # slipway with a brig under construction (ribs)
    o.append(box(-1, -1, 14, 4, .8, '#7a5c3c', ox, oy, s))
    hull = [p(0, 0, 1), p(12, 0, 1), p(13.5, 1.5, 3.6), p(-1, 1.5, 3.6)]
    o.append(poly(hull, '#5a4030'))
    for k in range(9):
        x = .5 + k * 1.4
        a, b = p(x, .6, 1), p(x, .6, 5.2)
        o.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="#8a6a48" stroke-width="{.45 * s:.1f}"/>')
    o.append(box(10, -6, 8, 2, .7, '#7a5c3c', ox, oy, s))  # wharf
    o.append(flagpole(-10, 1, 0, ox, oy, s, side, h=13, fw=6.5, fh=4.2))
    return ''.join(o)

def barrel(X, Y, L, W, wh, rh, col, ox, oy, s):
    """bark longhouse: walls wh high, arched roof rh, long axis X"""
    p = lambda x, y, z: P(x, y, z, ox, oy, s)
    N = 8
    sec = [(0, 0)] + [(W / 2 - W / 2 * math.cos(math.pi * k / N), wh + rh * math.sin(math.pi * k / N)) for k in range(N + 1)] + [(W, 0)]
    sec[1] = (0, wh); sec[-2] = (W, wh)
    o = []
    for (y0, z0), (y1, z1) in zip(sec[:-1], sec[1:]):
        ny, nz = (z1 - z0), -(y1 - y0)  # outward normal in the y-z plane
        if -ny * CA * TILT_Y + nz * TILT_Z <= 0 and ny > 0: continue
        k = .65 + .45 * max(0, nz / math.hypot(ny, nz) if (ny or nz) else 0)
        o.append(poly([p(X, Y + y0, z0), p(X + L, Y + y0, z0), p(X + L, Y + y1, z1), p(X, Y + y1, z1)], shade(col, min(1.12, k)), sw=.4))
    o.append(poly([p(X + L, Y + yy, zz) for yy, zz in sec], shade(col, .72), sw=.5))
    d0, d1 = p(X + L, Y + W * .35, 0), p(X + L, Y + W * .65, 1.4)
    o.append(poly([p(X + L, Y + W * .38, 0), p(X + L, Y + W * .62, 0), p(X + L, Y + W * .62, 1.3), p(X + L, Y + W * .38, 1.3)], '#3a2e22', None))
    return ''.join(o)

def native_village(ox, oy, s, side='ind'):
    o = [ground(ox, oy, s, 14, 7, '#c2b483')]
    p = lambda x, y, z: P(x, y, z, ox, oy, s)
    items = [('w', -8, 1), ('l', 1, 3), ('w', 8, -2), ('w', -2, -5), ('t', 11, 3), ('t', -12, -2)]
    for it in sorted(items, key=lambda i: -depth(i[1], i[2])):
        if it[0] == 't': o.append(tree(it[1], it[2], ox, oy, s))
        elif it[0] == 'w':
            x, y = p(it[1], it[2], 0); r = 2.6 * s
            o.append(f'<path d="M{x - r:.1f} {y:.1f} Q{x - r:.1f} {y - r * 1.7:.1f} {x:.1f} {y - r * 1.7:.1f} Q{x + r:.1f} {y - r * 1.7:.1f} {x + r:.1f} {y:.1f}Z" fill="#a08a66" stroke="#4a3a28" stroke-width=".6"/>'
                     f'<path d="M{x - r * .7:.1f} {y - r * .6:.1f} H{x + r * .7:.1f} M{x - r * .9:.1f} {y - r * .2:.1f} H{x + r * .9:.1f}" stroke="#6e5a40" stroke-width=".5"/><rect x="{x - .5 * s:.1f}" y="{y - 1.4 * s:.1f}" width="{1 * s:.1f}" height="{1.4 * s:.1f}" fill="#3a2e22"/>')
        else:
            o.append(barrel(it[1] - 5, it[2], 10, 3.4, 1.6, 2.2, '#b09a72', ox, oy, s))
        if False:
            a, b, c, d = p(it[1] - 5, it[2], 0), p(it[1] + 5, it[2], 0), p(it[1] + 5, it[2] + 3, 0), p(it[1] - 5, it[2] + 3, 0)
            top = p(it[1], it[2] + 1.5, 4.2)
            o.append(f'<path d="M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f} Q{b[0] + 1:.1f} {top[1] - 1:.1f} {(b[0] + c[0]) / 2:.1f} {top[1]:.1f} L{top[0] - 5 * s:.1f} {top[1] - 1.2 * s:.1f} Q{a[0] - 1:.1f} {top[1]:.1f} {a[0]:.1f} {a[1]:.1f}Z" fill="#b09a72" stroke="#4a3a28" stroke-width=".6"/>'
                     f'<path d="M{a[0] + 2:.1f} {a[1] - 2.5 * s:.1f} L{b[0] - 1:.1f} {b[1] - 2.5 * s:.1f}" stroke="#7a6446" stroke-width=".5"/>')
    x, y = p(1, -2, 0)
    o.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{1.4 * s:.1f}" ry="{.7 * s:.1f}" fill="#d9772a"/><path d="M{x:.1f} {y - 1 * s:.1f} q{-2 * s:.1f} {-3 * s:.1f} {1 * s:.1f} {-7 * s:.1f}" stroke="#9a9488" stroke-width="{.9 * s:.1f}" fill="none" opacity=".6"/>')
    return ''.join(o)

# ---------------------------------------------------------------- figures
UNIF = {
 'gb_off': dict(coat='#b8262b', facing='#1f3a7a', legs='#e8e2d2', hat='bicorne', belts=False, sash='#8a1424', epaul=True),
 'gb_reg': dict(coat='#b8262b', facing='#e8d98a', legs='#cfcabd', hat='shako', belts=True),
 'us_off': dict(coat='#26365e', facing='#b8262b', legs='#e8e2d2', hat='bicorne', belts=False, sash='#b8262b', epaul=True),
 'us_reg': dict(coat='#26365e', facing='#d8d4c8', legs='#d8d4c8', hat='stovepipe', belts=True),
 'csa_off': dict(coat='#8a8b80', facing='#c9b46a', legs='#8a8b80', hat='bicorne', belts=False, sash='#b22234', epaul=True),
 'csa_reg': dict(coat='#8a8b80', facing='#a89a6a', legs='#7a7466', hat='kepi', belts=True),
 'spain_off': dict(coat='#e8e2d2', facing='#c8102e', legs='#e8e2d2', hat='bicorne', belts=False, sash='#c8102e', epaul=True),
 'spain_reg': dict(coat='#e8e2d2', facing='#2a4a8a', legs='#e8e2d2', hat='shako', belts=True),
 'fen_reg': dict(coat='#2f6b3a', facing='#e8c35a', legs='#3a3a3a', hat='kepi', belts=True),
 'pat_mil': dict(coat='#6e5a3e', facing='#2f7a3a', legs='#4a4036', hat='tuque', belts=False, sash='#c8102e'),
 'ne_reg': dict(coat='#26365e', facing='#f2efe6', legs='#d8d4c8', hat='round', belts=True),
 'ind_cher': dict(coat='#a85a3a', facing='#a85a3a', legs='#2e3a5a', hat='wrap', belts=False, sash='#2f6b5a'),
 'ind_chic': dict(coat='#7a4a2a', facing='#7a4a2a', legs='#1d1a17', hat='wrap', belts=False, sash='#e0c070'),
 'militia': dict(coat='#6e5a3e', facing='#6e5a3e', legs='#8a8070', hat='round', belts=False),
 'ind_lead': dict(coat='#cdb68a', facing='#cdb68a', legs='#9a2a20', hat='wrap', belts=False, sash='#c98a2e'),
 'ind': dict(coat='#3f5f7a', facing='#3f5f7a', legs='#7a2a1a', hat='wrap', belts=False, sash='#c98a2e'),
 'ind_three': dict(coat='#5d7a46', facing='#5d7a46', legs='#3a2e22', hat='wrap', belts=False, sash='#f2efe6'),
 'ind_six': dict(coat='#8a2f2a', facing='#8a2f2a', legs='#2e3a5a', hat='wrap', belts=False, sash='#6a4a8a'),
 'ind_sen': dict(coat='#e0d6bc', facing='#e0d6bc', legs='#4a3a6a', hat='wrap', belts=False, sash='#6a4a8a'),
 'ind_sauk': dict(coat='#5a2a20', facing='#5a2a20', legs='#1d1a17', hat='wrap', belts=False, sash='#c98a2e'),
}

def figure(x, y, s, kind, hold='musket', side='gb'):
    """standing miniature, feet at (x, y). ~44*s tall."""
    u = UNIF[kind]; o = []
    S = lambda v: v * s
    # legs
    for dx in (-2.2, 1.0):
        o.append(f'<rect x="{x + S(dx):.1f}" y="{y - S(15):.1f}" width="{S(3):.1f}" height="{S(15):.1f}" fill="{u["legs"]}" stroke="#2a2118" stroke-width=".5"/>')
        o.append(f'<rect x="{x + S(dx - .2):.1f}" y="{y - S(5.5):.1f}" width="{S(3.4):.1f}" height="{S(5.5):.1f}" fill="#1d1a17"/>')
    # coat with tails
    c = u['coat']
    o.append(f'<path d="M{x - S(5.5):.1f} {y - S(29):.1f} L{x + S(5.5):.1f} {y - S(29):.1f} L{x + S(5.2):.1f} {y - S(12):.1f} L{x + S(2):.1f} {y - S(14.5):.1f} L{x - S(2):.1f} {y - S(14.5):.1f} L{x - S(5.2):.1f} {y - S(12):.1f}Z" fill="{c}" stroke="#2a2118" stroke-width=".6"/>')
    o.append(f'<path d="M{x + S(2.2):.1f} {y - S(29):.1f} L{x + S(5.5):.1f} {y - S(29):.1f} L{x + S(5.2):.1f} {y - S(12):.1f} L{x + S(2):.1f} {y - S(14.5):.1f}Z" fill="{shade(c, .72)}"/>')
    o.append(f'<rect x="{x - S(1.3):.1f}" y="{y - S(29):.1f}" width="{S(2.6):.1f}" height="{S(11):.1f}" fill="{u["facing"]}" opacity=".9"/>')
    if u['belts']:
        o.append(f'<path d="M{x - S(5):.1f} {y - S(28):.1f} L{x + S(4.6):.1f} {y - S(16):.1f} M{x + S(5):.1f} {y - S(28):.1f} L{x - S(4.6):.1f} {y - S(16):.1f}" stroke="#f2efe6" stroke-width="{S(1.2):.1f}"/>')
    if u.get('sash'):
        o.append(f'<rect x="{x - S(5.3):.1f}" y="{y - S(18):.1f}" width="{S(10.6):.1f}" height="{S(2.2):.1f}" fill="{u["sash"]}"/>')
    if u.get('epaul'):
        for ex in (-6.4, 4.2):
            o.append(f'<rect x="{x + S(ex):.1f}" y="{y - S(29.6):.1f}" width="{S(2.4):.1f}" height="{S(1.8):.1f}" rx="{S(.6):.1f}" fill="#d8b04a" stroke="#6a5418" stroke-width=".4"/>')
    # head
    o.append(f'<circle cx="{x:.1f}" cy="{y - S(32.2):.1f}" r="{S(3.3):.1f}" fill="#d9a882" stroke="#2a2118" stroke-width=".5"/>')
    hat = u['hat']
    if hat == 'bicorne':
        o.append(f'<path d="M{x - S(6.5):.1f} {y - S(34.5):.1f} Q{x:.1f} {y - S(42):.1f} {x + S(6.5):.1f} {y - S(34.5):.1f} Q{x:.1f} {y - S(36.5):.1f} {x - S(6.5):.1f} {y - S(34.5):.1f}Z" fill="#1d1a17"/>')
        o.append(f'<path d="M{x + S(1.5):.1f} {y - S(38.5):.1f} l{S(1):.1f} {S(-4):.1f}" stroke="{"#f2efe6" if kind.startswith("gb") else "#1d1a17"}" stroke-width="{S(1.4):.1f}" stroke-linecap="round"/>')
    elif hat == 'shako':
        o.append(f'<path d="M{x - S(3.3):.1f} {y - S(34.5):.1f} L{x - S(3.6):.1f} {y - S(41):.1f} L{x + S(3.6):.1f} {y - S(41):.1f} L{x + S(3.3):.1f} {y - S(34.5):.1f}Z" fill="#1d1a17"/><rect x="{x - S(1):.1f}" y="{y - S(44):.1f}" width="{S(2):.1f}" height="{S(3.2):.1f}" fill="#f2efe6"/><rect x="{x - S(4):.1f}" y="{y - S(35):.1f}" width="{S(5):.1f}" height="{S(1):.1f}" fill="#1d1a17"/>')
    elif hat == 'stovepipe':
        o.append(f'<rect x="{x - S(3.4):.1f}" y="{y - S(42.5):.1f}" width="{S(6.8):.1f}" height="{S(8):.1f}" fill="#1d1a17"/><rect x="{x - S(.8):.1f}" y="{y - S(45):.1f}" width="{S(1.6):.1f}" height="{S(3):.1f}" fill="#f2efe6"/>')
    elif hat == 'kepi':
        o.append(f'<path d="M{x - S(3.3):.1f} {y - S(34.5):.1f} L{x - S(2.6):.1f} {y - S(39.5):.1f} L{x + S(3.6):.1f} {y - S(38.5):.1f} L{x + S(3.3):.1f} {y - S(34.5):.1f}Z" fill="{shade(u["coat"], .7)}"/><rect x="{x - S(4.2):.1f}" y="{y - S(35):.1f}" width="{S(4.5):.1f}" height="{S(1):.1f}" fill="#1d1a17"/>')
    elif hat == 'tuque':
        o.append(f'<path d="M{x - S(3.4):.1f} {y - S(34):.1f} Q{x:.1f} {y - S(41):.1f} {x + S(5):.1f} {y - S(37):.1f} L{x + S(3.4):.1f} {y - S(34):.1f}Z" fill="#c8102e"/>')
    elif hat == 'round':
        o.append(f'<ellipse cx="{x:.1f}" cy="{y - S(35):.1f}" rx="{S(5.2):.1f}" ry="{S(1.2):.1f}" fill="#2e2620"/><rect x="{x - S(3):.1f}" y="{y - S(39):.1f}" width="{S(6):.1f}" height="{S(4):.1f}" rx="{S(1.2):.1f}" fill="#2e2620"/>')
    elif hat == 'wrap':
        o.append(f'<path d="M{x - S(3.8):.1f} {y - S(33.5):.1f} Q{x - S(4):.1f} {y - S(38.5):.1f} {x:.1f} {y - S(38.5):.1f} Q{x + S(4):.1f} {y - S(38.5):.1f} {x + S(3.8):.1f} {y - S(33.5):.1f}Z" fill="{"#9a2a20" if kind == "ind_lead" else u.get("sash", "#c98a2e")}" stroke="#2a2118" stroke-width=".4"/>')
        o.append(f'<path d="M{x + S(1.5):.1f} {y - S(38):.1f} q{S(1.5):.1f} {S(-4):.1f} {S(.6):.1f} {S(-8):.1f} q{S(-1.4):.1f} {S(3.5):.1f} {S(-.6):.1f} {S(8):.1f}Z" fill="#f2efe6" stroke="#2a2118" stroke-width=".4"/>')
    # arms and what they hold
    if hold == 'musket':
        o.append(f'<line x1="{x + S(4.5):.1f}" y1="{y - S(13):.1f}" x2="{x + S(5.5):.1f}" y2="{y - S(43):.1f}" stroke="#5a3e26" stroke-width="{S(1.3):.1f}"/><line x1="{x + S(5.4):.1f}" y1="{y - S(41):.1f}" x2="{x + S(5.6):.1f}" y2="{y - S(47):.1f}" stroke="#b8bcc0" stroke-width="{S(.6):.1f}"/>')
        o.append(f'<rect x="{x + S(3.2):.1f}" y="{y - S(28):.1f}" width="{S(2.8):.1f}" height="{S(9):.1f}" fill="{shade(c, .8)}"/>')
    elif hold == 'sword':
        o.append(f'<path d="M{x + S(5):.1f} {y - S(27):.1f} L{x + S(9):.1f} {y - S(33):.1f}" stroke="{shade(c, .85)}" stroke-width="{S(2.8):.1f}" stroke-linecap="round"/><line x1="{x + S(9):.1f}" y1="{y - S(33):.1f}" x2="{x + S(13):.1f}" y2="{y - S(45):.1f}" stroke="#d8dcdf" stroke-width="{S(1):.1f}"/>')
    elif hold == 'flag':
        o.append(f'<rect x="{x - S(6.6):.1f}" y="{y - S(28):.1f}" width="{S(2.6):.1f}" height="{S(8):.1f}" fill="{shade(c, .8)}"/>')
    return ''.join(o)

def mini_base(x, y, s, side, rx=13, ry=5):
    rim = RIM[side]
    return (f'<ellipse cx="{x + S2(s):.1f}" cy="{y + 2.2 * s:.1f}" rx="{rx * s * 1.05:.1f}" ry="{ry * s * 1.1:.1f}" fill="#2a2010" opacity=".3"/>'
            f'<ellipse cx="{x:.1f}" cy="{y + 1.6 * s:.1f}" rx="{rx * s:.1f}" ry="{ry * s:.1f}" fill="{rim}"/>'
            f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx * s:.1f}" ry="{ry * s:.1f}" fill="#7d8a52" stroke="{rim}" stroke-width="{.8 * s:.1f}"/>')
def S2(s): return 1.5 * s

def army(x, y, s, side, lead='gb_off', troop='gb_reg', selected=False):
    """general + standard bearer (or a second warrior) on one base. (x, y) = base centre."""
    o = []
    if selected:
        o.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{17 * s:.1f}" ry="{7 * s:.1f}" fill="none" stroke="#f2c94c" stroke-width="{1.6 * s:.1f}"/>')
    o.append(mini_base(x, y, s, side))
    bx, by = x - 4.5 * s, y - 1.2 * s
    if side in ('gb', 'us', 'spain', 'ne', 'csa', 'pat', 'fen', 'ny', 'pa', 'car', 'oh', 'ky', 'mo', 'lc', 'mar'):
        pole_top = by - 56 * s
        o.append(f'<line x1="{bx - 5 * s:.1f}" y1="{by:.1f}" x2="{bx - 5 * s:.1f}" y2="{pole_top:.1f}" stroke="#4a3420" stroke-width="{1.1 * s:.1f}"/>')
        o.append(f'<circle cx="{bx - 5 * s:.1f}" cy="{pole_top:.1f}" r="{1.2 * s:.1f}" fill="#d8b04a"/>')
        o.append(f'<path d="M{bx - 5 * s:.1f} {pole_top + 2 * s:.1f} q{6 * s:.1f} {-2 * s:.1f} {16 * s:.1f} {1 * s:.1f} l0 {11 * s:.1f} q{-8 * s:.1f} {-2 * s:.1f} {-16 * s:.1f} {0:.1f}Z" fill="none"/>')
        o.append(flag(bx - 5 * s, pole_top + 2 * s, 17 * s, 11 * s, side))
        o.append(figure(bx, by, s * .9, troop, 'flag', side))
    else:
        a_, b_ = FLAGCOL.get(side, FLAGCOL['ind'])
        st = by - 50 * s
        o.append(f'<line x1="{bx - 6 * s:.1f}" y1="{by:.1f}" x2="{bx - 6 * s:.1f}" y2="{st:.1f}" stroke="#4a3420" stroke-width="{1.1 * s:.1f}"/>')
        o.append(f'<path d="M{bx - 6 * s:.1f} {st + 1 * s:.1f} L{bx + 8 * s:.1f} {st + 4 * s:.1f} L{bx - 6 * s:.1f} {st + 8 * s:.1f}Z" fill="{a_}" stroke="#2a2118" stroke-width=".5"/><path d="M{bx - 6 * s:.1f} {st + 3.5 * s:.1f} L{bx + 2 * s:.1f} {st + 4.4 * s:.1f} L{bx - 6 * s:.1f} {st + 5.5 * s:.1f}Z" fill="{b_}"/>')
        for k in range(3):
            fy = st + (11 + k * 4) * s
            o.append(f'<path d="M{bx - 6 * s:.1f} {fy:.1f} q{-2.2 * s:.1f} {1.5 * s:.1f} {-1 * s:.1f} {4 * s:.1f}" stroke="#f2efe6" stroke-width="{1.1 * s:.1f}" fill="none"/>')
        o.append(figure(bx, by, s * .9, troop, 'musket', side))
    o.append(figure(x + 4 * s, y + 1.5 * s, s, lead, 'sword' if side != 'ind' else 'musket', side))
    return ''.join(o)

def ship(x, y, s, side, sails=2, wake=True, heading=1):
    """brig/ship miniature on a water base. heading 1 = bow to the right"""
    o = [f'<ellipse cx="{x + 2 * s:.1f}" cy="{y + 2 * s:.1f}" rx="{20 * s:.1f}" ry="{6.5 * s:.1f}" fill="#20343a" opacity=".25"/>',
         f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{20 * s:.1f}" ry="{6.5 * s:.1f}" fill="#7fa3ae" stroke="{RIM.get(side, "#5a5a50")}" stroke-width="{1.4 * s:.1f}"/>']
    h = heading
    if wake:
        o.append(f'<path d="M{x - h * 16 * s:.1f} {y + 1 * s:.1f} q{h * 6 * s:.1f} {-2 * s:.1f} {h * 10 * s:.1f} {-1 * s:.1f} M{x - h * 15 * s:.1f} {y + 3 * s:.1f} q{h * 6 * s:.1f} {0:.1f} {h * 9 * s:.1f} {-1.5 * s:.1f}" stroke="#eef4f4" stroke-width="{.9 * s:.1f}" fill="none"/>')
    # hull
    hx = lambda v: x + h * v * s
    hull = f'M{hx(-13):.1f} {y - 5 * s:.1f} L{hx(13):.1f} {y - 5.5 * s:.1f} L{hx(16):.1f} {y - 7.5 * s:.1f} L{hx(12):.1f} {y + 1 * s:.1f} L{hx(-11):.1f} {y + 1.2 * s:.1f} L{hx(-14):.1f} {y - 6 * s:.1f}Z'
    o.append(f'<path d="{hull}" fill="#3a2a1e" stroke="#1d1510" stroke-width=".6"/>')
    o.append(f'<path d="M{hx(-13):.1f} {y - 3.4 * s:.1f} L{hx(13.5):.1f} {y - 3.8 * s:.1f}" stroke="#d8b04a" stroke-width="{1.2 * s:.1f}"/>')
    for k in range(5):
        px_ = hx(-9 + k * 4.5)
        o.append(f'<rect x="{px_ - .6 * s:.1f}" y="{y - 4.1 * s:.1f}" width="{1.2 * s:.1f}" height="{1.2 * s:.1f}" fill="#1d1510"/>')
    o.append(f'<path d="M{hx(-13):.1f} {y - 5 * s:.1f} L{hx(13):.1f} {y - 5.5 * s:.1f} L{hx(12):.1f} {y - 7 * s:.1f} L{hx(-12):.1f} {y - 6.6 * s:.1f}Z" fill="#8a6a48"/>')
    # masts and sails
    for mi, mx in enumerate([-5, 5][:sails] if sails == 2 else [-7, 0, 7]):
        mxp = hx(mx); top = y - 36 * s
        o.append(f'<line x1="{mxp:.1f}" y1="{y - 6 * s:.1f}" x2="{mxp:.1f}" y2="{top:.1f}" stroke="#3a2a1e" stroke-width="{1 * s:.1f}"/>')
        for k, (sy0, sw_) in enumerate([(-30, 6.5), (-21, 8)]):
            yy = y + sy0 * s
            o.append(f'<path d="M{mxp - sw_ * s:.1f} {yy:.1f} L{mxp + sw_ * s:.1f} {yy:.1f} Q{mxp + (sw_ + 1.5 * h) * s:.1f} {yy + 4.5 * s:.1f} {mxp + sw_ * s:.1f} {yy + 8 * s:.1f} L{mxp - sw_ * s:.1f} {yy + 8 * s:.1f} Q{mxp - (sw_ - 1.5 * h) * s:.1f} {yy + 4.5 * s:.1f} {mxp - sw_ * s:.1f} {yy:.1f}Z" fill="#efe6cf" stroke="#6e6250" stroke-width=".5"/>')
        if mi == 0:
            o.append(f'<path d="M{mxp:.1f} {top:.1f} l{-h * 9 * s:.1f} {1.5 * s:.1f} l{h * 9 * s:.1f} {1.5 * s:.1f}Z" fill="{ {"gb": "#b5232b", "us": "#2f5a96"}.get(side, FLAGCOL.get(side, ("#888", ""))[0])}"/>')
    # ensign at the stern
    o.append(f'<line x1="{hx(-13):.1f}" y1="{y - 6 * s:.1f}" x2="{hx(-15):.1f}" y2="{y - 14 * s:.1f}" stroke="#3a2a1e" stroke-width="{.7 * s:.1f}"/>')
    o.append(flag(hx(-15) - (7 * s if h > 0 else 0), y - 14 * s, 7 * s, 4.5 * s, side))
    return ''.join(o)

# ---------------------------------------------------------------- plates
def name_plate(x, y, name, side, garrison=None, tier=0, w=None, s=1.0):
    """parchment plate centred at (x, y) top. tier = number of pips"""
    col = {'gb': '#b5232b', 'us': '#2f5a96', 'ind': '#c98a2e', 'n': '#6b6a60'}[side]
    fs = 11 * s
    w = w or (len(name) * fs * .6 + (34 if garrison else 16) * s)
    h = 17 * s
    o = [f'<rect x="{x - w / 2:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{3 * s:.1f}" fill="#f6efdc" stroke="#3b2f22" stroke-width="{.9 * s:.1f}"/>',
         f'<rect x="{x - w / 2:.1f}" y="{y:.1f}" width="{5 * s:.1f}" height="{h:.1f}" rx="{2 * s:.1f}" fill="{col}"/>',
         f'<text x="{x - w / 2 + 9 * s:.1f}" y="{y + 12 * s:.1f}" font-size="{fs:.1f}" font-weight="700" fill="#1f1a14">{name}</text>']
    if garrison:
        o.append(f'<text x="{x + w / 2 - 5 * s:.1f}" y="{y + 12 * s:.1f}" text-anchor="end" font-size="{9.5 * s:.1f}" font-weight="600" fill="#5a4a36">{garrison}</text>')
    for k in range(tier):
        o.append(f'<rect x="{x - 5 * s + k * 5 * s:.1f}" y="{y + h - 2:.1f}" width="{3.4 * s:.1f}" height="{3.4 * s:.1f}" transform="rotate(45 {x - 3.3 * s + k * 5 * s:.1f} {y + h:.1f})" fill="#c9a24a" stroke="#3b2f22" stroke-width=".5"/>')
    return ''.join(o)

def army_banner(x, y, name, men, side, units=0, maxu=0, morale=1.0, s=1.0, selected=False):
    """dark plate above an army: name, strength, unit pips. (x, y) = bottom centre"""
    col = {'gb': '#b5232b', 'us': '#2f5a96', 'ind': '#c98a2e'}[side]
    fs = 11.5 * s
    w = max(len(name) * fs * .62, len(men) * 9.5 * s * .6 + 10 * s) + 18 * s
    h = 30 * s
    top = y - h - 5 * s
    o = [f'<path d="M{x - 4 * s:.1f} {y - 5 * s:.1f} L{x:.1f} {y:.1f} L{x + 4 * s:.1f} {y - 5 * s:.1f}Z" fill="#1d1a16"/>',
         f'<rect x="{x - w / 2:.1f}" y="{top:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{3 * s:.1f}" fill="#1d1a16" stroke="{"#f2c94c" if selected else col}" stroke-width="{(2 if selected else 1.2) * s:.1f}"/>',
         f'<rect x="{x - w / 2 + 2 * s:.1f}" y="{top + 2 * s:.1f}" width="{w - 4 * s:.1f}" height="{3 * s:.1f}" rx="{1 * s:.1f}" fill="{col}"/>',
         f'<text x="{x:.1f}" y="{top + 16 * s:.1f}" text-anchor="middle" font-size="{fs:.1f}" font-weight="700" fill="#f4ecd6">{name}</text>',
         f'<text x="{x:.1f}" y="{top + 26.5 * s:.1f}" text-anchor="middle" font-size="{9.5 * s:.1f}" fill="#cfc6b0">{men}</text>']
    return ''.join(o)


def tent(x, y, s, col='#efe8d6'):
    return (f'<path d="M{x - 3 * s:.1f} {y:.1f} L{x:.1f} {y - 4 * s:.1f} L{x + 3 * s:.1f} {y:.1f}Z" fill="{col}" stroke="#5a4a36" stroke-width=".6"/>'
            f'<path d="M{x:.1f} {y - 4 * s:.1f} L{x + 3 * s:.1f} {y:.1f} L{x + 4.5 * s:.1f} {y - 1 * s:.1f} L{x + 1.6 * s:.1f} {y - 4.6 * s:.1f}Z" fill="{shade(col, .8)}" stroke="#5a4a36" stroke-width=".6"/>')

def siege_ring(x, y, s, rx=26, ry=12):
    o = [f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx * s:.1f}" ry="{ry * s:.1f}" fill="none" stroke="#6b2f24" stroke-width="{1.2 * s:.1f}" stroke-dasharray="{3 * s:.1f} {2 * s:.1f}"/>']
    for k in range(9):
        a = math.pi * (.15 + k * .125) if k < 9 else 0
        tx, ty = x + math.cos(a + math.pi) * rx * s * .98, y - math.sin(a) * ry * s * -.98
        o.append(tent(tx, ty, s * .8))
    return ''.join(o)

def swords_badge(x, y, r=11):
    return (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="#c9a24a" stroke="#1b1a14" stroke-width="1.6"/>'
            f'<path d="M{x - r * .5:.1f} {y - r * .5:.1f} L{x + r * .5:.1f} {y + r * .5:.1f} M{x + r * .5:.1f} {y - r * .5:.1f} L{x - r * .5:.1f} {y + r * .5:.1f} M{x - r * .6:.1f} {y + r * .2:.1f} L{x - r * .2:.1f} {y + r * .6:.1f} M{x + r * .2:.1f} {y + r * .6:.1f} L{x + r * .6:.1f} {y + r * .2:.1f}" stroke="#1b1a14" stroke-width="{r * .17:.1f}" stroke-linecap="round"/>')

def pin(x, y, side, s=1.0):
    col = {'gb': '#b5232b', 'us': '#2f5a96', 'ind': '#c98a2e', 'n': '#6b6a60'}[side]
    return (f'<line x1="{x:.1f}" y1="{y:.1f}" x2="{x:.1f}" y2="{y - 18 * s:.1f}" stroke="#3b2a1c" stroke-width="{1.2 * s:.1f}"/>'
            f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{3 * s:.1f}" ry="{1.3 * s:.1f}" fill="#3b2a1c" opacity=".4"/>' + flag(x, y - 18 * s, 11 * s, 7 * s, side if side in ('gb', 'us') else 'ind'))

def name_plate2(x, y, name, side, garrison=None, tier=0, s=1.0):
    """plate centred on x with its top at y; small shield before the garrison number"""
    col = {'gb': '#b5232b', 'us': '#2f5a96', 'ind': '#c98a2e', 'n': '#6b6a60'}[side]
    fs = 11 * s
    gw = (len(garrison) * 6 * s + 14 * s) if garrison else 0
    w = len(name) * fs * .62 + 16 * s + gw
    h = 17 * s
    x0 = x - w / 2
    o = [f'<rect x="{x0:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{3 * s:.1f}" fill="#f6efdc" stroke="#3b2f22" stroke-width="{.9 * s:.1f}"/>',
         f'<rect x="{x0 + 1:.1f}" y="{y + 1:.1f}" width="{4 * s:.1f}" height="{h - 2:.1f}" rx="{1.5 * s:.1f}" fill="{col}"/>',
         f'<text x="{x0 + 9 * s:.1f}" y="{y + 12.2 * s:.1f}" font-size="{fs:.1f}" font-weight="700" fill="#1f1a14">{name}</text>']
    if garrison:
        gx = x0 + w - gw
        o.append(f'<path d="M{gx + 2 * s:.1f} {y + 4 * s:.1f} h{6 * s:.1f} v{4 * s:.1f} q0 {4 * s:.1f} {-3 * s:.1f} {5 * s:.1f} q{-3 * s:.1f} {-1 * s:.1f} {-3 * s:.1f} {-5 * s:.1f}Z" fill="{col}"/>')
        o.append(f'<text x="{gx + 11 * s:.1f}" y="{y + 12.2 * s:.1f}" font-size="{10 * s:.1f}" font-weight="600" fill="#4a3c2c">{garrison}</text>')
    for k in range(tier):
        cx = x - (tier - 1) * 3.5 * s + k * 7 * s
        o.append(f'<rect x="{cx - 2.4 * s:.1f}" y="{y + h - 2.4 * s:.1f}" width="{4.8 * s:.1f}" height="{4.8 * s:.1f}" transform="rotate(45 {cx:.1f} {y + h:.1f})" fill="#c9a24a" stroke="#3b2f22" stroke-width=".6"/>')
    return ''.join(o)
