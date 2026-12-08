const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test,D=window.CDATA;T.newGame('free','1812');const v=D.S.map(s=>T.townValX(s)).sort((a,b)=>a[0]-b[0]);
const q=p=>v[Math.floor(v.length*p)];console.log('income min',v[0],'p10',q(.1),'median',q(.5),'p90',q(.9),'max',v[v.length-1]);
