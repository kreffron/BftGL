const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test;T.newGame('free','1800');const st=CAMP._st();const D=window.CDATA;
const t0={};for(const f in st.fac)t0[f]=st.fac[f].tech.length;
(async()=>{const yrs=[];for(let t=0;t<+process.argv[2];t++){await T.endTurn();}
 const out=Object.keys(st.fac).filter(f=>!st.dead.includes(f)&&f!=='free').map(f=>`${f}:+${st.fac[f].tech.length-t0[f]}`).join(' ');
 console.log(st.year,'techs gained',out,'of',D.TECH.length);
 const lv={};for(const s in st.bld)for(const b in st.bld[s])lv[b]=(lv[b]||0)+st.bld[s][b];console.log('building levels',JSON.stringify(lv));
 const v=[0,0,0,0];for(const a of st.armies)for(const u of a.u)v[u.v||0]++;console.log('unit stars',v)})();
