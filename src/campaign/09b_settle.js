/* ---------------- settlements, in the manner of Medieval II ----------------
Every settlement has a population that grows each season. Farms, churches, inns, roads and markets, peace, settlers arriving and
low taxes make it grow; war, unrest, high taxes and crowding slow it. When enough people live there, building the next level of the
core building (the town hall, or the council fire in an Indigenous town) raises the settlement a level: village, town, large town,
city, large city. Each level lets every other building chain rise higher. Forts rise by their defences instead: wooden, earthwork,
stone. Twelve building chains, a queue of up to four buildings in each settlement, a tax rate for each, and public order worked out
from parts the player can read. */
const STYPE=s=>s.k==='native'?'ind':s.k==='naval'?'naval':/^fort_/.test(s.k)?'fort':'civ';
const LVN={civ:['Village','Town','Large town','City','Large city'],ind:['Camp','Village','Town'],fort:['Wooden fort','Earthwork fort','Stone fort'],naval:['Naval yard']};
const POPT={civ:[0,1500,5000,15000,40000],ind:[0,600,2000]};/* people needed for each level */
const POP0={civ:[700,2600,7000,19000,46000],ind:[320,1000,2600],fort:[220,380,600],naval:[3200]};/* a typical settlement of each level */
const LVKIND=['village','town','town','city','city'],LVT=[1,1,2,2,3],FORTK=['fort_wood','fort_earth','fort_stone'];
const QMAX=4;
const BLD={
 hall:{n:'Town hall',lv:['Village green','Town hall','Courthouse','City hall','Capitol'],lvi:['Camp fire','Council fire','Great council fire'],d:'The heart of the settlement. Each level raises it to the next size once enough people live here, and lets every other building rise higher.',c:[0,150,320,620,1000],t:[0,2,2,3,3]},
 def:{n:'Defences',lv:['Stockade','Blockhouse','Earthwork fort','Masonry fort'],lvi:['Palisade','Fortified town'],lvf:['Wooden fort','Earthwork fort','Stone fort'],d:'Walls an enemy must besiege or storm. Stronger works hold out longer, add to the garrison and are harder to storm.',df:'The fort itself. Each level rebuilds it stronger: it holds out longer, keeps a bigger garrison and allows more buildings.',c:[90,220,420,700],t:[1,2,2,3]},
 farm:{n:'Farms',lv:['Clearings','Mixed farms','Improved farms','Model farms'],lvi:['Gardens','Cornfields','Fields and orchards'],d:'Each level: growth +0.12% a season, recruits +20%, income +8%.',c:[60,130,240,400]},
 road:{n:'Roads',lv:['Cart tracks','Turnpike','Plank roads','Macadam roads'],d:'Each level: armies cross this district 12% faster, income +5%, growth +0.05% a season.',c:[60,140,260,420]},
 mkt:{n:'Markets',lv:['Trading post','Market','Exchange','Bank'],lvi:['Trading post','Trade house'],d:'Each level: income +30%, growth +0.04% a season.',c:[80,170,320,500]},
 port:{n:'Docks',lv:['Landing','Wharf','Shipyard','Docks'],d:'Only beside a lake or river. Each level: income +12%, and blockades cost less. A shipyard can build warships for the lake.',c:[90,200,380,550]},
 church:{n:'Churches and schools',lv:['Meeting house','Church','Academy','College'],lvi:['Medicine lodge','Great lodge'],d:'Each level: unrest −1.2 a season (half that among a conquered people), growth +0.06% a season. An academy adds half a point of research, a college a point and a half.',c:[70,160,300,520]},
 inn:{n:'Taverns and inns',lv:['Tavern','Inn','Hotel'],d:'Each level: income +8%, growth +0.05% a season.',c:[60,150,300]},
 bar:{n:'Military',lv:['Muster ground','Depot','Barracks','Garrison'],lvi:['Council house','Horse herds','War lodge'],d:'Each level unlocks better troops, one more company in training at once and more companies ready to raise.',c:[50,140,300,480]},
 art:{n:'Artillery',lv:['Gun park','Arsenal','Foundry'],d:'Guns are raised only where there is a gun park. Horse artillery, siege trains and Gatlings need an arsenal.',c:[90,220,420]},
 stab:{n:'Stables',lv:['Horse lines','Stables','Remount depot'],d:'Horsemen are raised only where there are horse lines. Each level adds horsemen ready to raise.',c:[70,170,320]},
 wks:{n:'Mills and works',lv:['Mill','Ironworks','Factory'],lvi:['Smithy'],d:'Each level: +0.6 research, income +5%.',c:[100,230,420]}};
