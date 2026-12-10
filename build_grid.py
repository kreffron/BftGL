"""Build the campaign's movement grid from provmap.png and append it to campdata.js as CDATA.GRID.
Each cell (CS map units square) holds the index of the province it lies in, or 255 for water.
Run again whenever provmap.png changes: python3 build_grid.py"""
import base64, os, re
from collections import Counter
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
dst = os.path.join(here, 'campdata.js')
src = open(dst, encoding='utf-8').read()
m = re.search(r'"W":(\d+),"H":(\d+)', src)
W, H = int(m.group(1)), int(m.group(2))
im = Image.open(os.path.join(here, 'provmap.png')).convert('RGB')
pw, ph = im.size
sx, sy = pw / W, ph / H
px = im.load()
CS = 12
gw, gh = (W + CS - 1) // CS, (H + CS - 1) // CS
out = bytearray(gw * gh)
for j in range(gh):
    for i in range(gw):
        c = Counter()
        for fx, fy in ((.5, .5), (.2, .2), (.8, .2), (.2, .8), (.8, .8)):
            x, y = min(pw - 1, int((i + fx) * CS * sx)), min(ph - 1, int((j + fy) * CS * sy))
            c[px[x, y][0]] += 1
        land = [(n, v) for v, n in c.items() if v != 255]
        # a cell is land when at least two of five samples are land (keeps narrow necks of land passable)
        out[j * gw + i] = max(land)[1] if land and sum(n for n, v in land) >= 2 else 255
src = re.sub(r'\nCDATA\.GRID=.*\n?$', '\n', src.rstrip('\n') + '\n')
src = src.rstrip('\n') + f'\nCDATA.GRID={{"cs":{CS},"w":{gw},"h":{gh},"p":"{base64.b64encode(bytes(out)).decode()}"}};\n'
open(dst, 'w', encoding='utf-8').write(src)
print(f'grid {gw}x{gh}, cell {CS}, land cells {sum(1 for b in out if b != 255)}')
