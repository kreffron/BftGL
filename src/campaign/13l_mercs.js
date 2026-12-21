/* ---------------- mercenaries (Medieval II's hired bands) ----------------
A general can hire the fighting men of the country his army stands in: Swiss regiments in British pay during the war of
1812, Canadian voyageurs, frontier rangers, Indigenous war parties, mounted volunteers of the prairies, the German exiles
of 1848, old soldiers looking for pay. They join at once and come seasoned, but cost half again as much to hire and to
keep, are never replaced (no recruits make good their losses), and desert if the treasury runs dry. Each country has only
so many: a band hired is gone from that country until new men drift in, about one every year. */
const MERC=[
 {k:'swiss',n:"De Meuron's Swiss",t:'line',max:1,y0:1813,y1:1816,d:'Swiss and German veterans of the wars in Europe, in British pay.',who:f=>F[f].troops==='gb',at:(s,h)=>['gb','lc','mar'].includes(h)&&(s.k==='city'||s.t>=2)},
 {k:'watt',n:"De Watteville's Regiment",t:'line',max:1,y0:1813,y1:1816,d:'A Swiss regiment shipped from Spain to the Canadas in 1813.',who:f=>F[f].troops==='gb',at:(s,h)=>['gb','lc'].includes(h)&&(s.k==='city'||s.t>=2)},
 {k:'voy',n:'Canadian Voyageurs',t:'lt',max:2,y0:1800,y1:1840,d:'Fur-trade boatmen of the rivers and lakes: tireless, at home in the woods.',who:f=>F[f].troops==='gb',at:(s,h)=>['lc','gb'].includes(h)},
 {k:'rang',n:'Frontier rangers',t:'rif',max:2,y0:1800,y1:1870,d:'Backwoodsmen with long rifles who will fight for pay and plunder.',who:f=>F[f].troops!=='ind',at:(s,h)=>['oh','ky','mo','pa','us','ny'].includes(h)&&s.k!=='city'},
 {k:'warp',n:'war party',t:'war',max:2,y0:1800,y1:1870,d:'Warriors of the country who take up the hatchet for gifts and pay.',who:f=>true,at:(s,h,sid)=>ppl(h)==='ind'||s.k==='native'||ADJ[sid].some(e=>isInd(st.own[e.to])),name:(s,h,sid)=>{const o=ppl(h)==='ind'?h:(ADJ[sid].map(e=>st.own[e.to]).find(isInd)||h);return`${F[o]?F[o].short:'Indigenous'} war party`}},
 {k:'mvol',n:'Mounted volunteers',t:'cav',max:1,y0:1830,y1:1870,d:'Prairie horsemen who sign on for a season.',who:f=>F[f].troops!=='ind',at:(s,h)=>['mo','ky','oh'].includes(h)},
 {k:'g48',n:'German Forty-Eighters',t:'reg',max:2,y0:1849,y1:1870,d:'Exiles of the failed revolutions of 1848: drilled, earnest, and hungry for a cause.',who:f=>F[f].troops==='us'&&f!=='csa',at:(s,h)=>['ny','pa','oh','mo','us'].includes(h)&&(s.k==='city'||s.t>=3)},
 {k:'vets',n:'Old soldiers',t:'@',max:1,y0:1816,y1:1900,d:'Discharged veterans of earlier wars, who know their drill and want their pay.',who:f=>F[f].troops!=='ind',at:s=>s.k==='city'}];
