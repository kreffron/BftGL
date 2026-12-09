/* ---------------- ambushes on the campaign map ----------------
An army can hide in the country round a friendly or neutral town. It is hidden from the enemy, and the next enemy army that
marches into that region or a neighbouring one by land may be caught on the march: surprised, strung out and shaken.
Cavalry, scouts sent out that season and winter make it likelier the trap is found first. Moving the army ends the ambush. */
let ambushNow=false;
const canAmbush=a=>!!a&&a.u.length>0&&!hostile(a.f,st.own[a.at])&&!Object.values(st.siege).some(sg=>sg.by===a.id)&&!armyAt(a.at).some(b=>hostile(b.f,a.f));
function setAmbush(a,on){if(on){if(!canAmbush(a)||a.fm===st.turn)return false;delete a.ent;a.amb=st.turn;a.path=[];a.mp=0;if(a.f===st.player)say(`${a.n} hides in the country round ${SI[a.at].n} to wait for the enemy.`,a.f)}
 else{delete a.amb;if(a.f===st.player)say(`${a.n} comes out of hiding.`,a.f)}return true}
function ambSeen(a){/* the player finds a hidden army only with troops on the spot or scouts close by */const s=SI[a.at];
 return st.armies.some(b=>b.f===st.player&&b.at===a.at)||(st.scouts||[]).some(e=>e.f===st.player&&e.until>=st.turn&&Math.hypot(e.x-s.x,e.y-s.y)<e.r*.5)}
function ambChance(b,a){/* b lies in wait, a marches into the trap */let p=.7;if(F[b.f].troops==='ind')p+=.1;if(b.u.some(u=>['lt','rif','war','shp','mi'].includes(u.t)))p+=.05;
 if(a.u.some(u=>u.t==='cav'||u.t==='drg'))p-=.15;if(a.scT===st.turn)p-=.25;if(st.season===3)p-=.15;return clamp(p,.15,.9)}
function ambushersOf(a,sid){return st.armies.filter(b=>b.amb!=null&&b!==a&&b.u.length&&hostile(b.f,a.f)&&(b.at===sid||ADJ[sid].some(e=>e.to===b.at&&e.k!=='lake'&&e.k!=='portage')))}
async function springAmbush(a,sid){/* true if a was caught, which ends its march */const bs=ambushersOf(a,sid);if(!bs.length)return false;const b=bs.sort((x,y)=>powerA(y)-powerA(x))[0],pl=st.player;delete b.amb;
 if(Math.random()>ambChance(b,a)){if(a.f===pl)say(`${a.n}'s outriders find ${F[b.f].short} troops lying in wait near ${SI[sid].n}. The ambush is spoiled.`,a.f);if(b.f===pl)say(`${b.n} is spotted before the trap can be sprung near ${SI[sid].n}.`,b.f);return false}
 a.path=[];const from=b.at;b.from=from;b.at=sid;
 if(a.f===pl||b.f===pl)say(`Ambush! ${b.n} falls on ${a.n} on the march near ${SI[sid].n}.`,b.f===pl?b.f:a.f);if(window.AISTAT)AISTAT.ambush=(AISTAT.ambush||0)+1;
 ambushNow=true;try{await battle(b,[a],sid,false)}finally{ambushNow=false}
 if(st.armies.includes(b)&&b.at===sid&&from!==sid&&hostile(b.f,st.own[sid]))b.at=from;/* the ambushers slip back to their hiding place */
 return true}
function aiAmbush(){/* computer generals sometimes wait in ambush for a stronger enemy close by */
 for(const b of st.armies){if(isHuman(b.f)||b.amb!=null||(b.path&&b.path.length)||!canAmbush(b))continue;
  const foes=st.armies.filter(x=>hostile(x.f,b.f)&&x.u.length&&ADJ[b.at].some(e=>e.to===x.at&&e.k!=='lake'));if(!foes.length)continue;
  const r=Math.max(...foes.map(powerA))/Math.max(1,powerA(b));if(r<.8||r>2.6)continue;if(Math.random()<(F[b.f].troops==='ind'?.4:.22))b.amb=st.turn;else if(r>=1.3&&F[b.f].troops!=='ind'&&Math.random()<.2)b.ent=st.turn}}
