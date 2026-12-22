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
const AGTR={/* agents' traits, earned in play as in Medieval II */
 silver:{n:'Silver-tongued',d:'Talks, presents and bribes go better (+10%).',k:'env',x:'pompous'},pompous:{n:'Pompous',d:'Gives offence: talks and bribes go worse (−10%).',k:'env',x:'silver'},
 nerve:{n:'Nerves of steel',d:'Hard to catch: less than half as likely to be found out.',k:'spy',x:'clumsy'},clumsy:{n:'Clumsy',d:'Missions go worse (−10%), and more likely to be caught.',k:'spy',x:'nerve'},
 connected:{n:'Well connected',d:'Brings home a quarter more gold.',k:'trd'},sharp:{n:'Sharp dealer',d:'Wins out against rival traders in the same town.',k:'trd'},
 veteran:{n:'Old hand',d:'Years of experience: +5% to everything.'},drink:{n:'Drinks',d:'Talks too much in taverns: −5% to everything, and more likely to be caught.'}};
const AGLORE={env:'Commissioners, emissaries and officers of the Indian Departments carried the talk between governments and councils. On the frontier, presents of cloth, kettles, guns and powder were the currency of goodwill, and a trusted agent could keep a nation at peace or bring its warriors into a war.',
 spy:'Both sides ran informers along the border: merchants, smugglers, deserters and settlers with family on the other side. Laura Secord\'s walk through the woods in June 1813 to warn FitzGibbon before Beaver Dams is the best remembered.',
 trd:'The fur trade tied the lakes together long before the armies came: the North West Company out of Montreal, the Hudson\'s Bay Company, and John Jacob Astor\'s American Fur Company. A trader welcome in a town brought home furs and gold, and news.'};