const MERC_MUL=1.6;
function mercT(m,f){return m.t==='@'?(unitOK(f,'line')?'line':'reg'):m.t}
function mercKey(m,sid){return m.k+'|'+(homeOf(sid)||sid)}
function mercLeft(m,sid){st.mpool=st.mpool||{};const k=mercKey(m,sid);if(st.mpool[k]==null)st.mpool[k]=m.max;return st.mpool[k]}
function mercCost(m,f){const t=mercT(m,f);return Math.round(U[t].c*fx(f,'cost',1)*(t==='war'?1.25:1.5))}
function mercsAt(a){/* the bands an army can hire where it stands */
 if(!a||!a.u||st.scn&&!st.scnMerc)return[];const sid=a.at,s=SI[sid];if(!s||hostile(a.f,st.own[sid])||st.siege[sid])return[];const h=homeOf(sid)||st.own[sid],y=st.year;
 return MERC.filter(m=>y>=m.y0&&y<=m.y1&&m.who(a.f)&&m.at(s,h,sid)&&!(m.k==='warp'&&isInd(a.f)&&ppl(h)===ppl(a.f))&&!(m.k==='warp'&&(o=>o&&alive(o)&&hostile(a.f,o))(ppl(h)==='ind'?h:(ADJ[sid].map(e=>st.own[e.to]).find(isInd)||null)))).map(m=>({m,t:mercT(m,a.f),n:m.name?m.name(s,h,sid):m.n,c:mercCost(m,a.f),left:mercLeft(m,sid)}))}
function hireMerc(a,k){const o=mercsAt(a).find(x=>x.m.k===k);if(!o||o.left<1||a.u.length>=12)return false;const g=st.fac[a.f];if(g.gold<o.c)return false;
 g.gold-=o.c;finAdd(a.f,'merc',-o.c);st.mpool[mercKey(o.m,a.at)]--;a.u.push({t:o.t,n:o.n,s:.85,v:1,merc:1});
 say(`${a.n} hires ${o.n} at ${SI[a.at].n} for ${o.c} gold.`,a.f);return true}
function mercTurn(T){/* new men drift into each country, and unpaid hirelings walk away */
 if(st.mpool&&st.turn%4===0)for(const k in st.mpool){const m=MERC.find(x=>x.k===k.split('|')[0]);if(m&&st.mpool[k]<m.max)st.mpool[k]++}
 for(const a of st.armies){if(!a.u.some(u=>u.merc))continue;const g=st.fac[a.f];if(g&&g.gold<=0){const n0=a.u.length;a.u=a.u.filter(u=>!u.merc||Math.random()>.35);if(a.u.length<n0&&a.f===st.player)say(`Unpaid, ${n0-a.u.length} hired band${n0-a.u.length>1?'s':''} leave${n0-a.u.length>1?'':'s'} ${a.n}'s army.`,a.f)}}
 st.armies=st.armies.filter(a=>a.u.length)}
function mercAI(f){/* a computer general with gold to spare and a war on hires what he can */
 const g=st.fac[f];if(!g||!atWar(f)||g.gold<280)return;for(const a of st.armies.filter(x=>x.f===f&&x.u.length<11)){if(Math.random()>.18)continue;const o=mercsAt(a).filter(x=>x.left>0&&x.c<g.gold-120);if(!o.length)continue;hireMerc(a,o[Math.floor(Math.random()*o.length)].m.k);return}}
function mercHTML(a){const L=mercsAt(a);if(!L.length)return'';const g=st.fac[a.f],full=a.u.length>=12;
 return`<h3>Mercenaries</h3><div class="grid2">${L.map(o=>{const why=o.left<1?'None left in this country for now':full?'The army is full (12 units)':g.gold<o.c?'Not enough gold':'';return`<button class="ab${window.TW?' rcard':''}" data-merc="${o.m.k}" ${why?'disabled':''} title="${esc(o.m.d+(why?' '+why+'.':''))}">${window.TW?`<span class="rpt">${TW.unit(o.t,(F[a.f].coats||{})[o.t],F[a.f].col,40,58)}</span>`:''}<span class="rtx">${esc(o.n)}<br><span class="mut">${o.left<1?'none left':`${o.c} gold · joins now · ${o.left} left`}</span></span></button>`}).join('')}</div><p class="mut" style="font-size:12px;margin-top:4px">Hired bands come seasoned and join at once, but cost ${Math.round((MERC_MUL-1)*100)}% more to keep, are never reinforced, and desert if you cannot pay.</p>`}
