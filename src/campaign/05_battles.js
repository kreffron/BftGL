
/* ---------------- arriving, battles, sieges ---------------- */
function garUnits(sid){const f=st.own[sid],men=st.gar[sid]||0;if(men<20)return[];const s=SI[sid],tr=F[f].troops,out=[];let left=men;
 const pick=i=>tr==='ind'?'war':tr==='gb'?(s.t>=2&&i%2===0?'line':'can'):(s.t>=2&&i%2===0?'reg':'mil');
 for(let i=0;left>40&&i<6;i++){const t=s.k.startsWith('fort')&&i===1&&tr!=='ind'?'art':pick(i),m=Math.min(left,MEN(t));out.push({t,n:i===0?`${s.n} garrison`:`${s.n} garrison (${i+1})`,s:clamp(m/MEN(t),.15,1),v:0,gar:1});left-=m}return out}
/* the militia turn out: when an enemy comes against one of a nation's own settlements (one it held when the campaign
   began), the men of the district come in to defend it, once a season, drawing in part on the nation's manpower. Settled
   country is the harder to take the more people live there, as it was in 1812. */
function levy(sid,a){const o=st.own[sid],s=SI[sid],g=o&&st.fac[o];if(!g||!st.home||st.home[sid]!==o||!hostile(o,a.f))return 0;st.levy=st.levy||{};if(st.levy[sid]===st.turn)return 0;
 const n=[60,130,260,420][s.t]||60;st.levy[sid]=st.turn;g.mp=Math.max(0,(g.mp||0)-Math.round(n*.5));/* the men of the district: half of them would have been called up anyway */{const c=st.gar[sid]||0;st.gar[sid]=Math.max(c,Math.min(c+n,garBase(s)+n))}/* never more than the usual garrison and one turn-out, however long the siege */
 if(o===st.player)say(`The militia turn out to defend ${s.n}: ${n} men.`,o);else if(a.f===st.player)say(`The militia of ${s.n} turn out against you: ${n} men.`,a.f);return n}
function raid(a,sid){/* strike, burn, carry off what can be carried, and go */const s=SI[sid],o=st.own[sid],g=st.fac[o];const loot=Math.min(Math.max(0,g?g.gold:0),Math.round((40+townIncome(s)*4)*(hasT(a,'raider')?1.5:1)*(hasT(a,'plunder')?1.25:1)*nat(a.f,'raid',1)));if(Math.random()<.15)addTrait(a,'plunder');if(g)g.gold-=loot;st.fac[a.f].gold+=loot;
 const b=['farm','mkt','bar'].filter(k=>bl(sid,k)>0);if(b.length&&Math.random()<.6)st.bld[sid][b[Math.floor(Math.random()*b.length)]]--;st.gar[sid]=Math.round((st.gar[sid]||0)*.85);for(const u of a.u)u.s=Math.max(.15,u.s*.96);
 addGrudge(o,a.f,1);const back=a.from&&a.from!==sid&&!hostile(a.f,st.own[a.from])&&!armyAt(a.from).some(x=>hostile(x.f,a.f))?a.from:null;if(back){a.at=back;a.mp=0;a.path=[]}
 say(`${a.n}'s ${F[a.f].troops==='ind'?'warriors raid':'landing party raids'} ${s.n}, burning and carrying off ${loot} gold${a.land?', and sails away':''}.`,a.f);dirtyOver=true}
