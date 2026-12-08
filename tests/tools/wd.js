const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};
require(G+'/scenarios.js');require(G+'/sim.js');require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const C=CAMP._test;C.newGame('us','1800');const st=CAMP._st();st.year=1813;const mk=l=>l.map(([t,s],i)=>({t,n:t+i,s,v:0}));
for(const site of['urbana','albany']){const a={id:'x',f:'us',n:'A',at:site,from:null,u:mk([['reg',1],['reg',1],['mil',1],['art',1]])};const foe={f:'gb',n:'B',u:mk([['line',1],['line',1],['line',1],['can',1],['art',1],['cav',1]])};
 const sc=C.genScenario(a,[foe],[],site,null,false,[],[]);const S=TH.S;TH.start(sc,'us',{diff:1});S.AI.us=false;TH.begin();let t=0;
 while(S.phase==='battle'&&t<90){TH.update(.5);t+=.5}const m0=S.units.filter(u=>u.side==='us'&&TH.live(u)).reduce((x,u)=>x+u.men,0);TH.orders.retreat('us');
 while(S.phase==='battle'&&t<1500){TH.update(.5);t+=.5}
 const us=S.units.filter(u=>u.side==='us'&&!u.s.gen);console.log(site,'winner',S.winner,'t',t,'men at retreat',Math.round(m0),'saved',Math.round(us.filter(u=>u.safe).reduce((x,u)=>x+u.men,0)),'states',us.map(u=>(u.safe?'safe':u.surr?'surr':u.fled?'fled':u.gone?'dead':'?')).join(','))}
// AI retreat: give gb overwhelming force against AI us
{const site='urbana';const a={id:'x',f:'us',n:'A',at:site,from:null,u:mk([['reg',.5],['mil',.5]])};const foe={f:'gb',n:'B',u:mk([['line',1],['line',1],['line',1],['line',1],['art',1],['cav',1]])};
 const sc=C.genScenario(a,[foe],[],site,null,false,[],[]);const S=TH.S;TH.start(sc,null,{diff:1});S.PS=null;TH.begin();let t=0;while(S.phase==='battle'&&t<1500){TH.update(.5);t+=.5}
 console.log('AI side retreated?',JSON.stringify(S.wd),'winner',S.winner,'safe units',S.units.filter(u=>u.safe).length)}
