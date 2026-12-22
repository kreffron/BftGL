// New starts, two players, seasons, zoomed-out labels, spies, politics, history, and the 1837/1866 battles.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));const W=ms=>p.waitForTimeout(ms),shot=n=>p.screenshot({path:`/tmp/shots/late_${n}.png`});
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await W(1500);await p.evaluate(()=>{(localStorage.clear(),localStorage.setItem('gl_intro','0'));localStorage.setItem('gl_fast','1')});
// the battle menu
await p.click('#title [data-t="single"]');await W(800);await p.evaluate(()=>{const e=[...document.querySelectorAll('h3')].find(h=>/Saint-Denis/.test(h.textContent));if(e)e.scrollIntoView()});await W(300);await shot('menu');
await p.click('[data-b="stdenis"][data-side="us"]');await W(4000);await shot('stdenis');
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await W(1500);
await p.click('#title [data-t="single"]');await W(800);await p.click('[data-b="ridgeway"][data-side="gb"]');await W(4000);await shot('ridgeway');
// the campaign: 1861, two players
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await W(1500);
await p.click('#title [data-t="gc"]');await W(600);await p.click('[data-sk="1861"]');await W(300);await p.click('[data-two="1"]');await W(300);await shot('start');
await p.click('[data-p="ny"]');await W(400);await shot('start2');await p.click('[data-p="gb"]');await W(3000);
for(let i=0;i<40;i++){const au=await p.$('#gcm:not([hidden]) [data-k="auto"]');if(au){await au.click();await W(800);continue}const q=await p.$('#gcm:not([hidden]) .pick button');if(q){console.log('prompt:',(await q.innerText()).split('\n')[0]);await q.click();await W(800)}else break}
await shot('p1');
console.log(await p.evaluate(()=>{const s=CAMP._st();return JSON.stringify({pl:s.player,hot:s.hot,csa:Object.values(s.own).filter(o=>o==='csa').length,year:s.year})}));
// end player 1's turn: the cover appears
await p.click('#gcend');for(let i=0;i<30;i++){await W(700);const au=await p.$('#gcm:not([hidden]) [data-k="auto"]');if(au)await au.click();if(await p.$('[data-hot="go"]'))break}await shot('cover');const go=await p.$('[data-hot="go"]');console.log('cover shown',!!go);if(go){await go.click();await W(1200)}
console.log('now',await p.evaluate(()=>CAMP._st().player));await shot('p2');
// winter and the zoomed-out view
await p.evaluate(()=>{const s=CAMP._st();s.season=3;s.guide={off:1}});await p.mouse.move(700,450);for(let i=0;i<7;i++){await p.mouse.wheel(0,400);await W(120)}await W(1500);await shot('winter_far');
await p.evaluate(()=>{const s=CAMP._st();s.season=2});for(let i=0;i<4;i++){await p.mouse.wheel(0,-400);await W(120)}await W(1500);await shot('autumn_mid');
// spies on an enemy town, the Nation screen, and history
await p.evaluate(()=>{const s=CAMP._st();const t=CDATA.S.find(x=>s.own[x.id]&&s.own[x.id]!==s.player&&s.fog.exp[x.id]&&CAMP._test.hostile(s.own[x.id],s.player))||CDATA.S.find(x=>s.own[x.id]!==s.player&&s.fog.exp[x.id]);CAMP._test.selectS(t.id)});await W(1000);await shot('spy');
await p.evaluate(()=>{const s=CAMP._st();for(let y=0;y<6;y++){s.year++;CAMP._test.histRecX()}});await p.click('#gcnat');await W(800);await shot('nation');const h=await p.$('#gcm [data-k="hist"]');console.log('history button',!!h);if(h){await h.click();await W(1500);await shot('history')}
console.log('errors',errs.join(' | '));await b.close()})();
