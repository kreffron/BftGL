// Snowballing in the century: the largest faction's share of towns each quarter-century. node snow.js [runs]
const {T}=require('../env.js');
(async()=>{const runs=+process.argv[2]||3,acc={};for(let r=0;r<runs;r++){let sd=1234+r*7919;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;T.newGame('gb','1800');let st=CAMP._st();const marks=[1825,1850,1875,1899];let mi=0;
 for(let t=0;t<200&&!st.done&&mi<marks.length;t++){await T.endTurn();st=CAMP._st();while(mi<marks.length&&st.year>=marks[mi]){const c={};for(const v of Object.values(st.own))c[v]=(c[v]||0)+1;const top=Object.entries(c).filter(([f])=>f!=='free').sort((a,b)=>b[1]-a[1]);const n=Object.keys(st.own).length;
  (acc[marks[mi]]=acc[marks[mi]]||[]).push(top.slice(0,3).map(([f,k])=>`${f}:${Math.round(k/n*100)}%`).join(' ')+` alive:${Object.keys(st.fac).filter(f=>top.some(x=>x[0]===f)).length}`);mi++}}}
 for(const[y,v]of Object.entries(acc))console.log(y,v.join(' | '))})();
