/* ---------------- turning points, the end of a campaign, and short campaigns ----------------
Turning points are noted as they happen: events, big battles, cities taken and lost, wars and peace. The ending screen
shows the standings, the map then and now, the generals' careers and those turning points.
Short campaigns are small, fixed stretches of history with their own goals and an end date. */
function tpAdd(t,f){if(!st||!t)return;st.tp=st.tp||[];const last=st.tp[st.tp.length-1];if(last&&last.t===t)return;st.tp.push({y:st.year,s:st.season,t,mine:f===true||f===st.player||!!f&&allied(f,st.player)?1:0});if(st.tp.length>120)st.tp.shift()}
function paintMap(cv,h){const P=histPixels(),g=cv.getContext('2d');if(baseImg&&baseImg.complete)g.drawImage(baseImg,0,0,cv.width,cv.height);if(!P||!h)return;
 const col=D.P.map(p=>{const f=FKEYS[h.o.charCodeAt(SIDX[p.cap])-48];return hexRGB(F[f]&&f!=='free'?F[f].col:'#7a7466')});const img=g.getImageData(0,0,P.W,P.H),o=img.data;
 for(let k=0;k<P.r.length;k++){const rg=P.r[k];if(rg<0)continue;const c=col[rg];if(!c)continue;const j=k*4;o[j]=o[j]*.45+c[0]*.55;o[j+1]=o[j+1]*.45+c[1]*.55;o[j+2]=o[j+2]*.45+c[2]*.55}g.putImageData(img,0,0)}
