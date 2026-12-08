/* ---------- railways, canals and steamboats ----------
Railways are laid line by line between your towns once you know how; canals are the great historical cuts, dug when you hold
the whole route. Both make marching cheap, bring trade, and help towns grow. The Welland Canal lets warships pass between
Lake Ontario and Lake Erie. Steamboats let transports sail any water no enemy squadron commands; in winter the Great Lakes
freeze and no one crosses them. */
const CANALS=[
 {id:'erie',n:'Erie Canal',y:1825,p:['albany','utica','canandaigua','batavia','buffalo'],c:700,s:6,d:'Albany to Buffalo: the Hudson joined to the Great Lakes.'},
 {id:'champlain',n:'Champlain Canal',y:1823,p:['albany','plattsburgh'],c:250,s:3,d:'The Hudson to Lake Champlain.'},
 {id:'welland',n:'Welland Canal',y:1829,p:['ftgeorge','fterie'],c:320,s:4,ships:['ontario','erie'],d:'Around Niagara Falls. Warships can pass between Lake Ontario and Lake Erie.'},
 {id:'lachine',n:'Lachine Canal',y:1825,p:['montreal','coteau'],c:200,s:2,d:'Past the Lachine Rapids above Montreal.'},
 {id:'rideau',n:'Rideau Canal',y:1832,p:['kingston','algonquin'],c:420,s:4,d:'Kingston to the Ottawa River, out of reach of American guns.'},
 {id:'ohioerie',n:'Ohio and Erie Canal',y:1832,p:['cleveland','zanesville','chillicothe'],c:450,s:4,d:'Lake Erie to the Ohio country.'},
 {id:'miami',n:'Miami Canal',y:1829,p:['cincinnati','piqua'],c:250,s:3,d:'Cincinnati up the Miami valley.'},
 {id:'mainline',n:'Pennsylvania Main Line',y:1834,p:['philadelphia','harrisburg','bedford','pittsburgh'],c:600,s:5,d:'Canals and inclined railways over the Alleghenies.'},
 {id:'raritan',n:'Delaware and Raritan Canal',y:1834,p:['trenton','newyork'],c:200,s:2,d:'Philadelphia\'s trade to New York without the open sea.'},
 {id:'jrk',n:'James River and Kanawha Canal',y:1840,p:['richmond','lynchburg'],c:300,s:3,d:'Up the James toward the mountains.'},
 {id:'ilmich',n:'Illinois and Michigan Canal',y:1848,p:['fortdearborn','kankakee','peoria'],c:450,s:4,d:'Lake Michigan to the Illinois River and the Mississippi.'}];
const roadBetween=(a,b)=>D.R.findIndex(r=>r.a===a&&r.b===b||r.a===b&&r.b===a);
for(const c of CANALS){c.r=[];for(let i=1;i<c.p.length;i++){const r=roadBetween(c.p[i-1],c.p[i]);if(r>=0)c.r.push(r)}}
const CANI={};CANALS.forEach(c=>CANI[c.id]=c);
const otherEnd=(r,sid)=>D.R[r].a===sid?D.R[r].b:D.R[r].a;
const railBuilt=r=>!!(st.rail&&st.rail[r]);
const canalBuilt=id=>!!(st.canals&&st.canals[id]);
const worksOf=f=>(st.works||[]).filter(w=>w.f===f);
const workOn=(k,x)=>(st.works||[]).find(w=>w.k===k&&w.x===x);
const lakeIce=l=>st.season===3&&!D.L[l].river;
function railCost(r){const R=D.R[r];return Math.round((40+.8*R.mi)*(R.k==='trail'?1.25:1))}
const railTime=r=>D.R[r].mi>150?3:2;
function whyNoRail(f,r){const R=D.R[r];if(!has(f,'railways'))return'Needs Railways';if(R.k==='ferry'||R.k==='portage')return'No line across water';if(railBuilt(r))return'Already laid';if(workOn('rail',r))return'Being laid';
 const o1=st.own[R.a],o2=st.own[R.b];if(o1!==f&&o2!==f)return'Not yours';if(!allied(o1,f)||!allied(o2,f))return'The far end is not friendly';if(st.siege[R.a]||st.siege[R.b])return'Under siege';if(worksOf(f).length>=3)return'Three works under way already';if(st.fac[f].gold<railCost(r))return'Not enough gold';return''}
