"""Minimal shapefile + dbf reader (no dependencies). Supports polygon and polyline shapes."""
import struct

def read_dbf(path):
    with open(path, 'rb') as f:
        data = f.read()
    n = struct.unpack('<I', data[4:8])[0]
    hlen, rlen = struct.unpack('<HH', data[8:12])
    fields = []
    pos = 32
    while data[pos] != 0x0D:
        name = data[pos:pos + 11].split(b'\0')[0].decode('latin1')
        ftype = chr(data[pos + 11])
        flen = data[pos + 16]
        fields.append((name, ftype, flen))
        pos += 32
    recs = []
    for i in range(n):
        off = hlen + i * rlen + 1
        rec = {}
        for name, ftype, flen in fields:
            raw = data[off:off + flen]
            off += flen
            s = raw.decode('utf-8', 'replace').strip().strip('\x00').strip()
            if ftype in 'NF':
                try:
                    rec[name] = float(s) if s else None
                except ValueError:
                    rec[name] = None
            else:
                rec[name] = s
        recs.append(rec)
    return recs

def read_shp(path, bbox=None):
    """Yield (index, parts) where parts is a list of [(lon,lat),...]. bbox=(minx,miny,maxx,maxy) skips records outside."""
    with open(path, 'rb') as f:
        data = f.read()
    pos = 100
    idx = 0
    out = []
    L = len(data)
    while pos < L:
        clen = struct.unpack('>I', data[pos + 4:pos + 8])[0] * 2
        rec = data[pos + 8:pos + 8 + clen]
        pos += 8 + clen
        st = struct.unpack('<i', rec[:4])[0]
        if st in (3, 5, 13, 15, 23, 25):
            xmin, ymin, xmax, ymax = struct.unpack('<4d', rec[4:36])
            if bbox and (xmax < bbox[0] or xmin > bbox[2] or ymax < bbox[1] or ymin > bbox[3]):
                idx += 1
                continue
            npart, npt = struct.unpack('<2i', rec[36:44])
            parts = list(struct.unpack('<%di' % npart, rec[44:44 + 4 * npart]))
            ptoff = 44 + 4 * npart
            pts = struct.unpack('<%dd' % (2 * npt), rec[ptoff:ptoff + 16 * npt])
            parts.append(npt)
            pl = []
            for a, b in zip(parts[:-1], parts[1:]):
                pl.append([(pts[2 * k], pts[2 * k + 1]) for k in range(a, b)])
            out.append((idx, st, pl))
        idx += 1
    return out
