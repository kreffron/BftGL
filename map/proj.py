import math, numpy as np
P1, P2, LAT0, LON0 = math.radians(40), math.radians(47), math.radians(43.5), math.radians(-76)
n = math.log(math.cos(P1) / math.cos(P2)) / math.log(math.tan(math.pi / 4 + P2 / 2) / math.tan(math.pi / 4 + P1 / 2))
F = math.cos(P1) * math.tan(math.pi / 4 + P1 / 2) ** n / n
R0 = F / math.tan(math.pi / 4 + LAT0 / 2) ** n
def lcc(lon, lat):
    la = math.radians(max(-89, min(89, lat)))
    r = F / math.tan(math.pi / 4 + la / 2) ** n
    t = n * (math.radians(lon) - LON0)
    return r * math.sin(t), R0 - r * math.cos(t)
samples = [lcc(lo, la) for lo in np.linspace(-93, -59, 60) for la in (34, 50)] + [lcc(lo, la) for lo in (-93, -59) for la in np.linspace(34, 50, 40)]
xs = [p[0] for p in samples]; ys = [p[1] for p in samples]
XMIN, XMAX, YMIN, YMAX = min(xs), max(xs), min(ys), max(ys)
padx, pady = (XMAX - XMIN) * .015, (YMAX - YMIN) * .02
XMIN -= padx; XMAX += padx; YMIN -= pady; YMAX += pady
def make(width, ox=0, oy=0):
    S = width / (XMAX - XMIN)
    def f(lon, lat):
        x, y = lcc(lon, lat)
        return ((x - XMIN) * S - ox, (YMAX - y) * S - oy)
    return f
