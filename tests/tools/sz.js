const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;let saved='';global.localStorage={getItem:()=>null,setItem:(k,v)=>{saved=v}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test;T.newGame('gb','1800');const st=CAMP._st();
(async()=>{let t0=Date.now(),mx=0;for(let t=0;t<60&&!st.done;t++){const a=Date.now();await T.endTurn();mx=Math.max(mx,Date.now()-a)}
 const js=JSON.stringify(st);console.log('year',st.year,'turns',st.turn,'avg ms/turn',Math.round((Date.now()-t0)/st.turn),'max',mx,'save KB',Math.round(js.length/1024),'log',st.log.length,
 'biggest',Object.entries(st).map(([k,v])=>[k,JSON.stringify(v).length]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,n])=>k+':'+Math.round(n/1024)+'KB').join(' '))})();
