// The later decades: an 1885 custom battle with the new Indigenous and Dominion troops, and the encyclopedia entries.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
const W=ms=>p.waitForTimeout(ms),URL='http://localhost:'+(process.env.PORT||8765)+'/index.html';
await p.goto(URL);await W(1500);await p.evaluate(()=>{(localStorage.clear(),localStorage.setItem('gl_intro','0'));localStorage.setItem('gl_snd','0')});await p.reload();await W(1500);
await p.click('#title [data-t="custom"]');await W(500);
await p.selectOption('[data-cb="era"]','1885');await W(400);await p.selectOption('[data-cb="role"]','att');await W(200);await p.selectOption('[data-cb="a"]','ojibwe');await W(300);await p.selectOption('[data-cb="b"]','gb');await W(300);
await p.click('[data-clear="a"]');await W(200);for(const u of ['hg','hg','hg','ash','ash','mr','met','cno','rw','chf'])await p.click(`[data-add="a"][data-u="${u}"]`);
await p.click('[data-clear="b"]');await W(200);for(const u of ['line','line','qor','qor','nwmp','art','gat','line'])await p.click(`[data-add="b"][data-u="${u}"]`);
console.log('builder',await p.evaluate(()=>[...document.querySelectorAll('.cpts')].map(x=>x.textContent).join(' / ')));
await p.screenshot({path:'/tmp/shots/il_builder.png'});
await p.click('[data-t="cgo"]');await W(1500);await p.click('[data-go]');await W(2500);
await p.evaluate(()=>{TH.begin();for(let i=0;i<70;i++)TH.update(.5)});await W(800);
// look closely at each side's line
const pos=await p.evaluate(()=>{const r={};for(const u of TH.S.units.filter(u=>!u.gone))(r[u.side]=r[u.side]||[]).push(u.t);return r});console.log(JSON.stringify(pos));
await p.screenshot({path:'/tmp/shots/il_battle.png'});
for(const [i,t] of [[1,'hg'],[2,'met'],[3,'nwmp'],[4,'ash']]){const ok=await p.evaluate(t=>{const u=TH.S.units.find(u=>u.t===t&&!u.gone);if(!u)return false;const cam=GFX.cam;cam.tx=u.x;cam.tz=u.y;cam.dist=120;cam.pitch=.42;return true},t);await W(900);if(ok)await p.screenshot({path:`/tmp/shots/il_close${i}.png`})}
await p.evaluate(()=>{TH.S.AI[TH.S.PS]=true;for(let i=0;i<3000&&TH.S.phase!=='over';i++)TH.update(.5)});await W(2000);
console.log('end',await p.evaluate(()=>document.querySelector('.endp h2')?.textContent));
console.log('errors',errs.join(' | ')||'none');await b.close()})();