async function arrive(a,sid){await arrive0(a,sid);if(postQ.some(q=>q.k==='sack'))await afterBattle()}
async function arrive0(a,sid){const foes=armyAt(sid).filter(b=>hostile(a.f,b.f)),s=SI[sid],town=hostile(a.f,st.own[sid]);
 if(foes.length){await battle(a,foes,sid,town);return}
 if(town&&a.f===st.player&&F[a.f].troops==='ind'&&garUnits(sid).length){const k=await ask(`${s.n}`,`<p>Your warriors reach ${esc(s.n)}, held by about ${st.gar[sid]} ${esc(F[st.own[sid]].short)}.</p>`,[['attack','Attack and take it',''],['raid','Raid and withdraw','Burn what you can, take their gold, and slip away before they can fight back.']]);if(k==='raid'){raid(a,sid);return}}
 else if(town&&a.land&&garUnits(sid).length){/* a landing party may strike and sail away again */
  if(a.f===st.player){if(holdOf(s.id)){/* the fort prompt below offers the raid */}else{const k=await ask(`Landing at ${s.n}`,`<p>Your boats come ashore at ${esc(s.n)}, held by about ${st.gar[sid]} ${esc(F[st.own[sid]].short)}.</p>`,[['attack','Land and attack',landCover(a)==='guns'?'Your warships cover the landing.':'No warships cover the landing: the attack goes in at a disadvantage.'],['raid','Raid and re-embark',`Burn the stores, carry off what gold you can, and sail back to ${a.from&&SI[a.from]?SI[a.from].n:'the boats'}.`]]);if(k==='raid'){raid(a,sid);return}}}
  else{const gp=garUnits(sid).reduce((t,u)=>t+powerU(u),0)*(holdOf(s.id)?1.6:1.15)*landMul(a);/* (water landings) */if(powerA(a)<gp*1.1&&a.from&&allied(st.own[a.from],a.f)){if(window.AISTAT)AISTAT.raid=(AISTAT.raid||0)+1;raid(a,sid);return}}}
 else if(town&&a.f!==st.player&&isInd(a.f)&&garUnits(sid).length){/* warriors strike a strong place and slip away */const gp=garUnits(sid).reduce((t,u)=>t+powerU(u),0)*(holdOf(s.id)?1.6:1.15);if(powerA(a)<gp*1.3&&a.from&&!hostile(a.f,st.own[a.from])&&!armyAt(a.from).some(b=>hostile(b.f,a.f))){if(window.AISTAT)AISTAT.iraid=(AISTAT.iraid||0)+1;raid(a,sid);return}}
 if(town){const gu=garUnits(sid);
  if(!gu.length){capture(sid,a.f);return}
  {const sg=st.siege[sid],by=sg&&st.armies.find(b=>b.id===sg.by);if(by&&by.at===sid&&by.f!==a.f&&!hostile(by.f,a.f)&&allied(by.f,a.f)&&a.f!==st.player){say(`${a.n} joins the siege of ${s.n}.`,a.f);return}}
  if(holdOf(s.id)){/* fortified: siege or storm */
   const pl=a.f===st.player,choice=pl?await ask(`${s.n}`,`<p>${esc(KN[s.k])}, held by the ${esc(F[st.own[sid]].short)} with about ${st.gar[sid]} men. Their stores last ${storesOf(s.id)} seasons if nobody relieves them. Each season your men dig siege works (ladders, a battery if you brought guns, approach trenches, then a mine) and every work is there when you storm; but sickness thins your lines, and a strong garrison will sally out. Or you can storm the walls now.</p>`,[['siege','Lay siege','Dig in, starve them out and dig your works. Your army stays here.'],['storm','Storm it',a.land?(landCover(a)==='guns'?'Fight for the walls now, under the guns of your warships.':'Fight for the walls now, straight from the boats and with no warships to cover you.'):'Fight for the walls now, on the battlefield or by auto-resolve.'],...(a.land&&a.from&&allied(st.own[a.from],a.f)?[['raid','Raid and re-embark',`Burn the stores, carry off what gold you can, and sail back to ${SI[a.from].n}.`]]:[])]):(powerA(a)>gu.reduce((t,u)=>t+powerU(u),0)*2.6?'storm':'siege');
   if(choice==='raid'){raid(a,sid);return}
   if(choice==='siege'){st.siege[sid]=st.siege[sid]&&st.armies.some(b=>b.id===st.siege[sid].by&&b.at===sid&&!hostile(b.f,a.f))?{...st.siege[sid],by:a.id}:{by:a.id,t:0,f:a.f};dirtyOver=true;say(`${a.n} lays siege to ${s.n}.`,a.f);return}}
  await battle(a,[],sid,true)}}
