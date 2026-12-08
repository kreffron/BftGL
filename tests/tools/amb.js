// How often the computer's ambushes are set and sprung over a stretch of the century, and that nothing breaks.
const G=process.env.GAME||require('path').join(__dirname,'..','..','v5');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;window.AISTAT={};
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');const T=CAMP._test;
process.on('unhandledRejection',e=>{console.log('ERROR',e&&e.stack);process.exit(1)});
(async()=>{for(const sk of (process.env.SK||'1812,1800').split(',')){window.AISTAT={};T.newGame('gb',sk);const st=CAMP._st();const y0=st.year;let set=0;
 for(let i=0;i<+(process.env.N||24);i++){await T.endTurn();if(st.done&&!st.done.ack)st.done.ack=1;set+=st.armies.filter(a=>a.amb===st.turn-1||a.amb===st.turn).length}
 console.log(sk,'to',st.year,'ambushes set',set,'sprung',AISTAT.ambush||0,'armies',st.armies.length)}})();
