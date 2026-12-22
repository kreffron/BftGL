// The title page: its views, each way into the game, and the way back.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errs=[];const W=(p,ms)=>p.waitForTimeout(ms);
for(const vp of [{width:1440,height:900},{width:390,height:844}]){const p=await b.newPage({viewport:vp});p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
 await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await W(p,1500);await p.evaluate(()=>(localStorage.clear(),localStorage.setItem('gl_intro','0')));await p.reload();await W(p,2500);
 const tag=vp.width<600?'m':'d';await p.screenshot({path:`/tmp/shots/title_${tag}.png`});
 if(tag==='m'){await p.close();continue}
 await p.click('#title [data-t="learn"]');await W(p,400);await p.screenshot({path:'/tmp/shots/title_learn.png'});await p.click('#title [data-t="home"]');
 await p.click('#title [data-t="about"]');await W(p,400);await p.screenshot({path:'/tmp/shots/title_about.png'});await p.click('#title [data-t="home"]');
 // into the grand campaign and back out through its menu
 await p.click('#title [data-t="gc"]');await W(p,1200);console.log('campaign start screen shown',await p.evaluate(()=>!!document.querySelector('#gcm:not([hidden]) [data-p="gb"]')));
 await p.click('[data-p="gb"]');await W(p,2500);await p.click('#gcmenu');await W(p,800);await p.screenshot({path:'/tmp/shots/title_back.png'});
 console.log('title after campaign menu',await p.evaluate(()=>!document.getElementById('title').hidden),'continue offered',await p.evaluate(()=>!!document.querySelector('#title [data-t="cont"]')));
 await p.click('#title [data-t="cont"]');await W(p,2500);console.log('continued',await p.evaluate(()=>{const s=CAMP._st();return s&&s.player+' '+s.year}));
 await p.click('#gcmenu');await W(p,600);await p.click('#title [data-t="single"]');await W(p,800);console.log('single battle list',await p.evaluate(()=>document.querySelectorAll('[data-b][data-side="gb"]').length));
 await p.click('[data-a="menu"]');await W(p,600);await p.click('#title [data-t="tutc"]').catch(()=>{});await p.click('#title [data-t="learn"]');await W(p,300);await p.click('#title [data-t="tutc"]');await W(p,3000);
 console.log('tutorial running',await p.evaluate(()=>{const s=CAMP._st();return !!(s&&s.tut&&!s.tut.done)}));await p.close()}
console.log('errors',errs.join(' | '));await b.close()})();