function capture(sid,f){const s=SI[sid],old=st.own[sid];if((s.k==='city'||s.k==='fort_stone'||holdOf(s.id)>=2)&&(f===st.player||old===st.player||allied(f,st.player)||allied(old,st.player)))tpAdd(`${(st.sn&&st.sn[sid])||s.n} falls to the ${F[f].short}`,true);if(f===st.player)sfx('capture');else if(old===st.player)sfx('loss');addGrudge(old,f,1);st.own[sid]=f;setUnrest(sid,f,'capture');if(st.bld[sid])for(const b of['bar','mkt','wks'])if(Math.random()<.5)st.bld[sid][b]=Math.max(0,st.bld[sid][b]-1);st.bq=st.bq.filter(q=>q.sid!==sid);st.gar[sid]=Math.round((s.g||100)*.2);delete st.siege[sid];dirtyOver=true;
 say(`${s.n} falls to the ${F[f].short}${old?` (taken from the ${F[old].short})`:''}.`,f);
 for(const b of armyAt(sid))if(hostile(b.f,f))retreat(b,null);
 sackAfter(sid,f,old)}
function retreat(b,avoidFrom){const opts=ADJ[b.at].map(e=>e.to).filter(n=>!armyAt(n).some(x=>hostile(x.f,b.f))&&!hostile(b.f,st.own[n]));
 opts.sort((x,y)=>(allied(st.own[y],b.f)?1:0)-(allied(st.own[x],b.f)?1:0));
 if(!opts.length){say(`${b.n}'s army is cut off and surrenders.`,b.f);st.armies=st.armies.filter(x=>x!==b);if(sel===b)sel=null;return}
 b.from=b.at;b.at=opts[0];b.path=[];b.mp=0}
function autoResolve(A,B,defMul,aAI,bAI,gA=1,gB=1){const k=[.9,1,1.1][dif()],pa=A.reduce((t,u)=>t+powerU(u),0)*gA*rnd(.76,1.24)*(aAI?k:1),pb=B.reduce((t,u)=>t+powerU(u),0)*gB*defMul*rnd(.76,1.24)*(bAI?k:1);
 const aWin=pa>=pb,r=Math.min(pa,pb)/Math.max(pa,pb,.01);return{aWin,lw:clamp(.12+.3*r,.1,.45),ll:clamp(.5+.25*r,.42,.8)}}
