// Fought battles against the campaign's auto-resolve: random armies, computer against computer; writes one JSON line per battle.
const {T,TH,D}=require('../env.js');const CAMP=window.CAMP;
let got=null;window.GL=window.GL||{};window.GL.brief=(sc)=>{got=sc};
const N=+(process.env.N||40);let sd=+(process.env.SEED||1);const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
const ERAS=['1813','1838','1862','1866','1885'],YR={'1813':1813,'1838':1838,'1862':1863,'1866':1866,'1885':1885};
const kindOf=t=>{const s=window.TH.T[t];return s.gun?'gun':s.horse?'horse':s.woods?'war':s.light?'light':'line'};
function techMul(f,t,y){const F=D.F[f],tr=F.troops,k=(()=>{const s=window.TH.T[t];return s.gun?'art':s.horse?'cav':s.woods?'war':s.light?'light':'inf'})();let m=1;
 for(const x of D.TECH){if(x.y>y||(tr==='ind'?x.for!=='ind':x.for!=='state'))continue;const b=x.fx&&x.fx.bat&&x.fx.bat[k];if(!b)continue;m*=Math.pow(b.acc||1,.5)*Math.pow(b.rg||1,.25)*Math.pow(1/(b.rl||1),.4)*Math.pow(b.dm||1,.5)*(1+(b.mo||0)/100)}return m}
for(let i=0;i<N;i++){const era=ERAS[R()*ERAS.length|0],I=CAMP.customInfo(era),fs=I.f.map(f=>f.id);const a=fs[R()*fs.length|0];let b=a;while(b===a)b=fs[R()*fs.length|0];
 const pick=f=>{const us=I.f.find(x=>x.id===f).units,n=4+(R()*4|0),out=[];for(let k=0;k<n;k++)out.push(us[R()*us.length|0].t);return out};
 const ua=pick(a),ub=pick(b),role=R()<.5?'att':'def';got=null;CAMP.customBattle({era,a,b,ua,ub,role,site:''});const sc=got;if(!sc)continue;const S=TH.S;TH.start(sc,null,{diff:1,fog:false});S.PS=null;TH.begin();
 let t=0;while(S.phase==='battle'&&t<2400){TH.update(.5);t+=.5}const aS=sc.attacker,dS=aS==='gb'?'us':'gb',attF=role==='att'?a:b,w=S.winner===aS?attF:S.winner===dS?(attF===a?b:a):null;
 const sideOf=f=>f===attF?aS:dS;const left=f=>{const sd_=sideOf(f);return 1-S.loss[sd_]/S.tot[sd_]};
 console.log(JSON.stringify({era,y:YR[era],a,b,att:attF,w,t,la:left(a),lb:left(b),A:ua.map(x=>[x,kindOf(x),CAMP.encData().U[x].p,techMul(a,x,YR[era])]),B:ub.map(x=>[x,kindOf(x),CAMP.encData().U[x].p,techMul(b,x,YR[era])])}))}