function whyNoCanal(f,c){if(!has(f,'canals'))return'Needs Canals';if(canalBuilt(c.id))return'Already dug';if(workOn('canal',c.id))return'Being dug';if(c.r.length<c.p.length-1)return'No route';
 if(!c.p.some(id=>st.own[id]===f))return'Not yours';const miss=c.p.filter(id=>!allied(st.own[id],f));if(miss.length)return`Needs ${miss.map(id=>SI[id].n).join(', ')}`;if(worksOf(f).length>=3)return'Three works under way already';if(st.fac[f].gold<c.c)return'Not enough gold';return''}
function startRail(f,r){if(whyNoRail(f,r))return false;st.works=st.works||[];st.fac[f].gold-=railCost(r);st.works.push({k:'rail',x:r,f,left:railTime(r)});
 if(f===st.player)say(`Work begins on a railway from ${SI[D.R[r].a].n} to ${SI[D.R[r].b].n}.`,f);dirtyOver=true;return true}
function startCanal(f,c){if(whyNoCanal(f,c))return false;st.works=st.works||[];st.fac[f].gold-=c.c;st.works.push({k:'canal',x:c.id,f,left:c.s});
 say(`The ${F[f].short} begin digging the ${c.n}.`,f);dirtyOver=true;return true}
function finishCanal(id,f){const c=CANI[id];st.canals=st.canals||{};st.canals[id]=f;st.canal=st.canal||[];for(const r of c.r)if(!st.canal.includes(r))st.canal.push(r);dirtyOver=true}
function transportWorks(T){/* works in progress: a line stops if either end falls to someone unfriendly */for(const w of(st.works||[]).slice()){
 const ends=w.k==='rail'?[D.R[w.x].a,D.R[w.x].b]:CANI[w.x].p;if(!alive(w.f)||ends.some(id=>!allied(st.own[id],w.f))){st.works.splice(st.works.indexOf(w),1);if(w.f===st.player)say(`Work on the ${w.k==='rail'?`railway from ${SI[ends[0]].n} to ${SI[ends[1]].n}`:CANI[w.x].n} stops: the route is no longer ours.`,w.f);continue}
 if(ends.some(id=>st.siege[id]))continue;w.left-=T;if(w.left>0)continue;st.works.splice(st.works.indexOf(w),1);
 if(w.k==='rail'){st.rail=st.rail||{};st.rail[w.x]=w.f;dirtyOver=true;if(w.f===st.player||st.year>=1840&&!railCount(w.f,1))say(`The railway from ${SI[ends[0]].n} to ${SI[ends[1]].n} opens.`,w.f)}
 else{finishCanal(w.x,w.f);say(`The ${CANI[w.x].n} opens. ${CANI[w.x].d}`,w.f)}}}
const railCount=(f,lim)=>{let n=0;for(const r in st.rail||{})if(st.own[D.R[r].a]===f||st.own[D.R[r].b]===f)if(++n>lim)break;return n};
function railLinks(sid){let n=0;for(const e of ADJ[sid])if(e.r!=null&&railOn(e))n++;return n}
function onCanal(sid){if(!st.canals)return null;for(const id in st.canals)if(CANI[id]&&CANI[id].p.includes(sid))return CANI[id];return null}
function transInc(sid){/* trade carried by rail and canal */return 1.5*Math.min(3,railLinks(sid))+(onCanal(sid)?3:0)}
/* Welland: warships pass between the lakes, one passage per ship per season */
function canalLakes(f){const out=[];for(const c of CANALS){if(!c.ships||!canalBuilt(c.id))continue;if(c.p.every(id=>allied(st.own[id],f)&&!st.siege[id]))out.push(c)}return out}
function passShip(sh,to){sh.l=to;sh.cT=st.turn;syncFleet();dirtyOver=true}
function aiTransport(f){const g=st.fac[f];if(!g||F[f].troops==='ind'||worksOf(f).length>=2)return;const reserve=atWar(f)?600:300;if(g.gold<reserve+60)return;
 /* canals first: they pay best */
 if(has(f,'canals'))for(const c of CANALS){if(st.year<c.y-6)continue;if(!whyNoCanal(f,c)&&g.gold-c.c>=reserve&&Math.random()<.5){startCanal(f,c);return}}
 if(!has(f,'railways')||Math.random()<.35)return;let best=null,bv=-1e9;
 for(let r=0;r<D.R.length;r++){const R=D.R[r];if(st.own[R.a]!==f&&st.own[R.b]!==f)continue;if(whyNoRail(f,r))continue;
  const v=(SI[R.a].t+SI[R.b].t)*10+(st.own[R.a]===f&&st.own[R.b]===f?6:0)+(railLinks(R.a)+railLinks(R.b)?8:0)-R.mi*.05;if(v>bv){bv=v;best=r}}
 if(best!=null&&g.gold-railCost(best)>=reserve)startRail(f,best)}
