/* ---------------- the tutorial: Brock's first seasons on the Niagara ----------------
A short guided start. The player is Upper Canada in autumn 1812, on Easy. A coach card walks through the map, a town,
recruiting, building, research, marching, a siege, diplomacy and ending the season. Each step waits for the player to
do the thing it asks; steps that only explain have a Next button. For the first five seasons nobody attacks the player. */
const TUT_TRUCE=6;
function tutOn(){return!!(st&&st.tut&&!st.tut.done)}
function tutTruce(){return tutOn()&&st.turn<TUT_TRUCE}
function tutMark(k){if(st&&st.tut){st.tut.seen=st.tut.seen||{};st.tut.seen[k]=1}}
function tutBrock(){return st.armies.find(a=>a.f===st.player&&a.tutB)||null}
function tutSetup(){/* clear the far bank so the first siege is a fair test, and mark Brock's army */
 const b=st.armies.find(a=>a.f==='gb'&&a.at==='ftgeorge'&&/Brock/.test(a.n+' '+(a.g&&a.g.n||'')))||st.armies.find(a=>a.f==='gb'&&a.at==='ftgeorge');if(b)b.tutB=1;
 for(const a of st.armies)if(a.at==='ftniagara'&&hostile(a.f,'gb'))a.at='batavia';
 st.tut={i:0,t0:st.turn,seen:{}}}
