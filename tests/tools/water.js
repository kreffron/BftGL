// Armies by water in the 1812 war: crossings, interceptions, landings and raids from the boats. node water.js [runs]
const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;window.AIX={};window.AISTAT={};
let sd=1;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test,runs=+process.argv[2]||6;
(async()=>{let raids=0;for(let r=0;r<runs;r++){sd=4242+r*7919;T.newGame('free','1812');const st=CAMP._st();for(let t=0;t<11&&!st.done;t++)await T.endTurn();raids+=st.log.filter(l=>/landing party/.test(l.t)).length}
 console.log('per war: crossings',(AISTAT.cross||0)/runs,'caught',(AISTAT.caught||0)/runs,'landings',(AISTAT.land||0)/runs,'raids from the boats',(AISTAT.raid||0)/runs)})();
