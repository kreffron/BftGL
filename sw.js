/* Battle for the Great Lakes: keeps a copy of the game so it plays offline once it has been opened.
   Pages and scripts come from the network when it answers (so updates arrive) and from the copy when it does not. */
const CACHE='bftgl-v1';
const CORE=['index.html','tw.js','tw.css','sim.js','gfx.js','scenarios.js','campaign.js','campdata.js','camppieces.js','fieldterrain.js','sounds.js','game_base.jpg','provmap.png','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE).catch(()=>{})).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
