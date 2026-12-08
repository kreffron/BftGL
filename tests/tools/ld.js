const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;const LS={};global.localStorage={getItem:k=>LS[k]||null,setItem:(k,v)=>{LS[k]=v},removeItem:k=>{delete LS[k]}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test;T.newGame('gb','1812');let st=CAMP._st();const snap=JSON.stringify(st);
(async()=>{let t0=Date.now();await T.endTurn();console.log('turn',CAMP._st().turn,Date.now()-t0,'ms');
 T.loadStateX(JSON.parse(snap));console.log('loaded turn',CAMP._st().turn);t0=Date.now();
 const p=T.endTurn();const to=setTimeout(()=>{console.log('STUCK busy?',T.busyX&&T.busyX())},8000);await p;clearTimeout(to);console.log('after load end turn',CAMP._st().turn,Date.now()-t0,'ms')})();
