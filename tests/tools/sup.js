const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/campdata.js');global.CPIECES={};require(process.env.CJS||G+'/campaign.js');
const T=CAMP._test;T.newGame(process.argv[2]||'us',process.argv[3]||'1812');const st=CAMP._st();
(async()=>{const tally={};let men0=0;for(let t=0;t<(+process.argv[4]||10)&&!st.done;t++){await T.endTurn();for(const a of st.armies){const k=T.supplyOf?T.supplyOf(a).k:'?';tally[k]=(tally[k]||0)+1}}
 console.log(st.year,JSON.stringify(tally),'armies',st.armies.length,'units',st.armies.reduce((s,a)=>s+a.u.length,0))})();
