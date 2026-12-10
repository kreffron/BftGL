// Times End season in a real browser, answering battle prompts with auto-resolve. N=turns PL=faction
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(1500);
await p.click('#title [data-t="gc"]');await p.waitForTimeout(800);await p.click('[data-sk="1812"]');await p.waitForTimeout(300);await p.click('[data-p="'+(process.env.PL||'gb')+'"]');await p.waitForTimeout(2500);
await p.evaluate(()=>{window.__marks=[];const o=document.querySelector('#ov');if(o)o.hidden=true});
const N=+(process.env.N||2);
for(let t=0;t<N;t++){
 const r=await p.evaluate(async()=>{const T=CAMP._test,t0=performance.now();window.__marks=[];window.__t0=t0;window.__ad=0;window.__an=0;window.__ask=[];const id=setInterval(()=>{const bt=[...document.querySelectorAll('.mbox button[data-k=auto]')].find(b=>b.offsetParent)||[...document.querySelectorAll('.mbox button')].find(b=>b.offsetParent);if(bt)bt.click()},200);
  let fr=0,run=1;const raf=()=>{fr++;if(run)requestAnimationFrame(raf)};requestAnimationFrame(raf);
  await Promise.race([T.endTurn(),new Promise(r=>setTimeout(r,150000))]);run=0;clearInterval(id);
  return{ms:Math.round(performance.now()-t0),frames:fr,busy:T.busy(),turn:CAMP._st().turn,ad:window.__ad,an:window.__an,ask:window.__ask}});
 console.log('turn',t,JSON.stringify(r));
}
console.log('errors',errs.join('|')||'none');await b.close()})();
