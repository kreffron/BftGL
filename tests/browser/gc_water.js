// Armies by water: the army panel's crossing line, a landing at an enemy port, and the battle note.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
const W=ms=>p.waitForTimeout(ms);
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await W(1500);await p.evaluate(()=>(localStorage.clear(),localStorage.setItem('gl_intro','0')));
await p.click('#title [data-t="gc"]');await W(600);await p.click('[data-sk="1812"]');await W(300);await p.click('[data-p="gb"]');await W(2500);
await p.evaluate(()=>{const st=CAMP._st();st.guide={off:1};const a=st.armies.find(x=>x.f==='gb'&&x.at==='ftgeorge');CAMP._test.selectA(a)});await W(1200);await p.screenshot({path:'/tmp/shots/water1.png'});
const r=p.evaluate(()=>{const st=CAMP._st(),a=st.armies.find(x=>x.f==='gb'&&x.at==='ftgeorge');const r=CAMP._test.route(a,'oswego');a.path=r.steps;return CAMP._test.march(a)});
await W(3000);await p.screenshot({path:'/tmp/shots/water2.png'});
const atk=await p.$('#gcm [data-k="storm"]');if(atk){await atk.click();await W(1500);await p.screenshot({path:'/tmp/shots/water3.png'});const au=await p.$('#gcm [data-k="auto"]');if(au){await au.click();await W(2500)}}else console.log('no landing prompt');
await r;await W(800);await p.screenshot({path:'/tmp/shots/water4.png'});
console.log(await p.evaluate(()=>CAMP._st().log.slice(0,4).map(l=>l.t).join(' | ')));
console.log('errors',errs.join(' | '));await b.close()})();
