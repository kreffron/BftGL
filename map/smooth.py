"""Smooth region borders. Each region's mask is blurred and every land pixel goes to the region with the strongest
blurred value, which rounds off the pixel stair-steps. The gap between the strongest and second-strongest value also
gives an anti-aliased border line."""
import numpy as np
from scipy import ndimage


def soft_regions(L, sigma, land=None):
    """L: int array of region ids, -1 for water. Returns (labels, margin, second) where margin = best - second
    blurred value, and second is the runner-up region id (-1 where none)."""
    H, W = L.shape
    if land is None:
        land = L >= 0
    best = np.zeros((H, W), np.float32); sec = np.zeros((H, W), np.float32)
    lab = np.full((H, W), -1, np.int32); lab2 = np.full((H, W), -1, np.int32)
    pad = int(3 * sigma) + 2
    ids = np.unique(L[L >= 0])
    objs = ndimage.find_objects(np.where(L >= 0, L + 1, 0))
    for i in ids:
        sl = objs[i]
        if sl is None:
            continue
        y0, y1 = max(0, sl[0].start - pad), min(H, sl[0].stop + pad)
        x0, x1 = max(0, sl[1].start - pad), min(W, sl[1].stop + pad)
        v = ndimage.gaussian_filter((L[y0:y1, x0:x1] == i).astype(np.float32), sigma)
        b, s_, l1, l2 = best[y0:y1, x0:x1], sec[y0:y1, x0:x1], lab[y0:y1, x0:x1], lab2[y0:y1, x0:x1]
        win = v > b
        mid = ~win & (v > s_)
        s_[win] = b[win]; l2[win] = l1[win]
        b[win] = v[win]; l1[win] = i
        s_[mid] = v[mid]; l2[mid] = i
    lab[~land] = -1
    return lab, best - sec, lab2


def border_line(margin, lab, lab2, sigma, half_width, strength=.7):
    """Anti-aliased line along borders between two land regions."""
    d = margin * sigma / .8          # rough distance to the border in pixels
    line = np.clip(half_width + .5 - d, 0, 1) * strength
    line[(lab < 0) | (lab2 < 0)] = 0
    return line
