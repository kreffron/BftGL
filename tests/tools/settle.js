/* settlements over a long campaign with the computer playing every side: regions by group, people, levels, buildings, taxes, unrest, gold.
   GAME=path/to/v5 N=runs SK=1800 node settle.js TURNS */
const G=process.env.GAME||require('path').join(__dirname,'..','..','v5');global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');const T=CAMP._test;const E=CAMP.encData().F;
(async()=>{const N=+process.env.N||2,TU=+process.argv[2]||40,A={};const add=(k,v)=>A[k]=(A[k]||0)+v/N;const t0=Date.now();
 for(let r=0;r<N;r++){T.newGame('free',process.env.SK||'1800');const st=CAMP._st();let revolts=0;
  for(let t=0;t<TU;t++){const o0={...st.own};await T.endTurn();for(const id in st.own)if(st.own[id]==='free'&&o0[id]!=='free')revolts++}
  for(const id in st.own){const f=E[st.own[id]];add(!f?'r_other':f.troops==='ind'?'r_ind':f.bloc==='union'?'r_union':f.bloc==='crown'?'r_crown':'r_other',1)}
  if(st.pop){let P=0;const L={};for(const s of CDATA.S){P+=st.pop[s.id];const k=s.k+(st.lv?st.lv[s.id]:'');L[k]=(L[k]||0)+1}add('pop_k',P/1000);for(const k in L)add('lv_'+k,L[k]);
   const tx=[0,0,0,0];for(const id in st.own)if(st.own[id]!=='free')tx[st.tax&&st.tax[id]!=null?st.tax[id]:1]++;tx.forEach((v,i)=>add('tax'+i,v))}
  let B=0,n=0;for(const id in st.bld){for(const k in st.bld[id])B+=st.bld[id][k];n++}add('bld_per_town',B/n);
  let U=0;for(const id in st.own)U+=(st.unrest&&st.unrest[id])||0;add('unrest_avg',U/197);add('revolts',revolts);
  let gold=0,nf=0;for(const f in st.fac)if(!st.dead.includes(f)&&f!=='free'){gold+=st.fac[f].gold;nf++}add('gold_avg',gold/nf);
  let units=0;for(const a of st.armies)units+=a.u.length;add('units',units);add('year',st.year)}
 for(const k in A)A[k]=+A[k].toFixed(1);console.log(G.split('/').slice(-1)[0],JSON.stringify(A),((Date.now()-t0)/1000).toFixed(0)+'s')})();
