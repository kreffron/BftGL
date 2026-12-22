/* ---------------- temperaments of the computer's factions ----------------
Each faction the computer plays has a temperament: its usual character, or now and then that of a new leader. It shapes
when it goes to war, how hard a battle it will take on, when it makes peace, whether it trades, how it treats its allies,
whether it will sell land, and what it builds. The temperament is shown on the diplomacy screen. */
const TEMPER={
 exp:{n:'Expansionist',d:'Hungry for land. Quick to make war on a weaker neighbour and slow to give back what it has taken.',war:1.3,odds:.95,peace:.7,trade:.9,ally:.9,sell:.6,bias:{bar:1.4,road:1.3}},
 cau:{n:'Cautious',d:'Guards what it has. Rarely starts a war, fights only with the odds well in its favour, and takes peace when it is offered.',war:.5,odds:1.35,peace:1.5,trade:1,ally:1.15,sell:.8,bias:{def:2,church:1.3}},
 mer:{n:'Mercantile',d:'Lives by trade. Welcomes agreements, dislikes wars that close its markets, and builds markets and harbours first.',war:.6,odds:1.15,peace:1.35,trade:1.6,ally:1,sell:1,bias:{mkt:1.5,port:1.5,road:1.2,inn:1.4}},
 loy:{n:'Loyal',d:'Keeps its word. Stands by its allies, answers their call to war, and is not easily turned against them.',war:.8,odds:1.1,peace:1,trade:1.1,ally:1.5,call:.95,sell:.7},
 prd:{n:'Proud',d:'Never forgets an insult. Holds a grudge, fights on when beaten, and asks a high price for its land or for peace.',war:1.1,odds:1,peace:.55,trade:.8,ally:.9,sell:.3,grudge:1.6,bias:{bar:1.2}},
 opp:{n:'Opportunist',d:'Strikes where others are weak: a neighbour already at war elsewhere, or one whose armies are gone.',war:1,odds:1.05,peace:1.1,trade:1.1,ally:.8,sell:.9,opp:1}};
const TEMPER0={us:'exp',ny:'mer',pa:'mer',ne:'cau',car:'prd',oh:'exp',ky:'exp',mo:'exp',gb:'cau',lc:'loy',mar:'loy',spain:'cau',csa:'prd',pat:'prd',fen:'opp',
 conf:'prd',miami:'prd',lenape:'cau',wyandot:'loy',odawa:'loy',ojibwe:'cau',miss:'loy',pota:'opp',sauk:'prd',six:'loy',cherokee:'mer',chickasaw:'opp'};
function tempRoll(f,first){/* mostly the faction's usual character; sometimes a leader with his own */const d=TEMPER0[f]||'cau',ks=Object.keys(TEMPER);return Math.random()<(first?.8:.55)?d:ks[Math.floor(Math.random()*ks.length)]}
function tempKey(f){if(!st||!F[f]||f==='free')return null;st.temper=st.temper||{};if(!TEMPER[st.temper[f]])st.temper[f]=tempRoll(f,true);return st.temper[f]}
const tempOf=f=>TEMPER[tempKey(f)]||null;
/* a temperament's number for a computer faction; humans decide for themselves */
const tm=(f,k,def=1)=>{if(!st||!f||isHuman(f))return def;const t=tempOf(f);return t&&t[k]!=null?t[k]:def};
const tmBias=(f,b)=>{const t=!isHuman(f)&&tempOf(f);return t&&t.bias&&t.bias[b]||1};
function tempNewLeader(f){/* a change of leader may change the character of the government */if(!st||!F[f]||f==='free')return;st.temper=st.temper||{};const was=st.temper[f],now=tempRoll(f,false);st.temper[f]=now;
 if(was&&was!==now&&f!==st.player&&!isHuman(f)&&(border(f,st.player)||hostile(f,st.player)||allied(f,st.player)))say(`The new leader of the ${F[f].short} is ${TEMPER[now].n.toLowerCase()}, where the last was ${TEMPER[was].n.toLowerCase()}.`,f)}
function tempLine(f){const t=tempOf(f);if(!t||isHuman(f))return'';return`<span class="temper" title="${esc(t.d)}">${esc(t.n)}</span>`}

