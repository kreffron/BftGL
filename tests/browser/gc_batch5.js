// Battle statistics, the sounds, the 1885 short campaign, sailors and boarding, and a siege with ladders.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
const W=ms=>p.waitForTimeout(ms),URL='http://localhost:'+(process.env.PORT||8765)+'/index.html';
await p.goto(URL);await W(1500);await p.evaluate(()=>{(localStorage.clear(),localStorage.setItem('gl_intro','0'))});await p.reload();await W(1500);
// sounds
console.log('sounds',await p.evaluate(async()=>{AU.init();AU.on=true;await new Promise(r=>setTimeout(r,2500));return Object.keys(AU.S).length+' of '+Object.keys(window.SNDB||{}).length+' decoded'}));
// a custom battle to the end, then the statistics
await p.click('#title [data-t="custom"]');await W(500);await p.selectOption('[data-cb="era"]','1813');await W(300);await p.click('[data-t="cgo"]');await W(1500);await p.click('[data-go]');await W(2500);
await p.evaluate(()=>{TH.begin();TH.S.AI={gb:true,us:true};for(let i=0;i<7000&&TH.S.phase==='battle';i++)TH.update(.5)});await W(3000);
console.log('stats panel',await p.evaluate(()=>{const e=document.querySelector('.cz');return e?e.textContent.slice(0,160):'none'}));
await p.evaluate(()=>{const d=[...document.querySelectorAll('details.utd')];d.forEach(x=>x.open=true);const e=document.querySelector('.cz');if(e)e.scrollIntoView()});await W(500);await p.screenshot({path:'/tmp/shots/b5_stats.png'});
// naval: Lake Erie with boarding
await p.goto(URL);await W(1500);await p.evaluate(()=>{launch(SCEN.list.find(s=>s.id==='lakeerie'),'us',{diff:1})});await W(2500);
const nv=await p.evaluate(()=>{const S=TH.S;if(S.phase==='deploy')TH.begin();S.AI={gb:true,us:true};let t=0;while(S.phase==='battle'&&t<1600&&!(S.boards&&S.boards.length)){TH.update(.5);t+=.5}const B=(S.boards||[])[0];if(B){for(let i=0;i<6;i++)TH.update(.5);const c=GFX.cam;c.tx=B.b.x;c.tz=B.b.y;c.dist=130;c.pitch=.5}return{t,board:!!B,crews:S.units.filter(u=>u.sal).map(u=>u.sal.length).join(',')}});console.log('naval',JSON.stringify(nv));await W(1500);await p.screenshot({path:'/tmp/shots/b5_board.png'});
await p.evaluate(()=>{const S=TH.S;const u=S.units.find(u=>u.sal&&u.sal.length>40&&!u.struck);if(u){const c=GFX.cam;c.tx=u.x;c.tz=u.y;c.dist=110;c.pitch=.55}});await W(1200);await p.screenshot({path:'/tmp/shots/b5_crew.png'});
// the 1885 short campaign
await p.goto(URL);await W(1500);await p.evaluate(()=>{(localStorage.clear(),localStorage.setItem('gl_intro','0'))});await p.reload();await W(1500);
await p.click('#title [data-t="short"]');await W(600);await p.screenshot({path:'/tmp/shots/b5_short.png'});
await p.click('[data-scn="northshore"][data-f="gb"]');await W(6000);await p.screenshot({path:'/tmp/shots/b5_ns.png'});
console.log('1885 name',await p.evaluate(()=>{const st=CAMP._st();return st?st.year+' '+(st.fn&&st.fn.gb&&st.fn.gb.name):'none'}));
console.log('errors',errs.join(' | ')||'none');await b.close()})();
