/* ---------------- after a town falls: occupy it, sack it, or put it to the sword (Medieval II's choice) ----------------
The general who takes a town of another people decides what becomes of it. Occupying keeps the town whole and calms it a
little. Sacking fills the war chest at the cost of people, trade and a long grudge. A massacre fills it less, leaves a cowed
town half empty, and makes the conqueror's name infamous with every nation of the same people. Infamy fades slowly; while it
lasts, enemies are slower to make peace. The computer makes the same choice, and its generals earn the same names. */
Object.assign(TRAITS,{butcher:{n:'Butcher',d:'Put a town to the sword. The enemy fears his name (+3% in the attack), but any town he stands in seethes (unrest +3 a season).',att:.03}});
BADTR.add('butcher');
const infOf=f=>(st.inf&&st.inf[f])||0;
function addInf(f,n){if(!f)return;st.inf=st.inf||{};st.inf[f]=clamp((st.inf[f]||0)+n,0,12)}
function infTurn(){if(st.inf&&st.turn%6===0)for(const f in st.inf)if(st.inf[f]>0)st.inf[f]--}
const infName=f=>{const v=infOf(f);return v>=7?'Infamous':v>=4?'Feared':v>=1?'Hard-handed':'Honourable'};
function infHTML(f){const v=infOf(f);return`<h3>Reputation</h3><p><b>${infName(f)}</b>${v?`<span class="mut"> · enemies are ${Math.round(v*2.5)}% less willing to make peace. It fades a step every year and a half.</span>`:'<span class="mut"> · your armies have spared the towns they took.</span>'}</p>`}
function sackLoot(sid,k){const p=popOf(sid),inc=townIncome(SI[sid]);return Math.round(k==='sack'?40+p/30+inc*3:k==='kill'?25+p/45+inc*2:10+p/150)}
function sackable(sid,f,old){const s=SI[sid];return!!old&&old!==f&&old!=='free'&&F[old]&&!kin(sid,f)&&popOf(sid)>=150&&!/^fort|naval/.test(s.k)}
function sackAfter(sid,f,old){/* called by capture() once the town has changed hands */
 if(!sackable(sid,f,old))return;const a=armyAt(sid).find(b=>b.f===f)||null;
 if(isHuman(f)&&!window.CAMP_AUTO){postQ.push({k:'sack',sid,f,old,id:a&&a.id});return}
 const r=Math.random(),pk=(grudge(f,old)>=4?.06:0)+(a&&hasT(a,'butcher')?.12:0),ps=.09+(a&&hasT(a,'plunder')?.25:0)+(a&&hasT(a,'aggr')?.1:0)+(st.fac[f].gold<80?.15:0);
 sackDo(sid,f,old,r<pk?'kill':r<pk+ps?'sack':'occupy',a)}
function sackDo(sid,f,old,k,a){const s=SI[sid],nm=(st.sn&&st.sn[sid])||s.n,g=st.fac[f],loot=sackLoot(sid,k);g.gold+=loot;finAdd(f,'loot',loot);st.pop=st.pop||{};st.unrest=st.unrest||{};
 st.sackLog=st.sackLog||[];st.sackLog.unshift({sid,f,k,t:st.turn});st.sackLog.length=Math.min(st.sackLog.length,30);
 if(k==='sack'){st.pop[sid]=Math.max(80,Math.round(popOf(sid)*.88));st.unrest[sid]=Math.min(95,(st.unrest[sid]||0)+20);
  if(st.bld[sid])for(const b of['mkt','wks'])if(st.bld[sid][b]>0)st.bld[sid][b]--;addGrudge(old,f,1);addInf(f,1);
  if(a&&Math.random()<.4)addTrait(a,'plunder',`after the sack of ${nm}`);
  say(`${F[f].short} soldiers sack ${nm}: ${loot} gold carried off, shops and houses stripped.`,f)}
 else if(k==='kill'){st.pop[sid]=Math.max(80,Math.round(popOf(sid)*.5));st.unrest[sid]=Math.max(10,(st.unrest[sid]||0)-25);
  if(st.bld[sid])for(const b in st.bld[sid])if(typeof st.bld[sid][b]==='number'&&st.bld[sid][b]>0&&Math.random()<.4)st.bld[sid][b]--;
  addGrudge(old,f,2);for(const x of Object.keys(F))if(x!==f&&x!==old&&alive(x)&&F[x].troops===F[old].troops)addGrudge(x,f,1);addInf(f,3);
  if(a)addTrait(a,'butcher',`after the massacre at ${nm}`);
  say(`${nm} is put to the sword by the ${F[f].short}. Half its people are dead or fled.`,f);tpAdd(`Massacre at ${nm}`,true)}
 else{st.unrest[sid]=Math.max(0,(st.unrest[sid]||0)-5);if(f===st.player)say(`${nm} is occupied in good order. The town chest yields ${loot} gold.`,f)}
 dirtyOver=true}
async function sackAsk(q){const s=SI[q.sid];if(st.own[q.sid]!==q.f||!F[q.old])return;const a=st.armies.find(x=>x.id===q.id),nm=(st.sn&&st.sn[q.sid])||s.n,L=k=>sackLoot(q.sid,k),gn=a?esc(a.n):'your general';
 const k=await ask(`${esc(nm)} is ours`,`<p>${gn} holds ${esc(nm)}, a ${esc(KN[s.k].toLowerCase())} of about ${Math.round(popOf(q.sid)/10)*10} people, taken from the ${esc(F[q.old].short)}. The men wait to hear what is to become of it.</p>`,
  [['occupy','Occupy it',`Keep order and spare the people: ${L('occupy')} gold from the town chest, and unrest eases a little.`],
   ['sack','Sack the town',`Let the men loose for a day: ${L('sack')} gold, but the town loses people, shops and workshops, unrest rises sharply, and the ${esc(F[q.old].short)} will not forget it.${a&&!hasT(a,'plunder')?` ${gn} may come to be known as a plunderer.`:''}`],
   ['kill','Put it to the sword',`${L('kill')} gold and a cowed town with half its people gone. Every nation of the same people will hate you, your name becomes infamous and slows any peace, and ${gn} will be known as a butcher.`]],'sackq');
 sackDo(q.sid,q.f,q.old,k||'occupy',a);panel();save()}