const CHAINS=['hall','def','farm','road','mkt','port','church','inn','bar','art','stab','wks'];
/* how high each chain may rise at each level of the settlement */
const GATE={civ:{hall:[1,2,3,4,5],def:[1,1,2,3,4],farm:[2,3,3,4,4],road:[1,2,3,3,4],mkt:[1,2,3,4,4],port:[1,2,3,4,4],church:[1,2,2,3,4],inn:[1,1,2,3,3],bar:[1,2,3,3,4],art:[0,1,2,3,3],stab:[1,1,2,3,3],wks:[1,1,2,3,3]},
 ind:{hall:[1,2,3],def:[1,1,2],farm:[2,3,3],mkt:[1,1,2],church:[1,1,2],bar:[2,3,3],wks:[0,1,1]},
 fort:{def:[2,3,3],farm:[1,1,1],road:[1,1,2],mkt:[1,1,1],port:[1,1,1],church:[1,1,1],inn:[1,1,1],bar:[2,3,4],art:[1,2,3],stab:[1,2,2],wks:[1,1,2]}};
const TAXN=['Low','Normal','High','Very high'],TAXI=[.75,1,1.25,1.5],TAXG=[.0015,0,-.0015,-.003],TAXO=[-1.5,0,2.5,5.5];
const bl=(sid,b)=>(st.bld&&st.bld[sid]&&st.bld[sid][b])||0;
const waterside=sid=>!!(LAKE_OF[sid]&&LAKE_OF[sid].length);
function lvGuess(s){const ty=STYPE(s);if(ty==='civ')return s.k==='village'?1:s.k==='town'?(s.t>=2?3:2):(s.t>=3?5:4);if(ty==='ind')return s.t>=2?3:2;if(ty==='fort')return FORTK.indexOf(s.k)+1;return 1}
const lvOf=sid=>(st.lv&&st.lv[sid])||lvGuess(SI[sid]);
const lvName=sid=>{const L=LVN[STYPE(SI[sid])];return L[Math.min(L.length,lvOf(sid))-1]};
const popRef=s=>{const P=POP0[STYPE(s)];return P[Math.min(P.length,lvOf(s.id))-1]};
const popOf=sid=>(st.pop&&st.pop[sid])||popRef(SI[sid]);
const popF=s=>clamp(Math.sqrt(popOf(s.id)/popRef(s)),.6,1.7);
const taxOf=sid=>(st.tax&&st.tax[sid]!=null)?st.tax[sid]:1;
const qOf=sid=>st.bq.filter(q=>q.sid===sid);
function qLv(sid,b){/* the level a chain will have once the queue here is done */let v=bl(sid,b);for(const q of st.bq)if(q.sid===sid&&q.b===b)v=Math.max(v,q.lv);return v}
function gateLv(sid,withQ){const ty=STYPE(SI[sid]);if(ty==='naval')return 3;return withQ?Math.max(lvOf(sid),ty==='fort'?qLv(sid,'def'):qLv(sid,'hall')):lvOf(sid)}
function bcap(sid,b,withQ){/* the highest level chain b may reach here now */const s=SI[sid],ty=STYPE(s),T=GATE[ty==='naval'?'civ':ty];if(ty==='naval'&&b==='hall')return 0;const row=T[b];if(!row)return 0;
 if(b==='port'&&!waterside(sid))return 0;return row[Math.min(row.length,gateLv(sid,withQ))-1]}
function bmax(s,b){/* the highest it can ever reach in this kind of settlement */const ty=STYPE(s),T=GATE[ty==='naval'?'civ':ty];if(ty==='naval'&&b==='hall')return 0;const row=T[b];if(!row)return 0;if(b==='port'&&!waterside(s.id))return 0;
 return Math.min(Math.max(...row),(BLD[b].c||[]).length)}
function bName(f,b,lv,sid){const B=BLD[b];if(!lv)return B.n;const ty=sid?STYPE(SI[sid]):null;if(b==='def'&&ty==='fort')return B.lvf[lv-1];
 const ind=ty?ty==='ind'||b==='bar'&&F[f]&&F[f].troops==='ind':F[f]&&F[f].troops==='ind';const L=(ind&&B.lvi)||B.lv;return L[Math.min(L.length,lv)-1]}
