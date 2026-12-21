
/* ---------- great aims: what victory means for each nation ---------- */
const AIMS={
 us:{k:'take',ally:1,n:'A Continental Union',d:'With your Union partners, hold Washington, Richmond, Baltimore, Pittsburgh, Detroit and St. Louis. While the Confederacy fights on, Richmond counts only once it has been held for four seasons.',t:['washington','richmond','baltimore','pittsburgh','detroit','stlouis']},
 ny:{k:'take',n:'The Empire State',d:'Hold New York, Albany, Buffalo, Oswego and Sackets Harbor, and take Kingston across the lake.',t:['newyork','albany','buffalo','oswego','sackets','kingston']},
 pa:{k:'take',n:'Lake Erie and the Forks',d:'Hold Philadelphia, Pittsburgh and Presque Isle, and take Cleveland and Detroit.',t:['philadelphia','pittsburgh','presqueisle','cleveland','detroit']},
 ne:{k:'take',n:'New England Triumphant',d:'Hold Boston, Portland, Castine and Eastport, and take Saint John.',t:['boston','portland','castine','eastport','saintjohn']},
 car:{k:'take',n:'The Western Lands',d:'Hold Raleigh, Columbia and Athens, and take Huntsville and Chota.',t:['raleigh','columbia','athens','huntsville','chota']},
 oh:{k:'take',n:'The Old Northwest',d:'Hold Cincinnati and Vincennes, and take Detroit, Fort Wayne and Prophetstown.',t:['cincinnati','vincennes','detroit','ftwayne','prophetstown']},
 ky:{k:'take',n:'Masters of the Rivers',d:'Hold Louisville, Lexington and Nashville, and take St. Louis and Fort Pickering.',t:['louisville','lexington','nashville','stlouis','memphis']},
 mo:{k:'take',n:'Gateway of the West',d:'Hold St. Louis, and take Peoria, Saukenuk and Prairie du Chien.',t:['stlouis','peoria','saukenuk','prairie']},
 gb:{k:'take',ally:1,n:'Command of the Lakes',d:'With the Crown, hold York, Kingston, Detroit, Mackinac and Fort Niagara.',t:['york','kingston','detroit','mackinac','ftniagara']},
 lc:{k:'take',n:'The Champlain Gateway',d:'Hold Montreal and Quebec, and take Plattsburgh, Burlington and Ogdensburg.',t:['montreal','quebec','plattsburgh','burlingtonvt','ogdensburg']},
 mar:{k:'take',n:'The Atlantic Shore',d:'Hold Halifax and take Castine, Portland and Eastport in Maine.',t:['halifax','castine','portland','eastport']},
 conf:{k:'take',ally:1,n:'A Homeland North of the Ohio',d:'With your allies, hold Prophetstown, Fort Wayne, Vincennes, Greenville and Detroit.',t:['prophetstown','ftwayne','vincennes','greenville','detroit']},
 miami:{k:'take',n:'The Wabash and the Maumee',d:'Hold Kekionga, Fort Wayne, Prophetstown, Vincennes and Fort Harrison.',t:['kekionga','ftwayne','prophetstown','vincennes','ftharrison']},
 lenape:{k:'keep',n:'A Home That Lasts',d:'Still hold Moraviantown, Anderson\'s Town, Muncie Town, White River and Goshen in 1900.',t:['moraviantown','andersontown','muncietown','whiteriver','goshen']},
 wyandot:{k:'take',n:'The Council Fire Rekindled',d:'Hold Brownstown, Upper Sandusky, Lower Sandusky, Detroit and Frenchtown.',t:['brownstown','uppersandusky','ftstephenson','detroit','frenchtown']},
 odawa:{k:'take',n:'The Straits',d:'Hold L\'Arbre Croche, Grand Traverse, Manistee and Mackinac.',t:['arbrecroche','grandtraverse','manistee','mackinac']},
 ojibwe:{k:'keep',n:'The Upper Lakes',d:'Still hold Saginaw, La Pointe, L\'Anse and Michipicoten, and take Sault Ste. Marie, by 1900.',t:['saginaw','lapointe','lanse','michipicoten','sault']},
 miss:{k:'keep',n:'The North Shore',d:'Still hold the Credit, Saugeen, Rice Lake, Lake Simcoe and the Huron Tract in 1900.',t:['credit','saugeen','ricelake','simcoe','huron_tract']},
 pota:{k:'take',n:'Between the Lakes and the Prairie',d:'Hold Chicagou, St. Joseph, Milwaukee, the Kankakee and Peoria.',t:['fortdearborn','stjoseph','milwaukee','kankakee','peoria']},
 sauk:{k:'take',n:'The Rock River Forever',d:'Hold Saukenuk, the Rock River, Prairie du Chien and St. Louis.',t:['saukenuk','rockriver','prairie','stlouis']},
 six:{k:'keep',n:'The Longhouse Endures',d:'Still hold the Grand River, Onondaga, Oneida, Buffalo Creek, Allegany and Tyendinaga in 1900.',t:['grandriver','onondaga','oneida','buffalocreek','allegany','tyendinaga']},
 cherokee:{k:'keep',n:'The Cherokee Nation',d:'Still hold Chota, Oostanaula, Wills Town, Etowah and Qualla Town in 1900.',t:['chota','oostanaula','willstown','etowah','quallatown']},
 chickasaw:{k:'keep',n:'The Chickasaw Bluffs',d:'Still hold the Chickasaw towns, Colbert\'s, Fort Pickering, Tombigbee and the Hatchie in 1900.',t:['chickasaw','colbert','memphis','tombigbee','hatchie']},
 spain:{k:'keep',n:'Hold Louisiana',d:'Still hold St. Louis, New Madrid, Ste. Genevieve and Arkansas Post in 1900.',t:['stlouis','newmadrid','stegenevieve','arkpost']},
 csa:{k:'take',n:'Southern Independence',d:'Hold Richmond, Washington and Baltimore, or win recognition abroad by surviving four years of war with most of your towns.',t:['richmond','washington','baltimore'],recog:1},
 pat:{k:'take',n:'A Canadian Republic',d:'Hold Montreal, Quebec and Trois-Rivières.',t:['montreal','quebec','troisrivieres']},
 fen:{k:'any',n:'Canada Held Hostage',d:'Take and hold any one Canadian city: York, Kingston, Fort George, Prescott, Montreal or Quebec.',t:['york','kingston','ftgeorge','prescott','montreal','quebec']}};
