/* Load the game headless: DOM stubs, then the engine and the campaign. */
const path=require('path');const G=process.env.GAME||path.join(__dirname,'..');
global.window=global;const LS={};global.localStorage={getItem:k=>LS[k]??null,setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>{delete LS[k]},clear:()=>{for(const k in LS)delete LS[k]}};
global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
if(process.env.SEED){let sd=+process.env.SEED;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647}
require(G+'/scenarios.js');require(G+'/sim.js');require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
module.exports={G,T:CAMP._test,st:()=>CAMP._st(),TH:window.TH,D:window.CDATA};