const TUT=[
 {t:'Welcome to the Niagara',d:()=>`It is autumn 1812. You command ${esc(F[st.player].name0)}, and General Brock holds Fort George at the mouth of the Niagara River. Across the water the Americans hold Fort Niagara.<br><br>Drag the map to move it, and scroll or pinch to zoom. The small map in the corner jumps anywhere you click${isMob()?' (on a small screen, Menu shows it)':''}.`,next:1,at:{sid:'ftgeorge'}},
 {t:'Your town',d:()=>`Click <b>Fort George</b>, the town marked on the map.`,at:{sid:'ftgeorge'},ok:()=>selS==='ftgeorge'},
 {t:'Train a unit',d:()=>`The panel on the left shows what Fort George earns and holds. Gold pays for everything; recruits (men) come from the land around your towns.<br><br>Under <b>Train troops</b>, choose a unit. It will join your army here in a season or two.`,at:{el:'#gcl'},ok:()=>st.train.some(q=>q.f===st.player),keep:()=>{if(selS!=='ftgeorge'&&!sel){selS='ftgeorge'}}},
 {t:'Build',d:()=>`Every settlement has people, and they grow each season. When there are enough, a bigger town hall raises it a level (village, town, city) and lets every other building rise higher.<br><br>Click <b>Buildings and taxes</b> and queue one building in Fort George. Buildings are built one after another; the screen also shows what drives growth, unrest and income, and sets the tax rate.`,at:{el:'#gcl'},ok:()=>st.bq.some(q=>q.f===st.player),keep:()=>{if(selS!=='ftgeorge'&&!sel){selS='ftgeorge'}}},
 {t:'Research',d:()=>`Research makes troops, towns and ships better over time. Open <b>Research</b> at the top and choose something.`,at:{el:'#gcres'},ok:()=>!!st.fac[st.player].res},
 {t:'Your army',d:()=>`Now the army. Click <b>Brock's army</b>, the figure standing beside Fort George.`,at:{army:1},ok:()=>sel&&sel===tutBrock()},
 {t:'Reading an army',d:()=>`The panel lists each unit and its strength, the general and his traits, and how far the army can march this season.<br><br><b>Supply</b> matters: an army far from friendly towns goes hungry, and winter is harder still.`,at:{el:'#gcl'},next:1},
 {t:'Marching across country',d:()=>`The shaded ground around the army is how far it can march this season. Roads are quickest; woods, hills and marsh slow it down.<br><br>Click a town to march there, or click <b>open ground</b> to stop anywhere: an army can wait in the woods, hold a road or meet the enemy in the field. Move the pointer over the map to see the route first; the dashed part is next season.<br><br>Enemy armies and towns have a zone around them that halts a march when you enter it.`,at:{army:1},next:1},
 {t:'March on Fort Niagara',d:()=>`With the army selected, click <b>Fort Niagara</b> across the river. Your men cross at once.<br><br>When they arrive you will be asked whether to <b>lay siege</b> or <b>storm</b> the fort. Storming stone walls is costly, so lay siege.`,at:{sid:'ftniagara'},ok:()=>{const b=tutBrock();return st.own.ftniagara===st.player||(b&&st.siege.ftniagara&&st.siege.ftniagara.by===b.id)}},
 {t:'The siege',d:()=>st.own.ftniagara===st.player?`Fort Niagara is yours already. Taking a town gives you its income and recruits, but its people may resent you at first: watch its unrest.`:`Fort Niagara is besieged. Each season the defenders weaken, and a stone fort falls in ${storesOf('ftniagara')} seasons unless an army comes to relieve it.<br><br>The army panel now has <b>Storm the walls</b>: the longer the siege, the more breached the walls.`,next:1},
 {t:'Diplomacy',d:()=>`War is only half of it. Open <b>Diplomacy</b> at the top.`,at:{el:'#gcdip'},ok:()=>st.tut.seen.dip},
 {t:'Friends and enemies',d:()=>`Each row is another nation. From here you can sign <b>trade agreements</b> (more income for both sides), offer <b>peace on terms</b> (gold, a town, or peace as things stand), and propose <b>alliances</b>.<br><br>Close the window when you are done.`,next:1},
 {t:'Agents',d:()=>`You also have an <b>envoy</b>, a <b>spy</b> and a <b>trader</b>. Select one on the map, or open <b>Agents</b> at the top to see them all, then move them like armies.<br><br>Envoys improve relations and carry offers, spies watch and stir up trouble, and traders earn gold in foreign towns. Foreign agents show on the map only when they come near your own people.`,at:{el:'#gcagt'},next:1},
 {t:'End the season',d:()=>`When you have given your orders, click <b>End season</b>. Everyone else moves, battles are fought, and the year turns.`,at:{el:'#gcend'},ok:()=>st.turn>st.tut.t0},
 {t:'A new season',d:()=>`Each season's news lines up as round icons down the left of the map: battles, reports, world events, agents' news. Click one to read it. A gold <b>decision</b> icon waits for your answer, and the season will not end until you give it.<br><br>The <b>Report</b> button at the bottom sums up the season. The <b>advisor</b> on the right points at the next thing that needs you: click any of its notes to jump there.`,at:{el:'#gcrp'},next:1},
 {t:'Finish the siege',d:()=>st.own.ftniagara===st.player?`Fort Niagara has fallen. Well done.`:`Take Fort Niagara: keep ending seasons until it starves, or select Brock's army and <b>Storm the walls</b>.<br><br>When you storm, or whenever armies meet, you choose to fight the battle yourself in 3D or to let it be decided for you. A battle in open country is fought on the ground where the armies met: the woods, river or lakeshore you see on the map.`,at:{sid:'ftniagara'},ok:()=>st.own.ftniagara===st.player,skipOk:()=>st.turn>=st.tut.t0+4},
 {t:'Your great aim',d:()=>`Every nation has a goal. Open <b>Nation</b> to see yours, how the war is won, and how you stand.`,at:{el:'#gcnat'},ok:()=>st.tut.seen.nat},
 {t:'Over to you',d:()=>`That is the whole of it: towns, armies, sieges, diplomacy and seasons. For the next few seasons the enemy will hold back while you find your feet.<br><br><b>Encyclopedia</b> at the top has a section on playing the campaign, and articles on every unit, nation, agent and technology. Good luck, General.`,next:1,last:1}];