const ordN=n=>{const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])};
const WAR12={
 us:{k:'take',ally:1,n:'Conquer Upper Canada',d:'With your Union partners, hold York, Kingston and Amherstburg.',t:['york','kingston','amherstburg']},
 ny:{k:'take',n:'Kingston and the St. Lawrence',d:'Take Kingston and Prescott and cut the Canadas in two.',t:['kingston','prescott']},
 pa:{k:'take',n:'Command of Lake Erie',d:'Take Amherstburg and Detroit.',t:['amherstburg','detroit']},
 ne:{k:'keep',n:'Keep New England Out of It',d:'Lose none of your towns before the peace.',t:'home'},
 car:{k:'keep',n:'Hold the South',d:'Lose none of your towns before the peace.',t:'home'},
 oh:{k:'take',n:'Retake Detroit',d:'Hold Detroit, Frenchtown and Amherstburg.',t:['detroit','frenchtown','amherstburg']},
 ky:{k:'take',n:'Remember the Raisin',d:'Take Amherstburg and Moraviantown on the Thames.',t:['amherstburg','moraviantown']},
 mo:{k:'take',n:'The Upper Mississippi',d:'Take Prairie du Chien and Saukenuk.',t:['prairie','saukenuk']},
 gb:{k:'keep',ally:1,n:'Keep Canada',d:'At the peace, the Crown still holds York, Kingston, Fort George, Montreal and Quebec.',t:['york','kingston','ftgeorge','montreal','quebec']},
 lc:{k:'keep',n:'Hold the St. Lawrence',d:'At the peace you still hold Montreal, Quebec and Châteauguay.',t:['montreal','quebec','chateauguay']},
 mar:{k:'take',n:'Occupy Maine',d:'Take Castine and Eastport, as the British did in 1814.',t:['castine','eastport']},
 conf:{k:'take',ally:1,n:'Push Back to the Ohio',d:'With your allies, hold Vincennes, Fort Wayne and Prophetstown.',t:['vincennes','ftwayne','prophetstown']}};
/* later starts: the old aims of these three are already in their hands in 1837, so they look across the border instead */
const AIMS_LATE={us:{k:'take',ally:1,n:'The Northern Question',d:'With your Union partners, hold Washington, Richmond, Baltimore and Detroit, and take Kingston and Montreal.',t:['washington','richmond','baltimore','detroit','kingston','montreal']},
 oh:{k:'take',n:'The Lakes Frontier',d:'Hold Cincinnati, Cleveland and Detroit, and take Amherstburg, Moraviantown and Oxford in Upper Canada.',t:['cincinnati','cleveland','detroit','amherstburg','moraviantown','oxford']},
 mo:{k:'take',n:'The Upper Mississippi',d:'Hold St. Louis and Prairie du Chien, and take Fort Dearborn, Milwaukee and La Pointe.',t:['stlouis','prairie','fortdearborn','milwaukee','lapointe']}};
