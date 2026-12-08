const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test,[pl,sk,N]=[process.argv[2]||'gb',process.argv[3]||'1800',+process.argv[4]||100];T.newGame(pl,sk);if(process.env.DIF)CAMP._st().diff=+process.env.DIF;
(async()=>{const t0=Date.now();for(let t=0;t<N;t++){const r=await Promise.race([T.endTurn().then(()=>'ok'),new Promise(r=>setTimeout(()=>r('TIMEOUT'),20000))]);if(r!=='ok'){console.log('TIMEOUT at',t);break}const st=CAMP._st();if(st.done)break;
 if(t%10===9){const c={};for(const v of Object.values(st.own))c[v]=(c[v]||0)+1;const arm={};for(const a of st.armies)arm[a.f]=(arm[a.f]||0)+a.u.length;
  console.log(st.year,Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([f,n])=>`${f}:${n}/${arm[f]||0}u/${Math.round(st.fac[f]?st.fac[f].gold:0)}g/${Math.round(st.fac[f]&&st.fac[f].mp||0)}m`).join(' '),'wars',st.war.length)}}
 const st=CAMP._st();console.log('ms/turn',Math.round((Date.now()-t0)/st.turn));console.log('events',st.ev.join(','));console.log('done',JSON.stringify(st.done));console.log('dead',st.dead.join(','),'bloc',JSON.stringify(st.bloc));
 const lv={};for(const [sid,b] of Object.entries(st.bld)){const o=st.own[sid];lv[o]=lv[o]||0;lv[o]+=b.bar+b.mkt+b.farm+b.wks}console.log('building levels',JSON.stringify(lv))})();
