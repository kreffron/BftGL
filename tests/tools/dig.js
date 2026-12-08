const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};
require(G+'/scenarios.js');require(G+'/sim.js');require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const C=CAMP._test;C.newGame('us','1800');const st=CAMP._st();const mk=l=>l.map(([t,s],i)=>({t,n:t+i,s,v:0}));
for(const yr of [1813,1863]){st.year=yr;let pits=0,att=0,def=0,w=0,tl=0;const sites=['urbana','harrisburg','albany','richmond','pittsburgh','columbia','kingston','york'];
for(const site of sites){const a={id:'x',f:'us',n:'A',at:site,from:null,u:mk([['reg',1],['reg',1],['reg',1],['reg',1],['art',1],['lt',1]])};const foe={f:'gb',n:'B',u:mk([['line',1],['line',1],['line',1],['can',1],['art',1]])};
 const sc=C.genScenario(a,[foe],[],site,null,false,[],[]);const S=TH.S;TH.start(sc,null,{diff:1});TH.S.PS=null;TH.begin();let t=0;while(S.phase==='battle'&&t<2400){TH.update(.5);t+=.5}
 const p=S.works.filter(x=>x.pit);pits+=p.length;att+=p.filter(x=>x.side===sc.attacker).length;if(S.winner===sc.attacker)w++;tl+=t}
console.log(yr,'pits',pits,'by attacker',att,'attacker wins',w+'/'+sites.length,'avg',Math.round(tl/sites.length),'s')}