function applyLoss(units,frac){for(const u of units)u.s=Math.max(0,u.s*(1-frac*rnd(.6,1.3)));return units.filter(u=>u.s>.12)}
async function battle(a,foes,sid,atTown){foes=foes.slice();/* a attacks; defenders = enemy armies here + garrison if the settlement is theirs */
 if(atTown)levy(sid,a);
 const s=SI[sid],gar=atTown?garUnits(sid):[],D_=foes[0]||null,defF=D_?D_.f:st.own[sid],fort=atTown&&holdOf(sid)?fortKindOf(sid):null;
 const pl=st.player,involved=a.f===pl||defF===pl||foes.some(b=>b.f===pl);
 const defUnits=[...foes.flatMap(b=>b.u.map(u=>({u,b}))),...gar.map(u=>({u,b:null}))];
 const near=(f0,ex)=>st.armies.filter(b=>b!==a&&!ex.includes(b)&&b.u.length&&allied(b.f,f0)&&ADJ[sid].some(e=>e.to===b.at&&e.k!=='lake')&&!Object.values(st.siege).some(sg=>sg.by===b.id)&&!armyAt(b.at).some(x=>hostile(x.f,b.f))).slice(0,2);
 const reA=near(a.f,[]),reD=near(defF,foes);
 const swk=fort?((st.swk&&st.swk[sid])||(st.siege[sid]&&st.siege[sid].w)||{}):{},brk=fort?Math.min(.95,((st.breach&&st.breach[sid])||(st.siege[sid]?Math.min(.9,st.siege[sid].t/(holdOf(s.id)||1)*.9):0))+(swk.battery?.12:0)+(swk.mine?.18:0)):0;
 const defMul=meetMul*(ambushNow?.55:1)*(foes.some(entrenched)&&!fort?1.3:1)*(foes.some(forcedNow)?.8:1)*1.15*(fort?1+([1,1.35,1.6,1.9][holdOf(s.id)]-1)*(1-.6*brk):atTown?1.15:1)*(st.season===3?1.05:1)*landMul(a)*(swk.ladders?.95:1)*(swk.trench?.95:1);
 let res=null;
 if(involved){sfx('battle');const iAtt=a.f===pl;const mine=iAtt?a:D_,their=iAtt?(D_||{n:`${s.n} garrison`,f:defF}):a;
  const list=(arr)=>arr.map(u=>`${esc(u.n)} <span class="mut">${Math.round(u.s*100)}%</span>`).join('<br>');
  const fs=fieldSite&&fieldSite.sid===sid?fieldSite:null,fsT=fs&&fs.tr||{};
  const choice=await ask(`Battle ${fs?'near '+fs.n:'at '+s.n}`,`<p>${a.sally?`The garrison of ${esc(s.n)} sallies out of the gates against ${esc(D_?D_.n:'the besiegers')}. The battle is fought in the open before the town: win and the siege is broken`:iAtt?`${esc(a.n)} attacks`:`${esc(a.n)} attacks you`}${fort?`. The defenders hold the ${esc(KN[fort].toLowerCase())}`:atTown?'. The defenders hold the town':''}.</p>${fs?`<p class="mut">The armies meet in open country near ${esc(fs.n)}${(fsT.wf||0)>.12?', by the water':fsT.rn&&fsT.rn.length?', by the '+esc(RIVN(fsT.rn[0])):''}${(fsT.wet||0)>.4?', in wet ground':''}. ${fs.held?`${esc(D_?D_.n:'The defenders')} ${fs.held.k==='river'?`ha${D_?'s':'ve'} fallen back behind the ${esc(RIVN(fs.held.n))} to meet the attack`:`ha${D_?'s':'ve'} drawn up with a flank on the water`}.`:''} The battle is fought on that ground.</p>`:''}
   <div class="vs"><div><b style="color:${F[a.f].col}">${esc(a.n)}</b> <span class="mut">${esc(F[a.f].short)}, ${menA(a)} men</span><br>${list(a.u)}</div><div class="c">vs</div><div><b style="color:${F[defF].col}">${esc(D_?D_.n:s.n+' garrison')}</b> <span class="mut">${esc(F[defF].short)}, ${Math.round(defUnits.reduce((t,x)=>t+MEN(x.u.t)*x.u.s,0)/10)*10} men</span><br>${list(defUnits.map(x=>x.u))}</div></div>
   ${reA.length||reD.length?`<p class="mut">Marching to join the fight: ${[...reA,...reD].map(b=>`${esc(b.n)} (${esc(F[b.f].short)}, ${b.u.length} units)`).join(', ')}. They arrive part-way through the battle.</p>`:''}${a.land?`<p style="color:#9cc0d8">${landCover(a)==='guns'?`Landing from the boats under the guns of the squadron on ${esc(theL(a.land))}: the defenders are shaken.`:`Landing from the boats with no warships to cover it: the attack goes in at a disadvantage.`}</p>`:''}${brk?`<p class="mut">The siege has battered the walls (${Math.round(brk*100)}% damage).</p>`:''}
   ${foes.some(entrenched)&&!fort?`<p style="color:#9cc0d8">${esc(foes.find(entrenched).n)} fights from its entrenchments.</p>`:''}${foes.some(forcedNow)?`<p style="color:#e9967f">${esc(foes.find(forcedNow).n)} is caught worn out by a forced march.</p>`:''}${ambushNow?`<p style="color:#e9c98a"><b>Ambush!</b> ${iAtt?`Your men are hidden along the road and the enemy is strung out on the march. They are badly shaken before a shot is fired back.`:`Your column is caught strung out on the march. The men are shaken and there is no time to form up properly.`}</p>`:''}<p class="mut">Odds by the numbers: ${oddsTxt(powerA(a)+reA.reduce((t,b)=>t+powerA(b)*.7,0),(defUnits.reduce((t,x)=>t+powerU(x.u),0)+reD.reduce((t,b)=>t+powerA(b)*.7,0))*defMul,iAtt)}.</p>`,
   [['field','Fight it on the field','Command the battle yourself in 3D.'],['auto','Auto-resolve','Let your officers fight it out.'],
    ...(iAtt&&a.from&&a.from!==sid&&!hostile(a.f,st.own[a.from])&&!armyAt(a.from).some(b=>hostile(b.f,a.f))?[['withdraw','Call off the attack',`Pull back to ${SI[a.from].n} before the lines close. No battle, but the season's march is spent.`]]:[]),
    ...(!iAtt&&foes.some(b=>b.f===pl)&&!fort&&!ambushNow?[['fallback','Fall back',`Your army gives up ${s.n} and retreats to a neighbouring town; the rearguard loses some men.${gar.length?' The garrison stays to fight.':''}`]]:[])]);
  {const o1=powerA(a)+reA.reduce((t,b)=>t+powerA(b)*.7,0),o2=(defUnits.reduce((t,x)=>t+powerU(x.u),0)+reD.reduce((t,b)=>t+powerA(b)*.7,0))*defMul;ptLog('battle',{at:s.n,att:iAtt,choice,odds:(iAtt?o1/Math.max(1,o2):o2/Math.max(1,o1)).toFixed(2),fort:fort?1:0});lastHow=choice}
  if(choice==='field'){await fieldBattle(a,foes,gar,sid,fort,atTown,iAtt,reA,reD);await afterBattle();return}
  if(choice==='withdraw'){a.at=a.from;a.path=[];a.mp=0;say(`${a.n} calls off the attack on ${s.n} and falls back to ${SI[a.at].n}.`,a.f);panel();return}
  if(choice==='fallback'){for(const b of foes.filter(b=>b.f===pl)){for(const u of b.u)u.s*=1-rnd(.04,.1);retreat(b);if(st.armies.includes(b))say(`${b.n} falls back from ${s.n} to ${SI[b.at].n}.`,b.f)}
   foes=foes.filter(b=>b.f!==pl&&st.armies.includes(b)&&b.at===sid);if(!foes.length&&!gar.length){if(atTown&&hostile(a.f,st.own[sid]))capture(sid,a.f);panel();return}
   return battle(a,foes,sid,atTown)}}
 else if(foes.length&&!fort&&!ambushNow&&foes.every(b=>b.f!==pl)&&a.f!==pl){/* a computer general who is badly outnumbered in open country may fall back rather than fight */
  const mine=foes.reduce((t,b)=>t+powerA(b),0)+gar.reduce((t,u)=>t+powerU(u),0)*defMul,theirs=powerA(a)+reA.reduce((t,b)=>t+powerA(b)*.7,0);
  if(theirs>mine*2.6&&Math.random()<.6){for(const b of foes){for(const u of b.u)u.s*=1-rnd(.03,.08);retreat(b)}if(window.AISTAT)AISTAT.fallback=(AISTAT.fallback||0)+1;
   if(hostile(foes[0].f,st.player)||foes[0].f===st.player)say(`${foes[0].n} falls back from ${s.n} rather than fight.`,foes[0].f);
   if(!gar.length){if(atTown&&hostile(a.f,st.own[sid]))capture(sid,a.f);return}return battle(a,[],sid,atTown)}}
 const w7=b=>b.u.map(u=>({t:u.t,s:u.s*.7,v:u.v}));battleOdds=[powerA(a)+reA.reduce((t,b)=>t+powerA(b)*.7,0),(defUnits.reduce((t,x)=>t+powerU(x.u),0)+reD.reduce((t,b)=>t+powerA(b)*.7,0))*defMul];res=autoResolve([...a.u,...reA.flatMap(w7)],[...defUnits.map(x=>x.u),...reD.flatMap(w7)],defMul,involved&&a.f!==pl,involved&&defF!==pl,genMul(a,'att'),foes[0]?genMul(foes[0],'def',null,atTown):1);finishBattle(a,foes,gar,sid,res.aWin,res.aWin?res.lw:res.ll,res.aWin?res.ll:res.lw,atTown,reA,reD);await afterBattle()}
