// Balance: computer against computer custom battles at equal points.
// MODE=armies: whole armies of two nations, each side attacking half the time.  MODE=duel: one unit type against another, same points.
const {T,TH,D}=require('../env.js');const CAMP=window.CAMP;
let got=null;window.GL=window.GL||{};window.GL.brief=(sc,side)=>{got=sc};
const run=(cfg)=>{got=null;CAMP.customBattle(cfg);const sc=got;const S=TH.S;TH.start(sc,null,{diff:1,fog:false});S.PS=null;if(process.env.SX)S.X=JSON.parse(process.env.SX);TH.begin();let t=0;while(S.phase==='battle'&&t<2400){TH.update(.5);t+=.5}
 const aS=sc.attacker,dS=aS==='gb'?'us':'gb',attF=cfg.role==='att'?cfg.a:cfg.b,defF=attF===cfg.a?cfg.b:cfg.a,w=S.winner===aS?attF:S.winner===dS?defF:null;return{w,t,la:S.loss[aS]/S.tot[aS],ld:S.loss[dS]/S.tot[dS]}};
const N=+(process.env.N||6),MODE=process.env.MODE||'armies';
if(MODE==='armies'){const M=(process.env.M||'1813:gb:us,1813:gb:conf,1813:conf:ky,1838:lc:pat,1863:us:csa,1863:gb:us,1866:gb:fen').split(',');
 for(const m of M){const[era0,a,b]=m.split(':'),era=era0==='1863'?'1862':era0==='1838'?'1838':era0;const res={[a]:0,[b]:0,draw:0};let sumT=0;
  for(let i=0;i<N;i++){const ua=CAMP.customFill(era,a,1600),ub=CAMP.customFill(era,b,1600),role=i%2?'att':'def';const r=run({era,a,b,ua,ub,role,site:''});res[r.w||'draw']++;sumT+=r.t}
  console.log(m.padEnd(16),JSON.stringify(res),'avg',Math.round(sumT/N)+'s')}}
else{/* duels: each pair fights in the open, equal points, each side attacking half the time */
 const P=(process.env.P||'1813:gb:gre:us:reg,1813:gb:line:us:reg,1813:gb:rkt:us:art,1813:conf:rw:gb:lt,1813:conf:sco:gb:lt,1813:conf:chf:us:mil,1863:us:rep:csa:cav,1863:us:uct:csa:reg,1863:us:hart:csa:art,1863:us:how:csa:art,1863:us:eng:csa:mil').split(',');
 for(const p of P){const[era0,a,ta,b,tb]=p.split(':'),era=era0==='1863'?'1862':era0;if(!CAMP.customInfo(era).f.find(x=>x.id===a)||!CAMP.customInfo(era).f.find(x=>x.id===b)){console.log(p,'no such side');continue}const I=CAMP.customInfo(era),ca=I.f.find(x=>x.id===a).units.find(u=>u.t===ta),cb=I.f.find(x=>x.id===b).units.find(u=>u.t===tb);
  if(!ca||!cb){console.log(p,'unavailable',!!ca,!!cb);continue}const B=+(process.env.B||1100),na=Math.max(1,Math.round(B/ca.c)),nb=Math.max(1,Math.round(B/cb.c));const res={[ta]:0,[tb]:0,draw:0};let sT=0;
  for(let i=0;i<N;i++){const role=i%2?'att':'def';const r=run({era,a,b,ua:Array(Math.min(12,na)).fill(ta),ub:Array(Math.min(12,nb)).fill(tb),role,site:''});res[r.w===a?ta:r.w===b?tb:'draw']++;sT+=r.t}
  console.log(p.padEnd(24),`${Math.min(12,na)}×${ta}(${ca.c}) vs ${Math.min(12,nb)}×${tb}(${cb.c})`,JSON.stringify(res),'avg',Math.round(sT/N)+'s')}}
