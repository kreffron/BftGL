/* ---------------- commodores of the lakes (Medieval II's admirals) ----------------
Every squadron has a commander. On each lake a nation's ships sail under one officer, historical where history put one
there (Perry and Barclay on Erie, Chauncey and Yeo on Ontario, Macdonough and Downie on Champlain, Sinclair and Worsley
on Huron, Foote and Porter on the rivers in the Civil War) and otherwise an officer of the service. Commodores gain
experience and rank from battle and earn names good and bad, as generals do; a beaten one may be killed or taken. */
const ADMTR={gunner:{n:'Fine gunnery',d:'Drills his gun crews hard: +8% in battle.',m:.08},
 seaman:{n:'Fine seaman',d:'Handles a squadron well in any wind: +5% in battle.',m:.05},
 bold:{n:'Bold',d:'Seeks battle: +6% in battle, and will not hide under the harbour guns.',m:.06},
 cautious:{n:'Cautious',d:'Keeps the squadron safe: likelier to stay in harbour when outmatched, and −4% in battle.',m:-.04},
 builder:{n:'Shipbuilder',d:'Presses the yards: warships on his lake cost 15% less.',m:0},
 hero:{n:'Hero of the lakes',d:'Won a battle no one thought could be won: +6% in battle.',m:.06},
 drink:{n:'Drinks',d:'Too fond of the bottle: −5% in battle.',m:-.05}};
const ADMBAD=new Set(['cautious','drink']);
const ADMRK={gb:['Lieutenant','Commander','Captain','Commodore','Rear-Admiral'],us:['Lieutenant','Master Commandant','Captain','Commodore','Flag Officer'],csa:['Lieutenant','Commander','Captain','Commodore','Flag Officer']},ADMXP=[0,3,7,12,18];
const ADMH=[/* name, lake, service, from, until, starting rank, trait */
 ['Perry','erie','us',1812,1815,1,'bold'],['Barclay','erie','gb',1812,1814,2,'seaman'],['Elliott','erie','us',1812,1820,1,'cautious'],
 ['Chauncey','ontario','us',1812,1815,3,'cautious'],['Yeo','ontario','gb',1813,1815,3,'builder'],['Woolsey','ontario','us',1808,1814,1,null],['Sandom','ontario','gb',1837,1843,3,null],
 ['Macdonough','champlain','us',1812,1815,2,'seaman'],['Downie','champlain','gb',1814,1814,2,'bold'],['Pring','champlain','gb',1812,1815,1,null],
 ['Sinclair','huron','us',1813,1815,2,null],['Worsley','huron','gb',1813,1815,1,'bold'],['Champlin','erie','us',1840,1855,2,null],['Bullus','erie','us',1844,1850,1,null],
 ['Foote','ohio','us',1861,1862,3,'builder'],['Porter','miss','us',1862,1865,3,'bold'],['Hollins','miss','csa',1861,1862,3,null],['Montgomery','miss','csa',1862,1862,2,null]];
const ADMN={gb:['Mulcaster','Popham','Owen','Finnis','Spilsbury','Collier','Hickey','Bouchier','Barrie','Fisher','Dobbs','Hall'],us:['Kennedy','Trenchard','Leonard','Henley','Budd','Crane','Dexter','Smith','Deacon','Jones','Holdup','Turner'],csa:['Tattnall','Buchanan','Lynch','Brown','Mitchell','Pegram']};
const admSvc=f=>f==='csa'?'csa':F[f].troops==='gb'||BLOC(f)==='crown'?'gb':'us';
const admOf=(l,f)=>st.adm&&st.adm[l]&&st.adm[l][f]||null;
const admRank=(a,f)=>(ADMRK[admSvc(f)]||ADMRK.us)[Math.min(4,a.rk)];
function admNew(l,f){const sv=admSvc(f),y=st.year,used=new Set();for(const L in st.adm||{})for(const g in st.adm[L])used.add(st.adm[L][g].n);for(const n of st.admGone||[])used.add(n);
 const h=ADMH.find(([n,lk,s,a,b])=>lk===l&&s===sv&&y>=a&&y<=b&&!used.has(n));if(h)return{n:h[0],rk:h[5],xp:ADMXP[h[5]],tr:h[6]?[h[6]]:[],y0:y,h:1};
 const L=ADMN[sv]||ADMN.us;const n=L.find(x=>!used.has(x))||L[(st.nid++)%L.length];return{n,rk:0,xp:0,tr:[],y0:y}}
