// Download all saves in one file, wipe the browser, and restore them from that file.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('console',m=>{if(/other dialog/.test(m.text()))console.log(m.text())});p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(1500);await p.evaluate(()=>(localStorage.clear(),localStorage.setItem('gl_intro','0')));await p.reload();await p.waitForTimeout(1500);
await p.click('#title [data-t="gc"]');await p.waitForTimeout(800);await p.click('[data-sk="1800"]');await p.waitForTimeout(300);await p.click('[data-p="gb"]');await p.waitForTimeout(2000);
await p.click('#gcsave');await p.waitForTimeout(400);for(const i of[1,4,9]){await p.click(`[data-sv="${i}"]`);await p.waitForTimeout(200)}
await p.screenshot({path:'/tmp/shots/backup_panel.png'});
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-k="all"]')]);const f='/tmp/shots/'+dl.suggestedFilename();await dl.saveAs(f);
const o=JSON.parse(fs.readFileSync(f,'utf8'));console.log('file',dl.suggestedFilename(),'keys',Object.keys(o.keys).join(' '));
console.log('panel note',await p.evaluate(()=>document.querySelector('#svmsg').textContent));
// wipe, then restore
await p.evaluate(()=>{for(const k of Object.keys(localStorage))if(/gl_slot_|gl1812_grand/.test(k))localStorage.removeItem(k)});await p.click('[data-k="close"]');await p.click('#gcsave');await p.waitForTimeout(300);
console.log('slots after wipe',await p.evaluate(()=>[1,4,9].map(i=>!!localStorage.getItem('gl_slot_'+i)).join(',')));
await p.setInputFiles('#svfile',f);await p.waitForTimeout(600);await p.screenshot({path:'/tmp/shots/backup_confirm.png'});
console.log('confirm shown',await p.evaluate(()=>document.querySelector('#gc .mbox h2')?.textContent));
await p.click('[data-k="yes"]');await p.waitForTimeout(500);
console.log('slots after restore',await p.evaluate(()=>[1,4,9].map(i=>!!localStorage.getItem('gl_slot_'+i)).join(',')),'msg',await p.evaluate(()=>document.querySelector('#svmsg').textContent));
// the reminder every five years of the game
await p.click('[data-k="close"]');await p.evaluate(()=>{const st=CAMP._st();st.bkY=st.year-6;CAMP._test.endTurn()});
let seen=null;for(let i=0;i<40&&!seen;i++){await p.waitForTimeout(2000);seen=await p.evaluate(()=>{const h=document.querySelector('#gc .mbox h2');if(!h)return null;if(/Keep a copy/.test(h.textContent))return h.textContent;const b=h.closest('.mbox').querySelector('.pick button');console.log('other dialog',h.textContent);if(b)b.click();return null})}
console.log('reminder',seen);if(seen){await p.screenshot({path:'/tmp/shots/backup_nudge.png'});await p.click('[data-k="later"]');await p.waitForTimeout(500);console.log('bkY reset',await p.evaluate(()=>CAMP._st().bkY===CAMP._st().year))}
console.log('errors',errs.join('|'));await b.close()})();