/* passage for an AI squadron that is outmatched on one lake while it has spare ships on the other */
function aiCanalShips(f){for(const c of canalLakes(f)){const[a,b]=c.ships;const need=l=>{let en=0;for(const g in st.fleet[l])if(hostile(g,f))en+=fleetPow(l,g);return en-fleetPow(l,f)};
 const na=need(a),nb=need(b);const[from,to]=na<nb?[a,b]:[b,a];if(Math.max(na,nb)<=0||Math.min(na,nb)>-1)continue;const sh=shipsOf(from,f).filter(s=>s.cT!==st.turn).pop();if(sh){passShip(sh,to);if(hostile(f,st.player)&&fogOn()===false)say(`A ${F[f].short} warship passes through the ${c.n} onto ${D.L[to].n}.`,f)}}}
function seedRails(){/* saves from before railways were laid by hand keep the lines they had */if(st.rail)return;st.rail={};st.works=st.works||[];if(st.year<1835)return;
 D.R.forEach((r,i)=>{if(r.k!=='road')return;const o1=st.own[r.a],o2=st.own[r.b];if(o1&&o2&&has(o1,'railways')&&allied(o1,o2)&&SI[r.a].t+SI[r.b].t>=3)st.rail[i]=o1})}
function transportHTML(sid,pl){const s=SI[sid];if(st.own[sid]!==pl)return'';let h='';
 const rails=ADJ[sid].filter(e=>e.r!=null&&e.k!=='ferry'&&e.k!=='portage'&&allied(st.own[e.to],pl));
 const canals=CANALS.filter(c=>c.p.includes(sid)&&c.r.length===c.p.length-1);
 const lines=[];
 if(has(pl,'railways')||rails.some(e=>railBuilt(e.r))){for(const e of rails){const w=workOn('rail',e.r);if(railBuilt(e.r))lines.push(`<p class="mut" style="margin:3px 0">🚂 Railway to ${esc(SI[e.to].n)}${railOn(e)?'':' (cut)'}</p>`);else if(w)lines.push(`<p class="mut" style="margin:3px 0">Railway to ${esc(SI[e.to].n)}: being laid, ${Math.max(1,Math.ceil(w.left))} season${w.left>1?'s':''} left${w.f!==pl?` by the ${esc(F[w.f].short)}`:''}.</p>`);
  else{const why=whyNoRail(pl,e.r);if(why==='Already laid'||why==='Being laid')continue;lines.push(`<button class="ab" style="display:block;width:100%;text-align:left;margin:4px 0" data-rail="${e.r}" ${why?'disabled':''} title="${esc(why)}">Lay a railway to ${esc(SI[e.to].n)}<br><span class="mut">${railCost(e.r)} gold · ${railTime(e.r)} seasons · ${D.R[e.r].mi} miles${why&&why!=='Not enough gold'?' · '+esc(why):''}</span></button>`)}}}
 else if(st.year>=1830&&rails.length)lines.push(`<p class="mut" style="font-size:12px;margin:3px 0">Research Railways to lay track from here.</p>`);
 for(const c of canals){const w=workOn('canal',c.id);if(canalBuilt(c.id))lines.push(`<p class="mut" style="margin:3px 0">〰 ${esc(c.n)}: open. ${esc(c.d)}</p>`);else if(w)lines.push(`<p class="mut" style="margin:3px 0">${esc(c.n)}: being dug, ${Math.max(1,Math.ceil(w.left))} season${w.left>1?'s':''} left.</p>`);
  else if(st.year>=c.y-15){const why=whyNoCanal(pl,c);lines.push(`<button class="ab" style="display:block;width:100%;text-align:left;margin:4px 0" data-canal="${c.id}" ${why?'disabled':''} title="${esc(why)}">Dig the ${esc(c.n)}<br><span class="mut">${c.c} gold · ${c.s} seasons · ${esc(c.p.map(id=>SI[id].n).join(' – '))}${why&&why!=='Not enough gold'?' · '+esc(why):''}</span></button>`)}}
 for(const c of canalLakes(pl)){if(!c.p.includes(sid))continue;for(const l of c.ships){const to=c.ships.find(x=>x!==l),sh=shipsOf(l,pl).filter(x=>x.cT!==st.turn);if(!sh.length)continue;
  lines.push(`<button class="ab" style="display:block;width:100%;text-align:left;margin:4px 0" data-pass="${l}">Send a warship from ${esc(D.L[l].n)} through to ${esc(D.L[to].n)}<br><span class="mut">${sh.length} can pass this season · ${esc(sh[0].n)} goes first</span></button>`)}}
 if(!lines.length)return'';
 return`<h3>Railways and canals</h3>${lines.join('')}<p class="mut" style="font-size:12px;margin:4px 0 0">Each line or canal brings trade to the towns it joins (now +${Math.round(transInc(sid)*10)/10} gold here) and armies move along it at a fraction of the cost.</p>`}
