const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test;T.newGame('gb','1812');const st=CAMP._st();(async()=>{for(let t=0;t<4;t++)await T.endTurn();console.log(T.ptReport().split('\n').slice(0,16).join('\n'))})();
