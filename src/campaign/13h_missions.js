/* ---------------- orders from home, calls to arms, heads of state, famous generals, and the standings ----------------
Orders: every so often your government (Congress, the Governor-General's council, or the council of your nation) sets you a
task with a deadline: take a town, build something, sign a treaty, make peace, hold a threatened town, or raise more men.
Done in time, it pays in gold and goodwill; missed, it costs both. A mission is offered in the column of messages and kept in
the right-hand panel with its deadline.
Calls to arms: now and then the leader of a bloc proclaims a cause against an enemy town. Members are asked to send troops;
those who answer share the reward if the town falls in time, and the leader remembers those who did not.
Heads of state: every nation has a named head (a governor, a governor-general's man, or a chief) shown in the Nation panel. The
states' governors change when an election is lost.
Fame: a general who wins again and again is talked of for office. Let him stand and he leaves the army for a political prize;
keep him and he grumbles.
Standings: once a year (once a season in the 1812 war) each nation's towns, treasury, men under arms and warships are written
down for the charts in the history and at the end. */

/* ---------- the standings ---------- */
function statsNow(){const c=countProv(),x={};for(const f in F){if(f==='free'||!alive(f))continue;let men=0;for(const a of st.armies)if(a.f===f)men+=a.u.reduce((s,u)=>s+MEN(u.t)*u.s,0);
 for(const s of D.S)if(st.own[s.id]===f)men+=st.gar[s.id]||0;let sh=0;for(const l in st.fleet)sh+=st.fleet[l][f]||0;x[f]=[c[f]||0,Math.round(st.fac[f].gold),Math.round(men/10)*10,sh]}return x}

/* ---------- heads of state ---------- */
const HEADN={us:['Clinton','Tompkins','Morris','Livingston','Van Buren','Marcy','Seward','Fish','Hunt','Clark','Dix','Fenton','Hoffman','Tilden','Robinson','Cornell','Hill','Flower'],
 ind:['Blackbird','Walks-Far','Red Cloud of the Lakes','Stands-Tall','Little Turtle the Younger','Grey Eagle','Two Rivers','White Pine','Thunder-Over-Water','Long Hair','Swift Canoe']};
const headTitle=f=>F[f].troops==='ind'?'Head of the council':BLOC(f)==='crown'||['gb','lc','mar'].includes(f)?'Governor':'Governor';
/* the governors the Crown actually sent, by the year they took office */
const HEADY={gb:[[1799,'Hunter'],[1806,'Gore'],[1818,'Maitland'],[1828,'Colborne'],[1836,'Head'],[1838,'Arthur'],[1841,'Sydenham'],[1842,'Bagot'],[1843,'Metcalfe'],[1847,'Elgin'],[1854,'Head'],[1861,'Monck'],[1868,'Lisgar'],[1872,'Dufferin'],[1878,'Lorne'],[1883,'Lansdowne'],[1888,'Stanley'],[1893,'Aberdeen']],
 lc:[[1799,'Milnes'],[1807,'Craig'],[1811,'Prevost'],[1816,'Sherbrooke'],[1818,'Richmond'],[1820,'Dalhousie'],[1830,'Aylmer'],[1835,'Gosford'],[1838,'Durham'],[1839,'Thomson'],[1841,'Bagot'],[1843,'Metcalfe'],[1846,'Cathcart'],[1847,'Elgin'],[1854,'Head'],[1861,'Monck'],[1868,'Young']],
 mar:[[1792,'Wentworth'],[1808,'Prevost'],[1811,'Sherbrooke'],[1816,'Dalhousie'],[1820,'Kempt'],[1828,'Maitland'],[1834,'Campbell'],[1840,'Falkland'],[1846,'Harvey'],[1852,'Le Marchant'],[1858,'Mulgrave'],[1864,'Doyle'],[1873,'Archibald'],[1883,'Richey']],
 spain:[[1796,'Trudeau'],[1799,'Delassus']],pat:[[1837,'Mackenzie'],[1838,'Nelson'],[1839,'Papineau']]};
