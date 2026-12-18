/* ---------------- politics at home ----------------
War-weariness: every nation at war grows tired of it, faster when it loses towns, and recovers in peace. Past 40 it cuts
income, past 50 it stirs unrest everywhere, and tired nations make peace more readily. When the player's people reach 70
and 90, a peace party demands an end to the war.
Elections: the American states go to the polls every four years. Approval rests on weariness, conquests, money and
order; the player chooses what to campaign on, and losing has a price.
Governors: London sends each colony a new governor every six years or so; the player picks between two candidates. */
const ww=f=>(st.ww&&st.ww[f])||0;
/* a war for the Union itself: both sides tire of it more slowly */
const civilWar=f=>alive('csa')&&(f==='csa'?atWar('csa'):BLOC(f)==='union'&&hostile(f,'csa'));
const wwInc=f=>1-Math.max(0,ww(f)-40)/240;   /* income lost to weariness: up to 25% */
const GOVT={reform:{n:'a reformer',d:'Unrest falls faster in every town, and weariness fades quicker.'},soldier:{n:'a soldier',d:'Your people tire of war more slowly.'},tory:{n:'a Tory of the old school',d:'Income +10%, but every town is a little more restless.'},merchant:{n:'a man of business',d:'Income +6%, and trade agreements come easier.'}};
const GOVN={gb:['Maitland','Colborne','Head','Arthur','Sydenham','Bagot','Metcalfe','Elgin','Head','Monck','Lisgar','Dufferin','Lorne','Lansdowne','Stanley','Aberdeen'],
 lc:['Craig','Prevost','Sherbrooke','Richmond','Dalhousie','Aylmer','Gosford','Durham','Colborne','Thomson','Cathcart','Elgin','Head','Monck','Young'],
 mar:['Wentworth','Sherbrooke','Kempt','Maitland','Campbell','Falkland','Harvey','Le Marchant','Mulgrave','Doyle','Archibald','Richey']};
const govOf=f=>st.gov&&st.gov[f];
const govIs=(f,t)=>{const g=govOf(f);return!!g&&g.tr===t};
function govInc(f){return govIs(f,'tory')?1.1:govIs(f,'merchant')?1.06:1}
function govUnrest(o){return govIs(o,'reform')?-1.5:govIs(o,'tory')?1:0}
async function politicsTurn(T){st.ww=st.ww||{};st.pT=st.pT||{};const now=countProv(),pl=st.player;
 for(const f in F){if(!alive(f)||f==='free')continue;const lost=Math.max(0,(st.pT[f]||now[f]||0)-(now[f]||0)),won=Math.max(0,(now[f]||0)-(st.pT[f]||0));let w=ww(f);
  if(atWar(f)){const longest=Math.max(0,...st.war.filter(p=>p.split('|').includes(f)).map(p=>st.turn-(st.warSince[p]||st.turn)));w+=(1.2+(longest>8?.6:0))*T*(govIs(f,'soldier')?.6:1)*(civilWar(f)?.5:1)+5*lost*(civilWar(f)?.6:1)-2*won}
  else w-=(4+(govIs(f,'reform')?2:0))*T;
  st.ww[f]=clamp(Math.round(w),0,100);st.pT[f]=now[f]||0}
 if(st.mode!=='century'||!alive(pl))return;
 /* the peace party */
 const w=ww(pl);st.wwAsk=st.wwAsk||{};
 for(const lvl of[90,70])if(w>=lvl&&atWar(pl)&&(st.wwAsk[lvl]||0)<st.year){st.wwAsk[lvl]=st.year+3;const foe=st.war.filter(p=>p.split('|').includes(pl)).map(p=>p.split('|').find(x=>x!==pl)).sort((a,b)=>powerF(b)-powerF(a))[0];if(!foe)break;
  const k=await ask('The peace party',`<p>Your people are ${lvl>=90?'sick':'tired'} of war (weariness ${w}). Petitions pour in, and ${lvl>=90?'there are riots in the towns':'the newspapers call for peace'}.</p>`,[['peace',BLOC(pl)&&!isLead(pl)&&BLOC(foe)!==BLOC(pl)?`Press ${F[leaderOf(BLOC(pl))].short} leaders to make peace with ${F[foe].name}`:`Make peace with ${F[foe].name}`,'Each side keeps what it holds. Weariness falls quickly.'],['on','Fight on',`Every town grows more restless${lvl>=90?', and 200 gold goes to keeping order':''}.`]]);
  if(k==='peace'){const L=BLOC(pl)&&!isLead(pl)&&BLOC(foe)!==BLOC(pl)?leaderOf(BLOC(pl)):null;if(L&&hostile(L,foe)){if(Math.random()<.6){makePeace(L,foe);say(`Petitions from your people help push ${F[L].name} to make peace with ${F[foe].name}.`,pl)}else say(`${F[L].name} will not hear of peace with ${F[foe].name}.`,pl)}else makePeace(pl,foe);st.ww[pl]=Math.max(0,w-25)}
  else{st.unrest=st.unrest||{};for(const s of D.S)if(st.own[s.id]===pl)st.unrest[s.id]=Math.min(100,unr(s.id)+(lvl>=90?15:8));if(lvl>=90)st.fac[pl].gold=Math.max(0,st.fac[pl].gold-200)}break}
 /* elections in the states */
 if(BLOC(pl)==='union'&&st.year%4===0&&(st.elec||0)<st.year){st.elec=st.year;await election(pl)}
 /* governors for the colonies */
 st.gov=st.gov||{};for(const f of['gb','lc','mar']){if(!alive(f))continue;const g=st.gov[f];if(g&&g.until>st.year)continue;await newGovernor(f)}}
