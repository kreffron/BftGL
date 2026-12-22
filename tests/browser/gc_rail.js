// Railways and canals: the town panel, a line being laid, a finished line and an open canal.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(1500);await p.evaluate(()=>(localStorage.clear(),localStorage.setItem('gl_intro','0')));
await p.click('#title [data-t="gc"]');await p.waitForTimeout(600);await p.click('[data-sk="1800"]');await p.waitForTimeout(300);await p.click('[data-p="ny"]');await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{const st=CAMP._st(),T=CAMP._test;st.guide={off:1};st.year=1841;const g=st.fac.ny;g.tech.push('turnpikes','canals','railways','steamboats');g.gold=3000;
 for(const id of ['albany','utica','canandaigua','batavia','buffalo'])st.own[id]='ny';
 const r1=T.CANALSX().find(c=>c.id==='erie');const ok1=T.startCanal('ny',r1);
 const D=window.CDATA;const ri=D.R.findIndex(r=>r.a==='albany'&&r.b==='newburgh'||r.b==='albany'&&r.a==='newburgh');const ok2=T.startRail('ny',ri);
 // a finished line and canal, to see them drawn
 const rj=D.R.findIndex(r=>(r.a==='newyork'&&r.b==='newburgh')||(r.b==='newyork'&&r.a==='newburgh'));st.rail[rj]='ny';
 const ch=T.CANALSX().find(c=>c.id==='champlain');st.canals.champlain='ny';st.canal=(st.canal||[]).concat(ch.r);
 T.selectS('albany');return JSON.stringify({ok1,ok2,why:T.whyNoRail('ny',ri)})}));
await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/shots/rail1.png'});
await p.evaluate(()=>{const el=document.querySelector('#gcl');el.scrollTop=el.scrollHeight});await p.waitForTimeout(600);await p.screenshot({path:'/tmp/shots/rail2.png'});
console.log('errors',errs.join(' | '));await b.close()})();
