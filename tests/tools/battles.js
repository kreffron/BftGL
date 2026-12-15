/* Historical battles, computer against computer: winner, length, losses, how often infantry march in column. GAME=dir N=runs */
/* AI v AI battles over the historical scenarios: winner, length, losses, column use. GAME=dir */
const G=process.env.GAME||'/home/claude/thames/v5';global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}})};global.performance={now:()=>Date.now()};
require(G+'/scenarios.js');require(G+'/sim.js');
const N=+process.env.N||2,out={};let colT=0,colN=0;
for(const sc of SCEN.list.filter(s=>s.type!=='naval')){const r={w:{},t:0,lg:0,lu:0,col:0};
 for(let i=0;i<N;i++){const S=TH.S;TH.start(sc,null,{diff:1});S.PS=null;TH.begin();let t=0,cu=0,ci=0;while(S.phase==='battle'&&t<3300){TH.update(.5);t+=.5;if(t%10===0){for(const u of S.units)if(u.s.inf&&!u.gone){ci++;if(u.col)cu++}}}
  r.w[S.winner||'none']=(r.w[S.winner||'none']||0)+1;r.t+=t/N;r.lg+=S.loss.gb/N;r.lu+=S.loss.us/N;r.col+=(ci?cu/ci:0)/N;
  if(S.obj)r.obj=(r.obj||0)+(S.objWin?1:0)}
 out[sc.id]=`${JSON.stringify(r.w)} t=${Math.round(r.t)} loss gb ${Math.round(r.lg)} us ${Math.round(r.lu)} col ${(r.col*100).toFixed(0)}%${r.obj!=null?' objwins '+r.obj:''}`}
for(const k in out)console.log(k.padEnd(12),out[k]);