/* ---------------- defensive alliances ----------------
A faction the computer plays that is threatened by a stronger, warlike neighbour looks for friends among that neighbour's
other enemies and victims. If one of them is you, its envoy brings you the offer. */
function threatOf(f){/* the most dangerous faction bearing on f: an enemy at war with it, or a much stronger warlike neighbour */let best=null,bs=0;const sf=Math.max(1,strength(f));
 for(const t of Object.keys(F)){if(t===f||t==='free'||!alive(t)||allied(f,t)||(BLOC(f)&&BLOC(f)===BLOC(t)))continue;const at=hostile(f,t),bd=border(f,t);if(!at&&!bd)continue;
  const r=strength(t)/sf,warlike=(AGGR[t]!=null?AGGR[t]:.3)*tm(t,'war')+(grudge(t,f)?.3:0);const sc=at?r*1.5:r>=1.5&&warlike>=.35?r*warlike:0;if(sc>bs){bs=sc;best=t}}
 return bs>=1.2?best:null}
async function allyCalls(){/* an ally of yours has been attacked: will you stand by it? */const pl=st.player,q=st.allyCall||[];st.allyCall=[];
 for(const c of q){const{b,a}=c;if(!alive(b)||!alive(a)||!allied(pl,b)||hostile(pl,a)||!hostile(b,a)||st.turn-c.t>2)continue;
  const k=await ask('An ally is attacked',`<p>Your allies, the ${esc(F[b].name.replace(/^The /,""))}, have been attacked by ${esc(F[a].name)}. They call on you to honour the alliance.</p>`,[['yes','Stand by them',`War with the ${F[a].short}.`],['no','Stay out of it',`The alliance with the ${F[b].short} ends, and they will remember it.`]]);
  if(k==='yes'){declare(pl,a,true,true);say(`You go to war with the ${F[a].short} at the side of the ${F[b].short}.`,pl)}else{st.ally=st.ally.filter(p=>p!==pk(pl,b));addGrudge(b,pl,1);say(`The ${F[b].short} end their alliance with you.`,pl)}}}
async function aiPacts(){await allyCalls();if(st.mode!=='century'||st.scn)return;st.pactCool=st.pactCool||{};const pl=st.player;
 const fs=Object.keys(F).filter(f=>f!=='free'&&alive(f)&&!isHuman(f)&&!BLOC(f)&&(st.pactCool[f]||0)<=st.turn).sort(()=>Math.random()-.5);
 for(const f of fs){if(Math.random()>.3&&!envoyWaiting(f,'ally'))continue;const T=threatOf(f);if(!T)continue;const mine=st.ally.filter(p=>p.split('|').includes(f)).length;if(mine>=2)continue;
  const cands=Object.keys(F).filter(o=>o!==f&&o!==T&&o!=='free'&&alive(o)&&!hostile(o,f)&&!allied(o,f)&&(!BLOC(o)||o===pl&&!BLOC(pl))&&grudge(f,o)<2&&grudge(o,f)<2&&(hostile(o,T)||border(o,T)&&strength(T)>strength(o)*1.2)&&(border(o,f)||border(o,T)));
  if(!cands.length)continue;const o=cands.sort((a,b)=>(hostile(b,T)-hostile(a,T))||(strength(b)-strength(a)))[0];
  if(o===pl){if(!envoyReady(f,'ally')){st.pactCool[f]=st.turn+1;continue}envoyDone(f);st.pactCool[f]=st.turn+8;
    const why=hostile(o,T)?`You are both at war with the ${F[T].short}.`:`The ${F[T].short} threaten you both.`,t=tempOf(f);
    const k=await ask('An alliance is offered',`<p>${esc(F[f].name)} send an envoy to propose an alliance. ${esc(why)}</p>${t?`<p class="mut">Their government is ${esc(t.n.toLowerCase())}: ${esc(t.d)}</p>`:''}<p class="mut">Allies are expected to join each other's wars.</p>`,[['yes','Accept',''],['no','Decline','']]);
    if(k==='yes'){ally(pl,f);say(`An alliance with the ${F[f].short}.`,pl)}continue}
  st.pactCool[f]=st.turn+6;
  if(isHuman(o))continue;
  const p=.25*tm(f,'ally')*tm(o,'ally')*(hostile(o,T)?1.6:1);if(Math.random()>p)continue;
  ally(f,o);
  if(border(f,pl)||border(o,pl)||hostile(T,pl)||T===pl)say(`The ${F[f].short} and the ${F[o].short} make an alliance against the ${F[T].short}.`,f)}}
