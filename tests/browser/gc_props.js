// Houses and fences in a real battle: guns knock a house down and a fence apart; screenshots before and after.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
const W=ms=>p.waitForTimeout(ms),URL='http://localhost:'+(process.env.PORT||8765)+'/index.html';
await p.goto(URL);await W(1500);await p.evaluate(()=>{(localStorage.clear(),localStorage.setItem('gl_intro','0'));localStorage.setItem('gl_snd','0')});await p.reload();await W(1500);
await p.evaluate(()=>{launch(SCEN.list.find(s=>s.id==='stdenis'),'gb',{diff:1})});await W(2500);
const r=await p.evaluate(()=>{const S=TH.S;if(S.phase==='deploy')TH.begin();S.AI={gb:false,us:false};const h=TH.sc.houses[3],f=S.fs.find(x=>!x.br),cam=GFX.cam;cam.tx=h[0];cam.tz=h[1];cam.dist=260;cam.pitch=.55;window._h=h;window._f=f;return{h,f:!!f,n:S.fs.length}});console.log(JSON.stringify(r));
await W(800);await p.screenshot({path:'/tmp/shots/props_before.png'});
const r2=await p.evaluate(()=>{const S=TH.S,h=window._h,i=TH.sc.houses.indexOf(h);for(let k=0;k<3&&S.hp[i]>0;k++){}S.hp[i]=30;S.prV++;
 /* knock down the next house and a fence the way the guns would */const j=(i+1)%TH.sc.houses.length;const gun=S.units.find(u=>u.s.gun&&!u.s.gat);gun.x=h[0]+260;gun.y=h[1];gun.ammo=99;TH.orders.bombard([gun],TH.sc.houses[j][0],TH.sc.houses[j][1]);
 for(let t=0;t<400&&S.hp[j]>0;t++)TH.update(.5);for(const f of S.fs.slice(0,6))if(!f.gap){f.hp=0;f.br=1}S.prV++;return{ruin:S.hp[j],code:TH.terr(TH.sc.houses[j][0],TH.sc.houses[j][1]),j}});console.log(JSON.stringify(r2));
await p.evaluate(j=>{const h=TH.sc.houses[j],cam=GFX.cam;cam.tx=h[0];cam.tz=h[1];cam.dist=220;cam.pitch=.5;console.log('cam',cam.tx,cam.tz)},r2.j);await W(1500);await p.screenshot({path:'/tmp/shots/props_after.png'});
console.log(await p.evaluate(()=>JSON.stringify([GFX.cam.tx|0,GFX.cam.tz|0,GFX.cam.dist|0,TH.W,TH.H])));
await p.evaluate(()=>{const f=TH.S.fs.find(x=>x.br&&!x.gap)||TH.S.fs[0],cam=GFX.cam;cam.tx=(f.x0+f.x1)/2;cam.tz=(f.y0+f.y1)/2;cam.dist=200;cam.pitch=.5});await W(900);await p.screenshot({path:'/tmp/shots/props_fence.png'});
console.log('errors',errs.join(' | ')||'none');await b.close()})();
