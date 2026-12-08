const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{const T=CAMP._test;T.newGame('ny','1800');const st=CAMP._st();st.year=1863;const site='harrisburg';const mk=l=>l.map(([t,s],i)=>({t,n:t+' '+i,s,v:0}));
 const a={id:'x',f:'ny',n:'Burnside',at:site,from:null,u:mk([['reg',1],['reg',1],['art',1],['art',1],['art',1],['cav',1]])};
 const sc=T.genScenario(a,[{f:'gb',n:'X',u:mk([['line',1],['line',1],['art',1],['art',1]])}],[],site,null,false,[],[]);(document.getElementById('gc')||{}).hidden=true;GL.brief(sc,'us',{mode:'cbat',diff:1})});
await p.waitForTimeout(800);await (await p.$('[data-go]')).click();await p.waitForTimeout(2000);
await p.evaluate(()=>{const S=TH.S;S.AI.us=true;TH.begin();for(let i=0;i<300;i++)TH.update(.5)});
// focus on the defending guns' target area and let it run in real time
await p.click('[data-s="4"]').catch(()=>{});
const tgt=await p.evaluate(()=>{const g=TH.S.units.filter(u=>u.side==='us'&&TH.live(u)&&!u.s.gen);const u=g[0];return[u.x/TH.W,u.y/TH.H]});
const bb=await (await p.$('#mm')).boundingBox();await p.mouse.click(bb.x+tgt[0]*bb.width,bb.y+tgt[1]*bb.height);await p.waitForTimeout(300);for(let i=0;i<3;i++){await p.click('#zi');await p.waitForTimeout(100)}
await p.click('#pz');
await p.evaluate(()=>{const S=TH.S,us=S.units.filter(u=>u.side==='us'&&TH.live(u)),g=S.units.filter(u=>u.side==='gb'&&TH.live(u));const gun=g.find(u=>u.s.gun)||g[0];
 for(let i=0;i<8;i++)setTimeout(()=>TH.hk.fire(gun,us[i%us.length],1),i*90);for(let i=0;i<4;i++)setTimeout(()=>TH.hk.fire(us[0],g[i%g.length],0),i*120);
 setTimeout(()=>TH.hk.event('breach',{x:us[1].x+60,y:us[1].y+40}),200)});
await p.waitForTimeout(650);
await p.screenshot({path:'/tmp/fx1.png'});
await p.waitForTimeout(500);await p.screenshot({path:'/tmp/fx2.png'});
console.log('errors',errs.join(' | '));await b.close()})();
