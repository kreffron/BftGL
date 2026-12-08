const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
let sd=+process.env.SEED||77;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test,D=window.CDATA,P=process.argv[2]||'ny',mode=process.argv[3]||'split';T.newGame(P,'1812');const st=CAMP._st();
const cnt=()=>Object.values(st.own).filter(o=>o===P).length;const c0=cnt();
(async()=>{for(let t=0;t<10&&!st.done;t++){
  if(mode==='split'){/* the player breaks every army into single units and grabs whatever is weakly held */
   for(const a of st.armies.filter(a=>a.f===P&&a.u.length>1)){while(a.u.length>1){const u=a.u.pop();st.armies.push({id:st.nid++,f:P,n:a.n+' det.',title:'Detachment',at:a.at,from:a.at,u:[u],mp:a.mp,path:[]})}}
   for(const a of st.armies.filter(a=>a.f===P)){const Pt=T.paths(a);let best=null,bd=1e9;for(const[n,d]of Object.entries(Pt.dist)){if(n===a.at||!T.hostile(P,st.own[n]))continue;if(T.armyAt(n).some(b=>T.hostile(P,b.f)))continue;if(d<bd&&d<=a.mp){bd=d;best=n}}
    if(best){const r=T.route(a,best,Pt);if(r){a.path=r.steps;await T.march(a)}}}}
  await T.endTurn()}
 const c1=cnt();console.log(mode,'player towns',c0,'->',c1,'armies',st.armies.filter(a=>a.f===P).length,'units',st.armies.filter(a=>a.f===P).reduce((t,a)=>t+a.u.length,0))})();
