
/* ---------------- events: the century's history, which the player can bend ---------------- */
const own=(id,f)=>st.own[id]===f;
async function offerSwitch(f,txt){if(!alive(f)||st.player===f||!ov||window.CAMP_AUTO||st.hot&&st.hot.length>1)return;const k=await ask(`Take command of ${F[f].name}?`,`<p>${esc(txt)}</p><p class="mut">You can switch sides now and play on as the ${esc(F[f].short)}, or carry on as you are.</p>`,
 [['switch',`Play as ${F[f].name}`,''],['stay',`Stay with ${F[st.player].name}`,'']]);if(k!=='switch')return;
 st.player=f;st.finNow={};st.finLast=null;st.finG0=st.fac[f].gold;st.undo=null;st.fac[f].res=null;sel=null;selS=null;const a=st.armies.find(x=>x.f===f),s=a?SI[a.at]:D.S.find(x=>st.own[x.id]===f);if(s&&cv){cam.x=POS[s.id][0];cam.y=POS[s.id][1]}say(`You now lead ${F[f].name}.`,f);dirtyOver=true}
function giveTo(ids,f,quiet){for(const id of ids){if(!SI[id])continue;const was=st.own[id];st.own[id]=f;if(was!==f)setUnrest(id,f,'treaty');delete st.siege[id];if(st.sn[id]&&(F[f].troops!=='ind')){delete st.sn[id];delete st.sk[id]}
 for(const b of armyAt(id))if(hostile(b.f,f))retreat(b)}refresh();dirtyOver=true}
