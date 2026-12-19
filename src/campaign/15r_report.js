/* ---------------- the season's report ----------------
Everything said while a turn is played out is collected, sorted into what touches you and what happens elsewhere, and
shown when the turn ends. Each line that names a place jumps there. The report can be switched off, and reopened from
the footer. */
let repBuf=null;
const repOn=()=>{try{return localStorage.getItem('gl_rep')==='1'}catch(e){return false}};/* off unless asked: the column of messages carries the news */
const quickOn=()=>{try{return localStorage.getItem('gl_fast')==='1'}catch(e){return false}};
let SNAMES=null;
function placeIn(t){/* the settlement a line is about: the longest name it contains */if(!SNAMES)SNAMES=D.S.map(s=>[s.n,s.id]).sort((a,b)=>b[0].length-a[0].length);for(const[n,id]of SNAMES)if(t.includes(n))return id;return null}
function repKind(t){return/\b(envoy|spy|spies|trader|speaker|presents)\b|unmask|buys over|sold to the|squeezed|squeezes/i.test(t)&&!/scouts ride/.test(t)?['•','Agents']:/wounded|captures enemy|promoted|earns a name|retires|takes command|is killed|recovered/.test(t)?['★','Generals']:/falls to|defeats|beats off|destroyed|killed|is taken|surrender|storm|battle|Battle/.test(t)?['⚔','Battles and sieges']:/siege|besieg/.test(t)?['⚔','Battles and sieges']:/rises|revolt|unrest|declares itself free|riot/.test(t)?['🔥','Unrest']:/peace|war on|declares war|alliance|ally|trade agreement|treaty|Treaty|joins/.test(t)?['🕊','Diplomacy']:/Research|research|mastered/.test(t)?['📜','Research']:/completed|launched|opens|grown|begins training|Work begins|railway|canal|Keel/.test(t)?['🔨','Building and growth']:/squadron|warship|ships?\b|Lake|blockad/.test(t)?['⚓','On the water']:['•','Other news']}
function repStart(){repBuf=[]}
function repEnd(label){const items=(repBuf||[]).filter(it=>!/ begins\.$|Peace holds, so a year passes each turn/.test(it.t));repBuf=null;if(!st)return;const pl=st.player;
 const mine=[],near=[],far=[];for(const it of items){const sid=placeIn(it.t),o=sid?st.own[sid]:null,x={...it,sid};
  if(it.f===pl||o===pl||sid&&(st.home&&st.home[sid]===pl))mine.push(x);else if(it.f&&(allied(it.f,pl)||hostile(it.f,pl))||o&&(allied(o,pl)||hostile(o,pl)))near.push(x);else far.push(x)}
 st.rep={label,turn:st.turn,mine,near,far:far.slice(0,14),nFar:far.length};repToQ(st.rep);
 const quietOK=!window.CAMP_AUTO&&ov&&ov.hidden&&!st.done&&!(tutOn&&tutOn());
 if(quietOK&&gazOn()&&alive(pl)){showGazette();return}
 if(repOn()&&(mine.length||near.length)&&!window.CAMP_AUTO&&ov&&ov.hidden&&!st.done&&!(tutOn&&tutOn()&&st.tut.i<12))showReport()}
function showReport(){const R=st&&st.rep;if(!R||!ov)return;const acts=[];
 const group=list=>{const by={};for(const x of list){const[ic,k]=repKind(x.t);(by[k]=by[k]||[]).push([ic,x])}return Object.entries(by).map(([k,xs])=>`<h3 style="margin:10px 0 4px;font-size:15px">${esc(k)}</h3>${xs.map(([ic,x])=>{const i=acts.push(x.sid)-1;return`<div class="rl${x.sid?' go':''}" ${x.sid?`data-go="${i}"`:''}><span>${ic}</span><span>${esc(x.t)}</span>${x.sid?'<span class="mut">›</span>':''}</div>`}).join('')}`).join('')};
 ov.hidden=false;ov.innerHTML=`<div class="mbox" style="width:min(640px,100%);max-height:calc(100% - 20px);overflow:auto"><h2>${esc(R.label)}</h2>
  <style>#gc .rl{display:grid;grid-template-columns:22px 1fr 12px;gap:6px;padding:4px 6px;border-radius:5px;font-size:14px;line-height:1.35}#gc .rl.go{cursor:pointer}#gc .rl.go:hover{background:rgba(255,255,255,.07)}</style>
  ${R.mine.length?`<h3 style="color:#e9c98a;margin-top:4px">Your realm</h3>${group(R.mine)}`:'<p class="mut">A quiet season for you.</p>'}
  ${R.near.length?`<h3 style="color:#e9c98a;margin-top:14px">Friends and enemies</h3>${group(R.near)}`:''}
  ${R.far.length?`<details style="margin-top:12px"><summary class="mut" style="cursor:pointer">Elsewhere (${R.nFar})</summary>${group(R.far)}</details>`:''}
  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px;flex-wrap:wrap">
   <label class="mut" style="font-size:13px"><input type="checkbox" data-rp="auto" ${repOn()?'checked':''}> Open this report after every turn</label>
   <label class="mut" style="font-size:13px" title="Other nations' armies move without being animated, so turns end sooner."><input type="checkbox" data-rp="fast" ${quickOn()?'checked':''}> Quick computer turns</label>
   <button class="hb gold" data-rp="close">Carry on</button></div></div>`;
 ov.querySelectorAll('[data-go]').forEach(e=>e.onclick=()=>{const sid=acts[+e.dataset.go];ov.hidden=true;ov.innerHTML='';selS=sid;sel=null;cam.x=POS[sid][0];cam.y=POS[sid][1];cam.z=Math.max(cam.z,1.4);clampCam();panel()});
 ov.querySelector('[data-rp="auto"]').onchange=e=>{try{localStorage.setItem('gl_rep',e.target.checked?'1':'0')}catch(x){}};
 ov.querySelector('[data-rp="fast"]').onchange=e=>{try{localStorage.setItem('gl_fast',e.target.checked?'1':'0')}catch(x){}};
 ov.querySelector('[data-rp="close"]').onclick=()=>{ov.hidden=true;ov.innerHTML='';panel()}}