function oddsTxt(pa,pd,iAtt){const r=iAtt?pa/pd:pd/pa;return r>1.8?'strongly in your favour':r>1.2?'in your favour':r>.85?'about even':r>.55?'against you':'heavily against you'}
let fieldFin=false,lastHow=null;
function finishBattle(a,foes,gar,sid,aWin,lossA,lossD,atTown,reA=[],reD=[]){const s=SI[sid];lastFin={aWin};try{honBattle(a,foes,gar,sid,aWin,atTown,reA,reD)}catch(e){}
 a.u=applyLoss(a.u,lossA);for(const b of foes)b.u=applyLoss(b.u,lossD);for(const b of reA)b.u=applyLoss(b.u,lossA*.6);for(const b of reD)b.u=applyLoss(b.u,lossD*.6);
 for(const x of[...reA,...reD])if(!x.u.length)st.armies=st.armies.filter(y=>y!==x);if(st.breach)delete st.breach[sid];if(st.swk)delete st.swk[sid];
 {const R=battleRating||rateAuto(aWin,lossA,lossD,...(battleOdds||[1,1]));battleRating=null;battleOdds=null;applyRating(R,aWin?[a,...reA]:foes,aWin?foes:[a],sid)}
 spoils(aWin?[a,...reA]:foes.length?foes:reD,aWin?[a,...reA]:[a],aWin?foes:[a],aWin);
 if(gar.length){const before=st.gar[sid];st.gar[sid]=Math.round(before*(1-lossD*rnd(.8,1.2)));if(aWin)st.gar[sid]=0}
 {const pl=st.player,mine=a.f===pl?'att':foes.some(b=>b.f===pl)||st.own[sid]===pl?'def':null;if(mine)ptLog('result',{at:s.n,att:mine==='att',win:(mine==='att')===aWin,how:fieldFin?'field':lastHow||'auto'});lastHow=null}
 const W=aWin?[a]:foes,L=aWin?foes:[a];for(const w of W)for(const u of w.u){u.h=(u.h||[]);if(!u.h.includes(s.n))u.h.push(s.n);if(u.h.length>6)u.h.shift()}genAfterBattle(W,L,{att:a,sid,atTown,fort:!!holdOf(s.id)&&atTown,field:fieldFin,odds:powerA(a)/Math.max(1,foes.reduce((t,b)=>t+powerA(b),0)+gar.reduce((t,u)=>t+powerU(u),0))*(aWin?1:1/Math.max(.01,1))});for(const w of W)for(const u of w.u)if(Math.random()<.35)u.v=Math.min(3,(u.v||0)+1);for(const l of L)for(const u of l.u)if(Math.random()<.12)u.v=Math.min(3,(u.v||0)+1);
 for(const x of[a,...foes])if(!x.u.length){st.armies=st.armies.filter(y=>y!==x);say(`${x.n}'s army has been destroyed.`,x.f);if(sel===x)sel=null}
 const dn=foes[0]?foes[0].n:`the ${s.n} garrison`;
 say(aWin?`${a.n} defeats ${dn} at ${s.n}.`:`${dn} beats off ${a.n} at ${s.n}.`,aWin?a.f:(foes[0]?foes[0].f:st.own[sid]));
 if(aWin){for(const b of foes)if(st.armies.includes(b))retreat(b);if(atTown&&hostile(a.f,st.own[sid])&&!armyAt(sid).some(b=>hostile(a.f,b.f)))capture(sid,a.f)}
 else if(st.armies.includes(a)){const back=a.from&&a.from!==sid?a.from:null;if(back&&!armyAt(back).some(b=>hostile(b.f,a.f))&&!hostile(a.f,st.own[back])){a.at=back;a.mp=0;a.path=[]}else retreat(a)}
 {/* a siege outlasts someone else's failed assault: it ends only when the besiegers are gone or the town has changed hands */const sg=st.siege[sid],by=sg&&st.armies.find(b=>b.id===sg.by);if(sg&&!(by&&by.at===sid&&hostile(by.f,st.own[sid])))delete st.siege[sid]}dirtyOver=true;checkEnd();save();panel()}

