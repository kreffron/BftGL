"""Roads, trails and portages drawn smoothly: on a transparent layer at three times the size, then shrunk, so the
lines come out anti-aliased instead of stair-stepped."""
import math
from PIL import Image, ImageDraw

SS = 3


def road_layer(roads, size, k=1):
    """roads: [{'kind', 'pts'}] in board pixels at scale 1; size: (W, H) of the target; k: target scale."""
    W, H = size
    m = k * SS
    lay = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0))
    dd = ImageDraw.Draw(lay)

    def dashed(p0, p1, col, w, on, off):
        L = math.dist(p0, p1)
        if L < 1e-6: return
        n = max(1, int(L / (on + off)))
        for i in range(n):
            t0, t1 = i * (on + off) / L, min(1, (i * (on + off) + on) / L)
            dd.line([(p0[0] + (p1[0] - p0[0]) * t0, p0[1] + (p1[1] - p0[1]) * t0),
                     (p0[0] + (p1[0] - p0[0]) * t1, p0[1] + (p1[1] - p0[1]) * t1)], fill=col, width=w)

    def cap(p, w, col):
        dd.ellipse([p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2], fill=col)

    for r in roads:
        if r['kind'] != 'road': continue
        pts = [(x * m, y * m) for x, y in r['pts']]
        dd.line(pts, fill=(250, 240, 214, 200), width=6 * m, joint='curve'); cap(pts[0], 6 * m, (250, 240, 214, 200)); cap(pts[-1], 6 * m, (250, 240, 214, 200))
    for r in roads:
        pts = [(x * m, y * m) for x, y in r['pts']]
        if r['kind'] == 'road':
            dd.line(pts, fill=(110, 74, 40, 255), width=3 * m, joint='curve'); cap(pts[0], 3 * m, (110, 74, 40, 255)); cap(pts[-1], 3 * m, (110, 74, 40, 255))
        elif r['kind'] == 'trail':
            for i in range(len(pts) - 1): dashed(pts[i], pts[i + 1], (110, 74, 40, 230), 2 * m, 7 * m, 5 * m)
        else:
            for i in range(len(pts) - 1): dashed(pts[i], pts[i + 1], (40, 96, 120, 230), 2 * m, 3 * m, 6 * m)
    return lay.resize((W, H), Image.LANCZOS)
