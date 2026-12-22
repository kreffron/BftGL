// The season report, the sound button, settler pressure on an Indigenous town, and one of the new events.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
const W=ms=>p.waitForTimeout(ms);
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await W(1500);await p.evaluate(()=>{(localStorage.clear(),localStorage.setItem('gl_intro','0'));localStorage.setItem('gl_fast','1')});
await p.click('#title [data-t="gc"]');await W(600);await p.click('[data-sk="1800"]');await W(300);await p.click('[data-p="'+(process.env.PL||'miami')+'"]');await W(2500);
await p.click('#gcsnd');await p.click('#gcsnd');await W(300);console.log('sound button:',await p.textContent('#gcsnd'),'AU on',await p.evaluate(()=>!!(window.AU&&AU.on)),'music',await p.evaluate(()=>!!(window.AU&&AU.mus)));
const town=await p.evaluate(()=>{const st=CAMP._st();st.guide={off:1};const s=CDATA.S.find(s=>st.own[s.id]==='miami'&&CDATA.R.some(r=>(r.a===s.id||r.b===s.id)&&['oh','ky','pa'].includes(st.own[r.a===s.id?r.b:r.a])));st.press=st.press||{};st.press[s.id]=11;CAMP._test.selectS(s.id);return s.id});
await W(1200);await p.screenshot({path:'/tmp/shots/b_press.png'});console.log('town',town);
await p.click('#gcdip');await W(900);await p.screenshot({path:'/tmp/shots/b_dip.png'});await p.evaluate(()=>{const c=document.querySelector('#gcm [data-k="close"],#gcm [data-d="close"]');if(c)c.click();else document.querySelector('#gcm').hidden=true});
// a turn, then the report
const t0=Date.now(),tn0=await p.evaluate(()=>CAMP._st().turn);await p.click('#gcend');for(let i=0;i<240;i++){await W(500);const q=await p.$('#gcm:not([hidden]) .pick button');if(q){console.log('answered:',(await q.innerText()).split('\n')[0]);await q.click()}if(await p.evaluate(t=>CAMP._st().turn>t&&!CAMP._st()._busy,tn0))break}
console.log('turn took',Math.round((Date.now()-t0)/1000),'s');await W(1500);await p.screenshot({path:'/tmp/shots/b_report.png'});
const rc=await p.$('#gcm:not([hidden]) [data-rp="close"]');console.log('report shown',!!rc);if(rc)await rc.click();else{await p.click('#gcrep');await W(500);await p.screenshot({path:'/tmp/shots/b_report.png'});const c2=await p.$('#gcm:not([hidden]) [data-rp="close"]');if(c2)await c2.click()}await W(400);
// a new event: cholera
await p.evaluate(()=>{const st=CAMP._st();st.year=1832;st.season=2;st.ev=st.ev.filter(e=>e!=='cholera');for(const e of CAMP._events())if(!['cholera'].includes(e.id)&&!st.ev.includes(e.id))st.ev.push(e.id)});
const tn=await p.evaluate(()=>CAMP._st().turn);p.click('#gcend');let shot=false;for(let i=0;i<240;i++){await W(500);if(await p.evaluate(t=>CAMP._st().turn>t,tn)&&!(await p.$('#gcm:not([hidden]) .pick button')))break;const ev=await p.$('#gcm:not([hidden]) [data-k="quarantine"]');if(ev&&!shot){await p.screenshot({path:'/tmp/shots/b_event.png'});shot=true;await ev.click();continue}const q=await p.$('#gcm:not([hidden]) .pick button');if(q){await q.click();continue}if(await p.$('#gcm:not([hidden]) [data-rp="close"]'))break}
console.log('event shown',shot);console.log('errors',errs.join(' | '));await b.close()})();
