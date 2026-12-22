const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(1500);await p.evaluate(()=>(localStorage.clear(),localStorage.setItem('gl_intro','0')));
await p.click('#title [data-t="gc"]');await p.waitForTimeout(600);await p.click('[data-sk="1812"]');await p.waitForTimeout(400);await p.click('[data-p="ny"]');await p.waitForTimeout(1500);
await p.evaluate(()=>{window.CAMP_AUTO=1});
for(let i=0;i<2;i++){await p.evaluate(()=>CAMP._test.endTurn());await p.waitForTimeout(800)}
await p.evaluate(()=>{window.CAMP_AUTO=0;CAMP._test.selectS('oswego')});await p.waitForTimeout(800);await p.screenshot({path:'/tmp/camp2.png'});
// river battle in 3D
await p.evaluate(()=>{const C=CAMP._test,st=CAMP._st();st.year=1862;const A='ny',B='gb';for(const f of[A,B])st.fac[f].tech.push('steamboats','screw');st.own.cincinnati=A;st.own.louisville=B;st.own.pittsburgh=A;st.own.henderson=B;
 for(let i=0;i<4;i++)C.newShip(A,'ohio','gun');for(let i=0;i<3;i++)C.newShip(B,'ohio','gun');C.syncFleet();const sc=C.genNaval('ohio',A,B);document.getElementById('gc').hidden=true;GL.brief(sc,'us',{mode:'cbat',diff:1})});
await p.waitForTimeout(800);await (await p.$('[data-go]')).click();await p.waitForTimeout(2500);
await p.evaluate(()=>{TH.begin();for(let i=0;i<60;i++)TH.update(.5)});await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/river.png'});
const bt=await p.evaluate(()=>{const u=TH.S.units.find(u=>u.s.fort);return u?[u.x/TH.W,u.y/TH.H]:null});
if(bt){const bb=await (await p.$('#mm')).boundingBox();await p.mouse.click(bb.x+bt[0]*bb.width,bb.y+bt[1]*bb.height);await p.waitForTimeout(400);for(let i=0;i<5;i++){await p.click('#zi');await p.waitForTimeout(120)}await p.waitForTimeout(1200);await p.screenshot({path:'/tmp/battery.png'})}
console.log('errors',errs.join(' | '));await b.close()})();