/* the Union's old aim stays for 1861, where secession takes Richmond away and it must be won back; Ohio and Missouri hold theirs from 1837 on */
const aimLate=f=>!!st&&st.mode==='century'&&(f==='us'?st.skey!=='1861':+(st.skey||1800)>=1837);
const aimOf=f=>st&&st.mode!=='war'&&AIMS_LATE[f]&&aimLate(f)?AIMS_LATE[f]:st&&st.mode==='war'?(WAR12[f]||(F[f]&&F[f].troops==='ind'?{k:'keep',n:'Hold Your Homeland',d:'At the peace you still hold every town you held when the war began.',t:'home'}:null)):AIMS[f];
const MILES=[[1840,.4,'Well begun'],[1870,.6,'The aim within reach']];
const HOLD_FOR={richmond:4};/* a capital must be held this many turns before it counts, while its nation is still in the field */
const heldFor=id=>st.turn-((st.ht&&st.ht[id])??-99);
const capWait=(id,owner)=>HOLD_FOR[id]&&owner!=='csa'&&alive('csa')&&heldFor(id)<HOLD_FOR[id]?HOLD_FOR[id]-heldFor(id):0;
function aimProg(f){const A=aimOf(f);if(!A)return null;const ok0=id=>SI[id]&&(A.ally?allied(st.own[id],f):st.own[id]===f),ok=id=>ok0(id)&&!capWait(id,st.own[id]);const t=(A.t==='home'?Object.keys(st.home||{}).filter(id=>st.home[id]===f):A.t).filter(id=>SI[id]);const have=t.filter(ok);const wait=t.filter(id=>ok0(id)&&capWait(id,st.own[id]));return{A,t,have,wait,done:t.length>0&&(A.k==='any'?have.length>0:have.length===t.length)}}
function checkAims(){st.aims=st.aims||{};st.ms=st.ms||{};
 if(st.mode==='century'){/* the Confederacy: recognition by surviving */if(alive('csa')&&D.S.some(s=>st.own[s.id]==='csa')){const n=D.S.filter(s=>st.own[s.id]==='csa').length;if(!st.csa0)st.csa0={y:st.year,n};else if(!st.aims.csa&&st.year-st.csa0.y>=4&&n>=st.csa0.n*.8){st.aims.csa=st.year;say('Britain and France recognise the Confederate States.','csa');tpAdd('Britain and France recognise the Confederate States',true);if(st.player==='csa'&&!st.done&&!st.scn){st.done={win:true,msg:`Recognised abroad in ${st.year}: the Confederate States have won their independence.`};save();const dn=st.done;setTimeout(()=>showEnding(true,dn.msg,'Southern independence').then(()=>{dn.ack=1;save()}),400)}}}
  /* milestones along the way */for(const[yr,fr,nm]of MILES){if(st.year<yr||st.ms[yr])continue;if(yr<=((D.START[st.skey]||{}).year||1800)){st.ms[yr]={};continue}/* a milestone from before this campaign began is not counted */st.ms[yr]={};for(const f in F){if(!alive(f)||f==='free'||!AIMS[f])continue;const p=aimProg(f),ok=p.A.k==='keep'?p.done:p.A.k==='any'?p.done:p.have.length>=Math.ceil(p.t.length*fr);st.ms[yr][f]=ok?1:0;if(ok)st.fac[f].gold+=400;
    if(f===st.player)say(ok?`Milestone ${yr}, ${nm}: met. Your standing rises and the treasury gains 400 gold.`:`Milestone ${yr}, ${nm}: missed. ${p.have.length} of ${p.t.length} towns of your aim held.`,f)}}}
 if(!st.aim0){st.aim0={};for(const f in F){const p=alive(f)&&aimProg(f);if(p&&p.done)st.aim0[f]=1}}
 for(const f in F){if(!alive(f)||st.aims[f]||(st.mode==='century'&&st.year<1803))continue;const p=aimProg(f);if(p&&!p.done&&st.aim0[f])delete st.aim0[f];if(!p||!(p.A.k==='take'||p.A.k==='any')||!p.done||st.aim0[f])continue;st.aims[f]=st.year;
  say(`The ${F[f].short} achieve their great aim: ${p.A.n}.`,f);
  if(f===st.player||allied(f,st.player))tpAdd(`The ${F[f].short} achieve their great aim: ${p.A.n}`,true);
  if(f===st.player&&!st.done&&!st.scn){st.done={win:true,msg:`${p.A.n}, achieved in ${st.year}. A decisive victory for ${F[f].name}. You can carry on the century from here: the rest of the world goes on.`};save();const dn=st.done;setTimeout(()=>showEnding(true,dn.msg,p.A.n).then(()=>{dn.ack=1;save()}),400)}}}
const aimBonus=f=>{if(!aimOf(f))return 0;const ms=Object.values(st.ms||{}).reduce((t,m)=>t+(m[f]?25:0),0);if(st.aims&&st.aims[f])return 80+ms;const p=aimProg(f);return ms+(p.A.k==='keep'&&p.done?60:Math.round(30*p.have.length/Math.max(1,p.t.length)))};
function showNation(){st.guide=st.guide||{};st.guide.nation=1;tutMark('nat');const f=st.player,N=NAT[f],p=aimProg(f),rank=Object.keys(F).filter(x=>alive(x)&&x!=='free').map(x=>[x,score(x)]).sort((a,b)=>b[1]-a[1]).slice(0,10),me=rank.findIndex(r=>r[0]===f);
 ov.hidden=false;ov.innerHTML=`<div class="mbox" style="width:min(720px,100%);max-height:calc(100% - 20px);overflow:auto"><h2>${esc(F[f].name)}</h2>
 ${N?`<h3>${esc(N.n)}</h3><p>${esc(N.d)}</p>${(SG=>`<p><b>Signature troops: ${esc(SG.n)}.</b> ${esc(SG.d)} They replace your ${esc(U[SG.t]?U[SG.t].n.toLowerCase():SG.t)} and fight ${Math.round((SG.p-1)*100)}% better.</p>`)(sigOf(f)||N.sig)}`:''}
 ${politicsHTML(f)}
 ${typeof houseHTML==='function'?houseHTML(f)+infHTML(f):''}
 ${p?`<h3>Great aim: ${esc(p.A.n)}</h3><p>${esc(p.A.d)} ${p.A.k==='take'||p.A.k==='any'?'Hold them at the end of a season and the war is won outright.':st.mode==='war'?'Hold them all when peace is signed to win.':'Hold them all when the century ends to win, whatever your rank.'}</p>
  <div style="display:flex;flex-wrap:wrap;gap:6px">${p.t.length>12?`<span class="mut">${p.have.length} of ${p.t.length} held:</span>`:''}${p.t.slice(0,12).map(id=>`<span style="padding:3px 9px;border-radius:12px;border:1px solid #5a5040;background:${p.have.includes(id)?'#2f4a2a':'#3a2d24'}">${p.have.includes(id)?'✓':'○'} ${esc(SI[id].n)}${p.wait&&p.wait.includes(id)?` <span class="mut">(held ${heldFor(id)} of ${HOLD_FOR[id]} seasons)</span>`:''}${!p.have.includes(id)&&!(p.wait&&p.wait.includes(id))&&st.own[id]?` <span class="mut">(${esc(F[st.own[id]].short)})</span>`:''}</span>`).join('')}</div>
  ${st.aims&&st.aims[f]?`<p style="color:#9cc48a">Achieved in ${st.aims[f]}.</p>`:''}${st.mode==='century'?`<p class="mut" style="margin-top:8px">Milestones: ${MILES.map(([yr,fr,nm])=>`${yr}, ${nm.toLowerCase()} (${p.A.k==='take'?Math.ceil(p.t.length*fr)+' of '+p.t.length+' towns':'all towns held'})${st.ms&&st.ms[yr]?(st.ms[yr][f]?' ✓ met':' ✗ missed'):''}`).join('; ')}. Each one met brings 400 gold and raises your standing.</p>`:''}`:''}
 <h3>How the century is won</h3><p class="mut">Achieve your great aim for a decisive victory. Otherwise the century ends in 1900, and you win if you have met your aim or stand first in the standings. Standings count regions, research, treasury and armies, with a bonus for progress towards each nation's aim, so a small nation that holds its ground can rank above a large one that does not.</p>
 ${st.mode==='century'?`<h3>Standings</h3><ol style="margin:0;padding-left:20px">${rank.map(([x,s])=>`<li${x===f?' style="font-weight:700"':''}>${esc(F[x].name)} · ${s}${st.aims&&st.aims[x]?' · aim achieved':''}</li>`).join('')}</ol>${me<0?'':`<p class="mut">You stand ${ordN(me+1)}.</p>`}`:`<h3>This war</h3><p class="mut">The war ends with peace at Ghent in 1815: you win if your side holds more regions than when it began, or sooner by taking or holding the key cities.</p>`}
 <div class="pick" style="margin-top:12px">${(st.hist||[]).length>1?'<button data-k="hist">How it unfolded: replay the map so far</button>':''}<button data-k="close">Close</button></div></div>`;
 ov.querySelector('[data-k="close"]').onclick=()=>{ov.hidden=true;ov.innerHTML='';panel()};{const h=ov.querySelector('[data-k="hist"]');if(h)h.onclick=showHistory}}
