/* ---------------- the realm: every town in one table, and where the money goes (Total War's faction overview) ----------------
Towns (T) lists every town you hold, sortable by any column; click a row to go there. Finances (F) breaks the season's
income into its parts, as it will stand at the end of this season, and shows what actually came in and went out last
season. Keys (?) lists the campaign's keyboard shortcuts. */
/* each human keeps his own account; in a hot-seat game the others' are kept in st.finB until their turn comes round */
const FINK=['finNow','finLast','finG0'];
function finBox(f){if(f===st.player)return st;st.finB=st.finB||{};return st.finB[f]=st.finB[f]||{finNow:{},finLast:null,finG0:st.fac[f]?st.fac[f].gold:null}}
function finAdd(f,k,v){if(!st||!f||!v||!(f===st.player||(typeof isHuman==='function'&&isHuman(f))))return;const b=finBox(f);b.finNow=b.finNow||{};b.finNow[k]=(b.finNow[k]||0)+Math.round(v)}
function finSwap(from,to){/* called when the keyboard passes from one human to another */if(!st||from===to)return;st.finB=st.finB||{};const o={};for(const k of FINK)o[k]=st[k];st.finB[from]=o;const n=st.finB[to]||{finNow:{},finLast:null,finG0:st.fac[to]?st.fac[to].gold:null};for(const k of FINK)st[k]=n[k];delete st.finB[to]}
function finRoll(){/* end of the season: keep what happened, start a new account, for every human at the table */const fs=[st.player].concat((st.hot||[]).filter(f=>f!==st.player&&alive(f)));
 for(const f of fs){if(!st.fac[f])continue;const b=finBox(f),L=Object.assign({},b.finNow||{});L.g0=b.finG0==null?null:b.finG0;L.g1=st.fac[f].gold;L.when=seasonName();b.finLast=L;b.finNow={};b.finG0=st.fac[f].gold}}
const seasonName=()=>{try{return root.querySelector('#gct').textContent}catch(e){return String(st.year)}};
function finParts(f){/* the pieces of income0(f), in the same order it adds them up */
 const sub=(D.SUB[f]||0)*(st.fn[f]&&st.fn[f].sub||1);let towns=0,nT=0;const tl=[];
 for(const s of D.S)if(st.own[s.id]===f){nT++;if(!st.siege[s.id]){const v=townIncome(s)*unrF(s.id)*blockF(s.id)*sickF(s.id);towns+=v;tl.push([s,v])}}
 const goods=goodsInc(f),base=sub+towns+goods,mult=fx(f,'inc',1)*nat(f,'inc',1)*tradeF(f)*wwInc(f)*govInc(f),gross=base/(1+Math.max(0,nT-20)*.015)*mult;
 let army=0,merc=0,units=0;for(const a of st.armies)if(a.f===f){const pm=payMul(a);for(const u of a.u){const c=U[u.t].up*pm*(u.merc?MERC_MUL:1);army+=c;units++;if(u.merc)merc+=c}}
 const free=freeUp(f).total;let train=0;for(const q of st.train||[])if(q.f===f)train+=U[q.t].up*.5;
 let routes=0;if(typeof tradeRoutes==='function'&&!st.scn)for(const rt of tradeRoutes()){if(routeShut(rt))continue;if(rt.fa!==f&&rt.fb!==f)continue;routes+=(8+(popOf(rt.a)+popOf(rt.b))/900)/(rt.fa===rt.fb?1:2)}
 let pay=0;for(const p of st.pay||[]){if(p.from===f)pay-=p.g;if(p.to===f)pay+=p.g}
 const net=income(f);return{sub,towns,tl:tl.sort((a,b)=>b[1]-a[1]),nT,goods,mods:gross-base,army,merc,units,free,train,routes,pay,dif:net-Math.round(gross-army+free-train),net}}