function showEnding(win,msg,title){if(!ov||window.CAMP_AUTO)return Promise.resolve('ok');histRec();const pl=st.player,H=st.hist||[],P=histPixels(),c=countProv(),sc=st.scn&&SCN[st.scn.id];
 const rank=Object.keys(F).filter(f=>alive(f)&&f!=='free').map(f=>[f,score(f)]).sort((a,b)=>b[1]-a[1]),me=rank.findIndex(r=>r[0]===pl),show=rank.slice(0,8);if(me>=8)show.push(rank[me]);
 const gens=[...st.armies.filter(a=>a.f===pl).map(a=>({n:a.n,f:a.f,g:gen(a),now:1})),...(st.gone||[]).filter(x=>x.f===pl).map(x=>({n:x.n,f:x.f,g:{rk:x.rk,tr:x.tr,car:x.car},why:x.why}))]
  .sort((a,b)=>((b.g.car||[]).length-(a.g.car||[]).length)).slice(0,6);
 const tps=(st.tp||[]).filter(x=>x.mine).slice(-14);
 const rk=g=>(RANKS[F[pl].troops]||RANKS.us)[g.rk||0];
 ov.hidden=false;ov.innerHTML=`<div class="mbox ppr" style="width:min(980px,100%)">
  <p class="gk ${win?'won':'lost'}">${win?'Victory':'Defeat'}</p><h2 style="margin-top:2px">${esc(title||(sc?sc.n:win?'The century is yours':'The century ends'))}</h2><p>${esc(msg)}</p>${window.TW&&TW.painting&&!isMob()?`<div class="evpic art endpic">${TW.painting(st.year>=1850?(win?'mackinac':'sumter'):(win?'erie':'queenston'))}</div>`:''}
  ${P&&H.length?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:10px 0"><figure style="margin:0"><canvas id="endA" width="${P.W}" height="${P.H}" style="width:100%;border:1px solid #b9ab8c"></canvas><figcaption class="mut" style="font-size:12px">${st.mode==='war'?SEAS[H[0].s]+' ':''}${H[0].y}</figcaption></figure><figure style="margin:0"><canvas id="endB" width="${P.W}" height="${P.H}" style="width:100%;border:1px solid #b9ab8c"></canvas><figcaption class="mut" style="font-size:12px">${st.mode==='war'?SEAS[st.season]+' ':''}${st.year}</figcaption></figure></div>`:''}
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px">
   <div><h3>Standings</h3><table style="width:100%;font-size:13px;border-collapse:collapse">${show.map(([f,s])=>{const i=rank.findIndex(r=>r[0]===f);return`<tr style="${f===pl?'font-weight:600':''}"><td style="padding:2px 6px">${i+1}</td><td style="padding:2px 6px"><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${F[f].col};margin-right:6px"></span>${esc((st.fn[f]&&st.fn[f].name)||F[f].name)}</td><td style="padding:2px 6px;text-align:right" title="Regions at the start, and now">${st.start[f]||0} → ${c[f]||0}</td><td style="padding:2px 6px;text-align:right">${s}</td></tr>`}).join('')}</table></div>
   <div><h3>Your generals</h3>${gens.length?gens.map(x=>`<div style="display:flex;gap:10px;align-items:center;margin:6px 0">${portrait(x.n,x.f,40)}<div><b>${esc(rk(x.g))} ${esc(x.n)}</b>${x.why==='fallen'?' <span class="mut">(fell in battle)</span>':x.why==='replaced'?' <span class="mut">(retired)</span>':''}<div class="mut" style="font-size:12px">${careerLine(x.g)}${(x.g.tr||[]).length?' · '+x.g.tr.map(t=>TRAITS[t].n).join(', '):''}</div></div></div>`).join(''):'<p class="mut">No generals of note.</p>'}</div></div>
  ${tps.length?`<h3>Turning points</h3><ol style="font-size:14px;padding-left:1.2em;columns:2 300px">${tps.map(x=>`<li>${st.mode==='war'||st.scn?SEAS[x.s]+' ':''}${x.y}: ${esc(x.t)}</li>`).join('')}</ol>`:''}
  <div class="pick"><button data-k="hist">See how it unfolded<small>Replay the map, and chart towns, treasure, men and warships over the years</small></button>${sc?`<button data-k="menu">Back to the menu</button>`:''}<button data-k="ok">${sc?'Keep playing on this map':'Carry on'}</button></div></div>`;
 if(P&&H.length){paintMap(ov.querySelector('#endA'),H[0]);paintMap(ov.querySelector('#endB'),H[H.length-1])}
 return new Promise(res=>{ov.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;ov.hidden=true;ov.innerHTML='';
  if(k==='hist')setTimeout(showHistory,50);else if(k==='menu'){close();window.GL.menu()}else panel();res(k)})})}
/* ---------------- short campaigns ---------------- */
const SCN={
 niagara:{n:'The Niagara frontier',when:'Autumn 1812 to autumn 1814',sk:'1812',end:[1814,2],focus:'ftgeorge',
  d:'Forty miles of river between Lake Erie and Lake Ontario, fought over for two years: Queenston Heights, the burning of Newark and Buffalo, Chippawa and Lundy\'s Lane.',
  sides:{gb:{t:['ftgeorge','fterie','york','burlington','ftniagara'],need:5,g:'Hold Fort George, Fort Erie, York and Burlington Heights, and take Fort Niagara across the river.'},
   ny:{t:['ftgeorge','fterie','york','ftniagara','buffalo'],need:5,g:'Take Fort George, Fort Erie and York, and keep Fort Niagara and Buffalo.'}}},
 erie:{n:'Lake Erie and Detroit',when:'Autumn 1812 to summer 1814',sk:'1812',end:[1814,1],focus:'detroit',
  d:'Detroit has fallen to Brock. Harrison must take it back, and whoever holds Lake Erie holds the supply road. Frenchtown, Fort Meigs, Put-in-Bay and the Thames.',
  sides:{gb:{t:['detroit','amherstburg','frenchtown','delaware'],need:4,g:'Hold Detroit, Amherstburg, Frenchtown and the Thames valley at Delaware.'},
   oh:{t:['detroit','amherstburg','frenchtown'],need:3,g:'Take back Detroit and Frenchtown, and take Amherstburg.'}}},
 rebellions:{n:'The Rebellions of 1837',when:'Autumn 1837 to autumn 1839',sk:'1837',end:[1839,2],focus:'sorel',pre:'rebellion',season:2,
  d:'The Patriotes have risen along the Richelieu, and reformers in the London District. Can the rebels hold out long enough for the people to join them?',
  sides:{pat:{t:['sorel','chateauguay','chambly','stjohns'],need:4,g:'Hold Sorel and Châteauguay, and take the forts at Chambly and St. Johns.'},
   lc:{t:['sorel','chateauguay','chambly','stjohns','montreal'],need:5,g:'Take back Sorel and Châteauguay, and keep Chambly, St. Johns and Montreal.'}}},
 fenian:{n:'The Fenian raids',when:'Summer 1866 to summer 1867',sk:'1866',end:[1867,1],focus:'ftgeorge',pre:'fenians',season:1,
  d:'Irish veterans of the Civil War cross from Buffalo and Vermont to hold Canada hostage for Ireland. Ridgeway, Fort Erie and Pigeon Hill.',
  sides:{fen:{t:['ftgeorge','burlington','oxford','longpoint','stjohns','lacolle','sherbrooke'],need:2,g:'Hold any two Canadian towns when the year is out.'},
   gb:{t:['ftgeorge','burlington','oxford','longpoint'],need:4,g:'Keep Fort George, Hamilton, Oxford and Long Point, and drive the raiders out.'}}},
 northshore:{n:'1885: The North Shore',when:'Spring 1885 to summer 1886',sk:'1866',year:1885,end:[1886,1],focus:'michipicoten',season:0,setup:'north1885',
  d:'In the spring of 1885 the Métis and Cree rose on the Saskatchewan, and Canada rushed its militia west along the half-built railway on Lake Superior\'s north shore, marching across the gaps on the ice. This is a what-if: the Anishinaabe of the north shore did not take up arms, but here they do, with Métis buffalo hunters riding beside them.',
  sides:{gb:{nm:'the Dominion of Canada',t:['sault','ftwilliam','michipicoten','nipigon'],need:4,g:'Keep Sault Ste. Marie and Fort William, the ends of the north-shore line, and take Michipicoten and Nipigon.'},
   ojibwe:{nm:'the Anishinaabe of the north shore',t:['michipicoten','nipigon','lapointe','ftwilliam','sault'],need:4,g:'Keep Michipicoten, Nipigon and La Pointe, and take Fort William or Sault Ste. Marie.'}}}};
const SCNSET={north1885:()=>{/* the Dominion of 1885: its name, the century's technologies, the north-shore war and the columns sent west */
 st.fn=st.fn||{};st.fn.gb={name:'Canada',short:'Canadian'};refresh();eraTech(1885);
 st.ev=[...new Set([...st.ev,...EVENTS.map(e=>e.id)])];/* no other history happens in this short campaign */
 declare('ojibwe','gb',true,true);st.fac.ojibwe.gold+=500;st.fac.gb.gold+=400;
 spawn('gb','Otter','North-West Field Force','sault',[['qor',"Queen's Own Rifles",1],['qor','Royal Grenadiers',1],['gat','Gatling gun',1],['art','A Battery',1]]);
 spawn('gb','Middleton','Railway column','ftwilliam',[['line','65th Mount Royal',.9],['qor','90th Winnipeg Rifles',1],['nwmp','North-West Mounted Police',1]]);
 spawn('ojibwe','War chief of Michipicoten','Warriors of the north shore','michipicoten',[['hg','Home Guard',1],['ash','Sharpshooters',1],['ash','Sharpshooters',.9],['cno','Canoe brigade',1],['cno','Canoe brigade',1]]);
 spawn('ojibwe','Métis captain','Métis horsemen','nipigon',[['met','Buffalo hunters',1],['met','Buffalo hunters',.9],['mr','Mounted rifles',1],['rw','Rifle warriors',1]])}};
function startScenario(id,f){if(!SCN[id])return;openFor(()=>scnSetup(id,f))}
async function scnSetup(id,f){const S_=SCN[id];{st=null;const keepA=window.CAMP_AUTO;
 try{window.CAMP_AUTO=1;newGame(f==='pat'||f==='fen'?(S_.pre==='rebellion'?'lc':'gb'):f,S_.sk);st.diff=1;if(S_.season!=null)st.season=S_.season;
  if(S_.year){st.year=S_.year}if(S_.pre){const e=EVENTS.find(x=>x.id===S_.pre);if(e){st.ev.push(e.id);await e.run()}}if(S_.setup&&SCNSET[S_.setup])SCNSET[S_.setup]()}finally{window.CAMP_AUTO=keepA}
 {if(st.dead.includes(f))revive(f);st.player=f;st.finNow={};st.finLast=null;st.finG0=st.fac[f]?st.fac[f].gold:null;st.undo=null;st.scn={id,f,end:S_.end};st.start=countProv();st.home=st.home||{...st.own};st.hist=[];histRec();
  const s=SI[S_.focus];if(s){cam.x=POS[s.id][0];cam.y=POS[s.id][1];cam.z=Math.max(cam.z,1.6)}fogKey='';sel=null;save();
  if(!ov)return;ov.hidden=false;ov.innerHTML='';ask(S_.n,`<p>${esc(S_.d)}</p><p><b>Your goal:</b> ${esc(S_.sides[f].g)}</p><p class="mut">${esc(S_.when)}. The campaign ends then, and you win if the goal is met.</p>`,[['ok','Begin','']]).then(()=>{ov.hidden=true;dirtyOver=true;panel()})}}}
const scnGoal=(f,n)=>{/* in a short campaign each side goes after the towns in its goal */const sc=st&&st.scn;if(!sc)return false;const G=SCN[sc.id].sides[f];return!!(G&&G.t.includes(n))};
function scenarioCheck(){/* true if this short campaign is over and handled */const sc=st.scn;if(!sc)return false;const S_=SCN[sc.id],G=S_.sides[sc.f],pl=st.player;
 const have=G.t.filter(id=>allied(st.own[id],pl)),over=st.year>sc.end[0]||st.year===sc.end[0]&&st.season>=sc.end[1],gone=!alive(pl)||!st.armies.some(a=>a.f===pl)&&!D.S.some(s=>st.own[s.id]===pl);
 if(!over&&!gone)return true;const win=!gone&&have.length>=G.need;
 const msg=`${gone?'Your cause is lost. ':''}${G.g} ${have.length} of ${G.need===G.t.length?G.t.length:G.need+' needed'} held: ${have.map(id=>(st.sn&&st.sn[id])||SI[id].n).join(', ')||'none'}.`;
 st.done={win,msg};save();const dn=st.done;setTimeout(()=>showEnding(win,msg,`${S_.n}: ${win?'victory':'defeat'}`).then(()=>{dn.ack=1;save()}),400);return true}
function scenarioGoalLine(){const sc=st&&st.scn;if(!sc)return'';const G=SCN[sc.id].sides[sc.f],have=G.t.filter(id=>allied(st.own[id],st.player)).length;return`${have} of ${G.need} goal towns held · ends ${SEAS[sc.end[1]]} ${sc.end[0]}`}
