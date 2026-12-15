
/* ---------- supply: an army lives off friendly towns within a couple of days' march, off a lake its side controls, or off the land ---------- */
const srcOK=(sid,f)=>allied(st.own[sid],f)&&!st.siege[sid];
function supplyOf(a){const f=a.f;if(srcOK(a.at,f))return{k:'home'};
 for(const l of LAKE_OF[a.at]||[]){const c=lakeCtl(l);if(c&&allied(c,f))return{k:'lake',l}}
 const best={[a.at]:0},q=[[a.at,0]];let found=null;
 while(q.length){q.sort((x,y)=>x[1]-y[1]);const[s,d]=q.shift();if(d>best[s])continue;if(s!==a.at&&srcOK(s,f)){found=[s,d];break}
  if(s!==a.at&&hostile(st.own[s],f))continue;/* the line cannot run through enemy towns */
  for(const e of ADJ[s]){const rail=railOn(e);const w=rail?.25:e.k==='road'?1:e.k==='trail'?1.5:e.k==='portage'?2:1.6;const nd=d+w;if(nd<=2.6&&(best[e.to]==null||nd<best[e.to])){best[e.to]=nd;q.push([e.to,nd])}}}
 if(found)return{k:'line',from:found[0],d:found[1]};
 return{k:'cut'}}
function attrition(a,sp,T){/* fraction of strength lost per season */const win=st.season===3&&T===1,ind=F[a.f].troops==='ind';let r=0;
 if(sp.k==='cut'){r=win?.15:.06;const s=SI[a.at];if(!win&&hostile(st.own[a.at],a.f)&&(s.t>=2||bl(a.at,'farm')))r*=.6/* foraging off rich farmland */}
 else if(sp.k==='line'||sp.k==='lake')r=win?.035:0;
 if(ind)r*=.5;if(hasT(a,'forager'))r*=.5;r*=nat(a.f,'forage',1);if(win&&sp.k!=='cut'&&nat(a.f,'winter',1)===0)r=0;return r}
