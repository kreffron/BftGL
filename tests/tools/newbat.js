// The 1837 and 1866 battles, fought computer against computer several times. node newbat.js [runs]
const {TH}=require('../env.js');const runs=+process.argv[2]||4;
for(const id of ['stdenis','ridgeway']){const sc=SCEN.list.find(s=>s.id===id),w={};let T=0;
 for(let r=0;r<runs;r++){const S=TH.S;TH.start(sc,null,{diff:1});S.PS=null;TH.begin();let t=0;while(S.phase==='battle'&&t<3600){TH.update(.5);t+=.5}w[S.winner||'none']=(w[S.winner||'none']||0)+1;T+=t}
 console.log(id,'historical winner',sc.win,'results',JSON.stringify(w),'avg time',Math.round(T/runs),'s')}