const headPool=f=>F[f].troops==='ind'?'ind':HEADY[f]||F[f].troops==='gb'?'crown':'us';
function headHist(f,used){const L=HEADY[f]||HEADY.gb;let pick=null;for(const[y,n]of L)if(y<=st.year&&!(used&&used.has(n)))pick=n;if(!pick)pick=(L.find(([y,n])=>y>st.year&&!(used&&used.has(n)))||L[L.length-1])[1];return pick}
function headOf(f){st.head=st.head||{};if(govOf&&govOf(f))return{n:'Sir '+govOf(f).n,since:govOf(f).until-6,title:'Governor'};
 if(st.head[f]&&headPool(f)==='crown'&&HEADN.us.includes(st.head[f].n))delete st.head[f];/* older saves gave the colonies American names */
 if(!st.head[f]){if(headPool(f)==='crown')st.head[f]={n:headHist(f),since:st.year};else{const L=HEADN[headPool(f)],i=(Object.keys(F).indexOf(f)*7+Math.floor((st.year-1800)/4))%L.length;st.head[f]={n:L[i],since:st.year}}}
 return{...st.head[f],title:headTitle(f)}}
function newHead(f,why){st.head=st.head||{};const used=new Set(Object.values(st.head).map(h=>h.n));let n;if(headPool(f)==='crown'){if(st.head[f])used.add(st.head[f].n);n=headHist(f,used)}else{const L=HEADN[headPool(f)];n=L[Math.floor(Math.random()*L.length)];for(let i=0;i<L.length&&used.has(n);i++)n=L[(L.indexOf(n)+1)%L.length]}
 st.head[f]={n,since:st.year};tempNewLeader(f);if(f===st.player&&why)say(`${n} takes office as ${headTitle(f).toLowerCase()} of ${F[f].name}${why?', '+why:''}.`,f)}
function headHTML(f){const h=headOf(f);return`<div class="hos">${portrait('head|'+h.n+'|'+f,f,64,st.year)}<div><b>${esc(h.title)} ${esc(h.n)}</b><span class="mut">In office since ${h.since}. Approval about ${approval(f)}%.</span></div></div>`}

/* ---------- orders from home ---------- */
const MISFROM=f=>F[f].troops==='ind'?'the council':BLOC(f)==='crown'||['gb','lc','mar'].includes(f)?'the Governor-General':'the legislature';
const misOn=()=>st&&st.mode!=='scenario'&&!st.scn&&!(st.tut&&!st.tut.done)&&alive(st.player);
function misBorderFoes(pl){const out=[];for(const s of D.S){const o=st.own[s.id];if(!o||o===pl||!hostile(pl,o))continue;if(ADJ[s.id].some(e=>st.own[e.to]===pl))out.push(s.id)}return out}
function misPick(){const pl=st.player,c=countProv(),opts=[];
 const foes=misBorderFoes(pl);if(foes.length){const sid=foes.sort((a,b)=>(st.gar[a]||0)-(st.gar[b]||0))[Math.floor(Math.random()*Math.min(3,foes.length))];opts.push({k:'take',sid,by:st.turn+6,gold:300+Math.round((SI[sid].g||200)/2),t:`Take ${SI[sid].n}`,d:`${MISFROM(pl)[0].toUpperCase()+MISFROM(pl).slice(1)} wants ${SI[sid].n} taken from ${F[st.own[sid]].name}.`})}
 const mine=D.S.filter(s=>st.own[s.id]===pl&&!st.siege[s.id]).sort((a,b)=>popOf(b.id)-popOf(a.id));
 if(mine.length){const sid=mine[Math.floor(Math.random()*Math.min(3,mine.length))].id,b=['mkt','def','farm','road','church','bar'].filter(b=>BLD[b]&&bl(sid,b)<4)[Math.floor(Math.random()*4)]||'mkt';
  opts.push({k:'build',sid,b,lv:bl(sid,b)+1,by:st.turn+5,gold:220,t:`Improve the ${BLD[b].n.toLowerCase()} at ${SI[sid].n}`,d:`Raise the ${BLD[b].n.toLowerCase()} at ${SI[sid].n} to the next level.`})}
 const peaceful=Object.keys(F).filter(f=>f!==pl&&f!=='free'&&alive(f)&&!hostile(pl,f)&&!(st.trade||[]).includes(pk(pl,f))&&!allied(pl,f));
 if(peaceful.length){const f=peaceful[Math.floor(Math.random()*peaceful.length)];opts.push({k:'trade',o:f,by:st.turn+5,gold:180,t:`A treaty of trade with ${F[f].short}`,d:`Merchants want a trade agreement signed with ${F[f].name}.`})}
 if(atWar(pl)&&ww(pl)>=45){const foe=st.war.filter(p=>p.split('|').includes(pl)).map(p=>p.split('|').find(x=>x!==pl))[0];if(foe)opts.push({k:'peace',o:foe,by:st.turn+6,gold:150,ww:15,t:`Peace with ${F[foe].short}`,d:`The people are tired. Make peace with ${F[foe].name}.`})}
 const threat=D.S.filter(s=>st.own[s.id]===pl&&ADJ[s.id].some(e=>st.armies.some(a=>a.at===e.to&&hostile(a.f,pl))));
 if(threat.length){const sid=threat[0].id;opts.push({k:'hold',sid,by:st.turn+4,gold:200,t:`Hold ${SI[sid].n}`,d:`The enemy is close to ${SI[sid].n}. It must not fall.`})}
 const men=statsNow()[pl]?statsNow()[pl][2]:0;opts.push({k:'raise',n:Math.round((men*1.2+500)/100)*100,by:st.turn+5,gold:160,t:'Raise more men',d:`Bring the men under arms up to ${Math.round((men*1.2+500)/100)*100}.`});
 return opts.length?opts[Math.floor(Math.random()*opts.length)]:null}