const holdOf=sid=>{const s=SI[sid],d=bl(sid,'def'),ty=STYPE(s);return Math.max(HOLD[s.k]||0,ty==='ind'?d:ty==='fort'?0:[0,1,1,2,3][d]||0)};
function fortKindOf(sid){const s=SI[sid],ty=STYPE(s),d=bl(sid,'def');if(ty==='fort')return s.k;if(!d)return HOLD[s.k]&&s.k!=='city'?s.k:null;return ty==='ind'?FORTK[Math.min(1,d-1)]:['fort_wood','fort_wood','fort_earth','fort_stone'][d-1]}
function buildCost(sid,b){const lv=qLv(sid,b)+1;return Math.round((BLD[b].c[lv-1]||9999)*nat(st.own[sid],'bldC',1))}
const buildTime=(b,lv)=>(BLD[b].t&&BLD[b].t[lv-1])||[1,1,2,2,3][lv-1]||3;
function canBuild(f,sid,b){const s=SI[sid];if(st.own[sid]!==f)return 'Not yours';if(st.siege[sid])return 'Under siege';const mx=bmax(s,b);if(!mx)return b==='port'?'Not beside navigable water':`Not possible in a ${lvName(sid).toLowerCase()}`;
 const lv=qLv(sid,b);if(lv>=mx)return lv>bl(sid,b)?'Already queued':'Fully built';const ty=STYPE(s);
 if(b==='hall'){const need=POPT[ty][lv];if(popOf(sid)<need)return `Needs ${need.toLocaleString('en-US')} people`}
 else if(lv>=bcap(sid,b,true)){const L=LVN[ty==='naval'?'civ':ty],T=GATE[ty==='naval'?'civ':ty][b];let k=T.findIndex(x=>x>lv);return k<0?'Fully built':`Needs a ${L[k].toLowerCase()}`}
 if(qOf(sid).length>=QMAX)return 'Building queue full';if(st.fac[f].gold<buildCost(sid,b))return 'Not enough gold';return ''}
function startBuild(f,sid,b){if(canBuild(f,sid,b))return false;const c=buildCost(sid,b),lv=qLv(sid,b)+1;st.fac[f].gold-=c;st.bq.push({f,sid,b,lv,left:buildTime(b,lv),c});
 if(f===st.player)say(`${qOf(sid).length>1?'Queued':'Work begins on'} ${bName(f,b,lv,sid).toLowerCase()} at ${SI[sid].n}.`,f);return true}
function cancelBuild(f,q){const i=st.bq.indexOf(q);if(i<0||q.f!==f)return;/* later items of the same chain depend on this one */
 const drop=st.bq.filter(x=>x.sid===q.sid&&x.b===q.b&&x.lv>=q.lv),first=qOf(q.sid)[0];
 for(const x of drop){const started=x===first&&x.left<buildTime(x.b,x.lv);st.fac[f].gold+=Math.round((x.c||0)*(started?.5:1));st.bq.splice(st.bq.indexOf(x),1)}}
let BLDV=0;/* bumps when buildings change, so cached travel costs are worked out again */
function setLevel(sid,lv){const s=SI[sid],ty=STYPE(s);st.lv[sid]=lv;
 if(ty==='civ'){st.sk[sid]=LVKIND[lv-1];st.tt[sid]=LVT[lv-1]}else if(ty==='ind'){st.tt[sid]=[1,1,2][lv-1]}else if(ty==='fort'){st.sk[sid]=FORTK[lv-1]}
 refresh();st.gar[sid]=Math.max(st.gar[sid]||0,Math.round(garBase(SI[sid])*.4));dirtyOver=true}
function buildDone(q){const sid=q.sid;st.bld[sid][q.b]=Math.max(st.bld[sid][q.b]||0,q.lv);BLDV++;const s=SI[sid],ty=STYPE(s);
 if(q.b==='hall'&&(ty==='civ'||ty==='ind')&&q.lv>lvOf(sid)){const was=lvName(sid);setLevel(sid,q.lv);say(`${s.n} has grown from a ${was.toLowerCase()} into a ${lvName(sid).toLowerCase()}.`,q.f)}
 else if(q.b==='def'&&ty==='fort'&&q.lv>lvOf(sid)){setLevel(sid,q.lv);if(q.f===st.player)say(`${s.n} is rebuilt as ${/^[AEIOU]/.test(lvName(sid))?'an':'a'} ${lvName(sid).toLowerCase()}.`,q.f)}
 else if(q.f===st.player)say(`${bName(q.f,q.b,q.lv,sid)} completed at ${s.n}.`,q.f);if(q.f===st.player)sfx('build')}
