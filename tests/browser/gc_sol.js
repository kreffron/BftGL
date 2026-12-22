// Per-soldier battle: men in their own places, firing, charging, fighting man to man; frame timing.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
const W=ms=>p.waitForTimeout(ms),URL='http://localhost:'+(process.env.PORT||8765)+'/index.html';
await p.goto(URL);await W(1500);await p.evaluate(()=>{(localStorage.clear(),localStorage.setItem('gl_intro','0'));localStorage.setItem('gl_snd','0')});await p.reload();await W(1500);
await p.click('#title [data-t="custom"]');await W(500);await p.selectOption('[data-cb="era"]','1813');await W(300);
await p.click('[data-t="cgo"]');await W(1500);await p.click('[data-go]');await W(2500);
await p.evaluate(()=>{TH.begin();TH.S.AI={gb:true,us:true}});
const shots=[[60,'early'],[160,'firefight'],[260,'melee'],[360,'late']];let done=0;
for(const[t,name]of shots){await p.evaluate(t=>{const S=TH.S;while(S.clock<t&&S.phase==='battle')TH.update(.5);
  /* look at the busiest fight */let best=null,bs=-1;for(const u of S.units){if(u.gone||!u.sol)continue;const sc=(u.cont.length?100:0)+(S.clock-u.lastFire<3?20:0)+u.sol.length/10;if(sc>bs){bs=sc;best=u}}
  if(best){const c=GFX.cam;c.tx=best.x;c.tz=best.y;c.dist=best.cont.length?150:260;c.pitch=.42}},t);await W(1200);await p.screenshot({path:`/tmp/shots/sol_${name}.png`})}
const sp=await p.evaluate(()=>{const S=TH.S,t0=performance.now();for(let i=0;i<40;i++)TH.update(.04*4);return Math.round((performance.now()-t0)/40)});console.log('ms per 4x frame of sim',sp);const fr=await p.evaluate(async()=>{const t0=performance.now();let n=0;await new Promise(r=>{const f=()=>{n++;if(performance.now()-t0<3000)requestAnimationFrame(f);else r()};requestAnimationFrame(f)});return{fps:Math.round(n/3),men:TH.S.units.reduce((a,u)=>a+(u.sol&&!u.gone?u.sol.length:0),0)}});
console.log(JSON.stringify(fr),'phase',await p.evaluate(()=>TH.S.phase));console.log('errors',errs.join(' | ')||'none');await b.close()})();
