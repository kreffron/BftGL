// Casualty rates: two units set facing each other, no AI moves, for a fixed time. Compares engines via GAME.
const {TH}=require('../env.js');const S=TH.S;
const base=SCEN.list.find(s=>s.id==='crysler');
function trial(ta,tb,dist,sec,opt={}){let tot=0,totS=0;const R=+(process.env.R||8);for(let r=0;r<R;r++){
 const sc=Object.assign({},base,{units:[['gb',ta,null,1400,1100,null,0],['us',tb,null,1400+dist,1100,null,Math.PI]],houses:[],fences:[],woods:[],swamps:[],roads:[],fields:[],walls:[],gates:[]});
 TH.start(sc,null,{diff:1,fog:false});S.PS=null;S.AI={gb:false,us:false};const[a,b]=S.units;if(opt.sq)b.sq=1;if(opt.col){b.ranks=8}b.mo=b.mob=a.mo=a.mob=9999;
 TH.begin();for(const u of S.units){u.tx=null;u.path=null}const m0=b.men,ma=a.men;if(opt.melee){a.chg=b;}
 for(let t=0;t<sec;t+=.5){TH.update(.5);if(opt.melee&&!a.cont.length&&!a.chg){a.tx=b.x;a.ty=b.y}if(S.phase!=='battle')break}tot+=m0-b.men;totS+=ma-a.men}
 return [(tot/R).toFixed(1),(totS/R).toFixed(1)]}
for(const[k,ta,tb,d,sec,o]of[['musket line v line 120',  'line','reg',120,60],['art v line 400','art','reg',400,60],['art v line 120 (canister)','art','reg',120,30],['art v column 400','art','reg',400,60,{col:1}],['how v line 400','how','reg',400,60],['rkt v line 300','rkt','reg',300,60],['gat v line 250','gat','reg',250,30],['melee line v line','line','reg',40,40,{melee:1}],['charge drg v line','drg','reg',60,20,{melee:1}],['lt v line 150','lt','reg',150,60]])
 if(!process.env.ONLY||k.includes(process.env.ONLY))console.log(k.padEnd(28),'killed/lost',trial(ta,tb,d,sec,o).join(' / '));
