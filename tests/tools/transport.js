// Railways and canals over a century: how many lines and canals each side builds, and when. node transport.js [turns] [seed]
const {G,T}=require('../env.js');
(async()=>{const C=window.CAMP,N=+process.argv[2]||320;T.newGame(process.argv[4]||'gb','1800');let st=C._st();
 console.log('canal routes found:',C._test.CANALSX().map(c=>c.id+':'+c.r.length+'/'+(c.p.length-1)).join(' '));
 let last=0;for(let t=0;t<N&&!st.done;t++){await T.endTurn();st=C._st();
  if(st.year>=last+10){last=st.year-st.year%10;const by={};for(const r in st.rail)by[st.rail[r]]=(by[st.rail[r]]||0)+1;
   console.log(st.year,'rails',Object.keys(st.rail).length,'works',st.works.length,'canals',JSON.stringify(st.canals),'top',Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x.join(':')).join(' '))}}
})().catch(e=>console.log("ERR",e.stack));
