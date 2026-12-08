const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};
require(G+'/scenarios.js');require(G+'/sim.js');require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const C=CAMP._test;C.newGame('us','1800');const st=CAMP._st();st.year=1863;for(const f of['us','gb'])st.fac[f].tech.push('pontoons');
const mk=l=>l.map(([t,s],i)=>({t,n:t+i,s,v:0}));
// matched pairs: a new type against plain regulars, same everything else
const res={};
for(const kind of['mi'])for(const site of["york", "troisrivieres", "sydney", "burlingtonvt", "cincinnati", "lexington", "philadelphia", "washington", "hartford", "portland", "raleigh", "knoxville"]){
 const a={id:'x',f:'us',n:'A',at:site,from:null,u:mk([[kind,1],[kind,1],[kind,1],['reg',1],['art',1]])};
 const foe={f:'gb',n:'B',u:mk([['line',1],['line',1],['line',1],['line',1],['art',1]])};
 const sc=C.genScenario(a,[foe],[],site,null,false,[],[]);const S=TH.S;TH.start(sc,null,{diff:1});TH.S.PS=null;TH.begin();let t=0;while(S.phase==='battle'&&t<2400){TH.update(.5);t+=.5}
 res[kind]=res[kind]||{w:0,n:0,br:0};res[kind].n++;if(S.winner==='us')res[kind].w++;res[kind].br+=S.works.filter(w=>w.t==='bridge').length}
console.log(JSON.stringify(res))
