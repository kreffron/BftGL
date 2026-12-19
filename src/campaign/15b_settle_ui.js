/* ---------------- the settlement screen ----------------
Everything about one settlement in one place, as in Medieval II's settlement details: its people and how fast they grow, public
order and what makes it, income, the tax rate, every building chain with what can be built next, and the building queue. */
const pct=(v,d=1)=>(v>=0?'+':'−')+Math.abs(v*100).toFixed(d)+'%';
const sgn=(v,d=1)=>(v>=0?'+':'−')+Math.abs(v).toFixed(d);
function settleRows(sid){const s=SI[sid],o=st.own[sid],pl=st.player,mine=o===pl,ty=STYPE(s);
 return CHAINS.filter(b=>bmax(s,b)).map(b=>{const lv=bl(sid,b),ql=qLv(sid,b),mx=bmax(s,b),cap=Math.max(lv,bcap(sid,b,true)),why=mine?canBuild(pl,sid,b):'x',nx=ql+1;
  const pips=Array.from({length:mx},(_,i)=>`<i class="${i<lv?'on':i<ql?'q':i<cap?'':'lk'}" title="${esc(bName(o,b,i+1,sid))}"></i>`).join('');
  const desc=b==='def'&&ty==='fort'?BLD.def.df:BLD[b].d;
  const act=!mine||ql>=mx?'':`<button class="ab" data-b="${b}" ${why?'disabled':''} title="${esc(why||desc)}">${esc(bName(o,b,nx,sid))}<br><span class="mut">${why&&why!=='Not enough gold'?esc(why):`${buildCost(sid,b)} gold · ${buildTime(b,nx)} season${buildTime(b,nx)>1?'s':''}`}</span></button>`;
  if(window.TW)return`<div class="sch btile${lv?'':' none'}" title="${esc(desc)}"><div class="bpic">${TW.building(b,lv||1,200,105)}${ql>lv?`<span class="bqd">Queued: ${esc(bName(o,b,ql,sid))}</span>`:''}</div><div class="btx"><b>${esc(BLD[b].n)}</b><span class="pp">${pips}</span><div class="bcur">${lv?esc(bName(o,b,lv,sid)):'<span class="mut">Not yet built</span>'}</div></div>${act}</div>`;
  return`<div class="sch"><div><b>${esc(BLD[b].n)}</b><span class="pp">${pips}</span><div>${lv?esc(bName(o,b,lv,sid)):'<span class="mut">None</span>'}${ql>lv?` <span class="mut">→ ${esc(bName(o,b,ql,sid))} queued</span>`:''}</div><div class="mut" style="font-size:12px">${esc(desc)}</div></div>${act}</div>`}).join('')}
