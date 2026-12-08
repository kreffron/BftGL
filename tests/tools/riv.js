const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/scenarios.js');require(G+'/sim.js');require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const C=CAMP._test;C.newGame('free','1800');const st=CAMP._st();st.year=1862;
const A='oh',B='ky';st.war.push(A<B?A+'|'+B:B+'|'+A);for(const f of[A,B])st.fac[f].tech.push('steamboats','screw');
st.own.cincinnati=A;st.own.louisville=B;st.own.pittsburgh=A;st.own.henderson=B;
for(let i=0;i<4;i++){C.newShip?0:0}
// make gunboats directly
const mkS=(f,n)=>{for(let i=0;i<n;i++)st.ships.push({id:st.nid++,n:f+' gunboat '+i,f,l:'ohio',k:'gun',hp:1,v:0,y:1862})};mkS(A,4);mkS(B,3);C.syncFleet();
console.log('fleet',JSON.stringify(st.fleet.ohio));
const sc=C.genNaval('ohio',A,B);console.log('units',sc.units.map(u=>u[0]+':'+u[1]).join(' '));
const S=TH.S;TH.start(sc,null,{diff:1});TH.S.PS=null;TH.begin();let t=0;while(S.phase==='battle'&&t<1800){TH.update(.5);t+=.5}
console.log('winner',S.winner,'t',t,'struck',S.units.filter(u=>u.struck).map(u=>u.n).join(', '),'bat hull',S.units.filter(u=>u.s.fort).map(u=>Math.round(u.hull)).join('/'));
// auto resolve
C.autoNaval('ohio',A,B);console.log(st.log[0].t);
