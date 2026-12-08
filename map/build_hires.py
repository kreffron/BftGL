"""A sharper campaign board: the same regions and roads as game_base.jpg, drawn on the map rendered at twice the size.
Needs great_lakes_1812_5760.jpg (SS=1 python3 render.py 5760 _5760), PROV.npy and campaign.json from build_provinces.py."""
import json, math
import numpy as np
from PIL import Image, ImageDraw
K = 2
PROV = np.load('PROV.npy').astype(np.int32)
base = Image.open('great_lakes_1812_5760.jpg').convert('RGB')
W, H = base.size
P2 = np.asarray(Image.fromarray((PROV + 1).astype(np.uint16).astype(np.int32)).resize((W, H), Image.NEAREST)).astype(np.int32) - 1
# round off the stair-steps that doubling the region map leaves, then draw an anti-aliased border
from smooth import soft_regions, border_line
lab, margin, lab2 = soft_regions(P2, 2.6)
line = border_line(margin, lab, lab2, 2.6, 1.5)
arr = np.asarray(base, dtype=np.float32)
arr = arr * (1 - line[..., None]) + np.array([70, 55, 40], np.float32) * line[..., None]
img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
from roads import road_layer
img = Image.alpha_composite(img.convert('RGBA'), road_layer(json.load(open('campaign.json'))['roads'], img.size, K)).convert('RGB')
img.save('game_base_hi.jpg', quality=82, optimize=True, progressive=True)
print('ok', img.size)
