// Plays through the campaign tutorial in a real browser, taking a screenshot at each step.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
const W=ms=>p.waitForTimeout(ms),step=()=>p.evaluate(()=>{const s=CAMP._st();return s.tut?s.tut.i+(s.tut.done?' done':''):'none'});
const shot=async n=>{await W(700);await p.screenshot({path:`/tmp/shots/tut${n}.png`});console.log('step',await step(),'->',n)};
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await W(1500);await p.evaluate(()=>(localStorage.clear(),localStorage.setItem('gl_intro','0')));
await p.click('#title [data-t="gc"]');await W(600);await p.screenshot({path:'/tmp/shots/tut_start.png'});
await p.click('[data-p="tut"]');await W(2500);await shot('00');
await p.click('#tutc [data-t="next"]');await shot('01');
await p.evaluate(()=>CAMP._test.selectS('ftgeorge'));await W(900);await shot('02');
await p.click('#gcl [data-r]');await W(900);await shot('03');
await p.click('#gcl [data-set]');await W(900);await shot('03a');await p.click('#gcm [data-b]:not([disabled])');await W(700);await shot('03b');await p.click('#gcm [data-k="close"]');await W(500);await shot('04');
await p.click('#gcres');await W(600);await p.click('#gcm [data-t]:not([disabled])');await W(600);
await p.evaluate(()=>{const o=document.querySelector('#gcm');const c=o.querySelector('[data-k="close"]');if(c)c.click()});await W(900);await shot('05');
await p.evaluate(()=>{const s=CAMP._st();CAMP._test.selectA(s.armies.find(a=>a.tutB))});await W(900);await shot('06');
await p.click('#tutc [data-t="next"]');await shot('07');await p.click('#tutc [data-t="next"]');await shot('07a');
// march: order the army to Fort Niagara through the real order path, answering the siege question
p.evaluate(()=>{const s=CAMP._st(),a=s.armies.find(x=>x.tutB);const r=CAMP._test.route(a,'ftniagara');a.path=r.steps;return CAMP._test.march(a)});await W(2500);await shot('07b');
const sg=await p.$('#gcm [data-k="siege"]');if(sg){await sg.click()}else console.log('no siege prompt');await W(1500);await shot('08');
await p.click('#tutc [data-t="next"]');await shot('09');
await p.click('#gcdip');await W(900);await shot('10');
await p.click('#tutc [data-t="next"]');await W(300);await p.evaluate(()=>{const o=document.querySelector('#gcm');const c=o&&o.querySelector('[data-k="close"],[data-d="close"]');if(c)c.click();else{o.hidden=true}});await shot('11');await p.click('#tutc [data-t="next"]');await shot('11a');
await p.click('#gcend');for(let i=0;i<120&&(await p.evaluate(()=>CAMP._st().turn))<2;i++)await W(1000);await W(1500);await shot('12');
await p.click('#tutc [data-t="next"]');await shot('13');
for(let t=0;t<5&&(await p.evaluate(()=>{const s=CAMP._st();return s.tut.i===15})) ;t++){const tn=await p.evaluate(()=>CAMP._st().turn);await p.click('#gcend');for(let i=0;i<150&&(await p.evaluate(()=>CAMP._st().turn))===tn;i++){await W(1000);const mm=await p.$('#gcm:not([hidden]) [data-k="auto"]');if(mm){console.log('answered a battle prompt');await mm.click()}}await W(1200);
 const m=await p.$('#gcm:not([hidden]) [data-k]');if(m)console.log('modal open:',await p.evaluate(()=>document.querySelector('#gcm').innerText.slice(0,80)));}
await shot('14');console.log(await p.evaluate(()=>{const s=CAMP._st();return JSON.stringify({own:s.own.ftniagara,siege:s.siege.ftniagara,turn:s.turn})}));
await p.click('#gcnat');await W(900);await p.evaluate(()=>{const c=document.querySelector('#gcm [data-k="close"]');if(c)c.click()});await shot('15');
await p.click('#tutc [data-t="next"]');await shot('16');
console.log('errors',errs.join(' | '));await b.close()})();