/* ---------------- 3D battles ---------------- */
let pendingBattle=null;
function sides(af,df){let aS=F[af].bside,dS=F[df].bside;if(aS===dS)aS=aS==='gb'?'us':'gb';return[aS,aS==='gb'?'us':'gb']}
let SIDE0=null;function setSideNames(af,df){const SIDE=window.TH.SIDE,[aS,dS]=sides(af,df);if(!SIDE0)SIDE0=JSON.parse(JSON.stringify(SIDE));SIDE[aS].n=F[af].name;SIDE[aS].c=F[af].col;SIDE[dS].n=F[df].name;SIDE[dS].c=F[df].col;SIDE[aS].bl=BLOC(af)||'';SIDE[dS].bl=BLOC(df)||''}
function resetSideNames(){if(!SIDE0)return;const SIDE=window.TH.SIDE;for(const k in SIDE0){Object.assign(SIDE[k],SIDE0[k]);delete SIDE[k].bl}}
function battleCtx(a,foes,sid,atTown,aS,dS,df){/* what the generals know of the day, for their address to the troops */
 const s=SI[sid]||{n:''},fld=!s||s.k==='field'||(fieldSite&&fieldSite.sid===sid&&!atTown),towns=f=>D.S.filter(x=>st.own[x.id]===f).length,
  gi=(arm,f)=>{if(!arm)return null;const g=gen(arm),c=g.car||[];return{n:String(arm.n).replace(/ and (his )?staff$/i,''),rank:((RANKS[F[f].troops]||RANKS.us)[g.rk||0]),tr:(g.tr||[]).filter(t=>TRAITS[t]).map(t=>t),w:c.filter(x=>x.w).length,l:c.filter(x=>!x.w).length,old:(g.rk||0)>=2||(g.xp||0)>=9}},
  fac=f=>({k:f,n:F[f].name,sh:F[f].short,ind:F[f].troops==='ind',bl:BLOC(f)||'',towns:towns(f),cap:chiefTown(f)===sid,grudge:grudge(f,f===a.f?df:a.f)});
 const own=st.own[sid],sg=st.siege[sid];
 return{year:st.year,season:st.season,place:fieldSite&&fieldSite.sid===sid?fieldSite.n:s.n,town:atTown&&!fld?s.n:null,ownS:own===a.f?aS:own===df?dS:null,homeS:st.home&&st.home[sid]?(st.home[sid]===a.f?aS:st.home[sid]===df?dS:null):null,
  siegeT:atTown&&sg?Math.max(1,sg.t||1):0,att:aS,f:{[aS]:fac(a.f),[dS]:fac(df)},g:{[aS]:gi(a,a.f),[dS]:gi(foes[0],df)}}}