let tutCard=null,tutTimer=0,tutLast=-1;
function tutStep(){return tutOn()?TUT[st.tut.i]:null}
function tutAdvance(){if(!tutOn())return;st.tut.i++;if(st.tut.i>=TUT.length){st.tut.done=1;tutClose()}else tutFocus();save();tutRender()}
function tutFocus(){const s=tutStep();if(!s||!s.at)return;if(s.at.sid){const p=POS[s.at.sid];cam.x=p[0];cam.y=p[1];cam.z=Math.max(cam.z,1.6);clampCam();need=true}else if(s.at.army){const a=tutBrock();if(a){const p=POS[a.at];cam.x=p[0];cam.y=p[1];cam.z=Math.max(cam.z,1.6);clampCam();need=true}}}
function tutClose(){if(tutCard){tutCard.remove();tutCard=null}clearInterval(tutTimer);tutTimer=0;root&&root.querySelectorAll('.tutglow').forEach(e=>e.classList.remove('tutglow'))}
function tutStart(){if(!root||!tutOn())return;if(!document.getElementById('tutcss')){const c=document.createElement('style');c.id='tutcss';c.textContent=`
#tutc{position:absolute;left:12px;bottom:12px;width:min(380px,calc(100% - 24px));z-index:8;background:#1d2620;border:1px solid #e9c98a;border-radius:10px;padding:12px 14px;box-shadow:0 12px 34px rgba(0,0,0,.55);color:#f2eee2;font-size:14px;line-height:1.45}
#tutc h4{margin:0 0 6px;font:400 22px/1.1 "EB Garamond",Georgia,serif;color:#f2e3b8}#tutc .tn{font-size:12px;color:#b9ad92;margin-bottom:4px}
#tutc .tb{display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px}#tutc .tb button.go{min-height:36px;padding:0 16px;border-radius:6px;border:0;background:#e9c98a;color:#1a1a14;font-weight:700;cursor:pointer}
#tutc .wait{font-size:12px;color:#e9c98a}
.tutglow{box-shadow:0 0 0 3px #f2c94c,0 0 18px 4px rgba(242,201,76,.75)!important;animation:tutp 1.2s ease-in-out infinite;position:relative;z-index:6}
@keyframes tutp{50%{box-shadow:0 0 0 3px #f2c94c,0 0 6px 1px rgba(242,201,76,.35)}}
#tutc{left:12px;top:12px;bottom:auto;transition:left .18s,top .18s}#tutc .th{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
#tutc .mn{border:0;background:none;color:#b9ad92;font-size:13px;cursor:pointer;padding:2px 4px;text-decoration:underline}
#tutc.min{width:auto;max-width:min(320px,calc(100% - 24px));padding:7px 12px;cursor:pointer}#tutc.min h4{font-size:17px;margin:0}#tutc.min .tn{margin:0}
#tutc.dock{position:fixed;left:8px!important;top:auto!important;bottom:5px;max-width:min(460px,52vw);padding:5px 12px;border-radius:7px;display:flex;gap:10px;align-items:baseline;transition:none}#tutc.dock h4{font-size:15px}
#gc.mob #tutc{width:min(300px,46%);padding:9px 11px;font-size:12.5px;line-height:1.38}#gc.mob #tutc h4{font-size:17px;margin-bottom:4px}#gc.mob #tutc .tb{margin-top:6px}#gc.mob #tutc .tb button.go{min-height:30px;padding:0 12px}`;document.head.appendChild(c)}
 if(!tutCard){tutCard=document.createElement('div');tutCard.id='tutc';root.querySelector('.mapw').appendChild(tutCard)}
 if(!tutTimer)tutTimer=setInterval(tutTick,400);tutLast=-1;tutFocus();tutRender()}
function tutTick(){if(!tutOn()||!root||root.hidden){if(!tutOn())tutClose();return}const s=tutStep();if(!s)return;tutPlace();
 if(s.keep&&!busy)s.keep();
 if(s.ok&&!busy&&(s.ok()||(s.skipOk&&s.skipOk()))){tutAdvance();panel();return}
 if(s.at&&(s.at.sid||s.at.army))need=true;
 if(tutLast!==st.tut.i)tutRender()}
