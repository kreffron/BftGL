const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/campdata.js');global.CPIECES={};require(process.env.CJS||G+'/campaign.js');
const T=CAMP._test;for(const sk of['1812','1800']){T.newGame('free',sk);const st=CAMP._st();const r=Object.keys(st.fac).filter(f=>f!=='free'&&!st.dead.includes(f)).map(f=>`${f}:${T.income(f)}/${T.mpGrowthX?T.mpGrowthX(f):''}`);console.log(sk,r.join(' '))}
