/* Campaign battles at a town, a fort and in the open: who takes the key point, when, and who wins. */
const {T,st,TH}=require('../env.js');
const mk=l=>l.map(([t,s],i)=>({t,n:t+' '+i,s,v:0}));const res={};
for(const [sid,atTown,fort] of [['york',true,null],['ftgeorge',true,'fort'],['moraviantown',false,null],['buffalo',true,null]]){
 for(let r=0;r<3;r++){T.newGame('gb','1812');const a={id:'x',f:'ny',n:'Dearborn',at:sid,from:null,u:mk([['reg',1],['reg',1],['reg',1],['mil',1],['mil',1],['lt',1],['drag',1],['art',1]])};
  const fk=fort?T.fortKindOf(sid):null;const foes=atTown?[]:[{f:'gb',n:'Procter',u:mk([['line',1],['line',1],['lt',1],['war',1],['art',1]])}];
  const gar=atTown?mk([['line',1],['line',1],['mil',1],['lt',1],['art',1]]):[];
  const sc=T.genScenario(a,foes,gar,sid,fk,atTown,[],[]);const S=TH.S;TH.start(sc,null,{diff:1});S.PS=null;TH.begin();let t=0,took=null;
  while(S.phase==='battle'&&t<3300){TH.update(.5);t+=.5;if(S.obj&&S.obj.own!==S.obj.start&&!took)took=t}
  const k=sid;res[k]=res[k]||[];res[k].push(`${S.obj?S.obj.n:'none'} w=${S.winner} t=${t} took@${took} objWin=${S.objWin||'-'} loss ${Math.round(S.loss.gb)}/${Math.round(S.loss.us)}`)}}
for(const k in res)console.log(k,'\n  '+res[k].join('\n  '));