function fieldBattle(a,foes,gar,sid,fort,atTown,iAtt,reA=[],reD=[]){return new Promise(res=>{
 const df=(foes[0]||{f:st.own[sid]}).f,[aS,dS]=sides(a.f,df),sc=genScenario(a,foes,gar,sid,fort,atTown,reA,reD),side=iAtt?aS:dS;
 try{sc.ctx=battleCtx(a,foes,sid,atTown,aS,dS,df)}catch(e){}setSideNames(a.f,df);pendingBattle={a,foes,gar,sid,atTown,map:sc._map,res,aSide:aS,reA,reD};
 root.hidden=true;window.GL.brief(sc,side,{mode:'cbat',diff:dif(),note:`Fought on the campaign map. The result carries back to your armies.`})})}
function battleResult(w,R){/* called from the battle's end screen */
 const p=pendingBattle;if(!p)return;battleRating=R&&R.k?R:null;pendingBattle=null;const S=window.TH.S;
 if(p.naval){const win=arguments[0]?(arguments[0]===p.aSide?p.A:p.B):null,out=[];
  for(const m of p.map){const u=S.units[m.i],sh=st.ships.find(x=>x.id===m.sid);if(!u||!sh)continue;
   if(u.gone&&!u.struck){sh.hp=0;out.push(`${sh.n} sinks`)}else if(u.struck){const taker=win&&win!==sh.f?win:null;if(taker){const old=sh.f;sh.f=taker;sh.hp=Math.max(.2,u.hull/u.hmax);sh.v=0;sh.prize=old;out.push(`${sh.n} is taken`)}else{sh.hp=0;out.push(`${sh.n} is lost`)}}
   else{sh.hp=clamp(u.hull/u.hmax,.05,1);if(Math.random()<(sh.f===win?.45:.15))sh.v=Math.min(3,(sh.v||0)+1)}}
  syncFleet();if(win)admAfter(p.l,win,win===p.A?p.B:p.A,!!p.pw0&&(win===p.A?p.pw0[0]<p.pw0[1]:p.pw0[1]<p.pw0[0]));say(`Battle on ${D.L[p.l].n}${win?`: the ${F[win].short} win`:''}. ${out.join('; ')||'Both squadrons draw off.'}.`,win||p.A);save();p.res();return}
 const aWin=w===p.aSide;
 for(const m of p.map){if(!m.u)continue;const won=aWinFor(m.att,aWin);if(Math.random()<(won?.45:.2))m.u.v=Math.min(3,(m.u.v||0)+1)}
 for(const m of p.map){const su=S.units[m.i];if(!su||!m.u)continue;const kept=su.max?su.men/su.max:0;m.u.s=Math.max(0,m.u.s*clamp(.15+.85*kept-(su.state==='rout'&&!aWinFor(m.att,aWin)?.1:0),0,1))}
 const gar=p.gar,sid=p.sid;
 p.a.u=p.a.u.filter(u=>u.s>.12);for(const b of p.foes)b.u=b.u.filter(u=>u.s>.12);for(const b of[...(p.reA||[]),...(p.reD||[])]){b.u=b.u.filter(u=>u.s>.12);if(!b.u.length)st.armies=st.armies.filter(y=>y!==b)}
 /* a general killed or taken on the field */
 const gens=S.units.filter(u=>u.s.gen&&u.gone&&!u.fled);for(const gu of gens){const army=gu.side===p.aSide?p.a:p.foes[0];if(!army||!st.armies.includes(army))continue;const old=newCommander(army);for(const u of army.u)u.s*=.95;say(`${old} has fallen at ${SI[p.sid].n}. ${army.n} takes command.`,army.f)}
 if(gar.length)st.gar[sid]=aWin?0:Math.round(gar.reduce((t,u)=>t+MEN(u.t)*u.s,0));
 fieldFin=true;try{finishBattle(p.a,p.foes,[],sid,aWin,0,0,p.atTown)}finally{fieldFin=false}p.res()}
