# Battle for the Great Lakes

**Play it here: https://kreffron.github.io/BftGL/**

A Total War-style strategy game in the browser, set in the Great Lakes country from 1800 to 1900. Lead one of the American states, one of the British colonies or one of the Indigenous nations on a campaign map from Lake Superior to Cape Breton: march armies, take and hold towns, build fleets, lay railways and dig canals, research new weapons, make treaties and choose your way through a century of history. Any battle can be fought yourself in 3D, on ground built from the real terrain, with the miniatures of a tabletop game.

- **The grand campaign:** start in 1800, 1812, 1837, 1861 or 1866, alone or with two players at one computer. A guided tutorial starts from the campaign screen.
- **The War of 1812 in battles:** ten historical battles fought in order as one side.
- **Single battles:** twelve historical battles from Detroit (1812) to Ridgeway (1866).
- **Custom battles:** pick an era (1812, the 1838 rebellions, the Civil War or the Fenian raids), both armies on a points budget, and the ground, then fight the computer.
- **Command:** your general can Rally, call Steady and order a volley in battle; battles are rated decisive, close, pyrrhic or heroic; on the campaign map armies can force the march, entrench or lie in ambush, promoted generals choose a trait, and the winner of a big battle decides what to do with the prisoners.
- **Short campaigns:** the Niagara frontier (1812–14), Lake Erie and Detroit (1812–14), the Rebellions of 1837 and the Fenian raids, each with its own goal and end date.
- **Generals:** engraved-style portraits, a record of every battle, appointing new generals from three candidates, and choosing successors.
- **Encyclopedia:** every unit, nation, technology, battle, event and trait, linked from the game.
- **An ending:** standings, the map then and now, your generals' careers and the turning points.
- **Thirty-one kinds of unit:** besides the line, militia, light troops, horse and guns, Indigenous scouts, rifle warriors and war chiefs; British grenadiers and Congreve rockets; horse artillery, heavy guns and engineers; and in the Civil War, repeating cavalry and the U.S. Colored Troops. Each side has its own strengths and gaps.
- **Every soldier simulated:** each man has his own position, facing and life. He keeps his place in the ranks but steps round obstacles and other men, fires his own musket at a real man in the enemy ranks, and in melee pairs off with a single opponent. Roundshot ploughs a lane through the ranks, shells burst, canister sprays the front at close range, and the ranks close up over the fallen.
- **Battle statistics:** the end screen is printed as a Gazette Extraordinary: the commander's dispatch, the Return of the Killed, Wounded and Missing for each army, an abstract of the causes of loss, a hand-tinted plate of each army's strength through the action, and a journal of the action. It shows what caused each side's losses (musketry, cannon, hand to hand, charges, boarding, men slipping away), how many wounded walked off, and what each regiment mostly killed with.
- **Sieges:** storming infantry carry scaling ladders; engineers dig approach trenches as they close on a fort and blow mines under the walls.
- **Ships' crews:** every sailor is on deck; broadsides cut down the men on the side that was hit, and boarding is fought out man to man until one crew gives way or the boarders are beaten off.
- **Sounds:** muskets, rolling volleys, cannon, shells, clashing steel, drums and cheers are synthesised offline (`sndgen/make_sounds.py`) and stored as MP3 in `sounds.js`. Put a real recording in a `sounds/` folder with the same name (for example `sounds/cannon1.mp3`) and the game uses it instead.
- **1885: The North Shore:** a what-if short campaign on Lake Superior's north shore with the late-century troops.
- **Living battles:** replays show every soldier; single men slip away when morale sinks and the wounded limp to the rear; charging cavalry shove men aside and knock them down; gunfire is heard from where it happens. A Soldiers drawn setting thins the figures if a huge battle stutters, without changing the fight.
- **Solid ground:** houses block movement; horse and guns must go round fences or through gateways while foot climb over and pull the rails down; cannon batter garrisoned houses until they collapse and knock fences flat. Woods mix broadleaf, birch, pine and spruce with undergrowth at their edges, and meadows have grass, wildflowers, crops and reeds.
- **The later decades:** the Indigenous nations keep developing after 1850, with rifle-muskets, breech-loaders, Home Guard companies, mounted rifles and canoe brigades that cross the lakes without warships; the Anishinaabe nations add sharpshooters and Métis buffalo hunters, and the Six Nations' signature troops become the Six Nations Militia. The Canadas add volunteer rifles from 1855 and the Mounted Police from 1873. Each side peaks at a different time: the Indigenous nations from the 1830s to the 1850s, Britain early, the United States late.
- **Ambushes:** on the campaign map an army can lie hidden and fall on an enemy column marching past; in battle, the Ambush order (V) keeps a unit hidden and holding its fire until the enemy is close.
- **Saves:** ten campaign slots, an autosave each season, save files, and a single file of all your saves to keep as a backup.

It runs in any recent Chrome, Edge, Firefox or Safari with WebGL 2. Saved games stay in your browser.

The battles and the campaign are loosely based on history. Numbers are scaled down and units are simplified.

## Folders

| Where | What it is |
|---|---|
| Top level | **The game:** `index.html` and the files beside it. This is what GitHub Pages serves. |
| `src/campaign/` | The campaign code, in 29 files by subject (map, battles, AI, economy, events, nations, politics, diplomacy, drawing…). |
| `build_campaign.py` | Joins `src/campaign/*.js` into `campaign.js`. **Edit the source files, then run this.** |
| `map/` | The Python scripts and data that make the map, regions, terrain and game data. |
| `tests/` | Automated checks and the balance tools used to tune the game. |

## Playing it on your own computer

Browsers will not load the game straight from a file, so start a small web server in the top folder:

