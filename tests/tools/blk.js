const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;window.AISTAT={};
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test;T.newGame('free','1812');const st=CAMP._st();
(async()=>{let blk=0,ic=0;for(let t=0;t<11&&!st.done;t++){await T.endTurn();for(const s in st.own)if(T.blockBy&&T.blockBy(s))blk++}
 const all=st.log.map(l=>l.t);console.log(JSON.stringify(AISTAT),'port-seasons blockaded',blk,'interceptions in last log',all.filter(t=>/transports/.test(t)).length);console.log(all.filter(t=>/transports/.test(t)).slice(0,3).join('\n'))})();