function brk(rows,tot,unit){return`<table class="brk">${rows.map(([n,v])=>`<tr><td>${esc(n)}</td><td>${v}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td>${tot}${unit||''}</td></tr></table>`}
function settleHTML(sid){const s=SI[sid],o=st.own[sid],pl=st.player,mine=o===pl,ty=STYPE(s),g=growthParts(sid),op=orderParts(sid),u=unr(sid),pop=popOf(sid),nx=POPT[ty]&&POPT[ty][lvOf(sid)];
 const inc0=INC[s.k]*(s.t>=2?1.2:1)+3.5*landF(sid)+transInc(sid),incT=townIncome(s)*unrF(sid)*blockF(sid);
 const q=qOf(sid),tax=taxOf(sid);
 return `<div class="mbox stl" style="width:min(1060px,100%)">${brigHTML(sid)}
 <div style="display:flex;gap:12px;align-items:center"><span style="width:10px;height:44px;background:${F[o]?F[o].col:'#888'};border-radius:3px"></span><div style="flex:1"><h2 style="margin:0">${esc(s.n)}</h2><div class="mut">${esc(lvName(sid))} · ${esc(F[o]?F[o].name:'Free')}${st.siege[sid]?' · <b style="color:#9a3a22">under siege</b>':''}</div></div>
  <div class="kv"><span>People</span><b>${pop.toLocaleString('en-US')}</b><span class="mut">${nx?`${nx.toLocaleString('en-US')} for a ${LVN[ty][lvOf(sid)].toLowerCase()}`:''}</span></div>
  <div class="kv"><span>Growth</span><b>${pct(g.r,2)}</b><span class="mut">a season</span></div>
  <div class="kv"><span>Unrest</span><b style="color:${u>=60?'#9a3a22':u>=30?'#8a6a1a':'#3d6b2f'}">${u}</b><span class="mut">${op.d>0.05?'rising '+sgn(op.d):op.d<-0.05&&u?'falling '+sgn(op.d):'steady'}</span></div>
  <div class="kv"><span>Income</span><b>${Math.round(incT)}</b><span class="mut">gold a season</span></div></div>
 ${mine?`<div class="taxr"><span>Taxes</span>${TAXN.map((n,i)=>`<button class="ab${i===tax?' on':''}" data-tax="${i}" title="Income ${pct(TAXI[i]-1,0)}, growth ${pct(TAXG[i],1)} a season, unrest ${sgn(TAXO[i])} a season">${n}</button>`).join('')}<span class="mut">Income ${pct(TAXI[tax]-1,0)} · growth ${pct(TAXG[tax],1)} · unrest ${sgn(TAXO[tax])} a season</span></div>`:''}
 <div class="stg"><div><h3>Buildings</h3>${settleRows(sid)}</div>
 <div><h3>Building queue <span class="mut" style="font:13px "EB Garamond",Georgia,serif">${q.length} of ${QMAX}</span></h3>${q.length&&window.TW?`<div class="bqc">${q.map((x,i)=>`<div class="bqi${i?'':' now'}"><div class="bpic">${TW.building(x.b,x.lv,120,63)}<span class="bql">${x.left}</span></div><span>${esc(bName(x.f,x.b,x.lv,sid))}</span></div>`).join('')}</div>`:''}${q.length?`<ol class="bq">${q.map((x,i)=>`<li><b>${esc(bName(x.f,x.b,x.lv,sid))}</b> <span class="mut">${i?`${x.left} season${x.left>1?'s':''} once begun`:`${x.left} season${x.left>1?'s':''} left`}</span>${mine?` <button class="xq" data-q="${st.bq.indexOf(x)}" title="Cancel: ${i||x.left>=buildTime(x.b,x.lv)?'full refund':'half refunded, work has begun'}">×</button>`:''}</li>`).join('')}</ol>`:'<p class="mut">Nothing building. Buildings are built one after another, and paid for when queued.</p>'}
 <h3>Population growth</h3>${brk(g.P.map(([n,v])=>[n,pct(v,2)]).concat(g.mul.map(([n,m])=>[n,'×'+m.toFixed(2)])),pct(g.r,2),' a season')}
 <h3>Unrest each season</h3>${brk(op.P.map(([n,v])=>[n,sgn(v)]),sgn(op.d))}<p class="mut" style="font-size:12px;margin:4px 0">Unrest cuts income and recruits, stops growth, and at 70 a town without troops may revolt.</p>
 <h3>Income</h3>${brk([['Trade and land',Math.round(inc0)],['People',`×${popF(s).toFixed(2)}`],['Buildings',`×${(1+INCB(sid)).toFixed(2)}`],[`${TAXN[tax]} taxes`,`×${TAXI[tax].toFixed(2)}`],...(u?[['Unrest',`×${unrF(sid).toFixed(2)}`]]:[]),...(blockF(sid)<1?[['Blockade',`×${blockF(sid).toFixed(2)}`]]:[])],Math.round(incT),' gold')}
 ${mine?`<h3>Ready to raise</h3><p style="font-size:13px;margin:0">${POOLK.filter(k=>poolCap(sid)[k]).map(k=>`${POOLN[k]} <b>${Math.floor(poolOf(sid)[k])}</b> of ${poolCap(sid)[k]}`).join(' · ')||'<span class="mut">Nothing: build military buildings to raise troops here.</span>'}</p><p class="mut" style="font-size:12px;margin:2px 0 0">Companies refill a little each season; militia and volunteers need none.</p>`:''}
 ${mine?(()=>{const x=freeUp(o).by[sid],c=freeSlots(sid);return`<h3>Free upkeep</h3><p style="font-size:13px;margin:0">${x?`<b>${x.used}</b> of ${c} companies kept free, saving ${x.saved} gold a season.`:`Room for ${c} compan${c>1?'ies':'y'} of foot, free of pay, while ${c>1?'they stand':'it stands'} in ${esc(s.n)}.`}</p><p class="mut" style="font-size:12px;margin:2px 0 0">Bigger towns and forts keep more. Horsemen, guns and armies in the field always cost their pay.</p>`})():''}
 <p class="mut" style="font-size:12px;margin:6px 0 0">Recruits ${Math.round(mpTown(s))} a season · research ${rpTown(s).toFixed(1)} · garrison ${st.gar[sid]||0} of ${garBase(s)}${holdOf(sid)?` · holds out ${holdOf(sid)} season${holdOf(sid)>1?'s':''} under siege`:''}</p></div></div>
 <div class="pick"><button data-k="close">Close</button></div></div>`}
function openSettle(sid){if(!sid||!st.own[sid])return;selS=sid;sel=null;ov.hidden=false;ov.innerHTML=settleHTML(sid);if(typeof ovDecorate==='function')ovDecorate();
 const re=()=>{save();openSettle(sid);panel()};
 ov.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{if(startBuild(st.player,sid,b.dataset.b))re()});
 ov.querySelectorAll('[data-tax]').forEach(b=>b.onclick=()=>{st.tax=st.tax||{};st.tax[sid]=+b.dataset.tax;re()});
 ov.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{cancelBuild(st.player,st.bq[+b.dataset.q]);re()});
 ov.querySelector('[data-k="close"]').onclick=()=>{ov.hidden=true;ov.innerHTML='';panel()}}
