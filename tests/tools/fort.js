const G=process.env.GAME||require('path').join(__dirname,'..','..','v5');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};
require(G+'/scenarios.js');require(G+'/sim.js');require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const C=CAMP._test;C.newGame('ny','1812');const st=CAMP._st();
const forts=Object.values(C.SI).filter(s=>s.k.startsWith('fort')).map(s=>s.id);console.log('forts',forts.join(' '));
const pick=(process.argv[2]||'').split(',').filter(Boolean),N=+process.argv[3]||1,dmg=+process.argv[4]||0;
const comp=[['reg',1],['reg',1],['reg',1],['reg',.9],['mil',.9],['rif',.9],['art',1],['art',1]],gar=[['line',.9],['line',.8],['can',.8],['art',.9]];
const mk=l=>l.map(([t,s],i)=>({t,n:t+i,s,v:0}));
for(const sid of pick.length?pick:forts.slice(0,5))for(let k=0;k<N;k++){const s=C.SI[sid];st.breach={[sid]:dmg};
 const a={id:'x',f:'ny',n:'A',at:sid,from:null,u:mk(comp)},foe={f:'gb',n:'B',u:mk(gar)};const sc=C.genScenario(a,[foe],[],sid,s.k,true);
 const S=TH.S;S.aiv=null;TH.start(sc,null,{diff:1});TH.begin();let t=0,br=[];while(S.phase==='battle'&&t<3000){TH.update(.5);t+=.5;const nb=S.wl.filter(w=>w.br).length;if(nb>br.length)br.push(Math.round(S.clock))}
 console.log(sid,s.k,'walls',S.wl.length,'win',S.winner,'att=',sc.attacker,'t',Math.round(S.clock),'breaches at',br.slice(0,4).join(','),'loss',Math.round(S.loss.us),Math.round(S.loss.gb))}
if(process.env.DUMP){const S=TH.S;for(const u of S.units)if(!u.gone)console.log(u.side,u.t,Math.round(u.x),Math.round(u.y),u.state,'men',u.men,'mo',Math.round(u.mo),'cont',u.cont.length,'garIn',u.garIn,'tx',u.tx!=null,'code',TH.terr(u.x,u.y),'tx',Math.round(u.tx),Math.round(u.ty),'path',u.path?u.path.length:0,'busy',u.busy,'chg',!!u.chg,'tgt',u.tgt?u.tgt.t:'-','sol spread',u.sol?Math.round(Math.max(...u.sol.map(o=>Math.hypot(o.x-u.x,o.y-u.y)))):'-')}
