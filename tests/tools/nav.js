const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};
require(G+'/scenarios.js');require(G+'/sim.js');require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const C=CAMP._test;C.newGame('ny','1812');const st=CAMP._st();const N=+process.argv[2]||6;let w=0,n=0;const agg={};
for(const l of['erie','ontario','champlain','huron'])for(let k=0;k<N;k++){st.ships=st.ships.filter(x=>x.l!==l);for(const f of['gb','ny']){const n=3+k%4;for(let i=0;i<n;i++)C.newShip(f,l,i===0&&n>=3?'ship':i<Math.ceil(n*.6)?'brig':'schr')}C.syncFleet();st.turn=k*7+l.length;const sc=C.genNaval(l,'ny','gb');
 for(const ns of['gb','us']){const S=TH.S;S.aiv={gb:ns==='gb'?'new':'old',us:ns==='us'?'new':'old'};TH.start(sc,null,{diff:1});TH.begin();let t=0;while(S.phase==='battle'&&t<3000){TH.update(.5);t+=.5}
  const lost=sd=>S.units.filter(u=>u.side===sd&&(u.struck||u.gone)).length;n++;const r=lost(ns==='gb'?'us':'gb')-lost(ns);if(S.winner===ns)w++;agg.diff=(agg.diff||0)+r;if(process.env.V)console.log(l,k,ns,S.winner,Math.round(S.clock),lost("gb"),lost("us"),S.units.length)}}
console.log(`new wins ${w}/${n}; ship-loss margin per battle ${(agg.diff/n).toFixed(2)}`);
