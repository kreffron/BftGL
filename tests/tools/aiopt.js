/* Which campaign-AI behaviours help? Each group in turn plays with a behaviour switched on while everyone else plays the default.
   node tests/tools/aiopt.js <start> <turns> <runs> [modes]   e.g. 1812 12 6 base,relief,retreat,pin,defend,all */
const G=process.env.GAME||require('path').join(__dirname,'..','..','v5');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
let sd=1;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test,sk=process.argv[2]||'1812',turns=+process.argv[3]||12,runs=+process.argv[4]||6,modes=(process.argv[5]||'base,relief,retreat,pin,defend,all').split(',');
const GR={union:['us','ny','pa','ne','car','oh','ky','mo'],crown:['gb','lc','mar'],nations:['conf','miami','lenape','wyandot','odawa','ojibwe','miss','pota','sauk','six','cherokee','chickasaw']};
const MODE={base:{},relief:{relief:1},retreat:{retreat:1},pin:{pin:1},defend:{defend:1},all:{relief:1,retreat:1,pin:1,defend:1}};
(async()=>{for(const g of Object.keys(GR)){const grp=GR[g],row={};
 for(const mode of modes){let val=0,lost=0,taken=0,armies=0;for(let r=0;r<runs;r++){sd=1000+r*7919;window.AIX={grp,on:MODE[mode]};T.newGame('free',sk);const st=CAMP._st();
   const own0=Object.entries(st.own).filter(([s,o])=>grp.includes(o)).map(([s])=>s);for(let t=0;t<turns&&!st.done;t++)await T.endTurn();
   const now=Object.entries(CAMP._st().own).filter(([s,o])=>grp.includes(o)).map(([s])=>s);lost+=own0.filter(s=>!now.includes(s)).length;taken+=now.filter(s=>!own0.includes(s)).length;
   val+=now.reduce((t,s)=>t+[1,2,4,7][window.CDATA.S.find(x=>x.id===s).t],0);armies+=CAMP._st().armies.filter(a=>grp.includes(a.f)).reduce((t,a)=>t+a.u.length,0)}
  row[mode]={value:+(val/runs).toFixed(1),lost:+(lost/runs).toFixed(1),taken:+(taken/runs).toFixed(1),units:+(armies/runs).toFixed(1)}}
 console.log(sk,g,JSON.stringify(row))}})();
