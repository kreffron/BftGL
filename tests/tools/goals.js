/* How close each faction gets to its great aim over the century, and which checkpoints it meets. */
const {T,st}=require('../env');const turns=+process.argv[2]||75;
(async()=>{T.newGame('free','1800');const s=st();const snap={};
 for(let t=0;t<turns;t++){await T.endTurn();for(const y of[1840,1870])if(s.year>=y&&!snap[y]){snap[y]={};for(const f in s.fac){const p=T.aimProg(f);if(p&&!s.dead.includes(f))snap[y][f]=p.have.length+'/'+p.t.length}}}
 for(const y of[1840,1870])console.log(y,Object.entries(snap[y]||{}).map(([f,v])=>`${f}:${v}${s.ms&&s.ms[y]&&s.ms[y][f]?'✓':''}`).join(' '));
 console.log('aims achieved',JSON.stringify(s.aims))})();
