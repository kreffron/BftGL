/* your own garrison sallies out from a besieged town, fought in 3D, and the result comes back to the campaign */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(1500);await p.evaluate(()=>(localStorage.clear(),localStorage.setItem('gl_intro','0')));
await p.click('#title [data-t="gc"]');await p.waitForTimeout(600);await p.click('[data-sk="1812"]');await p.waitForTimeout(400);await p.click('[data-p="ny"]');await p.waitForTimeout(1500);
const sid=await p.evaluate(()=>{const C=CAMP._test,S=CAMP._st(),pl=S.player,sid='albany';S.own[sid]=pl;S.gar[sid]=700;const foe=Object.keys(C.F).find(f=>f!==pl&&C.hostile(f,pl));
 const bb={id:S.nid++,f:foe,n:'Besieging Army',at:sid,from:sid,u:[{t:'reg',n:'Regulars',s:.7,v:0},{t:'mil',n:'Militia',s:.6,v:0}],mp:0,path:[]};S.armies.push(bb);S.siege[sid]={by:bb.id,t:1,f:foe,w:{ladders:1}};C.selectS(sid);return sid});
await p.waitForTimeout(800);await p.screenshot({path:'/tmp/shots/sally_panel.png'});
const btn=await p.$('[data-sally]');console.log('button',!!btn,btn&&await btn.isDisabled());
await btn.click();await p.waitForTimeout(800);await p.screenshot({path:'/tmp/shots/sally_ask.png'});
await p.click('[data-k="field"]');await p.waitForTimeout(1500);const go=await p.$('[data-go]');if(go){await go.click();await p.waitForTimeout(2500)}
await p.screenshot({path:'/tmp/shots/sally_battle.png'});
console.log('battle',await p.evaluate(()=>TH.S.phase+' '+TH.S.units.length+' units, sc '+TH.sc.id));
await p.evaluate(()=>{if(TH.S.phase==='deploy')TH.begin();TH.S.PS=null;for(let i=0;i<4000&&TH.S.phase==='battle';i++)TH.update(.5)});await p.waitForTimeout(2500);
await p.screenshot({path:'/tmp/shots/sally_end.png'});console.log('buttons',await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.id+':'+b.textContent.trim().slice(0,30)).join(' / ')));
console.log('after',await p.evaluate(s=>{const S=CAMP._st();return JSON.stringify({siege:S.siege[s]||null,gar:S.gar[s],temp:S.armies.some(a=>a.sally),log:S.log.slice(0,3).map(l=>l.t)})},sid));
console.log('errors',errs.join('\n'));await b.close()})();