/* ---------- the guide: a first-turns checklist, then an advisor who points at the next decision ---------- */
const GUIDE=[['res','Choose something to research','Research makes your troops, towns and ships better. Open Research and pick one.'],
 ['build','Build or upgrade in a town','Click one of your towns, then Buildings and taxes: queue buildings, set the tax rate, and see what makes the town grow.'],
 ['train','Train a unit','In the same town panel, train troops. They join an army there in a season or two.'],
 ['march','March an army','Click an army, then click a town or any open ground. The shaded area is how far it reaches this season. Keep it within reach of friendly towns, or it will go hungry.'],
 ['nation','Look at your great aim','The Nation button shows what victory means for you and how close you are.'],
 ['end','End the season','When you are ready, end the season. Everyone else moves, battles are fought, and the year turns.']];
const guideOff=()=>{try{return localStorage.getItem('gl_guide_off')==='1'}catch(e){return false}};
function guideDone(k){const pl=st.player,g=st.guide||{};if(g[k])return true;
 if(k==='res')return!!st.fac[pl].res||st.fac[pl].tech.length>(st.tech0||0);if(k==='build')return st.bq.some(q=>q.f===pl);if(k==='train')return st.train.some(q=>q.f===pl);if(k==='end')return st.turn>1;return false}
function advice(){fogUpdate();const prevV=AIV;AIV=fogOn()?fogVis:null;try{return advice0()}finally{AIV=prevV}}
function advice0(){const pl=st.player,g=st.fac[pl],out=[],mine=D.S.filter(s=>st.own[s.id]===pl),add=(p,t,act)=>out.push({p,t,act});
 if(!g.res&&D.TECH.some(t=>techOpen(pl,t)))add(9,'Nothing is being researched. Choose a technology.',()=>showResearch());
 for(const s of mine){if(st.siege[s.id])add(10,`${s.n} is under siege. Relieve it or it will starve.`,()=>selectS(s.id))}
 {const thr=[];for(const s of mine){const th=threatTo(pl,s.id);if(!th||st.siege[s.id])continue;const have=garPow(s.id)+st.armies.filter(b=>b.f===pl&&b.at===s.id).reduce((t,b)=>t+powerA(b),0);if(have<th*.8)thr.push(s)}thr.sort((a,b)=>(b.t||0)-(a.t||0));
  if(thr.length)add(8,thr.length===1?`An enemy army is close to ${thr[0].n}, and its defenders are outnumbered.`:`Enemy armies outnumber the defenders of ${thr.slice(0,3).map(s=>s.n).join(', ')}${thr.length>3?` and ${thr.length-3} more`:''}.`,()=>selectS(thr[0].id))}
 for(const a of st.armies.filter(a=>a.f===pl)){const sp=supplyOf(a);if(sp.k==='cut')add(st.season>=2?8:6,`${a.n}'s army is out of supply at ${SI[a.at].n}${st.season===2?' and winter is coming':''}. Pull it back toward a friendly town.`,()=>selectA(a));if(gen(a).w)continue}
 for(const s of mine){const u=unr(s.id);if(u>=65&&!st.armies.some(a=>a.f===pl&&a.at===s.id))add(7,`${s.n} is close to revolt (unrest ${u}). Station an army there.`,()=>selectS(s.id))}
 for(const s of mine){const b=blockBy(s.id);if(b){add(4,`The ${F[b.by].short} squadron is blockading your ports on ${theL(b.l)}. Warships would break it.`,()=>selectS(s.id));break}}
 /* new troops unlocked */st.seenU=st.seenU||{};
 const shown=new Set();for(const s of mine){for(const o of trainable(pl,s)){if(o.why)continue;if(st.seenU[o.t]==null)st.seenU[o.t]=st.turn<=1?1:st.turn+3;const v=st.seenU[o.t];if(v===1||st.turn>=v||shown.has(o.t))continue;shown.add(o.t);const sg=sigOf(pl),nm=sg&&sg.t===o.t?sg.n:U[o.t].n;add(6,`${s.n} can train ${nm} now.`,()=>{st.seenU[o.t]=1;selectS(s.id)})}}
 /* money in the bank and nothing building */
 if(g.gold>=350&&!st.bq.some(q=>q.f===pl)){let best=null,bv=0;for(const s of mine)for(const b of['mkt','farm','bar','wks','church','road']){if(canBuild(pl,s.id,b))continue;const v=(b==='mkt'?3:b==='farm'?2.2:b==='bar'?1.6:b==='church'&&unr(s.id)>=15?3:1.4)*(1+(s.t||0)*.4);if(v>bv){bv=v;best=[s,b]}}
  if(best)add(5,`You have ${g.gold} gold. ${bName(pl,best[1],qLv(best[0].id,best[1])+1,best[0].id)} at ${best[0].n} would pay for itself.`,()=>selectS(best[0].id))}
 if(g.gold>=500&&!st.train.some(q=>q.f===pl)&&atWar(pl)){const s=mine.find(s=>trainable(pl,s).some(o=>!o.why));if(s)add(5,`At war with ${g.gold} gold and no one in training. ${s.n} can raise troops.`,()=>selectS(s.id))}
 if(ww(pl)>=60&&atWar(pl))add(6,`Your people are weary of war (${ww(pl)}): income is down and the towns are restless. Peace would let them recover.`,()=>showNation());
 if(!worksOf(pl).length){const cn=CANALS.find(c=>!whyNoCanal(pl,c)&&g.gold>=c.c+150);if(cn)add(4,`You hold the whole route of the ${cn.n}. Digging it would bring trade to ${cn.p.length} towns.`,()=>selectS(cn.p.find(id=>st.own[id]===pl)));
  else if(has(pl,'railways')){let best=null,bv=0;for(let r=0;r<D.R.length;r++){const R=D.R[r];if(st.own[R.a]!==pl||st.own[R.b]!==pl||whyNoRail(pl,r)||g.gold<railCost(r)+200)continue;const v=SI[R.a].t+SI[R.b].t-R.mi/200;if(v>bv){bv=v;best=r}}if(best!=null)add(4,`A railway from ${SI[D.R[best].a].n} to ${SI[D.R[best].b].n} would speed your armies and bring trade (${railCost(best)} gold).`,()=>selectS(D.R[best].a))}}
 for(const s of mine){if(bmax(s,'hall')&&!canBuild(pl,s.id,'hall')){const ty=STYPE(s);add(4,`${s.n} has people enough to become a ${LVN[ty][lvOf(s.id)].toLowerCase()}: build its ${bName(pl,'hall',qLv(s.id,'hall')+1,s.id).toLowerCase()}.`,()=>openSettle(s.id));break}}
 const ap=aimProg(pl);if(ap&&ap.A.k!=='keep'&&!ap.done&&st.mode==='century'){const miss=ap.t.filter(id=>!ap.have.includes(id));if(miss.length)add(2,`Great aim, ${ap.A.n}: ${ap.have.length} of ${ap.t.length} held. Still needed: ${miss.slice(0,3).map(id=>SI[id].n).join(', ')}${miss.length>3?'…':''}.`,()=>showNation())}
 agAdvice(add);
 /* the newer systems: sickness, trade goods, equipment, mercenaries, reputation */
 for(const s of mine)if(sickT(s.id)&&!(st.quarT&&st.quarT[s.id])){add(7,`Cholera at ${s.n}. Close the roads into it to stop it spreading, at the cost of its trade.`,()=>selectS(s.id));break}
 {const a=st.armies.find(b=>b.f===pl&&b.sick&&!hasF(b,'surgeon'));if(a)add(6,`Sickness is thinning ${a.n}'s army. Keep it out of sick towns; a surgeon on the staff would halve the deaths.`,()=>selectA(a))}
 {const idle=agOf(pl).find(g=>g.t==='trd'&&!g.fld&&st.own[g.at]===pl&&!goodOf(g.at)&&!(g.path&&g.path.length));if(idle){const gs=mine.filter(s=>goodOf(s.id)&&!agHere(s.id).some(x=>x.t==='trd'&&x.f===pl)).sort((a,b)=>goodV(goodOf(b.id))-goodV(goodOf(a.id)));if(gs[0])add(4,`${agTitle(idle)} is idle. The ${GOODS[goodOf(gs[0].id)].n.toLowerCase()} at ${gs[0].n} would bring in about ${Math.round(goodV(goodOf(gs[0].id))*.7)} gold a season.`,()=>focusAg(idle))}}
 {const shop=mine.find(s=>bl(s.id,'wks')>=2&&!st.siege[s.id]);if(shop){const a=st.armies.find(b=>b.f===pl&&b.at!==shop.id&&b.u.some(u=>eqKind(u.t)==='foot'&&!(u.eq||[]).includes('musk'))&&!st.armies.some(x=>hostile(x.f,pl)&&ADJ[b.at].some(e=>e.to===x.at)));if(a)add(3,`The ironworks at ${shop.n} can issue better muskets. Rest ${a.n}'s infantry there for a season.`,()=>selectS(shop.id))}}
 if(atWar(pl)&&g.gold>500){const a=st.armies.find(b=>b.f===pl&&b.u.length<11&&mercsAt(b).some(o=>o.left>0&&o.c<g.gold-200));if(a){const o=mercsAt(a).find(o=>o.left>0);add(3,`${o.n} can be hired at ${SI[a.at].n} for ${o.c} gold, and would join ${a.n}'s army at once.`,()=>selectA(a))}}
 if(infOf(pl)>=4)add(5,`Your name is ${infName(pl).toLowerCase()} after the towns your armies have sacked. Enemies are slower to make peace until it fades.`,()=>showNation());
 return out.sort((a,b)=>b.p-a.p).slice(0,5)}
