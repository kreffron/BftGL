/* Who survives a long computer-only century? node tests/tools/survival.js [turns] [runs] [start] */
const G=process.env.GAME||require('path').join(__dirname,'..','..','v5');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};global.CAMP_AUTO=true;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test,N=+process.argv[2]||60,R=+process.argv[3]||3,SK=process.argv[4]||'1800';
(async()=>{const death={},towns={},wars={},peace={},start={};let runs=0;
 for(let r=0;r<R;r++){T.newGame('free',SK);let st=CAMP._st();for(const f in st.fac)start[f]=(start[f]||0)+D_own(st,f);
  let w0=0;for(let t=0;t<N;t++){const ww=st.war.length;await T.endTurn();st=CAMP._st();if(st.war.length>ww)w0+=st.war.length-ww;
   for(const f in st.fac)if(!T.alive(f)&&death[f+'#'+r]==null)death[f+'#'+r]=st.year}
  for(const f in st.fac){towns[f]=(towns[f]||0)+D_own(st,f)}wars.n=(wars.n||0)+w0;runs++}
 const fs=Object.keys(start).filter(f=>f!=='free').sort();
 const rows=fs.map(f=>{const d=Object.keys(death).filter(k=>k.startsWith(f+'#')).map(k=>death[k]);return [f,(start[f]/runs).toFixed(1),(towns[f]/runs).toFixed(1),d.length+'/'+runs,d.length?Math.round(d.reduce((a,b)=>a+b,0)/d.length):'']});
 console.log('faction start end died avgYear');for(const r of rows)console.log(r.join('\t'));console.log('new wars per run',(wars.n/runs).toFixed(1))})();
function D_own(st,f){return Object.values(st.own).filter(o=>o===f).length}