let tutMin=false,tutUser=null,tutFull=[380,220];/* tutUser: the player opened or folded the card by hand for this step */
function tutPlace(){/* put the card where it covers least of what this step needs: the button it points at, an open window, the panels, the spot on the map */
 if(!tutCard)return;const W=root.querySelector('.mapw'),R=W.getBoundingClientRect(),cw=tutCard.offsetWidth,ch=tutCard.offsetHeight,s=tutStep(),obs=[],m=10;
 const add=(e,w)=>{if(!e||e.hidden||!e.offsetParent&&e!==W)return;const r=e.getBoundingClientRect();if(r.width&&r.height)obs.push([r.left-R.left,r.top-R.top,r.right-R.left,r.bottom-R.top,w])};
 if(s&&s.at&&s.at.el)add(root.querySelector(s.at.el),12);const mb=!ov.hidden&&ov.querySelector('.mbox');if(mb)add(mb,7);
 add(root.querySelector('#gcl'),3);add(root.querySelector('#gcrp'),1);add(root.querySelector('#gcdq'),1.5);add(root.querySelector('#gcmm'),1);add(root.querySelector('#gcview'),.5);
 if(s&&s.at&&(s.at.sid||s.at.army)){let p=null;if(s.at.sid)p=POS[s.at.sid];else{const a=tutBrock();if(a)p=armyPos(a)}if(p){const q=toScr(p[0],p[1]);obs.push([q[0]-R.left-60,q[1]-R.top-60,q[0]-R.left+60,q[1]-R.top+60,6])}}
 const X=[m,(R.width-cw)/2,R.width-cw-m],Y=[m,(R.height-ch)/2,R.height-ch-m],L=root.querySelector('#gcl');if(L&&!L.hidden){const r=L.getBoundingClientRect();X.push(r.right-R.left+m)}
 const dq=root.querySelector('#gcdq');if(dq&&!dq.hidden){const r=dq.getBoundingClientRect();if(r.width)X.push(r.right-R.left+m)}
 const cost=(x,y,w0,h0)=>{let c=0;for(const[a,b,c2,d,w]of obs){const ox=Math.max(0,Math.min(x+w0,c2)-Math.max(x,a)),oy=Math.max(0,Math.min(y+h0,d)-Math.max(y,b));c+=ox*oy*w}return c};
 const bestFor=(w0,h0,cur)=>{const Xs=X.map(x=>x===R.width-cw-m?R.width-w0-m:x===(R.width-cw)/2?(R.width-w0)/2:x),Ys=[m,(R.height-h0)/2,R.height-h0-m];let best=cur,bc=cur?cost(cur[0],cur[1],w0,h0)*.92:1e18;/* stay put unless somewhere is clearly better */
  for(const x of Xs)for(const y of Ys){const xx=clamp(x,m,Math.max(m,R.width-w0-m)),yy=clamp(y,m,Math.max(m,R.height-h0-m)),c=cost(xx,yy,w0,h0);if(c<bc-1){bc=c;best=[xx,yy]}}return[best,bc]};
 if(mb&&root.classList.contains('con')&&tutUser!==true){/* with the console along the bottom, an open window leaves the corner over the overview map free: the card waits there, whole */tutCard.classList.add('cdock');tutCard.classList.remove('dock');tutCard.style.left='';tutCard.style.top='';if(tutMin){tutMin=false;tutRender(true)}return}
 tutCard.classList.remove('cdock');tutCard.classList.toggle('dock',tutMin&&!!mb);if(tutMin&&mb){const want=tutUser!=null?tutUser:true;if(want!==tutMin){tutMin=want;tutRender(true)}return}/* folded while a window is open: it waits in the corner of the footer, over the season's news */
 if(!tutMin)tutFull=[cw,ch];const[best]=bestFor(cw,ch,[parseFloat(tutCard.style.left)||m,parseFloat(tutCard.style.top)||m]);
 tutCard.style.left=best[0]+'px';tutCard.style.top=best[1]+'px';tutCard.style.bottom='auto';
 /* with a window open and no clear spot for the whole card, fold it down to its title until the player opens it */
 const want=tutUser!=null?tutUser:!!(mb&&bestFor(tutFull[0],tutFull[1],null)[1]>tutFull[0]*tutFull[1]*.25);if(want!==tutMin){tutMin=want;tutRender(true)}}
