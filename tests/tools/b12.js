const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;window.AIX={};
let sd=1;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test,U=['us','ny','pa','ne','car','oh','ky','mo'],CR=['gb','lc','mar'],V=process.argv[2]||'A',runs=+process.argv[3]||6;
(async()=>{let tu=0,tc=0,tn=0,u0=0;for(let r=0;r<runs;r++){sd=4242+r*7919;T.newGame('free','1812');const st=CAMP._st();
 if(V.includes('B')){for(const n of['lenape','six'])st.war=st.war.filter(p=>!p.split('|').includes(n))}
 if(V.includes('C')&&0){for(const f of U){const a=st.armies.find(a=>a.f===f);if(a)a.u.push({t:'reg',n:'Volunteer regulars',s:.9,v:0})}}
 if(V.includes('E')){for(const f of U){const a=st.armies.find(a=>a.f===f);if(a)a.u.push({t:'mil',n:'Volunteers',s:.9,v:0})}}
 if(V.includes('F')){st.war=st.war.filter(p=>!p.split('|').includes('wyandot'))}
 if(V.includes('D')){for(const f of U)st.fac[f].gold+=250}
 const c=()=>{const o={u:0,c:0,n:0};for(const s in st.own){const w=st.own[s];if(U.includes(w))o.u++;else if(CR.includes(w))o.c++;else if(w!=='free')o.n++}return o};const a=c();u0+=a.u;
 for(let t=0;t<11&&!st.done;t++)await T.endTurn();const b=c();tu+=b.u;tc+=b.c;tn+=b.n}
 console.log(V,'union towns start',u0/runs,'end',(tu/runs).toFixed(1),'crown',(tc/runs).toFixed(1),'nations',(tn/runs).toFixed(1))})();
