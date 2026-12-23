
/* ---------------- blocs: the Union and the Crown ---------------- */
const BN={union:'Union',crown:'Crown'};
function BLOC(f){if(!f||!F[f])return null;if(st&&st.bloc&&f in st.bloc)return st.bloc[f];return F[f].bloc||null}
const members=b=>Object.keys(F).filter(f=>alive(f)&&BLOC(f)===b);
const leaderOf=b=>{const m=members(b);return m.find(f=>F[f].lead)||m[0]||null};
const isLead=f=>!!BLOC(f)&&leaderOf(BLOC(f))===f;
function leaveBloc(f,quiet){const b=BLOC(f);if(!b)return;st.bloc[f]=null;for(const m of members(b)){st.ally=st.ally.filter(p=>p!==pk(f,m))}if(!quiet)say(`${F[f].name} breaks with the ${BN[b]}.`,f);dirtyOver=true}
function joinBloc(f,b){st.bloc[f]=b;const L=leaderOf(b);for(const m of members(b))if(m!==f){makePeace(f,m,true,true);ally(f,m)}
 if(L&&L!==f)for(const p of st.war.slice()){const[x,y]=p.split('|');const o=x===L?y:y===L?x:null;if(o&&o!==f&&!hostile(f,o))declare(f,o,true,true)}}
function declare(a,b,quiet,noProp){if(a===b||hostile(a,b))return;if(!noProp&&st&&(a===st.player||b===st.player))tpAdd(`War between the ${F[a].short} and the ${F[b].short}`,true);if(BLOC(a)&&BLOC(a)===BLOC(b))leaveBloc(a);if(traded(a,b)){endTrade(a,b);if(!quiet&&(a===st.player||b===st.player))say(`War ends the trade agreement between the ${F[a].short} and the ${F[b].short}.`,a)}
 const p=pk(a,b);st.ally=st.ally.filter(x=>x!==p);st.war.push(p);st.warSince[p]=st.turn;st.warStart=st.warStart||{};st.warStart[p]=countProv();dirtyOver=true;
 if(a===st.player||b===st.player)for(const x of st.armies)x.mp=Math.min(x.mp,mpOf(x));
 if(!noProp){/* a bloc defends any member that is attacked; it goes to war with a member only when its leader declares */
  const A=BLOC(a),B=BLOC(b),s1=A&&isLead(a)?members(A):[a],s2=B?members(B):[b];
  for(const x of s1)for(const y of s2)if(x!==y&&!hostile(x,y)&&!(BLOC(x)&&BLOC(x)===BLOC(y)))declare(x,y,true,true);
  /* allies outside the blocs answer the call more often than not */for(const p of st.ally.slice()){const[x,y]=p.split('|');const fr=x===a?y:y===a?x:null;if(!fr||BLOC(fr)||hostile(fr,b)||fr===b||!alive(fr))continue;if(fr!==st.player&&Math.random()<Math.min(.95,.65*tm(fr,'call',tm(fr,'ally')))){declare(fr,b,true,true);if(a===st.player)say(`Your ally the ${F[fr].short} join the war.`,a)}else if(fr!==st.player){st.ally=st.ally.filter(q=>q!==p);if(a===st.player)say(`The ${F[fr].short} will not fight with you, and the alliance is over.`,a)}}
  /* and allies of the side attacked come to its defence */for(const p of st.ally.slice()){const[x,y]=p.split('|');const fr=x===b?y:y===b?x:null;if(!fr||BLOC(fr)||fr===a||hostile(fr,a)||!alive(fr))continue;
   if(fr===st.player){st.allyCall=(st.allyCall||[]).filter(q=>q.b!==b||q.a!==a);st.allyCall.push({b,a,t:st.turn});continue}if(isHuman(fr))continue;
   if(Math.random()<Math.min(.95,.6*tm(fr,'call',tm(fr,'ally')))){declare(fr,a,true,true);if(b===st.player)say(`Your ally the ${F[fr].short} come to your defence.`,b);else if(a===st.player)say(`The ${F[fr].short} stand by their allies the ${F[b].short} and are at war with you.`,a)}}
  if(!quiet){const n1=s1.length>1?`The ${BN[A]}`:F[a].name,n2=s2.length>1?`the ${BN[B]}`:F[b].name;say(`${n1} and ${n2} are at war.`,a)}
  if(st.player!==a&&st.player!==b&&(s1.includes(st.player)||s2.includes(st.player)))say(`Your ${BN[BLOC(st.player)]==='Crown'?'colony':'state'} is called to war with the rest of the ${BN[BLOC(st.player)]}.`,st.player)}
 else if(!quiet)say(`${F[a].name} and ${F[b].name} are at war.`,a)}
function makePeace(a,b,quiet,noProp){const p=pk(a,b);if(!st.war.includes(p))return;if(!noProp&&(a===st.player||b===st.player))tpAdd(`Peace between the ${F[a].short} and the ${F[b].short}`,true);st.war=st.war.filter(x=>x!==p);delete st.warSince[p];for(const[sid,sg]of Object.entries(st.siege)){const s=st.armies.find(x=>x.id===sg.by);if(s&&(s.f===a||s.f===b))delete st.siege[sid]}
 if(!noProp){const A=BLOC(a),B=BLOC(b),s1=A&&isLead(a)?members(A):[a],s2=B&&isLead(b)?members(B):[b];
  for(const x of s1)for(const y of s2)if(x!==y)makePeace(x,y,true,true);
  for(const[f,o]of[[a,b],[b,a]]){const bl=BLOC(f);if(bl&&!isLead(f)){const L=leaderOf(bl);if(L&&hostile(L,o))leaveBloc(f)}}}
 if(!quiet)say(`Peace between ${F[a].name} and ${F[b].name}.`,a);dirtyOver=true}