let advActs=[];
/* the advisor who speaks in the corner, as in Medieval II: a secretary of state, a governor's secretary, or an elder of the council */
const advisorTitle=f=>F[f].troops==='ind'?'An elder of the council':BLOC(f)==='crown'||['gb','lc','mar'].includes(f)?"The governor's secretary":'Your secretary of state';
const advisorName=f=>'advisor|'+f;
let advTexts=[];
function advisorHTML(){if(!st)return'';const pl=st.player;advActs=[];let h='';
 if(!tutOn()&&!guideOff()&&!(st.guide&&st.guide.off)){const steps=GUIDE.map(([k,t,d])=>({k,t,d,ok:guideDone(k)}));if(steps.some(s=>!s.ok)){const nx=steps.find(s=>!s.ok);
  h+=`<div class="guide"><div style="display:flex;justify-content:space-between;align-items:center"><b>Getting started</b><button class="lk" data-gd="off">Hide</button></div>${steps.map(s=>`<div class="gstep${s.ok?' ok':''}${s===nx?' nx':''}">${s.ok?'✓':'○'} ${esc(s.t)}</div>`).join('')}<p class="mut" style="font-size:12px;margin:4px 0 0">${esc(nx.d)}</p></div>`}}
 if(typeof misHTML==='function')h+=misHTML()+ctaHTML();
 const adv=advice();advTexts=adv.map(a=>a.t);if(adv.length){const items=adv.map((a,i)=>{advActs[i]=a.act;return`<button class="adv" data-adv="${i}">${esc(a.t)}</button>`}).join('');
  h+=window.TW?`<div class="advbox"><div class="advp">${portrait(advisorName(pl),pl,74,st.year)}<span>${esc(advisorTitle(pl))}</span><button class="advhear" data-advhear title="Hear your advisor read this aloud">Hear</button></div><div class="advs">${items}</div></div>`:`<h3 style="margin-top:6px">Advisor</h3>${items}`}
 return h}