function approval(f){const now=countProv()[f]||0,start=(st.eT&&st.eT[f])!=null?st.eT[f]:now,own=D.S.filter(s=>st.own[s.id]===f);const avgU=own.length?own.reduce((t,s)=>t+unr(s.id),0)/own.length:0;
 return Math.round(clamp(58-ww(f)*.45+(now-start)*3+(st.fac[f].gold>=500?5:0)-avgU*.3,5,95))}
async function election(f){const a=approval(f),war=atWar(f);st.eT=st.eT||{};
 const k=await ask(`Elections, ${st.year}`,`<p>The voters of ${esc(F[f].name)} go to the polls. Your party stands at about <b>${a}%</b>${a>=50?', ahead, but not safely.':', behind.'}</p><p class="mut">Weariness ${ww(f)}. What you have won or lost since the last election, the treasury and the mood of the towns all count.</p>`,
  [war?['war','Campaign on the war','Rally the country: +6 if you have gained towns, -6 if you have lost them.']:['peace','Campaign on peace and prosperity','+5 while at peace.'],['spend','Spend 250 gold on the campaign','+10.'],['quiet','Let the record speak','']]);
 const gain=(countProv()[f]||0)-((st.eT[f]!=null)?st.eT[f]:(countProv()[f]||0));let v=a+(k==='war'?(gain>0?6:gain<0?-6:0):k==='peace'?5:k==='spend'?10:0)+rnd(-8,8);if(k==='spend')st.fac[f].gold-=250;
 st.eT[f]=countProv()[f]||0;
 if(v>=50){st.ww[f]=Math.max(0,ww(f)-20);st.fac[f].gold+=150;say(`Your party wins the election with ${Math.round(v)}% of the vote. A fresh mandate: weariness falls, and the legislature votes 150 gold.`,f)}
 else{st.ww[f]=Math.max(0,ww(f)-30);st.fac[f].gold=Math.round(st.fac[f].gold*.75);say(`Your party loses the election (${Math.round(v)}%). The new legislature cuts spending by a quarter${war?' and demands peace':''}.`,f);if(typeof newHead==='function')newHead(f,'after the election');
  if(war){const foe=st.war.filter(p=>p.split('|').includes(f)).map(p=>p.split('|').find(x=>x!==f))[0];if(foe){const k2=await ask('A new legislature',`<p>The new majority demands peace with ${esc(F[foe].name)}.</p>`,[['yes','Make peace','Each side keeps what it holds.'],['no','Defy them','Unrest rises in every town.']]);
   if(k2==='yes'){const L=BLOC(f)&&!isLead(f)&&BLOC(foe)!==BLOC(f)?leaderOf(BLOC(f)):null;if(L&&hostile(L,foe)){if(Math.random()<.6)makePeace(L,foe)}else makePeace(f,foe)}else{st.unrest=st.unrest||{};for(const s of D.S)if(st.own[s.id]===f)st.unrest[s.id]=Math.min(100,unr(s.id)+12)}}}}}
async function newGovernor(f){const used=new Set(Object.values(st.gov).map(g=>g.n)),L=GOVN[f],i0=Math.min(L.length-1,Math.max(0,Math.floor((st.year-1800)/7)));const pick=k=>{for(let i=i0+k;i<L.length+i0+k;i++){const n=L[i%L.length];if(!used.has(n)){used.add(n);return n}}return L[(i0+k)%L.length]};
 const trs=Object.keys(GOVT).sort(()=>Math.random()-.5).slice(0,2),c=[{n:pick(0),tr:trs[0]},{n:pick(1),tr:trs[1]}];let ch=c[Math.random()<.5?0:1];
 if(f===st.player){const k=await ask('A new governor',`<p>London is sending ${esc(F[f].name)} a new governor, and asks whom you would prefer.</p>`,c.map((g,i)=>[String(i),`Sir ${g.n}, ${GOVT[g.tr].n}`,GOVT[g.tr].d]));ch=c[+k]||c[0]}
 st.gov[f]={n:ch.n,tr:ch.tr,until:st.year+6};if(f===st.player)say(`Sir ${ch.n} arrives as governor.`,f)}
function politicsHTML(f){const w=ww(f),g=govOf(f);const col=w>=70?'#c0583f':w>=40?'#d1a52c':'#6fae5a';
 return`${typeof headHTML==='function'?headHTML(f):''}<h3>At home</h3><div class="grow" style="display:grid;grid-template-columns:110px 40px 1fr;gap:8px;align-items:center"><span>War-weariness</span><span style="text-align:right">${w}</span><span class="gbar"><i style="width:${w}%;background:${col}"></i></span></div>
 <p class="mut" style="font-size:13px">${w<40?'Your people bear the war well enough.':w<70?`Income is down ${Math.round((1-wwInc(f))*100)}%${w>=50?' and the towns are restless':''}.`:`Income is down ${Math.round((1-wwInc(f))*100)}%, the towns are restless, and a peace party is loud.`} Weariness grows with every season at war and every town lost, and fades in peace.</p>
 ${BLOC(f)==='union'&&st.mode==='century'?`<p class="mut" style="font-size:13px">Elections every four years; the next in ${st.elec===st.year?st.year+4:st.year+((4-st.year%4)%4)}. Your party stands at about ${approval(f)}%.</p>`:''}
 ${g?`<p class="mut" style="font-size:13px">Governor: Sir ${esc(g.n)}, ${esc(GOVT[g.tr].n)}, until ${g.until}. ${esc(GOVT[g.tr].d)}</p>`:''}`}
