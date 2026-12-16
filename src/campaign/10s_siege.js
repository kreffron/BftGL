/* ---------------- sieges ----------------
A siege is a contest of seasons. The garrison eats its stores and dwindles; the besiegers dig their works, one stage a season
(two with engineers): ladders and fascines, a breaching battery if they brought guns, approach trenches, and at last a mine under
the walls. Every stage is there on the battlefield when they storm. Meanwhile sickness thins the siege lines, worst in winter, and
a strong garrison sallies out to wreck the newest works. A place starves out when its stores are gone. */
const SWK=[['ladders','Ladders and fascines','Storming parties climb the walls half again as fast.'],['battery','Breaching battery','The walls facing the siege lines are badly battered before the storm begins.'],
 ['trench','Approach trenches','The storming army starts close under the walls, behind earthworks.'],['mine','A mine under the walls','The mine goes up as the storm begins and blows a breach.']];
/* a place's stores: a season more than its walls' strength; the breaching clock (sg.t) runs on separately and quicker with engineers and heavy guns */
const storesOf=sid=>(holdOf(sid)||1)+(st&&st.tut&&!st.tut.done?0:1);/* the tutorial's siege keeps its old pace */
const swOrder=a=>SWK.map(w=>w[0]).filter(k=>k!=='battery'||a.u.some(u=>KGUN[u.t]&&u.t!=='gat'));
const swList=w=>SWK.filter(x=>w&&w[x[0]]);
function swDig(sg,a){sg.w=sg.w||{};let n=(hasT(a,'engineer')||a.u.some(u=>u.t==='eng'))?2:1;for(const k of swOrder(a)){if(n<=0)break;if(sg.w[k])continue;if(k==='mine'&&(sg.n||0)<2)break;sg.w[k]=1;n--}}
function swHtml(sid){const sg=st.siege[sid];if(!sg)return'';const need=storesOf(sid),left=Math.max(0,Math.ceil(need-(sg.e||0))),w=swList(sg.w);
 return`<p class="mut" style="margin:4px 0">Siege of ${esc(SI[sid].n)}: the garrison has stores for about ${left} more season${left===1?'':'s'}. Works ready: ${w.length?w.map(x=>`<span title="${esc(x[2])}" style="cursor:help;border-bottom:1px dotted">${esc(x[1])}</span>`).join(', '):'none yet'}.</p>`}
function stormPrep(sid){/* storming out of a siege: the breach the guns have made and the works dug are carried onto the battlefield */const sg=st.siege[sid];if(!sg)return;st.breach=st.breach||{};st.breach[sid]=Math.min(.9,sg.t/(holdOf(sid)||1)*.9);st.swk=st.swk||{};st.swk[sid]=Object.assign({},sg.w||{});delete st.siege[sid]}
function sieges(){for(const[sid,sg]of Object.entries(st.siege)){let a=st.armies.find(x=>x.id===sg.by);if(!a||a.at!==sid||!hostile(a.f,st.own[sid])){const f0=a?a.f:sg.f,nb=st.armies.find(x=>x.at===sid&&hostile(x.f,st.own[sid])&&f0&&(x.f===f0||allied(x.f,f0)));if(nb){sg.by=nb.id;a=nb}else{delete st.siege[sid];dirtyOver=true;continue}}
 const s=SI[sid];sg.n=(sg.n||0)+1;sg.t+=(hasT(a,'engineer')?1.5:1)+(a.u.some(u=>u.t==='eng')?.35:0)+(a.u.some(u=>u.t==='how')?.35:0);sg.e=(sg.e||0)+1;st.gar[sid]=Math.round(st.gar[sid]*.88);const need=storesOf(sid);
 if(sg.e>=need){say(`Starved and cut off, the garrison of ${s.n} surrenders.`,a.f);capture(sid,a.f);continue}
 const had=swList(sg.w).length;swDig(sg,a);const got=swList(sg.w).slice(had);if(got.length)say(`Before ${s.n}, ${a.n}'s men finish ${got.map(x=>x[1].toLowerCase()).join(' and ')}.`,a.f);
 /* sickness in the siege lines */const sick=st.season===3?.06:.03;for(const u of a.u)u.s=Math.max(.15,u.s*(1-sick));
 /* the garrison sallies out against the newest works */const gp=garUnits(sid).reduce((t,u)=>t+powerU(u),0),ap=Math.max(1,powerA(a));
 if(st.own[sid]!==st.player&&gp>ap*.45&&Math.random()<clamp(gp/ap,.2,.6)){const w=swList(sg.w),last=w[w.length-1],wreck=last&&Math.random()<.6;if(wreck)delete sg.w[last[0]];for(const u of a.u)u.s=Math.max(.15,u.s*(1-.03-Math.random()*.04));st.gar[sid]=Math.round(st.gar[sid]*.94);
  say(`The garrison of ${s.n} sallies out against ${a.n}'s siege lines${wreck?` and wrecks the ${last[1].toLowerCase()}`:''}.`,a.f)}}}

/* your own garrison sallies out: it marches out of the gates to fight the besiegers in the open before the town. Win and the
siege is broken; lose and the survivors fall back inside. Once a season. */
function canSally(sid){const sg=st.siege[sid];if(!sg||st.own[sid]!==st.player)return'Not your town under siege';if(sg.sallied===st.turn)return'The garrison has already sallied this season';
 if(!st.armies.some(b=>b.id===sg.by&&b.at===sid))return'No besieging army in the lines';if((st.gar[sid]||0)<100)return'Too few men in the garrison to sally';return''}
async function sallyOut(sid){if(canSally(sid))return;const sg=st.siege[sid],by=st.armies.find(b=>b.id===sg.by),s=SI[sid];sg.sallied=st.turn;
 const u=garUnits(sid).filter(x=>x.t!=='art');if(!u.length)return;const keep=Math.max(0,(st.gar[sid]||0)-u.reduce((t,x)=>t+MEN(x.t)*x.s,0));
 const sa={id:'sally_'+sid+'_'+st.turn,f:st.player,n:`${s.n} garrison`,at:sid,from:sid,u,mp:0,path:[],sally:1};st.armies.push(sa);
 say(`The garrison of ${s.n} sallies out against ${by.n}.`,st.player);
 try{await battle(sa,[by],sid,false)}finally{
  const left=st.armies.includes(sa)?sa.u.reduce((t,x)=>t+MEN(x.t)*x.s,0):0;st.armies=st.armies.filter(x=>x!==sa);if(sel===sa)sel=null;
  st.gar[sid]=Math.round(keep+left);const sg2=st.siege[sid],b2=sg2&&st.armies.find(b=>b.id===sg2.by);
  if(sg2&&(!b2||b2.at!==sid)){delete st.siege[sid];say(`The siege of ${s.n} is broken.`,st.player)}
  else if(sg2&&b2&&lastFin&&lastFin.aWin){/* a win that leaves the besiegers in their lines still costs them their newest works */const w=swList(sg2.w),last=w[w.length-1];if(last){delete sg2.w[last[0]];say(`The sally wrecks ${b2.n}'s ${last[1].toLowerCase()}.`,st.player)}}
  dirtyOver=true;save();panel()}}