function wireAdvisor(RP){{const hb=RP.querySelector('[data-advhear]');if(hb)hb.onclick=e=>{e.stopPropagation();if(window.TW)TW.say((F[st.player].troops==='ind'?'Hear me. ':'If I may advise you. ')+advTexts.slice(0,4).join(' '),'buttery')}}RP.querySelectorAll('[data-adv]').forEach(b=>b.onclick=()=>{const f=advActs[+b.dataset.adv];if(f)f();panel()});const off=RP.querySelector('[data-gd="off"]');if(off)off.onclick=()=>{st.guide=st.guide||{};st.guide.off=1;save();panel()}}
const selectS=id=>{selS=id;sel=null;cam.x=POS[id][0];cam.y=POS[id][1];need=true;panel()},selectA=a=>{sel=a;selS=null;cam.x=POS[a.at][0];cam.y=POS[a.at][1];need=true;panel()};
/* ---------- playtest notes: what a tester did, so balance can be judged from real play ---------- */
function ptLog(k,o){if(!st)return;const p=st.pt=st.pt||{ev:[],t0:Date.now(),play:0,last:Date.now()};p.ev.push({turn:st.turn,y:st.year,k,...o});if(p.ev.length>500)p.ev.splice(0,p.ev.length-500)}
function ptTick(){if(!st)return;const p=st.pt=st.pt||{ev:[],t0:Date.now(),play:0,last:Date.now()},now=Date.now();p.play+=Math.min(600000,now-(p.last||now));p.last=now}
addEventListener('error',e=>{try{if(st)ptLog('error',{m:String(e.message||e).slice(0,200),src:String(e.filename||'').split('/').pop()+':'+e.lineno})}catch(_){}});
function ptReport(){const p=st.pt||{ev:[]},E=p.ev,pl=st.player,cnt=k=>E.filter(e=>e.k===k);const bat=cnt('battle'),res=cnt('result');
 const by=ch=>bat.filter(b=>b.choice===ch).length,rw=f=>{const r=res.filter(f);return r.length?`${r.filter(x=>x.win).length} of ${r.length} won`:'none'};
 const ap=aimProg(pl),c=countProv();const lines=[`GREAT LAKES 1800-1900: PLAYTEST NOTES`,`Saved ${new Date().toLocaleString()}`,``,
  `Faction: ${F[pl].name} (${pl}) · ${st.mode==='war'?'War of 1812':'Century campaign'} · difficulty ${['easy','normal','hard'][dif()]}`,
  `Reached: ${st.mode==='war'?SEAS[st.season]+' ':''}${st.year}, turn ${st.turn} · about ${Math.round((p.play||0)/60000)} minutes of play`,
  `Regions: ${c[pl]||0} now, ${st.start[pl]||0} at the start · treasury ${st.fac[pl].gold} · ${st.fac[pl].tech.length} technologies`,
  ap?`Aim: ${ap.A.n}, ${ap.have.length} of ${ap.t.length}${st.aims&&st.aims[pl]?', achieved in '+st.aims[pl]:''}`:'',
  ``,`BATTLES`,`Choices: fought in 3D ${by('field')}, auto-resolved ${by('auto')}, called off ${by('withdraw')}, fell back ${by('fallback')}`,
  `Results: fought ${rw(r=>r.how==='field')}; auto-resolved ${rw(r=>r.how==='auto')}; attacking ${rw(r=>r.att)}; defending ${rw(r=>!r.att)}`,
  `Odds taken when attacking (your strength ÷ theirs): ${bat.filter(b=>b.att).map(b=>b.odds).join(', ')||'none'}`,
  `Naval: ${cnt('naval').map(n=>n.choice).join(', ')||'none'}`,
  ``,`ERRORS`,...(cnt('error').length?cnt('error').map(e=>`turn ${e.turn}: ${e.m} (${e.src})`):['none recorded']),
  ``,`TIMELINE (last 60 events)`,...E.slice(-60).map(e=>`t${e.turn} ${e.y} ${e.k} ${Object.entries(e).filter(([k])=>!['turn','y','k'].includes(k)).map(([k,v])=>k+'='+v).join(' ')}`)];
 return lines.filter(x=>x!==undefined).join('\n')}