function misDone(m){const pl=st.player;if(m.k==='take')return st.own[m.sid]===pl;if(m.k==='build')return bl(m.sid,m.b)>=m.lv&&st.own[m.sid]===pl;if(m.k==='trade')return (st.trade||[]).includes(pk(pl,m.o));
 if(m.k==='peace')return!hostile(pl,m.o);if(m.k==='hold')return st.turn>=m.by&&st.own[m.sid]===pl;if(m.k==='raise')return(statsNow()[pl]||[0,0,0])[2]>=m.n;return false}
function misFailed(m){const pl=st.player;if(m.k==='hold'&&st.own[m.sid]!==pl)return true;if(m.k==='trade'&&hostile(pl,m.o))return true;return st.turn>m.by}
async function missionsTurn(){if(!misOn())return;const pl=st.player;const m=st.mis;
 if(m){if(misDone(m)){st.fac[pl].gold+=m.gold;if(m.ww)st.ww[pl]=Math.max(0,ww(pl)-m.ww);st.eT=st.eT||{};st.misDone=(st.misDone||0)+1;st.mis=null;st.misNext=st.turn+3;
   msgAdd({k:'mis',t:`Orders carried out: ${m.t}`,html:`<p>${esc(MISFROM(pl)[0].toUpperCase()+MISFROM(pl).slice(1))} is pleased. You receive ${m.gold} gold${m.ww?' and the people take heart':''}.</p>`});tpAdd(`Orders carried out: ${m.t}`,true);return}
  if(misFailed(m)){st.misFail=(st.misFail||0)+1;st.ww=st.ww||{};st.ww[pl]=Math.min(100,ww(pl)+(m.k==='hold'?6:3));st.mis=null;st.misNext=st.turn+3;
   msgAdd({k:'mis',t:`Orders not carried out: ${m.t}`,html:`<p>${esc(MISFROM(pl)[0].toUpperCase()+MISFROM(pl).slice(1))} is displeased${m.k==='hold'?', and the loss is felt across the country':''}. The people grow a little wearier of the war. Missions cost nothing to ignore except this.</p>`});return}
  return}
 if((st.misNext||0)>st.turn)return;const n=misPick();if(!n)return;st.mis=n;
 msgAdd({k:'mis',t:`Orders: ${n.t}`,html:`<p>${esc(n.d)}</p><p>Deadline: ${misWhen(n.by)}. Reward: ${n.gold} gold${n.ww?' and less weariness':''}. If you fail: ${Math.round(n.gold/2)} gold withheld and more weariness.</p>`})}
function misWhen(turn){const d=turn-st.turn;return d<=0?'this season':`${d} season${d>1?'s':''}`}
function misHTML(){const m=st&&st.mis;if(!m)return'';const left=m.by-st.turn;return`<div class="misbox"><h3>Orders from ${esc(MISFROM(st.player))}</h3><p><b>${esc(m.t)}</b><br><span class="mut">${esc(m.d)}</span></p><p class="mut">${left>0?`${left} season${left>1?'s':''} left`:'Due now'} · reward ${m.gold} gold</p></div>`}