function ally(a,b){const p=pk(a,b);if(!st.ally.includes(p)&&!hostile(a,b))st.ally.push(p)}
/* ---------------- AI ambitions: wars of their own, peace when it's no longer worth it, and buying land ---------------- */
const AGGR={us:.35,ny:.45,pa:.45,ne:.2,car:.8,oh:.9,ky:.9,mo:.9,gb:.3,lc:.15,mar:.1,spain:.1,csa:.5,pat:.2,fen:.6};
const strength=f=>powerF(f)+D.S.reduce((t,s)=>t+(st.own[s.id]===f?(st.gar[s.id]||0)/100:0),0);
function effStrength(t){/* what an attacker would really face: the target, its bloc, and some of its allies */
 let v=strength(t);const b=BLOC(t);if(b)for(const m of members(b))if(m!==t)v+=strength(m)*.7;
 for(const p of st.ally){const[x,y]=p.split('|');const o=x===t?y:y===t?x:null;if(o&&alive(o)&&BLOC(o)!==b)v+=strength(o)*.3}return v}
function border(f,t){let n=0;for(const r of D.R){if(r.k==='lake')continue;const a=st.own[r.a],b=st.own[r.b];if(a===f&&b===t||a===t&&b===f)n++}return n}
function grudge(f,t){return(st.grudge&&st.grudge[f]&&st.grudge[f][t])||0}
function addGrudge(f,t,n){if(!f||!t||f===t)return;st.grudge=st.grudge||{};st.grudge[f]=st.grudge[f]||{};st.grudge[f][t]=Math.min(5,(st.grudge[f][t]||0)+n)}
const WHY={land:'They want your land.',grudge:'They mean to take back what was taken from them.',chance:'They think you are weak.',bloc:'Old rivals see their chance.',balance:'No one power may be allowed to rule the lakes.',weak:'They strike while your strength is spent elsewhere.'};
const leaderF=()=>{if(!st._ldT||st._ldT!==st.turn){const r=Object.keys(F).filter(f=>alive(f)&&f!=='free').map(f=>[f,score(f)]).sort((a,b)=>b[1]-a[1]);st._ld=r.length>1&&r[0][1]>r[1][1]*1.4?r[0][0]:null;st._ldT=st.turn}return st._ld};
async function aiAmbitions(){if(st.mode!=='century')return;st.cool=st.cool||{};let declared=0;
 const fs=Object.keys(F).filter(f=>!isHuman(f)&&f!=='free'&&alive(f)&&D.S.some(s=>st.own[s.id]===f)).sort(()=>Math.random()-.5);
 for(const f of fs){if(declared||atWar(f)||(st.cool[f]||0)>st.turn)continue;const g=st.fac[f];if(g.gold<200)continue;
  const ind=F[f].troops==='ind',B=BLOC(f),lead=isLead(f);let best=null,bs=0;
  for(const t of Object.keys(F)){if(t===f||t==='free'||!alive(t)||allied(f,t)||hostile(f,t))continue;
   const tb=BLOC(t);if(B&&!lead&&tb)continue;/* only a bloc's leader can start a war with another bloc */
   const bord=border(f,t);if(!bord)continue;
   let ag=(AGGR[f]!=null?AGGR[f]:.3)*[.6,1,1.4][dif()]*tm(f,'war'),why='chance';if(tm(f,'opp',0)&&(atWar(t)||powerF(t)<strength(t)*.35)){ag*=1.7;why='weak'}if(grudge(f,t)&&!ind)ag*=1+.15*grudge(f,t)*tm(f,'grudge');
   if(BLOC(f)==='union'&&F[t].troops==='ind'){ag*=st.year>=1825&&st.year<=1865?1.5:1;why='land'}
   if(ind&&BLOC(t)==='union'){ag=grudge(f,t)?.25+.2*grudge(f,t):.05;why='grudge'}
   if(lead&&tb){ag*=.35;why='bloc'}
   if(t===st.player)ag*=1-.25*gw(f,t);/* your presents and good talk keep the peace with you */
   if(st.year>1803&&t===leaderF()&&t!==f){ag*=2.2;why='balance'}
   const ratio=(strength(f)+(B&&lead?members(B).filter(m=>m!==f).reduce((s,m)=>s+strength(m)*.7,0):0))/Math.max(1,effStrength(t));
   const need=(why==='grudge'?1.15:why==='balance'?1.05:why==='weak'?1.2:1.4)*tm(f,'odds');if(ratio<need)continue;
   const d=ag*Math.min(1.5,ratio-1)*Math.min(3,bord)/3*(g.gold>500?1:.6);if(d>bs){bs=d;best=[t,why]}}
  if(!best||Math.random()>bs*.12)continue;
  const[t,why]=best;declared++;declare(f,t,true);st.cool[f]=st.turn+12;
  for(const p of st.ally){const[x,y]=p.split('|');const o=x===t?y:y===t?x:null;if(o&&alive(o)&&o!=='free'&&!BLOC(o)&&!hostile(f,o)&&Math.random()<.5)declare(f,o,true,true)}
  const who=BLOC(t)&&members(BLOC(t)).length>1?`the ${BN[BLOC(t)]}`:F[t].name,by=lead&&BLOC(t)?`The ${BN[B]}`:F[f].name;
  say(`${by} declares war on ${who}.`,f);
  if(hostile(st.player,f))await ask('War',`<p>${esc(by)} ${lead&&BLOC(t)?'have':'has'} declared war${st.player===t?' on you':` on ${esc(who)}, and you are drawn in`}. ${WHY[why]}</p>`,[['ok','To arms','']])}
 /* buying land from the independent towns */
 for(const f of fs){const g=st.fac[f];if(g.gold<700||atWar(f)||Math.random()>.15)continue;
  const cand=D.S.filter(s=>st.own[s.id]==='free'&&ADJ[s.id].some(e=>st.own[e.to]===f));if(!cand.length)continue;const s=cand[Math.floor(Math.random()*cand.length)],price=landPrice(s,f);if(g.gold<price+300)continue;
  g.gold-=price;giveTo([s.id],f);say(F[f].troops==='ind'?`The people of ${s.n} join the ${F[f].name}.`:`${F[f].name} buys ${s.n} by treaty.`,f)}}
