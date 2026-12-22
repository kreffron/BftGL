// Screenshots of the battle terrain and woods in each season, from far, middle and near.
const {chromium}=require('playwright');const OUT=process.env.OUT||'/tmp/shots/flora',TAG=process.env.TAG||'a';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
const W=ms=>p.waitForTimeout(ms),URL='http://localhost:'+(process.env.PORT||8765)+'/index.html';
await p.goto(URL);await W(1500);await p.evaluate(()=>{(localStorage.clear(),localStorage.setItem('gl_intro','0'));localStorage.setItem('gl_snd','0')});await p.reload();await W(1500);
await p.click('#title [data-t="custom"]');await W(500);await p.selectOption('[data-cb="era"]',process.env.ERA||'1813');await W(300);
await p.click('[data-t="cgo"]');await W(1500);await p.click('[data-go]');await W(2500);
for(const sea of (process.env.SEA||'summer,autumn,winter').split(',')){
 const info=await p.evaluate(sea=>{const sc=TH.sc;sc.season=sea;const t0=performance.now();GFX.scene(sc);const ms=Math.round(performance.now()-t0);const w=sc.woods.slice().sort((a,b)=>b[2]-a[2])[0];window._w=w;const S=GFX._st?GFX._st():null;return ms+'ms scene; woods '+sc.woods.length+(S?' '+Object.entries(S).map(([k,m])=>k+':'+m.n).join(' '):'')},sea);console.log(sea,info);
 for(const [k,d,pt,off] of [['far',1500,.85,0],['mid',520,.5,1.3],['near',170,.22,1.15]]){
  await p.evaluate(([d,pt,off])=>{const c=GFX.cam,w=window._w;c.tx=w[0]+(off?w[2]*off:0);c.tz=w[1]+(off?w[2]*.3:0);c.dist=d;c.pitch=pt;c.yaw=Math.PI*.9;if(!off){c.tx=TH.W/2;c.tz=TH.H/2}},[d,pt,off]);await W(700);
  await p.screenshot({path:`${OUT}/${TAG}_${sea}_${k}.png`})}}
console.log('errors',errs.join(' | ')||'none');await b.close()})();
