// Indigenous nations over the century: towns held, land sold, raids. node nations.js [runs]
const {T}=require('../env.js');window.AISTAT={};if(process.env.NO_PRESS)window.NO_PRESS=1;
(async()=>{const runs=+process.argv[2]||2;for(let r=0;r<runs;r++){let sd=777+r*7919;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;T.newGame('gb','1800');let st=CAMP._st();const out=[];let sold=0,last=0;
 const cnt=()=>Object.entries(st.own).filter(([,f])=>f&&f!=='free'&&CDATA.F[f]&&CDATA.F[f].troops==='ind').length;out.push('1800:'+cnt());
 for(let t=0;t<200&&st.year<1900;t++){if(st.done)st.done.ack=1;await T.endTurn();st=CAMP._st();sold+=st.log.slice(0,15).filter(l=>/sell the lands/.test(l.t)&&l.turn===st.turn-1).length;if(st.year>=last+20){last=st.year-st.year%20;out.push(st.year+':'+cnt())}}
 console.log('run',r,st.year,JSON.stringify(st.done||'').slice(0,90),out.join(' '),'| land sales',sold,'| pays',(st.pay||[]).length,'| warrior raids',AISTAT.iraid||0)}})();
