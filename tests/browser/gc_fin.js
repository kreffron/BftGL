const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(1500);await p.evaluate(()=>(localStorage.clear(),localStorage.setItem('gl_intro','0')));
await p.click('#title [data-t="gc"]');await p.waitForTimeout(600);await p.click('[data-sk="1812"]');await p.waitForTimeout(300);await p.click('[data-p="ny"]');await p.waitForTimeout(2000);
await p.evaluate(()=>{window.CAMP_AUTO=1});await p.evaluate(()=>CAMP._test.endTurn());await p.evaluate(()=>{window.CAMP_AUTO=0});
await p.evaluate(()=>CAMP._test.selectS('quebec'));await p.waitForTimeout(800);console.log('unexplored panel:',await p.evaluate(()=>document.querySelector('#gcl').innerText.slice(0,120)));
await p.evaluate(()=>CAMP._test.selectS('albany'));await p.waitForTimeout(1200);await p.screenshot({path:'/tmp/fin.png'});
console.log('errors',errs.join(' | '));await b.close()})();
