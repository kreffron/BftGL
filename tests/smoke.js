/* Quick check that nothing is broken: campaigns, saves, land, fort and naval battles. Exits non-zero on failure. */
const {T,st,TH,D}=require('./env');let fails=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++};
const battle=(sc,lim=3300)=>{const S=TH.S;TH.start(sc,null,{diff:1});S.PS=null;TH.begin();let t=0;while(S.phase==='battle'&&t<lim){TH.update(.5);t+=.5}return{w:S.winner,t}};
(async()=>{const t0=Date.now();
 for(const[f,sk,n]of[['gb','1812',6],['ky','1800',12],['gb','1837',4],['pa','1861',4],['ny','1866',4]]){T.newGame(f,sk);const s=st();const a0=s.armies.length;
  try{for(let i=0;i<n&&!(s.done&&sk==='1812');i++)await T.endTurn();ok(true,`${sk} campaign as ${f}: ${n} turns to ${s.year}`)}catch(e){ok(false,`${sk} campaign threw: ${e.stack}`);continue}
  ok(Object.keys(s.fac).every(k=>Number.isFinite(s.fac[k].gold)),'treasuries are numbers');ok(s.armies.length>0,'armies still on the map');
  ok(D.P.length===D.S.length,'one region per settlement ('+D.P.length+')');
  const snap=JSON.stringify(s);T.loadStateX(JSON.parse(snap));try{await T.endTurn();ok(true,'save, load and play on')}catch(e){ok(false,'after load: '+e.message)}}
 /* land battle */T.newGame('ny','1800');const s=st();s.year=1863;const mk=l=>l.map(([t,v],i)=>({t,n:t+i,s:v,v:0}));
 for(const id of['stdenis','ridgeway']){const q=battle(SCEN.list.find(x=>x.id===id));ok(!!q.w,`${id} battle ends (${q.w} in ${q.t}s)`)}
 let r=battle(T.genScenario({id:'x',f:'ny',n:'A',at:'harrisburg',from:null,u:mk([['reg',1],['zou',1],['art',1],['gat',1]])},[{f:'gb',n:'B',u:mk([['line',1],['line',1],['art',1]])}],[],'harrisburg',null,false,[],[]));
 ok(!!r.w,`1863 field battle ends (${r.w} in ${r.t}s)`);
 /* naval, lake and river */for(const l of['erie','ohio']){s.ships=s.ships.filter(x=>x.l!==l);for(const f of['ny','gb'])for(let i=0;i<3;i++)T.newShip(f,l,l==='ohio'?'gun':i?'brig':'ship');T.syncFleet();s.war.push('gb|ny');
  r=battle(T.genNaval(l,'ny','gb'),1800);ok(true,`naval battle on ${l} runs (winner ${r.w||'none'} in ${r.t}s)`)}
 console.log(`${fails?'FAILED: '+fails:'All passed'} in ${((Date.now()-t0)/1000).toFixed(1)} s`);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e.stack);process.exit(2)});
