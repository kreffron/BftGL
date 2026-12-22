// The Total War-style batch: custom battles, the general's orders, the rated end screen, and the campaign stances,
// march range, prisoners and trait choice.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @'+(e.stack||'').split('\n')[1]));
const W=ms=>p.waitForTimeout(ms),URL='http://localhost:'+(process.env.PORT||8765)+'/index.html';
await p.goto(URL);await W(1500);await p.evaluate(()=>{(localStorage.clear(),localStorage.setItem('gl_intro','0'));localStorage.setItem('gl_snd','2')});await p.reload();await W(1500);
// 1. custom battle builder
await p.click('#title [data-t="custom"]');await W(500);await p.screenshot({path:'/tmp/shots/tw_custom.png'});
await p.selectOption('[data-cb="era"]','1862');await W(400);await p.selectOption('[data-cb="role"]','def');await W(200);await p.selectOption('[data-cb="a"]','csa');await W(300);
await p.click('[data-clear="a"]');await W(200);for(const u of ['reg','reg','zou','art','rif'])await p.click(`[data-add="a"][data-u="${u}"]`);
console.log('builder',await p.evaluate(()=>[document.querySelector('.cpts').textContent,[...document.querySelectorAll('.croster')].map(r=>r.children.length).join('/'),document.querySelector('[data-cb="a"]').value,document.querySelector('[data-cb="b"]').value].join(' | ')));
await p.screenshot({path:'/tmp/shots/tw_custom2.png'});
await p.click('[data-t="cgo"]');await W(1500);await p.screenshot({path:'/tmp/shots/tw_brief.png'});
console.log('brief',await p.evaluate(()=>document.querySelector('#ov .pan h2')?.textContent+' / '+document.querySelector('#ov .pan b')?.textContent));
await p.click('[data-go]');await W(2500);
// 2. the general's orders, then let the fight run to the end
const ab=await p.evaluate(()=>{TH.begin();for(let i=0;i<40;i++)TH.update(.5);const S=TH.S,ps=S.PS;return{gen:!!TH.abil.gen(ps),left:['rally','steady','volley'].map(k=>TH.abil.left(ps,k)),bar:!document.getElementById('gab').hidden}});
console.log('abilities',JSON.stringify(ab));
const used=await p.evaluate(()=>{const ps=TH.S.PS;return['rally','steady','volley'].map(k=>TH.abil.use(ps,k)).concat(TH.abil.left(ps,'rally')>0)});console.log('used',JSON.stringify(used));
await W(600);await p.screenshot({path:'/tmp/shots/tw_battle.png'});
await p.evaluate(()=>{TH.S.AI[TH.S.PS]=true;for(let i=0;i<3000&&TH.S.phase!=='over';i++)TH.update(.5)});await W(2500);
await p.screenshot({path:'/tmp/shots/tw_end.png'});
console.log('end',await p.evaluate(()=>[document.querySelector('.endp .rk')?.textContent,document.querySelector('.endp h2')?.textContent,document.querySelectorAll('.ut tbody tr').length,!!document.querySelector('[data-custom="again"]')].join(' | ')));
await p.click('[data-custom="edit"]');await W(500);console.log('back to builder',await p.evaluate(()=>!!document.querySelector('#title .cgrid')));
// 3. campaign: stances, range, prisoners, traits
await p.click('#title [data-t="home"]');await W(300);await p.click('#title [data-t="gc"]');await W(800);await p.click('[data-sk="1812"]');await W(300);await p.click('[data-p="gb"]');await W(2000);
const c1=await p.evaluate(()=>{const T=CAMP._test,st=CAMP._st(),a=st.armies.find(x=>x.f==='gb'&&x.n==='Brock')||st.armies.find(x=>x.f==='gb');T.selectA(a);const mp0=a.mp;
 return{army:a.n,mp0:Math.round(mp0),buttons:[...document.querySelectorAll('[data-x]')].map(b=>b.dataset.x+(b.disabled?'(off)':'')).join(' ')}});console.log('campaign',JSON.stringify(c1));
await p.screenshot({path:'/tmp/shots/tw_range.png'});
await p.click('[data-x="fm"]');await W(300);console.log('forced',await p.evaluate(()=>{const st=CAMP._st(),a=st.armies.find(x=>x.fm===st.turn);return a?Math.round(a.mp)+' '+(document.querySelector('#gc').textContent.match(/Forcing the march[^.]*\./)||[''])[0]:'none'}));
await p.click('[data-x="fm"]');await W(200);await p.click('[data-x="ent"]');await W(300);console.log('entrench',await p.evaluate(()=>{const st=CAMP._st(),a=st.armies.find(x=>x.ent!=null);return a?(document.querySelector('#gc').textContent.match(/Digging in[^.]*\./)||[''])[0]:'none'}));
// a promotion and a big win: the trait choice and the prisoners dialog
p.evaluate(()=>{const T=CAMP._test,st=CAMP._st(),a=st.armies.find(x=>x.ent!=null);delete a.ent;const g=a.g||{};a.g.xp=99;const foe={id:st.nid++,f:'us',n:'Test',title:'',at:a.at,from:a.at,u:[{t:'reg',n:'Regulars',s:1,v:0},{t:'mil',n:'Volunteers',s:1,v:0},{t:'mil',n:'Volunteers',s:1,v:0}],mp:0,path:[]};st.armies.push(foe);a.u.push({t:'line',n:'Extra',s:1,v:0},{t:'line',n:'Extra',s:1,v:0},{t:'line',n:'Extra',s:1,v:0});Math.random=(()=>{let s=3;return()=>(s=(s*16807)%2147483647)/2147483647})();T.battle(a,[foe],a.at,false)});
const seen=[];for(let i=0;i<20;i++){await W(800);const h=await p.evaluate(()=>{const m=document.querySelector('#gc .mbox h2');return m?m.textContent:null});if(h&&!seen.includes(h)){seen.push(h);await p.screenshot({path:`/tmp/shots/tw_dlg${seen.length}.png`})}
 if(h){const k=await p.evaluate(()=>{const bs=[...document.querySelectorAll('#gc .mbox [data-k]')];const b=bs.find(x=>x.dataset.k==='auto')||bs[0];b.click();return b.dataset.k});}else if(seen.length>=2)break}
console.log('dialogs',seen.join(' | '));console.log('log',await p.evaluate(()=>[...document.querySelectorAll('#gclog div,#gclog li')].slice(-5).map(x=>x.textContent).join(' / ')));
console.log('errors',errs.join(' | '));await b.close()})();
