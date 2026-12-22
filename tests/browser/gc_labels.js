// The quieter map: painted region names, army bases and flags, names on hover, at three zoom levels.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));const W=ms=>p.waitForTimeout(ms);
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await W(1500);await p.evaluate(()=>(localStorage.clear(),localStorage.setItem('gl_intro','0')));
await p.click('#title [data-t="gc"]');await W(600);await p.click('[data-sk="1812"]');await W(300);await p.click('[data-p="gb"]');await W(3000);
await p.evaluate(()=>{const st=CAMP._st();st.guide={off:1};st.fogOff=true});await p.keyboard.press('Escape');await W(500);
await p.mouse.move(720,480);await p.evaluate(()=>CAMP._test.camX(1.2));await W(1500);await p.screenshot({path:'/tmp/shots/lbl_mid.png'});
await p.evaluate(()=>CAMP._test.camX(2.6));await W(1500);await p.screenshot({path:'/tmp/shots/lbl_close.png'});
await p.evaluate(()=>CAMP._test.camX(.6));await W(1500);await p.screenshot({path:'/tmp/shots/lbl_far.png'});
console.log('errors',errs.join(' | '));await b.close()})();
