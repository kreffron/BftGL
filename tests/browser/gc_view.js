const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(1500);await p.evaluate(()=>(localStorage.clear(),localStorage.setItem('gl_intro','0')));
await p.click('#title [data-t="gc"]');await p.waitForTimeout(600);await p.click('[data-sk="1812"]');await p.waitForTimeout(300);await p.click('[data-p="oh"]');await p.waitForTimeout(1500);
await p.evaluate(()=>{const st=CAMP._st();st.guide={off:1}});
for(const v of['blocs','wars','wealth','supply']){await p.click(`[data-view="${v}"]`);await p.waitForTimeout(900);await p.screenshot({path:`/tmp/view_${v}.png`})}
console.log('errors',errs.join(' | '));await b.close()})();
