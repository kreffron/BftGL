/* ---------- the console along the bottom of the campaign map, after Medieval II: the overview map on the left, whatever is selected in
   the middle as a row of unit cards, the panels as round buttons, and the hourglass that ends the season. Phones keep their own slim layout. */
let conHome=null;
function conLayout(){if(!root||!window.TW)return;const ft=root.querySelector('footer'),mm=root.querySelector('#gcmm'),hb=root.querySelector('.hbs'),mapw=root.querySelector('.mapw'),hd=root.querySelector('header');
 if(!conHome){conHome={mmNext:mm.nextSibling,hbNext:hb.nextSibling};
  const sl=document.createElement('div');sl.id='gcsel';sl.className='consel';ft.insertBefore(sl,ft.querySelector('#gcrep'));
  const IC={gcnat:'nation',gcrlm:'realm',gcres:'research',gcdip:'diplo',gcagt:'agents',gcsave:'save',gcsnd:'sound',gcenc:'book',gcfs:'fs',gcopt:'cog',gcmenu:'menu',gcrep:'report',gcnext:'next'};
  sl.addEventListener('keydown',e=>{const c=e.target.closest&&e.target.closest('[data-ucard]');if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();c.click()}});  conHome.ic=IC;sl.addEventListener('click',e=>{const uc=e.target.closest('[data-ucard]');if(uc&&sel&&canManage(sel)){const S=uSelOf(sel),i=+uc.dataset.ucard;S.has(i)?S.delete(i):S.add(i);panel();return}const c=e.target.closest('[data-con]');if(!c)return;const k=c.dataset.con;
   if(k==='army'&&sel){const a=sel;cam.x=armyPos(a)[0];cam.y=armyPos(a)[1];clampCam();need=true}else if(k==='town'&&selS){const b=root.querySelector('#gcl [data-set]');if(b)b.click()}})}
 const desk=!isMob();root.classList.toggle('con',desk);
 if(desk){if(mm.parentNode!==ft)ft.insertBefore(mm,ft.firstChild);if(hb.parentNode!==ft)ft.insertBefore(hb,ft.querySelector('#gcrep'));
  for(const b of root.querySelectorAll('.hbs .hb:not(.mobb),#gcrep,#gcnext')){if(!b.classList.contains('twr'))TW.roundBtn(b,conHome.ic[b.id]||'menu')}root.querySelector('#gcend').classList.add('conend')}
 else{if(mm.parentNode!==mapw)mapw.insertBefore(mm,root.querySelector('#gcm'));if(hb.parentNode!==hd)hd.insertBefore(hb,root.querySelector('#gcmore'));
  for(const b of root.querySelectorAll('.hb.twr')){b.classList.remove('twr')}root.querySelector('#gcend').classList.remove('conend')}
 conSel()}
function conSel(){const el=root&&root.querySelector('#gcsel');if(!el||!st||!root.classList.contains('con'))return;let h='';
 const cards=(f,us,a)=>us.map((u,ui)=>{const m=Math.round(MEN(u.t)*u.s),c=F[f].col,mg=a&&canManage(a),on=mg&&uSelOf(a).has(ui);return`<span class="card${u.s<.4?' hurt':''}${on?' on':''}${mg?' pick':''}" ${mg?`role="button" tabindex="0" aria-pressed="${on}" data-ucard="${ui}"`:'role="img"'} aria-label="${esc(u.n)}, ${m} men" title="${esc(u.n)} · ${m} men${u.v?' · '+'★'.repeat(u.v):''}"><span class="pt">${TW.unit(u.t,(F[f].coats||{})[u.t],c,52,76)}</span>${TW.chevrons(u.v)}<span class="tab" style="background:${c}"></span><span class="cnum">${m}</span></span>`}).join('');
 if(sel&&st.armies.includes(sel)){const a=sel;h=`<button class="conp" data-con="army" title="Find ${esc(a.n)}'s army on the map">${portrait(a.n,a.f,58,st.year)}</button><div class="conn"><b>${esc(a.n)}</b><span>${esc(F[a.f].short)} · ${menA(a)} men${a.f===st.player?` · ${Math.max(0,Math.round(a.mp))} of ${Math.round(mpOf(a))} miles left`:''}</span></div><div class="concards">${cards(a.f,a.u,a)}</div>`}
 else if(selS){const s=SI[selS],o=st.own[selS],f=F[o]||null;h=`<button class="conp town" data-con="town" title="Open the town">${TW.icon('town',34)}</button><div class="conn"><b>${esc(s.n)}</b><span>${f?esc(f.short):'Unheld'} · garrison ${st.gar[selS]||0}${st.siege[selS]?' · under siege':''}</span></div>`+
  (()=>{const here=st.armies.filter(a=>a.at===selS&&!inField(a));return here.length?`<div class="concards">${here.flatMap(a=>a.u.map(u=>[a.f,u])).slice(0,14).map(([ff,u])=>cards(ff,[u])).join('')}</div>`:`<p class="conh">No army in the town. Its garrison holds the walls.</p>`})()}
 else h=`<p class="conh">Select an army or a town to see its troops here.</p>`;
 if(el._h!==h){el._h=h;el.innerHTML=h}}
