/* ---------------- dispatches: the column of messages down the left of the map ----------------
As in Medieval II, each turn's news arrives as a column of icons on the left of the map, one icon for each kind of news:
battles, diplomacy, unrest, generals, research, building, the lakes, news from abroad, world events, and decisions still
to make. Click one to read it, dismiss it when done (or right-click it). Decisions brought by the world's events wait
in the column for an answer, and the season cannot end until they are answered. Messages you have read clear when the
turn ends; unread ones stay. */
let pendQ=[],QA=false,dqN=0;/* decisions waiting (kept in memory, not saved), and the switch that files asks here */
const MK={/* kind: label, icon (24 x 24, drawn in ink) */
 mis:['Orders from home','<path d="M6 3h10l3 3v15H6zM9 8h7M9 11h7M9 14h4"/><circle cx="16" cy="17" r="3"/>'],
 dec:['Decision to make','<path d="M20 3C11 5 7 10 5 20M5 20l2-1M20 3c-1 5-4 9-9 11M9 9l3 3"/>'],
 world:['World event','<path d="M7 4h11a2 2 0 0 1 0 4h-2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1h10M7 4a2 2 0 0 0-2 2v11M7 4a2 2 0 0 1 2 2v2h9M9 11h5M9 14h5"/>'],
 report:['Season report','<path d="M5 3h12l2 2v16H5zM8 8h8M8 12h8M8 16h5"/>'],
 battle:['Battles and sieges','<path d="M4 20 17 7M17 7l2-3 1 1-3 2M20 20 7 7M7 7 5 4 4 5l3 2M3 17l4 4M21 17l-4 4"/>'],
 dip:['Diplomacy','<path d="M3 6h18v13H3zM3 7l9 7 9-7"/><circle cx="12" cy="16" r="1.6"/>'],
 unrest:['Unrest','<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 1 3 3 4 1-3 0-5 0-8z"/>'],
 gen:['Generals','<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.3 6L12 16.5 6.6 19.4l1.3-6L3.4 9.3l6-.7z"/>'],
 res:['Research','<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>'],
 build:['Building and growth','<path d="M13 3l7 7-3 3-7-7zM11 8l-8 8 3 3 8-8"/>'],
 naval:['On the water','<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 10h8M5 14a7 7 0 0 0 14 0M5 14l-1 2M19 14l1 2"/>'],
 other:['News','<path d="M4 4h13v16H6a2 2 0 0 1-2-2zM17 8h3v10a2 2 0 0 1-2 2M7 8h7M7 12h7M7 16h4"/>'],
 abroad:['News from abroad','<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'],
 agent:['Agents','<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'],
 done:['Decision made','<path d="M12 3 20 7v6c0 4-3 7-8 8-5-1-8-4-8-8V7zM8 12l3 3 5-6"/>']};
