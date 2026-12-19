/* Long run of the newer systems with the computer on every side: sacking, mercenaries, trade goods, equipment,
   commodores and sickness. node tests/tools/newsys.js [turns] [starts...] */
const G=process.env.GAME||require('path').join(__dirname,'..','..','v5');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};global.CAMP_AUTO=true;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test,N=+process.argv[2]||60,starts=process.argv.slice(3).length?process.argv.slice(3):['1800','1837','1861','1866'];
(async()=>{for(const sk of starts){T.newGame('free',sk);let st=CAMP._st();const t0=Date.now();let mercMax=0,sickPeak=0,eqShare=0,goodsShare=[],stall=null,infMax=0,admMaxRk=0,samples=0,bankrupt=0;
 for(let t=0;t<N;t++){const r=await Promise.race([T.endTurn().then(()=>'ok',e=>'ERR '+e.message+' '+(e.stack||'').split('\n')[1]),new Promise(r=>setTimeout(()=>r('TIMEOUT'),30000))]);if(r!=='ok'){stall=st.year+' '+r;break}st=CAMP._st();
  let m=0,eq=0,u=0;for(const a of st.armies)for(const x of a.u){u++;if(x.merc)m++;if(x.eq&&x.eq.length)eq++}mercMax=Math.max(mercMax,m);eqShare+=u?eq/u:0;samples++;
  sickPeak=Math.max(sickPeak,Object.keys(st.sick||{}).length);for(const f in st.inf||{})infMax=Math.max(infMax,st.inf[f]);
  for(const l in st.adm||{})for(const f in st.adm[l])admMaxRk=Math.max(admMaxRk,st.adm[l][f].rk);
  for(const f in st.fac){if(f==='free')continue;const i0=T.income0(f);if(i0>50){const gi=CAMP._test.goodsInc?CAMP._test.goodsInc(f):0;goodsShare.push(gi/i0)}if(st.fac[f].gold<=0&&st.armies.some(a=>a.f===f&&a.u.some(x=>x.merc)))bankrupt++}
  if(st.done)break}
 const sk2={};for(const l of st.sackLog||[])sk2[l.k]=(sk2[l.k]||0)+1;const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
 const own={};for(const v of Object.values(st.own))own[v]=(own[v]||0)+1;const top=Object.entries(own).sort((a,b)=>b[1]-a[1]).slice(0,5);
 console.log(`== ${sk}: ${st.turn} turns to ${st.year}, ${Math.round((Date.now()-t0)/Math.max(1,st.turn))} ms/turn${stall?' STALL '+stall:''}`);
 console.log(` sacks(last 30) ${JSON.stringify(sk2)} infamy max ${infMax} | mercs alive max ${mercMax}, broke with mercs ${bankrupt} | units equipped avg ${(eqShare/Math.max(1,samples)*100).toFixed(0)}%`);
 console.log(` goods share of income avg ${(avg(goodsShare)*100).toFixed(1)}% max ${(Math.max(0,...goodsShare)*100).toFixed(0)}% | epidemics ${JSON.stringify(st.epi||[])} peak sick towns ${sickPeak} | best commodore rank ${admMaxRk}`);
 console.log(` towns held: ${top.map(([f,n])=>f+' '+n).join(', ')}`)}})();