function spawn(f,n,title,at,units){const a={id:st.nid++,f,n,title,at,from:at,u:units.map(([t,nm,s])=>({t,n:nm,s:s||1,v:0})),mp:0,path:[]};a.mp=mpOf(a);st.armies.push(a);return a}
function revive(f){st.dead=st.dead.filter(x=>x!==f);st.fac[f]=st.fac[f]||{gold:0,tech:[],res:null,rp:0};if(!st.fac[f].tech.length){const base=F[f].troops==='ind'?'conf':F[f].troops==='us'?'us':'gb';st.fac[f].mp=st.fac[f].mp||400;st.fac[f].tech=[...(st.fac[base]||{tech:[]}).tech]}}
function kill(f){if(!st.dead.includes(f))st.dead.push(f);if(f==='csa'&&st.home)for(const k in st.home)if(st.home[k]==='csa')st.home[k]=alive('us')?'us':st.own[k];st.war=st.war.filter(p=>!p.split('|').includes(f));st.ally=st.ally.filter(p=>!p.split('|').includes(f));st.armies=st.armies.filter(a=>a.f!==f)}
function cede(ids,from,to,gold){/* a land cession treaty: the owner gives up towns for money */giveTo(ids.filter(id=>st.own[id]===from),to);st.fac[from].gold+=gold;st.fac[to].gold-=gold}
const after=(y,s)=>st.year>y||st.year===y&&st.season>=(s||0);
const BRIT_ALLIES=['conf','miami','pota','odawa','ojibwe','miss','wyandot','lenape','sauk','six'];
function memberFor(b,sid){/* the bloc member holding the nearest town */const s=SI[sid];let best=null,bd=1e9;for(const t of D.S){const o=st.own[t.id];if(!o||BLOC(o)!==b)continue;const d=Math.hypot(t.x-s.x,t.y-s.y);if(d<bd){bd=d;best=o}}return best||leaderOf(b)}
const EVENTS=[
 {id:'louisiana',when:()=>after(1803,1)&&alive('spain'),run:async()=>{const ids=D.S.filter(s=>st.own[s.id]==='spain').map(s=>s.id),pl=st.player,L=leaderOf('union');
  if(pl==='spain'){const k=await ask('Louisiana',`<p>Spain has secretly promised Louisiana to France, and Napoleon means to sell it to the Americans. The orders to hand over St. Louis have arrived.</p>`,[['keep','Defy the treaty and hold Louisiana','The Americans will want it all the more.'],['go','Hand it over','Your part ends here. You can play on as the new Missouri territory.']]);
   if(k==='keep'){say('Spain refuses to give up Louisiana.','spain');if(L&&Math.random()<.6)declare(L,'spain');return}}
  if(pl===L){const k=await ask('The Louisiana Purchase',`<p>Napoleon offers to sell all of Louisiana, which Spain has secretly handed back to France, for fifteen million dollars. St. Louis and the west bank of the Mississippi would become a new territory of the Union.</p>`,[['buy','Buy Louisiana','Costs you 500 gold now.'],['no','Decline','Leave it to France and Spain.']]);if(k!=='buy')return say('Congress declines to buy Louisiana.',pl);st.fac[pl].gold-=500}
  revive('mo');joinBloc('mo','union');st.fac.mo.gold=250;
  const more=D.S.filter(s=>BLOC(st.own[s.id])==='union'&&['MO','IL'].includes(s.st)).map(s=>s.id);giveTo([...ids,...more],'mo');
  for(const a of st.armies.filter(a=>a.f==='spain'))a.f='mo';spawn('mo','Lewis','Territorial militia','stlouis',[['mil','Missouri militia',.8],['mil','Illinois rangers',.7]]);
  say('The Louisiana Purchase: St. Louis and the west bank of the Mississippi become the Missouri Territory.','mo');if(pl==='spain'){st.player='mo';say('You now lead Missouri and Illinois.','mo')}kill('spain')}},
 {id:'dearborn',when:()=>after(1803,2)&&own('fortdearborn','pota'),run:async()=>{const to=memberFor('union','fortdearborn');if(!to)return;await treaty('pota',to,['fortdearborn'],150,'Under the Treaty of Greenville the Americans claim six square miles at Chicagou, and mean to build a fort there.')}},
 {id:'prophet',when:()=>after(1805,1)&&alive('conf'),run:async()=>{if(!has('conf','prophet'))st.fac.conf.tech.push('prophet');say("The Shawnee prophet Tenskwatawa preaches a return to the old ways. Thousands come to hear him.",'conf')}},
 {id:'cession1805',when:()=>after(1805,2)&&own('murfreesboro','cherokee')&&alive('ky'),run:async()=>{await treaty('cherokee','ky',['murfreesboro','huntsville'],300,'Tennessee asks the Cherokee to sell their hunting grounds on the Duck River and in the Tennessee valley.')}},
 {id:'boonslick',when:()=>after(1806,2)&&BLOC(st.own.stlouis)==='union'&&own('boonslick','free'),run:async()=>{delete st.sn.boonslick;delete st.sk.boonslick;giveTo(['boonslick'],st.own.stlouis);say("Settlers follow Daniel Boone's sons up the Missouri to Boon's Lick.",st.own.stlouis)}},
 {id:'confederacy',when:()=>after(1808,1)&&alive('conf'),run:async()=>{const pl=st.player;
  if(st.own.prophetstown!=='conf'&&!hostile('conf',st.own.prophetstown)){const o=st.own.prophetstown;let yes=BLOC(o)?false:o==='free'||Math.random()<.7;
   if(pl===o&&!BLOC(o)){const k=await ask('Tenskwatawa on the Wabash',`<p>The Prophet asks to found a new town at the mouth of the Tippecanoe, on your land, for the nations who follow him.</p>`,[['yes','Welcome him','Prophetstown passes to the Confederacy.'],['no','Refuse','']]);yes=k==='yes'}
   if(yes){delete st.sn.prophetstown;delete st.sk.prophetstown;giveTo(['prophetstown'],'conf')}}
  delete st.fn.conf;refresh();
  for(const f of ['miami','pota','sauk','wyandot','lenape','odawa','ojibwe']){if(!alive(f)||hostile('conf',f))continue;
   if(f===pl){const k=await ask("Tecumseh's confederacy",`<p>Tecumseh asks every nation of the Northwest to stand together: no more land sold to the Americans without the consent of all.</p>`,[['join','Join the confederacy','An alliance with the Shawnee and their friends.'],['no','Go your own way','']]);if(k==='join')ally('conf',f)}
   else if(Math.random()<.6)ally('conf',f)}
  say("Tecumseh and his brother found Prophetstown on the Wabash. Nation after nation joins their confederacy.",'conf')}},
 {id:'ftwayne1809',when:()=>after(1809,3)&&own('ftharrison','miami')&&alive('oh'),run:async()=>{await treaty('miami','oh',['ftharrison'],250,'Governor Harrison asks for the lands around Terre Haute, under the Treaty of Fort Wayne.')}},
 {id:'stephenson',when:()=>after(1810,1)&&own('ftstephenson','wyandot')&&alive('oh'),run:async()=>{await treaty('wyandot','oh',['ftstephenson'],150,'Ohio asks the Wyandot to sell Lower Sandusky, where the Americans want a fort.')}},
 {id:'tippecanoe',when:()=>after(1811,2)&&alive('conf')&&alive('oh')&&!hostile('oh','conf'),run:async()=>{const pl=st.player;
  if(pl==='oh'){const k=await ask('Prophetstown',`<p>Governor Harrison asks leave to march on Prophetstown and break Tecumseh's confederacy while Tecumseh is away in the south.</p>`,[['war','March on Prophetstown','War with the Confederacy.'],['no','Keep the peace','For now.']]);if(k!=='war')return}
  else if(pl==='conf'){await ask('Harrison marches',`<p>While Tecumseh is away recruiting in the south, Governor Harrison marches on Prophetstown with a thousand men.</p>`,[['ok','To arms','']])}
  declare('oh','conf');if(!st.armies.some(a=>a.f==='oh'&&a.n==='Harrison')){const at=allied(st.own.vincennes,'oh')?'vincennes':D.S.find(s=>st.own[s.id]==='oh').id;spawn('oh','Harrison','Army of the Northwest',at,[['reg','4th Infantry',.9],['mil','Indiana militia',.8],['cav','Kentucky dragoons',.7]])}
  say('Harrison marches up the Wabash toward Prophetstown.','oh')}},
 {id:'war1812',when:()=>after(1812,1)&&alive('gb')&&alive('us')&&!hostile('gb','us'),run:async()=>{const pl=st.player,L=leaderOf('union');
  if(pl===L){const k=await ask('War with Britain?',`<p>British warships stop American ships and press their sailors. In the west, Britain arms the nations that resist the frontier. The War Hawks in Congress want Canada.</p><p class="mut">Every state of the Union will be called to war with you.</p>`,[['war','Declare war','The Crown and its Indigenous allies.'],['no','Keep the peace','An alternative history begins.']]);if(k!=='war')return say('Congress votes against war. Peace with Britain holds, for now.',pl)}
  declare(L,leaderOf('crown'));
  for(const f of BRIT_ALLIES){if(!alive(f)||BLOC(f))continue;let join=f==='conf'?true:Math.random()<(f==='six'?.55:.75);
   if(f===pl){const k=await ask('War between the Americans and the British',`<p>The Americans have declared war on Britain. British agents bring presents and muskets, and ask you to fight with them.</p>`,[['join','Fight beside the British','War with every state of the Union.'],['no','Stay out of it','']]);join=k==='join'}
   if(join){for(const c of members('crown'))ally(c,f);declare(L,f,true)}}
  if(BLOC(pl)==='union'&&pl!==L)await ask('Congress declares war',`<p>On 18 June 1812 Congress declares war on Britain, and your state is at war with the Crown and its allies.</p><p class="mut">You can seek a separate peace from the diplomacy screen, but your state would leave the Union.</p>`,[['ok','To arms','']]);
  else if(BLOC(pl)==='crown')await ask('The Americans declare war',`<p>On 18 June 1812 the United States declares war. Britain is fighting Napoleon in Europe and can spare few troops. The defence of the colonies rests on a few regulars, the militia, and your allies.</p>`,[['ok','To arms','']]);
  say("The United States declares war on Britain. Many nations of the lakes join the British.",L)}},
 {id:'hartford',when:()=>after(1814,3)&&hostile('gb','us')&&alive('ne')&&BLOC('ne')==='union',run:async()=>{const pl=st.player;
  let chance=.3+(st.start.ne&&(countProv().ne||0)<st.start.ne?.25:0);
  if(pl===leaderOf('union')){const k=await ask('The Hartford Convention',`<p>Delegates from New England meet at Hartford. The war has ruined their trade, and some speak openly of a separate peace with Britain.</p>`,[['give','Make concessions','Costs 300 gold, and the danger passes.'],['defy','Refuse them','New England may leave the Union.']]);if(k==='give'){st.fac[pl].gold-=300;return say('Congress buys off the Hartford Convention with tariff and militia concessions.',pl)}chance+=.25}
  let go=Math.random()<chance;
  if(pl==='ne'){const k=await ask('The Hartford Convention',`<p>Your delegates at Hartford are ready to declare that New England will make its own peace with Britain.</p>`,[['leave','Leave the Union','Peace with the Crown, and a country of your own.'],['stay','Stay in the Union','']]);go=k==='leave'}
  if(!go)return say('The Hartford Convention ends in grumbling, not secession.','ne');
  leaveBloc('ne',true);for(const c of [...members('crown'),...BRIT_ALLIES])if(hostile('ne',c))makePeace('ne',c,true,true);
  st.fn.ne={name:'New England Confederation',short:'New England'};refresh();say('New England leaves the Union and makes its own peace with Britain.','ne')}},
 {id:'ghent',when:()=>after(1815,0)&&hostile('gb','us')&&st.mode==='century',run:async()=>{const pl=st.player;
  if(pl===leaderOf('union')||pl===leaderOf('crown')){const k=await ask('The Treaty of Ghent',`<p>Envoys at Ghent have agreed a peace: each side keeps what it holds. The war in Europe is over, and both sides are tired.</p>`,[['peace','Sign the peace',''],['war','Fight on','']]);if(k!=='peace')return}
  makePeace(leaderOf('union'),leaderOf('crown'),true);for(const p of st.war.slice()){const[a,b]=p.split('|');if(BLOC(a)==='union'&&BRIT_ALLIES.includes(b)||BLOC(b)==='union'&&BRIT_ALLIES.includes(a))makePeace(a,b,true,true)}
  say('The Treaty of Ghent ends the war between Britain and the United States.','gb')}},
 {id:'eriecanal',when:()=>after(1825,2)&&!canalBuilt('erie')&&!workOn('canal','erie')&&['albany','utica','canandaigua','batavia','buffalo'].every(id=>own(id,'ny')),run:async()=>{finishCanal('erie','ny');
  st.fn.ny=Object.assign(st.fn.ny||{},{sub:2});refresh();say('The Erie Canal opens from Albany to Buffalo. Grain and armies move west at a fraction of the cost.','ny')}},
 {id:'removal',when:()=>after(1830,1)&&(alive('cherokee')||alive('chickasaw'))&&alive('us'),run:async()=>{const pl=st.player;
  if(pl==='cherokee'||pl==='chickasaw'){const k=await ask('The Indian Removal Act',`<p>Congress has passed a law to move the nations of the South west of the Mississippi. Commissioners demand that you sign away your homeland.</p>`,[['resist','Refuse, and defend the land','War with Georgia or Tennessee may follow.'],['courts','Fight it in the courts','Gain research and time; the Americans may still come.']]);
   if(k==='courts'){st.fac[pl].rp+=150;st.removalT=st.year+4;return say('Your leaders take the case to the Supreme Court.',pl)}st.removalT=st.year}
  else st.removalT=st.year+(Math.random()<.5?6:8);say('Congress passes the Indian Removal Act.','us')}},
 {id:'removalwar',when:()=>st.removalT&&st.year>=st.removalT,run:async()=>{for(const[f,by]of[['cherokee','car'],['chickasaw','ky']]){if(!alive(f)||!alive(by)||hostile(by,f))continue;if(st.player===by){const k=await ask('Removal',`<p>Your legislature demands that the ${F[f].name} be removed by force.</p>`,[['war','Send the militia','War with the '+F[f].short+'.'],['no','Refuse','The pressure will not go away.']]);if(k!=='war')continue}declare(by,f)}}},
 {id:'blackhawk',when:()=>after(1832,0)&&alive('sauk')&&own('saukenuk','sauk'),run:async()=>{const by=memberFor('union','saukenuk');if(!by||hostile(by,'sauk'))return;declare('sauk',by);say("Black Hawk leads his band back across the Mississippi to Saukenuk. Militia are called out.",'sauk')}},
 {id:'rebellion',when:()=>after(1837,2)&&['sorel','chateauguay','delaware'].some(id=>BLOC(st.own[id])==='crown'),run:async()=>{const pl=st.player;
  revive('pat');st.fac.pat.gold=200;const ids=['sorel','chateauguay','delaware'].filter(id=>BLOC(st.own[id])==='crown');giveTo(ids,'pat');declare('pat',leaderOf('crown'));
  spawn('pat','Nelson','Patriotes of the Richelieu',ids.includes('sorel')?'sorel':ids[0],[['can','Patriote militia',1],['can','Patriote militia',.9],['can','Fils de la Liberté',.8]]);
  if(ids.includes('delaware'))spawn('pat','Duncombe','Rebels of the London District','delaware',[['can','Upper Canada rebels',.8],['can','Upper Canada rebels',.7]]);
  say('Rebellion! Patriotes in Lower Canada and reformers in Upper Canada take up arms for a republic.','pat');
  if(pl===leaderOf('union')){const k=await ask('Rebellion in the Canadas',`<p>Hunters' Lodges along the border want to help the Canadian rebels. Washington could look the other way, or join in.</p>`,[['help','Support the rebels','Alliance with the Republic of Canada, and war with the Crown.'],['no','Stay neutral','']]);if(k==='help'){ally(pl,'pat');declare(pl,leaderOf('crown'))}}
  else if(BLOC(pl)==='crown')await ask('Rebellion',`<p>Rebels have risen in both Canadas. Put them down before the Americans join in.</p>`,[['ok','Call out the regulars','']]);await offerSwitch('pat','Patriotes in Lower Canada and reformers in Upper Canada have declared a republic. They are few and badly armed, but the people may rise with them.')}},
 {id:'secession',when:()=>after(1861,0)&&alive('us'),run:async()=>{const S_=['VA','NC','SC','GA','TN','AL','MS'],ids=D.S.filter(s=>BLOC(st.own[s.id])==='union'&&(S_.includes(s.st)&&!['wheeling','morgantown','washington','baltimore'].includes(s.id)||['littlerock','arkpost'].includes(s.id))).map(s=>s.id);if(ids.length<3)return;
  const pl=st.player,was=new Set(ids.map(id=>st.own[id]));revive('csa');st.fac.csa.gold=1200;st.fac.csa.mp=Math.max(st.fac.csa.mp||0,1200);st.fac.csa.tech=[...st.fac.us.tech];giveTo(ids,'csa');st.home=st.home||{...st.own};st.unrest=st.unrest||{};for(const id of ids){st.home[id]='csa';st.unrest[id]=0}for(const a of st.armies.filter(x=>BLOC(x.f)==='union'&&ids.includes(x.at)))a.f='csa';
  for(const f of was)if(f!=='us'&&!D.S.some(s=>st.own[s.id]===f)&&!st.armies.some(a=>a.f===f)){if(st.hot&&st.hot.includes(f)){st.hot=st.hot.map(x=>x===f?'csa':x);if(st.fogs&&st.fogs[f])st.fogs.csa=st.fogs[f]}if(f===pl){st.player='csa';say('Your state has joined the Confederacy. You now lead the Confederate States.','csa')}kill(f)}
  declare('csa',leaderOf('union'));const at=k=>ids.includes(k)?k:ids[0];st.gx=st.gx||{};for(const[k,v]of[['richmond',900],['petersburg',400],['nashville',300],['norfolk',200]])if(ids.includes(k)){st.gx[k]=v;st.gar[k]=garBase(SI[k])}
  if(ids.includes('staunton'))spawn('csa','Jackson','Army of the Valley','staunton',[['reg','Stonewall Brigade',1],['reg','Virginia infantry',.9],['cav','Valley cavalry',.8]]);
  spawn('csa','Lee','Army of Northern Virginia',at('richmond'),[['reg','Virginia infantry',1],['reg','Virginia infantry',1],['reg','Georgia infantry',.9],['cav',"Stuart's cavalry",.9],['art','Virginia artillery',.9]]);
  spawn('csa','Johnston','Army of Tennessee',at('nashville'),[['reg','Tennessee infantry',1],['reg','Mississippi infantry',.9],['mil','Kentucky volunteers',.8],['art','Tennessee artillery',.8]]);
  if(alive('us')&&st.own.washington==='us')spawn('us','McDowell','Army of the Potomac','washington',[['reg','U.S. Regulars',1],['mil','New York volunteers',1],['mil','Pennsylvania volunteers',1],['art','U.S. Artillery',1]]);
  say('Eleven Southern states secede and form the Confederate States. Civil war begins.','csa');
  if(pl===leaderOf('crown')){const k=await ask('Civil war in America',`<p>The Southern states have left the Union. Their envoys ask for recognition, and for the Royal Navy to break the blockade of their cotton.</p>`,[['recog','Recognise the Confederacy','Alliance with the South, and war with the Union.'],['no','Stay neutral','']]);if(k==='recog'){ally(pl,'csa');declare(pl,leaderOf('union'))}}
  else if(BLOC(pl)==='union')await ask('Secession',`<p>The Southern states have left the Union. Every state still in it is at war with the Confederacy.</p>`,[['ok','Call for volunteers','']]);if(st.player!=='csa')await offerSwitch('csa','The Southern states have formed the Confederate States, with armies at Richmond and Nashville. Independence, or defeat.')}},
 {id:'fenians',when:()=>after(1866,1)&&alive('gb')&&!hostile('gb','us'),run:async()=>{revive('fen');st.fac.fen.gold=100;declare('fen',leaderOf('crown'));
  spawn('fen',"O'Neill",'Irish Republican Army','buffalo',[['reg','Fenian veterans',1],['reg','Fenian veterans',.8],['mil','Fenian volunteers',.8]]);
  spawn('fen','Spear','Fenians of Vermont','burlingtonvt',[['mil','Fenian volunteers',.9],['mil','Fenian volunteers',.7]]);say('Fenian raiders cross from Buffalo and Vermont to hold Canada hostage for Ireland.','fen');await offerSwitch('fen','Irish veterans of the Civil War mean to seize Canada and trade it for Ireland\'s freedom. You have no towns, only two small armies and a cause.')}},
 {id:'confederation',when:()=>after(1867,1)&&alive('gb')&&BLOC('gb')==='crown',run:async()=>{const pl=st.player;
  for(const f of members('crown').filter(x=>x!=='gb')){let join=Math.random()<.85;
   if(f===pl){const k=await ask('Confederation',`<p>Delegates at Charlottetown and Quebec have agreed to unite the colonies as the Dominion of Canada.</p>`,[['join','Join the Dominion','Your colony merges into Canada, and you lead the Dominion.'],['stay','Stay a separate colony','']]);join=k==='join'}
   if(!join)continue;giveTo(D.S.filter(s=>st.own[s.id]===f).map(s=>s.id),'gb',true);for(const a of st.armies)if(a.f===f)a.f='gb';for(const s of st.ships)if(s.f===f)s.f='gb';syncFleet();st.fac.gb.gold+=st.fac[f].gold;
   if(f===pl){st.player='gb'}kill(f)}
  st.fn.gb={name:'Dominion of Canada',short:'Canadian',sub:1.5};refresh();say('Confederation: the colonies unite as the Dominion of Canada.','gb')}},
]