function buildWorks(T){const seen=new Set();
 for(const q of st.bq.slice()){if(st.own[q.sid]!==q.f){st.bq.splice(st.bq.indexOf(q),1);continue}if(seen.has(q.sid)||st.siege[q.sid])continue;seen.add(q.sid);
  q.left-=T;if(q.left>0)continue;st.bq.splice(st.bq.indexOf(q),1);buildDone(q)}}
/* ---- income, recruits, research ---- */
const INCB=sid=>.08*bl(sid,'farm')+.3*bl(sid,'mkt')+.05*bl(sid,'road')+.12*bl(sid,'port')+.08*bl(sid,'inn')+.05*bl(sid,'wks');
function townIncome(s){const id=s.id;return(INC[s.k]*(s.t>=2?1.2:1)+3.5*landF(id)+transInc(id))*popF(s)*TAXI[taxOf(id)]*(1+INCB(id))}
const mpTown=s=>((MPG[s.k]||20)+16*landF(s.id))*popF(s)*(1+.2*bl(s.id,'farm'))*(taxOf(s.id)===3?.9:1);
const rpTown=s=>(s.k==='city'?1.2:s.t>=2?.4:0)+.6*bl(s.id,'wks')+[0,0,0,.5,1.5][bl(s.id,'church')];
/* ---- population ---- */
function growthParts(sid){const s=SI[sid],o=st.own[sid],ty=STYPE(s),P=[],add=(n,v)=>{if(Math.abs(v)>=.0001)P.push([n,v])};
 add('Natural increase',ty==='ind'?.0008:ty==='fort'?.0005:.0015);
 add(BLD.farm.n,(ty==='ind'?.0008:.0012)*bl(sid,'farm'));add(BLD.church.n,.0006*bl(sid,'church'));add(BLD.inn.n,.0005*bl(sid,'inn'));add(BLD.road.n,.0005*bl(sid,'road'));add(BLD.mkt.n,.0004*bl(sid,'mkt'));
 if(ty!=='ind'&&ty!=='fort')add('Settlers arriving',st.year<1815?.0015:st.year<1870?.003:.0015);
 add('Land around it',(landF(sid)-1)*.001);
 if(o&&o!=='free'){add(`${TAXN[taxOf(sid)]} taxes`,TAXG[taxOf(sid)]);if(atWar(o))add('War',-.001)}
 let r=P.reduce((t,p)=>t+p[1],0);const mul=[];
 const nx=POPT[ty]&&POPT[ty][lvOf(sid)];if(nx&&popOf(sid)>=nx&&r>0){mul.push(['Crowding: needs a bigger '+(ty==='ind'?'council fire':'town hall'),.35])}
 else if(ty==='civ'&&lvOf(sid)>=5&&r>0)mul.push(['A great city grows slowly',clamp(60000/popOf(sid),.3,1)]);
 if(ty==='fort'&&popOf(sid)>=1200&&r>0)mul.push(['Room inside the fort',.3]);
 const u=unr(sid);if(u>=20&&r>0)mul.push(['Unrest',1-u/100]);if(st.siege[sid])mul.push(['Under siege',0]);
 for(const[,m]of mul)r*=m;return{r,P,mul}}
