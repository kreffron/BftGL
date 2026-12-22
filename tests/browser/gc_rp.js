// Replays with every soldier, the Soldiers drawn setting, stragglers and wounded.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
const W=ms=>p.waitForTimeout(ms),URL='http://localhost:'+(process.env.PORT||8765)+'/index.html';
await p.goto(URL);await W(1500);await p.evaluate(()=>{(localStorage.clear(),localStorage.setItem('gl_intro','0'));localStorage.setItem('gl_snd','0')});await p.reload();await W(1500);
await p.click('#title [data-t="custom"]');await W(500);await p.selectOption('[data-cb="era"]','1813');await W(300);await p.click('[data-t="cgo"]');await W(1500);await p.click('[data-go]');await W(2500);
console.log('setting',await p.evaluate(()=>{document.getElementById('mdb').click();return document.getElementById('mdb').textContent}));
await p.evaluate(()=>{document.getElementById('mdb').click();document.getElementById('mdb').click()});
await p.evaluate(()=>{TH.begin();TH.S.AI={gb:true,us:true};let ev={};const h=TH.hk.event;TH.hk.event=(k,u)=>{ev[k]=(ev[k]||0)+1;h(k,u)};window._ev=ev;while(TH.S.clock<240&&TH.S.phase==='battle')TH.update(.5);
 let best=null,bs=-1;for(const u of TH.S.units){if(u.gone||!u.sol)continue;const sc=(u.cont.length?100:0)+(TH.S.clock-u.lastFire<3?20:0);if(sc>bs){bs=sc;best=u}}if(best){const c=GFX.cam;c.tx=best.x;c.tz=best.y;c.dist=200;c.pitch=.45}});
await W(1500);await p.screenshot({path:'/tmp/shots/rp_live.png'});console.log('events',await p.evaluate(()=>JSON.stringify(window._ev)));
const r=await p.evaluate(()=>{const S=TH.S;for(let i=0;i<6000&&S.phase==='battle';i++)TH.update(.5);return{phase:S.phase,frames:S.rf.length,withMen:S.rf.filter(f=>f.sp).length}});console.log(JSON.stringify(r));await W(2500);
const rp=await p.evaluate(()=>{if(typeof startReplay!=='function')return'no replay fn';startReplay();return 'ok'});console.log('replay',rp);
await p.evaluate(()=>{const f=TH.S.rf;});await W(1200);
for(const k of [.25,.5]){await p.evaluate(k=>{const el=document.getElementById('rpr');el.value=Math.round(k*1000);el.dispatchEvent(new Event('input'))},k);await W(800);await p.evaluate(k=>{const g=TH.S.units.filter(u=>!u.gone&&u.sol&&u.sol.length);const u=g[g.length>>1];if(u){const c=GFX.cam;c.tx=u.x;c.tz=u.y;c.dist=260;c.pitch=.5}},k);await W(1500);await p.screenshot({path:`/tmp/shots/rp_${k}.png`})}
console.log('ghost soldiers',await p.evaluate(()=>TH.S.units.reduce((a,u)=>a+(u.sol?u.sol.length:0),0)));
console.log('errors',errs.join(' | ')||'none');await b.close()})();