/* ---------- calls to arms ---------- */
async function callsTurn(){if(!st||st.mode==='scenario'||st.scn)return;st.cta=st.cta||null;const pl=st.player;
 const c=st.cta;if(c){const fell=BLOC(st.own[c.sid])===c.b||st.own[c.sid]===c.L;
  if(fell||st.turn>c.by){const ans=c.yes||[];for(const f of ans)if(alive(f)){st.fac[f].gold+=fell?250:0}
   if(ans.includes(pl)||c.no&&c.no.includes(pl))msgAdd({k:'dip',t:`The call to arms for ${SI[c.sid].n}`,html:`<p>${fell?`${SI[c.sid].n} has fallen to the ${BN[c.b]}.`:`The ${BN[c.b]} failed to take ${SI[c.sid].n} in time.`} ${ans.includes(pl)?(fell?'Your share of the reward is 250 gold.':'Your troops come home with nothing.'):'You stayed out of it, and the leaders remember.'}</p>`});
   if(c.no&&c.no.includes(pl)&&fell){st.rel=st.rel||{};st.rel[pk(pl,c.L)]=(st.rel[pk(pl,c.L)]||0)-20}
   st.cta=null;st.ctaNext=st.turn+12;return}return}
 if((st.ctaNext||st.turn+4)>st.turn){if(st.ctaNext==null)st.ctaNext=st.turn+4;return}
 for(const b of['union','crown']){const L=leaderOf(b);if(!L||!alive(L))continue;const foes=st.war.filter(p=>p.split('|').includes(L)).map(p=>p.split('|').find(x=>x!==L));if(!foes.length)continue;
  const targets=D.S.filter(s=>foes.includes(st.own[s.id])&&ADJ[s.id].some(e=>BLOC(st.own[e.to])===b)).sort((x,y)=>popOf(y.id)-popOf(x.id));if(!targets.length)continue;
  const sid=targets[0].id,mem=members(b).filter(f=>f!==L&&alive(f));st.cta={b,L,sid,by:st.turn+6,yes:[],no:[]};st.ctaN=(st.ctaN||0)+1;st.ctaNext=st.turn+12;
  for(const f of mem){if(f===pl)continue;if(Math.random()<.7){st.cta.yes.push(f);if(!hostile(f,st.own[sid]))declare(f,st.own[sid],true,true)}else st.cta.no.push(f)}
  if(mem.includes(pl)){const k=await ask(`A call to arms`,`<p>${esc(F[L].name)}, leading the ${esc(BN[b])}, proclaims a campaign to take <b>${esc(SI[sid].n)}</b> from ${esc(F[st.own[sid]].name)} within six seasons, and calls on every member to send troops.</p><p class="mut">If the town falls in time, everyone who answered shares the spoils.</p>`,
   [['yes','Answer the call',`War with ${F[st.own[sid]].short} if you are not already; 250 gold if the town falls in time.`],['no','Stay out of it',`${F[L].short} will remember.`]]);
   if(k==='yes'){st.cta.yes.push(pl);if(!hostile(pl,st.own[sid]))declare(pl,st.own[sid])}else st.cta.no.push(pl)}
  else say(`${F[L].name} calls the ${BN[b]} to arms against ${SI[sid].n}.`,pl);
  tpAdd(`The ${BN[b]} is called to arms against ${SI[sid].n}`,mem.includes(pl));break}}
function ctaHTML(){const c=st&&st.cta;if(!c||!(c.yes||[]).includes(st.player))return'';const left=c.by-st.turn;return`<div class="misbox cta"><h3>Call to arms</h3><p><b>Take ${esc(SI[c.sid].n)}</b><br><span class="mut">With the ${esc(BN[c.b])}. ${left>0?`${left} season${left>1?'s':''} left.`:'Due now.'}</span></p></div>`}

/* ---------- a famous general ---------- */
async function fameTurn(){if(!st||st.mode==='scenario'||st.scn||!alive(st.player))return;const pl=st.player;st.fame=st.fame||{};
 for(const a of st.armies.filter(a=>a.f===pl)){const g=gen(a),w=(g.car||[]).filter(x=>x.w).length;if(w<4||st.fame[a.n])continue;st.fame[a.n]=st.year;
  const k=await ask(`${a.n}, the hero of the hour`,`<p>After ${w} victories, ${esc(a.n)} is toasted in every tavern. His friends talk of him for ${F[pl].troops==='ind'?'a seat at the head of the council':'high office'}.</p>`,
   [['run','Let him stand','He leaves the army for office: approval rises and weariness falls by 15. A new general takes his army.'],['keep','Keep him in uniform','He stays, but his pride is wounded: he will want the next big command.']]);
  if(k==='run'){st.ww=st.ww||{};st.ww[pl]=Math.max(0,ww(pl)-15);st.fac[pl].gold+=100;newHead(pl,'swept in on his fame');st.head[pl].n=a.n.split(' ').pop();newCommander(a,'politics');say(`${a.n} leaves the army for office.`,pl)}
  else say(`${a.n} stays with the army, though he lets it be known he deserves better.`,pl);break}}