async function treaty(from,to,ids,gold,txt){if(!alive(from)||!alive(to)||hostile(from,to))return;const pl=st.player;let yes;
 if(pl===from){const k=await ask('A treaty is offered',`<p>${esc(txt)}</p>`,[['sign','Sign',`Receive ${gold} gold.`],['refuse','Refuse','The Americans will not forget it.']]);yes=k==='sign'}
 else if(pl===to){const k=await ask('Buy land by treaty?',`<p>${esc(txt)}</p>`,[['offer','Offer the treaty',`Costs ${gold} gold. They may refuse.`],['no','Leave it','']]);if(k!=='offer')return;yes=Math.random()<Math.min(.9,.7*(.5+.5*tm(from,'sell'))*(from!=='conf'&&allied(from,'conf')?.6:1))}
 else{/* a nation will not easily sell its last lands, nor break faith with Tecumseh's confederacy */const left=D.S.filter(s=>st.own[s.id]===from).length-ids.length;yes=Math.random()<.8*tm(from,'sell')*(left<=2?.3:left<=4?.7:1)*(from!=='conf'&&allied(from,'conf')?.4:1)}
 if(yes){for(const id of ids){delete st.sn[id];delete st.sk[id]}cede(ids,from,to,gold);addGrudge(from,to,1);say(`The ${F[from].short} sign a treaty ceding ${ids.map(i=>SI[i].n).join(' and ')}.`,to)}
 else{say(`The ${F[from].short} refuse to sell their land.`,from);st.fac[to].grudge=(st.fac[to].grudge||0)+1}}