```
python3 -m http.server 8765
```

then open http://localhost:8765 in Chrome, Edge or Firefox.

## The code

- `sim.js` – the battle engine: units, morale, firing, smoke, terrain, sieges, ships, the battle AI.
- `gfx.js` – the 3D drawing of battles (WebGL 2).
- `index.html` – the battle screen, menus, controls and sound.
- `campaign.js` – the campaign (built from `src/campaign/`).
- `campdata.js`, `camppieces.js` – generated data and map pieces (from `map/`).
- `scenarios.js` – the historical battles.
- `game_base.jpg`, `game_base_hi.jpg`, `provmap.png` – the campaign map and its regions.

## Tests

`./run_tests.sh` runs the quick check (`tests/smoke.js`): campaigns from every starting date, saving and loading, land, fort and naval battles, and the 1837 and 1866 battles. About 20 seconds; it must print "All passed". It needs Node.js.

`./run_tests.sh all` also runs the main balance tools. Every script in `tests/tools/` prints numbers rather than pass/fail; each has a one-line comment saying what it measures. The most useful:

- `tools/cnt2.js <faction> <start year> <turns>` – play a campaign with the computer and report the result.
- `tools/b12.js A 6` – the War of 1812, six runs: regions held by each side at the peace.
- `tools/bat2.js 6` – the new battle AI against the old one.
- `tools/nav.js 6` – the naval AI.
- `tools/goals.js 75` – how close each faction gets to its great aim, and which checkpoints it meets.
- `tools/ar.js` – auto-resolve compared with fought battles.
- `tools/transport.js 140` – a century run reporting railways and canals built each decade.
- `tools/water.js 8` – crossings, interceptions, landings and raids from the boats in the 1812 war.
- `tools/rate.js` – casualty rates for each kind of fire and for melee (set `GAME` to another build to compare engines).
- `tools/calib.js` – random armies fought out by the computer, for calibrating auto-resolve (fit with any logistic regression).
- `tools/scnplay.js` – plays every short campaign to its end with the computer on all sides.
- `tools/props.js` – horse, foot and guns against houses and fences (go round, climb, bombard, save and restore).
- `tools/indlate.js` – a long AI game from 1866 (`START=1861` etc.): Indigenous research, the new troops raised, and canoe crossings.
- `tools/nations.js 3` – Indigenous towns held each twenty years, land sold and warrior raids (set `NO_PRESS=1` to compare without settler pressure).
- `tools/snow.js 3` – the largest nations' share of all towns each quarter-century.
- `tools/newbat.js 4` – the Saint-Denis (1837) and Ridgeway (1866) battles fought computer against computer.
- `tools/cw61.js` – the 1861 start: how long the Confederacy lasts (`PL=us` or `PL=gb`, `RUNS`, `YRS`).
- `tools/ev66.js` – plays 1866 to 1900 and checks that each late-century event fires.
- `tools/cbal.js` – balance: computer against computer custom battles at equal points (`MODE=armies` with `M=1813:gb:us,...`, or `MODE=duel` with `P=1813:gb:gre:us:reg,...`; `N` runs each).
- `tools/amb.js` – how often the computer sets and springs ambushes.

`tests/browser/` holds screenshot checks that drive Chrome with Playwright (`npm install -g playwright`); screenshots go to `/tmp/shots`. Start the web server first; set `PORT` if it is not 8765. The newest:

- `browser/gc_tut.js` – plays the campaign tutorial through, a screenshot per step.
- `browser/gc_late.js` – the new battles, the 1861 start with two players, seasons, labels, spies, the Nation screen and the history replay.
- `browser/gc_labels.js` – the map at three zoom levels.
- `browser/gc_batch.js` – the season report, sound, settler pressure and an event (`PL=ny`).
- `browser/gc_water.js` – a landing across Lake Ontario.
- `browser/gc_rail.js` – railways and canals in the town panel.
- `browser/gc_title.js` – the title page and every way in and out of it.
- `browser/gc_slots.js`, `browser/gc_backup.js` – the ten save slots, downloading and restoring all saves, and the backup reminder.
- `browser/gc_tw.js` – a custom battle, the general's orders, the rated end screen, and the campaign stances, march range, prisoners and trait choice.
- `browser/gc_lore.js` – the encyclopedia, a short campaign and its ending, appointing a general and his career, and the follow camera.
- `browser/gc_ambush.js` – the Ambush order in battle, and an ambush on the campaign map fought in 3D.

## Rebuilding the map

Only needed to change the map itself, the regions, settlements or roads. From `map/`:

1. `python3 render.py` – draws the base map from Natural Earth data (public domain, https://www.naturalearthdata.com: the 10m land, ocean, lakes, rivers, coastline and admin-1 layers). Point `NEDATA` at the folder holding them. `SS=1 python3 render.py 5760 _5760` makes the sharp double-size version.
2. `python3 build_provinces.py` – regions (one per settlement), roads and `provmap.png`, `game_base.jpg`. Each settlement gets a board position on its own side of the border, small regions are grown to a floor size, and borders are smoothed (`smooth.py`); roads are drawn anti-aliased (`roads.py`). Takes about three minutes.
3. `python3 build_hires.py` – the sharp `game_base_hi.jpg`.
4. `python3 terrain.py` – the battlefield terrain for each settlement.
5. `python3 gen_campdata.py` – writes `campdata.js` in the top folder (factions, units, technology, starting dates and armies).
6. Copy `game_base.jpg`, `game_base_hi.jpg` and `provmap.png` up into the top folder.

Settlements, roads and starting owners are in `map/campaign_data.py`; factions, units, technologies and starting dates in `map/gen_campdata.py`.
