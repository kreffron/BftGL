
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
function unrestTurn(T){st.unrest=st.unrest||{};st.hy=st.hy||{};st.home=st.home||{...st.own};const nOwn=countProv();
 for(const s of D.S){const sid=s.id,o=st.own[sid];if(!o||o==='free'){delete st.unrest[sid];continue}let u=unr(sid);
  /* after long, quiet rule the town comes to think of itself as the owner's */
  if(!kin(sid,o)&&st.hy[sid]!=null&&st.year-st.hy[sid]>=15&&u<25){st.home[sid]=o}
  if(!u&&kin(sid,o))continue;
  const occ=!kin(sid,o),h=homeOf(sid),held=st.armies.filter(a=>a.at===sid&&allied(a.f,o));
  let d=-4+(occ?5:0)+(occ&&alive(h)&&hostile(h,o)?3:0)+(occ&&ppl(h)==='ind'&&F[o].troops!=='ind'?3:0)+(st.siege[sid]?5:0)+(occ?overreach(o,nOwn):0)+Math.max(0,ww(o)-60)*.05+govUnrest(o);
  d-=(nat(o,'calm',0)+fx(o,'calm',0))*(kin(sid,o)?1:.5)+(ppl(h)==='ind'?nat(o,'calmInd',0):0);d-=Math.min(8,held.reduce((t,a)=>t+2+.5*a.u.length,0));d-=3*Math.min(1,(st.gar[sid]||0)/garBase(s));
  u=clamp(u+d*T,0,100);st.unrest[sid]=Math.round(u);
  if(u>=70&&!held.length&&!st.siege[sid]&&Math.random()<Math.min(.6,(u-65)/100*T)){
   const to=alive(h)&&h!==o&&hostile(h,o)?h:'free';const was=o;st.own[sid]=to;st.ht=st.ht||{};st.ht[sid]=st.turn;st.gar[sid]=Math.round(garBase(s)*.4);st.unrest[sid]=15;st.hy[sid]=st.year;dirtyOver=true;refresh();
   const v=/s$/.test(s.n)?'rise':'rises';say(`${s.n} ${v} against the ${F[was].short}${to==='free'?' and declares itself free':` and goes back to the ${F[to].short}`}.`,was);if(to!=='free')say(`${s.n} ${v} and returns to us.`,to);addGrudge(was,to,1)}}}
/* ---------- towns grow: farms, markets and peace turn villages into towns and towns into cities ---------- */
const GROWN={village:{to:'town',need:{farm:2,mkt:1},pts:16},town:{to:'city',need:{farm:3,mkt:2,wks:1},pts:28}};
function growNeed(sid){const s=SI[sid],g=GROWN[s.k];if(!g)return null;const miss=Object.entries(g.need).filter(([b,lv])=>bl(sid,b)<lv).map(([b,lv])=>`${BLD[b].n.toLowerCase()} ${lv}`);return{g,miss}}
function growPts(sid){const o=st.own[sid];let p=1;if(!atWar(o))p++;if(ADJ[sid].some(e=>e.k==='road'&&railOn(e)))p++;if(LAKE_OF[sid]&&!blockBy(sid))p+=.5;return p}
function growth(T){st.gp=st.gp||{};st.tt=st.tt||{};
 for(const s of D.S){const sid=s.id,o=st.own[sid];if(!o||o==='free'||F[o].troops==='ind'&&s.k!=='village')continue;const gn=growNeed(sid);if(!gn)continue;
  if(gn.miss.length||unr(sid)>=20||st.siege[sid]){continue}
  st.gp[sid]=(st.gp[sid]||0)+growPts(sid)*T;
  if(st.gp[sid]>=gn.g.pts){st.gp[sid]=0;const was=s.k;st.sk[sid]=gn.g.to;st.tt[sid]=Math.max(s.t,gn.g.to==='city'?3:2);refresh();st.gar[sid]=Math.max(st.gar[sid]||0,Math.round(garBase(SI[sid])*.4));dirtyOver=true;
   say(`${s.n} has grown from a ${was} into a ${gn.g.to}.`,o)}}}