const landPrice=(s,f)=>{f=f||(st&&st.player);return Math.round((150+garBase(s)*.6+INC[s.k]*8)*(st?nat(f,'treaty',1)*fx(f,'treaty',1):1))};
async function aiTrade(){const wt=Object.keys(F).find(o=>o!=='free'&&alive(o)&&envoyWaiting(o,'trade'));if(Math.random()>.35&&!wt)return;const fs=Object.keys(F).filter(f=>f!=='free'&&alive(f)&&!(st.hot&&st.hot.includes(f))&&D.S.some(s=>st.own[s.id]===f));const a=wt||fs[Math.floor(Math.random()*fs.length)],b=wt?st.player:fs[Math.floor(Math.random()*fs.length)];if(wt&&(hostile(a,b)||traded(a,b))){envoyDone(wt);return}if(!a||!b||a===b||hostile(a,b)||traded(a,b)||trades(a)>=4||trades(b)>=4||grudge(a,b)>1||grudge(b,a)>1)return;
 if(b===st.player||a===st.player){const o=a===st.player?b:a;if(atWar(st.player)&&Math.random()<.5&&!envoyWaiting(o,'trade'))return;if(!envoyReady(o,'trade'))return;envoyDone(o);const k=await ask('A trade proposal',`<p>${esc(F[o].name)} propose a trade agreement: 8% more income for both of you until either goes to war with the other.</p>`,[['yes','Agree',''],['no','Decline','']]);if(k==='yes'){addTrade(a,b);say(`A trade agreement with the ${F[o].short}.`,st.player)}return}
 {const tw=tm(a,'trade')*tm(b,'trade');if(tw<1&&Math.random()>tw)return}addTrade(a,b)}
async function aiDiplomacy(){await aiTrade();await aiPacts();for(const p of st.war.slice()){if(!st.war.includes(p))continue;const[a,b]=p.split('|');const age=st.turn-(st.warSince[p]||0),pl=st.player;
  const sep=[a,b].some(f=>BLOC(f)&&!isLead(f)&&hostile(leaderOf(BLOC(f)),f===a?b:a));if(sep)continue;
  if(a===pl||b===pl){/* an AI enemy that is losing, or tired, may offer the player peace */const o=a===pl?b:a;if(age<6||(st.peaceAsk&&st.peaceAsk[o]||0)>st.turn)continue;
   const pc=peaceChance(o),waiting=envoyWaiting(o,'peace');if(!waiting&&Math.random()>pc*.5)continue;if(!envoyReady(o,'peace')){st.peaceAsk=st.peaceAsk||{};st.peaceAsk[o]=st.turn+1;continue}st.peaceAsk=st.peaceAsk||{};st.peaceAsk[o]=st.turn+6;envoyDone(o);
   const ws=warScore(o,pl),g=ws<-.25?Math.min(Math.round(st.fac[o].gold*.5/50)*50,400):ws>.3?Math.min(Math.round(st.fac[pl].gold*.4/50)*50,400):0,term=ws<-.25&&g>=100?{k:'theypay',g,txt:`They will pay you ${g} gold.`}:ws>.3&&g>=100?{k:'youpay',g,txt:`They want ${g} gold from you.`}:{k:'even',txt:'Each side keeps what it holds.'};
   const k=await ask('An offer of peace',`<p>${esc(F[o].name)} ${BLOC(o)&&isLead(o)?'and the rest of the '+BN[BLOC(o)]+' ':''}offer${BLOC(o)&&isLead(o)?'':'s'} peace. ${term.txt}</p>`,[['yes','Accept',''],['no','Fight on','']]);if(k==='yes')applyTerms(o,term);continue}
  const w=st.warStart&&st.warStart[p],now=countProv(),gainA=w?(now[a]||0)-(w[a]||0):0,gainB=w?(now[b]||0)-(w[b]||0):0,collapse=[a,b].some(f=>w&&(w[f]||0)>=3&&(now[f]||0)<=(w[f]||0)*.4);
  let ch=st.mode==='century'?.04+.03*Math.max(0,age-4):.02;if(Math.abs(gainA)+Math.abs(gainB)>0&&age>4)ch+=.1;ch+=Math.max(0,Math.max(ww(a),ww(b))-50)/100;if(collapse)ch*=.3;
  ch*=Math.sqrt(tm(a,'peace')*tm(b,'peace'));if(a==='csa'||b==='csa')ch=.01+Math.max(0,Math.max(ww(a),ww(b))-60)/120;/* the Civil War: neither side gives up lightly */
  if(age>4&&Math.random()<Math.min(.45,ch)){makePeace(a,b);for(const f of[a,b])if(st.cool)st.cool[f]=st.turn+10}}}
