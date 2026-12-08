const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');const D=window.CDATA;
const T=CAMP._test;T.newGame('miami','1800');const st=CAMP._st();st.year=1862;
for(const f in st.fac){const ft=st.fac[f];for(const id of['drill','minie','breech','rifledguns','railways','pontoons','zouaves','sharpshooters','mountedinf','gatling'])if(!ft.tech.includes(id))ft.tech.push(id);ft.gold+=1500}
for(const sid in st.bld){st.bld[sid].bar=3;st.bld[sid].wks=Math.max(1,st.bld[sid].wks)}
(async()=>{console.log('opts',JSON.stringify(T.trainable('ny',T.SI.albany).map(o=>o.t+':'+o.why)+' mp '+st.fac.ny.mp+' g '+st.fac.ny.gold));for(let t=0;t<10;t++){await T.endTurn();let n=0;for(const a of st.armies)n+=a.u.length;console.log('turn',st.turn,'done',JSON.stringify(st.done),st.year,'units',n,'train',st.train.length,'left',st.train.slice(0,3).map(q=>q.left).join('/'))}console.log('train',st.train.length,JSON.stringify(st.train.map(q=>q.t)));const c={};for(const a of st.armies)for(const u of a.u)c[u.t]=(c[u.t]||0)+1;console.log('units',JSON.stringify(c));
 // rail cost check
 const a=st.armies.find(a=>a.f==='ny');console.log('ny army at',a&&a.at,'mp',T.mpOf?T.mpOf(a):'?');
 let n=0,r=0;for(let i=0;i<D.R.length;i++)if(T.railOn({r:i}))r++;console.log('rail edges',r)})();
