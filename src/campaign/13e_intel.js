/* ---------------- scouts and spies ----------------
Scouts: an army can send out scouts (a little gold, once a season), who see twice as far as the army until the next turn.
Indigenous scouts see farther still. Spies work from any town you know of: learn the owner's plans (all their armies
shown for three turns), stir up unrest, or sabotage a building or the work in hand. Spies can fail, and caught spies cause
bad blood. Enemies at war with you send agitators of their own. */
const SCOUT_C=25,SPY={plans:{n:'Learn their plans',c:120,p:.65,d:'All their armies are shown to you for three turns.'},stir:{n:'Stir up unrest',c:100,p:.55,d:'Unrest in this town rises sharply.'},sabotage:{n:'Sabotage',c:150,p:.5,d:'A building here loses a level, or the work in hand is set back.'}};
function scoutR(f){return SIGHT*2*(F[f].troops==='ind'?1.3:1)*(has(f,'scouts')?1.2:1)}
function sendScouts(a){const g=st.fac[a.f];if(a.scT===st.turn||g.gold<SCOUT_C)return false;g.gold-=SCOUT_C;a.scT=st.turn;const s=SI[a.at];st.scouts=(st.scouts||[]).filter(e=>e.until>=st.turn);st.scouts.push({f:a.f,x:s.x,y:s.y,r:scoutR(a.f),until:st.turn+1});
 if(a.f===st.player){fogKey='';fogUpdate(true);say(`${a.n}'s scouts ride out from ${s.n}.`,a.f)}return true}
const intelOn=(f,o)=>!!(st.intel&&st.intel[f]&&(st.intel[f][o]||0)>=st.turn);
function spyChance(f,sid,k){const o=st.own[sid];return clamp(SPY[k].p-(has(o,'telegraph')?.1:0)+(F[f].troops==='ind'&&k!=='sabotage'?.05:0)-(dif()===2&&o!==st.player?.05:0),.15,.9)}
function spy(f,sid,k,win){/* win given: a spy on the spot has already paid and thrown the dice */const o=st.own[sid],s=SI[sid],g=st.fac[f],M=SPY[k];if(!o||o===f)return null;if(win==null){if(g.gold<M.c||(st.spyT&&st.spyT[f]===st.turn))return null;g.gold-=M.c;st.spyT=st.spyT||{};st.spyT[f]=st.turn}
 if(win!=null?win:Math.random()<spyChance(f,sid,k)){
  if(k==='plans'){st.intel=st.intel||{};st.intel[f]=st.intel[f]||{};st.intel[f][o]=st.turn+3;fogKey='';return`Your agents learn the plans of the ${F[o].short}: their armies are known to you for three turns.`}
  if(k==='stir'){st.unrest=st.unrest||{};st.unrest[sid]=Math.min(100,unr(sid)+(kin(sid,o)?15:25));return`Your agents stir up trouble in ${s.n}.`}
  const b=['bar','mkt','farm','wks'].filter(x=>bl(sid,x)>0),q=st.bq.find(q=>q.sid===sid)||st.train.find(q=>q.sid===sid);
  if(q&&(!b.length||Math.random()<.5)){q.left+=2;return`Saboteurs set back the work at ${s.n} by two seasons.`}
  if(b.length){const x=b[Math.floor(Math.random()*b.length)];st.bld[sid][x]--;return`Saboteurs burn the ${BLD[x].n.toLowerCase()} at ${s.n}.`}
  return`Your saboteurs find nothing worth burning at ${s.n}.`}
 if(Math.random()<.5){addGrudge(o,f,1);if(o===st.player||f===st.player)say(`A ${F[f].short} spy is caught at ${s.n}.`,o);return`Your agent is caught at ${s.n}. The ${F[o].short} will not forget it.`}
 return`Your agent at ${s.n} comes back with nothing.`}
function spyHTML(sid,pl){const o=st.own[sid];if(!o||o===pl||fogSt(sid)==='u')return'';const g=st.fac[pl],used=st.spyT&&st.spyT[pl]===st.turn;
 return`<h3>Agents</h3>${Object.entries(SPY).map(([k,M])=>`<button class="ab" style="display:block;width:100%;text-align:left;margin:4px 0" data-spy="${k}" ${used||g.gold<M.c?'disabled':''}>${esc(M.n)}<br><span class="mut">${M.c} gold · about ${Math.round(spyChance(pl,sid,k)*100)}% chance · ${esc(M.d)}</span></button>`).join('')}<p class="mut" style="font-size:12px;margin:2px 0 6px">${used?'Your agents are already out this season.':'One mission a season. A caught spy causes bad blood'+(allied(o,pl)?', even with friends':'')+'.'}${intelOn(pl,o)?` You know the ${esc(F[o].short)} plans until turn ${st.intel[pl][o]}.`:''}</p>`}
function wireSpy(L,pl,sid){L.querySelectorAll('[data-spy]').forEach(b=>b.onclick=()=>{const r=spy(pl,sid,b.dataset.spy);if(r)say(r,pl);fogUpdate(true);dirtyOver=true;panel();save()})}
function aiAgitators(){/* enemies at war with the player sometimes pay agitators in a border town (before there were agents on the map) */const pl=st.player;if(st.ag||st.mode!=='century'&&st.turn<3)return;
 for(const f of Object.keys(F)){if(f===pl||!alive(f)||!hostile(f,pl)||st.fac[f].gold<400||Math.random()>.06)continue;
  const near=D.S.filter(s=>st.own[s.id]===pl&&ADJ[s.id].some(e=>st.own[e.to]===f));if(!near.length)continue;const s=near[Math.floor(Math.random()*near.length)];
  st.fac[f].gold-=100;st.unrest=st.unrest||{};st.unrest[s.id]=Math.min(100,unr(s.id)+12);say(`Agitators paid by the ${F[f].short} stir up trouble in ${s.n}.`,pl)}}
