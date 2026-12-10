
/* ---------- unrest: a captured town does not love its new masters ---------- */
const homeOf=sid=>(st.home&&st.home[sid])||st.own[sid];
const ppl=f=>!f?'none':F[f].troops==='ind'?'ind':BLOC(f)||f;
const kin=(sid,f)=>{const h=homeOf(sid);return h===f||allied(h,f)&&ppl(h)===ppl(f)||ppl(h)===ppl(f)&&ppl(f)!=='none'};
const unr=sid=>(st.unrest&&st.unrest[sid])||0;
const unrF=sid=>1-.7*unr(sid)/100;
function setUnrest(sid,f,how){st.unrest=st.unrest||{};st.hy=st.hy||{};st.hy[sid]=st.year;st.ht=st.ht||{};st.ht[sid]=st.turn;const s=SI[sid];
 if(kin(sid,f)){st.unrest[sid]=how==='capture'?10:0;return}
 let u=how==='capture'?55:how==='treaty'?25:40;if(ppl(homeOf(sid))==='ind'&&F[f].troops!=='ind')u+=15;if(s.k==='city')u+=10;st.unrest[sid]=Math.min(95,u)}
/* a great realm finds its conquests harder to hold: beyond 25 regions, occupied towns grow restless faster */
const overreach=(o,n)=>Math.max(0,((n||countProv())[o]||0)-25)*.06;
function unrestTurn(T){st.unrest=st.unrest||{};st.hy=st.hy||{};st.home=st.home||{...st.own};const cache={n:countProv(),cap:{}};for(const f in F)if(alive(f))cache.cap[f]=seatOf(f);
 for(const s of D.S){const sid=s.id,o=st.own[sid];if(!o||o==='free'){delete st.unrest[sid];continue}let u=unr(sid);
  /* after long, quiet rule the town comes to think of itself as the owner's */
  if(!kin(sid,o)&&st.hy[sid]!=null&&st.year-st.hy[sid]>=15&&u<25){st.home[sid]=o}
  const d=orderParts(sid,cache).d;if(!u&&d<=0)continue;const h=homeOf(sid),held=armyAt(sid).filter(a=>allied(a.f,o));
  u=clamp(u+d*T,0,100);st.unrest[sid]=Math.round(u);
  if(u>=70&&!held.length&&!st.siege[sid]&&Math.random()<Math.min(.6,(u-65)/100*T)){
   const to=alive(h)&&h!==o&&hostile(h,o)?h:'free';const was=o;st.own[sid]=to;st.ht=st.ht||{};st.ht[sid]=st.turn;st.gar[sid]=Math.round(garBase(s)*.4);st.unrest[sid]=15;st.hy[sid]=st.year;dirtyOver=true;refresh();
   const v=/s$/.test(s.n)?'rise':'rises';say(`${s.n} ${v} against the ${F[was].short}${to==='free'?' and declares itself free':` and goes back to the ${F[to].short}`}.`,was);if(to!=='free')say(`${s.n} ${v} and returns to us.`,to);addGrudge(was,to,1)}}}
/* towns grow: see 09b_settle.js (population and levels) */
const growNeed=()=>null;
