// Later decades for the Indigenous nations: research, training and canoe crossings in a long AI game.
const G=process.env.GAME||require('path').join(__dirname,'..','..','v5');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test,START=process.env.START||'1800',TURNS=+(process.env.TURNS||40),PL=process.env.PL||'gb';
process.on('unhandledRejection',e=>{console.log('ERR',e&&e.stack);process.exit(1)});
(async()=>{T.newGame(PL,START);const st=CAMP._st();
 // canoe crossing check: an Odawa army with canoes, away from any steamboats
 const IND=Object.keys(st.fac).filter(f=>CDATA.F[f]&&CDATA.F[f].troops==='ind');
 let lakeMoves=0;for(let t=0;t<TURNS;t++){const pre=new Map(st.armies.map(a=>[a.id,a.at]));try{await T.endTurn();if(st.done&&!st.done.ack)st.done.ack=1}catch(e){console.log('ERR',e.stack);process.exit(1)}
  for(const a of st.armies)if(a.u.some(u=>u.t==='cno')&&pre.has(a.id)&&pre.get(a.id)!==a.at)lakeMoves++;}
 const c={};for(const a of st.armies)if(IND.includes(a.f))for(const u of a.u)c[u.t]=(c[u.t]||0)+1;
 const tech={};for(const f of IND)if(st.fac[f])for(const x of st.fac[f].tech)if(['indmuskets','homeguard','mountedrifles','sharpind','indbreech','indrepeat'].includes(x))tech[x]=(tech[x]||0)+1;
 const all={};for(const a of st.armies)for(const u of a.u)if(['qor','nwmp','hg','ash','mr','met','cno'].includes(u.t))all[a.f+':'+u.t]=(all[a.f+':'+u.t]||0)+1;
 console.log(START,'→',st.year,'Indigenous units',JSON.stringify(c));console.log('techs',JSON.stringify(tech));console.log('new units',JSON.stringify(all));console.log('canoe armies moved',lakeMoves)})();
