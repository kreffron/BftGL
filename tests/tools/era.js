const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};
require(G+'/scenarios.js');require(G+'/sim.js');require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const C=CAMP._test;C.newGame('us','1800');const st=CAMP._st();st.year=1863;st.fac.us.tech.push('minie','rifledguns','percussion');
const mk=l=>l.map(([t,s],i)=>({t,n:t+i,s,v:0}));
for(const site of['richmond','urbana','ftgeorge','kingston']){const s=C.SI[site];
 const a={id:'x',f:'us',n:'McDowell',at:site,from:null,u:mk([['reg',1],['reg',1],['reg',1],['reg',1],['mil',1],['mil',1],['rif',1],['art',1],['art',1],['gat',1],['cav',1],['cav',1]])};
 const re={id:'y',f:'us',n:'Hooker',at:site,u:mk([['reg',1],['reg',1],['mil',1],['art',1],['gat',1]])};
 const foe={f:'gb',n:'Lee',u:mk([['line',1],['line',1],['line',1],['line',1],['can',1],['can',1],['lt',1],['art',1],['art',1],['drg',1]])};
 const t0=Date.now();const sc=C.genScenario(a,[foe],[],site,s.k.startsWith('fort')?s.k:null,true,[re],[]);
 const S=TH.S;TH.start(sc,null,{diff:1});TH.begin();let t=0;while(S.phase==='battle'&&t<3000){TH.update(.5);t+=.5}
 const kills=S.units.filter(u=>u.t==='gat').map(u=>Math.round(u.kills));
 console.log(site,'field',TH.W+'x'+TH.H,'units',S.units.length,'winner',S.winner,'t',Math.round(S.clock),'gatling kills',kills.join('/'),'hat',JSON.stringify(sc.units[0][7].hat),'ms',Date.now()-t0)}