function peaceChance(f){/* how willing an AI faction is to make peace with the player */
 const p=pk(f,st.player),w=st.warStart&&st.warStart[p],now=countProv(),lost=w?(w[f]||0)-(now[f]||0):0,age=st.turn-(st.warSince[p]||0);
 return clamp(tm(f,'peace')*(.08+lost*.12+age*.015-(powerF(f)>powerF(st.player)*1.5?.2:0)+Math.max(0,ww(f)-50)/100+envBonus(st.player,f)-infOf(st.player)*.025),.02,.9)}
const powerF=f=>st.armies.filter(a=>a.f===f).reduce((t,a)=>t+powerA(a),0);

/* ---------------- AI ---------------- */
async function aiTurn(f){return st.aiOld&&st.aiOld[f]?aiTurnOld(f):aiTurnNew(f)}
/* ---------------- campaign AI v2: concentrate, defend, refit, then strike together ---------------- */
function aiMerge(f){for(const s of D.S){const here=st.armies.filter(a=>a.f===f&&a.at===s.id&&!Object.values(st.siege).some(sg=>sg.by===a.id));if(here.length<2)continue;
 here.sort((a,b)=>b.u.length-a.u.length);const main=here[0];for(const o of here.slice(1)){while(o.u.length&&main.u.length<12)main.u.push(o.u.shift());if(!o.u.length)st.armies=st.armies.filter(x=>x!==o)}}}
function threatTo(f,sid){/* enemy power that could reach this town next turn */let p=0;for(const b of st.armies){if(!hostile(f,b.f)||!seenA(b))continue;const s=SI[sid],o=SI[b.at];if(b.at===sid||ADJ[sid].some(e=>e.to===b.at)||Math.hypot(s.x-o.x,s.y-o.y)<120)p+=powerA(b)}return p}
const garPow=sid=>garUnits(sid).reduce((t,u)=>t+powerU(u),0)*(holdOf(sid)?1.6:1.15);
async function moveTo(a,dest,P,stage){const r=route(a,dest,P);if(!r)return false;a.path=stage&&r.steps.length>1?r.steps.slice(0,-1):r.steps;const was=a.at;await march(a);need=true;
 if(root&&!root.hidden&&a.at!==was&&hostile(a.f,st.player)&&visible(a)&&onScreen(SI[a.at]))await sleep(40);return true}
/* behaviours that can be switched per faction for testing; AIDEF is what the game plays */
const AIDEF={retreat:0,defend:0,relief:0,pin:0};
const aiOpt=(k,f)=>{const X=window.AIX;if(X&&X.grp){if(X.grp.includes(f)&&X.on&&k in X.on)return X.on[k];return AIDEF[k]}if(X&&k in X)return X[k];return AIDEF[k]};
const D2on=f=>{const X=window.AIX||{};return!(X.nodef2&&(!X.nd||X.nd.includes(f)))};
/* the computer's generals know only what their own towns, armies and ships can see (shared with allies) */
let AIV=null;const seenA=b=>!AIV||AIV.has(b.at);
function aiSight(f){const v=new Set(),R=SIGHT*(dif()===2?1.4:1),eyes=[];for(const a of st.armies)if(allied(a.f,f))eyes.push([apos(a),R]);for(const s of D.S)if(allied(st.own[s.id],f)){v.add(s.id);eyes.push([s,R*.55])}
 for(const s of D.S){if(v.has(s.id))continue;for(const[e,r]of eyes)if(Math.hypot(e.x-s.x,e.y-s.y)<r){v.add(s.id);break}}for(const l in D.L)if(Object.keys(st.fleet[l]||{}).some(g=>allied(g,f)&&st.fleet[l][g]>0))for(const p of D.L[l].ports)v.add(p);return v}
/* how far a power carries the war in the War of 1812, as it did. Britain fought a defensive war in the Canadas: it took the
   frontier posts across the border (Detroit, Michilimackinac, Fort Niagara, Ogdensburg, the Maine coast) but did not march
   into the heart of the United States. New England would not invade Canada at all: its governors kept their militia at
   home. Each still fights anyone who comes into its own country, and the limit is lifted once the war of 1812 is over. */
const POSTURE={gb:{front:1,also:['detroit','mackinac','prairie','ftniagara','buffalo','oswego','sackets','ogdensburg']},lc:{front:1,also:['plattsburgh','ogdensburg','sackets']},mar:{front:0,also:['castine','eastport']},ne:{front:0,also:[]}};
function postureOK(f,n){const P=POSTURE[f];if(st.skey!=='1812'||st.year>1815||isHuman(f)||!P)return true;if(P.also.includes(n))return true;const h=st.home||{};
 if(h[n]===f||BLOC(h[n])&&BLOC(h[n])===BLOC(f))return true;/* its own country, or a friend's, taken by the enemy */
 return !!P.front&&ADJ[n].some(e=>{const o=h[e.to];return o===f||!!BLOC(o)&&BLOC(o)===BLOC(f)})}