function admEnsure(){if(!st||!st.ships)return;st.adm=st.adm||{};for(const l in D.L){st.adm[l]=st.adm[l]||{};const fs=new Set(st.ships.filter(s=>s.l===l&&s.hp>0).map(s=>s.f));
 for(const f of fs){if(!F[f]||F[f].troops==='ind')continue;const cur=st.adm[l][f];if(!cur){st.adm[l][f]=admNew(l,f);continue}
  if(!cur.h&&cur.rk<=1&&!cur.tr.length){/* the officer history sent arrives to take over from a stopgap */const sv=admSvc(f),y=st.year,used=new Set([...Object.values(st.adm).flatMap(o=>Object.values(o).map(a=>a.n)),...(st.admGone||[])]);const hh=ADMH.find(([n,lk,s2,a,b])=>lk===l&&s2===sv&&y>=a&&y<=b&&!used.has(n));
   if(hh){const nu=admNew(l,f);if(nu.h){st.adm[l][f]=nu;if(f===st.player)say(`${admRank(nu,f)} ${nu.n} arrives to take command of your squadron on ${theL(l)}.`,f)}}}}
 for(const f in st.adm[l])if(!fs.has(f))delete st.adm[l][f]}}
function admMul(l,f){const a=admOf(l,f);if(!a)return 1;return 1+.035*a.rk+a.tr.reduce((t,k)=>t+((ADMTR[k]&&ADMTR[k].m)||0),0)}
const admHas=(l,f,k)=>{const a=admOf(l,f);return!!a&&a.tr.includes(k)};
function admStay(l,f){return admHas(l,f,'bold')?0:admHas(l,f,'cautious')?1.4:1}
function admTrait(l,f,k,why){const a=admOf(l,f);if(!a||a.tr.includes(k)||a.tr.length>=3)return;if(k==='cautious'&&a.tr.includes('bold')||k==='bold'&&a.tr.includes('cautious'))return;a.tr.push(k);if(f===st.player)say(`${admRank(a,f)} ${a.n} earns a name on ${theL(l)}: ${ADMTR[k].n.toLowerCase()}${why?' '+why:''}.`,f)}
function admAfter(l,w,lo,under){/* experience, names and the fortunes of war after a fight on the water */admEnsure();const A=admOf(l,w),B=admOf(l,lo),pl=st.player;
 if(A){A.xp+=2+(under?2:0);while(A.rk<4&&A.xp>=ADMXP[A.rk+1]){A.rk++;if(w===pl)say(`${A.n} is promoted ${admRank(A,w)} after the battle on ${theL(l)}.`,w)}
  if(under&&Math.random()<.6)admTrait(l,w,'hero',`after the victory on ${theL(l)}`);else if(Math.random()<.18)admTrait(l,w,Math.random()<.5?'gunner':'seaman','');if(Math.random()<.02)admTrait(l,w,'drink','')}
 if(B){B.xp+=1;if(Math.random()<.18){const fate=Math.random()<.5?'is killed on his quarterdeck':'is badly wounded and taken prisoner';say(`${admRank(B,lo)} ${B.n} ${fate} on ${theL(l)}.`,lo);if(w===pl&&lo!==pl)say(`The enemy commodore, ${B.n}, ${fate}.`,pl);st.admGone=(st.admGone||[]).concat(B.n);delete st.adm[l][lo];admEnsure();const C=admOf(l,lo);if(C&&lo===pl)say(`${admRank(C,lo)} ${C.n} takes command of your squadron on ${theL(l)}.`,lo)}
  else if(Math.random()<.2)admTrait(l,lo,'cautious','after the defeat')}}
function admName(l,f){const a=admOf(l,f);return a?`${admRank(a,f)} ${a.n}`:null}
function admHTML(l){const f=st.player,a=admOf(l,f);if(!a)return'';
 return`<div style="display:flex;gap:8px;align-items:center;margin:4px 0 2px"><span style="flex:none">${portrait(a.n,f,26,st.year)}</span><span style="font-size:12px;line-height:1.3"><b>${esc(admRank(a,f))} ${esc(a.n)}</b>${a.tr.length?`<br><span class="mut">${a.tr.map(k=>`<span title="${esc(ADMTR[k].d)}" style="color:${ADMBAD.has(k)?'#e0a080':'#cfe0a8'}">${esc(ADMTR[k].n)}</span>`).join(' · ')}</span>`:''}</span></div>`}
function admBrief(l,me,them){const a=admName(l,me),b=admName(l,them);return a||b?`<p class="mut">${a?`${esc(a)} commands your squadron`:''}${a&&b?'; ':''}${b?`${esc(b)} the ${esc(F[them].short)}`:''}.</p>`:''}
