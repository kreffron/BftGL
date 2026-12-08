const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test;T.newGame('free',process.argv[2]||'1812');const st=CAMP._st();
(async()=>{for(let t=0;t<(+process.argv[3]||11)&&!st.done;t++)await T.endTurn();
 const rk=[0,0,0,0],tr={};let w=0;for(const a of st.armies){const g=T.gen(a);rk[g.rk]++;for(const x of g.tr)tr[x]=(tr[x]||0)+1;if(g.w)w++}
 console.log(st.year,'ranks',rk,'traits',JSON.stringify(tr),'wounded',w);
 const ev=st.log.map(l=>l.t).filter(t=>/promoted|earns a name|killed at|wounded|retires|fallen|forager/.test(t));console.log(ev.length,'events; e.g.\n'+ev.slice(0,10).join('\n'));
 const best=st.armies.slice().sort((a,b)=>T.gen(b).xp-T.gen(a).xp)[0];console.log('top',best.n,best.f,JSON.stringify(best.g),'mul att',T.genMul(best,'att').toFixed(2))})();