async function aiTurnNew(f){AIV=fogOn()?aiSight(f):null;try{return await aiTurnNew0(f)}finally{AIV=null}}
async function aiTurnNew0(f){const g=st.fac[f],atw=atWar(f);
 aiBuild(f);aiTransport(f);aiCanalShips(f);aiTrain(f,atw);aiShare(f);brigAI(f);mercAI(f);sickAI(f);
 if(income(f)<0&&g.gold<120){const own=st.armies.filter(x=>x.f===f);const all=own.flatMap(x=>x.u.map(u=>[x,u])).sort((p,q)=>powerU(p[1])-powerU(q[1]));for(let k=0;k<2&&all.length>1&&income(f)<0;k++){const[x,u]=all.shift();x.u=x.u.filter(y=>y!==u);g.mp=(g.mp||0)+MEN(u.t)*u.s*.8}st.armies=st.armies.filter(x=>x.u.length)}
 for(const[l,lk]of Object.entries(D.L)){const fl=st.fleet[l],yard=lk.ports.find(p=>canYard(p,f,l));if(!yard)continue;if(lk.river&&!atw&&Math.random()<.85)continue;const building=st.build.filter(b=>b.lake===l&&b.f===f).length;
  const foe=Object.keys(fl).filter(o=>o!==f&&(hostile(o,f)||BLOC(o)&&BLOC(o)!==BLOC(f))).reduce((t,o)=>Math.max(t,fleetPow(l,o)),0);
  if(g.gold>=shipCost(l,f)+80&&fleetPow(l,f)+building<=foe+1&&(atw||Math.random()<.25)){g.gold-=shipCost(l,f);st.build.push({lake:l,f,t:Math.max(1,2-fx(f,'ship',0)),k:nextKind(f,l)})}}
 for(const[sid,sg]of Object.entries(st.siege)){const a=st.armies.find(x=>x.id===sg.by);if(!a||a.f!==f)continue;const prog=sg.t/(holdOf(sid)||1),gp=garUnits(sid).reduce((t,u)=>t+powerU(u),0);if(prog>=.34&&powerA(a)>gp*(2.2-1.4*prog-(sg.w&&sg.w.mine?.35:0)-(sg.w&&sg.w.battery?.15:0))){stormPrep(sid);await battle(a,armyAt(sid).filter(b=>hostile(f,b.f)),sid,true)}}
 if(!(window.AIX||{}).nomerge)aiMerge(f);
 const ind=F[f].troops==='ind',mine=D.S.filter(s=>st.own[s.id]===f);
 const free=st.armies.filter(x=>x.f===f&&!Object.values(st.siege).some(sg=>sg.by===x.id));if(!free.length)return;
 const used=new Set(),PA=new Map(free.map(a=>[a,paths(a)])),reach=(a,n)=>{const d=PA.get(a).dist[n];return d==null?null:d/Math.max(1,mpOf(a))};
 const hostTowns=new Set(D.S.filter(s=>hostile(f,st.own[s.id])).map(s=>s.id));
 const nearFront=sid=>{let m=1e9;for(const h of hostTowns){const a=SI[sid],b=SI[h];m=Math.min(m,Math.hypot(a.x-b.x,a.y-b.y))}return m};
 /* 1. armies in danger fall back on a fort or a friend */
 for(const a of free){if(!aiOpt('retreat',f))break;const here=SI[a.at],mine_=st.own[a.at]===f,danger=threatTo(f,a.at)-(mine_?garPow(a.at):0);if(danger<=powerA(a)*1.4)continue;
  const opts=Object.entries(PA.get(a).dist).filter(([n,c])=>allied(st.own[n],f)&&c<=mpOf(a)&&threatTo(f,n)<powerA(a)+garPow(n)+st.armies.filter(b=>b.f===f&&b.at===n&&b!==a).reduce((t,b)=>t+powerA(b),0)).map(([n])=>n);
  if(!opts.length)continue;opts.sort((x,y)=>(holdOf(y)||0)+(armyAt(y).some(b=>b.f===f)?2:0)-(holdOf(x)||0)-(armyAt(x).some(b=>b.f===f)?2:0));
  if(opts[0]!==a.at){used.add(a);(window.AISTAT||{}).retreat=((window.AISTAT||{}).retreat||0)+1;await moveTo(a,opts[0],PA.get(a))}}
 /* 2. refit: worn-out armies go home to a barracks town */
 for(const a of free){if((window.AIX||{}).norefit)break;if(used.has(a))continue;const avg=a.u.reduce((t,u)=>t+u.s,0)/a.u.length;if(avg>=.55||!atw&&avg>=.75)continue;
  if(st.own[a.at]===f&&bl(a.at,'bar')>=1){used.add(a);continue}
  if(window.AISTAT)AISTAT.refit=(AISTAT.refit||0)+1;const home=mine.filter(s=>bl(s.id,'bar')>=1&&reach(a,s.id)!=null).sort((x,y)=>reach(a,x.id)-reach(a,y.id)+(nearFront(y.id)<nearFront(x.id)?.3:0))[0];if(home){used.add(a);await moveTo(a,home.id,PA.get(a))}}
 /* winter quarters: armies cut off from supply as winter comes fall back to a friendly town */
 if(st.season===2||st.season===3)for(const a of free){if(used.has(a)||!st.armies.includes(a))continue;if(supplyOf(a).k!=='cut')continue;const home=Object.entries(PA.get(a).dist).filter(([n,d])=>srcOK(n,f)&&d<=mpOf(a)*1.5).sort((x,y)=>x[1]-y[1])[0];if(home){used.add(a);if(window.AISTAT)AISTAT.winter=(AISTAT.winter||0)+1;await moveTo(a,home[0],PA.get(a))}}
 if(!atw){/* peace: keep the armies on the frontier with the likeliest enemy */
  for(const a of free){if(used.has(a)||Math.random()<.6)continue;const rivals=D.S.filter(s=>{const o=st.own[s.id];return o&&o!=='free'&&o!==f&&!allied(o,f)});if(!rivals.length)continue;
   const border=mine.filter(s=>ADJ[s.id].some(e=>rivals.some(r=>r.id===e.to))&&reach(a,s.id)!=null&&reach(a,s.id)<=2);if(!border.length)continue;
   const b=border.sort((x,y)=>(bl(y.id,'bar')+SI[y.id].t)-(bl(x.id,'bar')+SI[x.id].t))[0];if(b.id!==a.at)await moveTo(a,b.id,PA.get(a))}return}
 /* 3. defend: a threatened town gets the nearest army that can stop the threat */
 for(const s of mine){if(!aiOpt('defend',f))break;const th=threatTo(f,s.id);if(!th)continue;const have=garPow(s.id)+st.armies.filter(b=>b.f===f&&b.at===s.id).reduce((t,b)=>t+powerA(b),0);if(have>=th*1.1)continue;
  const val=[1,2,4,7][s.t]+(D.P[PROV_OF[s.id]].cap===s.id?3:0)+(holdOf(s.id)?2:0);if(val<3&&th>have*2.5)continue;
  const c=free.filter(a=>!used.has(a)&&reach(a,s.id)!=null&&reach(a,s.id)<=1.05&&powerA(a)+have>=th*.9).sort((x,y)=>reach(x,s.id)-reach(y,s.id))[0];
  if(c){used.add(c);if(window.AISTAT)AISTAT.defend=(AISTAT.defend||0)+1;if(c.at!==s.id)await moveTo(c,s.id,PA.get(c))}}
 if(ind&&Math.random()<.15&&!st.scn)return;/* the nations rest some seasons */
 /* armies holding a threatened town stay unless the town can hold without them */
 if(aiOpt('pin',f))for(const a of free){if(used.has(a)||st.own[a.at]!==f)continue;const th=threatTo(f,a.at);if(!th)continue;const rest=garPow(a.at)+st.armies.filter(b=>b!==a&&b.f===f&&b.at===a.at&&!used.has(b)).reduce((t,b)=>t+powerA(b),0);if(rest<th*1.1)used.add(a)}
 /* 4. strike: choose objectives and send enough strength to take them, together */
 const objs=[];
 for(const n of new Set([...hostTowns,...st.armies.filter(b=>hostile(f,b.f)&&seenA(b)).map(b=>b.at)])){const s=SI[n],foe=armyAt(n).filter(b=>hostile(f,b.f)&&seenA(b)),ht=hostile(f,st.own[n]);
  if(ht&&!ADJ[n].some(e=>allied(st.own[e.to],f))&&!(LAKE_OF[n]||[]).some(l=>allied(lakeCtl(l)||'',f)))continue;
  const def=foe.reduce((t,b)=>t+powerA(b),0)+(ht?garPow(n):0),sup=threatTo(st.own[n]||'free',n)*0;/* nearby relief is judged by the defence of the town itself */
  const val=(ht?[0,3,6,10][s.t]+(D.P[PROV_OF[n]].cap===n?3:0)+(holdOf(s.id)&&s.k!=='city'?1:0):2)+(foe.length?3+foe.reduce((t,b)=>t+b.u.length,0)*.3:0)+(scnGoal(f,n)&&ht?9:0);objs.push({n,def,val,fort:!!holdOf(s.id)&&ht&&!foe.length})}
 for(const a of free){if(used.has(a)||!st.armies.includes(a))continue;if(Object.values(st.siege).some(sg=>sg.by===a.id))continue;
  const P=paths(a),pw=powerA(a);let best=null,bs=0;
  for(const[n,cst]of Object.entries(P.dist)){if(n===a.at)continue;const s=SI[n],foe=armyAt(n).filter(b=>hostile(f,b.f)&&seenA(b)),ht=hostile(f,st.own[n]);if(!foe.length&&!ht)continue;
   const reachT=cst/Math.max(1,mpOf(a));if(reachT>(ind?1.4:2))continue;if(ht&&!postureOK(f,n))continue;if(ht&&!ADJ[n].some(e=>allied(st.own[e.to],f))&&!(LAKE_OF[n]||[]).some(l=>allied(lakeCtl(l)||'',f)))continue;
   const fort=ht&&holdOf(s.id)&&s.k!=='city',dmul=1.15*(fort?[1,1.35,1.6,1.9][holdOf(s.id)]:ht?1.15:1)*(st.season===3?1.05:1),gr=ht?garUnits(n).reduce((t,u)=>t+powerU(u),0):0;
   const exact=!(window.AIX||{}).oldodds,siege=exact&&fort&&!foe.length,def=exact?(siege?gr*.5:(foe.reduce((t,b)=>t+powerA(b),0)+gr)*dmul/1.25*1.15):foe.reduce((t,b)=>t+powerA(b),0)+(ht?garPow(n):0);
   /* friends already heading there, or close enough to join in */
   const help=st.armies.filter(b=>b!==a&&b.f===f&&b.path&&b.path.length&&b.path[b.path.length-1].to===n).reduce((t,b)=>t+powerA(b),0);
   if(pw+help*.8<def*[1.4,1.25,1.12][dif()])continue;
   const D2=D2on(f),relief=D2&&aiOpt('relief',f)&&!ht&&foe.length&&allied(st.own[n],f)?(st.siege[n]?6:3)+[0,1,2,4][s.t]:0,lost=D2&&aiOpt('relief',f)&&ht&&(st.skey==='1800'?s.o1800:s.o)===f?2:0;const val=(ht?[0,3,6,10][s.t]+(D.P[PROV_OF[n]].cap===n?3:0):2)+(foe.length?3:0)+relief+lost;/* the nations make war as they did: they fight for their own country, and strike settlers' towns to burn and plunder rather than to hold them */
   const o0=st.skey==='1800'?s.o1800:s.o,settler=ind&&ht&&st.home&&st.home[n]&&F[st.home[n]]&&F[st.home[n]].troops!=='ind'&&o0!==f&&(F[o0]||{}).troops!=='ind';
   if(settler&&!scnGoal(f,n)&&!ADJ[n].some(e=>st.own[e.to]===f&&(st.skey==='1800'?SI[e.to].o1800:SI[e.to].o)===f)){if(Math.random()<.85)continue}
   const sc=val/(1+reachT)*Math.min(2,(pw+help*.8)/(def+1))*(settler?.35:1);if(sc>bs){bs=sc;best=n}}
  if(!best&&ind&&Math.random()<.5){const tgt=ADJ[a.at].map(e=>e.to).filter(n=>hostile(f,st.own[n])&&!armyAt(n).some(b=>hostile(f,b.f))&&st.fac[st.own[n]]);if(tgt.length){used.add(a);a.from=a.at;const n=tgt[Math.floor(Math.random()*tgt.length)],was=a.at;a.at=n;raid(a,n);if(a.at===n)a.at=was;continue}}
  if(!best&&!D2on(f)){const threat=D.S.filter(s=>st.own[s.id]===f&&st.armies.some(b=>hostile(f,b.f)&&ADJ[s.id].some(e=>e.to===b.at)));if(threat.length&&P.dist[threat[0].id]!=null&&threat[0].id!==a.at)best=threat[0].id}
  if(!best)continue;used.add(a);if(window.AISTAT)AISTAT.strike=(AISTAT.strike||0)+1;const r=route(a,best,P);if(!r)continue;a.path=r.steps;const was=a.at;await march(a);need=true;if(root&&!root.hidden&&a.at!==was&&hostile(f,st.player)&&visible(a)&&onScreen(SI[a.at]))await sleep(40)}
 /* 4b. hold the line: armies that are not striking guard the threatened towns most worth saving */
 if(D2on(f)&&!(window.AIX||{}).no4b){const hv=sid=>garPow(sid)+st.armies.filter(b=>b.f===f&&b.at===sid&&(used.has(b)||!free.includes(b))).reduce((t,b)=>t+powerA(b),0);
  for(const a of free){if(used.has(a)||!st.armies.includes(a)||st.own[a.at]!==f||unr(a.at)<60||a.u.length>5)continue;if(st.armies.some(b=>b!==a&&b.f===f&&b.at===a.at&&used.has(b)))continue;used.add(a);if(window.AISTAT)AISTAT.police=(AISTAT.police||0)+1}
  /* an army already standing in a threatened town stays if the town falls without it */
  for(const a of free){if(used.has(a)||!st.armies.includes(a)||!allied(st.own[a.at],f))continue;const th=threatTo(f,a.at);if(!th)continue;const rest=hv(a.at);if(rest<th*1.05&&powerA(a)+rest>=th*.7){used.add(a);if(window.AISTAT)AISTAT.hold=(AISTAT.hold||0)+1}}
  const thr=mine.map(s=>({s,th:threatTo(f,s.id)})).filter(o=>o.th>0).map(o=>({...o,have:hv(o.s.id),val:[1,2,4,7][o.s.t]+(D.P[PROV_OF[o.s.id]].cap===o.s.id?4:0)+(holdOf(o.s.id)?2:0)+(bl(o.s.id,'bar')+bl(o.s.id,'mkt'))})).filter(o=>o.have<o.th*1.05).sort((x,y)=>y.val-x.val);
  for(const o of thr){const c=free.filter(a=>!used.has(a)&&st.armies.includes(a)&&reach(a,o.s.id)!=null&&reach(a,o.s.id)<=1&&powerA(a)+o.have>=o.th*.85).sort((x,y)=>powerA(x)-powerA(y))[0];
   if(c){used.add(c);if(window.AISTAT)AISTAT.defend=(AISTAT.defend||0)+1;if(c.at!==o.s.id)await moveTo(c,o.s.id,PA.get(c))}}}
 /* weak armies with nothing to do join the strongest army nearby */
 for(const a of free){if(used.has(a)||!st.armies.includes(a)||(window.AIX||{}).nojoin)continue;const pal=st.armies.filter(b=>b!==a&&b.f===f&&powerA(b)>powerA(a)&&reach(a,b.at)!=null&&reach(a,b.at)<=1.2&&b.u.length+a.u.length<=12).sort((x,y)=>powerA(y)-powerA(x))[0];if(pal){used.add(a);await moveTo(a,pal.at,PA.get(a))}}
 /* 5. the rest move up to the front town nearest the enemy */
 for(const a of free){if((window.AIX||{}).nofront)break;if(used.has(a)||!st.armies.includes(a))continue;const fr=mine.filter(s=>reach(a,s.id)!=null&&reach(a,s.id)<=2).sort((x,y)=>nearFront(x.id)-nearFront(y.id))[0];if(fr&&fr.id!==a.at&&nearFront(fr.id)<nearFront(a.at)-20)await moveTo(a,fr.id,PA.get(a))}}