const finFmt=v=>`${v>=0?'+':'−'}${Math.abs(Math.round(v))}`;
function finHTML(f){const P=finParts(f),T=tf(),L=st.finLast,row=(l,v,sub,cls)=>`<tr class="${cls||''}"><td>${l}${sub?`<div class="mut" style="font-size:11px">${sub}</div>`:''}</td><td class="n" style="color:${v>=0?'#8fd07a':'#e07a6a'}">${finFmt(v)}</td></tr>`;
 const top=P.tl.slice(0,4).map(([s,v])=>`${esc(s.n)} ${Math.round(v)}`).join(', ')+(P.tl.length>4?`, and ${P.tl.length-4} more`:'');
 let h=`<h3>Each season</h3><table class="fin"><tbody>${row(`Towns (${P.nT})`,P.towns,top)}${P.goods?row('Trade goods',P.goods,'Furs, timber, grain and the rest, from places you hold'):''}${P.sub?row('Subsidies',P.sub):''}
  ${Math.round(P.mods)?row('Research, trade, war-weariness and government',P.mods,`What multiplies or cuts the sum above${P.nT>20?', and the cost of ruling many towns':''}`):''}
  ${row(`Army upkeep (${P.units} units)`,-P.army,P.merc?`of which hired bands ${Math.round(P.merc)}`:'')}${P.free?row('Garrisons kept by their towns',P.free,'Troops at rest in your towns cost less'):''}${P.train?row('Recruits in training',-P.train):''}
  ${P.dif?row('Difficulty',P.dif):''}${row('<b>Net each season</b>',P.net,T>1?`In years of peace a season stands for a year: about ${finFmt(P.net>0?P.net*2:P.net*T)} a year`:'',true)}</tbody></table>
  ${P.routes||P.pay?`<table class="fin" style="margin-top:6px"><tbody>${P.routes?row('Trade routes (paid on top)',P.routes,'Schooners between your ports and your partners\''):''}${P.pay?row('Treaty payments (on top)',P.pay):''}</tbody></table>`:''}`;
 if(L&&L.g0!=null){const known=['inc','route','trd','prize','pay','loot','brig','merc'].reduce((t,k)=>t+(L[k]||0),0),other=L.g1-L.g0-known;
  h+=`<h3>Last season (${esc(L.when||'')})</h3><table class="fin"><tbody><tr><td>Treasury at the start</td><td class="n">${L.g0}</td></tr>${L.inc?row('Income and upkeep',L.inc):''}${L.route?row('Trade routes',L.route):''}${L.trd?row('Traders',L.trd):''}${L.prize?row('Prizes taken and lost on the lakes',L.prize):''}${L.pay?row('Treaty payments',L.pay):''}${L.loot?row('Loot from towns taken',L.loot):''}${L.brig?row('Brigands',L.brig):''}${L.merc?row('Mercenaries hired',L.merc):''}${Math.round(other)?row('Buildings, recruits, ships, agents and events',other):''}<tr class="tot"><td><b>Treasury at the end</b></td><td class="n"><b>${L.g1}</b></td></tr></tbody></table>`}
 else h+=`<p class="mut">Last season's account appears here once a season has ended.</p>`;return h}
let townSort={k:'inc',d:-1};
function townRows(f){return D.S.filter(s=>st.own[s.id]===f).map(s=>{const id=s.id,q=qOf(id),tr=(st.train||[]).filter(x=>x.sid===id&&x.f===f);
 return{s,id,n:(st.sn&&st.sn[id])||s.n,k:KN[s.k],pop:popOf(id),inc:st.siege[id]?0:townIncome(s)*unrF(id)*blockF(id)*sickF(id),unr:Math.round(unr(id)),gar:Math.round(st.gar[id]||0),
  work:[...q.map(x=>bName(f,x.b,x.lv,id)),...tr.map(x=>x.n)].join(', '),note:[st.siege[id]?'Besieged':'',sickT(id)?'Cholera':'',goodOf(id)?GOODS[goodOf(id)].n:'',(st.brig||[]).some(b=>b.sid===id)?'Brigands':''].filter(Boolean).join(' · ')}})}
