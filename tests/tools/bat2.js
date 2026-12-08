const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};
require(G+'/scenarios.js');require(G+'/sim.js');require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const C=CAMP._test;C.newGame('oh','1812');
const N=+process.argv[2]||2,sites=(process.argv[3]||'urbana,kingston,prophetstown,ftgeorge,pittsburgh,frenchtown,staunton,montreal').split(','),mode=process.argv[4]||'both';
const comp=[['line',1],['line',1],['line',1],['line',.9],['lt',.9],['art',.9],['drg',.8]],compI=[['war',1],['war',1],['war',1],['war',1],['war',.9],['war',.9],['war',.8],['war',.8]];
const mkU=l=>l.map(([t,s],i)=>({t,n:t+i,s,v:0}));
function run(sc,aiv){const S=TH.S;S.aiv=aiv;S.X=process.env.X?Object.fromEntries(process.env.X.split(',').map(k=>[k,1])):null;TH.start(sc,null,{diff:1,fog:true});TH.begin();let t=0;while(S.phase==='battle'&&t<3000){TH.update(.5);t+=.5}return S.winner}
const agg={};const add=(k,w)=>{agg[k]=agg[k]||[0,0];agg[k][1]++;if(w)agg[k][0]++};let t0=Date.now(),n=0;
for(const site of sites)for(let k=0;k<N;k++)for(const kind of mode==='both'?['meet','assault','vsInd']:[mode]){
 const a={id:'x',f:'oh',n:'A',at:site,from:null,u:mkU(comp)},foe={f:kind==='vsInd'?'conf':'gb',n:'B',u:mkU(kind==='vsInd'?compI:comp)};
 const sc=C.genScenario(a,[foe],[],site,null,false);sc.tech={};const att=sc.attacker,def=att==='gb'?'us':'gb';
 if(kind==='meet'){sc.defendUntil=0}else sc.defendUntil=900;
 for(const ns of['gb','us']){const w=run(sc,{gb:ns==='gb'?'new':'old',us:ns==='us'?'new':'old'});n++;
  add(kind+(kind==='meet'?'':ns===att?' new attacks':' new defends'),w===ns);add('ALL',w===ns)}}
console.log(JSON.stringify(agg),Math.round((Date.now()-t0)/n)+'ms');
