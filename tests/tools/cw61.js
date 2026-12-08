// The 1861 start: how long the Confederacy lasts, and how many towns each side holds year by year.
const G=process.env.GAME||require('path').join(__dirname,'..','..','v5');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');const D=window.CDATA;
const T=CAMP._test,PL=process.env.PL||'gb',RUNS=+(process.env.RUNS||4),YRS=+(process.env.YRS||8);
(async()=>{const out=[];for(let r=0;r<RUNS;r++){T.newGame(PL,process.env.SK||'1861');const st=CAMP._st();const y0=st.year;let line=[],end=null;
 while(st.year<y0+YRS){await T.endTurn();if(st.season===1){const n=f=>D.S.filter(s=>T.BLOC?T.BLOC(st.own[s.id])===f:0).length;
   const csa=D.S.filter(s=>st.own[s.id]==='csa').length,ca=st.armies.filter(a=>a.f==='csa'),cm=ca.reduce((t,a)=>t+a.u.reduce((x,u)=>x+(u.n||u.men||0),0),0),us=st.armies.filter(a=>a.f==='us');
   line.push(`${st.year}:${csa}t/${ca.length}a${T.hostile('csa','us')?'':'/peace'}`);if(!csa&&!end)end=st.year}
  if(st.done&&!st.done.ack)break}
 out.push(`run ${r} as ${st.player}: csa gone ${end||'no'} done ${st.done?st.done.k||JSON.stringify(st.done).slice(0,60):'-'} | ${line.join(' ')}`);console.log(out[out.length-1])}})();