const REPK={'Agents':'agent','Generals':'gen','Battles and sieges':'battle','Unrest':'unrest','Diplomacy':'dip','Research':'res','Building and growth':'build','On the water':'naval','Other news':'other'};
const dqIcon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${(MK[k]||MK.other)[1]}</svg>`;
/* a painted plate at the head of a scroll, chosen by what the news is about */
function evScene(k,t){t=String(t||'').toLowerCase();if(k==='dip')return'dip';if(k==='unrest')return'unrest';if(k==='res')return'res';if(k==='build')return'build';if(k==='naval')return'naval';if(k==='agent')return'agent';if(k==='gen')return'gen';
 if(/siege|besieg|storm|garrison|walls|fort\b/.test(t))return'siege';if(/fleet|ship|squadron|lake|gunboat|naval/.test(t))return'naval';if(/battle|army|defeat|victory|march|invad|attack|war\b/.test(t))return'battle';
 if(/treaty|peace|alliance|trade|envoy|offer|truce|join/.test(t))return'dip';if(/riot|revolt|fire|plague|sick|fever|unrest|rebel/.test(t))return'unrest';if(/winter|snow|ice|frost/.test(t))return'winter';if(/spy|agent|secret/.test(t))return'agent';
 if(/research|invent|study|discover|college/.test(t))return'res';return k==='battle'?'battle':'town'}
const evPic=(k,t,slim)=>{if(!window.TW||isMob())return'';const sc=evScene(k,t),n=String(t||'').length,yr=st&&st.year,nia=/niagara|queenston|chippawa|fort erie|fort george|lundy|black rock/i.test(String(t||''))&&n%2,nat=/\b(ojibwe|odawa|ottawa|potawatomi|shawnee|miami|wyandot|lenape|sauk|six nations|mohawk|haudenosaunee|cherokee|chickasaw|confederacy of tecumseh|tecumseh|the nations|council fire|warriors)\b/i.test(String(t||''))&&(sc==='dip'||sc==='town'||sc==='agent'||sc==='unrest'),pk=!TW.paintFor?null:nat?TW.paintFor('native',n,yr):/thames|moraviantown|river raisin/i.test(String(t||''))&&(sc==='battle')?'thames_raisin':nia&&(sc==='battle'||sc==='siege'||sc==='town')?'niagara_view':TW.paintFor(sc,n>>1,yr);
 /* a painting of the war for some battles and every few naval reports; the drawn scenes for the rest */
 return`<div class="evpic${slim?' slim':''}${pk?' art':''}">${pk?TW.painting(pk):TW.scene(sc,520,slim?110:170,n)}</div>`};
const whenNow=()=>tf()>1?`${st.year}`:`${SEAS[st.season]} ${st.year}`;
function msgAdd(m){if(!st)return null;st.msgs=st.msgs||[];m.id=st.mid=(st.mid||0)+1;m.turn=st.turn;m.f=m.f||st.player;m.when=m.when||whenNow();m.read=!!m.read;st.msgs.push(m);
 if(st.msgs.length>28)st.msgs.splice(0,st.msgs.length-28);drawQ();return m}
function msgClearTurn(){/* the turn ends: last turn's news goes, read or not; a world event stays until it has been read */
 if(st&&st.msgs)st.msgs=st.msgs.filter(m=>m.k==='world'&&!m.read)}
const myPend=()=>pendQ.filter(d=>d.g===st&&d.f===st.player);
function myMsgs(){return(st&&st.msgs||[]).filter(m=>m.f===st.player)}
function drawQ(){if(!root||!st)return;const Q=root.querySelector('#gcdq');if(!Q)return;const ds=myPend(),ms=myMsgs(),sig=ds.map(d=>d.id).join()+'|'+ms.map(m=>m.id+(m.read?'r':'')).join();if(Q._sig===sig)return;Q._sig=sig;
 const order=k=>k==='world'?0:k==='report'?1:2,list=ms.slice().sort((a,b)=>order(a.k)-order(b.k)||a.id-b.id);
 const item=(id,k,t,cls)=>`<li><button class="dqi k-${k}${cls}" data-m="${id}" aria-label="${esc((MK[k]||MK.other)[0]+': '+t)}">${dqIcon(k)}<span class="dql"><b>${esc((MK[k]||MK.other)[0])}</b>${esc(t)}</span></button></li>`;
 Q.innerHTML=ds.map(d=>item(d.id,'dec',d.t,' new pend')).join('')+list.map(m=>item(m.id,m.k,m.t,m.read?'':' new')).join('')+
  (ms.length>1?`<li><button class="dqc" data-m="clear" title="Dismiss every message except decisions">Dismiss all</button></li>`:'');
 Q.hidden=!Q.children.length;root.querySelector('.mapw').classList.toggle('hasq',!Q.hidden)}
function wireQ(){const Q=root.querySelector('#gcdq');if(!Q||Q._w)return;Q._w=1;
 Q.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b||busy)return;const id=b.dataset.m;
  if(id==='clear'){st.msgs=(st.msgs||[]).filter(m=>m.f!==st.player);drawQ();save();return}
  const d=pendQ.find(x=>x.id===id);if(d)return openDec(d);const m=myMsgs().find(x=>String(x.id)===id);if(m)msgOpen(m)});
 Q.addEventListener('contextmenu',e=>{const b=e.target.closest('[data-m]');if(!b)return;e.preventDefault();const id=b.dataset.m;if(pendQ.some(x=>x.id===id))return;st.msgs=(st.msgs||[]).filter(m=>String(m.id)!==id);drawQ();save()})}
function jumpTo(sid){if(!sid||!POS[sid])return;selS=sid;sel=null;selG=null;cam.x=POS[sid][0];cam.y=POS[sid][1];cam.z=Math.max(cam.z,1.4);clampCam();panel()}
function msgOpen(m){if(m.k==='report'){m.read=true;drawQ();return showReport()}m.read=true;drawQ();const go=[];
 const L=m.lines||[],two=L.some(x=>x.g==='mine')&&L.some(x=>x.g==='near');let gp=null;const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
 const body=m.html||`<div class="dqb">${L.map(x=>{const i=x.sid?go.push(x.sid)-1:-1,hd=two&&x.g!==gp?`<h3>${x.g==='mine'?'Your realm':'Friends and enemies'}</h3>`:'';gp=x.g;return`${hd}<p class="rl${i>=0?' go':''}" ${i>=0?`data-go="${i}"`:''}><span>${esc(cap(x.t))}</span>${i>=0?'<span class="mut">Show</span>':''}</p>`}).join('')}</div>`;
 ov.hidden=false;ov.innerHTML=`<div class="mbox msg"><p class="gk">${esc((MK[m.k]||MK.other)[0])}, ${esc(m.when)}</p><h2>${esc(m.h||m.t)}</h2>${evPic(m.k,(m.h||m.t)+' '+(m.lines||[]).slice(0,3).map(x=>x.t).join(' '),m.lines&&m.lines.length>6)}${body}
  <div class="pick"><button data-mq="drop">Dismiss</button><button data-mq="keep">Close</button></div></div>`;
 const shut=()=>{ov.hidden=true;ov.innerHTML='';panel()};
 ov.querySelectorAll('[data-go]').forEach(e=>e.onclick=()=>{shut();jumpTo(go[+e.dataset.go])});
 ov.querySelector('[data-mq="drop"]').onclick=()=>{st.msgs=st.msgs.filter(x=>x!==m);shut();save()};ov.querySelector('[data-mq="keep"]').onclick=shut}
function openDec(d){/* a decision from the column: answer it now, or leave it for later */ov.hidden=false;
 ov.innerHTML=`<div class="mbox${d.cls?' '+d.cls:''}"><p class="gk">Decision to make, ${esc(d.when)}</p><h2>${esc(d.t)}</h2>${evPic('dec',d.t+' '+d.html.slice(0,300))}${d.html}<div class="pick">${d.btns.map(([k,l,s])=>`<button data-k="${k}">${esc(l)}${s?`<small>${esc(s)}</small>`:''}</button>`).join('')}</div>
  <p class="mut later"><button class="lnk" data-mq="keep">Decide later</button> The season cannot end until you decide.</p></div>`;
 ov.querySelectorAll('.pick button').forEach(b=>b.onclick=()=>{ov.hidden=true;ov.innerHTML='';pendQ=pendQ.filter(x=>x!==d);
  const l=(d.btns.find(x=>x[0]===b.dataset.k)||[])[1]||'';msgAdd({k:'done',t:d.t,html:`${d.html}<p class="chose">You chose: ${esc(l)}.</p>`,read:true,when:d.when});d.res(b.dataset.k);panel()});
 ov.querySelector('[data-mq="keep"]').onclick=()=>{ov.hidden=true;ov.innerHTML='';panel()}}
function queueAsk(title,html,btns,cls){/* called by ask() while the world's events are being told */
 if(btns.length===1){msgAdd({k:'world',t:title,html});return Promise.resolve(btns[0][0])}
 return new Promise(res=>{pendQ.push({id:'d'+(++dqN),g:st,f:st.player,t:title,html,btns,cls,res,when:whenNow()});drawQ()})}
function recordAsk(title,html,btns,k){/* a decision answered in a pop-up while the turn was played out goes in the column too */
 if(!busy||btns.length<2||btns.some(b=>/^(auto|fight|siege|attack|storm|raid|land|retreat|withdraw)$/.test(b[0])))return;
 const l=(btns.find(x=>x[0]===k)||[])[1]||'';msgAdd({k:'done',t:title,html:`${html}<p class="chose">You chose: ${esc(l)}.</p>`,read:true})}
function repToQ(R){/* the season's report, filed as one message for each kind of news */
 msgAdd({k:'report',t:R.label,read:false});const by={};for(const[g,L]of[['mine',R.mine],['near',R.near]])for(const x of L){const k=REPK[repKind(x.t)[1]]||'other';(by[k]=by[k]||[]).push({t:x.t,sid:x.sid,g})}
 for(const k of['battle','dip','agent','unrest','gen','naval','res','build','other'])if(by[k])msgAdd({k,t:(t=>t.charAt(0).toUpperCase()+t.slice(1))(by[k][0].t.replace(/\.$/,'').slice(0,70))+(by[k].length>1?`, and ${by[k].length-1} more`:''),h:by[k].length>1?MK[k][0]:(t=>t.charAt(0).toUpperCase()+t.slice(1))(by[k][0].t.replace(/\.$/,'')),lines:by[k],when:R.label});
 if(R.far.length)msgAdd({k:'abroad',t:`${R.nFar} report${R.nFar>1?'s':''} from abroad`,h:'News from abroad',lines:R.far.map(x=>({t:x.t,sid:x.sid})),when:R.label})}
function qAfterTurn(){/* the turn is over: open the first decision waiting, or else the first world event */
 if(window.CAMP_AUTO||!ov||!ov.hidden||st.done)return;const d=myPend()[0];if(d)return openDec(d);
 const w=myMsgs().find(m=>m.k==='world'&&!m.read&&m.turn===st.turn);if(w)msgOpen(w)}
function ovDismissBtn(){/* the button that closes whatever is open, if it can simply be closed */if(!ov||ov.hidden)return null;const box=ov.querySelector('.mbox');if(!box)return null;
 let b=box.querySelector('[data-mq="keep"],[data-rp="close"],[data-k="close"],[data-k="back"],[data-x="close"]');
 if(!b){const bs=[...box.querySelectorAll('.pick button')];if(bs.length===1)b=bs[0]}
 if(!b)b=[...box.querySelectorAll('button')].find(x=>/^(close|carry on|back|done|cancel|not now|keep playing|continue|back to the map)$/i.test(x.textContent.trim()));return b}
function ovDecorate(){/* a close cross in the corner of anything that can be closed */const box=ov&&ov.querySelector('.mbox');if(!box||box.querySelector('.mx'))return;if(!ovDismissBtn())return;
 const x=document.createElement('button');x.className='mx';x.type='button';x.setAttribute('aria-label','Close');x.title='Close (Esc)';x.textContent='×';x.onclick=()=>{const b=ovDismissBtn();if(b)b.click()};box.prepend(x)}
