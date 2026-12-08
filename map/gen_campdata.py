"""Write campdata.js: map data, factions, technologies and two starting dates (1800 and 1812)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.environ.get('GAME', os.path.join(HERE, '..'))
import json
import numpy as np
from proj import make
d = json.load(open('campaign.json'))
_f = make(2880)
P = np.load('P.npy')
KEYS = ['UC', 'LC', 'NB', 'NS', 'CB', 'PE', 'NF', 'RL', 'ME', 'MA', 'NH', 'VT', 'NY', 'CT', 'RI', 'NJ', 'PA', 'DE', 'MD', 'VA', 'KY', 'TN', 'NC', 'OH', 'IN', 'IL', 'MI', 'MO', 'SC', 'GA', 'AL', 'MS']

UNION = ['us', 'ny', 'pa', 'ne', 'car', 'oh', 'ky', 'mo']
CROWN = ['gb', 'lc', 'mar']
NATIONS = ['conf', 'miami', 'lenape', 'wyandot', 'odawa', 'ojibwe', 'miss', 'pota', 'sauk', 'six', 'cherokee', 'chickasaw']
def fac(name, short, col, bside, troops, play, blurb, **kw):
    d = {'name': name, 'short': short, 'col': col, 'bside': bside, 'troops': troops, 'play': play, 'blurb': blurb}; d.update(kw); return d
B = ['1800', '1812']
FACTIONS = {
 # the Union: states that go to war together when Washington does, unless they refuse
 'us':  fac('Virginia and the Capital', 'Virginian', '#2f5a96', 'us', 'us', B, 'The Old Dominion, Maryland and the federal city. You speak for the Union: when you declare war, the other states are expected to follow.', bloc='union', lead=1),
 'ny':  fac('New York', 'New Yorker', '#3d8fd0', 'us', 'us', B, 'The Empire State and New Jersey: the Hudson, the Mohawk, the long border with the Canadas, and the best harbour on the coast.', bloc='union'),
 'pa':  fac('Pennsylvania', 'Pennsylvanian', '#5560b8', 'us', 'us', B, 'Philadelphia\'s money, Pittsburgh\'s forges and the road to the Ohio. Presque Isle is your door to Lake Erie.', bloc='union'),
 'ne':  fac('New England', 'New Englander', '#6aa0b8', 'us', 'us', B, 'Boston, the ports of Maine, Vermont and Connecticut. Rich in ships and trade, and no friend to a war with Britain.', bloc='union'),
 'car': fac('The Carolinas and Georgia', 'Carolinian', '#8aa4c8', 'us', 'us', B, 'Tobacco, rice and cotton country, pressing on the Cherokee lands to the west.', bloc='union'),
 'oh':  fac('Ohio and Indiana', 'Ohioan', '#2a9a9a', 'us', 'us', B, 'The new Northwest: forts, land offices and settlers pouring across the Ohio into contested country.', bloc='union'),
 'ky':  fac('Kentucky and Tennessee', 'Kentuckian', '#20506a', 'us', 'us', B, 'Riflemen of the backcountry, from the Bluegrass to the Cumberland. Quick to raise volunteers, quick to quarrel.', bloc='union'),
 'mo':  fac('Missouri and Illinois', 'Missourian', '#7d6fc0', 'us', 'us', ['1812'], 'St. Louis and the river towns, the gateway to the West, with the Sauk and Osage all around.', bloc='union'),
 # the Crown: colonies under one governor-general
 'gb':  fac('Upper Canada', 'Upper Canadian', '#b5232b', 'gb', 'gb', B, 'York, Kingston and the Niagara frontier: a thin line of Loyalist farms facing the Americans. You speak for the Crown in North America.', bloc='crown', lead=1),
 'lc':  fac('Lower Canada', 'Canadien', '#e0603a', 'gb', 'gb', B, 'Quebec and Montreal, the oldest colony: seigneurs, voyageurs, the fortress, and the St. Lawrence.', bloc='crown'),
 'mar': fac('The Maritimes', 'Maritimer', '#8a2048', 'gb', 'gb', B, 'Halifax and the Atlantic colonies: the Royal Navy\'s base, privateers, timber and fish.', bloc='crown'),
 # the nations
 'conf': fac("Tecumseh's Confederacy", 'Confederacy', '#c27a1e', 'gb', 'ind', B, 'Unite the nations of the Old Northwest and stop the American advance across the Ohio.', name1800='Shawnee of Tecumseh', short1800='Shawnee'),
 'miami': fac('Miami Nation', 'Miami', '#9a8a3a', 'gb', 'ind', B, 'Little Turtle\'s people at the head of the Wabash and the Maumee, who once broke two American armies.'),
 'lenape': fac('Lenape', 'Lenape', '#8a6a3a', 'gb', 'ind', B, 'The Delaware, driven west for a century, now on the White River and the Thames. Find a home that lasts.'),
 'wyandot': fac('Wyandot', 'Wyandot', '#a0461e', 'gb', 'ind', B, 'Keepers of the council fire at Sandusky and Brownstown, respected by every nation of the Northwest.'),
 'odawa': fac('Odawa', 'Odawa', '#3f8a5a', 'gb', 'ind', B, 'Traders of the lakes from L\'Arbre Croche to Manitoulin and the Maumee.'),
 'ojibwe': fac('Ojibwe', 'Ojibwe', '#5f7a2a', 'gb', 'ind', B, 'The great nation of the upper lakes, from Saginaw Bay to Lake Superior. Vast country, few people.'),
 'miss': fac('Mississauga', 'Mississauga', '#8aa03a', 'gb', 'ind', B, 'Anishinaabe of the north shore of Lake Ontario, surrounded by settlers who bought your land by treaty.'),
 'pota': fac('Potawatomi', 'Potawatomi', '#b07a5a', 'gb', 'ind', B, 'Masters of the St. Joseph, the Kankakee and Chicagou, between the lakes and the prairie.'),
 'sauk': fac('Sauk, Meskwaki and Ho-Chunk', 'Sauk', '#7a2a20', 'gb', 'ind', B, "Black Hawk's people on the Rock River and the Mississippi, with the Ho-Chunk and Menominee to the north."),
 'six': fac('Haudenosaunee', 'Six Nations', '#6a4a8a', 'gb', 'ind', B, 'The Six Nations, split by the border: the Grand River and the St. Lawrence under the Crown, the Seneca and Oneida in New York. Hold the League together.'),
 'cherokee': fac('Cherokee Nation', 'Cherokee', '#1e6e5e', 'gb', 'ind', B, 'Hold the southern mountains and valleys against the settlers. Trade, build schools and presses, and choose your friends carefully.'),
 'chickasaw': fac('Chickasaw Nation', 'Chickasaw', '#7a4a2a', 'gb', 'ind', B, 'Masters of the bluffs on the Mississippi, feared warriors and shrewd traders between the Americans and the Spanish.'),
 'spain': fac('Spanish Louisiana', 'Spanish', '#e0c040', 'gb', 'gb', ['1800'], 'A thinly held colony west of the Mississippi. Napoleon wants it back to sell to the Americans. Will you let it go?'),
 'csa': fac('Confederate States', 'Confederate', '#7a7466', 'gb', 'us', [], 'The seceded South.'),
 'pat': fac('Republic of Canada', 'Patriote', '#3a8a4a', 'us', 'gb', [], 'The rebels of 1837.'),
 'fen': fac('Fenian Brotherhood', 'Fenian', '#2f7a3a', 'us', 'us', [], 'Irish veterans who mean to take Canada hostage.'),
 'free': fac('Independent nations', 'Independent', '#7a7466', 'us', 'ind', [], 'Nations and trading towns that have not taken a side.'),
}
COATS = {'csa': {'reg': '#8a8b80', 'mil': '#9a8a66', 'cav': '#8a8b80', 'art': '#8a8b80'}, 'spain': {'line': '#e8e2d2', 'can': '#d8d0bc'}, 'fen': {'reg': '#2f6b3a', 'mil': '#3a5a3a'},
         'pat': {'can': '#6e5a3e', 'lt': '#4a5a3a'}, 'ne': {'mil': '#3a4a5e'}, 'ky': {'mil': '#6a5a3e'}, 'oh': {'mil': '#5a4a36'}, 'lc': {'can': '#4a4a3a'}, 'mar': {'can': '#2a3a5a'}}
for k, v in COATS.items(): FACTIONS[k]['coats'] = v

IND_OWNER = {
 'prophetstown': 'conf', 'peoria': 'conf', 'wapakoneta': 'conf', 'hogcreek': 'conf', 'lewistown': 'conf', 'greenville': 'conf',
 'mississinewa': 'miami', 'kekionga': 'miami', 'eelriver': 'miami', 'thorntown': 'miami', 'piankashaw': 'miami',
 'moraviantown': 'lenape', 'andersontown': 'lenape', 'muncietown': 'lenape', 'whiteriver': 'lenape', 'goshen': 'lenape',
 'brownstown': 'wyandot', 'uppersandusky': 'wyandot', 'bigspring': 'wyandot', 'crane': 'wyandot',
 'arbrecroche': 'odawa', 'grandtraverse': 'odawa', 'manistee': 'odawa', 'rochedeboeuf': 'odawa', 'wikwemikong': 'odawa',
 'saginaw': 'ojibwe', 'lacduflambeau': 'ojibwe', 'lapointe': 'ojibwe', 'lanse': 'ojibwe', 'michipicoten': 'ojibwe', 'nipigon': 'ojibwe',
 'saugeen': 'miss', 'huron_tract': 'miss', 'ricelake': 'miss', 'simcoe': 'miss', 'credit': 'miss',
 'stjoseph': 'pota', 'kankakee': 'pota', 'milwaukee': 'pota', 'nottawaseppi': 'pota', 'fivemedals': 'pota',
 'saukenuk': 'sauk', 'portage': 'sauk', 'menominee': 'sauk', 'meskwaki': 'sauk', 'winnebago': 'sauk', 'rockriver': 'sauk',
 'grandriver': 'six', 'tyendinaga': 'six', 'kahnawake': 'six', 'akwesasne': 'six', 'buffalocreek': 'six', 'oneida': 'six', 'allegany': 'six', 'onondaga': 'six',
 'chota': 'cherokee', 'oostanaula': 'cherokee', 'willstown': 'cherokee', 'etowah': 'cherokee', 'quallatown': 'cherokee',
 'chickasaw': 'chickasaw', 'colbert': 'chickasaw', 'hatchie': 'chickasaw', 'tombigbee': 'chickasaw',
 'nipissing': 'free', 'algonquin': 'free', 'ioway': 'free', 'osage': 'free', 'lacstjean': 'free', 'wemotaci': 'free', 'catawba': 'free', 'quapaw': 'free',
}
NEUTRAL_OWNER = {'frenchtown': 'gb', 'greenbay': 'free', 'prairie': 'free', 'fortdearborn': 'pota'}
# how things stood in 1800: owner, and a different name and kind where the place was not yet what it became
AT1800 = {
 'detroit': ('us',), 'mackinac': ('us',), 'frenchtown': ('us',), 'fortdearborn': ('pota', 'Chicagou', 'native'), 'prophetstown': ('miami', 'Ouiatenon', 'native'),
 'ftharrison': ('miami', 'Terre Haute', 'native'), 'brownstown': ('wyandot',), 'stjoseph': ('pota',), 'kankakee': ('pota',), 'peoria': ('free',), 'mississinewa': ('miami',),
 'kekionga': ('miami',), 'moraviantown': ('lenape',), 'wapakoneta': ('conf',), 'ftstephenson': ('wyandot', 'Lower Sandusky', 'native'), 'boonslick': ('free', 'Osage hunting grounds', 'native'),
 'stlouis': ('spain',), 'newmadrid': ('spain',), 'capegirardeau': ('spain',), 'stegenevieve': ('spain',), 'arkpost': ('spain',), 'littlerock': ('free', 'Quapaw villages', 'native'),
 'huntsville': ('cherokee', 'Tennessee Valley towns', 'native'), 'murfreesboro': ('cherokee', 'Duck River hunting grounds', 'native'), 'memphis': ('chickasaw', 'Chickasaw Bluffs', 'native'),
 'prescott': ('gb',), 'sackets': ('us',), 'batavia': ('us',), 'jeffersonville': ('us',), 'brookville': ('us',), 'urbana': ('us',),
}
# the big powers split by state or colony
US_SPLIT = {'VA': 'us', 'MD': 'us', 'DE': 'us', 'NY': 'ny', 'NJ': 'ny', 'PA': 'pa', 'ME': 'ne', 'NH': 'ne', 'VT': 'ne', 'MA': 'ne', 'CT': 'ne', 'RI': 'ne',
            'NC': 'car', 'SC': 'car', 'GA': 'car', 'OH': 'oh', 'IN': 'oh', 'MI': 'oh', 'UC': 'oh', 'KY': 'ky', 'TN': 'ky', 'AL': 'ky', 'MS': 'ky', 'MO': 'mo', 'IL': 'mo', 'AR': 'mo'}
GB_SPLIT = {'UC': 'gb', 'NY': 'gb', 'MI': 'gb', 'OH': 'gb', 'LC': 'lc', 'NS': 'mar', 'NB': 'mar', 'CB': 'mar', 'PE': 'mar', 'ME': 'mar'}
def split(o, state, start):
    if o == 'us':
        f = US_SPLIT.get(state, 'oh')
        return 'oh' if f == 'mo' and start == '1800' else f
    if o == 'gb': return GB_SPLIT.get(state, 'gb')
    return o
import os
TR = json.load(open(os.path.join(HERE, 'terrain.json'))) if os.path.exists(os.path.join(HERE, 'terrain.json')) else {}
setl = []
for s in d['settlements']:
    o = s['owner']
    if o == 'ind': o = IND_OWNER[s['id']]
    elif o == 'n': o = NEUTRAL_OWNER[s['id']]
    xi, yi = int(min(2879, max(0, s.get('rx', s['x'])))), int(min(P.shape[0] - 1, max(0, s.get('ry', s['y']))))
    pk = P[yi, xi]; state = KEYS[pk - 1] if pk else ''
    state = {'cincinnati': 'OH'}.get(s['id'], state)
    e = {'id': s['id'], 'n': s['name'], 'x': s['x'], 'y': s['y'], 'o': o, 'k': s['kind'], 't': s['tier'], 'g': s['garrison'], 'note': s['note'], 'st': state}
    a = AT1800.get(s['id'])
    e['o1800'] = split(a[0] if a else o, state, '1800')
    e['o'] = split(o, state, '1812')
    if a and len(a) > 1: e['n1800'], e['k1800'] = a[1], a[2]
    if s['id'] in TR: e['tr'] = TR[s['id']]
    setl.append(e)
SO = {s['id']: s for s in setl}
provs = [{'id': p['id'], 'n': p['name'], 'cap': p['capital'], 's': p['settlements'], 'nb': p['neighbours'], 'land': p['land'], 'a': p['area_km2']} for p in d['provinces']]
roads = [{'a': r['a'], 'b': r['b'], 'k': r['kind'], 'mi': r['miles'], 'p': r['pts']} for r in d['roads']]
for a, b, mi in [('buffalo', 'fterie', 25), ('ftniagara', 'ftgeorge', 20), ('ogdensburg', 'prescott', 20), ('detroit', 'amherstburg', 30), ('akwesasne', 'cornwall', 15)]:
    A, B = SO[a], SO[b]
    roads.append({'a': a, 'b': b, 'k': 'ferry', 'mi': mi, 'p': [[A['x'], A['y']], [B['x'], B['y']]]})

LAKES = {
 'superior': {'n': 'Lake Superior', 'ports': ['ftwilliam', 'sault', 'lapointe', 'lanse', 'michipicoten', 'nipigon']},
 'huron':    {'n': 'Lakes Huron and Michigan', 'ports': ['wikwemikong', 'manistee', 'mackinac', 'sault', 'arbrecroche', 'saginaw', 'milwaukee', 'fortdearborn', 'greenbay', 'menominee', 'stjoseph', 'grandtraverse', 'saugeen', 'detroit']},
 'erie':     {'n': 'Lake Erie', 'ports': ['amherstburg', 'detroit', 'frenchtown', 'brownstown', 'ftstephenson', 'cleveland', 'presqueisle', 'buffalo', 'fterie', 'longpoint']},
 'ontario':  {'n': 'Lake Ontario', 'ports': ['credit', 'york', 'burlington', 'ftgeorge', 'ftniagara', 'newcastle', 'kingston', 'sackets', 'oswego', 'tyendinaga']},
 'champlain': {'n': 'Lake Champlain', 'ports': ['plattsburgh', 'burlingtonvt', 'stjohns', 'lacolle']},
}
LAKES['ohio'] = {'n': 'Ohio River', 'river': True, 'ports': ['pittsburgh', 'wheeling', 'cincinnati', 'jeffersonville', 'louisville', 'henderson', 'newmadrid']}
LAKES['miss'] = {'n': 'Mississippi River', 'river': True, 'ports': ['stlouis', 'stegenevieve', 'kaskaskia', 'capegirardeau', 'newmadrid', 'memphis']}
for k, ll in {'superior': (47.55, -87.6), 'huron': (44.75, -82.3), 'erie': (42.15, -81.35), 'ontario': (43.62, -77.6), 'champlain': (44.55, -73.33)}.items():
    LAKES[k]['xy'] = [round(v, 1) for v in _f(ll[1], ll[0])]
LAKES['ohio']['xy'] = [742, 1226]
LAKES['miss']['xy'] = [338, 1300]

UNITS = {
 'line': {'n': 'Line infantry', 'c': 100, 'up': 14, 'p': 10, 'need': 2, 'troops': ['gb']},
 'reg':  {'n': 'Regulars', 'c': 100, 'up': 14, 'p': 10, 'need': 2, 'troops': ['us']},
 'lt':   {'n': 'Light infantry', 'c': 110, 'up': 15, 'p': 9, 'need': 2, 'troops': ['gb'], 'tech': 'drill'},
 'rif':  {'n': 'Riflemen', 'c': 110, 'up': 15, 'p': 9, 'need': 2, 'troops': ['us', 'gb'], 'tech': 'rifles'},
 'can':  {'n': 'Militia', 'c': 40, 'up': 5, 'p': 6, 'need': 1, 'troops': ['gb']},
 'mil':  {'n': 'Volunteers', 'c': 40, 'up': 5, 'p': 6.5, 'need': 1, 'troops': ['us']},
 'war':  {'n': 'Warriors', 'c': 30, 'up': 3, 'p': 7.5, 'need': 1, 'troops': ['ind']},
 'cav':  {'n': 'Mounted riflemen', 'c': 120, 'up': 16, 'p': 9, 'need': 2, 'troops': ['us', 'ind'], 'tech_ind': 'horse'},
 'drg':  {'n': 'Dragoons', 'c': 140, 'up': 18, 'p': 9, 'need': 2, 'troops': ['gb', 'us']},
 'art':  {'n': 'Artillery', 'c': 160, 'up': 20, 'p': 8, 'need': 2, 'troops': ['gb', 'us']},
 'zou':  {'n': 'Zouaves', 'c': 150, 'up': 17, 'p': 9, 'need': 3, 'troops': ['us', 'gb'], 'tech': 'zouaves'},
 'shp':  {'n': 'Sharpshooters', 'c': 140, 'up': 16, 'p': 9, 'need': 3, 'troops': ['us', 'gb'], 'tech': 'sharpshooters'},
 'mi':   {'n': 'Mounted infantry', 'c': 150, 'up': 18, 'p': 8, 'need': 2, 'troops': ['us', 'gb'], 'tech': 'mountedinf'},
 'gat':  {'n': 'Gatling guns', 'c': 220, 'up': 24, 'p': 11, 'need': 3, 'troops': ['gb', 'us'], 'tech': 'gatling'},
}
# technologies: cost in research points, historical year (cheaper after it, dearer before), prerequisites, effects
TECH = [
 # land warfare
 {'id': 'drill', 'n': 'Light infantry drill', 'cat': 'Army', 'y': 1800, 'c': 40, 'req': [], 'for': 'state', 'fx': {'bat': {'light': {'acc': 1.12, 'mo': 4}}}, 'd': 'Skirmishers who fight in open order. Unlocks light infantry.'},
 {'id': 'militia', 'n': 'Militia acts', 'cat': 'Government', 'y': 1800, 'c': 40, 'req': [], 'for': 'state', 'fx': {'milcost': .7, 'bat': {'inf': {'mo': 2}}}, 'd': 'Militia cost 30% less to raise.'},
 {'id': 'rifles', 'n': 'Rifle regiments', 'cat': 'Army', 'y': 1805, 'c': 70, 'req': ['drill'], 'for': 'state', 'fx': {'bat': {'light': {'rg': 1.12}}}, 'd': 'Baker and Harpers Ferry rifles. Unlocks riflemen.'},
 {'id': 'shrapnel', 'n': 'Shrapnel shell', 'cat': 'Army', 'y': 1808, 'c': 70, 'req': [], 'for': 'state', 'fx': {'bat': {'art': {'dm': 1.25}}}, 'd': 'Artillery hits 25% harder.'},
 {'id': 'percussion', 'n': 'Percussion caps', 'cat': 'Army', 'y': 1830, 'c': 140, 'req': ['rifles'], 'for': 'state', 'fx': {'bat': {'inf': {'rl': .85}, 'light': {'rl': .85}}}, 'd': 'Faster, surer firing in all weather.'},
 {'id': 'minie', 'n': 'Rifled muskets', 'cat': 'Army', 'y': 1849, 'c': 230, 'req': ['percussion'], 'for': 'state', 'fx': {'bat': {'inf': {'rg': 1.4, 'acc': 1.35}, 'light': {'rg': 1.25, 'acc': 1.2}}}, 'd': 'Minié balls: every line regiment now shoots like riflemen.'},
 {'id': 'rifledguns', 'n': 'Rifled cannon', 'cat': 'Army', 'y': 1858, 'c': 210, 'req': ['shrapnel', 'minie'], 'for': 'state', 'fx': {'bat': {'art': {'rg': 1.45, 'dm': 1.3}}}, 'd': 'Guns that reach across the whole field.'},
 {'id': 'breech', 'n': 'Breech-loaders', 'cat': 'Army', 'y': 1866, 'c': 270, 'req': ['minie'], 'for': 'state', 'fx': {'bat': {'inf': {'rl': .5}, 'light': {'rl': .5}, 'cav': {'rl': .6}}}, 'd': 'Snider and Springfield breech-loaders fire twice as fast.'},
 {'id': 'pontoons', 'n': 'Pontoon trains', 'cat': 'Army', 'y': 1812, 'c': 90, 'req': [], 'for': 'state', 'fx': {}, 'd': 'Engineers carry boats and planking: in battle you can bridge a river, and armies cross river ferries faster.'},
 {'id': 'zouaves', 'n': 'Zouave drill', 'cat': 'Army', 'y': 1855, 'c': 160, 'req': ['drill'], 'for': 'state', 'fx': {}, 'd': 'Elite assault infantry in the French style: steady under fire and fierce with the bayonet.'},
 {'id': 'sharpshooters', 'n': 'Sharpshooters', 'cat': 'Army', 'y': 1861, 'c': 180, 'req': ['minie'], 'for': 'state', 'fx': {}, 'd': 'Picked marksmen with target rifles who pick off officers and gunners at long range.'},
 {'id': 'mountedinf', 'n': 'Mounted infantry', 'cat': 'Army', 'y': 1862, 'c': 190, 'req': ['breech'], 'for': 'state', 'fx': {}, 'd': 'Riflemen who ride to battle and fight on foot: fast on the map, quick on the field.'},
 {'id': 'gatling', 'n': 'Gatling guns', 'cat': 'Army', 'y': 1862, 'c': 260, 'req': ['rifledguns'], 'for': 'state', 'fx': {}, 'd': 'Hand-cranked volley guns that sweep the ground at short range. Raised at barracks with a forge.'},
 {'id': 'repeaters', 'n': 'Repeating rifles', 'cat': 'Army', 'y': 1873, 'c': 320, 'req': ['breech'], 'for': 'state', 'fx': {'bat': {'light': {'rl': .55}, 'cav': {'rl': .5, 'acc': 1.3}}}, 'd': 'Light troops and cavalry carry magazine rifles.'},
 # navy
 {'id': 'smokeless', 'n': 'Smokeless powder', 'cat': 'Army', 'y': 1886, 'c': 300, 'req': ['repeaters'], 'for': 'state', 'fx': {'bat': {'inf': {'acc': 1.1}}}, 'd': 'Powder that does not blind the field: rifles reach farther and lines stay visible.'},
 {'id': 'steel', 'n': 'Bessemer steel', 'cat': 'Economy', 'y': 1875, 'c': 280, 'req': ['industry'], 'for': 'state', 'fx': {'inc': 1.12, 'mp': 1.1}, 'd': 'Steel rails and steel plate: richer and faster in everything.'},
 {'id': 'steamboats', 'n': 'Steamboats', 'cat': 'Navy', 'y': 1816, 'c': 120, 'req': [], 'for': 'state', 'fx': {'lake': .55, 'ship': 1}, 'd': 'Crossing a lake costs half the march, and your transports can sail any water no enemy squadron commands. Warships launch a season sooner; gunboats for the rivers.'},
 {'id': 'screw', 'n': 'Screw steamers', 'cat': 'Navy', 'y': 1845, 'c': 200, 'req': ['steamboats'], 'for': 'state', 'fx': {'fleet': 1.5}, 'd': 'Each warship counts for half as much again.'},
 {'id': 'ironclads', 'n': 'Ironclads', 'cat': 'Navy', 'y': 1862, 'c': 260, 'req': ['screw'], 'for': 'state', 'fx': {'fleet': 2}, 'd': 'Armoured ships count double.'},
 # economy and logistics
 {'id': 'turnpikes', 'n': 'Turnpikes', 'cat': 'Economy', 'y': 1800, 'c': 50, 'req': [], 'for': 'state', 'fx': {'mp': 1.15}, 'd': 'Armies march 15% farther.'},
 {'id': 'colleges', 'n': 'Colleges and academies', 'cat': 'Government', 'y': 1800, 'c': 60, 'req': [], 'for': 'state', 'fx': {'rp': 3}, 'd': '+3 research each season.'},
 {'id': 'canals', 'n': 'Canals', 'cat': 'Economy', 'y': 1820, 'c': 130, 'req': ['turnpikes'], 'for': 'state', 'fx': {'inc': 1.12, 'mp': 1.1}, 'd': 'More trade and faster supply. Lets you dig the great canals, from the Erie to the Welland.'},
 {'id': 'bank', 'n': 'National bank', 'cat': 'Government', 'y': 1816, 'c': 110, 'req': ['colleges'], 'for': 'state', 'fx': {'inc': 1.15}, 'd': 'Income +15%.'},
 {'id': 'railways', 'n': 'Railways', 'cat': 'Economy', 'y': 1835, 'c': 230, 'req': ['canals'], 'for': 'state', 'fx': {'road': .45}, 'd': 'Lets you lay railways between your towns: marching by rail costs a sixth of the road, and each line brings trade. Your roads improve too.'},
 {'id': 'telegraph', 'n': 'Telegraph', 'cat': 'Economy', 'y': 1844, 'c': 170, 'req': ['railways'], 'for': 'state', 'fx': {'rp': 3, 'sight': 1}, 'd': 'See every enemy army; +3 research.'},
 {'id': 'conscription', 'n': 'Conscription', 'cat': 'Government', 'y': 1862, 'c': 160, 'req': ['militia', 'railways'], 'for': 'state', 'fx': {'cost': .75}, 'd': 'All troops cost 25% less.'},
 {'id': 'industry', 'n': 'Steel and industry', 'cat': 'Economy', 'y': 1870, 'c': 300, 'req': ['railways'], 'for': 'state', 'fx': {'inc': 1.25}, 'd': 'Income +25%.'},
 # Indigenous nations
 {'id': 'furposts', 'n': 'Trading posts', 'cat': 'Council', 'y': 1800, 'c': 50, 'req': [], 'for': 'ind', 'fx': {'inc': 1.1}, 'd': 'Posts of your own on the lakes and rivers: furs and maple sugar for cloth, kettles and powder.'},
 {'id': 'mixedfarm', 'n': 'Mixed farming', 'cat': 'Council', 'y': 1805, 'c': 70, 'req': [], 'for': 'ind', 'fx': {'pop': 1.15, 'inc': 1.05}, 'd': 'Cattle, orchards and ploughed fields beside the old cornfields: more food, more people.'},
 {'id': 'scouts', 'n': 'Scouts and runners', 'cat': 'Warriors', 'y': 1810, 'c': 80, 'req': ['trade'], 'for': 'ind', 'fx': {'mp': 1.1, 'bat': {'war': {'mo': 4}}}, 'd': 'Runners and scouts on every trail: war parties move 10% farther and fight more boldly.'},
 {'id': 'horsebreed', 'n': 'Horse herds', 'cat': 'Warriors', 'y': 1820, 'c': 110, 'req': ['horse'], 'for': 'ind', 'fx': {'bat': {'cav': {'mo': 6, 'dm': 1.15}}}, 'd': 'Herds bred for war: mounted warriors hit harder and hold together.'},
 {'id': 'treatycraft', 'n': 'Treaty diplomacy', 'cat': 'Council', 'y': 1815, 'c': 110, 'req': ['wampum'], 'for': 'ind', 'fx': {'treaty': .8, 'calm': 1}, 'd': 'Interpreters, lawyers and long memories: towns join for less and stay content.'},
 {'id': 'constitution', 'n': 'A written constitution', 'cat': 'Council', 'y': 1827, 'c': 150, 'req': ['syllabary'], 'for': 'ind', 'fx': {'calm': 2, 'inc': 1.1}, 'd': 'A national council, courts and laws on paper: a nation that others must deal with as one.'},
 {'id': 'press', 'n': 'A national newspaper', 'cat': 'Council', 'y': 1828, 'c': 140, 'req': ['syllabary'], 'for': 'ind', 'fx': {'rp': 3}, 'd': 'A press printing in your own language: ideas travel as fast as runners.'},
 {'id': 'landings', 'n': 'Steamboat landings', 'cat': 'Council', 'y': 1840, 'c': 160, 'req': ['furposts'], 'for': 'ind', 'fx': {'inc': 1.12}, 'd': 'Wood yards and landings that sell fuel and goods to the steamboats.'},
 {'id': 'warsoc', 'n': 'Warrior societies', 'cat': 'Warriors', 'y': 1850, 'c': 180, 'req': ['indrifles'], 'for': 'ind', 'fx': {'bat': {'war': {'mo': 8, 'dm': 1.1}}}, 'd': 'Societies of proven men who do not retreat: warriors steadier and deadlier.'},
 {'id': 'railleases', 'n': 'Railway leases', 'cat': 'Council', 'y': 1860, 'c': 220, 'req': ['landings', 'treatycraft'], 'for': 'ind', 'fx': {'inc': 1.2}, 'd': 'Railways cross your land on your terms, and pay for it.'},
 {'id': 'trade', 'n': 'Trade muskets', 'cat': 'Warriors', 'y': 1800, 'c': 40, 'req': [], 'for': 'ind', 'fx': {'bat': {'war': {'acc': 1.15}}}, 'd': 'Warriors shoot straighter.'},
 {'id': 'horse', 'n': 'Mounted warriors', 'cat': 'Warriors', 'y': 1800, 'c': 70, 'req': [], 'for': 'ind', 'fx': {}, 'd': 'Raise mounted war parties.'},
 {'id': 'wampum', 'n': 'Wampum diplomacy', 'cat': 'Council', 'y': 1800, 'c': 50, 'req': [], 'for': 'ind', 'fx': {'rp': 2, 'inc': 1.15}, 'd': 'Gifts and alliances: income +15%, +2 research.'},
 {'id': 'prophet', 'n': "The Prophet's revival", 'cat': 'Council', 'y': 1805, 'c': 70, 'req': [], 'for': 'ind', 'fx': {'bat': {'war': {'mo': 8}}}, 'd': 'Warriors fight with new conviction: morale +8.'},
 {'id': 'pan', 'n': 'Pan-tribal council', 'cat': 'Council', 'y': 1808, 'c': 100, 'req': ['wampum', 'prophet'], 'for': 'ind', 'fx': {'cost': .7}, 'd': 'Warriors from many nations: troops cost 30% less.'},
 {'id': 'syllabary', 'n': 'Schools and a written law', 'cat': 'Council', 'y': 1821, 'c': 120, 'req': ['wampum'], 'for': 'ind', 'fx': {'rp': 4, 'inc': 1.1}, 'd': 'Presses, schools and courts: +4 research, income +10%.'},
 {'id': 'indrifles', 'n': 'Rifles from the traders', 'cat': 'Warriors', 'y': 1830, 'c': 130, 'req': ['trade'], 'for': 'ind', 'fx': {'bat': {'war': {'rg': 1.3, 'acc': 1.2}}}, 'd': 'Warriors carry rifles.'},
 {'id': 'indrepeat', 'n': 'Repeating rifles', 'cat': 'Warriors', 'y': 1870, 'c': 230, 'req': ['indrifles'], 'for': 'ind', 'fx': {'bat': {'war': {'rl': .55}, 'cav': {'rl': .55}}}, 'd': 'Winchesters for the war parties.'},
]

def U(t, n, s=1.0, v=0): return {'t': t, 'n': n, 's': s, 'v': v}
W, Rg, Mi, Ar, Cv, Dr, Ln, Ca, Lt, Rf = 'war', 'reg', 'mil', 'art', 'cav', 'drg', 'line', 'can', 'lt', 'rif'
def A(f, n, title, at, *units): return {'f': f, 'n': n, 'title': title, 'at': at, 'u': [U(*u) for u in units]}
BRIT_ALLIES = ['conf', 'miami', 'pota', 'odawa', 'ojibwe', 'miss', 'wyandot', 'lenape', 'sauk', 'six']
def pairs(a, b): return [[x, y] for x in a for y in b]
def within(a): return [[a[i], a[j]] for i in range(len(a)) for j in range(i + 1, len(a))]
START = {
 '1812': {'n': 'The War of 1812', 'sub': 'Autumn 1812 to spring 1815', 'year': 1812, 'season': 2, 'end': [1815, 0], 'mode': 'war',
          'blurb': 'Detroit and Mackinac have just fallen. Fight the war as it was, season by season, until the peace.',
          'war': pairs(CROWN + [n for n in BRIT_ALLIES if n not in ('lenape', 'six')], UNION),
          'ally': within(CROWN + [n for n in BRIT_ALLIES if n not in ('lenape', 'six')]) + within(UNION),
          'tech': {'gb': ['drill', 'militia', 'rifles'], 'us': ['militia', 'turnpikes', 'drill'], 'ind': ['trade', 'horse', 'prophet'], 'cherokee': ['trade', 'wampum', 'horse'], 'chickasaw': ['trade', 'horse'], 'spain': []},
          'fleets': {'gb': {'ontario': 4, 'erie': 4, 'huron': 2}, 'lc': {'champlain': 2, 'ontario': 1}, 'ny': {'ontario': 3, 'champlain': 2}, 'pa': {'erie': 1}},
          'gold': dict({f: 650 for f in UNION}, **{f: 400 for f in CROWN}, **{f: 250 for f in NATIONS}, free=0),
          'armies': [
 A('gb', 'Brock', 'Army of Upper Canada', 'ftgeorge', (Ln, '41st Foot', .95, 1), (Ln, '49th Foot', .9, 1), (Ca, 'Lincoln militia', .8), (Ar, 'Royal Artillery', .9)),
 A('gb', 'Macdonell', 'Glengarry Light Infantry', 'prescott', (Lt, 'Glengarry Light Infantry', .9), (Ca, 'Leeds and Grenville militia', .7)),
 A('gb', 'Procter', 'Right Division', 'amherstburg', (Ln, '41st Foot, detachment', .7, 1), (Ln, 'Royal Newfoundland Fencibles', .7), (Ca, 'Essex militia', .6), (Ar, 'Provincial artillery', .7)),
 A('lc', 'Prevost', 'Army of Lower Canada', 'montreal', (Ln, '8th Foot', 1), (Ln, '100th Foot', .9), (Ca, 'Sedentary militia', .8), (Ar, 'Royal Artillery', 1)),
 A('lc', 'de Salaberry', 'Voltigeurs', 'chateauguay', (Lt, 'Canadian Voltigeurs', .9), (Ca, 'Select Embodied Militia', .8), (Ca, 'Beauharnois militia', .7)),
 A('mar', 'Sherbrooke', 'Nova Scotia command', 'halifax', (Ln, '104th Foot', 1), (Ln, '98th Foot', .9), (Ca, 'Nova Scotia militia', .8), (Ar, 'Royal Artillery', 1)),
 A('mar', 'Smith', 'New Brunswick Fencibles', 'saintjohn', (Ln, 'New Brunswick Fencibles', .8), (Ca, 'New Brunswick militia', .7)),
 A('ny', 'Van Rensselaer', 'Army of the Centre', 'ftniagara', (Rg, '13th Infantry', .9), (Mi, 'New York militia', 1), (Mi, 'New York militia', .9), (Ar, 'Light artillery', .9)),
 A('ny', 'Chandler', 'Sackets Harbor garrison', 'sackets', (Rg, '9th Infantry', .9), (Rf, "Forsyth's Riflemen", .9), (Mi, 'New York militia', .8)),
 A('pa', 'Smyth', 'Regulars on the Niagara', 'buffalo', (Rg, '14th Infantry', .9), (Rg, '12th Infantry', .9), (Mi, 'Pennsylvania volunteers', .9), (Ar, 'Light artillery', .8)),
 A('pa', 'Tannehill', 'Pennsylvania militia', 'presqueisle', (Mi, 'Pennsylvania militia', .8), (Mi, 'Pennsylvania militia', .7)),
 A('us', 'Winder', 'Army of the Chesapeake', 'washington', (Rg, '5th Infantry', .9), (Mi, 'Maryland militia', .9), (Mi, 'Virginia militia', .9), (Dr, 'Light Dragoons', .8), (Ar, 'Light artillery', .8)),
 A('ne', 'Dearborn', 'Army of the North', 'burlingtonvt', (Rg, '6th Infantry', 1), (Rg, '15th Infantry', .9), (Mi, 'Vermont militia', .9), (Ar, 'Light artillery', .9)),
 A('ne', 'Strong', 'Massachusetts militia', 'boston', (Mi, 'Massachusetts militia', .9), (Mi, 'Massachusetts militia', .8)),
 A('car', 'Pinckney', 'Southern Department', 'columbia', (Rg, '10th Infantry', .8), (Mi, 'South Carolina militia', .9), (Mi, 'North Carolina militia', .9), (Ar, 'Light artillery', .7)),
 A('oh', 'Harrison', 'Army of the Northwest', 'urbana', (Rg, '17th Infantry', .8), (Mi, 'Ohio militia', .9), (Mi, 'Ohio militia', .8), (Cv, 'Ohio Mounted Riflemen', .8), (Ar, 'Light artillery', .8)),
 A('ky', 'Hopkins', 'Kentucky mounted volunteers', 'vincennes', (Cv, 'Kentucky Mounted Riflemen', .9), (Cv, 'Kentucky Mounted Riflemen', .8), (Mi, 'Kentucky Volunteers', .9)),
 A('ky', 'Jackson', 'Tennessee Volunteers', 'nashville', (Mi, 'Tennessee Volunteers', 1), (Mi, 'Tennessee Volunteers', .9), (Cv, 'Tennessee Mounted Gunmen', .9)),
 A('mo', 'Howard', 'Rangers of the Territories', 'stlouis', (Mi, 'Missouri Rangers', .9), (Mi, 'Illinois Rangers', .8), (Cv, 'Mounted Rangers', .8), (Ar, 'Fort Bellefontaine guns', .6)),
 A('conf', 'Tecumseh', 'Confederacy warriors', 'brownstown', (W, 'Shawnee warriors', 1, 1), (W, 'Kickapoo warriors', .9), (W, 'Shawnee warriors', .9)),
 A('conf', 'Tenskwatawa', "The Prophet's followers", 'prophetstown', (W, 'Shawnee warriors', .8), (W, 'Kickapoo warriors', .9), (W, 'Winnebago warriors', .8)),
 A('miami', 'Pacanne', 'Miami warriors', 'kekionga', (W, 'Miami warriors', .9), (W, 'Miami warriors', .8), (W, 'Wea warriors', .8)),
 A('lenape', 'Anderson', 'Lenape of the White River', 'andersontown', (W, 'Lenape warriors', .9), (W, 'Lenape warriors', .8), (W, 'Munsee warriors', .7)),
 A('wyandot', 'Roundhead', 'Wyandot of Brownstown', 'brownstown', (W, 'Wyandot warriors', 1), (W, 'Wyandot warriors', .9), (W, 'Wyandot warriors', .7)),
 A('odawa', 'Assiginack', "Odawa of L'Arbre Croche", 'arbrecroche', (W, 'Odawa warriors', .9), (W, 'Odawa warriors', .8), (W, 'Odawa warriors', .7)),
 A('ojibwe', 'Kishkako', 'Ojibwe of Saginaw', 'saginaw', (W, 'Ojibwe warriors', .9), (W, 'Ojibwe warriors', .8), (W, 'Ojibwe warriors', .7)),
 A('miss', 'Quinipeno', 'Mississauga warriors', 'credit', (W, 'Mississauga warriors', .9), (W, 'Mississauga warriors', .8), (W, 'Mississauga warriors', .7)),
 A('pota', 'Main Poc', 'Potawatomi of the Kankakee', 'kankakee', (W, 'Potawatomi warriors', 1), (W, 'Potawatomi warriors', .9), (W, 'Potawatomi warriors', .8)),
 A('sauk', 'Black Hawk', 'British Band', 'saukenuk', (W, 'Sauk warriors', 1), (W, 'Meskwaki warriors', .9), (W, 'Ho-Chunk warriors', .8)),
 A('six', 'Norton', 'Grand River warriors', 'grandriver', (W, 'Mohawk warriors', .9), (W, 'Cayuga warriors', .8), (W, 'Delaware of the Grand', .7)),
 A('cherokee', 'The Ridge', 'Cherokee warriors', 'oostanaula', (W, 'Cherokee warriors', 1), (W, 'Cherokee warriors', .9), (Cv, 'Cherokee horsemen', .8)),
 A('chickasaw', 'Levi Colbert', 'Chickasaw warriors', 'chickasaw', (W, 'Chickasaw warriors', 1), (W, 'Chickasaw warriors', .9), (Cv, 'Chickasaw horsemen', .7)),
 ]},
 '1800': {'n': 'A new century', 'sub': 'Spring 1800 to 1900', 'year': 1800, 'season': 0, 'end': [1900, 0], 'mode': 'century',
          'blurb': 'The frontier is at peace, for now. Build up, research, choose your friends, and steer through a century of history, or break it.',
          'war': [], 'ally': within([f for f in UNION if f != 'mo']) + within(CROWN + ['six', 'odawa', 'ojibwe', 'miss']),
          'tech': {'gb': ['drill'], 'us': ['militia'], 'ind': ['trade'], 'cherokee': ['trade'], 'spain': []},
          'fleets': {'gb': {'ontario': 2, 'erie': 1, 'huron': 1}, 'lc': {'champlain': 1}, 'oh': {'erie': 1}},
          'gold': dict({f: 300 for f in UNION + CROWN}, **{f: 200 for f in NATIONS}, spain=250, free=0),
          'armies': [
 A('gb', 'Hunter', 'Garrison of Upper Canada', 'york', (Ln, "Queen's Rangers", .7), (Ca, 'York militia', .6)),
 A('gb', 'Sheaffe', 'Niagara garrison', 'ftgeorge', (Ln, '49th Foot', .7), (Ar, 'Royal Artillery', .6)),
 A('lc', 'Milnes', 'Garrison of Quebec', 'quebec', (Ln, '41st Foot', .8), (Ca, 'Quebec militia', .7), (Ar, 'Royal Artillery', .8)),
 A('mar', 'Bowyer', 'Halifax garrison', 'halifax', (Ln, 'Royal Fusiliers', .8), (Ca, 'Halifax militia', .7), (Ar, 'Royal Artillery', .7)),
 A('us', 'Lee', 'Virginia militia', 'richmond', (Mi, 'Virginia militia', .8), (Mi, 'Maryland militia', .7), (Ar, 'Artillerists', .6)),
 A('ny', 'Hamilton', 'Eastern army', 'newyork', (Rg, '12th Infantry', .7), (Mi, 'New York militia', .7), (Ar, 'Artillerists and Engineers', .7)),
 A('pa', 'Hand', 'Pennsylvania militia', 'pittsburgh', (Rg, '3rd Infantry', .6), (Mi, 'Pennsylvania militia', .8), (Mi, 'Pennsylvania militia', .6)),
 A('ne', 'Knox', 'Massachusetts militia', 'boston', (Mi, 'Massachusetts militia', .8), (Mi, 'Connecticut militia', .7), (Ar, 'Castle Island guns', .6)),
 A('car', 'Pinckney', 'Carolina militia', 'columbia', (Mi, 'South Carolina militia', .8), (Mi, 'North Carolina militia', .8), (Mi, 'Georgia militia', .6)),
 A('oh', 'Wilkinson', 'Legion of the West', 'cincinnati', (Rg, '1st Infantry', .7), (Rg, '2nd Infantry', .6), (Dr, 'Light Dragoons', .5)),
 A('ky', 'Scott', 'Kentucky volunteers', 'lexington', (Mi, 'Kentucky volunteers', .8), (Mi, 'Tennessee volunteers', .7), (Cv, 'Kentucky mounted volunteers', .6)),
 A('conf', 'Tecumseh', 'Shawnee warriors', 'wapakoneta', (W, 'Shawnee warriors', .8, 1), (W, 'Shawnee warriors', .7), (W, 'Shawnee warriors', .6)),
 A('miami', 'Little Turtle', 'Miami warriors', 'kekionga', (W, 'Miami warriors', .8, 1), (W, 'Miami warriors', .7), (W, 'Eel River warriors', .6)),
 A('lenape', 'Buckongahelas', 'Lenape warriors', 'andersontown', (W, 'Lenape warriors', .8), (W, 'Lenape warriors', .7), (W, 'Munsee warriors', .6)),
 A('wyandot', 'Tarhe', 'Wyandot warriors', 'uppersandusky', (W, 'Wyandot warriors', .8), (W, 'Wyandot warriors', .7), (W, 'Wyandot warriors', .6)),
 A('odawa', 'Assiginack', "Odawa of L'Arbre Croche", 'arbrecroche', (W, 'Odawa warriors', .8), (W, 'Odawa warriors', .7), (W, 'Odawa warriors', .6)),
 A('ojibwe', 'Kishkako', 'Ojibwe of Saginaw', 'saginaw', (W, 'Ojibwe warriors', .8), (W, 'Ojibwe warriors', .7), (W, 'Ojibwe warriors', .6)),
 A('miss', 'Quinipeno', 'Mississauga warriors', 'credit', (W, 'Mississauga warriors', .8), (W, 'Mississauga warriors', .7), (W, 'Mississauga warriors', .6)),
 A('pota', 'Topinabee', 'Potawatomi of the St. Joseph', 'stjoseph', (W, 'Potawatomi warriors', .8), (W, 'Potawatomi warriors', .7), (W, 'Potawatomi warriors', .6)),
 A('sauk', 'Black Hawk', 'Sauk warriors', 'saukenuk', (W, 'Sauk warriors', .9), (W, 'Meskwaki warriors', .8), (W, 'Ho-Chunk warriors', .6)),
 A('six', 'Brant', 'Grand River warriors', 'grandriver', (W, 'Mohawk warriors', .9), (W, 'Cayuga warriors', .7), (W, 'Seneca warriors', .6)),
 A('cherokee', 'Doublehead', 'Cherokee warriors', 'chota', (W, 'Cherokee warriors', .9), (W, 'Cherokee warriors', .8), (W, 'Cherokee warriors', .6)),
 A('chickasaw', 'Chinubbee', 'Chickasaw warriors', 'chickasaw', (W, 'Chickasaw warriors', .9), (W, 'Chickasaw warriors', .7), (W, 'Chickasaw warriors', .6)),
 A('spain', 'Delassus', 'Upper Louisiana garrison', 'stlouis', (Ln, 'Louisiana Regiment', .6), (Ca, 'Militia of St. Louis', .6), (Ca, 'Militia of Ste. Genevieve', .5)),
 ]},
}
# 1812: the Union states raised far more men than the Crown; give each state's main army a regiment and volunteers more
_seen = set()
for _a in START['1812']['armies']:
    if _a['f'] in UNION and _a['f'] not in _seen:
        _seen.add(_a['f'])
        _a['u'] += [U(Rg, 'Volunteer regulars', .9), U(Mi, 'State volunteers', .9)]
# ---------- later starting dates: 1837, 1861 and 1866 ----------
CANADA = {'UC', 'LC', 'NS', 'NB', 'CB', 'PE'}
KEEP = {
 '1837': dict(**{k: 'cherokee' for k in ['chota', 'oostanaula', 'willstown', 'etowah', 'quallatown']},
              **{k: 'six' for k in ['grandriver', 'tyendinaga', 'kahnawake', 'akwesasne', 'buffalocreek', 'oneida', 'allegany', 'onondaga']},
              **{k: 'miss' for k in ['credit', 'saugeen', 'ricelake', 'simcoe']},
              **{k: 'ojibwe' for k in ['lapointe', 'lacduflambeau', 'lanse', 'michipicoten', 'nipigon']},
              **{k: 'odawa' for k in ['wikwemikong', 'arbrecroche', 'grandtraverse', 'manistee']},
              **{k: 'pota' for k in ['nottawaseppi', 'fivemedals']},
              **{k: 'sauk' for k in ['meskwaki', 'menominee', 'winnebago', 'portage']},
              **{k: 'miami' for k in ['mississinewa', 'eelriver']}, uppersandusky='wyandot',
              **{k: 'free' for k in ['nipissing', 'algonquin', 'lacstjean', 'wemotaci', 'catawba', 'ioway', 'osage']}),
 '1861': dict(quallatown='cherokee', **{k: 'six' for k in ['grandriver', 'tyendinaga', 'kahnawake', 'akwesasne', 'allegany', 'onondaga', 'oneida']},
              **{k: 'miss' for k in ['credit', 'saugeen', 'ricelake']}, **{k: 'ojibwe' for k in ['lapointe', 'lacduflambeau', 'lanse', 'michipicoten', 'nipigon']},
              **{k: 'odawa' for k in ['wikwemikong', 'arbrecroche']}, nottawaseppi='pota', **{k: 'sauk' for k in ['meskwaki', 'menominee']}, mississinewa='miami',
              **{k: 'free' for k in ['nipissing', 'algonquin', 'lacstjean', 'wemotaci', 'catawba']})}
KEEP['1866'] = KEEP['1861']
REN = {'1837': {'york': ('Toronto', 'city', 3), 'fortdearborn': ('Chicago', 'town', 2), 'frenchtown': ('Monroe', None, None), 'burlington': ('Hamilton', 'town', 2),
                'prophetstown': ('Lafayette', 'village', 1), 'buffalo': (None, 'town', 2), 'cleveland': (None, 'town', 2), 'detroit': (None, 'town', 2), 'milwaukee': ('Milwaukee', 'village', 1)}}
REN['1861'] = dict(REN['1837'], fortdearborn=('Chicago', 'city', 3), milwaukee=('Milwaukee', 'city', 2), cleveland=(None, 'city', 3), buffalo=(None, 'city', 3), detroit=(None, 'city', 3),
                   burlington=('Hamilton', 'city', 2), saginaw=('Saginaw', 'town', 2), greenbay=(None, 'town', 2), ftwayne=(None, 'town', 2), peoria=('Peoria', 'town', 2), prophetstown=('Lafayette', 'town', 2))
REN['1866'] = REN['1861']
def late_owner(e, start):
    sid, st_ = e['id'], e['st']
    if sid in KEEP[start]: return KEEP[start][sid]
    RETURNED = ('detroit', 'mackinac', 'frenchtown', 'prairie')   # taken in 1812, given back at Ghent
    if sid in RETURNED: return US_SPLIT.get('MI' if sid != 'prairie' else 'IL', 'oh')
    if e['o'] in CROWN: return e['o']
    if st_ in CANADA: return GB_SPLIT.get(st_, 'gb')
    return US_SPLIT.get(st_, 'oh')
for e in setl:
    e['late'] = {}
    for y in ('1837', '1861', '1866'):
        o = late_owner(e, y); L = {'o': o}
        if e['k'] == 'native' and o not in NATIONS and o != 'free': L['k'] = 'village'
        r = REN[y].get(e['id'])
        if r:
            if r[0]: L['n'] = r[0]
            if r[1]: L['k'] = r[1]
            if r[2]: L['t'] = r[2]
        e['late'][y] = L
def techs_by(year, kind):
    have = set()
    for t in sorted(TECH, key=lambda t: t['y']):
        if t['for'] == kind and t['y'] <= year and all(r in have for r in t['req']): have.add(t['id'])
    return sorted(have)
EV_EARLY = ['louisiana', 'dearborn', 'prophet', 'cession1805', 'boonslick', 'confederacy', 'ftwayne1809', 'stephenson', 'tippecanoe', 'war1812', 'hartford', 'ghent', 'eriecanal', 'removal', 'blackhawk', 'cholera']
EV_MID = ['removalwar', 'panic1837', 'rebellion', 'caroline', 'aroostook', 'mexicanwar', 'famine', 'goldrush', 'fugitive', 'reciprocity']
CAN37 = {'erie': 'ny', 'champlain': 'ny', 'welland': 'gb', 'lachine': 'lc', 'rideau': 'gb', 'ohioerie': 'oh', 'mainline': 'pa', 'raritan': 'ny'}
CAN61 = dict(CAN37, miami='oh', jrk='us', ilmich='mo')
CROWN_FRIENDS = ['six', 'miss', 'odawa', 'ojibwe']
START['1837'] = {'n': 'The Canadas in revolt', 'sub': 'Spring 1837 to 1900', 'year': 1837, 'season': 0, 'end': [1900, 0], 'mode': 'century',
 'blurb': 'Rebellion is brewing in both Canadas, the banks are about to fail, removal looms in the South and the first railways are being laid. Steer through the rest of the century.',
 'intro': 'Spring 1837. Banks are failing, and in both Canadas the reformers talk openly of rebellion.',
 'dead': ['conf', 'lenape', 'chickasaw', 'spain', 'csa', 'pat', 'fen'], 'evDone': EV_EARLY, 'removalT': 1838, 'canals': CAN37,
 'war': [], 'ally': within(UNION) + within(CROWN + CROWN_FRIENDS),
 'tech': {'gb': techs_by(1835, 'state'), 'us': techs_by(1835, 'state'), 'ind': techs_by(1830, 'ind')},
 'fleets': {'gb': {'ontario': 1, 'erie': 1, 'huron': 1}, 'ny': {'ontario': 1, 'champlain': 1}, 'lc': {'champlain': 1}, 'oh': {'erie': 1}, 'ky': {'ohio': 1}, 'mo': {'miss': 1}},
 'gold': dict({f: 700 for f in UNION}, **{f: 600 for f in CROWN}, **{f: 250 for f in NATIONS}, free=0),
 'armies': [
  A('us', 'Scott', 'Army of the East', 'washington', (Rg, '2nd Infantry', .8), (Rg, '4th Infantry', .8), (Ar, 'Light artillery', .8), (Mi, 'District militia', .7)),
  A('ny', 'Wool', 'Northern frontier', 'buffalo', (Rg, '8th Infantry', .8), (Mi, 'New York militia', .8), (Ar, 'Light artillery', .7)),
  A('ne', 'Eustis', 'Department of the East', 'boston', (Rg, '1st Artillery, as infantry', .8), (Mi, 'Massachusetts militia', .8), (Mi, 'Maine militia', .7)),
  A('pa', 'Patterson', 'Pennsylvania volunteers', 'philadelphia', (Mi, 'Pennsylvania volunteers', .8), (Mi, 'Philadelphia militia', .7), (Ar, 'Light artillery', .6)),
  A('car', 'Floyd', 'Georgia militia', 'athens', (Mi, 'Georgia militia', .8), (Mi, 'North Carolina militia', .7), (Cv, 'Georgia mounted militia', .7)),
  A('oh', 'Brady', 'Detroit frontier', 'detroit', (Rg, '5th Infantry', .8), (Mi, 'Michigan militia', .7), (Mi, 'Ohio militia', .7)),
  A('ky', 'Gaines', 'Western Department', 'louisville', (Rg, '7th Infantry', .8), (Mi, 'Kentucky volunteers', .8), (Cv, 'Tennessee mounted volunteers', .7)),
  A('mo', 'Atkinson', 'Jefferson Barracks', 'stlouis', (Rg, '6th Infantry', .8), (Dr, '1st Dragoons', .8), (Mi, 'Missouri volunteers', .7)),
  A('gb', 'Head', 'Upper Canada militia', 'york', (Ca, 'Toronto militia', .7), (Ca, 'Queen\'s Rangers', .6)),
  A('gb', 'MacNab', 'Men of Gore', 'burlington', (Ca, 'Gore militia', .8), (Ca, 'Lincoln militia', .7)),
  A('lc', 'Colborne', 'Army of Lower Canada', 'montreal', (Ln, '32nd Foot', .9), (Ln, '24th Foot', .9), (Ln, 'Royal Regiment', .9), (Ar, 'Royal Artillery', .9)),
  A('lc', 'Wetherall', 'Richelieu column', 'chambly', (Ln, 'Royal Regiment', .8), (Ca, 'Loyal volunteers', .7)),
  A('mar', 'Harvey', 'New Brunswick command', 'fredericton', (Ln, '36th Foot', .8), (Ca, 'New Brunswick militia', .7)),
  A('cherokee', 'Ross', 'Cherokee Nation', 'etowah', (W, 'Cherokee warriors', .8), (W, 'Cherokee light horse', .7)),
  A('six', 'Johnson', 'Grand River warriors', 'grandriver', (W, 'Mohawk warriors', .8), (W, 'Cayuga warriors', .7)),
  A('sauk', 'Keokuk', 'Sauk and Meskwaki', 'meskwaki', (W, 'Sauk warriors', .8), (W, 'Meskwaki warriors', .7)),
  A('ojibwe', 'Kechewaishke', 'Ojibwe of La Pointe', 'lapointe', (W, 'Ojibwe warriors', .8), (W, 'Ojibwe warriors', .7)),
  A('odawa', 'Assiginack', 'Odawa of Manitoulin', 'wikwemikong', (W, 'Odawa warriors', .8), (W, 'Odawa warriors', .6)),
  A('miss', 'Jones', 'Mississauga of the Credit', 'credit', (W, 'Mississauga warriors', .7)),
  A('pota', 'Pokagon', 'Potawatomi of Pokagon', 'nottawaseppi', (W, 'Potawatomi warriors', .7)),
  A('miami', 'Richardville', 'Miami of the Wabash', 'mississinewa', (W, 'Miami warriors', .7)),
  A('wyandot', 'Walker', 'Wyandot of Upper Sandusky', 'uppersandusky', (W, 'Wyandot warriors', .7))]}
def armies_1861():
    return [A('us', 'McDowell', 'Army of Northeastern Virginia', 'washington', (Rg, 'Regulars', .8), (Mi, 'Volunteers', .8), (Mi, 'Volunteers', .8), (Ar, 'Light artillery', .8)),
     A('ny', 'Dix', 'Department of the East', 'newyork', (Mi, 'New York volunteers', .8), (Mi, 'New York volunteers', .8), (Ar, 'Light artillery', .7)),
     A('pa', 'Patterson', 'Department of Pennsylvania', 'harrisburg', (Mi, 'Pennsylvania volunteers', .8), (Mi, 'Pennsylvania volunteers', .8), (Ar, 'Light artillery', .7)),
     A('ne', 'Butler', 'Massachusetts volunteers', 'boston', (Mi, 'Massachusetts volunteers', .8), (Mi, 'Vermont volunteers', .7)),
     A('oh', 'McClellan', 'Department of the Ohio', 'cincinnati', (Mi, 'Ohio volunteers', .8), (Mi, 'Indiana volunteers', .8), (Ar, 'Light artillery', .7)),
     A('ky', 'Anderson', 'Department of Kentucky', 'louisville', (Mi, 'Kentucky Home Guard', .7), (Mi, 'Kentucky volunteers', .7)),
     A('mo', 'Lyon', 'Army of the West', 'stlouis', (Rg, 'Regulars', .8), (Mi, 'Missouri volunteers', .8), (Mi, 'Illinois volunteers', .8)),
     A('car', 'Beauregard', 'Army of the Carolinas', 'columbia', (Mi, 'South Carolina volunteers', .8), (Mi, 'Georgia volunteers', .8), (Ar, 'Light artillery', .7)),
     A('gb', 'Williams', 'British North America command', 'york', (Ln, 'Royal Canadian Rifles', .8), (Ca, 'Volunteer militia', .7)),
     A('lc', 'Hope', 'Montreal garrison', 'montreal', (Ln, '17th Foot', .8), (Ca, 'Volunteer militia', .7)),
     A('mar', 'Doyle', 'Nova Scotia command', 'halifax', (Ln, '62nd Foot', .8), (Ca, 'Nova Scotia militia', .7))]
START['1861'] = {'n': 'A house divided', 'sub': 'Spring 1861 to 1900', 'year': 1861, 'season': 0, 'end': [1900, 0], 'mode': 'century',
 'blurb': 'The South secedes. Fight the Civil War, or watch it from across the border and pick your moment, then carry on to the end of the century.',
 'intro': 'Spring 1861. Lincoln is inaugurated, and the Southern states are leaving the Union.',
 'dead': ['conf', 'lenape', 'chickasaw', 'wyandot', 'spain', 'csa', 'pat', 'fen'], 'evDone': EV_EARLY + EV_MID, 'canals': CAN61, 'rails': 1,
 'fn': {'gb': {'name': 'Canada West', 'short': 'Canadian'}, 'lc': {'name': 'Canada East', 'short': 'Canadien'}}, 'trade': [['gb', 'us']], 'recip': 1866,
 'war': [], 'ally': within(UNION) + within(CROWN + CROWN_FRIENDS),
 'tech': {'gb': techs_by(1859, 'state'), 'us': techs_by(1859, 'state'), 'ind': techs_by(1855, 'ind')},
 'fleets': {'gb': {'ontario': 1, 'erie': 1, 'huron': 1}, 'ny': {'ontario': 1, 'champlain': 1}, 'lc': {'champlain': 1}, 'oh': {'erie': 1}, 'ky': {'ohio': 2}, 'mo': {'miss': 2}},
 'gold': dict({f: 900 for f in UNION}, **{f: 800 for f in CROWN}, **{f: 250 for f in NATIONS}, free=0), 'armies': armies_1861()}
START['1866'] = {'n': 'Fenians and Confederation', 'sub': 'Spring 1866 to 1900', 'year': 1866, 'season': 0, 'end': [1900, 0], 'mode': 'century',
 'blurb': 'The Civil War is over. Fenian veterans gather on the border, and the colonies talk of becoming one country. The last third of the century is yours to shape.',
 'intro': 'Spring 1866. The Civil War is over. Across the border Fenian veterans are drilling, and the colonies talk of confederation.',
 'dead': ['conf', 'lenape', 'chickasaw', 'wyandot', 'spain', 'csa', 'pat', 'fen'], 'evDone': EV_EARLY + EV_MID + ['secession'], 'canals': CAN61, 'rails': 1,
 'fn': {'gb': {'name': 'Canada West', 'short': 'Canadian'}, 'lc': {'name': 'Canada East', 'short': 'Canadien'}}, 'trade': [['gb', 'us']], 'recip': 1866, 'unrestSouth': 30,
 'war': [], 'ally': within(UNION) + within(CROWN + CROWN_FRIENDS),
 'tech': {'gb': techs_by(1864, 'state'), 'us': techs_by(1864, 'state'), 'ind': techs_by(1860, 'ind')},
 'fleets': {'gb': {'ontario': 1, 'erie': 1, 'huron': 1}, 'ny': {'ontario': 1, 'champlain': 1}, 'lc': {'champlain': 1}, 'oh': {'erie': 1}, 'ky': {'ohio': 2}, 'mo': {'miss': 2}},
 'gold': dict({f: 900 for f in UNION}, **{f: 900 for f in CROWN}, **{f: 250 for f in NATIONS}, free=0),
 'armies': [A('us', 'Meade', 'Division of the Atlantic', 'washington', (Rg, 'Regulars', .9), (Rg, 'Regulars', .8), (Ar, 'Light artillery', .8)),
  A('ny', 'Barry', 'Buffalo command', 'buffalo', (Rg, 'Regulars', .8), (Mi, 'New York volunteers', .7)),
  A('oh', 'Hooker', 'Department of the Lakes', 'detroit', (Rg, 'Regulars', .8), (Mi, 'Michigan volunteers', .7)),
  A('mo', 'Sherman', 'Division of the Missouri', 'stlouis', (Rg, 'Regulars', .9), (Cv, 'Cavalry', .8)),
  A('car', 'Sickles', 'Department of the Carolinas', 'columbia', (Rg, 'Regulars', .8), (Mi, 'Occupation troops', .7)),
  A('ky', 'Thomas', 'Department of the Tennessee', 'nashville', (Rg, 'Regulars', .8), (Mi, 'Tennessee volunteers', .7)),
  A('gb', 'Napier', 'Canada West command', 'york', (Ln, '47th Foot', .8), (Rf, "Queen's Own Rifles", .8), (Ca, '13th Battalion', .7)),
  A('gb', 'Booker', 'Niagara frontier', 'fterie', (Rf, "Queen's Own Rifles, detachment", .7), (Ca, 'Volunteer militia', .7)),
  A('lc', 'Michel', 'Montreal command', 'montreal', (Ln, 'Grenadier Guards', .9), (Ln, '25th Foot', .8), (Ar, 'Royal Artillery', .8)),
  A('mar', 'Doyle', 'Nova Scotia command', 'halifax', (Ln, '17th Foot', .8), (Ca, 'Nova Scotia militia', .7))]}
for y in ('1837', '1861', '1866'):
    alive_f = set(e['late'][y]['o'] for e in setl) | set(a['f'] for a in START[y]['armies'])
    for f, d in FACTIONS.items():
        if f in alive_f and f not in START[y]['dead'] and f != 'free' and y not in d['play']: d['play'] = d['play'] + [y]
# a little base income: imperial subsidy for the colonies, federal money for the states, trade for the nations
TREASURY_SUB = dict({f: 30 for f in UNION}, **{f: 45 for f in CROWN}, **{f: 25 for f in NATIONS}, spain=40, csa=120, pat=30, fen=30, free=0)
out = {'W': 2880, 'H': int(P.shape[0]), 'S': setl, 'R': roads, 'P': provs, 'F': FACTIONS, 'L': LAKES, 'U': UNITS, 'TECH': TECH, 'START': START, 'SUB': TREASURY_SUB}
open(os.path.join(GAME, 'campdata.js'), 'w').write('/* Campaign data: settlements, roads, provinces, factions, technology and starting dates. Generated. */\nwindow.CDATA=' + json.dumps(out, separators=(',', ':'), ensure_ascii=False) + ';\n')
print('ok', len(setl), 'settlements;', 'states:', sorted(set(s['st'] for s in setl)))