const supTxt=sp=>sp.k==='home'?'In supply':sp.k==='lake'?`Supplied across ${D.L[sp.l].n}`:sp.k==='line'?`Supplied from ${SI[sp.from].n}`:'Out of supply';
/* ---------- what makes each nation itself: a national trait and a signature unit ---------- */
const NAT={
 us:{n:'The Federal City',d:'The capital and its treasury: +10% income and +15% research.',fx:{inc:1.1,rp:1.15},sig:{t:'cav',n:'Virginia Light Horse',d:'Cavalry in the tradition of Lee\'s Legion: steadier and harder-hitting.',p:1.15,b:{mo:8,dm:1.1}}},
 ny:{n:'The Empire State',d:'Canal trade and the port of New York: +15% income; warships cost 10% less.',fx:{inc:1.15,shipC:.9},sig:{t:'mil',n:'Excelsior Volunteers',d:'City volunteers who stand like regulars.',p:1.2,b:{mo:8,acc:1.1}}},
 pa:{n:'Forges of Pittsburgh',d:'Iron and coal: buildings cost 20% less and research runs 10% faster.',fx:{bldC:.8,rp:1.1},sig:{t:'art',n:'Keystone Battery',d:'Guns cast at home and served well: more accurate, faster to reload.',p:1.15,b:{acc:1.15,rl:.9}}},
 ne:{n:'Yankee Shipyards',d:'Ships cost 25% less and fight 15% better.',fx:{shipC:.75,fleet:1.15,inc:1.05},sig:{t:'mil',n:'Green Mountain Boys',d:'Hill-country volunteers and fine shots.',p:1.15,b:{acc:1.12,mo:6}}},
 car:{n:'Cotton and Rice',d:'Plantation wealth: +15% income.',fx:{inc:1.15},sig:{t:'cav',n:'Partisan Rangers',d:'Marion\'s heirs: swamp-fox cavalry, fast and hard to pin down.',p:1.15,b:{mo:8,dm:1.08}}},
 oh:{n:'The Settler Tide',d:'+20% manpower, and newly taken towns settle down faster.',fx:{mp:1.2,calm:2},sig:{t:'reg',n:'Iron Brigade',d:'Western regulars famous for standing under fire.',p:1.2,b:{mo:10,ml:1.1}}},
 ky:{n:'Long Rifles',d:'+10% manpower; riflemen are the best in America.',fx:{mp:1.1},sig:{t:'rif',n:'Kentucky Riflemen',d:'Backwoods marksmen: longer reach and deadlier aim.',p:1.2,b:{acc:1.2,rg:1.1}}},
 mo:{n:'Gateway of the West',d:'Armies march 15% farther and lose a third less out of supply.',fx:{march:1.15,forage:.67},sig:{t:'cav',n:'Missouri Rangers',d:'Mounted rangers of the river frontier.',p:1.15,b:{acc:1.1,mo:6}}},
 gb:{n:'King\'s Regulars and the Royal Navy',d:'Squadrons fight 20% better; regulars are steadier.',fx:{fleet:1.2},sig:{t:'line',n:'British Regulars',d:'Veteran redcoats who fire by platoons and do not run.',p:1.15,b:{mo:8,acc:1.08}}},
 lc:{n:'The Fortress of Quebec',d:'+10% when defending, and towns of their own people are calm.',fx:{def:1.1,calm:1},sig:{t:'lt',n:'Canadian Voltigeurs',d:'De Salaberry\'s light infantry, masters of the woods.',p:1.15,b:{acc:1.12,mo:6}}},
 mar:{n:'Halifax Station',d:'Ships cost 20% less and fight 10% better; privateers bring in raid money.',fx:{shipC:.8,fleet:1.1,raid:1.3},sig:{t:'can',n:'Nova Scotia Fencibles',d:'Provincial regulars, better than any militia.',p:1.2,b:{mo:8,acc:1.08}}},
 conf:{n:'The Great Alliance',d:'Indigenous towns taken by the Confederacy settle quickly; joining towns ask less.',fx:{calmInd:4,treaty:.7},sig:{t:'war',n:'Tecumseh\'s Warriors',d:'The pick of every nation under one leader.',p:1.2,b:{mo:10,dm:1.1}}},
 miami:{n:'Victors of the Wabash',d:'+12% when fighting in their own country.',fx:{home:.12},sig:{t:'war',n:'Little Turtle\'s Warriors',d:'Masters of the ambush who broke two American armies.',p:1.15,b:{acc:1.1,mo:6}}},
 lenape:{n:'The Long Road West',d:'Armies march 10% farther and lose half as much out of supply.',fx:{march:1.1,forage:.5},sig:{t:'war',n:'Lenape Scouts',d:'Scouts who know every trail and crossing.',p:1.1,b:{dm:1.1,mo:4}}},
 wyandot:{n:'Keepers of the Council Fire',d:'Respected by all: towns join for less, and held towns are calm.',fx:{treaty:.7,calm:2},sig:{t:'war',n:'Wyandot Warriors',d:'Veterans of every war in the Northwest.',p:1.15,b:{mo:8}}},
 odawa:{n:'Lake Traders',d:'+15% income, and their canoes can carry armies across the lakes they share.',fx:{inc:1.15,canoe:1},sig:{t:'war',n:'Odawa Canoe Men',d:'Fighters of the lakes and shores.',p:1.1,b:{mo:6,acc:1.05}}},
 ojibwe:{n:'People of the North',d:'Winter is no enemy: no extra winter losses and half losses out of supply.',fx:{winter:0,forage:.5},sig:{t:'war',n:'Ojibwe Warriors',d:'Hard, patient fighters of the upper lakes.',p:1.1,b:{mo:6}}},
 miss:{n:'Credit River Fisheries',d:'+10% income and +10% manpower.',fx:{inc:1.1,mp:1.1},sig:{t:'war',n:'Mississauga Warriors',d:'Warriors of the north shore.',p:1.1,b:{mo:6}}},
 pota:{n:'Prairie Horsemen',d:'Mounted warriors cost 20% less.',fx:{cavC:.8},sig:{t:'cav',n:'Potawatomi Horsemen',d:'Riders of the prairie edge.',p:1.2,b:{mo:6,dm:1.1}}},
 sauk:{n:'Black Hawk\'s Band',d:'+5% in the attack; raids carry off half as much again.',fx:{att:1.05,raid:1.5},sig:{t:'war',n:'British Band',d:'Black Hawk\'s defiant warriors.',p:1.15,b:{mo:10}}},
 six:{n:'The Great Peace',d:'+10% in their own country; joining towns ask less.',fx:{home:.1,treaty:.8},sig:{t:'war',n:'Grand River Warriors',d:'Brant\'s Haudenosaunee, steady allies and fine shots.',p:1.15,b:{acc:1.1,mo:6}},late:{from:1855,t:'hg',n:'Six Nations Militia',d:'Drilled Grand River companies who stand in line as well as any regiment.',p:1.15,b:{acc:1.1,mo:6}}},
 cherokee:{n:'Sequoyah\'s Syllabary',d:'Schools and a printing press: +25% research.',fx:{rp:1.25},sig:{t:'war',n:'Cherokee Riflemen',d:'Well-armed warriors with long rifles.',p:1.15,b:{acc:1.15,rg:1.1}}},
 chickasaw:{n:'The Unconquered',d:'+12% in their own country; mounted warriors cost 20% less.',fx:{home:.12,cavC:.8},sig:{t:'cav',n:'Chickasaw Horsemen',d:'Feared riders of the bluffs.',p:1.2,b:{mo:8}}},
 spain:{n:'The Old Colony',d:'Towns of their own people are calm; +10% when defending.',fx:{calm:2,def:1.1},sig:{t:'line',n:'Louisiana Regiment',d:'The colony\'s regulars.',p:1.1,b:{mo:6}}},
 csa:{n:'Southern Élan',d:'+8% in the attack, and cavalry costs a fifth less.',fx:{att:1.08,cavC:.8},sig:{t:'reg',n:'Stonewall Brigade',d:'Hard-marching infantry that will not give ground.',p:1.2,b:{mo:10,ml:1.1}}},
 pat:{n:'Fils de la Liberté',d:'+20% manpower.',fx:{mp:1.2},sig:{t:'can',n:'Patriote Volunteers',d:'Rebels fighting for a republic.',p:1.15,b:{mo:8}}},
 fen:{n:'Veterans of the Civil War',d:'+8% in the attack and recruits cost 15% less.',fx:{att:1.08,trainC:.85},sig:{t:'reg',n:'Irish Republican Army',d:'Union and Confederate veterans under the green flag.',p:1.2,b:{mo:8,acc:1.08}}}};