async function events(){if(st.mode!=='century')return;for(const e of EVENTS){if(st.ev.includes(e.id))continue;let ok=false;try{ok=e.when()}catch(x){}if(!ok)continue;st.ev.push(e.id);if(EVLORE[e.id])tpAdd(EVLORE[e.id].n,true);
  /* a decision this brings waits in the column of messages; the event finishes when it is answered */
  const wait=window.CAMP_AUTO||!ov||st.hot&&st.hot.length>1;QA=!wait;let p;try{p=e.run()}finally{QA=false}
  if(wait){await p;refresh();dirtyOver=true}else Promise.resolve(p).then(()=>{refresh();dirtyOver=true;if(!busy){panel();save()}},err=>console.error(err))}}

/* ---------------- end of the war, or the century ---------------- */
function score(f){const c=countProv();return(c[f]||0)*10+st.fac[f].tech.length*6+Math.round(Math.min(st.fac[f].gold,5000)/100)+Math.round(powerF(f)/20)+(st.mode==='century'?aimBonus(f)+Math.max(0,((c[f]||0)-(st.start[f]||0))*4):0)}
function checkEnd(){if(st.done)return;if(st.scn){scenarioCheck();return}const pl=st.player,ownA=id=>allied(st.own[id],pl);let msg=null,win=null;
 if(!st.armies.some(a=>a.f===pl)&&!D.S.some(s=>st.own[s.id]===pl)){const others=Object.keys(F).filter(f=>f!==pl&&f!=='free'&&alive(f)&&(D.S.some(s=>st.own[s.id]===f)));
  if(st.mode==='century'&&others.length){setTimeout(async()=>{const k=await ask('Your cause is lost',`<p>${esc(F[pl].name)} has no towns and no armies left. You can carry on the century as another power.</p>`,others.slice(0,8).map(f=>[f,F[f].name,''])) ;if(!F[k]){st.done={win:false,msg:'Your cause is lost.'};try{honSeason()}catch(e){}save();return}try{honRecord({win:false,msg:'Your cause was lost, and you carried on as another power.'})}catch(e){}st.ally0=st.ally.slice();st.player=k;st.finNow={};st.finLast=null;st.finG0=st.fac[k].gold;st.undo=null;st.fac[k].res=null;sel=null;selS=null;refresh();panel();save()},400);if(ov&&!window.CAMP_AUTO)return}msg='Your cause is lost.';win=false}
 const end=D.START[st.skey].end,over=st.year>end[0]||st.year===end[0]&&st.season>=end[1];
 if(st.mode==='war'){
  if(BLOC(pl)==='union'&&(ownA('montreal')||ownA('york')&&ownA('kingston')&&ownA('amherstburg'))){msg=ownA('montreal')?'Montreal has fallen. The Canadas are yours to take.':'York, Kingston and Amherstburg are in American hands. Upper Canada is conquered.';win=true}
  if(BLOC(pl)==='crown'&&(!ownA('montreal')||!ownA('quebec'))){msg='The heart of British North America has fallen.';win=false}
  if(pl==='conf'&&ownA('vincennes')&&ownA('ftwayne')&&ownA('prophetstown')){msg='Fort Wayne and Vincennes are taken. The frontier is pushed back to the Ohio.';win=true}
  if(pl==='conf'&&!ownA('prophetstown')&&!st.armies.some(a=>a.f==='conf'&&a.n==='Tecumseh')){msg='Prophetstown is lost and Tecumseh is gone.';win=false}
  if(!msg&&over){const c=countProv(),me=Object.entries(c).filter(([f])=>allied(f,pl)).reduce((t,[,n])=>t+n,0),was=Object.entries(st.start).filter(([f])=>allied(f,pl)).reduce((t,[,n])=>t+n,0),ap=aimProg(pl),met=ap&&(ap.done||st.aims&&st.aims[pl]);
   win=!!met||me>was;msg=`Peace is signed at Ghent. ${ap?`Your war aim, ${ap.A.n}: ${met?'achieved':'not achieved'} (${ap.have.length} of ${ap.t.length}). `:''}Your side holds ${me} regions, against ${was} when the campaign began.`}}
 else if(!msg&&over){const rank=Object.keys(F).filter(f=>alive(f)&&f!=='free').map(f=>[f,score(f)]).sort((a,b)=>b[1]-a[1]);const i=rank.findIndex(r=>r[0]===pl),ap=aimProg(pl),aimed=ap&&(ap.done||st.aims&&st.aims[pl]);
  win=i===0||!!aimed;msg=`${aimed?`Your great aim, ${ap.A.n}, is met. `:''}The century ends. ${rank.slice(0,5).map(([f,s],k)=>`${k+1}. ${F[f].name} (${s})`).join(', ')}. You finish ${i+1}${(i+1)%100>10&&(i+1)%100<14?'th':['th','st','nd','rd'][(i+1)%10]||'th'}.`}
 if(msg){st.done={win,msg};const dn=st.done;save();setTimeout(()=>showEnding(win,msg).then(()=>{dn.ack=1;save()}),400)}}