function popTurn(T){st.pop=st.pop||{};for(const s of D.S){const g=growthParts(s.id).r;st.pop[s.id]=Math.max(80,Math.round(popOf(s.id)*(1+g*T)))}}
function seatOf(f){/* the seat of government: a capital the nation holds, else its biggest settlement */let b=null,bs=-1;for(const s of D.S){if(st.own[s.id]!==f)continue;const z=(/^Capital/.test(s.note||'')?1e7:0)+popOf(s.id);if(z>bs){bs=z;b=s.id}}return b}
/* ---- public order: the change in unrest each season, in parts ---- */
function orderParts(sid,cache){const s=SI[sid],o=st.own[sid],P=[],add=(n,v)=>{if(Math.abs(v)>=.05)P.push([n,v])};if(!o||o==='free')return{d:0,P};
 const occ=!kin(sid,o),h=homeOf(sid),held=armyAt(sid).filter(a=>allied(a.f,o)),nOwn=(cache&&cache.n)||countProv();
 add('Settled life',-4);if(occ)add('Foreign rule',5);if(occ&&alive(h)&&hostile(h,o))add(`The ${F[h].short} still at war with us`,3);if(occ&&ppl(h)==='ind'&&F[o].troops!=='ind')add('A people not our own',3);
 if(st.siege[sid])add('Under siege',5);if(occ)add('Realm too large to hold',overreach(o,nOwn));add('War-weariness',Math.max(0,ww(o)-60)*.05);add('Government',govUnrest(o));
 add('National character and policies',-(nat(o,'calm',0)+fx(o,'calm',0))*(kin(sid,o)?1:.5)-(ppl(h)==='ind'?nat(o,'calmInd',0):0));
 add('Troops in the town',-Math.min(8,held.reduce((t,a)=>t+2+.5*a.u.length,0)));const own=held.filter(a=>a.f===o);
 add('Chaplain with the army',own.some(a=>hasF(a,'chaplain'))&&kin(sid,o)?-1:0);add('Interpreter with the army',own.some(a=>hasF(a,'interp'))&&ppl(h)==='ind'&&F[o].troops!=='ind'?-2:0);add('A plunderer in command',own.some(a=>hasT(a,'plunder'))?1.5:0);add('A butcher in command',own.some(a=>hasT(a,'butcher'))?3:0);add('Garrison',-3*Math.min(1,(st.gar[sid]||0)/garBase(s)));
 add(`${TAXN[taxOf(sid)]} taxes`,TAXO[taxOf(sid)]);add(BLD.church.n,-1.2*bl(sid,'church')*(kin(sid,o)?1:.5));
 if(F[o].troops!=='ind'){const cap=cache&&cache.cap?cache.cap[o]:seatOf(o);if(cap&&cap!==sid)add('Distance from the capital',Math.min(3,Math.hypot(SI[cap].x-s.x,SI[cap].y-s.y)/350))}
 const ty=STYPE(s),nx=POPT[ty]&&POPT[ty][lvOf(sid)];if(nx&&popOf(sid)>=nx*1.3)add('Crowding',2.5);
 return{d:P.reduce((t,p)=>t+p[1],0),P}}
/* ---- start of a game, and older saves ---- */
function settleSync(){/* a settlement whose kind changed by treaty or event takes the level that kind implies */for(const s of D.S){const ty=STYPE(s),lv=st.lv[s.id];if(!lv)continue;
 const bad=ty==='civ'?LVKIND[lv-1]!==s.k:ty==='ind'?lv>3:ty==='fort'?FORTK[lv-1]!==s.k:lv!==1;if(!bad)continue;const n=lvGuess(s);st.lv[s.id]=n;const b=st.bld&&st.bld[s.id];if(b){if(ty==='civ'||ty==='ind')b.hall=n;if(ty==='fort')b.def=n}}}
function bld0(s){const k=s.k,ty=STYPE(s),lv=lvGuess(s),w=waterside(s.id),b={farm:1,mkt:0,wks:0,bar:0,hall:0,def:0,road:0,port:0,church:0,inn:0,art:0,stab:0};
 if(k==='native'){b.bar=1}else if(k==='village'){}else if(k==='town'){b.bar=1;b.mkt=1}else if(k==='city'){b.bar=2;b.mkt=2;b.farm=2;b.wks=1}else if(k==='naval'){b.bar=1;b.mkt=1;b.wks=1;b.farm=0}else{b.bar=k==='fort_wood'?1:2;b.farm=0}
 if(ty==='civ'||ty==='ind')b.hall=lv;if(ty==='fort')b.def=lv;
 if(ty==='civ'||ty==='naval'){b.road=lv>=4?2:lv>=2?1:0;b.church=lv>=4?2:lv>=2?1:0;b.inn=lv>=2?1:0;if(w)b.port=k==='naval'?3:lv>=4?2:lv>=2?1:0}
 if(ty==='fort')b.road=1;if(b.wks>=1&&ty!=='ind')b.art=1;if(b.bar>=2&&ty!=='ind')b.stab=1;
 for(const x in b)b[x]=Math.min(b[x],bmax(s,x));if(ty==='civ'||ty==='ind')b.hall=lv;if(ty==='fort')b.def=lv;return b}
