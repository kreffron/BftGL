/* ---------------- managing the regiments of an army (Total War's unit cards) ----------------
Click unit cards to select them, then split them off as a new army, send them to another of your armies standing in the
same place, or dismiss them (their men go home and swell the nation's manpower). Two armies in the same place can be
joined into one. Units keep their marching distance: a unit that has already marched this season does not gain any by
changing armies. */
let uSel={id:null,set:new Set()};
function uSelOf(a){/* the picks are by place in the line, so they lapse when the line changes */const sig=a?a.u.map(u=>u.n).join('|'):'';if(!a||uSel.id!==a.id||uSel.sig!==sig)uSel={id:a?a.id:null,sig,set:new Set()};return uSel.set}
const samePlace=(a,b)=>a!==b&&a.f===b.f&&a.at===b.at&&inField(a)===inField(b)&&(!inField(a)||Math.hypot(a.x-b.x,a.y-b.y)<40);
const matesOf=a=>st.armies.filter(b=>samePlace(a,b));
const canManage=a=>!!a&&a.f===st.player&&isHuman(a.f);
function newArmyLike(a,units){const f=a.f,names=GENS[f]||GENS[F[f].troops==='ind'?'conf':F[f].troops]||['Officer'],used=new Set(st.armies.map(x=>x.n));let n=names.find(x=>!used.has(x));if(!n)n=names[st.nid%names.length]+' '+['II','III','IV','V'][st.nid%4];
 const b={id:st.nid++,f,n,title:'Detached command',at:a.at,from:a.from||a.at,u:units,mp:a.mp,path:[]};if(inField(a)){b.x=a.x+14;b.y=a.y+10;b.fld=true;b._at=a.at}st.armies.push(b);return b}
function dropArmy(a,why){if(a.u.length)return;retireGen(a,why);st.armies=st.armies.filter(x=>x!==a);if(sel===a)sel=null}
function splitOff(a,idx){if(!idx.length||idx.length>=a.u.length)return null;const keep=[],go=[];a.u.forEach((u,i)=>(idx.includes(i)?go:keep).push(u));a.u=keep;const b=newArmyLike(a,go);uSel={id:null,set:new Set()};
 say(`${go.length} unit${go.length>1?'s':''} split off from ${a.n}'s army under ${b.n}.`,a.f);return b}
function moveUnits(a,b,idx){if(!samePlace(a,b))return 0;if(idx.length>=a.u.length&&gen(a).rk>gen(b).rk&&a.u.length+b.u.length<=12)return mergeArmy(a,b);const room=12-b.u.length;if(room<=0)return 0;const pick=idx.slice(0,room),go=[],keep=[];a.u.forEach((u,i)=>(pick.includes(i)?go:keep).push(u));
 a.u=keep;b.u.push(...go);b.mp=Math.min(b.mp,a.mp);uSel={id:null,set:new Set()};if(!a.u.length){say(`${a.n} hands his last units to ${b.n} and goes home.`,a.f);dropArmy(a,'retired');sel=b}else say(`${go.length} unit${go.length>1?'s':''} join ${b.n}'s army.`,a.f);return go.length}
function mergeArmy(a,b){/* the combined army goes to the senior of the two generals; the other hands over his command */
 const ga=gen(a),gb=gen(b);if(ga.rk>gb.rk&&b.u.length+a.u.length<=12+0&&samePlace(a,b)){const n=b.u.length;a.u.push(...b.u);b.u=[];a.mp=Math.min(a.mp,b.mp);say(`${b.n}'s army joins ${a.n}'s; ${a.n} is the senior and keeps command, and ${b.n} goes home.`,a.f);dropArmy(b,'retired');uSel={id:null,set:new Set()};sel=a;return n}
 return moveUnits(a,b,a.u.map((u,i)=>i))}
function dismissUnits(a,idx){const go=a.u.filter((u,i)=>idx.includes(i));if(!go.length)return 0;const men=go.reduce((t,u)=>t+MEN(u.t)*u.s,0);st.fac[a.f].mp=(st.fac[a.f].mp||0)+Math.round(men*.6);
 a.u=a.u.filter((u,i)=>!idx.includes(i));uSel={id:null,set:new Set()};say(`${go.length} unit${go.length>1?'s':''} of ${a.n}'s army ${go.length>1?'are':'is'} sent home; ${Math.round(men*.6)} men return to the farms and the towns.`,a.f);if(!a.u.length)dropArmy(a,'disbanded');return go.length}
function umgrHTML(a){if(!canManage(a))return'';const S=uSelOf(a),n=S.size,M=matesOf(a);
 return`<div class="umgr">${n?`<span class="mut">${n} of ${a.u.length} selected</span>
  ${n<a.u.length?`<button class="ab" data-um="split" title="Make these units a new army here, under a new commander">Split off</button>`:''}
  ${M.map(b=>`<button class="ab" data-um="to" data-b="${b.id}" ${b.u.length>=12?'disabled title="That army is full (12 units)"':`title="Send them to ${esc(b.n)}'s army (${b.u.length} units)"`}>To ${esc(b.n)}</button>`).join('')}
  <button class="ab" data-um="dis" title="Send them home: their men go back to your manpower">Dismiss</button><button class="ab" data-um="clr">Clear</button>`
  :`<span class="mut">Click unit cards to select them${a.u.length>1?' (or <a href="#" data-um="all" style="color:inherit">select all</a>)':''}: split them off, send them to another army here, or dismiss them.</span>`}
  ${!n&&M.length?M.map(b=>`<button class="ab" data-um="merge" data-b="${b.id}" ${b.u.length>=12?'disabled':''} title="Put the two armies together (up to 12 units). The senior general commands; the other goes home.">Join with ${esc(b.n)}</button>`).join(''):''}</div>`}
function umgrWire(L,a){if(!canManage(a))return;const S=uSelOf(a),re=()=>{panel();dirtyOver=true};
 L.querySelectorAll('[data-ucard]').forEach(c=>{const t=()=>{const i=+c.dataset.ucard;S.has(i)?S.delete(i):S.add(i);re()};c.onclick=t;c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}}});
 L.querySelectorAll('[data-um]').forEach(b=>b.onclick=async e=>{e.preventDefault();const k=b.dataset.um,idx=[...S].sort((x,y)=>x-y),o=st.armies.find(x=>x.id===+b.dataset.b);
  if(k==='all'){a.u.forEach((u,i)=>S.add(i));return re()}if(k==='clr'){S.clear();return re()}
  if(k==='split'){const nb=splitOff(a,idx);if(nb){sfx('click');save();re()}return}
  if(k==='to'&&o){if(moveUnits(a,o,idx)){save();re()}return}
  if(k==='merge'&&o){if(mergeArmy(a,o)){save();re()}return}
  if(k==='dis'){const men=Math.round(a.u.filter((u,i)=>S.has(i)).reduce((t,u)=>t+MEN(u.t)*u.s,0));const r=await ask('Dismiss these units?',`<p>${idx.length} unit${idx.length>1?'s':''} (${men} men) will be sent home. About ${Math.round(men*.6)} of them go back to your manpower. This cannot be undone.${idx.length>=a.u.length?` The army will be disbanded and ${esc(a.n)} retires.`:''}</p>`,[['yes','Dismiss them'],['no','Keep them']]);if(r==='yes'){dismissUnits(a,idx);save();re()}}})}