function wireTransport(L,pl){L.querySelectorAll('[data-rail]').forEach(b=>b.onclick=()=>{if(startRail(pl,+b.dataset.rail)){panel();save()}});
 L.querySelectorAll('[data-canal]').forEach(b=>b.onclick=()=>{if(startCanal(pl,CANI[b.dataset.canal])){panel();save()}});
 L.querySelectorAll('[data-pass]').forEach(b=>b.onclick=()=>{const l=b.dataset.pass,c=canalLakes(pl).find(c=>c.ships.includes(l));if(!c)return;const to=c.ships.find(x=>x!==l),sh=shipsOf(l,pl).filter(x=>x.cT!==st.turn)[0];if(!sh)return;passShip(sh,to);say(`${sh.n} passes through the ${c.n} onto ${D.L[to].n}.`,pl);panel();save()})}
function drawWorks(){/* canals as blue cuts; works in progress dashed */const z=cam.z;cx.lineCap='round';
 for(const r of st.canal||[]){const R=D.R[r];if(fogSt(R.a)==='u'&&fogSt(R.b)==='u')continue;cx.strokeStyle='rgba(30,70,100,.9)';cx.lineWidth=4.2/z;cx.beginPath();R.p.forEach((p,j)=>j?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.stroke();cx.strokeStyle='#7fb6d6';cx.lineWidth=2/z;cx.stroke()}
 for(const w of st.works||[]){if(w.f!==st.player&&fogOn()&&!(w.k==='rail'?[D.R[w.x].a,D.R[w.x].b]:CANI[w.x].p).some(id=>fogSt(id)==='v'))continue;const rs=w.k==='rail'?[w.x]:CANI[w.x].r;
  for(const r of rs){const R=D.R[r];cx.strokeStyle=w.k==='rail'?'rgba(42,36,32,.8)':'rgba(60,120,160,.85)';cx.lineWidth=2.4/z;cx.setLineDash([6/z,5/z]);cx.beginPath();R.p.forEach((p,j)=>j?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.stroke();cx.setLineDash([])}}}
/* ---------- armies by water ----------
Transports carry an army across a lake or down a river between any two ports. How big an army can go depends on the
shipping: your own warships and allies' squadrons on that water, and steamboats. Landing straight onto an enemy shore is
hard without warships to cover it, and easier under their guns. A landing party can also raid a port and sail away. */
function lift(f,l){let own=0,al=0;for(const s of st.ships||[]){if(s.l!==l||s.hp<=0)continue;if(s.f===f)own++;else if(allied(s.f,f))al++}return Math.min(12,6+2*own+al+(has(f,'steamboats')?4:0))}
function landCover(a){/* 'guns' when a friendly squadron holds the water the army came across, 'bare' when not */if(!a||!a.land)return null;const c=lakeCtl(a.land);return c&&allied(c,a.f)&&(st.fleet[a.land]&&Object.keys(st.fleet[a.land]).some(g=>allied(g,a.f)&&st.fleet[a.land][g]>0))?'guns':'bare'}
const landMul=a=>{const c=landCover(a);return c==='guns'?.88:c==='bare'?1.18:1};
function waterInfo(a){/* what the army panel says about going by water from here */const ls=(LAKE_OF[a.at]||[]);if(!ls.length)return'';const out=[];
 for(const l of ls){const name=theL(l);if(lakeIce(l)){out.push(`${name} is frozen until spring.`);continue}const ctl=lakeCtl(l),ok=ctl?allied(ctl,a.f):has(a.f,'steamboats');
  if(!ok){out.push(ctl?`The ${F[ctl].short} squadron commands ${name}: no crossing.`:`No one commands ${name}. ${D.L[l].river?'Steamboats':'Warships of your own, or steamboats,'} would carry you.`);continue}
  const L=lift(a.f,l),rk=crossRisk(l,a.f);out.push(`By water: ${name} to any port on it. Transports for ${L} units${a.u.length>L?` <b style="color:#e9c98a">(this army has ${a.u.length}: too many)</b>`:''}.${rk>0?` About ${Math.round(rk*100)}% chance enemy warships catch the crossing.`:''}`)}
 return out.join(' ')}
