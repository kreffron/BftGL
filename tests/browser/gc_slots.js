// Fill all ten campaign save slots, then load one from the title page.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(1500);await p.evaluate(()=>(localStorage.clear(),localStorage.setItem('gl_intro','0')));await p.reload();await p.waitForTimeout(1500);
await p.click('#title [data-t="gc"]');await p.waitForTimeout(800);await p.click('[data-sk="1812"]');await p.waitForTimeout(300);await p.click('[data-p="gb"]');await p.waitForTimeout(2000);
// play to late century to get a big save, then fill all ten slots
await p.evaluate(()=>{window.CAMP_AUTO=1});
await p.evaluate(()=>{window.CAMP_AUTO=0});await p.waitForTimeout(500);
const sz=await p.evaluate(()=>JSON.stringify(CAMP._st()).length);console.log('save size KB',Math.round(sz/1024),'year',await p.evaluate(()=>CAMP._st().year));
await p.click('#gcsave');await p.waitForTimeout(400);for(let i=1;i<=10;i++){await p.click(`[data-sv="${i}"]`);await p.waitForTimeout(150)}
console.log('slots filled',await p.evaluate(()=>{let n=0;for(let i=1;i<=10;i++)if(localStorage.getItem('gl_slot_'+i))n++;return n}),'msg',await p.evaluate(()=>document.querySelector('#svmsg').textContent));
console.log('storage KB',await p.evaluate(()=>{let t=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);t+=k.length+localStorage.getItem(k).length}return Math.round(t/1024)}));
await p.screenshot({path:'/tmp/shots/slots.png'});
await p.click('[data-k="close"]');await p.click('#gcmenu');await p.waitForTimeout(600);
console.log('title entry',await p.evaluate(()=>document.querySelector('#title [data-t="slots"] .d')?.textContent));
await p.click('#title [data-t="slots"]');await p.waitForTimeout(800);await p.click('[data-ld="7"]');await p.waitForTimeout(1500);console.log('loaded',await p.evaluate(()=>CAMP._st().year));
console.log('errors',errs.join('|'));await b.close()})();