async function aiTurnOld(f){const g=st.fac[f],atw=atWar(f);
 aiBuild(f);aiTransport(f);aiCanalShips(f);aiTrain(f,atw);
 if(income(f)<0&&g.gold<120){/* cannot pay its troops: send the weakest home */const own=st.armies.filter(x=>x.f===f);const all=own.flatMap(x=>x.u.map(u=>[x,u])).sort((p,q)=>powerU(p[1])-powerU(q[1]));for(let k=0;k<2&&all.length>1&&income(f)<0;k++){const[x,u]=all.shift();x.u=x.u.filter(y=>y!==u);g.mp=(g.mp||0)+MEN(u.t)*u.s*.8}st.armies=st.armies.filter(x=>x.u.length)}
 for(const[l,lk]of Object.entries(D.L)){const fl=st.fleet[l],yard=lk.ports.find(p=>st.own[p]===f&&SI[p].k==='naval'&&!st.siege[p]);if(!yard)continue;const building=st.build.filter(b=>b.lake===l&&b.f===f).length;
  const foe=Object.keys(fl).filter(o=>o!==f&&(hostile(o,f)||BLOC(o)&&BLOC(o)!==BLOC(f))).reduce((t,o)=>Math.max(t,fleetPow(l,o)),0);
  if(g.gold>=330&&fleetPow(l,f)+building<=foe+1&&(atw||Math.random()<.25)){g.gold-=250;st.build.push({lake:l,f,t:Math.max(1,2-fx(f,'ship',0))})}}
 if(!atw)return;
 if(F[f].troops==='ind'&&Math.random()<.3)return;/* the nations act more cautiously */
 for(const a of st.armies.filter(x=>x.f===f)){if(!st.armies.includes(a))continue;if(Object.values(st.siege).some(sg=>sg.by===a.id))continue;
  const P=paths(a),pw=powerA(a);let best=null,bs=0;
  for(const[n,c]of Object.entries(P.dist)){if(n===a.at)continue;const s=SI[n],foe=armyAt(n).filter(b=>hostile(f,b.f)),ht=hostile(f,st.own[n]);if(!foe.length&&!ht)continue;
   const reachT=c/Math.max(1,mpOf(a));if(reachT>(F[f].troops==='ind'?1.4:2))continue;if(ht&&!ADJ[n].some(e=>allied(st.own[e.to],f))&&!(LAKE_OF[n]||[]).some(l=>allied(lakeCtl(l)||'',f)))continue;
   const def=foe.reduce((t,b)=>t+powerA(b),0)+(ht?garUnits(n).reduce((t,u)=>t+powerU(u),0)*(holdOf(s.id)?1.6:1.15):0);if(pw<def*1.25)continue;
   const val=(ht?[0,3,6,10][s.t]+(D.P[PROV_OF[n]].cap===n?3:0):2)+(foe.length?3:0);const sc=val/(1+reachT)*Math.min(2,pw/(def+1));if(sc>bs){bs=sc;best=n}}
  if(!best){const threat=D.S.filter(s=>st.own[s.id]===f&&st.armies.some(b=>hostile(f,b.f)&&ADJ[s.id].some(e=>e.to===b.at)));if(threat.length&&P.dist[threat[0].id]!=null&&threat[0].id!==a.at)best=threat[0].id}
  if(!best)continue;const r=route(a,best,P);if(!r)continue;a.path=r.steps;const was=a.at;await march(a);need=true;if(root&&!root.hidden&&a.at!==was&&hostile(f,st.player)&&visible(a)&&onScreen(SI[a.at]))await sleep(40)}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function costOf(f,t){return Math.round(U[t].c*fx(f,'cost',1)*((t==='can'||t==='mil')?fx(f,'milcost',1):1)*nat(f,'trainC',1)*(KHORSE[t]?nat(f,'cavC',1):1))}
function recruitable(f,s){if(!s||st.own[s.id]!==f)return[];const tr=F[f].troops;const indK=()=>['war'].concat(has(f,'horse')?['cav']:[],Object.keys(U).filter(k=>k!=='war'&&k!=='cav'&&unitOK(f,k)&&(!U[k].tech||has(f,U[k].tech))&&(s.t||1)>=U[k].need));if(s.k==='native')return tr==='ind'?indK():[];
 if(tr==='ind')return indK();
 return Object.entries(U).filter(([k,u])=>unitOK(f,k)&&s.t>=u.need&&k!=='war'&&!(k==='drg'&&s.k!=='city'&&s.t<3)&&!(u.tech&&!has(f,u.tech))).map(([k])=>k)}
function recruit(f,sid,t,quiet){const g=st.fac[f],c=costOf(f,t);if(g.gold<c)return false;g.gold-=c;
 let a=armyAt(sid).find(x=>x.f===f&&x.u.length<12);
 if(!a){const names=GENS[f]||['Officer'],used=new Set(st.armies.map(x=>x.n));let nm0=names.find(x=>!used.has(x));if(!nm0)nm0=names[st.nid%names.length]+' '+['II','III','IV','V'][st.nid%4];a={id:st.nid++,f,n:nm0,title:'New command',at:sid,from:sid,u:[],mp:0,path:[]};st.armies.push(a)}
 const tr=F[f].troops,nm={line:'Regiment of Foot',reg:'Infantry regiment',lt:'Light company',rif:'Rifle company',can:'Militia',mil:'Volunteers',war:'Warriors',cav:tr==='ind'?'Mounted warriors':'Mounted riflemen',drg:'Dragoons',art:'Battery'}[t];
 a.u.push({t,n:`${SI[sid].n} ${nm}`,s:.7,v:0});a.mp=0;if(!quiet)say(`${U[t].n} raised at ${SI[sid].n}.`,f);return a}

/* a nation with far more gold than it can spend sends half the surplus to the ally that needs it most, rather than sitting on it */
function aiShare(f){const g=st.fac[f];if(!g||st.scn||isHuman(f))return;const towns=D.S.filter(s=>st.own[s.id]===f).length,cap=2500+400*towns;if(g.gold<=cap)return;
 const pals=Object.keys(st.fac).filter(o=>o!==f&&o!=='free'&&alive(o)&&allied(o,f));if(!pals.length)return;
 const to=pals.sort((a,b)=>((atWar(b)?1:0)-(atWar(a)?1:0))||(st.fac[a].gold-st.fac[b].gold))[0],amt=Math.round((g.gold-cap)*.5/50)*50;if(amt<100)return;
 g.gold-=amt;st.fac[to].gold+=amt;if(isHuman(to))msgAdd({k:'dip',t:`${F[f].name} sends you ${amt} gold`,html:`<p>Your allies in ${esc(F[f].name)} have more in their treasury than they can use, and send ${amt} gold for the common cause.</p>`})}
