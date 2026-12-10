// A player army meets an enemy in open country: the battle prompt names the spot and the 3D field is that ground.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(1500);
await p.click('#title [data-t="gc"]');await p.waitForTimeout(800);await p.click('[data-sk="1812"]');await p.waitForTimeout(300);await p.click('[data-p="gb"]');await p.waitForTimeout(2500);
const pre=await p.evaluate(()=>!!window.FTERR);
const r=await p.evaluate(()=>{const T=CAMP._test,st=CAMP._st();const pj=T.ftProj(),[x,y]=pj.fwd(-81.7778,42.6368);
 const a=st.armies.find(z=>z.f==='gb'&&z.u.length>=3),mk=l=>l.map(t=>({t,n:t,s:1,v:0}));
 const foe={id:st.nid++,f:'us',n:'Test column',title:'',at:T.anchorAt(x,y),from:null,u:mk(['reg','reg','mil','art']),mp:0,path:[]};st.armies.push(foe);
 foe.x=x;foe.y=y;foe._at=foe.at;foe.fld=true;a.at=foe.at;a._at=a.at;a.x=x-20;a.y=y+8;a.fld=true;window._m=T.meet(a,[foe]);return{army:a.n,anchor:foe.at}});
await p.waitForTimeout(2500);
const ttl=await p.evaluate(()=>{const h=document.querySelector('#ov .mbox h2, .mbox h2');return h?h.textContent+' | '+h.parentNode.querySelector('p.mut')?.textContent:null});
console.log('preloaded',pre,JSON.stringify(r),'\nprompt:',ttl);
await p.screenshot({path:'/tmp/shots/fm_prompt.png'});
const fight=await p.$('.mbox button[data-k="field"]')||await p.$('.mbox button');console.log('buttons',await p.evaluate(()=>[...document.querySelectorAll('.mbox button')].map(b=>b.dataset.k).join(',')));
await (await p.$('.mbox button[data-k="field"]')).click();await p.waitForTimeout(2500);
const go=await p.$('[data-go]');if(go){await go.click();await p.waitForTimeout(3500)}
console.log('battle title',await p.evaluate(()=>window.TH&&TH.S&&TH.S.sc?TH.S.sc.name+' / '+TH.S.sc.place:(document.querySelector('#hud, body').textContent.match(/Battle near [A-Za-z ]+/)||[''])[0]));
await p.screenshot({path:'/tmp/shots/fm_battle.png'});
// finish the 3D battle at once, back to the map, and look for the battle mark
await p.evaluate(()=>{try{TH.S.win=TH.S.win||'gb';if(TH.hk&&TH.hk.end)TH.hk.end('gb')}catch(e){}});
const fin=await p.evaluate(async()=>{const T=CAMP._test,st=CAMP._st();T.fbRecord(st.armies[0].x+30,st.armies[0].y,'Testville',{f:'gb',n:'Brock'},{f:'us',n:'Hull'},true);return{fb:st.fb.length,text:T.fbText(st.fb[st.fb.length-1])}});
console.log('marks',JSON.stringify(fin));
console.log('errors',errs.length?errs:'none');await b.close()})();