const agHasT=(g,t)=>!!(g.tr&&g.tr.includes(t));
const TSAY={silver:'is now known for a silver tongue',pompous:'has given offence once too often, and is thought pompous',nerve:'has shown nerves of steel',clumsy:'is thought clumsy after that last mission',connected:'is now well connected',sharp:'has a name as a sharp dealer',veteran:'is an old hand now',drink:'has taken to drink'};
function giveT(g,t,p){if(agHasT(g,t)||Math.random()>=p)return;const T=AGTR[t];if(T.x&&agHasT(g,T.x))return;g.tr=g.tr||[];g.tr.push(t);if(g.f===st.player)say(`${agTitle(g)} ${TSAY[t]}.`,g.f)}
function tMod(g){return(agHasT(g,'silver')?.1:0)-(agHasT(g,'pompous')?.1:0)-(agHasT(g,'clumsy')?.1:0)+(agHasT(g,'veteran')?.05:0)-(agHasT(g,'drink')?.05:0)}
function tCatch(g){return(agHasT(g,'nerve')?.4:1)*(agHasT(g,'clumsy')?1.5:1)*(agHasT(g,'drink')?1.4:1)}
function agWin(g){/* experience and traits after a success */g.ok=(g.ok||0)+1;if(g.t==='env')giveT(g,'silver',g.ok>=3?.35:0);if(g.t==='spy')giveT(g,'nerve',g.ok>=2?.35:0);giveT(g,'veteran',g.ok>=5?.3:0)}
function agFail(g){if(g.t==='env')giveT(g,'pompous',.15);if(g.t==='spy')giveT(g,'clumsy',.2)}
const AGI={env:'M3 6h18v13H3zM3 7l9 7 9-7',spy:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6',trd:'M4 9h16v10H4zM4 9l3-4h10l3 4M9 13h6'};
const SURN=['Hale','Dupuis','Ellicott','McKee','Girard','Askin','Elliott','Ward','Hunter','Lefebvre','Morris','Clark','Bouchette','Graves','Vrooman','Pike','Kerr','Leroux','Talbot','Brant','Wells','Ogden','Mercer','Hamel','Prescott','Duff','Ainslie','Cass','Fraser'];
let selG=null,agPaint=null,agPrev=null,agPrevK='';const anA=w=>/^[AEIOU]/i.test(w)?'An':'A';
const skind=id=>(st.sk&&st.sk[id])||SI[id].k,SZ={city:5,fort_stone:4,naval:3,town:3,fort_earth:2,fort_wood:2,native:2,village:1};
function chiefTown(f){let b=null,bs=-1;for(const s of D.S){if(st.own[s.id]!==f)continue;const z=(SZ[skind(s.id)]||1)*10+(st.gar[s.id]||0)/100;if(z>bs){bs=z;b=s.id}}return b}
const agOf=f=>(st.ag||[]).filter(g=>g.f===f),agHere=sid=>(st.ag||[]).filter(g=>g.at===sid&&!g.fld);/* in the town, not out in its country */
const agXY=g=>g.fld&&g.x!=null?{x:g.x,y:g.y}:SI[g.at];
function agCap(f){const n=D.S.filter(s=>st.own[s.id]===f).length;return Math.min(3,1+Math.floor(n/12))}
function agName(f,t){if(F[f].troops==='ind')return`${F[f].short} ${t==='env'?'speaker':t==='spy'?'scout':'trader'}`;const used=new Set(agOf(f).map(g=>g.n));const c=SURN.filter(n=>!used.has(n));return c.length?c[Math.floor(Math.random()*c.length)]:SURN[Math.floor(Math.random()*SURN.length)]}
const agTitle=g=>F[g.f].troops==='ind'?g.n.charAt(0).toUpperCase()+g.n.slice(1):`${AGT[g.t].n} ${g.n}`;
function agNew(f,t,sid){const g={id:st.agid=(st.agid||0)+1,f,t,at:sid,path:[],mp:AGT[t].mp,xp:0,n:agName(f,t),act:0,since:st.turn};st.ag.push(g);return g}
function agEnsure(){/* every nation starts with one of each, as in Medieval II (older saves get theirs now) */if(st&&!FTP&&!window.FTERR&&root)ftLoad();/* and the geography for battles in the open loads in the background */if(!st||st.ag)return;st.ag=[];
 for(const f of Object.keys(F)){if(f==='free'||!alive(f))continue;const sid=chiefTown(f);if(!sid)continue;for(const t of['env','spy','trd'])agNew(f,t,sid)}}
function agRecruit(f,sid,t){const g=st.fac[f],c=AGT[t].c;if(st.own[sid]!==f||g.gold<c||agOf(f).filter(x=>x.t===t).length>=agCap(f)||st.siege[sid])return null;g.gold-=c;const a=agNew(f,t,sid);a.act=st.turn;a.mp=0;return a}
/* travel: agents go anywhere on land, like armies (02b_field.js), but pass freely through foreign country and enemy lines,
   and travel light: off the roads they go faster than an army */
function agProxy(g){const p=agXY(g);return{f:g.f,u:[],x:p.x,y:p.y,at:g.at,_at:g.at,fld:!!g.fld,id:'g'+g.id,mp:g.mp}}
function agFieldRoute(g,goal){const G=gridInit(),P=agProxy(g);let gx,gy,town=null;if(goal.k==='t'){town=goal.id;gx=SI[town].x;gy=SI[town].y}else{gx=goal.x;gy=goal.y}
 const gc=town?G.CT[town]:G.cellOf(gx,gy);if(!town&&G.P[gc]===255&&!G.RD[gc])return null;const S=fieldSearch(P,gc,{free:true,mob:F[g.f].troops==='ind'?.45:.6});if(!isFinite(S.dist[gc]))return null;
 const cells=[];for(let c=gc;c!==-1;c=S.prev[c]){cells.unshift(c);if(c===S.start)break}const steps=[];let pc=S.start;
 for(let k=1;k<cells.length;k++){const c=cells[k],last=k===cells.length-1;steps.push({x:last?gx:G.cx(c),y:last?gy:G.cy(c),c:S.dist[c]-S.dist[pc]});pc=c}if(town&&steps.length)steps[steps.length-1].to=town;return{steps,cost:S.dist[gc]}}
function agRoute(g,to){/* to a town: {steps,cost} or null */return to===g.at&&!g.fld?{steps:[],cost:0}:agFieldRoute(g,{k:'t',id:to})}
function agGo(g,to){/* set out for a town or a point; travel happens now if there is time left, else next season */const goal=typeof to==='string'?{k:'t',id:to}:to,r=agFieldRoute(g,goal);if(!r){g.path=[];g.goal=null;return false}g.goal=goal;g.path=r.steps;return true}
function agMove(g){/* travel on as far as this season allows */if(!g.goal&&g.path&&g.path.length&&g.path[0].x==null&&g.path[g.path.length-1].to)g.goal={k:'t',id:g.path[g.path.length-1].to};/* older saves */if(!g.goal||!g.path||!g.path.length){g.path=[];g.goal=null;return}const r=agFieldRoute(g,g.goal);if(!r){g.path=[];g.goal=null;return}let k=0;
 for(;k<r.steps.length;k++){const s=r.steps[k];if(g.mp<s.c-.5)break;g.mp-=s.c;g.x=s.x;g.y=s.y;if(s.to){g.at=s.to;g.fld=false}else{g.fld=true;g.at=anchorAt(s.x,s.y)}}
 g.path=r.steps.slice(k);if(!g.path.length)g.goal=null;if(g.f===st.player){fogKey='';fogUpdate(true)}dirtyOver=true;need=true}
function agOrder(g,to){const goal=typeof to==='string'?{k:'t',id:to}:to;if(!agGo(g,goal)){say(`${agTitle(g)} can find no way ${goal.k==='t'?'to '+SI[goal.id].n:'there'}.`,g.f);return}agMove(g);panel();save()}
function agEyes(pl){return(st.ag||[]).filter(g=>g.f===pl).map(g=>{const s=agXY(g);return{x:s.x,y:s.y,r:SIGHT*AGT[g.t].sight}})}
/* what an agent can do where it stands */
const gw=(f,t)=>(st.gw&&st.gw[f]&&st.gw[f][t])||0;
function addGw(f,t,n){st.gw=st.gw||{};st.gw[f]=st.gw[f]||{};st.gw[f][t]=clamp((st.gw[f][t]||0)+n,0,3)}
function envoyNear(pl,f){/* an envoy of pl in, or next to, a town of f */return agOf(pl).some(g=>g.t==='env'&&!g.fld&&(st.own[g.at]===f||ADJ[g.at].some(e=>st.own[e.to]===f)))}
const envBonus=(pl,f)=>(envoyNear(pl,f)?.15:0)+gw(f,pl)*.05;
function bribePrice(sid){return Math.round(150+(st.gar[sid]||0)*1.1+(holdOf(sid)||0)*120+(SZ[skind(sid)]||1)*30)}
function agActs(g){const sid=g.at,o=st.own[sid],out=[];if(g.fld||!o||o===g.f||g.act===st.turn)return out;const guard=agHere(sid).some(x=>x.t==='spy'&&x.f===o),xp=g.xp*.05+tMod(g)-(guard?.15:0),gd=guard?` A ${F[o].short} spy is watching here (−15%).`:'';
 if(g.t==='env'){out.push({k:'talk',n:'Improve relations',c:40,p:clamp(.7+xp-(hostile(o,g.f)?.25:0),.1,.95),d:`The ${F[o].short} think better of you: old grievances fade, and treaties come easier.${gd}`});
  if(F[o].troops==='ind'&&o!=='free')out.push({k:'gifts',n:'Give presents at the council',c:120,p:1,d:`Cloth, kettles, guns and powder. Goodwill is certain; with enough of it the ${F[o].short} may stand with you in war.`});
  if((hostile(o,g.f)||o==='free')&&!st.siege[sid]&&chiefTown(o)!==sid)out.push({k:'bribe',n:'Buy over the garrison',c:bribePrice(sid),p:clamp(.45+xp-(unr(sid)<20?.1:0)+(unr(sid)>=50?.15:0),.1,.85),d:`${SI[sid].n} changes hands without a shot. If it fails, your envoy may be taken.${gd}`})}
 if(g.t==='spy')for(const[k,M]of Object.entries(SPY))out.push({k,n:M.n,c:M.c,p:clamp(spyChance(g.f,sid,k)+xp,.1,.92),d:M.d+gd});
 if(g.t==='spy'&&hostile(o,g.f)&&unr(sid)>=50&&chiefTown(o)!==sid&&!st.armies.some(a=>a.at===sid&&allied(a.f,o)))out.push({k:'revolt',n:'Incite a revolt',c:200,p:clamp(.3+(unr(sid)-50)/100+xp,.1,.85),d:`Unrest here is ${unr(sid)}. The town rises against the ${F[o].short} and goes back to its old masters, or declares itself free.${gd}`});
 if(g.t==='spy'){const foes=agHere(sid).filter(x=>x.f!==g.f&&!allied(x.f,g.f));if(foes.length)out.push({k:'unmask',n:'Unmask an enemy agent',c:30,p:clamp(.5+xp,.1,.9),d:`${foes.length} foreign agent${foes.length>1?'s':''} here. Unmasked agents are sent packing, spies hanged.`})}
 return out}
function agHome(g){/* sent back to the nearest town of its own */const s=agXY(g);g.fld=false;g.goal=null;let b=null,bd=1e9;for(const t of D.S)if(st.own[t.id]===g.f){const d=Math.hypot(t.x-s.x,t.y-s.y);if(d<bd){bd=d;b=t.id}}if(!b){st.ag=st.ag.filter(x=>x!==g);return}g.at=b;g.path=[]}
function agLose(g,why){st.ag=st.ag.filter(x=>x!==g);if(selG===g)selG=null;if(g.f===st.player)say(why,g.f)}
function agDo(g,k){/* returns a line for the report */const sid=g.at,o=st.own[sid],s=SI[sid],A=agActs(g).find(a=>a.k===k),fac=st.fac[g.f];if(!A||fac.gold<A.c)return null;fac.gold-=A.c;g.act=st.turn;const win=Math.random()<A.p,who=agTitle(g);st.agN=st.agN||{};st.agN[k+(win?'+':'-')]=(st.agN[k+(win?'+':'-')]||0)+1;
 if(k==='talk'){if(win){if(grudge(o,g.f))st.grudge[o][g.f]=Math.max(0,st.grudge[o][g.f]-1);else addGw(o,g.f,1);g.xp=Math.min(3,g.xp+.5);agWin(g);return`${who} is well received by the ${F[o].short} at ${s.n}.`}agFail(g);return`The ${F[o].short} at ${s.n} hear ${who} out, and promise nothing.`}
 if(k==='gifts'){/* presents buy goodwill, not forgiveness: old grievances over land are a matter for talk */addGw(o,g.f,1);g.xp=Math.min(3,g.xp+.5);agWin(g);
  if(g.f===st.player&&gw(o,g.f)>=3&&!allied(o,g.f)&&!hostile(o,g.f)&&!BLOC(o)&&Math.random()<.5+(agHasT(g,'silver')?.1:0)){ally(g.f,o);return`The ${F[o].short} council accepts the presents from ${who} and takes up the hatchet beside you: an alliance.`}
  return`The ${F[o].short} council at ${s.n} accepts the presents from ${who}${gw(o,g.f)>=3?', and speaks warmly of you':''}.`}
 if(k==='revolt'){if(win){const to=riseTown(sid);g.xp=Math.min(3,g.xp+1);agWin(g);addGrudge(o,g.f,1);return`${who} sets ${s.n} alight: it rises against the ${F[o].short}${to==='free'?' and declares itself free':` and goes back to the ${F[to].short}`}.`}
  agFail(g);if(Math.random()<.5*tCatch(g)){agLose(g,`${who} is caught stirring revolt at ${s.n}, and hanged.`);addGrudge(o,g.f,1);if(o===st.player)say(`${anA(F[g.f].short)} ${F[g.f].short} spy is caught stirring revolt at ${s.n}, and hanged.`,o);return`${who} is caught stirring revolt at ${s.n}, and hanged.`}return`${s.n} will not rise yet.`}
 if(k==='bribe'){if(win){const men=st.gar[sid]||0;giveTo([sid],g.f);st.gar[sid]=Math.round(men*.5);addGrudge(o,g.f,1);g.xp=Math.min(3,g.xp+1);agWin(g);if(o===st.player)say(`${s.n} is sold to the ${F[g.f].short} by its own garrison.`,o);return`${who} buys over the garrison of ${s.n}: it is yours.`}
  agFail(g);addGrudge(o,g.f,1);if(Math.random()<.4*tCatch(g)){agLose(g,`${who} is arrested at ${s.n}.`);if(o===st.player)say(`${anA(F[g.f].short)} ${F[g.f].short} envoy is caught offering bribes at ${s.n}.`,o);return`${who} is arrested at ${s.n}.`}return`The garrison of ${s.n} will not be bought.`}
 if(k==='unmask'){const foes=agHere(sid).filter(x=>x.f!==g.f&&!allied(x.f,g.f));const v=foes[Math.floor(Math.random()*foes.length)];if(win&&v){const vt=agTitle(v);if(v.t==='spy')agLose(v,`${vt} is unmasked and hanged at ${s.n}.`);else{agHome(v);if(v.f===st.player)say(`${vt} is unmasked and sent home from ${s.n}.`,v.f)}g.xp=Math.min(3,g.xp+1);agWin(g);addGrudge(v.f,g.f,1);return`${who} unmasks ${anA(F[v.f].short).toLowerCase()} ${F[v.f].short} ${AGT[v.t].n.toLowerCase()} at ${s.n}.`}return`${who} finds no one at ${s.n}.`}
 /* spy missions: the old missions, now carried out by a spy in the town */
 const r=spy(g.f,sid,k,win)||'';if(win){g.xp=Math.min(3,g.xp+1);agWin(g)}else{agFail(g);if(/caught/.test(r)&&Math.random()<tCatch(g))agLose(g,`${who} is caught and hanged at ${s.n}.`)}return r.replace(/^Your (agents|saboteurs) (\w+)/,(m,x,v)=>`${who} ${v.endsWith('s')?v:v+'s'}`).replace(/^Your agent( at [^,]+?)? (is|comes)/,(m,x,v)=>`${who}${x||''} ${v}`)}
function riseTown(sid){/* the same rising that unrest brings about */const s=SI[sid],o=st.own[sid],h=homeOf(sid),to=alive(h)&&h!==o&&hostile(h,o)?h:'free';st.own[sid]=to;st.ht=st.ht||{};st.ht[sid]=st.turn;st.gar[sid]=Math.round(garBase(s)*.4);st.unrest=st.unrest||{};st.unrest[sid]=15;st.hy=st.hy||{};st.hy[sid]=st.year;delete st.siege[sid];dirtyOver=true;refresh();
 const v=/s$/.test(s.n)?'rise':'rises';if(o===st.player||to===st.player)say(`${s.n} ${v} against the ${F[o].short}${to==='free'?' and declares itself free':` and goes back to the ${F[to].short}`}.`,o);addGrudge(o,to,1);return to}
function sendAway(g){/* a foreign envoy or trader in your town is turned out */const pl=st.player,at=SI[g.at].n;agHome(g);if(g.mis){st.peaceAsk=st.peaceAsk||{};st.peaceAsk[g.f]=st.turn+6;delete g.mis}addGrudge(g.f,pl,1);say(`You turn ${agTitle(g)} of the ${F[g.f].short} out of ${at}.`,pl)}
function envoyReady(o,kind){/* the computer's offers come by envoy: true once its envoy is in or next to one of your towns */const pl=st.player;if(envoyNear(o,pl))return true;
 let g=agOf(o).find(x=>x.t==='env'&&x.mis&&x.mis.k===kind)||agOf(o).find(x=>x.t==='env'&&!x.mis);if(!g){const c=chiefTown(o);g=c&&agRecruit(o,c,'env');if(!g)return true}
 if(g.mis&&g.path&&g.path.length)return false;const tg=agTarget(g,s=>st.own[s.id]===pl);if(!tg)return true;if(!agGo(g,tg))return true;
 g.mis={k:kind,to:pl,t:st.turn};say(`An envoy of the ${F[o].short} sets out for ${SI[tg].n}${kind==='peace'?', with talk of peace':kind==='trade'?', to talk of trade':kind==='ally'?', with the offer of an alliance':''}.`,pl);return false}
const envoyWaiting=(o,kind)=>agOf(o).some(g=>g.t==='env'&&g.mis&&g.mis.k===kind)&&envoyNear(o,st.player);
const envoyDone=o=>{for(const g of agOf(o))if(g.mis)delete g.mis};
/* each season: travel on, traders' gold, and the chance of being caught */
function agTurn(){if(!st.ag)return;for(const g of st.ag.slice()){if(!alive(g.f)){st.ag=st.ag.filter(x=>x!==g);continue}g.mp=AGT[g.t].mp*(st.season===3?.75:1);agMove(g)}
 for(const g of st.ag.slice()){const sid=g.at,o=st.own[sid];
  if(!g.fld&&o===g.f&&g.t==='trd'&&goodOf(sid)&&!(g.path&&g.path.length)&&!agHere(sid).some(x=>x.t==='trd'&&x.f===g.f&&x.id<g.id)){/* working a trade good in his own country */const v=Math.round(goodV(goodOf(sid))*.7*(agHasT(g,'connected')?1.25:1)*(st.season===3?.7:1));st.fac[g.f].gold+=v;finAdd(g.f,'trd',v);g.earn=(g.earn||0)+v;g.ts=(g.ts||0)+1;giveT(g,'connected',g.ts>=6?.3:0);continue}
  if(g.fld||!o||o===g.f)continue;
  if(g.t==='trd'){if(hostile(o,g.f)){agHome(g);if(g.f===st.player)say(`${agTitle(g)} is turned out of ${SI[sid].n} by the war and comes home.`,g.f);continue}
   if(agHere(sid).some(x=>x.t==='trd'&&x.f===g.f&&x.id<g.id))continue;/* one of your traders to a town */
   if(st.armies.some(a=>hostile(a.f,g.f)&&(a.at===sid||ADJ[sid].some(e=>e.to===a.at)))&&Math.random()<.15){agHome(g);if(g.f===st.player)say(`${agTitle(g)} is robbed on the frontier near ${SI[sid].n} and comes home empty-handed.`,g.f);continue}
   const gold=Math.round((12+8*bl(sid,'mkt')+(SZ[skind(sid)]||1)*3+(F[o].troops==='ind'?14:0)+(goodOf(sid)?goodV(goodOf(sid))*.8:0))*(st.season===3?.6:1)*(agHasT(g,'connected')?1.25:1));st.fac[g.f].gold+=gold;finAdd(g.f,'trd',gold);g.earn=(g.earn||0)+gold;g.ts=(g.ts||0)+1;giveT(g,'connected',g.ts>=6?.3:0);
   if((st.turn-(g.since||0))%4===3){if(grudge(o,g.f))st.grudge[o][g.f]=Math.max(0,st.grudge[o][g.f]-1);else addGw(o,g.f,1)}}
  /* caught? a garrison notices strangers now and then; a spy of the owner's waiting in the town makes it likely */
  const watch=agHere(sid).some(x=>x.t==='spy'&&x.f===o),p=((g.t==='spy'?.06:.03)+(watch?.22:0)+(hostile(o,g.f)?.04:0))*tCatch(g);giveT(g,'drink',.012);
  if(Math.random()<p){const t=agTitle(g);if(g.t==='spy'&&hostile(o,g.f)){agLose(g,`${t} is caught and hanged at ${SI[sid].n}.`);if(o===st.player)say(`${anA(F[g.f].short)} ${F[g.f].short} spy is caught and hanged at ${SI[sid].n}.`,o)}else{agHome(g);if(g.f===st.player)say(`${t} is found out at ${SI[sid].n} and sent home.`,g.f);if(o===st.player)say(`${anA(F[g.f].short)} ${F[g.f].short} ${AGT[g.t].n.toLowerCase()} is found out at ${SI[sid].n} and sent home.`,o)}}}
 /* rival traders: two nations' traders in one town, and in time one squeezes the other out */
 const byTown={};for(const g of st.ag)if(g.t==='trd'&&!g.fld&&st.own[g.at]&&st.own[g.at]!==g.f)(byTown[g.at]=byTown[g.at]||[]).push(g);
 for(const[sid,gs]of Object.entries(byTown)){const fs=[...new Set(gs.map(g=>g.f))];if(fs.length<2||Math.random()>.25)continue;
  const sc=g=>g.xp+(agHasT(g,'sharp')?2:0)+(agHasT(g,'connected')?1:0)+Math.random()*2.5;const ranked=gs.slice().sort((a,b)=>sc(b)-sc(a)),w=ranked[0],l=ranked.find(x=>x.f!==w.f);if(!l)continue;
  agHome(l);w.xp=Math.min(3,w.xp+.5);giveT(w,'sharp',.3);if(l.f===st.player)say(`${agTitle(l)} is squeezed out of ${SI[sid].n} by ${anA(F[w.f].short).toLowerCase()} ${F[w.f].short} trader and comes home.`,l.f);if(w.f===st.player)say(`${agTitle(w)} squeezes the ${F[l.f].short} trader out of ${SI[sid].n}.`,w.f)}
 /* enemy agents newly seen near your lands */
 const pl=st.player,seen=new Set(st.agSeen||[]),now=[];for(const g of st.ag){if(g.f===pl||!hostile(g.f,pl)||!agShown(g))continue;now.push(g.id);if(!seen.has(g.id)&&now.length<=3)say(`${anA(F[g.f].short)} ${F[g.f].short} ${AGT[g.t].n.toLowerCase()} is seen near ${SI[g.at].n}.`,pl)}st.agSeen=now}

/* the computer's agents */
function aiAgents(){if(!st.ag)return;for(const f of Object.keys(F)){if(f==='free'||!alive(f)||isHuman(f))continue;const fac=st.fac[f],mine=agOf(f);
  /* recruit when short and rich */for(const t of['spy','env','trd'])if(mine.filter(g=>g.t===t).length<Math.min(agCap(f),t==='spy'&&atWar(f)?2:1)&&fac.gold>500&&Math.random()<.25){const s=chiefTown(f);if(s)agRecruit(f,s,t)}
  for(const g of agOf(f)){if(g.path&&g.path.length)continue;const o=g.fld?null:st.own[g.at];
   if(g.t==='trd'){if(o&&o!==f&&!hostile(o,f))continue;if(o===f&&goodOf(g.at)&&!agHere(g.at).some(x=>x.t==='trd'&&x.f===f&&x.id<g.id))continue;const tg=agTarget(g,s=>{const ow=st.own[s.id],free=!agHere(s.id).some(x=>x.t==='trd'&&x.f===f);return free&&(ow&&ow!==f&&ow!=='free'&&!hostile(ow,f)||ow===f&&goodOf(s.id))});if(tg)agGo(g,tg)}
   else if(g.t==='spy'){if(o&&hostile(o,f)&&g.act!==st.turn){const acts=agActs(g),pick=acts.find(a=>a.k==='unmask')||acts.find(a=>a.k===(o===st.player?(Math.random()<.5?'stir':'sabotage'):'plans'));if(pick&&fac.gold>pick.c+150){const r=agDo(g,pick.k);if(r&&o===st.player&&pick.k!=='plans')say(r.replace(agTitle(g),`${anA(F[f].short)} ${F[f].short} spy`),st.player)}continue}
    const tg=agTarget(g,s=>{const ow=st.own[s.id];return ow&&hostile(ow,f)});if(tg)agGo(g,tg)}
   else if(g.t==='env'){if(g.mis&&st.turn-(g.mis.t||0)>8)delete g.mis;if(g.mis){if(!(g.path&&g.path.length)&&!envoyNear(f,g.mis.to)){const tg=agTarget(g,s=>st.own[s.id]===g.mis.to);if(tg)agGo(g,tg);else delete g.mis}continue}
    const weak=s=>{const ow=st.own[s.id];return ow&&hostile(ow,f)&&chiefTown(ow)!==s.id&&!st.siege[s.id]&&(unr(s.id)>=50||(st.gar[s.id]||0)<garBase(s)*.3)&&!st.armies.some(a=>a.at===s.id&&allied(a.f,ow))&&fac.gold>bribePrice(s.id)+300};
    const want=s=>{const ow=st.own[s.id];return ow&&ow!==f&&ow!=='free'&&(grudge(ow,f)>0||hostile(ow,f)&&peaceWish(f,ow)||F[ow].troops==='ind'&&F[f].troops!=='ind'&&!hostile(ow,f)&&gw(ow,f)<2&&fac.gold>600)};
    if(o&&g.act!==st.turn){const acts=agActs(g),hs=SI[g.at];if(weak(hs)&&acts.some(a=>a.k==='bribe')&&Math.random()<.5){agDo(g,'bribe');continue}
     if(acts.some(a=>a.k==='gifts')&&F[f].troops!=='ind'&&fac.gold>400&&gw(o,f)<3){agDo(g,'gifts');continue}if(want(hs)&&fac.gold>200){agDo(g,'talk');continue}}
    const tg=agTarget(g,s=>weak(s)&&Math.random()<.5||want(s));if(tg)agGo(g,tg)}}}}
function peaceWish(f,o){return ww(f)>40||powerF(o)>powerF(f)*1.3}
function agTarget(g,ok){/* the nearest town that suits */const s0=agXY(g);let b=null,bd=1e9;for(const s of D.S){if(!ok(s))continue;const d=Math.hypot(s.x-s0.x,s.y-s0.y);if(d<bd&&d<1400){bd=d;b=s.id}}return b}
/* on the map: a round token for each agent, to the left of the town */
/* foreign agents show only near your own towns, armies and agents: farther from a spy of yours, closer for anything else */
let agVis=null,agVisK='';
function agNearSet(){const pl=st.player,mine=agOf(pl),key=st.turn+'|'+pl+'|'+st.ag.map(g=>{const p=agXY(g);return Math.round(p.x)+','+Math.round(p.y)}).join()+'|'+st.armies.filter(a=>a.f===pl).map(a=>Math.round(apos(a).x)+','+Math.round(a.y)).join()+'|'+(st.fogOff?1:0);
 if(key===agVisK&&agVis)return agVis;agVisK=key;const eyes=[];for(const s of D.S)if(st.own[s.id]===pl)eyes.push([s.x,s.y,SIGHT*.45]);
 for(const a of st.armies)if(a.f===pl){const s=apos(a);eyes.push([s.x,s.y,SIGHT*.55])}for(const g of mine){const s=agXY(g);eyes.push([s.x,s.y,SIGHT*(g.t==='spy'?.9:.45)])}
 agVis=new Set();for(const g of st.ag){if(g.f===pl)continue;const s=agXY(g);if(eyes.some(([x,y,r])=>Math.hypot(x-s.x,y-s.y)<=r))agVis.add(g.id)}return agVis}
function agShown(g){if(g.f===st.player)return true;if(intelOn(st.player,g.f))return true;return agNearSet().has(g.id)&&(g.fld||fogSt(g.at)!=='u')}
function agPos(g){const k=ks();if(g.fld&&g.x!=null){const near=(st.ag||[]).filter(x=>x.fld&&agShown(x)&&Math.abs(x.x-g.x)<8&&Math.abs(x.y-g.y)<8),i=near.indexOf(g);return[g.x-(i*20)*k,g.y+12*k]}const here=agHere(g.at).filter(agShown),i=here.indexOf(g),p=POS[g.at];return[p[0]-(26+i*20)*k,p[1]+12*k]}
function agDraw(items){if(!st.ag)return;if(!agPaint)agPaint={env:new Path2D(AGI.env),spy:new Path2D(AGI.spy),trd:new Path2D(AGI.trd)};const k=ks();
 if(agPrev&&selG&&selG.f===st.player&&agPrev.steps.length){const g=selG,P=agPrev;items.push({y:-1e9,f:()=>{const p0=agXY(g);cx.save();cx.beginPath();cx.moveTo(p0.x,p0.y);let m=g.mp,cut=null;for(const s_ of P.steps){m-=s_.c;cx.lineTo(s_.x,s_.y);if(m<-.5&&!cut)cut=[s_.x,s_.y]}cx.lineCap='round';cx.lineJoin='round';cx.lineWidth=6*k;cx.strokeStyle='rgba(20,16,12,.4)';cx.stroke();cx.setLineDash([5*k,5*k]);cx.lineWidth=2.6*k;cx.strokeStyle='#f6f1e4';cx.stroke();cx.setLineDash([]);if(cut){cx.beginPath();cx.arc(cut[0],cut[1],4.5*k,0,7);cx.fillStyle='#24201a';cx.fill()}cx.restore()}})}
 if(selG&&selG.path&&selG.path.length&&agShown(selG)){const g=selG;items.push({y:-1e9,f:()=>{cx.save();const ln=()=>{const p0=agXY(g);cx.beginPath();cx.moveTo(p0.x,p0.y);for(const st_ of g.path)cx.lineTo(st_.x,st_.y)};cx.lineCap='round';cx.lineJoin='round';ln();cx.lineWidth=7*k;cx.strokeStyle='rgba(236,229,211,.85)';cx.stroke();ln();cx.setLineDash([9*k,7*k]);cx.lineWidth=3.2*k;cx.strokeStyle='#24201a';cx.stroke();cx.setLineDash([]);cx.lineWidth=2*k;const e0=g.path[g.path.length-1],e=[e0.x,e0.y];cx.beginPath();cx.arc(e[0],e[1],5*k,0,7);cx.fillStyle='#ece5d3';cx.fill();cx.stroke();cx.restore()}})}
 for(const g of st.ag){if(!agShown(g))continue;const[x,y]=agPos(g);items.push({y:y-1,f:()=>{const r=9*k;cx.beginPath();cx.arc(x,y,r,0,7);cx.fillStyle='#ece5d3';cx.fill();cx.lineWidth=(selG===g?3.2:2.2)*k;cx.strokeStyle=selG===g?'#fff8e6':F[g.f].col;cx.stroke();
  if(selG===g){cx.beginPath();cx.arc(x,y,r+2.6*k,0,7);cx.lineWidth=1.2*k;cx.strokeStyle='#24201a';cx.stroke()}
  cx.save();cx.translate(x-6*k,y-6*k);cx.scale(.5*k,.5*k);cx.lineWidth=2;cx.strokeStyle='#24201a';cx.lineCap='round';cx.lineJoin='round';cx.stroke(agPaint[g.t]);cx.restore();
  if(g.f===st.player&&g.act!==st.turn&&agActs(g).length){cx.beginPath();cx.arc(x+r*.75,y-r*.75,2.8*k,0,7);cx.fillStyle='#6e2a1f';cx.fill()}}})}}
function agHit(x,y){if(!st.ag)return null;const k=ks();for(const g of st.ag){if(!agShown(g))continue;const[ax,ay]=agPos(g);if(Math.hypot(x-ax,y-ay)<11*k)return g}return null}
/* the left panel for an agent */
function agPanelHTML(g){const mine=g.f===st.player,s=SI[g.at],o=g.fld?null:st.own[g.at],acts=mine?agActs(g):[],fac=st.fac[st.player];
 const where=g.fld?`in ${countryName(gridInit().cellOf(g.x,g.y))} near ${esc(s.n)}`:o===g.f?`in ${esc(s.n)}`:`in ${esc(s.n)}, ${o?'a town of the '+esc(F[o].short):'open country'}`;
 const trs=(g.tr||[]).map(t=>`<span class="agtr${t==='drink'||t==='pompous'||t==='clumsy'?' bad':''}" title="${esc(AGTR[t].d)}">${esc(AGTR[t].n)}</span>`).join('');
 return`<div class="chrh">${portrait(agTitle(g)+'|'+g.id,g.f,58,st.year)}<div><h2>${esc(agTitle(g))}</h2><div class="mut">${esc(AGT[g.t].n)} of ${esc(F[g.f].name)}, ${where}${g.xp>=1?`. ${'★'.repeat(Math.floor(g.xp))}`:''}</div></div></div>${trs?`<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">${trs}</div>`:''}
  <p style="margin-top:8px">${esc(AGT[g.t].d)}</p>${g.mis&&g.f!==st.player&&g.mis.to===st.player?`<p style="color:#e9c98a">Coming to talk${g.mis.k==='peace'?' of peace':g.mis.k==='trade'?' of trade':''}.</p>`:''}${!mine&&o===st.player&&g.t!=='spy'?`<button class="ab" data-ga="away">Turn them out of ${esc(s.n)}</button><p class="mut" style="font-size:12px">They go home, and the ${esc(F[g.f].short)} take offence.${g.mis?' Their offer goes with them.':''}</p>`:''}${!mine&&g.t==='spy'?'<p class="mut">Only a spy of yours in the same town can unmask a spy.</p>':''}${g.t==='trd'&&g.earn?`<p class="mut">Has brought home ${g.earn} gold.</p>`:''}
  ${mine?`<div class="mut" style="margin:6px 0">Travel left: ${Math.max(0,Math.round(g.mp))} of ${Math.round(AGT[g.t].mp)} miles${g.path&&g.path.length?`. On the way to ${g.goal&&g.goal.k==='t'?esc(SI[g.goal.id].n):'a spot in open country'}`:''}</div>
  ${acts.length?`<h3>Here</h3>${acts.map(a=>`<button class="ab" style="display:block;width:100%;text-align:left;margin:4px 0" data-ga="${a.k}" ${fac.gold<a.c?'disabled':''}>${esc(a.n)}<br><span class="mut">${a.c} gold, about ${Math.round(a.p*100)}% chance. ${esc(a.d)}</span></button>`).join('')}`:
   (o===g.f||g.fld)?`<p class="mut">Click a town, or anywhere on land, to send ${g.t==='trd'?'this trader':g.t==='spy'?'this spy':'this envoy'} there. ${g.t==='trd'?'A trader earns in any foreign town at peace with you, or working a trade good in one of your own towns.':'Agents act in the town where they stand.'}</p>`:g.act===st.turn?'<p class="mut">Has done what can be done this season.</p>':g.t==='trd'?(hostile(o,g.f)?'':'<p class="mut">Trading here: gold comes home each season.</p>'):''}
  <div style="margin-top:10px;display:flex;gap:6px"><button class="ab" data-ga="home">Recall home</button><button class="ab" data-ga="dismiss">Dismiss</button></div>`:''}`}
function wireAg(L,g){L.querySelectorAll('[data-ga]').forEach(b=>b.onclick=()=>{const k=b.dataset.ga;
 if(k==='away'){sendAway(g);selG=null}else if(k==='dismiss'){st.ag=st.ag.filter(x=>x!==g);selG=null}else if(k==='home'){const h=chiefTown(g.f);if(h)agOrder(g,h);return}else{const r=agDo(g,k);if(r)say(r,g.f)}fogUpdate(true);dirtyOver=true;panel();save()})}
function agTownHTML(sid,pl){/* the agents section of a town panel */const mine=st.own[sid]===pl,here=agHere(sid).filter(agShown),fac=st.fac[pl];
 const list=here.length?`<div style="display:flex;flex-wrap:wrap;gap:6px;margin:4px 0">${here.map(g=>`<button class="ab" data-gsel="${g.id}" style="border-left:4px solid ${F[g.f].col}">${esc(agTitle(g))}</button>`).join('')}</div>`:'';
 if(!mine)return here.length?`<h3>Agents here</h3>${list}`:'';
 return`<h3>Agents</h3>${list}<div style="display:flex;flex-wrap:wrap;gap:6px">${Object.entries(AGT).map(([t,A])=>{const n=agOf(pl).filter(g=>g.t===t).length,cap=agCap(pl);return`<button class="ab" data-grec="${t}" ${n>=cap||fac.gold<A.c||st.siege[sid]?'disabled':''} title="${esc(A.d)}">${F[pl].troops==='ind'?(t==='env'?'Speaker':t==='spy'?'Scout':'Trader'):A.n} <span class="mut">${A.c} gold, ${n} of ${cap}</span></button>`}).join('')}</div>`}
function wireAgTown(L,sid,pl){L.querySelectorAll('[data-grec]').forEach(b=>b.onclick=()=>{const g=agRecruit(pl,sid,b.dataset.grec);if(g){say(`${agTitle(g)} enters your service at ${SI[sid].n}.`,pl);selG=g;sel=null;selS=null;panel();save()}});
 L.querySelectorAll('[data-gsel]').forEach(b=>b.onclick=()=>{selG=st.ag.find(g=>g.id===+b.dataset.gsel)||null;if(selG){sel=null;selS=null}panel()})}

/* the agents screen: every agent you have, where it is and what it is doing */
function agStatus(g){const o=g.fld?null:st.own[g.at];if(g.path&&g.path.length)return g.goal&&g.goal.k==='t'?`On the way to ${SI[g.goal.id].n}`:'Travelling';if(g.fld)return'In open country';if(o===g.f)return g.t==='trd'?(goodOf(g.at)?`Working the ${GOODS[goodOf(g.at)].n.toLowerCase()}, ${g.earn||0} gold so far`:'Idle at home'):'At home';
 if(g.t==='trd')return hostile(o,g.f)?'Stranded':`Trading, ${g.earn||0} gold so far`;return g.act===st.turn?'Done for this season':agActs(g).length?'Ready to act':'Waiting'}
function showAgents(){const pl=st.player,mine=agOf(pl),cap=agCap(pl);ov.hidden=false;
 ov.innerHTML=`<div class="mbox" style="width:min(720px,100%)"><h2>Agents</h2><p class="mut">Up to ${cap} of each kind; more as your nation grows. Recruit them in your towns. Press G on the map to go from one agent to the next.</p>
 ${['env','spy','trd'].map(t=>{const gs=mine.filter(g=>g.t===t);return`<h3>${{env:'Envoys',spy:'Spies',trd:'Traders'}[t]} <span class="mut" style="font:13px "EB Garamond",Georgia,serif">${gs.length} of ${cap}</span></h3>${gs.length?`<table class="lst"><tbody>${gs.map(g=>`<tr><td><b>${esc(agTitle(g))}</b>${g.xp>=1?' '+'★'.repeat(Math.floor(g.xp)):''}${(g.tr||[]).length?`<br><span class="mut" style="font-size:12px">${g.tr.map(x=>esc(AGTR[x].n)).join(', ')}</span>`:''}</td><td>${esc(SI[g.at].n)}</td><td class="mut">${esc(agStatus(g))}</td><td style="text-align:right"><button class="ab" data-gs="${g.id}">Show</button></td></tr>`).join('')}</tbody></table>`:'<p class="mut">None.</p>'}`}).join('')}
 <div class="pick"><button data-k="close">Close</button></div></div>`;
 ov.querySelectorAll('[data-gs]').forEach(b=>b.onclick=()=>{const g=st.ag.find(x=>x.id===+b.dataset.gs);ov.hidden=true;ov.innerHTML='';if(g)focusAg(g)});ov.querySelector('[data-k="close"]').onclick=()=>{ov.hidden=true;ov.innerHTML='';panel()}}
function focusAg(g){selG=g;sel=null;selS=null;const p=agXY(g);cam.x=p.x;cam.y=p.y;cam.z=Math.max(cam.z,1.2);clampCam();panel()}
function nextAgent(){const mine=agOf(st.player);if(!mine.length)return;focusAg(mine[(mine.indexOf(selG)+1)%mine.length])}
function agAdvice(add){/* the advisor's word on agents */const pl=st.player;if(st.turn<2)return;
 const idle=agOf(pl).filter(g=>!g.fld&&st.own[g.at]===pl&&!(g.path&&g.path.length)&&!(g.t==='trd'&&goodOf(g.at)));const tr=idle.find(g=>g.t==='trd');if(tr)add(4,`${agTitle(tr)} is idle at home. A trader earns in any foreign town at peace with you, or on a trade good in your own country.`,()=>focusAg(tr));
 const sp=idle.find(g=>g.t==='spy');if(sp&&atWar(pl))add(3,`${agTitle(sp)} waits at home. Send a spy into an enemy town, or keep one at home to guard it.`,()=>focusAg(sp));
 const en=agOf(pl).find(g=>g.t==='env'&&g.act!==st.turn&&agActs(g).some(a=>a.k==='gifts'));if(en)add(5,`${agTitle(en)} could give presents at the ${F[st.own[en.at]].short} council.`,()=>focusAg(en));
 const foe=st.ag.find(g=>g.f!==pl&&hostile(g.f,pl)&&!g.fld&&st.own[g.at]===pl&&agShown(g));if(foe)add(7,`${anA(F[foe.f].short)} ${F[foe.f].short} ${AGT[foe.t].n.toLowerCase()} is in ${SI[foe.at].n}. A spy of yours there can unmask them.`,()=>focusAg(foe));
 const come=st.ag.find(g=>g.mis&&g.mis.to===pl);if(come)add(6,`An envoy of the ${F[come.f].short} is coming${come.mis.k==='peace'?' with talk of peace':' to talk'}.`,()=>focusAg(come))}
const agEnc=()=>({types:Object.fromEntries(Object.entries(AGT).map(([k,a])=>[k,{n:a.n,c:a.c,d:a.d,lore:AGLORE[k]}])),traits:AGTR});