function ptDownload(){const blob=new Blob([ptReport()],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`playtest-${st.player}-${st.year}.txt`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
/* ---------- saved games: named slots in the browser, and save files to keep anywhere ---------- */
const NSLOT=10,slotKey=i=>'gl_slot_'+i;
function slotInfo(i){try{const s=JSON.parse(localStorage.getItem(slotKey(i))||'null');return s&&s.st?s:null}catch(e){return null}}
const GONE={queenston:'ftgeorge',lewiston:'ftniagara'};/* towns folded into a neighbour when the Niagara regions were enlarged */
function regone(o){if(typeof o==='string')return GONE[o]||o;if(Array.isArray(o))return o.map(regone);if(o&&typeof o==='object'){for(const k of Object.keys(o)){if(GONE[k]){delete o[k];continue}o[k]=regone(o[k])}}return o}
function migrate(s){/* bring an older save up to date */s=regone(s);st=s;if(!st.skey||!D.START[st.skey])st.skey=st.mode==='century'?'1800':'1812';refresh();seedRails();if(!st.hist){st.hist=[];histRec()}if(!st.fog){st.fog={exp:{},mem:{}}}fogKey='';if(!st.ships)initShips();if(!st.home){st.home={...st.own};st.unrest={};st.hy={}}settleMigrate();markSig();return st}
function sumOf(s){const f=s.player;return`${(s.fn&&s.fn[f]&&s.fn[f].name)||(F[f]&&F[f].name0)||f} · ${s.mode==='war'?SEAS[s.season]+' '+s.year:s.year} · turn ${s.turn}`}
function loadState(s,from){if(!s||s.v!==3||!s.own||!s.fac){alert0('That file is not a saved game from this campaign.');return false}migrate(JSON.parse(JSON.stringify(s)));save();ov.hidden=true;ov.innerHTML='';dirtyOver=true;sel=null;selS=null;focusStart();panel();say(`Game loaded${from?' from '+from:''}.`,st.player);return true}
function dlJSON(name,obj){/* inside Claude the download goes through the page's downloads permission; elsewhere a plain link */const txt=JSON.stringify(obj);(async()=>{try{const d=window.claude&&claude.use?await claude.use('downloads'):null;if(d){await d.save({filename:name,data:txt});return}}catch(e){if(/declin|cancel|denied|abort/i.test(String(e&&(e.code||e.message))))return}dlJSON0(name,obj)})()}
function dlJSON0(name,obj){const blob=new Blob([JSON.stringify(obj)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
const BK_KEYS=()=>[...Array.from({length:NSLOT},(_,i)=>slotKey(i+1)),'gl1812_grand','gl1812_campaign2','gl1812_save'];
function backupAll(){const keys={};for(const k of BK_KEYS()){const v=localStorage.getItem(k);if(v!=null)keys[k]=v}const n=Object.keys(keys).length;if(!n)return 0;const d=new Date();dlJSON(`great-lakes-all-saves-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`,{game:'great-lakes-backup',saved:d.toISOString(),keys});try{localStorage.setItem('gl_bk_when',String(Date.now()))}catch(e){}if(st)st.bkY=st.year;return n}
function restoreAll(o){let n=0;for(const[k,v]of Object.entries(o.keys||{})){if(!BK_KEYS().includes(k)||typeof v!=='string')continue;try{localStorage.setItem(k,v);n++}catch(e){return-1}}return n}
/* ask the browser not to clear the saves when space runs short */
function keepSaves(){try{if(navigator.storage&&navigator.storage.persist&&!keepSaves.done){keepSaves.done=1;navigator.storage.persisted().then(p=>{if(!p)navigator.storage.persist()}).catch(()=>{})}}catch(e){}}
/* every few years of the game, suggest keeping a copy outside the browser */
async function backupNudge(){if(window.CAMP_AUTO||st.mode!=='century'||st.done&&!st.done.ack)return;if(localStorage.getItem('gl_nobk')==='1')return;
 if(st.bkY==null){st.bkY=st.year;return}if(st.year-st.bkY<5)return;st.bkY=st.year;
 const k=await ask('Keep a copy of your campaign',`<p>Your saves live in this browser. Clearing its history or site data would wipe them. A save file on your computer keeps the campaign safe, and you can load it here or on another computer.</p>`,[['dl','Download a save file now',''],['all','Download all my saves','Every slot, in one file.'],['later','Not now','I will ask again in five years of the game.'],['never','Stop asking','']]);
 if(k==='dl'){dlJSON(`great-lakes-${st.player}-${st.year}.json`,{game:'great-lakes',saved:new Date().toISOString(),st});say('Save file downloaded.',st.player)}else if(k==='all'){backupAll();say('All your saves were downloaded in one file.',st.player)}else if(k==='never'){try{localStorage.setItem('gl_nobk','1')}catch(e){}}}
function confirmRestore(o,fromStart){const ks=Object.keys(o.keys||{}).filter(k=>BK_KEYS().includes(k)),n=ks.filter(k=>k.startsWith('gl_slot_')).length,when=o.saved?new Date(o.saved).toLocaleDateString():'an earlier date';
 ov.innerHTML=`<div class="mbox" style="width:min(520px,100%)"><h2>Restore all saves?</h2><p>This file was made on ${esc(when)} and holds ${n} saved campaign${n===1?'':'s'}${ks.includes('gl1812_grand')?', the latest autosave':''}${ks.includes('gl1812_campaign2')?', a War of 1812 battle campaign':''}${ks.includes('gl1812_save')?' and a saved battle':''}.</p><p class="mut">Restoring replaces whatever is in those slots in this browser now. Slots the file does not hold are left alone.</p><div class="pick"><button data-k="yes">Restore these saves</button><button data-k="no">Cancel</button></div></div>`;
 ov.querySelector('[data-k="no"]').onclick=()=>showSaves(fromStart);ov.querySelector('[data-k="yes"]').onclick=()=>{const r=restoreAll(o);showSaves(fromStart);const m=ov.querySelector('#svmsg');if(m)m.textContent=r<0?'The browser ran out of room partway through. Some saves were restored.':`Restored ${r} save${r===1?'':'s'}.`}}
function alert0(t){const p=ov.querySelector('#svmsg');if(p){p.textContent=t;p.style.color='#e08a6a'}}
function showSaves(fromStart){ov.hidden=false;const rows=[];for(let i=1;i<=NSLOT;i++){const s=slotInfo(i);rows.push(`<div class="slot"><div><b>${s?esc(s.name):'Empty slot '+i}</b><div class="mut" style="font-size:12px">${s?esc(sumOf(s.st))+' · saved '+esc(new Date(s.when).toLocaleString()):''}</div></div><div class="sb">
  ${st&&!fromStart?`<button class="ab" data-sv="${i}">Save here</button>`:''}${s?`<button class="ab" data-ld="${i}">Load</button><button class="ab" data-del="${i}">Delete</button>`:''}</div></div>`)}
 ov.innerHTML=`<div class="mbox ppr" style="width:min(720px,100%)"><h2>Saved games</h2>
 <p class="mut">The game also saves itself at the end of every season. Slots are kept in this browser; a save file keeps your campaign safe anywhere, and lets you carry it to another computer.</p>
 ${st&&!fromStart?`<label style="display:block;margin:8px 0 4px;font-size:13px">Name for a new save <input id="svname" maxlength="40" style="width:100%;padding:7px 8px" value="${esc(sumOf(st))}"></label>`:''}
 ${rows.join('')}
 ${cloudSection(fromStart)}
 <div class="grid2" style="margin-top:10px">${st&&!fromStart?'<button class="ab" data-k="dl">Download a save file</button>':''}<button class="ab" data-k="all">Download all saves</button><button class="ab" data-k="ul">Load a save file…</button>${st&&!fromStart?'<button class="ab" data-k="pt">Download playtest notes</button>':''}</div>
 <p class="mut" style="font-size:12px;margin:8px 0 0">${(()=>{const w=+localStorage.getItem('gl_bk_when')||0;return w?`You last downloaded all your saves on ${esc(new Date(w).toLocaleDateString())}.`:'Clearing this browser\'s history or site data would wipe these saves. Download all saves now and then to keep a copy.'})()} A file of all saves can be loaded here with Load a save file.</p><input type="file" id="svfile" accept=".json,application/json" hidden>
 <p id="svmsg" class="mut" style="min-height:1.2em"></p><div class="pick"><button data-k="close">Close</button></div></div>`;
 const msg=t=>{const p=ov.querySelector('#svmsg');p.textContent=t;p.style.color=''};
 ov.querySelectorAll('[data-sv]').forEach(b=>b.onclick=()=>{const i=+b.dataset.sv,nm=(ov.querySelector('#svname').value||sumOf(st)).slice(0,40);try{localStorage.setItem(slotKey(i),JSON.stringify({name:nm,when:Date.now(),st}));showSaves(fromStart);msg(`Saved to slot ${i}.`)}catch(e){msg('The browser has no room for another save. Download a save file instead.')}});
 ov.querySelectorAll('[data-ld]').forEach(b=>b.onclick=()=>{const s=slotInfo(+b.dataset.ld);if(s)loadState(s.st,s.name)});
 ov.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(b.dataset.ok){localStorage.removeItem(slotKey(+b.dataset.del));showSaves(fromStart)}else{b.dataset.ok=1;b.textContent='Click again to delete'}});
 const dl=ov.querySelector('[data-k="dl"]');if(dl)dl.onclick=()=>{dlJSON(`great-lakes-${st.player}-${st.year}.json`,{game:'great-lakes',saved:new Date().toISOString(),st});if(st)st.bkY=st.year;msg('Save file downloaded.')};
 ov.querySelector('[data-k="all"]').onclick=()=>{const n=backupAll();if(!n){msg('There are no saves in this browser yet.');return}showSaves(fromStart);msg(`Downloaded ${n} save${n>1?'s':''} in one file.`)};
 const ptb=ov.querySelector('[data-k="pt"]');if(ptb)ptb.onclick=()=>{ptDownload();msg('Playtest notes downloaded: a short text file of your battles, choices and any errors, to send to the game\'s maker.')};
 const fi=ov.querySelector('#svfile');ov.querySelector('[data-k="ul"]').onclick=()=>fi.click();fi.onchange=()=>{const f=fi.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{let o;try{o=JSON.parse(r.result)}catch(e){alert0('That file could not be read as a saved game.');return}if(o&&o.game==='great-lakes-backup'){confirmRestore(o,fromStart);return}loadState(o.st||o,f.name)};r.readAsText(f)};
 ov.querySelector('[data-k="close"]').onclick=()=>{if(fromStart){startScreen();return}ov.hidden=true;ov.innerHTML='';panel()};cloudFill(fromStart)}