function popInit(s){return Math.round(popRef(s)*(.8+.2*landF(s.id))*(.9+((s.x*7+s.y*13)%20)/100))}
function initBuildings(){st.bld={};st.lv={};st.pop={};st.tax={};for(const s of D.S){st.lv[s.id]=lvGuess(s);st.bld[s.id]=bld0(s);st.pop[s.id]=popInit(s)}}
function settleMigrate(){/* a save from before settlements had people: fill in what is missing, keep what was built */
 st.lv=st.lv||{};st.tax=st.tax||{};const np=!st.pop;st.pop=st.pop||{};st.bld=st.bld||{};
 for(const s of D.S){const sid=s.id;if(!st.lv[sid])st.lv[sid]=lvGuess(s);const b0=bld0(s),b=st.bld[sid]=st.bld[sid]||{};for(const k of CHAINS)if(b[k]==null)b[k]=b0[k];if(STYPE(s)==='civ'||STYPE(s)==='ind')b.hall=Math.max(b.hall||0,st.lv[sid]);if(STYPE(s)==='fort')b.def=Math.max(b.def||0,st.lv[sid]);
  if(np||!st.pop[sid])st.pop[sid]=popInit(s)}
 for(const q of st.bq)if(q.c==null)q.c=0}
/* ---- the computer builds and sets taxes ---- */
function aiTax(f){for(const s of D.S){if(st.own[s.id]!==f)continue;const u=unr(s.id),g=st.fac[f].gold;st.tax=st.tax||{};
 st.tax[s.id]=u>=45?0:u<4&&kin(s.id,f)&&g<600&&!st.siege[s.id]?2:1}}
function aiBuild(f){const g=st.fac[f],atw=atWar(f),mine=D.S.filter(s=>st.own[s.id]===f&&!st.siege[s.id]);if(!mine.length)return;aiTax(f);
 const reserve=atw?140:220,ind=F[f].troops==='ind';let n=0;const want=[],hasAny=b=>mine.some(x=>bl(x.id,b)>=1),front=new Set();
 if(atw)for(const s of mine)if(ADJ[s.id].some(e=>hostile(f,st.own[e.to])))front.add(s.id);const near2=new Set();for(const id of front)for(const e of ADJ[id])if(st.own[e.to]===f&&!front.has(e.to))near2.add(e.to);
 const yardWant=new Set();if(!ind)for(const l in D.L){const lk=D.L[l];if(lk.river)continue;const ports=lk.ports.filter(p=>st.own[p]===f);if(!ports.length||ports.some(p=>canYard(p,f,l)))continue;
  const fl=st.fleet[l]||{},foe=Object.keys(fl).some(o=>o!==f&&fl[o]>0&&hostile(o,f));if(!foe)continue;const best=ports.filter(p=>bmax(SI[p],'port')>=3).sort((a,b)=>lvOf(b)-lvOf(a)+bl(b,'port')-bl(a,'port'))[0];if(best)yardWant.add(best)}
 for(const s of mine){const id=s.id,w=1+lvOf(id)*.5*(STYPE(s)==='fort'?.6:1),q=qOf(id).length;if(q>=2)continue;const W=(b,v)=>{if(!canBuild(f,id,b))want.push([id,b,v*w*tmBias(f,b)-q*2])};
  W('hall',14);W('farm',atw?2:4.5);W('mkt',atw?2.5:5.5);W('road',1.6);W('port',2.4);W('church',unr(id)>=15?7:1.5);W('inn',1.4);W('wks',2);
  W('bar',!mine.some(x=>bl(x.id,'bar')>=2)?10:bl(id,'bar')<1?(atw?6:3):atw?3:1);
  if(!ind){W('art',hasAny('art')?(atw?1.6:.8):8);W('stab',hasAny('stab')?(atw?1.2:.6):6)}
  W('def',front.has(id)?(lvOf(id)>=3?6:3.5):near2.has(id)&&lvOf(id)>=3?1.5:.4);
  /* roads toward the front carry the armies there faster */if(atw&&(front.has(id)||near2.has(id)))W('road',3);
  /* a shipyard on a lake where an enemy squadron sails and there is no yard of ours */if(yardWant.has(id))W('port',bl(id,'port')>=2?12:9)}
 want.sort((a,b)=>b[2]-a[2]+Math.random()*2-1);
 for(const[sid,b]of want){if(n>=2)break;if(g.gold-buildCost(sid,b)<reserve)continue;if(startBuild(f,sid,b))n++}
 aiGarrison(f,front,reserve)}