const toScr=(x,y)=>{const r=cv.getBoundingClientRect();return[(x-cam.x)*cam.z+r.left+r.width/2,(y-cam.y)*cam.z+r.top+r.height/2]};
function tutRender(inPlace){if(!tutCard)return;const s=tutStep();if(!s){tutClose();return}if(tutLast!==st.tut.i){tutUser=null;tutMin=false}tutLast=st.tut.i;tutCard.classList.toggle('min',tutMin);
 if(tutMin){tutCard.innerHTML=`<div class="tn">Tutorial · step ${st.tut.i+1} of ${TUT.length} · tap to read</div><h4>${esc(s.t)}</h4>`;tutCard.onclick=()=>{tutUser=false;tutMin=false;tutRender()};}else{tutCard.onclick=null;
 tutCard.innerHTML=`<div class="th"><div class="tn">Tutorial · step ${st.tut.i+1} of ${TUT.length}</div><button class="mn" data-t="min" title="Fold the card down to its title">Fold</button></div><h4>${esc(s.t)}</h4><div>${s.d()}</div><div class="tb"><button class="lk" data-t="skip">${s.last?'':'Leave the tutorial'}</button>${s.next?`<button class="go" data-t="next">${s.last?'Finish':'Next'}</button>`:`<span class="wait">Waiting for you…</span>`}</div>`;
 const n=tutCard.querySelector('[data-t="next"]');if(n)n.onclick=()=>tutAdvance();
 const k=tutCard.querySelector('[data-t="skip"]');if(k&&!s.last)k.onclick=()=>{st.tut.done=1;tutClose();save();panel()};const fm=tutCard.querySelector('[data-t="min"]');if(fm)fm.onclick=e=>{e.stopPropagation();tutUser=true;tutMin=true;tutRender()}}
 root.querySelectorAll('.tutglow').forEach(e=>e.classList.remove('tutglow'));if(s.at&&s.at.el){const e=root.querySelector(s.at.el);if(e)e.classList.add('tutglow')}if(!inPlace)requestAnimationFrame(tutPlace)}
function tutDraw(){/* a pulsing ring on the map target */const s=tutStep();if(!s||!s.at)return;let p=null;
 if(s.at.sid)p=POS[s.at.sid];else if(s.at.army){const a=tutBrock();if(a){const q=armyPos(a);p=[q[0],q[1]-18*ks()]}}if(!p)return;
 const k=ks(),ph=(performance.now()%1200)/1200,r=(22+10*Math.sin(ph*Math.PI*2))*k;cx.save();cx.lineWidth=4*k;cx.strokeStyle=`rgba(242,201,76,${.55+.4*Math.sin(ph*Math.PI*2)})`;cx.beginPath();cx.arc(p[0],p[1],r,0,Math.PI*2);cx.stroke();cx.lineWidth=2*k;cx.strokeStyle='rgba(29,26,22,.8)';cx.beginPath();cx.arc(p[0],p[1],r+3*k,0,Math.PI*2);cx.stroke();cx.restore()}
function tutHold(a){/* during the truce, enemy armies stop short of anything of the player's */if(!tutTruce()||a.f===st.player||!hostile(a.f,st.player)||!a.path)return;
 const i=a.path.findIndex(s=>st.own[s.to]===st.player||armyAt(s.to).some(b=>b.f===st.player)||(st.siege[s.to]&&st.armies.some(b=>b.id===st.siege[s.to].by&&b.f===st.player)));if(i>=0)a.path=a.path.slice(0,i)}
