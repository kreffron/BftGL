/* Who takes what in the computer-only War of 1812? node tests/tools/war1812.js [runs] [turns] */
const G=process.env.GAME||require('path').join(__dirname,'..','..','v5');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
let sd=1;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test,runs=+process.argv[2]||6,turns=+process.argv[3]||12;
const UN=['us','ny','pa','ne','car','oh','ky','mo'],CR=['gb','lc','mar'];const side=f=>UN.includes(f)?'union':CR.includes(f)?'crown':f==='free'||!f?'free':'nations';
(async()=>{const un={},uc={},flow={},tk={},yrs=[],peace=[],units={};for(let r=0;r<runs;r++){sd=1000+r*7919;T.newGame('free','1812');let st=CAMP._st();const own0={...st.own};
 for(let t=0;t<turns&&!st.done;t++){const before={...st.own};await T.endTurn();st=CAMP._st();for(const s in st.own)if(st.own[s]!==before[s]){const k=side(before[s])+' -> '+side(st.own[s]);flow[k]=(flow[k]||0)+1;if(k==='union -> nations'){const d=window.CDATA.S.find(x=>x.id===s);un[s+'(o='+d.o+')']=(un[s+'(o='+d.o+')']||0)+1}if(k==='union -> crown'){uc[s+'('+before[s]+'>'+st.own[s]+')']=(uc[s+'('+before[s]+'>'+st.own[s]+')']||0)+1}const d=window.CDATA.S.find(x=>x.id===s);tk[s]=(tk[s]||0)+1}}
 const atWar=st.war.some(w=>{const[a,b]=w.split('|');return side(a)==='union'&&side(b)==='crown'||side(b)==='union'&&side(a)==='crown'});peace.push(atWar?'war':'peace');
 for(const g of['union','crown','nations'])units[g]=(units[g]||0)+st.armies.filter(a=>side(a.f)===g).reduce((t,a)=>t+a.u.length,0)/runs;yrs.push(st.year)}
 console.log('changes of hands per run:');for(const[k,v]of Object.entries(flow).sort((a,b)=>b[1]-a[1]))console.log('  ',k.padEnd(22),(v/runs).toFixed(1));
 console.log('most fought-over:',Object.entries(tk).sort((a,b)=>b[1]-a[1]).slice(0,14).map(([s,n])=>s+':'+n).join(' '));console.log('union lost to crown:',Object.entries(uc).sort((a,b)=>b[1]-a[1]).slice(0,25).map(([k,v])=>k+':'+v).join(' '));console.log('union lost to nations:',Object.entries(un).sort((a,b)=>b[1]-a[1]).slice(0,25).map(([k,v])=>k+':'+v).join(' '));console.log('end:',peace.join(','),'year',yrs.join(','),'units',JSON.stringify(units))})();
