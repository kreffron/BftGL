/* campaign balance with and without agents: regions by group and wars involving Indigenous nations after N turns from 1800.
   GAME=path/to/v5 N=runs node agbal.js TURNS */
const G=process.env.GAME||require('path').join(__dirname,'..','..','v5');global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');const T=CAMP._test;const E=CAMP.encData().F;
(async()=>{const R={union:0,crown:0,ind:0,other:0,indwars:0};const N=+process.env.N||3;
 for(let r=0;r<N;r++){T.newGame('free','1800');const st=CAMP._st();let prev=new Set(st.war);
  for(let t=0;t<+process.argv[2];t++){await T.endTurn();for(const p of st.war)if(!prev.has(p)&&p.split('|').some(f=>E[f]&&E[f].troops==='ind'))R.indwars++;prev=new Set(st.war)}
  for(const id in st.own){const f=E[st.own[id]];if(!f)R.other++;else if(f.troops==='ind')R.ind++;else if(f.bloc==='union')R.union++;else if(f.bloc==='crown')R.crown++;else R.other++}}
 for(const k in R)R[k]=+(R[k]/N).toFixed(1);console.log(G,JSON.stringify(R))})();