function spoils(W,Wl,L,aWin){/* the winner hauls off abandoned guns */const lostGuns=L.flatMap(b=>b.u).filter(u=>u.t==='art'&&u.s<.35).length+(Math.random()<.25?1:0);const w0=W.find(b=>st.armies.includes(b)&&b.u.length<12&&F[b.f].troops!=='ind');if(!w0||!lostGuns||!L.some(b=>b.u.some(u=>u.t==='art')))return;w0.u.push({t:'art',n:'Captured guns',s:.5,v:0});say(`${w0.n} captures enemy guns.`,w0.f)}
const aWinFor=(att,aWin)=>att?aWin:!aWin;
function resume(){if(pendingBattle)autoPending();resetSideNames();open(true)}
function autoPending(){const p=pendingBattle;if(!p)return;pendingBattle=null;resetSideNames();if(p.naval){autoNaval(p.l,p.A,p.B);p.res();return}const defU=[...p.foes.flatMap(b=>b.u),...p.gar],s=SI[p.sid];
 const w7=b=>b.u.map(u=>({t:u.t,s:u.s*.7,v:u.v}));const r=autoResolve([...p.a.u,...(p.reA||[]).flatMap(w7)],[...defU,...(p.reD||[]).flatMap(w7)],1.15*(p.atTown&&holdOf(s.id)?1.5:p.atTown?1.15:1),p.a.f!==st.player,p.a.f===st.player,genMul(p.a,'att'),p.foes[0]?genMul(p.foes[0],'def',null,p.atTown):1);finishBattle(p.a,p.foes,p.gar,p.sid,r.aWin,r.aWin?r.lw:r.ll,r.aWin?r.ll:r.lw,p.atTown,p.reA||[],p.reD||[]);p.res()}

const SCW=3200,SCH=2200;