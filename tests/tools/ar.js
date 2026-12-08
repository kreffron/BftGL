const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/scenarios.js');require(G+'/sim.js');require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const C=CAMP._test;C.newGame('us','1800');const st=CAMP._st();st.year=1813;const mk=l=>l.map(([t,s],i)=>({t,n:t+i,s,v:0}));
const sites=['urbana','harrisburg','albany','richmond','pittsburgh','columbia','kingston','york','lexington','cincinnati'];
const mixes=[[['reg',1],['reg',1],['mil',1],['art',1]],[['reg',1],['mil',1],['mil',1],['cav',1]],[['reg',1],['reg',1],['reg',1],['art',1],['lt',1]]];
const foeMix=[[['line',1],['line',1],['can',1],['art',1]],[['line',1],['can',1],['can',1]],[['line',1],['line',1],['line',1],['art',1],['can',1]]];
let f3=0,n=0,arW=0,arN=0,loss3=[0,0],lossA=[0,0];
for(const site of sites)for(let m=0;m<3;m++){const A=mk(mixes[m]),B=mk(foeMix[(m+1)%3]);
 // auto-resolve probability (the player attacks; defenders in open field)
 for(let k=0;k<200;k++){const r=C.autoResolveX?C.autoResolveX(A,B,1.15):null;if(!r)break;arN++;if(r.aWin)arW++;lossA[0]+=r.aWin?r.lw:r.ll;lossA[1]+=r.aWin?r.ll:r.lw}
 const a={id:'x',f:'us',n:'A',at:site,from:null,u:A.map(u=>({...u}))};const sc=C.genScenario(a,[{f:'gb',n:'B',u:B.map(u=>({...u}))}],[],site,null,false,[],[]);
 const S=TH.S;TH.start(sc,null,{diff:1});S.PS=null;TH.begin();let t=0;while(S.phase==='battle'&&t<2700){TH.update(.5);t+=.5}n++;if(S.winner===sc.attacker)f3++;
 const lf=sd=>S.units.filter(u=>u.side===sd&&!u.s.gen).reduce((x,u)=>x+(1-(u.gone&&!u.safe?0:u.men/u.max)),0)/S.units.filter(u=>u.side===sd&&!u.s.gen).length;loss3[0]+=lf(sc.attacker);loss3[1]+=lf(sc.attacker==='us'?'gb':'us')}
console.log('attacker win: 3D AI',(f3/n*100).toFixed(0)+'%','auto-resolve',(arW/arN*100).toFixed(0)+'%');console.log('attacker/defender losses: 3D',(loss3[0]/n).toFixed(2),(loss3[1]/n).toFixed(2),' auto',(lossA[0]/arN).toFixed(2),(lossA[1]/arN).toFixed(2))
