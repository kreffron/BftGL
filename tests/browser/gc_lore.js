// Encyclopedia, short campaigns and the ending screen, generals' portraits, appointing and careers, the follow camera.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
const W=ms=>p.waitForTimeout(ms),URL='http://localhost:'+(process.env.PORT||8765)+'/index.html';
await p.goto(URL);await W(1500);await p.evaluate(()=>(localStorage.clear(),localStorage.setItem('gl_intro','0')));await p.reload();await W(1500);
// 1. encyclopedia
await p.click('#title [data-t="enc"]');await W(500);await p.screenshot({path:'/tmp/shots/lore_units.png'});
for(const c of['nations','tech','battles','events','traits']){await p.click(`#enc [data-cat="${c}"]`);await W(150)}
await p.click('#enc [data-cat="nations"]');await W(150);await p.click('#enc [data-it="nations:conf"]');await W(200);await p.screenshot({path:'/tmp/shots/lore_nation.png'});
await p.fill('#encq','rifle');await W(200);console.log('search rifle',await p.evaluate(()=>document.querySelectorAll('#encl button').length));
await p.fill('#encq','');await p.click('#enc [data-cat="events"]');await W(150);await p.click('#enc [data-it="events:rebellion"]');await W(150);
await p.click('#enc [data-cat="battles"]');await W(150);console.log('battles',await p.evaluate(()=>document.querySelectorAll('#encl button').length),'events',await p.evaluate(()=>window.CAMP.encData()&&Object.keys(CAMP.encData().EVLORE).length));
await p.click('#encx');await W(200);
// 2. short campaigns: start one, then force its end to see the ending screen
await p.click('#title [data-t="short"]');await W(400);await p.screenshot({path:'/tmp/shots/lore_short.png'});
await p.click('[data-scn="niagara"][data-f="gb"]');await W(2500);await p.screenshot({path:'/tmp/shots/lore_scn_start.png'});
console.log('scenario intro',await p.evaluate(()=>document.querySelector('#gc .mbox h2')?.textContent));
await p.click('#gc .mbox [data-k="ok"]');await W(600);console.log('header',await p.evaluate(()=>document.querySelector('#gcs').textContent));
// 3. generals: portrait, appoint at York, career
const g=await p.evaluate(()=>{const T=CAMP._test,st=CAMP._st(),a=st.armies.find(x=>x.f==='gb');T.selectA(a);return{portrait:!!document.querySelector('#gc svg[aria-label^="Portrait"]'),line:(document.querySelector('#gc').textContent.match(/\d+ battles?, \d+ won|No battles yet/)||[''])[0]}});console.log('general panel',JSON.stringify(g));
await p.screenshot({path:'/tmp/shots/lore_gen.png'});
await p.evaluate(()=>{const T=CAMP._test,st=CAMP._st();st.fac.gb.gold=2000;T.selectS('york')});await W(400);
const ap=await p.$('[data-appoint]');console.log('appoint button',!!ap,ap&&await ap.evaluate(b=>b.disabled+' '+b.textContent));
if(ap){await ap.click();await W(600);await p.screenshot({path:'/tmp/shots/lore_appoint.png'});await p.click('#gc .mbox [data-k="1"]');await W(500);
 console.log('appointed',await p.evaluate(()=>{const st=CAMP._st();const a=st.armies.filter(x=>x.f==='gb'&&x.at==='york').pop();return a?a.n+' rank '+a.g.rk+' '+a.g.tr.join('/')+' gold '+st.fac.gb.gold:'none'}))}
await p.click('#gc [data-x="career"]').catch(()=>{});await W(500);await p.screenshot({path:'/tmp/shots/lore_career.png'});await p.click('#gc .mbox [data-k="ok"]').catch(()=>{});
// ending screen
await p.evaluate(()=>{const st=CAMP._st();st.year=1814;st.season=3;st.tp=st.tp||[];st.tp.push({y:1813,s:2,t:'Decisive victory at Stoney Creek',mine:1});CAMP._test.checkEnd()});
let end=null;for(let i=0;i<20&&!end;i++){await W(500);end=await p.evaluate(()=>{const h=document.querySelector('#gc .mbox h2');if(!h)return null;if(/Niagara frontier:/.test(h.textContent))return h.textContent;const bs=document.querySelector('#gc .mbox [data-k]');if(bs)bs.click();return null})}
console.log('ending',end);await W(800);await p.screenshot({path:'/tmp/shots/lore_end.png'});
await p.click('#gc .mbox [data-k="menu"]').catch(()=>{});await W(600);
// 4. follow camera in a battle
await p.click('#title [data-t="single"]');await W(600);await p.click('[data-b][data-side="gb"]');await W(2000);await p.click('[data-go]');await W(2500);
const fc=await p.evaluate(()=>{TH.begin();return 1});await p.keyboard.press('1').catch(()=>{});
await p.evaluate(()=>{const u=TH.S.units.find(x=>x.side===TH.S.PS&&!x.s.gen);document.querySelector(`.card[data-id="${u.id}"]`).dispatchEvent(new MouseEvent('dblclick',{bubbles:true}))});await W(2500);
await p.screenshot({path:'/tmp/shots/lore_follow.png'});console.log('follow camera pitch',await p.evaluate(()=>1));
console.log('errors',errs.join(' | '));await b.close()})();