function aiGarrison(f,front,reserve){/* a front town with room for troops kept free of pay, and no army in it, gets a company of foot to hold it */const g=st.fac[f];
 for(const sid of front){if(freeSlots(sid)<1||st.armies.some(a=>a.f===f&&a.at===sid&&!inField(a))||st.train.some(q=>q.f===f&&q.sid===sid))continue;
  const o=trainable(f,SI[sid]).filter(x=>!x.why&&freeOK(x.t)).sort((a,b)=>costOf(f,a.t)-costOf(f,b.t))[0];if(!o||g.gold-costOf(f,o.t)<reserve*.7)continue;if(startTrain(f,sid,o.t))return}}
/* ---- recruitment pools: companies ready to raise, refilling each season (as in Medieval II) ----
Each kind of troop comes from its own building: foot from the military buildings, light troops from the better ones, horsemen from
the stables, guns from the artillery. Militia and volunteers are raised from the people at large and need no pool. */
const POOLK=['line','light','horse','gun'],POOLN={line:'Foot',light:'Light troops',horse:'Horsemen',gun:'Guns'},NOPOOL={mil:1,can:1,hg:1};
function poolCap(sid){const ind=STYPE(SI[sid])==='ind'||F[st.own[sid]]&&F[st.own[sid]].troops==='ind',b=bl(sid,'bar');
 if(ind)return{line:b?b+1:0,light:b,horse:b>=2?b-1:0,gun:bl(sid,'wks')};
 return{line:b?b+(lvOf(sid)>=4?1:0):0,light:Math.max(0,b-1),horse:bl(sid,'stab'),gun:bl(sid,'art')}}
function poolOf(sid){st.pool=st.pool||{};const c=poolCap(sid);if(!st.pool[sid])st.pool[sid]={...c};const p=st.pool[sid];for(const k of POOLK)p[k]=Math.min(c[k],p[k]==null?c[k]:p[k]);return p}
const poolRate=(sid,k)=>.3+.1*(k==='horse'?bl(sid,'stab'):k==='gun'?bl(sid,'art'):bl(sid,'bar'));
function poolTurn(T){for(const s of D.S){const o=st.own[s.id];if(!o||o==='free')continue;const p=poolOf(s.id),c=poolCap(s.id);for(const k of POOLK)p[k]=Math.min(c[k],p[k]+poolRate(s.id,k)*T*(unr(s.id)>=40?.5:1))}}
const poolNeed=t=>NOPOOL[t]?null:catOf(t);
/* ---- free upkeep for troops in garrison (as in Medieval II) ----
Each settlement feeds and quarters some companies of foot standing in it at no cost: more in bigger towns and in forts. The
dearest foot companies are kept free first. Horsemen and guns always cost their pay, and so does an army out in the field. */
const FREEUP={civ:[0,1,2,3,4],ind:[0,1,2],fort:[1,2,3],naval:[1]};
const freeSlots=sid=>{const L=FREEUP[STYPE(SI[sid])];return L[Math.min(L.length,lvOf(sid))-1]};
const freeOK=t=>{const c=catOf(t);return c==='line'||c==='light'};
function freeUp(f){/* {total, by:{sid:{used,cap,saved}}} */const by={},units={};let total=0;
 for(const a of st.armies){if(a.f!==f||!a.at||st.own[a.at]!==f||inField(a))continue;(units[a.at]=units[a.at]||[]).push(...a.u.filter(u=>freeOK(u.t)).map(u=>U[u.t].up))}
 for(const sid in units){const cap=freeSlots(sid),L=units[sid].sort((x,y)=>y-x).slice(0,cap),saved=L.reduce((t,v)=>t+v,0);by[sid]={used:L.length,cap,saved};total+=saved}
 return{total,by}}