const nat=(f,k,d)=>{const n=NAT[f];return n&&n.fx&&n.fx[k]!=null?n.fx[k]:d};
const sigOf=f=>{/* some nations' best troops change with the century */const N=NAT[f];if(!N)return null;const L=N.late;return L&&st&&st.year>=L.from?L:N.sig};
function markSig(){for(const a of st.armies){const sg=sigOf(a.f);for(const u of a.u)u.sig=sg&&sg.t===u.t?sg.p:0}}
/* ---------- generals: rank, reputation, wounds and death ---------- */
const TRAITS={aggr:{n:'Aggressive',d:'Hits hard in the attack (+8% attacking, −3% defending).',att:.08,def:-.03},
 steady:{n:'Steady',d:'Holds his ground (+10% defending).',def:.1},
 cautious:{n:'Cautious',d:'Careful after a defeat (−5% attacking, +6% defending).',att:-.05,def:.06},
 milit:{n:'Militia leader',d:'Gets the best from militia, volunteers and warriors (+12% for them).'},
 gunner:{n:'Gunner',d:'An artilleryman: the guns fire better (+12% for batteries).'},
 forager:{n:'Forager',d:'Lives off the land: half the losses when out of supply.'},
 marcher:{n:'Hard marcher',d:'Drives the army 15% farther each season.'},
 engineer:{n:'Engineer',d:'Sieges move faster and walls are breached sooner.'},
 beloved:{n:'Beloved',d:'The men will follow him anywhere (+6 morale, +4% in battle).',att:.04,def:.04,mo:6},
 raider:{n:'Raider',d:'Raids take half again as much plunder.'},
 drink:{n:'Drinks',d:'Unreliable on campaign (−6% in battle).',att:-.06,def:-.06}};
const HIST={Brock:['aggr','beloved'],Tecumseh:['beloved','raider'],Harrison:['steady'],Hull:['cautious'],Procter:['cautious'],Dearborn:['cautious','drink'],Prevost:['cautious'],
 Scott:['aggr'],Brown:['aggr'],Jackson:['aggr','beloved'],'de Salaberry':['milit','steady'],Drummond:['aggr'],'Van Rensselaer':['milit'],Wilkinson:['drink'],Winchester:['cautious'],
 'Black Hawk':['raider'],'Little Turtle':['steady','raider'],Roundhead:['raider'],Brant:['raider'],Norton:['milit'],'Main Poc':['raider'],Lee:['aggr','beloved'],Longstreet:['steady'],Stuart:['raider','marcher'],Croghan:['steady'],Fitzgibbon:['raider'],Shelby:['milit'],Hampton:['drink']};
