// Battles in the open: the battlefield is built from the ground where the armies met (lakeshore, river, woods).
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
const spots=(process.env.SPOTS||'shore:-78.30:43.975,thames:-81.7778:42.6368,woods:-84.4:41.1,road:road:0').split(',').map(s=>s.split(':'));
for(const [nm,lon,lat] of spots){
 await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(1200);
 const r=await p.evaluate(async([lon,lat])=>{const T=CAMP._test;T.newGame('gb','1812');const ok=await T.ftLoad();if(!ok)return{ok};
  const R0=CAMP._test.roadX?null:null,rr=(window.D||CDATA).R.find(r=>r.k==='road'&&r.p.length>12),[x,y]=lon==='road'?rr.p[rr.p.length>>1]:T.ftProj().fwd(+lon,+lat),sid=T.anchorAt(x,y),fs=T.fieldSiteAt(x,y,sid,x-25,y+10);T.setFS(fs);
  const mk=l=>l.map(([t,s],i)=>({t,n:t+' '+i,s,v:0}));const a={id:'x',f:'us',n:'Harrison',at:sid,from:null,u:mk([['reg',1],['reg',1],['mil',1],['art',1]])};
  const t0=performance.now(),sc=T.genScenario(a,[{f:'gb',n:'Procter',u:mk([['line',1],['line',1],['lt',1],['art',1]])}],[],sid,null,false,[],[]);T.setFS(null);
  (document.getElementById('gc')||{}).hidden=true;GL.brief(sc,'gb',{mode:'cbat',diff:1});
  return{ok,sid,name:sc.name,place:sc.place,ms:Math.round(performance.now()-t0),tr:{wf:fs.tr.wf,rn:fs.tr.rn,mid:(fs.tr.mid||[]).length,st:(fs.tr.st||[]).length,rd:(fs.tr.rd||[]).map(r=>r.n),fo:fs.tr.fo,wet:fs.tr.wet},roads:fs.roads.map(r=>r.n+' '+Math.round(r.b*57.3)),beta:Math.round(fs.beta*57.3)}},[lon,lat]);
 console.log(nm,JSON.stringify(r));
 await p.waitForTimeout(600);await p.screenshot({path:`/tmp/shots/fs_${nm}_brief.png`});
 const go=await p.$('[data-go]');if(go){await go.click();await p.waitForTimeout(3500);await p.screenshot({path:`/tmp/shots/fs_${nm}.png`})}
}
console.log('errors',errs.length?errs:'none');await b.close()})();
