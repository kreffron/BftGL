const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};
require(G+'/scenarios.js');require(G+'/sim.js');require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const C=CAMP._test;C.newGame('oh','1812');const site=process.argv[2]||'urbana',av=process.argv[3]||'old',dv=process.argv[4]||'old';
const comp=[['line',1],['line',1],['line',1],['line',.9],['lt',.9],['art',.9],['drg',.8]];const mkU=l=>l.map(([t,s],i)=>({t,n:t+i,s,v:0}));
const a={id:'x',f:'oh',n:'A',at:site,from:null,u:mkU(comp)},foe={f:'gb',n:'B',u:mkU(comp)};const sc=C.genScenario(a,[foe],[],site,null,false);sc.tech={};sc.defendUntil=900;
const S=TH.S;S.aiv={us:av,gb:dv};TH.start(sc,null,{diff:1,fog:true});TH.begin();let t=0,last=0;
while(S.phase==='battle'&&t<3000){TH.update(.5);t+=.5;if(t-last>=60){last=t;const sum=sd=>S.units.filter(u=>u.side===sd&&!u.s.gen).map(u=>`${u.t[0]}${Math.round(u.men)}${u.state==='rout'?'R':u.gone?'X':''}@${Math.round(u.y)}`).join(' ');console.log(Math.round(S.clock),'ATT',sum('us'),'| DEF',sum('gb'))}}
console.log('winner',S.winner,'clock',Math.round(S.clock),'loss',Math.round(S.loss.us),Math.round(S.loss.gb));console.log(S.ev.filter(e=>/rout|break|destroy|surrender/.test(e.txt)).slice(0,12).map(e=>Math.round(e.t)+' '+e.side+' '+e.txt).join('\n'))
