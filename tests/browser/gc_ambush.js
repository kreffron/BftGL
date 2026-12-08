// Ambushes: the Ambush order in a 3D battle, and an army lying in ambush on the campaign map catching a column.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(1500);
console.log('full screen buttons',await p.evaluate(()=>[...document.querySelectorAll('.fsb')].map(b=>b.textContent+(b.hidden?'(hidden)':'')).join(', ')));
// 1. the battle-map order
await p.evaluate(()=>{const T=CAMP._test;T.newGame('gb','1812');const site='harrisburg';const mk=l=>l.map(([t,s],i)=>({t,n:t+' '+i,s,v:0}));
 const a={id:'x',f:'us',n:'Harrison',at:site,from:null,u:mk([['reg',1],['reg',1],['mil',1]])};
 const sc=T.genScenario(a,[{f:'gb',n:'Procter',u:mk([['line',1],['lt',1],['war',1]])}],[],site,null,false,[],[]);(document.getElementById('gc')||{}).hidden=true;GL.brief(sc,'gb',{mode:'cbat',diff:1})});
await p.waitForTimeout(800);await (await p.$('[data-go]')).click();await p.waitForTimeout(2000);
const r1=await p.evaluate(()=>{const S=TH.S,mine=S.units.filter(u=>u.side==='gb'&&!u.s.gen&&!u.s.gun),u=mine.find(x=>x.s.light||x.s.woods)||mine[0];TH.orders.ambush([u]);const was=u.amb;
 TH.begin();const foe=S.units.find(e=>e.side==='us'&&!e.s.gen&&!e.s.gun);const rg=u.s.rg;
 // bring the enemy to just inside full range: the ambush should hold its fire
 foe.x=u.x+Math.cos(u.a)*rg*.8;foe.y=u.y+Math.sin(u.a)*rg*.8;foe.tx=foe.x;foe.ty=foe.y;for(let i=0;i<6;i++)TH.update(.25);const held=u.amb===1&&u.lastFire<0;
 // now to close range: it should open fire
 foe.x=u.x+Math.cos(u.a)*rg*.4;foe.y=u.y+Math.sin(u.a)*rg*.4;foe.tx=foe.x;foe.ty=foe.y;const mo0=foe.mo;for(let i=0;i<30&&u.amb;i++)TH.update(.25);
 return{type:u.t,set:was,heldAtLongRange:held,sprung:u.amb===0,fired:u.lastFire>0,enemyMoraleDrop:Math.round(mo0-foe.mo),dist:Math.round(Math.hypot(foe.x-u.x,foe.y-u.y)),rg,state:u.state,ammo:u.ammo,seenByFoe:Math.round(S.clock-u.seen.us),foeVisible:Math.round(S.clock-foe.seen.gb),phase:S.phase}});
console.log('battle-map ambush',JSON.stringify(r1));
await p.screenshot({path:'/tmp/shots/amb_battle.png'});
// 2. the campaign map: hide an army, march an enemy column past it, fight it in 3D
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/index.html');await p.waitForTimeout(1500);
await p.click('#title [data-t="gc"]');await p.waitForTimeout(800);await p.click('[data-sk="1812"]');await p.waitForTimeout(300);await p.click('[data-p="gb"]');await p.waitForTimeout(2000);
const r2=await p.evaluate(()=>{const T=CAMP._test,st=CAMP._st();const a=st.armies.find(x=>x.f==='gb'&&T.canAmbush(x));T.selectA(a);
 return{army:a.n,at:a.at,canAmbush:T.canAmbush(a),button:!!document.querySelector('[data-x="amb"]')}});
console.log('campaign',JSON.stringify(r2));
await p.click('[data-x="amb"]');await p.waitForTimeout(400);await p.screenshot({path:'/tmp/shots/amb_panel.png'});
const r3=await p.evaluate(()=>{const st=CAMP._st(),a=st.armies.find(x=>x.amb!=null);return{inAmbush:!!a,panel:(document.querySelector('#gc').textContent.match(/Lying in ambush[^.]*\./)||[''])[0]}});console.log('after order',JSON.stringify(r3));
// an American column marches into the region
p.evaluate(()=>{const T=CAMP._test,st=CAMP._st(),a=st.armies.find(x=>x.amb!=null);Math.random=()=>.01;const col={id:st.nid++,f:'us',n:'Test column',title:'',at:a.at,from:a.at,u:[{t:'reg',n:'U.S. Infantry',s:1,v:0},{t:'mil',n:'Kentucky volunteers',s:1,v:0}],mp:0,path:[]};st.armies.push(col);window._amb=T.springAmbush(col,a.at)});
await p.waitForTimeout(1500);console.log('dialog',await p.evaluate(()=>document.querySelector('#gc .mbox')?.textContent.slice(0,200)));
await p.screenshot({path:'/tmp/shots/amb_dialog.png'});
await p.click('[data-k="field"]');await p.waitForTimeout(1500);const go=await p.$('[data-go]');if(go){await go.click();await p.waitForTimeout(2500)}
const r4=await p.evaluate(()=>{const S=TH.S;const gb=S.units.filter(u=>u.side==='gb'&&!u.s.gen),us=S.units.filter(u=>u.side==='us'&&!u.s.gen);const d=Math.min(...gb.map(g=>Math.min(...us.map(u=>Math.hypot(g.x-u.x,g.y-u.y)))));return{closest:Math.round(d),usMorale:Math.round(us.reduce((t,u)=>t+u.mo,0)/us.length),gbMorale:Math.round(gb.reduce((t,u)=>t+u.mo,0)/gb.length)}});
console.log('3D ambush field',JSON.stringify(r4));await p.screenshot({path:'/tmp/shots/amb_field.png'});
console.log('errors',errs.join(' | '));await b.close()})();