function townsHTML(f){const R=townRows(f),k=townSort.k,d=townSort.d;R.sort((a,b)=>{const x=a[k],y=b[k];return(typeof x==='string'?x.localeCompare(y):x-y)*d});
 const H=[['n','Town'],['pop','People'],['inc','Income'],['unr','Unrest'],['gar','Garrison'],['work','Building and training'],['note','Notes']];
 return`<div class="twrap"><table class="towns"><thead><tr>${H.map(([c,l])=>`<th><button data-ts="${c}" aria-sort="${k===c?(d>0?'ascending':'descending'):'none'}">${l}${k===c?(d>0?' ▲':' ▼'):''}</button></th>`).join('')}</tr></thead><tbody>
 ${R.map(r=>`<tr data-tgo="${r.id}" tabindex="0"><td><b>${esc(r.n)}</b><div class="mut" style="font-size:11px">${esc(r.k)}</div></td><td class="n">${Math.round(r.pop/10)*10}</td><td class="n">${Math.round(r.inc)}</td><td class="n" style="color:${r.unr>=60?'#e07a6a':r.unr>=35?'#e0c070':'inherit'}">${r.unr}</td><td class="n">${r.gar}</td><td>${esc(r.work)||'<span class="mut">—</span>'}</td><td>${esc(r.note)}</td></tr>`).join('')}</tbody></table></div>
 <p class="mut" style="font-size:12px">${R.length} towns. Click a column to sort, a row to go there.</p>`}
function showRealm(tab){if(!st||busy)return;const f=st.player;tab=tab||'towns';
 ov.hidden=false;ov.innerHTML=`<div class="mbox realm" style="width:min(860px,100%);max-height:calc(100% - 20px);overflow:auto"><h2>${esc(F[f].short)}: the realm</h2>
 <div class="rtabs" role="tablist"><button role="tab" data-rt="towns" aria-selected="${tab==='towns'}">Towns (T)</button><button role="tab" data-rt="fin" aria-selected="${tab==='fin'}">Finances (F)</button><button role="tab" data-rt="hon" aria-selected="${tab==='hon'}">Honours</button></div>
 <div class="rbody">${tab==='fin'?finHTML(f):tab==='hon'?honHTML():townsHTML(f)}</div><div class="pick" style="margin-top:12px">${st.mode!=='scenario'&&!st.scn?'<button data-k="intro">Your faction<small>The introduction from the start of the campaign</small></button>':''}<button data-k="close">Close</button></div></div>`;
 const close=()=>{ov.hidden=true;ov.innerHTML='';panel()};ov.querySelector('[data-k="close"]').onclick=close;{const ib=ov.querySelector('[data-k="intro"]');if(ib)ib.onclick=()=>factionIntro(f)}
 ov.querySelectorAll('[data-rt]').forEach(b=>b.onclick=()=>showRealm(b.dataset.rt));
 ov.querySelectorAll('[data-ts]').forEach(b=>b.onclick=()=>{const c=b.dataset.ts;townSort=townSort.k===c?{k:c,d:-townSort.d}:{k:c,d:c==='n'||c==='work'||c==='note'?1:-1};showRealm('towns')});
 ov.querySelectorAll('[data-tgo]').forEach(r=>{const go=()=>{close();selectS(r.dataset.tgo)};r.onclick=go;r.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}}})}
const CKEYS=[['Shift + Enter','End the season'],['Tab','Next army'],['G','Next agent'],['T','Towns'],['F','Finances'],['N','Nation'],['R','Research'],['D','Diplomacy'],['A','Agents'],['H','How it unfolded (the map so far)'],['O','Settings'],['U or Ctrl + Z','Undo the last march'],['[ and ]','Slide the left or right panel away, and back'],['Arrow keys','Move the map'],['+ and −','Zoom'],['Esc','Clear the selection, close a window'],['?','This list']];
function showKeys(){if(!st)return;ov.hidden=false;ov.innerHTML=`<div class="mbox" style="width:min(520px,100%)"><h2>Keys on the campaign map</h2><table class="fin keys"><tbody>${CKEYS.map(([k,d])=>`<tr><td>${k.split(' ').map(w=>/^(or|and|\+)$/.test(w)?`<span class="mut">${w}</span>`:`<kbd>${esc(w)}</kbd>`).join(' ')}</td><td>${esc(d)}</td></tr>`).join('')}</tbody></table>
 <p class="mut" style="font-size:12px">In battle, the keys are shown on the battle controls and under Help.</p><div class="pick" style="margin-top:12px"><button data-k="close">Close</button></div></div>`;ov.querySelector('[data-k="close"]').onclick=()=>{ov.hidden=true;ov.innerHTML='';panel()}}
