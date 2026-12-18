/* Long play-test: several whole campaigns with the computer playing every side.
   Reports who wins, how long wars last, whether any nation hoards gold, and anything that stalls.
   node tests/tools/playtest.js [turns] [starts...]   e.g. node tests/tools/playtest.js 120 1800 1812 1837 */
const G=process.env.GAME||require('path').join(__dirname,'..','..','v5');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};global.CAMP_AUTO=true;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test,N=+process.argv[2]||100,starts=process.argv.slice(3).length?process.argv.slice(3):['1800','1812','1837'],PL={'1800':'ny','1812':'gb','1837':'uc','1861':'oh','1866':'fen'};
(async()=>{for(const sk of starts){const pl=process.env.PL||PL[sk]||'ny';try{T.newGame(pl,sk)}catch(e){console.log(sk,'could not start as',pl,e.message);continue}
 const t0=Date.now(),warStart={},warLen=[],hoard={},stall=[];let st=CAMP._st();
 for(let t=0;t<N;t++){const r=await Promise.race([T.endTurn().then(()=>'ok',e=>'ERR '+e.message),new Promise(r=>setTimeout(()=>r('TIMEOUT'),20000))]);if(r!=='ok'){stall.push(st.year+' '+r);break}st=CAMP._st();
  const now=new Set(st.war);for(const w of now)if(warStart[w]==null)warStart[w]=st.turn;for(const w in warStart)if(!now.has(w)){warLen.push(st.turn-warStart[w]);delete warStart[w]}
  for(const f in st.fac){const g=st.fac[f].gold||0;if(g>(hoard[f]||0))hoard[f]=Math.round(g)}
  if(st.done)break}
 const own={};for(const v of Object.values(st.own))own[v]=(own[v]||0)+1;const top=Object.entries(own).sort((a,b)=>b[1]-a[1]).slice(0,6);
 const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):0,open=Object.values(warStart).map(s=>st.turn-s);
 const rich=Object.entries(hoard).sort((a,b)=>b[1]-a[1]).slice(0,5);
 console.log(`\n== start ${sk}, player ${pl}: ${st.turn} turns to ${st.year}, ${Math.round((Date.now()-t0)/Math.max(1,st.turn))} ms a turn`);
 console.log(' ended:',st.done?JSON.stringify(st.done):'no');console.log(' towns held:',top.map(([f,n])=>f+' '+n).join(', '));
 console.log(' wars ended:',warLen.length,'average length',avg(warLen),'turns; still open',open.length,'(longest',Math.max(0,...open),')');
 console.log(' most gold ever held:',rich.map(([f,g])=>f+' '+g).join(', '));console.log(' missions done/failed:',(st.misDone||0)+'/'+(st.misFail||0),' calls to arms:',st.ctaN||0);
 console.log(' stalls:',stall.length?stall.join('; '):'none')}})();
