const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};
require(G+'/scenarios.js');require(G+'/sim.js');require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const C=CAMP._test;C.newGame('us','1800');const st=CAMP._st();st.year=1813;const mk=l=>l.map(([t,s],i)=>({t,n:t+i,s,v:0}));
let mx=0,blind=0,samples=0,tsum=0,wins=0;const N=8;const sites=['urbana','harrisburg','albany','richmond','pittsburgh','columbia','kingston','york'];
for(const site of sites){const a={id:'x',f:'us',n:'A',at:site,from:null,u:mk([['reg',1],['reg',1],['reg',1],['mil',1],['art',1],['lt',1]])};const foe={f:'gb',n:'B',u:mk([['line',1],['line',1],['line',1],['can',1],['art',1]])};
 const sc=C.genScenario(a,[foe],[],site,null,false,[],[]);const S=TH.S;TH.start(sc,null,{diff:1});TH.S.PS=null;TH.begin();let t=0;
 while(S.phase==='battle'&&t<2400){TH.update(.5);t+=.5;if(t%20===0&&S.smk){let m=0;for(const v of S.smk)m=Math.max(m,v);mx=Math.max(mx,m);for(const u of S.units)if(!u.gone){samples++;if(TH.smokeAt(u.x,u.y)>1.1)blind++}}}
 tsum+=t;if(S.winner==='us')wins++}
console.log('max smoke',mx.toFixed(2),'unit-time blinded',(blind/samples*100).toFixed(1)+'%','avg length',Math.round(tsum/sites.length),'s','attacker wins',wins+'/'+sites.length)
