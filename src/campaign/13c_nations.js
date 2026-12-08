/* ---------------- the Indigenous nations: land, presents and raids ----------------
Settlers press on every Indigenous town that borders a state at peace with it, faster where there are bigger towns and
railways next door. When the pressure is high the strongest neighbour offers to buy the land: the nation can sell (gold now
and an annuity for twenty years), refuse (squatters, bad blood, perhaps war), or, if it is allied with the Crown, appeal
to the Crown for protection. Nations allied with the Crown receive presents each season. */
const PRESS_MAX=16;
const isInd=f=>!!f&&f!=='free'&&F[f]&&F[f].troops==='ind';
function pressNb(sid){const o=st.own[sid];return ADJ[sid].map(e=>e.to).filter(n=>{const q=st.own[n];return q&&q!=='free'&&!isInd(q)&&!hostile(q,o)})}
function landPriceInd(s){return Math.round(120+60*(s.t||0)+townIncome(s)*6)}
async function nationsTurn(T){if(st.mode!=='century'||window.NO_PRESS)return;st.press=st.press||{};const pl=st.player,C=leaderOf('crown');
 /* presents from the Crown's Indian Department */
 if(C&&alive(C))for(const f of Object.keys(F)){if(!isInd(f)||!alive(f)||!allied(f,C)||hostile(f,C))continue;const g=Math.round(20*T);st.fac[f].gold+=g;st.fac[C].gold-=Math.round(g*.5)}
 let talks=false;
 for(const s of D.S){const sid=s.id,o=st.own[sid];if(!isInd(o))continue;const nbs=pressNb(sid);
  if(!nbs.length){st.press[sid]=Math.max(0,(st.press[sid]||0)-T);continue}
  let p=0;for(const n of nbs)p+=1+.5*(SI[n].t||0)+(ADJ[sid].some(e=>e.to===n&&e.r!=null&&railOn(e))?1:0);
  const crownShield=C&&allied(o,C)&&nbs.every(n=>BLOC(st.own[n])==='crown');
  st.press[sid]=Math.min(PRESS_MAX+6,(st.press[sid]||0)+p*.22*T*(st.year<1815?.5:st.year<1835?.9:1.3)*(crownShield?.4:1));
  if(st.press[sid]<PRESS_MAX||talks||(st.talkT&&st.talkT[o]||0)>st.year)continue;
  const buyer=nbs.map(n=>st.own[n]).sort((a,b)=>powerF(b)-powerF(a))[0],price=landPriceInd(s);if(!buyer||st.fac[buyer].gold<price)continue;
  talks=true;st.talkT=st.talkT||{};st.talkT[o]=st.year+4;await landTalks(sid,o,buyer,price)}}
async function landTalks(sid,o,buyer,price){const s=SI[sid],pl=st.player,C=leaderOf('crown');
 let want=true;if(buyer===pl){const k=await ask(`Buy ${s.n}?`,`<p>Your settlers are pressing on the lands of ${esc(F[o].name)} around ${esc(s.n)}. You could offer to buy them.</p>`,[['buy',`Offer ${price} gold`,`If they accept, ${s.n} is yours, and you pay them an annuity of ${Math.round(price*.03)} gold a season for twenty years.`],['no','Not now','']]);want=k==='buy'}
 if(!want){st.press[sid]=PRESS_MAX*.5;return}
 let k;
 if(o===pl){const shield=C&&C!==buyer&&allied(o,C)&&BLOC(buyer)!=='crown';
  k=await ask(`Settlers at ${s.n}`,`<p>Settlers from ${esc(F[buyer].name)} are clearing land and building cabins on your hunting grounds around ${esc(s.n)}. Their government offers to buy the land.</p>`,
   [['sell',`Sell for ${price} gold`,`${s.n} passes to them. They pay you ${Math.round(price*.03)} gold a season for twenty years.`],['refuse','Refuse','The squatters stay; there will be bad blood, and perhaps war.'],...(shield?[['crown','Appeal to the Crown','Your British allies warn the Americans off, for a time.']]:[])])}
 else k=Math.random()<.12+(powerF(buyer)>2*powerF(o)?.2:0)+(st.fac[o].gold<100?.1:0)?'sell':'refuse';
 if(k==='sell'){cede([sid],o,buyer,price);addPay(buyer,o,Math.round(price*.03),20,`Annuity for ${s.n}`);delete st.press[sid];say(`${F[o].name} sell the lands around ${s.n} to ${F[buyer].name} for ${price} gold and an annuity.`,o)}
 else if(k==='crown'){st.press[sid]=PRESS_MAX*.3;addGrudge(buyer,C,1);st.fac[C].gold-=60;say(`The Crown warns ${F[buyer].name} off the lands around ${s.n}.`,o)}
 else{st.press[sid]=PRESS_MAX*.4;if(o===pl)addGrudge(o,buyer,1);
  if(Math.random()<.35){st.gar[sid]=Math.round((st.gar[sid]||0)*.7);say(`Squatters from ${F[buyer].name} clash with the people of ${s.n}.`,o)}
  if(buyer!==pl&&Math.random()<.06&&!hostile(buyer,o)){declare(buyer,o);say(`${F[buyer].name} go to war with ${F[o].name} over the lands around ${s.n}.`,buyer)}}}
function pressHTML(sid){const o=st.own[sid];if(!isInd(o)||st.mode!=='century')return'';const p=Math.round((st.press&&st.press[sid])||0),nbs=pressNb(sid);if(!nbs.length&&!p)return'';
 return`<div class="grow"><span>Settlers</span><span style="text-align:right">${Math.min(p,PRESS_MAX)}/${PRESS_MAX}</span><span class="gbar"><i style="width:${Math.min(100,p/PRESS_MAX*100)}%;background:#b8874a"></i></span></div><p class="mut" style="font-size:12px;margin:2px 0 6px">${nbs.length?`Settlers from ${[...new Set(nbs.map(n=>F[st.own[n]].short))].join(' and ')} press on these lands. When the pressure is full, they will offer to buy.`:'The settlers have drawn back for now.'}</p>`}
function nationsDipHTML(pl){if(!isInd(pl)||st.mode!=='century')return'';const C=leaderOf('crown'),ps=paysOf(pl).filter(p=>p.to===pl);
 const pr=C&&allied(pl,C)&&!hostile(pl,C)?`<b>Presents from the Crown:</b> ${Math.round(20*(tf()))} gold a turn while you are allied with ${esc(F[C].short)}.`:`Allied with the Crown, you would receive its yearly presents.`;
 const press=D.S.filter(s=>st.own[s.id]===pl&&(st.press&&st.press[s.id]||0)>=PRESS_MAX*.6).map(s=>s.n);
 return`<p class="mut" style="margin-top:6px">${pr}${ps.length?` <b>Annuities:</b> ${ps.map(p=>`${p.g} gold a season (${esc(p.why.replace('Annuity for ',''))}, until ${p.until})`).join('; ')}.`:''}${press.length?` <b style="color:#e9c98a">Settlers press hard on ${esc(press.slice(0,4).join(', '))}.</b>`:''}</p>`}
