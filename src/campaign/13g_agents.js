/* ---------------- agents: envoys, spies and traders ----------------
As in Medieval II, agents are pieces on the map. Every nation starts with one of each in its chief town, and recruits
more in its own towns (a few of each, more as the nation grows). They travel the roads faster than armies and pass
freely through foreign land. Each agent acts once a season, in the town where it stands:
 Envoys improve relations with the town's owner (and their presence makes treaties likelier), and can buy over the
  garrison of an enemy town.
 Spies learn the owner's plans, stir up unrest or sabotage; they see farther than anyone, and can unmask enemy agents.
 Traders settle in a foreign town at peace and bring gold home every season; the longer they stay, the warmer the
  welcome. War sends them home.
Any agent in a foreign town may be caught; a spy waiting in the same town makes that far likelier. */
const AGT={env:{n:'Envoy',c:150,mp:340,sight:.9,d:'Improves relations, makes treaties likelier, and can buy over an enemy garrison.'},
 spy:{n:'Spy',c:120,mp:340,sight:1.3,d:'Learns plans, stirs unrest, sabotages, and unmasks enemy agents.'},
 trd:{n:'Trader',c:100,mp:300,sight:.7,d:'Settles in a foreign town at peace and brings gold home every season.'}};
const AGI={env:'M3 6h18v13H3zM3 7l9 7 9-7',spy:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6',trd:'M4 9h16v10H4zM4 9l3-4h10l3 4M9 13h6'};
const SURN=['Hale','Dupuis','Ellicott','McKee','Girard','Askin','Elliott','Ward','Hunter','Lefebvre','Morris','Clark','Bouchette','Graves','Vrooman','Pike','Kerr','Leroux','Talbot','Brant','Wells','Ogden','Mercer','Hamel','Prescott','Duff','Ainslie','Cass','Fraser'];
let selG=null,agPaint=null;const anA=w=>/^[AEIOU]/i.test(w)?'An':'A';
const skind=id=>(st.sk&&st.sk[id])||SI[id].k,SZ={city:5,fort_stone:4,naval:3,town:3,fort_earth:2,fort_wood:2,native:2,village:1};
function chiefTown(f){let b=null,bs=-1;for(const s of D.S){if(st.own[s.id]!==f)continue;const z=(SZ[skind(s.id)]||1)*10+(st.gar[s.id]||0)/100;if(z>bs){bs=z;b=s.id}}return b}
const agOf=f=>(st.ag||[]).filter(g=>g.f===f),agHere=sid=>(st.ag||[]).filter(g=>g.at===sid);
function agCap(f){const n=D.S.filter(s=>st.own[s.id]===f).length;return Math.min(3,1+Math.floor(n/12))}
function agName(f,t){if(F[f].troops==='ind')return`${F[f].short} ${t==='env'?'speaker':t==='spy'?'scout':'trader'}`;const used=new Set(agOf(f).map(g=>g.n));const c=SURN.filter(n=>!used.has(n));return c.length?c[Math.floor(Math.random()*c.length)]:SURN[Math.floor(Math.random()*SURN.length)]}
const agTitle=g=>F[g.f].troops==='ind'?g.n.charAt(0).toUpperCase()+g.n.slice(1):`${AGT[g.t].n} ${g.n}`;
function agNew(f,t,sid){const g={id:st.agid=(st.agid||0)+1,f,t,at:sid,path:[],mp:AGT[t].mp,xp:0,n:agName(f,t),act:0,since:st.turn};st.ag.push(g);return g}
function agEnsure(){/* every nation starts with one of each, as in Medieval II (older saves get theirs now) */if(!st||st.ag)return;st.ag=[];
 for(const f of Object.keys(F)){if(f==='free'||!alive(f))continue;const sid=chiefTown(f);if(!sid)continue;for(const t of['env','spy','trd'])agNew(f,t,sid)}}
function agRecruit(f,sid,t){const g=st.fac[f],c=AGT[t].c;if(st.own[sid]!==f||g.gold<c||agOf(f).filter(x=>x.t===t).length>=agCap(f)||st.siege[sid])return null;g.gold-=c;const a=agNew(f,t,sid);a.act=st.turn;a.mp=0;return a}
/* travel: agents use roads, trails, portages and ferries, and pass through anyone's land */
function agCost(e){return e.mi*(e.k==='trail'?1.5:e.k==='portage'?2:e.k==='ferry'?2.5:1)}
function agRoute(g,to){if(g.at===to)return{steps:[],cost:0};const dist={[g.at]:0},prev={},seen=new Set(),q=[[0,g.at]];
 while(q.length){let m=0;for(let i=1;i<q.length;i++)if(q[i][0]<q[m][0])m=i;const[d,n]=q.splice(m,1)[0];if(seen.has(n))continue;seen.add(n);if(n===to)break;
  for(const e of ADJ[n]){const nd=d+agCost(e);if(dist[e.to]==null||nd<dist[e.to]){dist[e.to]=nd;prev[e.to]=n;q.push([nd,e.to])}}}
 if(dist[to]==null)return null;const steps=[];let n=to;while(n!==g.at){const p=prev[n];steps.unshift({to:n,c:dist[n]-dist[p]});n=p}return{steps,cost:dist[to]}}
function agMove(g){while(g.path&&g.path.length&&g.mp>=g.path[0].c-.5){const s=g.path.shift();g.mp-=s.c;g.at=s.to}if(g.f===st.player){fogKey='';fogUpdate(true)}dirtyOver=true;need=true}
function agOrder(g,to){const r=agRoute(g,to);if(!r){say(`${agTitle(g)} can find no way to ${SI[to].n}.`,g.f);return}g.path=r.steps;agMove(g);panel();save()}
function agEyes(pl){return(st.ag||[]).filter(g=>g.f===pl).map(g=>{const s=SI[g.at];return{x:s.x,y:s.y,r:SIGHT*AGT[g.t].sight}})}
/* what an agent can do where it stands */
const gw=(f,t)=>(st.gw&&st.gw[f]&&st.gw[f][t])||0;
function addGw(f,t,n){st.gw=st.gw||{};st.gw[f]=st.gw[f]||{};st.gw[f][t]=clamp((st.gw[f][t]||0)+n,0,3)}
function envoyNear(pl,f){/* an envoy of pl in, or next to, a town of f */return agOf(pl).some(g=>g.t==='env'&&(st.own[g.at]===f||ADJ[g.at].some(e=>st.own[e.to]===f)))}
const envBonus=(pl,f)=>(envoyNear(pl,f)?.15:0)+gw(f,pl)*.05;
function bribePrice(sid){return Math.round(150+(st.gar[sid]||0)*1.1+(HOLD[skind(sid)]||0)*120+(SZ[skind(sid)]||1)*30)}
function agActs(g){const sid=g.at,o=st.own[sid],out=[];if(!o||o===g.f||g.act===st.turn)return out;const xp=g.xp*.05;
 if(g.t==='env'){out.push({k:'talk',n:'Improve relations',c:40,p:clamp(.7+xp-(hostile(o,g.f)?.25:0),.1,.95),d:`The ${F[o].short} think better of you: old grievances fade, and treaties come easier.`});
  if((hostile(o,g.f)||o==='free')&&!st.siege[sid]&&chiefTown(o)!==sid)out.push({k:'bribe',n:'Buy over the garrison',c:bribePrice(sid),p:clamp(.45+xp-(unr(sid)<20?.1:0)+(unr(sid)>=50?.15:0),.1,.85),d:`${SI[sid].n} changes hands without a shot. If it fails, your envoy may be taken.`})}
 if(g.t==='spy')for(const[k,M]of Object.entries(SPY))out.push({k,n:M.n,c:M.c,p:clamp(spyChance(g.f,sid,k)+xp,.1,.92),d:M.d});
 if(g.t==='spy'){const foes=agHere(sid).filter(x=>x.f!==g.f&&!allied(x.f,g.f));if(foes.length)out.push({k:'unmask',n:'Unmask an enemy agent',c:30,p:clamp(.5+xp,.1,.9),d:`${foes.length} foreign agent${foes.length>1?'s':''} here. Unmasked agents are sent packing, spies hanged.`})}
 return out}
function agHome(g){/* sent back to the nearest town of its own */const s=SI[g.at];let b=null,bd=1e9;for(const t of D.S)if(st.own[t.id]===g.f){const d=Math.hypot(t.x-s.x,t.y-s.y);if(d<bd){bd=d;b=t.id}}if(!b){st.ag=st.ag.filter(x=>x!==g);return}g.at=b;g.path=[]}
function agLose(g,why){st.ag=st.ag.filter(x=>x!==g);if(selG===g)selG=null;if(g.f===st.player)say(why,g.f)}
function agDo(g,k){/* returns a line for the report */const sid=g.at,o=st.own[sid],s=SI[sid],A=agActs(g).find(a=>a.k===k),fac=st.fac[g.f];if(!A||fac.gold<A.c)return null;fac.gold-=A.c;g.act=st.turn;const win=Math.random()<A.p,who=agTitle(g);st.agN=st.agN||{};st.agN[k+(win?'+':'-')]=(st.agN[k+(win?'+':'-')]||0)+1;
 if(k==='talk'){if(win){if(grudge(o,g.f))st.grudge[o][g.f]=Math.max(0,st.grudge[o][g.f]-1);else addGw(o,g.f,1);g.xp=Math.min(3,g.xp+.5);return`${who} is well received by the ${F[o].short} at ${s.n}.`}return`The ${F[o].short} at ${s.n} hear ${who} out, and promise nothing.`}
 if(k==='bribe'){if(win){const men=st.gar[sid]||0;giveTo([sid],g.f);st.gar[sid]=Math.round(men*.5);addGrudge(o,g.f,1);g.xp=Math.min(3,g.xp+1);if(o===st.player)say(`${s.n} is sold to the ${F[g.f].short} by its own garrison.`,o);return`${who} buys over the garrison of ${s.n}: it is yours.`}
  addGrudge(o,g.f,1);if(Math.random()<.4){agLose(g,`${who} is arrested at ${s.n}.`);if(o===st.player)say(`${anA(F[g.f].short)} ${F[g.f].short} envoy is caught offering bribes at ${s.n}.`,o);return`${who} is arrested at ${s.n}.`}return`The garrison of ${s.n} will not be bought.`}
 if(k==='unmask'){const foes=agHere(sid).filter(x=>x.f!==g.f&&!allied(x.f,g.f));const v=foes[Math.floor(Math.random()*foes.length)];if(win&&v){const vt=agTitle(v);if(v.t==='spy')agLose(v,`${vt} is unmasked and hanged at ${s.n}.`);else{agHome(v);if(v.f===st.player)say(`${vt} is unmasked and sent home from ${s.n}.`,v.f)}g.xp=Math.min(3,g.xp+1);addGrudge(v.f,g.f,1);return`${who} unmasks ${anA(F[v.f].short).toLowerCase()} ${F[v.f].short} ${AGT[v.t].n.toLowerCase()} at ${s.n}.`}return`${who} finds no one at ${s.n}.`}
 /* spy missions: the old missions, now carried out by a spy in the town */
 const r=spy(g.f,sid,k,win)||'';if(win)g.xp=Math.min(3,g.xp+1);else if(/caught/.test(r))agLose(g,`${who} is caught and hanged at ${s.n}.`);return r.replace(/^Your (agents|saboteurs) (\w+)/,(m,x,v)=>`${who} ${v.endsWith('s')?v:v+'s'}`).replace(/^Your agent( at [^,]+?)? (is|comes)/,(m,x,v)=>`${who}${x||''} ${v}`)}
/* each season: travel on, traders' gold, and the chance of being caught */
function agTurn(){if(!st.ag)return;for(const g of st.ag.slice()){if(!alive(g.f)){st.ag=st.ag.filter(x=>x!==g);continue}g.mp=AGT[g.t].mp*(st.season===3?.75:1);agMove(g)}
 for(const g of st.ag.slice()){const sid=g.at,o=st.own[sid];if(!o||o===g.f)continue;
  if(g.t==='trd'){if(hostile(o,g.f)){agHome(g);if(g.f===st.player)say(`${agTitle(g)} is turned out of ${SI[sid].n} by the war and comes home.`,g.f);continue}
   if(agHere(sid).some(x=>x.t==='trd'&&x.f===g.f&&x.id<g.id))continue;/* one of your traders to a town */
   const gold=Math.round((12+8*bl(sid,'mkt')+(SZ[skind(sid)]||1)*3+(F[o].troops==='ind'?10:0))*(st.season===3?.6:1));st.fac[g.f].gold+=gold;g.earn=(g.earn||0)+gold;
   if((st.turn-(g.since||0))%4===3){if(grudge(o,g.f))st.grudge[o][g.f]=Math.max(0,st.grudge[o][g.f]-1);else addGw(o,g.f,1)}}
  /* caught? a garrison notices strangers now and then; a spy of the owner's waiting in the town makes it likely */
  const watch=agHere(sid).some(x=>x.t==='spy'&&x.f===o),p=(g.t==='spy'?.06:.03)+(watch?.22:0)+(hostile(o,g.f)?.04:0);
  if(Math.random()<p){const t=agTitle(g);if(g.t==='spy'&&hostile(o,g.f)){agLose(g,`${t} is caught and hanged at ${SI[sid].n}.`);if(o===st.player)say(`${anA(F[g.f].short)} ${F[g.f].short} spy is caught and hanged at ${SI[sid].n}.`,o)}else{agHome(g);if(g.f===st.player)say(`${t} is found out at ${SI[sid].n} and sent home.`,g.f);if(o===st.player)say(`${anA(F[g.f].short)} ${F[g.f].short} ${AGT[g.t].n.toLowerCase()} is found out at ${SI[sid].n} and sent home.`,o)}}}}
/* the computer's agents */
function aiAgents(){if(!st.ag)return;for(const f of Object.keys(F)){if(f==='free'||!alive(f)||isHuman(f))continue;const fac=st.fac[f],mine=agOf(f);
  /* recruit when short and rich */for(const t of['spy','env','trd'])if(mine.filter(g=>g.t===t).length<Math.min(agCap(f),t==='spy'&&atWar(f)?2:1)&&fac.gold>500&&Math.random()<.25){const s=chiefTown(f);if(s)agRecruit(f,s,t)}
  for(const g of agOf(f)){if(g.path&&g.path.length)continue;const o=st.own[g.at];
   if(g.t==='trd'){if(o&&o!==f&&!hostile(o,f))continue;const tg=agTarget(g,s=>{const ow=st.own[s.id];return ow&&ow!==f&&ow!=='free'&&!hostile(ow,f)&&!agHere(s.id).some(x=>x.t==='trd'&&x.f===f)});if(tg)g.path=(agRoute(g,tg)||{steps:[]}).steps}
   else if(g.t==='spy'){if(o&&hostile(o,f)&&g.act!==st.turn){const acts=agActs(g),pick=acts.find(a=>a.k==='unmask')||acts.find(a=>a.k===(o===st.player?(Math.random()<.5?'stir':'sabotage'):'plans'));if(pick&&fac.gold>pick.c+150){const r=agDo(g,pick.k);if(r&&o===st.player&&pick.k!=='plans')say(r.replace(agTitle(g),`${anA(F[f].short)} ${F[f].short} spy`),st.player)}continue}
    const tg=agTarget(g,s=>{const ow=st.own[s.id];return ow&&hostile(ow,f)});if(tg)g.path=(agRoute(g,tg)||{steps:[]}).steps}
   else if(g.t==='env'){const want=s=>{const ow=st.own[s.id];return ow&&ow!==f&&ow!=='free'&&(grudge(ow,f)>0||hostile(ow,f)&&peaceWish(f,ow))};
    if(o&&want(SI[g.at])&&g.act!==st.turn&&fac.gold>200){agDo(g,'talk');continue}const tg=agTarget(g,want);if(tg)g.path=(agRoute(g,tg)||{steps:[]}).steps}}}}
function peaceWish(f,o){return ww(f)>40||powerF(o)>powerF(f)*1.3}
function agTarget(g,ok){/* the nearest town that suits */const s0=SI[g.at];let b=null,bd=1e9;for(const s of D.S){if(!ok(s))continue;const d=Math.hypot(s.x-s0.x,s.y-s0.y);if(d<bd&&d<1400){bd=d;b=s.id}}return b}
/* on the map: a round token for each agent, to the left of the town */
/* foreign agents show only near your own towns, armies and agents: farther from a spy of yours, closer for anything else */
let agVis=null,agVisK='';
function agNearSet(){const pl=st.player,mine=agOf(pl),key=st.turn+'|'+pl+'|'+st.ag.map(g=>g.at).join()+'|'+st.armies.filter(a=>a.f===pl).map(a=>a.at).join()+'|'+(st.fogOff?1:0);
 if(key===agVisK&&agVis)return agVis;agVisK=key;const eyes=[];for(const s of D.S)if(st.own[s.id]===pl)eyes.push([s.x,s.y,SIGHT*.45]);
 for(const a of st.armies)if(a.f===pl){const s=SI[a.at];eyes.push([s.x,s.y,SIGHT*.55])}for(const g of mine){const s=SI[g.at];eyes.push([s.x,s.y,SIGHT*(g.t==='spy'?.9:.45)])}
 agVis=new Set();for(const g of st.ag){if(g.f===pl)continue;const s=SI[g.at];if(eyes.some(([x,y,r])=>Math.hypot(x-s.x,y-s.y)<=r))agVis.add(g.id)}return agVis}
function agShown(g){if(g.f===st.player)return true;if(intelOn(st.player,g.f))return true;return agNearSet().has(g.id)&&fogSt(g.at)!=='u'}
function agPos(g){const here=agHere(g.at).filter(agShown),i=here.indexOf(g),p=POS[g.at],k=ks();return[p[0]-(26+i*20)*k,p[1]+12*k]}
function agDraw(items){if(!st.ag)return;if(!agPaint)agPaint={env:new Path2D(AGI.env),spy:new Path2D(AGI.spy),trd:new Path2D(AGI.trd)};const k=ks();
 for(const g of st.ag){if(!agShown(g))continue;const[x,y]=agPos(g);items.push({y:y-1,f:()=>{const r=9*k;cx.beginPath();cx.arc(x,y,r,0,7);cx.fillStyle='#ece5d3';cx.fill();cx.lineWidth=(selG===g?3.2:2.2)*k;cx.strokeStyle=selG===g?'#fff8e6':F[g.f].col;cx.stroke();
  if(selG===g){cx.beginPath();cx.arc(x,y,r+2.6*k,0,7);cx.lineWidth=1.2*k;cx.strokeStyle='#24201a';cx.stroke()}
  cx.save();cx.translate(x-6*k,y-6*k);cx.scale(.5*k,.5*k);cx.lineWidth=2;cx.strokeStyle='#24201a';cx.lineCap='round';cx.lineJoin='round';cx.stroke(agPaint[g.t]);cx.restore();
  if(g.f===st.player&&g.act!==st.turn&&agActs(g).length){cx.beginPath();cx.arc(x+r*.75,y-r*.75,2.8*k,0,7);cx.fillStyle='#6e2a1f';cx.fill()}}})}}
function agHit(x,y){if(!st.ag)return null;const k=ks();for(const g of st.ag){if(!agShown(g))continue;const[ax,ay]=agPos(g);if(Math.hypot(x-ax,y-ay)<11*k)return g}return null}
/* the left panel for an agent */
function agPanelHTML(g){const mine=g.f===st.player,s=SI[g.at],o=st.own[g.at],acts=mine?agActs(g):[],fac=st.fac[st.player];
 const where=o===g.f?`in ${esc(s.n)}`:`in ${esc(s.n)}, ${o?'a town of the '+esc(F[o].short):'open country'}`;
 return`<h2>${esc(agTitle(g))}</h2><div class="mut">${esc(AGT[g.t].n)} of ${esc(F[g.f].name)}, ${where}${g.xp>=1?`. ${'★'.repeat(Math.floor(g.xp))}`:''}</div>
  <p style="margin-top:8px">${esc(AGT[g.t].d)}</p>${g.t==='trd'&&g.earn?`<p class="mut">Has brought home ${g.earn} gold.</p>`:''}
  ${mine?`<div class="mut" style="margin:6px 0">Travel left: ${Math.max(0,Math.round(g.mp))} of ${Math.round(AGT[g.t].mp)} miles${g.path&&g.path.length?`. On the way to ${esc(SI[g.path[g.path.length-1].to].n)}`:''}</div>
  ${acts.length?`<h3>Here</h3>${acts.map(a=>`<button class="ab" style="display:block;width:100%;text-align:left;margin:4px 0" data-ga="${a.k}" ${fac.gold<a.c?'disabled':''}>${esc(a.n)}<br><span class="mut">${a.c} gold, about ${Math.round(a.p*100)}% chance. ${esc(a.d)}</span></button>`).join('')}`:
   o===g.f?`<p class="mut">Click a foreign town to send ${g.t==='trd'?'this trader':g.t==='spy'?'this spy':'this envoy'} there. ${g.t==='trd'?'A trader earns in any foreign town at peace with you.':'Agents act in the town where they stand.'}</p>`:g.act===st.turn?'<p class="mut">Has done what can be done this season.</p>':g.t==='trd'?(hostile(o,g.f)?'':'<p class="mut">Trading here: gold comes home each season.</p>'):''}
  <div style="margin-top:10px;display:flex;gap:6px"><button class="ab" data-ga="home">Recall home</button><button class="ab" data-ga="dismiss">Dismiss</button></div>`:''}`}
function wireAg(L,g){L.querySelectorAll('[data-ga]').forEach(b=>b.onclick=()=>{const k=b.dataset.ga;
 if(k==='dismiss'){st.ag=st.ag.filter(x=>x!==g);selG=null}else if(k==='home'){const h=chiefTown(g.f);if(h)agOrder(g,h);return}else{const r=agDo(g,k);if(r)say(r,g.f)}fogUpdate(true);dirtyOver=true;panel();save()})}
function agTownHTML(sid,pl){/* the agents section of a town panel */const mine=st.own[sid]===pl,here=agHere(sid).filter(agShown),fac=st.fac[pl];
 const list=here.length?`<div style="display:flex;flex-wrap:wrap;gap:6px;margin:4px 0">${here.map(g=>`<button class="ab" data-gsel="${g.id}" style="border-left:4px solid ${F[g.f].col}">${esc(agTitle(g))}</button>`).join('')}</div>`:'';
 if(!mine)return here.length?`<h3>Agents here</h3>${list}`:'';
 return`<h3>Agents</h3>${list}<div style="display:flex;flex-wrap:wrap;gap:6px">${Object.entries(AGT).map(([t,A])=>{const n=agOf(pl).filter(g=>g.t===t).length,cap=agCap(pl);return`<button class="ab" data-grec="${t}" ${n>=cap||fac.gold<A.c||st.siege[sid]?'disabled':''} title="${esc(A.d)}">${F[pl].troops==='ind'?(t==='env'?'Speaker':t==='spy'?'Scout':'Trader'):A.n} <span class="mut">${A.c} gold, ${n} of ${cap}</span></button>`}).join('')}</div>`}
function wireAgTown(L,sid,pl){L.querySelectorAll('[data-grec]').forEach(b=>b.onclick=()=>{const g=agRecruit(pl,sid,b.dataset.grec);if(g){say(`${agTitle(g)} enters your service at ${SI[sid].n}.`,pl);selG=g;sel=null;selS=null;panel();save()}});
 L.querySelectorAll('[data-gsel]').forEach(b=>b.onclick=()=>{selG=st.ag.find(g=>g.id===+b.dataset.gsel)||null;if(selG){sel=null;selS=null}panel()})}