/* ---- on the map: bigger settlements draw bigger, walls show, building work shows ---- */
function lvScale(s,mem){const ty=STYPE(s);if(mem||ty==='fort'||ty==='naval')return s.t>=3?1.15:s.t===2?1:.85;const l=lvOf(s.id);return ty==='ind'?[.8,.9,1.02][l-1]:[.78,.88,1,1.08,1.22][l-1]}
function drawWalls(sid,x,y,sk,front){/* the back half of the works before the town is drawn, the front half after */const s=SI[sid],ty=STYPE(s),d=bl(sid,'def');if(!d||ty==='fort'||ty==='naval')return;
 const ind=ty==='ind',rx=30*sk,ry=13*sk,cy=y-2*sk,a0=front?0:Math.PI,a1=front?Math.PI:2*Math.PI,lvl=ind?1:d;cx.save();
 if(lvl<=2){/* stockade or blockhouse: a ring of pickets (a fortified Indigenous town has two) */cx.strokeStyle='#5a3d22';cx.lineWidth=Math.max(.6,1.6*sk);
  for(const f of ind&&d>=2?[1,.8]:[1]){const n=Math.round(26*f);for(let i=0;i<n;i++){const q=i/n*2*Math.PI;if(q<a0||q>=a1)continue;const px=x+Math.cos(q)*rx*f,py=cy+Math.sin(q)*ry*f;cx.beginPath();cx.moveTo(px,py);cx.lineTo(px,py-5*sk);cx.stroke()}}
  if(lvl===2&&front){cx.fillStyle='#6b4a2b';cx.strokeStyle='#2e1f12';cx.lineWidth=Math.max(.5,sk);const bx=x-rx*.72,by=cy+ry*.55;cx.fillRect(bx-4*sk,by-9*sk,8*sk,8*sk);cx.strokeRect(bx-4*sk,by-9*sk,8*sk,8*sk);cx.beginPath();cx.moveTo(bx-5.5*sk,by-9*sk);cx.lineTo(bx,by-13*sk);cx.lineTo(bx+5.5*sk,by-9*sk);cx.closePath();cx.fill();cx.stroke()}}
 else{/* earthworks or masonry: a bastioned trace */const stone=lvl>=4,n=5,pts=[];for(let i=0;i<n*2;i++){const q=i/(n*2)*2*Math.PI-Math.PI/2,r=i%2?.8:1.13;pts.push([x+Math.cos(q)*rx*r,cy+Math.sin(q)*ry*r])}
  cx.strokeStyle=stone?'#8d877a':'#6f5f36';cx.lineWidth=Math.max(1,(stone?3.2:3.6)*sk);cx.lineJoin='miter';cx.beginPath();let on=false;
  for(let i=0;i<=pts.length;i++){const p=pts[i%pts.length],mid=(p[1]>=cy)===!!front;if(mid){if(!on){cx.moveTo(...p);on=true}else cx.lineTo(...p)}else{if(on)cx.lineTo(...p);on=false}}cx.stroke();
  cx.strokeStyle=stone?'rgba(255,255,255,.45)':'rgba(220,200,140,.35)';cx.lineWidth=Math.max(.5,sk);cx.stroke()}
 cx.restore()}
function drawWorks(x,y,sk){/* a small crane: something is being built here */cx.save();cx.strokeStyle='#2a2116';cx.fillStyle='#e9c98a';cx.lineWidth=Math.max(.6,1.2*sk);const bx=x+22*sk,by=y-22*sk;
 cx.beginPath();cx.arc(bx,by,6.5*sk,0,Math.PI*2);cx.fill();cx.stroke();cx.beginPath();cx.moveTo(bx-2.5*sk,by+3.5*sk);cx.lineTo(bx-2.5*sk,by-3.5*sk);cx.lineTo(bx+3.5*sk,by-3.5*sk);cx.moveTo(bx+2.5*sk,by-3.5*sk);cx.lineTo(bx+2.5*sk,by+.5*sk);cx.stroke();cx.restore()}
function nodeTitle(sid){const s=SI[sid],o=st.own[sid],fs=fogSt(sid);if(fs==='u')return'';const d=bl(sid,'def'),ty=STYPE(s);
 if(fs==='e')return`${s.n}: ${F[o]?F[o].name:'free'} when last seen`;return`${s.n}: ${lvName(sid)}, ${popOf(sid).toLocaleString('en-US')} people · ${F[o]?F[o].name:'Free'}${d&&ty!=='fort'?` · ${bName(o,'def',d,sid).toLowerCase()}`:''}${st.siege[sid]?' · under siege':''}`}
