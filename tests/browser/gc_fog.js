const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(1500);await p.evaluate(()=>(localStorage.clear(),localStorage.setItem('gl_intro','0')));
await p.click('#title [data-t="gc"]');await p.waitForTimeout(600);await p.click('[data-sk="1800"]');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/fog_start.png'});await p.click('[data-p="ky"]');await p.waitForTimeout(2500);
await p.evaluate(()=>{const st=CAMP._st();st.guide={off:1};CAMP._test.selectS('lexington')});await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/fog1.png'});
// zoom out to the widest view
await p.mouse.move(700,450);for(let i=0;i<8;i++){await p.mouse.wheel(0,400);await p.waitForTimeout(150)}await p.waitForTimeout(1200);await p.screenshot({path:'/tmp/fog2.png'});
console.log(await p.evaluate(()=>{const st=CAMP._st();return JSON.stringify({exp:Object.keys(st.fog.exp).length,z:0})}));
console.log('errors',errs.join(' | '));await b.close()})();
