const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{const T=CAMP._test;T.newGame('ny','1800');const st=CAMP._st();st.year=1863;const site='harrisburg';const mk=l=>l.map(([t,s],i)=>({t,n:t+' '+i,s,v:0}));
 const a={id:'x',f:'ny',n:'Burnside',at:site,from:null,u:mk([['zou',1],['shp',1],['mi',1],['reg',1]])};
 const sc=T.genScenario(a,[{f:'gb',n:'X',u:mk([['line',1],['can',1]])}],[],site,null,false,[],[]);GL.brief(sc,'us',{mode:'cbat',diff:1})});
await p.waitForTimeout(800);await (await p.$('[data-go]')).click();await p.waitForTimeout(2500);
const pos=await p.evaluate(()=>{const u=TH.S.units.filter(u=>u.side==='us'&&['zou','shp','mi'].includes(u.t));const x=u.reduce((a,v)=>a+v.x,0)/u.length,y=u.reduce((a,v)=>a+v.y,0)/u.length;return[x/TH.W,y/TH.H,u.map(v=>v.t+'@'+(v.x|0)+','+(v.y|0)).join(' ')]});console.log(pos[2]);
const bb=await (await p.$('#mm')).boundingBox();await p.mouse.click(bb.x+pos[0]*bb.width,bb.y+pos[1]*bb.height);await p.waitForTimeout(400);for(let i=0;i<7;i++){await p.click('text=+');await p.waitForTimeout(150)}
await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/zou.png'});console.log('errors',errs.join(' | '));await b.close()})();