const RANKS={us:['Colonel','Brigadier General','Major General','Lieutenant General'],gb:['Colonel','Brigadier','Major-General','Lieutenant-General'],ind:['War leader','War chief','Great war chief','Head war chief']},XPR=[0,4,9,16];
function gen(a){if(!a.g){const h=HIST[a.n],r=Math.random();a.g={xp:HIST[a.n]?9:0,rk:HIST[a.n]?2:/General|Governor|Commander/.test(a.title||'')?1:0,tr:h?h.slice():r<.35?[['aggr','steady','milit','gunner','marcher'][Math.floor(Math.random()*5)]]:[],w:0,y0:st.year}}return a.g}
const rankN=a=>{const tr=F[a.f]&&F[a.f].troops;return(RANKS[tr]||RANKS.us)[gen(a).rk]};
const hasT=(a,t)=>!!a&&(gen(a).tr.includes(t)||folEff(a,t));
function genMul(a,role,units,atTown){/* how much the commander adds to (or takes from) his army in battle */if(!a||!a.u)return 1;const g=gen(a);let m=(1+.03*g.rk)*nat(a.f,role==='att'?'att':'def',1)+(nat(a.f,'home',0)&&homeOf(a.at)===a.f?nat(a.f,'home',0):0);for(const t of g.tr){const T_=TRAITS[t];m+=(role==='att'?T_.att:T_.def)||0;if(role==='def'&&atTown)m+=T_.dtown||0}for(const k of folOf(a)){const Fo=FOLLOW[k];m+=(role==='att'?Fo.att:Fo.def)||0}
 const us=units||a.u,n=us.length||1;if(g.tr.includes('milit'))m+=.12*us.filter(u=>KMIL[u.t]).length/n;if(g.tr.includes('gunner'))m+=.12*us.filter(u=>KGUN[u.t]).length/n;if(g.w>0)m*=.9;return m}
function newCommander(a,why){retireGen(a,why||'fallen');if(isHuman(a.f)&&!window.CAMP_AUTO)postQ.push({k:'succ',id:a.id,old:a.n});const f=a.f,names=GENS[f]||GENS[F[f].troops==='ind'?'conf':F[f].troops]||['Officer'],used=new Set(st.armies.map(x=>x.n)),old=a.n,og=a.g;a.n=names.find(x=>!used.has(x))||(names[st.nid%names.length]+' '+['II','III','IV'][st.nid%3]);a.g=null;gen(a);a.g.tr=[];folSuccession(a,og);return old}
function genAfterBattle(W,L,ctx){/* experience, promotion, reputation, and the risk every commander runs */
 const give=(a,won)=>{if(!a||!st.armies.includes(a))return;const g=gen(a);g.xp+=(won?2+(ctx.odds<.9?1:0):1)*(hasF(a,'aide')?1.5:1);folAfterBattle(a,won,ctx);
  while(g.rk<3&&g.xp>=XPR[g.rk+1]){g.rk++;say(`${a.n} is promoted to ${rankN(a)}.`,a.f);onPromote(a)}
  if(g.tr.filter(t=>!BADTR.has(t)).length<TRMAX-1){let pick=null;const n=a.u.length||1;
   if(won&&Math.random()<.3){const opts=[ctx.att===a?'aggr':'steady'];if(a.u.filter(u=>KMIL[u.t]).length/n>.5)opts.push('milit','milit');if(a.u.filter(u=>KGUN[u.t]).length>=2)opts.push('gunner');if(ctx.fort&&ctx.att===a)opts.push('engineer','engineer');if(a.u.filter(u=>(KHORSE[u.t]||['mi','war','sco'].includes(u.t))).length/n>.4)opts.push('marcher');if(g.xp>=8)opts.push('beloved');pick=opts[Math.floor(Math.random()*opts.length)]}
   else if(!won&&Math.random()<.22)pick=g.tr.includes('aggr')?null:'cautious';
   if(Math.random()<.02)pick='drink';
   if(pick&&!g.tr.includes(pick)&&!(pick==='cautious'&&g.tr.includes('aggr'))&&!(pick==='aggr'&&g.tr.includes('cautious'))){g.tr.push(pick);say(`${a.n} earns a name: ${TRAITS[pick].n.toLowerCase()}.`,a.f)}}
  if(ctx.field)return;/* in a fought battle the general on the field takes his own chances */
  const pd=(won?.015:.055)+(g.tr.includes('aggr')?.02:0),pw=won?.05:.09,r=Math.random();
  if(r<pd){const old=newCommander(a);for(const u of a.u)u.s*=.97;say(`${old} is killed at ${SI[ctx.sid].n}. ${a.n} takes command.`,a.f)}
  else if(r<pd+pw&&!g.w){g.w=1+Math.floor(Math.random()*2);say(`${a.n} is wounded at ${SI[ctx.sid].n} and a deputy leads for a while.`,a.f)}};
 for(const a of W)give(a,true);for(const a of L)give(a,false)}