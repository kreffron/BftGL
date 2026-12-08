const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test,sk=process.argv[2];T.newGame(process.argv[4]||'ny',sk);const st=CAMP._st();
(async()=>{for(let t=0;t<+process.argv[3]&&!(st.done&&sk==='1812');t++)await T.endTurn();
 console.log(sk,st.year,'aims',JSON.stringify(st.aims),'milestones',JSON.stringify(st.ms));if(st.done)console.log(st.done.msg);
 const p=T.aimProg(st.player);console.log('player aim',p.A.n,p.have.length+'/'+p.t.length)})();
