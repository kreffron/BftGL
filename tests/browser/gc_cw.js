const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{const T=CAMP._test;T.newGame('ny','1800');const st=CAMP._st();st.year=1860;for(const f of['ny','pa','us','oh','gb','lc','ne'])st.fac[f].tech.push('railways','pontoons')});
await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/rail.png'});
await p.evaluate(()=>{const T=CAMP._test;const st=CAMP._st();st.year=1862;const site='pittsburgh';const mk=l=>l.map(([t,s],i)=>({t,n:t+' '+i,s,v:0}));
 const a={id:'x',f:'ny',n:'Burnside',at:site,from:null,u:mk([['zou',1],['reg',1],['shp',1],['mi',1],['art',1],['gat',1]])};
 const sc=T.genScenario(a,[{f:'gb',n:'X',u:mk([['line',1],['line',1],['can',1],['art',1]])}],[],site,null,true,[],[]);window.__sc=sc;GL.brief(sc,'us',{mode:'cbat',diff:1})});
await p.waitForTimeout(800);await (await p.$('[data-go]')).click();await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{const S=TH.S;const pre=TH.workLeft('us','bridge');TH.begin();
 // find a water strip: scan the field for a dry->water->dry line
 let best=null;for(let y=100;y<TH.H-100&&!best;y+=40)for(let x=100;x<TH.W-100&&!best;x+=40){if(!TH.water(x,y))continue;for(const [dx,dy] of [[1,0],[0,1],[0,-1],[-1,0]]){let a=0;while(a<300&&TH.water(x-dx*a,y-dy*a))a+=10;let c=0;while(c<300&&TH.water(x+dx*c,y+dy*c))c+=10;if(a<300&&c<300&&a+c>40){best=[x-dx*(a+20),y-dy*(a+20),x+dx*(c+20),y+dy*(c+20)];break}}}
 if(!best)return{pre,none:1};
 const u=S.units.find(u=>u.side==='us'&&u.t==='reg');u.x=best[0]-5;u.y=best[1]-5;u.tx=u.ty=null;
 const pBefore=TH.water((best[0]+best[2])/2,(best[1]+best[3])/2);
 const ok=TH.addWork('us','bridge',...best);const w=S.works.find(w=>w.t==='bridge');const laying=w&&w.ready;
 for(let i=0;i<120;i++)TH.update(.5);
 const pAfter=TH.water((best[0]+best[2])/2,(best[1]+best[3])/2);
 // order the regulars across and see if they get there
 TH.orders.move([u],best[2]+30,best[3]+30);for(let i=0;i<200;i++)TH.update(.5);
 return{pre,ok,best,laying,openAt:w&&w.ready,pBefore,pAfter,left:TH.workLeft('us','bridge'),crossed:Math.hypot(u.x-best[2],u.y-best[3])<120,uxy:[u.x|0,u.y|0],st:u.state,clock:S.clock|0,ev:(S.ev||[]).slice(-6).map(e=>e.txt||e).join(' | ')}});
console.log(JSON.stringify(r));
const w=await p.evaluate(()=>{const w=TH.S.works.find(w=>w.t==='bridge');return w?[(w.x0+w.x1)/2/TH.W,(w.y0+w.y1)/2/TH.H]:null});
if(w){const bb=await (await p.$('#mm')).boundingBox();await p.mouse.click(bb.x+w[0]*bb.width,bb.y+w[1]*bb.height);await p.waitForTimeout(400);for(let i=0;i<5;i++){await p.click('text=+');await p.waitForTimeout(150)}}
await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/pontoon.png'});console.log('errors',errs.join(' | '));await b.close()})();
