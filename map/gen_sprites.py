"""Piece sprites for the in-game campaign map (SVG strings with an anchor point)."""
import json
from pieces import *
out = {}
def svgdoc(body, w, h): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w*2}" height="{h*2}" viewBox="0 0 {w} {h}"><g font-family="sans-serif">{body}</g></svg>'
SET_FN = {'village': village, 'town': town, 'city': city, 'fort_wood': palisade_fort, 'fort_earth': lambda x, y, s, sd: star_fort(x, y, s, sd),
          'fort_stone': lambda x, y, s, sd: star_fort(x, y, s, sd, stone=True), 'naval': naval_yard, 'native': native_village}
SC = {'village': 1.9, 'town': 1.7, 'city': 1.45, 'fort_wood': 1.6, 'fort_earth': 1.45, 'fort_stone': 1.45, 'naval': 1.45, 'native': 1.8}
FACS = ['gb', 'us', 'ny', 'pa', 'car', 'oh', 'ky', 'mo', 'lc', 'mar', 'conf', 'miami', 'lenape', 'wyandot', 'odawa', 'ojibwe', 'miss', 'pota', 'six', 'sauk', 'free', 'spain', 'cherokee', 'chickasaw', 'ne', 'csa', 'pat', 'fen']
for k, fn in SET_FN.items():
    for fc in (FACS if k not in ('village', 'town', 'native') else ['any']):
        body = fn(60, 64, SC[k], fc if fc != 'any' else 'gb')
        out[f'{k}_{fc}'] = {'svg': svgdoc(body, 120, 96), 'w': 120, 'h': 96, 'ax': 60, 'ay': 64}
TROOPS = {'gb': ('gb_off', 'gb_reg'), 'us': ('us_off', 'us_reg'), 'conf': ('ind_lead', 'ind'), 'three': ('ind_lead', 'ind_three'), 'six': ('ind_lead', 'ind_six'),
          'sen': ('ind_lead', 'ind_sen'), 'sauk': ('ind_lead', 'ind_sauk'), 'free': ('ind_lead', 'ind'), 'spain': ('spain_off', 'spain_reg'), 'cherokee': ('ind_lead', 'ind_cher'),
          'chickasaw': ('ind_lead', 'ind_chic'), 'ny': ('us_off', 'us_reg'), 'pa': ('us_off', 'us_reg'), 'car': ('us_off', 'us_reg'), 'oh': ('us_off', 'us_reg'), 'ky': ('us_off', 'us_reg'), 'mo': ('us_off', 'us_reg'), 'lc': ('gb_off', 'gb_reg'), 'mar': ('gb_off', 'gb_reg'), 'miami': ('ind_lead', 'ind'), 'lenape': ('ind_lead', 'ind'), 'wyandot': ('ind_lead', 'ind'), 'odawa': ('ind_lead', 'ind_three'), 'ojibwe': ('ind_lead', 'ind_three'), 'miss': ('ind_lead', 'ind_three'), 'pota': ('ind_lead', 'ind_three'), 'ne': ('us_off', 'ne_reg'), 'csa': ('csa_off', 'csa_reg'), 'pat': ('militia', 'pat_mil'), 'fen': ('us_off', 'fen_reg')}
for fc, (lead, troop) in TROOPS.items():
    for sel in (0, 1):
        out[f'army_{fc}{"_sel" if sel else ""}'] = {'svg': svgdoc(army(30, 72, 1.0, fc, lead, troop, selected=bool(sel)), 62, 82), 'w': 62, 'h': 82, 'ax': 30, 'ay': 72}
for fc in ('gb', 'us', 'ne', 'csa', 'ny', 'pa', 'oh', 'lc', 'mar'):
    for hd in (1, -1):
        out[f'ship_{fc}_{"r" if hd > 0 else "l"}'] = {'svg': svgdoc(ship(28, 42, 1.0, fc, heading=hd), 56, 52), 'w': 56, 'h': 52, 'ax': 28, 'ay': 42}
out['tent'] = {'svg': svgdoc(tent(8, 10, 1.6), 16, 12), 'w': 16, 'h': 12, 'ax': 8, 'ay': 10}
open(__import__('os').path.join(__import__('os').environ.get('GAME', __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..')), 'camppieces.js'), 'w').write('/* Campaign map miniatures (generated SVG). */\nwindow.CPIECES=' + json.dumps(out, separators=(',', ':')) + ';\n')
print(len(out), 'sprites')
