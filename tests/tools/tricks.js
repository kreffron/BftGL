/* Does the battle AI fall for the tricks players use? Each trick is played by a scripted "player" against the AI on
   generated campaign battlefields, over several seeds, and reported as numbers.
   node tests/tools/tricks.js [runs]  */
const {T,st,TH}=require('../env');const S=TH.S;
let sd=1;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;Math.random=rnd;
const runs=+process.argv[2]||6,only=process.argv[3];
const mk=l=>l.map(([t,s],i)=>({t,n:t+' '+i,s,v:0}));
const SITES=['ftgeorge','burlington','buffalo','sackets','ogdensburg','kingston','amherstburg','fterie'];
function setup(site,plAtt,pl,ai){T.newGame('gb','1812');const a={id:'x',f:plAtt?'gb':'us',n:plAtt?'Player':'Enemy',at:site,from:null,u:mk(plAtt?pl:ai)};
 const sc=T.genScenario(a,[{f:plAtt?'us':'gb',n:plAtt?'Enemy':'Player',u:mk(plAtt?ai:pl)}],[],site,null,false,[],[]);
 TH.start(sc,'gb',{diff:1});S.AI={gb:false,us:true};TH.begin();return sc}
const live=u=>u&&!u.gone&&u.men>0&&u.state!=='rout';
const P=()=>S.units.filter(u=>u.side==='gb'&&live(u)),A=()=>S.units.filter(u=>u.side==='us'&&live(u));
const run=(sec,each)=>{for(let t=0;t<sec;t+=.5){if(S.phase!=='battle')break;if(each)each(t);TH.update(.5)}};
const LINE=[['line',1],['line',1],['line',1],['line',1],['art',1],['lt',1],['cav',1]],AIL=[['reg',1],['reg',1],['reg',1],['reg',1],['art',1],['art',1],['rif',1],['cav',1]];
const res={};const add=(k,v)=>{(res[k]=res[k]||[]).push(v)};
for(let r=0;r<runs;r++){const site=SITES[r%SITES.length];
 /* 1. the lure: the AI defends its ground; your light company goes forward, fires, and falls back to your line, which waits.
    Does the AI leave good ground to chase it into your guns? */
 sd=500+r*977;setup(site,true,LINE,AIL);{const lt=P().find(u=>u.s.light)||P()[0],home=[lt.x,lt.y];let phase=0;const ai0=A().filter(u=>!u.s.gen).map(u=>[u,u.x,u.y]);
  run(200,t=>{const e=A().filter(u=>!u.s.gen)[0];if(!e||!live(lt))return;if(phase===0&&t>5){TH.orders.attack([lt],e);phase=1}if(phase===1&&t>80){TH.orders.move([lt],home[0],home[1],{run:1});phase=2}});
  const out=ai0.filter(([u,x,y])=>live(u)&&Math.hypot(u.x-x,u.y-y)>250).length;
  add('lure: AI units that left their ground (>250)',out);add('lure: AI losses %',Math.round(100*S.loss.us/S.tot.us));add('lure: your losses %',Math.round(100*S.loss.gb/S.tot.gb))}
 /* 1b. the same field with no lure: what the AI does on its own in that time */
 sd=500+r*977;setup(site,true,LINE,AIL);{const ai0=A().filter(u=>!u.s.gen).map(u=>[u,u.x,u.y]);run(200);add('lure (none sent): AI units that left their ground',ai0.filter(([u,x,y])=>live(u)&&Math.hypot(u.x-x,u.y-y)>250).length);add('lure (none sent): defendUntil',Math.round(S.sc?S.sc.defendUntil||0:TH.sc.defendUntil||0))}
 /* 2. cavalry on the guns: you attack; your horse rides round the flank for the AI's guns while the line comes on */
 sd=900+r*577;setup(site,true,[['line',1],['line',1],['line',1],['cav',1],['cav',1],['art',1]],AIL);{const cav=P().filter(u=>u.s.horse&&!u.s.gen),guns0=A().filter(u=>u.s.gun),m0=guns0.reduce((s,u)=>s+u.men,0);
  run(300,t=>{const g=A().filter(u=>u.s.gun)[0];if(t>5&&t%10===0){for(const c of cav)if(live(c)&&g&&c.state!=='melee'&&!c.chg)TH.orders.charge([c],g);const ln=P().filter(u=>!u.s.horse&&!u.s.gun&&!u.s.gen),e=A().filter(u=>!u.s.gun)[0];if(e&&t===10)TH.orders.attack(ln,e)}});
  add('guns: AI gunners lost %',Math.round(100*(1-guns0.filter(live).reduce((s,u)=>s+u.men,0)/Math.max(1,m0))));add('guns: your cavalry lost %',Math.round(100*(1-cav.reduce((s,u)=>s+Math.max(0,u.men),0)/Math.max(1,cav.reduce((s,u)=>s+u.max,0)))))}
 /* 3. hunt the general: your horse goes straight for the AI general */
 sd=1300+r*331;setup(site,false,[['line',1],['line',1],['line',1],['cav',1],['cav',1],['art',1]],AIL);{const cav=P().filter(u=>u.s.horse&&!u.s.gen);let gone=0;
  run(300,t=>{const g=S.units.find(u=>u.side==='us'&&u.s.gen&&!u.gone);if(!g){gone=1;return}if(t%6===0)for(const c of cav)if(live(c)&&c.state!=='melee'&&!c.chg)TH.orders.charge([c],g)});
  add('general: AI general killed or taken',gone||!S.units.some(u=>u.side==='us'&&u.s.gen&&!u.gone)?1:0);add('general: your cavalry lost %',Math.round(100*(1-cav.reduce((s,u)=>s+Math.max(0,u.men),0)/Math.max(1,cav.reduce((s,u)=>s+u.max,0)))))}
 /* 4. the hill: you sit tight and every musket fires at whichever enemy comes closest first. Does the AI arrive all together, or in driblets you can shoot down one at a time? */
 sd=1700+r*211;setup(site,false,LINE,AIL);{const arrive=[];const P0=P().filter(u=>!u.s.gen);const cx=P0.reduce((s,u)=>s+u.x,0)/P0.length,cy=P0.reduce((s,u)=>s+u.y,0)/P0.length;const seen=new Set();
  run(600,t=>{for(const u of A())if(!seen.has(u)&&!u.s.gun&&!u.s.gen&&Math.hypot(u.x-cx,u.y-cy)<380){seen.add(u);arrive.push(t)}
   if(t%4===0){const e=A().filter(u=>!u.s.gen).sort((p,q)=>Math.hypot(p.x-cx,p.y-cy)-Math.hypot(q.x-cx,q.y-cy))[0];if(e&&Math.hypot(e.x-cx,e.y-cy)<420)for(const u of P0)if(live(u)&&u.s.inf&&u.state!=='melee'&&u.tgt!==e){u.tgt=e}}});
  const n=arrive.length;add('hill: AI units that closed with you',n);add('hill: seconds from first to last of the first four',n>1?Math.round(arrive[Math.min(n-1,3)]-arrive[0]):0);add('hill: AI won',S.winner==='us'?1:0);add('hill: AI losses %',Math.round(100*S.loss.us/S.tot.us));add('hill: your losses %',Math.round(100*S.loss.gb/S.tot.gb))}}
for(const k in res){const v=res[k];console.log(k.padEnd(52),(v.reduce((a,b)=>a+b,0)/v.length).toFixed(1).padStart(6),'  ',JSON.stringify(v))}
