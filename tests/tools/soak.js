/* Long automated test.
   MODE=battles: every town and city on the map, at a random level, with random defences and random siege works, fought out
   computer against computer in the battle engine. Checks for errors, units lost off the map or with broken positions,
   soldiers inside buildings, battles that never end, and how long each takes.
   MODE=campaign: the computer plays every side for TURNS seasons; checks the sieges, works, garrisons, gold and armies stay sound.
   N=how many towns (battles) or runs (campaign); SEED; node soak.js [TURNS] */
const {T,st,TH}=require('../env.js');const mk=l=>l.map(([t,s],i)=>({t,n:t+' '+i,s,v:0}));
let seed=+(process.env.SEED||7);const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const MODE=process.env.MODE||'battles';
async function battles(){
 T.newGame('gb','1812');const S0=st(),towns=CDATA.S.filter(s=>!/^fort_/.test(s.k)&&s.k!=='field');const N=Math.min(+process.env.N||towns.length,towns.length);
 const armies=[[['reg',1],['reg',1],['reg',1],['mil',1],['lt',1],['cav',1],['art',1]],[['reg',1],['reg',1],['reg',1],['reg',1],['mil',1],['mil',1],['lt',1],['art',1],['art',1],['how',1]],[['mil',1],['mil',1],['lt',1],['reg',1]]];
 const gars=[[['line',1],['line',1],['mil',1],['lt',1],['art',1]],[['line',1],['line',1],['line',1],['mil',1],['mil',1],['lt',1],['cav',1],['art',1]],[['mil',1],['mil',1]]];
 const bad=[];let done=0,ends=0,secs=0,inHouse=0,sol=0,fires=0,mines=0,falls=0,sallies=0;const t0=Date.now();
 const order=towns.map(s=>[rnd(),s]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).slice(0,N);
 for(const s of order){const sid=s.id,lv=1+Math.floor(rnd()*5),def=Math.floor(rnd()*5),fk=def?['fort_wood','fort_wood','fort_earth','fort_stone'][def-1]:null;
  S0.lv=S0.lv||{};S0.lv[sid]=lv;delete S0.siege[sid];if(fk&&rnd()<.5){const w={};for(const k of['ladders','battery','trench','mine'])if(rnd()<.5)w[k]=1;S0.siege[sid]={by:'x',t:rnd(),f:'ny',w}}
  const a={id:'x',f:'ny',n:'A',at:sid,from:null,u:mk(armies[(rnd()*3)|0])};const tb=Date.now();let ph='?',clock=0,err=null;
  try{const sc=T.genScenario(a,[],mk(gars[(rnd()*3)|0]),sid,fk,true,[],[]);const S=TH.S;TH.start(sc,null,{diff:1});S.PS=null;const msgs=[];TH.hk.msg=t=>msgs.push(t);TH.begin();
   let t=0;while(S.phase==='battle'&&t<1800){TH.update(.5);t+=.5;
    if(t%30===0)for(const u of S.units){if(u.gone)continue;if(!isFinite(u.x)||!isFinite(u.y)){throw new Error('bad position '+u.n)}if(u.x<-200||u.y<-200||u.x>sc.W+200||u.y>sc.H+200)throw new Error('off the map '+u.n);
     if(u.sol&&!u.garIn)for(const o of u.sol){sol++;const c=TH.code(o.x,o.y);if(c===15)inHouse++}}}
   ph=S.phase;clock=t;if(ph!=='battle')ends++;secs+=t;
   fires+=msgs.filter(m=>/set on fire/.test(m)).length;mines+=msgs.filter(m=>/mine goes up/.test(m)).length;falls+=msgs.filter(m=>/falls back/.test(m)).length;sallies+=msgs.filter(m=>/sallies/.test(m)).length;
  }catch(e){err=e.stack.split('\n').slice(0,3).join(' | ')}
  done++;const ms=Date.now()-tb;if(err||ms>120000)bad.push(`${sid} lv${lv} def${def}: ${err||'slow '+ms+'ms'}`);
  if(process.env.V)console.log(sid.padEnd(14),'lv',lv,'def',def,ph,Math.round(clock)+'s',ms+'ms',err||'')}
 console.log(`battles: ${done} towns fought out in ${Math.round((Date.now()-t0)/1000)} s; ${ends} ended by themselves, ${done-ends} hit the 30-minute limit; average length ${Math.round(secs/done)} s`);
 console.log(`soldiers standing in a building: ${(inHouse/Math.max(1,sol)*100).toFixed(3)}% of ${sol} checks; fires ${fires}, mines ${mines}, fall-backs ${falls}, sallies ${sallies}`);
 console.log(bad.length?'PROBLEMS:\n'+bad.join('\n'):'no errors')}
async function campaign(){const TU=+process.argv[2]||60,N=+process.env.N||1,bad=[];const t0=Date.now();const C={sieges:0,works:0,captures:0,sallies:0,starved:0};
 for(let r=0;r<N;r++){window.CAMP_AUTO=1;T.newGame('free',process.env.SK||'1812');const S=st();
  const oldSay=window.__sayHook;
  for(let t=0;t<TU;t++){const tn=S.turn,o0={...S.own};try{await T.endTurn()}catch(e){bad.push(`run ${r} turn ${t}: ${e.stack.split('\n').slice(0,3).join(' | ')}`);break}
   C.sieges+=Object.keys(S.siege).length;for(const sg of Object.values(S.siege))C.works+=Object.keys(sg.w||{}).length;
   for(const id in S.own)if(S.own[id]!==o0[id])C.captures++;
   for(const l of S.log||[]){if(l.turn!==tn)continue;if(/sallies out/.test(l.t))C.sallies++;if(/Starved and cut off/.test(l.t))C.starved++;if(/finish /.test(l.t)&&/Before /.test(l.t))C.dug=(C.dug||0)+1}
   for(const[sid,sg]of Object.entries(S.siege)){if(!CDATA.S.some(s=>s.id===sid))bad.push('siege of unknown place '+sid);if(!isFinite(sg.t))bad.push('siege clock broken at '+sid)}
   for(const[f,g]of Object.entries(S.fac))if(!isFinite(g.gold))bad.push(`turn ${t}: ${f} gold is ${g.gold}`);
   for(const a of S.armies){if(!a.u||!Array.isArray(a.u))bad.push('army without units');for(const u of a.u||[])if(!isFinite(u.s)||u.s<0)bad.push(`turn ${t}: unit strength ${u.s} in ${a.n}`)}
   for(const id in S.gar)if(!isFinite(S.gar[id])||S.gar[id]<0)bad.push(`turn ${t}: garrison of ${id} is ${S.gar[id]}`)}
  }
 console.log(`campaign: ${N} run(s) of ${TU} seasons in ${Math.round((Date.now()-t0)/1000)} s; siege-seasons ${C.sieges}, works standing summed over seasons ${C.works}, places changing hands ${C.captures}, works finished ${C.dug||0}, sallies ${C.sallies}, starved out ${C.starved}`);
 console.log(bad.length?'PROBLEMS:\n'+[...new Set(bad)].slice(0,30).join('\n'):'no errors')}
(MODE==='campaign'?campaign():battles()).catch(e=>{console.error(e);process.exit(1)});
