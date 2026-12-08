const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;window.AIX={};
let sd=1;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test,side=process.argv[2],runs=+process.argv[3]||6,turns=+process.argv[4]||11,sk=process.argv[5]||'1812',modes=(process.argv[6]||'off,on').split(',');
const BL={union:['us','ny','pa','ne','car','oh','ky','mo'],crown:['gb','lc','mar']};
const MODE={off:{nodef2:1},on:{},relief:{no4b:1},hold:{norelief:1}};
(async()=>{const out={};for(const mode of modes){let tot=0,lost=0,taken=0,val=0;for(let r=0;r<runs;r++){sd=(+process.env.SEED||1000)+r*7919;T.newGame('free',sk);const st=CAMP._st();const grp=BL[side]||[side];
  const ownStart=Object.entries(st.own).filter(([s,o])=>grp.includes(o)).map(([s])=>s);
  window.AIX={...MODE[mode],nd:grp};if(mode!=='off'){/* the other sides always play the default */}
  for(let t=0;t<turns&&!st.done;t++)await T.endTurn();
  const now=Object.entries(st.own).filter(([s,o])=>grp.includes(o)).map(([s])=>s);tot+=now.length;lost+=ownStart.filter(s=>!now.includes(s)).length;taken+=now.filter(s=>!ownStart.includes(s)).length;
  const D=window.CDATA;val+=now.reduce((t,s)=>t+[1,2,4,7][D.S.find(x=>x.id===s).t],0)}
 out[mode]={towns:+(tot/runs).toFixed(1),value:+(val/runs).toFixed(1),lost:+(lost/runs).toFixed(1),taken:+(taken/runs).toFixed(1)}}
 console.log(side,sk,JSON.stringify(out))})();
