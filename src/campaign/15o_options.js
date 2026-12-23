/* ---------------- settings: text size, colours that work for colour-blind players, spoken replies, keyboard control ----------------
Text size scales the panels, letters and buttons (not the map itself). The colour-blind setting swaps every nation's colour
for one from Paul Tol's palettes, chosen so that neighbours stay apart for the common kinds of colour blindness. */
const CBP=['#4477AA','#EE6677','#228833','#CCBB44','#66CCEE','#AA3377','#332288','#88CCEE','#44AA99','#117733','#999933','#DDCC77','#CC6677','#882255','#AA4499','#77AADD','#EE8866','#EEDD88','#FFAABB','#99DDFF','#44BB99','#BBCC33','#AAAA00','#BBBBBB','#EE7733','#0077BB','#33BBEE','#EE3377'];
const cbOn=()=>{try{return localStorage.getItem('gl_cb')==='1'}catch(e){return false}};
function applyCB(){const on=cbOn();let i=0;for(const f in F){if(F[f].col0==null)F[f].col0=F[f].col;F[f].col=on&&f!=='free'?CBP[i++%CBP.length]:F[f].col0}dirtyOver=true;need=true}
function showOptions(){if(!ov)return;const z=window.TW&&TW.uiz?TW.uiz():1,vox=(()=>{try{return localStorage.getItem('gl_vox')!=='0'}catch(e){return true}})();
 const row=(lab,k,opts,cur)=>`<div class="optr"><span>${lab}</span><div class="pick" role="group" aria-label="${lab}">${opts.map(([v,t])=>`<button class="ab${String(v)===String(cur)?' on':''}" aria-pressed="${String(v)===String(cur)}" data-o="${k}" data-v="${v}">${t}</button>`).join('')}</div></div>`;
 ov.hidden=false;ov.innerHTML=`<div class="mbox" style="width:min(620px,100%)"><h2>Settings</h2>
  ${row('Text size','z',[[1,'Normal'],[1.15,'Large'],[1.3,'Larger']],z)}
  ${row('Panels in your side\'s colours','skin',[['1','Yes'],['0','Navy for all']],window.TW&&TW.skinOn()?'1':'0')}
  ${row('Nation colours','cb',[['0','As painted'],['1','Colour-blind friendly']],cbOn()?'1':'0')}
  ${row('Follow enemy marches','fol',[['1','Camera follows them'],['0','Stay where I am']],followOn()?'1':'0')}
  ${row('Introduce my faction at the start of a campaign','intro',[['1','Yes'],['0','No']],introOn()?'1':'0')}
  ${row("The season's newspaper",'gaz',[['1','Every season'],['0','Off']],gazOn()?'1':'0')}
  ${row('Read aloud: the paper, speeches and advisor','read',[['0','Only when I press Hear'],['1','Always']],window.TW&&TW.readOn()?'1':'0')}
  ${row('Spoken replies in battle','vox',[['1','On'],['0','Off']],vox?'1':'0')}
  ${row('Sound','snd',[['0','Off'],['1','Sound'],['2','Sound and music']],window.AU&&AU.pref?AU.pref():0)}
  <h3>Keys on the campaign map</h3><p class="optk">T towns · F finances · N nation · R research · D diplomacy · A agents · H history · O settings · Tab next army · G next agent · U or Ctrl+Z undo the last march · [ and ] slide the side panels away · arrow keys move the map · + and − zoom · Shift+Enter end the season · Esc clear the selection · ? the full list</p>
  <div class="pick"><button data-o="close" class="ab">Close</button></div></div>`;
 ov.onclick=e=>{const b=e.target.closest('[data-o]');if(!b)return;const k=b.dataset.o,v=b.dataset.v;
  if(k==='close'){ov.onclick=null;ov.hidden=true;ov.innerHTML='';panel();return}
  if(k==='z'&&window.TW)TW.setUiz(+v);if(k==='cb'){try{localStorage.setItem('gl_cb',v)}catch(e){}applyCB()}if(k==='vox'){try{localStorage.setItem('gl_vox',v)}catch(e){}}if(k==='gaz'){try{localStorage.setItem('gl_gaz',v)}catch(e){}}if(k==='intro'){try{localStorage.setItem('gl_intro',v)}catch(e){}}if(k==='fol'){try{localStorage.setItem('gl_follow',v)}catch(e){}}if(k==='read'){try{localStorage.setItem('gl_read',v)}catch(e){}}if(k==='skin'){try{localStorage.setItem('gl_skin',v)}catch(e){}campSkin()}
  if(k==='snd'&&window.AU){AU.setPref(+v);const sb=root.querySelector('#gcsnd');if(sb)sb.textContent=sndLabel()}showOptions()}}
function campKeys(e){/* the campaign by keyboard */if(!root||root.hidden||busy||!ov.hidden||e.altKey)return;if(e.target.closest&&e.target.closest('input,textarea,select'))return;
 if(e.ctrlKey||e.metaKey){if((e.key==='z'||e.key==='Z')&&st){e.preventDefault();undoMove()}return}
 const k=e.key,click=id=>{const b=root.querySelector(id);if(b&&!b.disabled&&!b.hidden){e.preventDefault();b.click()}};
 if(k==='n'||k==='N')click('#gcnat');else if(k==='r'||k==='R')click('#gcres');else if(k==='d'||k==='D')click('#gcdip');else if(k==='a'||k==='A')click('#gcagt');else if(k==='o'||k==='O'){e.preventDefault();showOptions()}else if(k==='t'||k==='T'){e.preventDefault();showRealm('towns')}else if(k==='f'||k==='F'){e.preventDefault();showRealm('fin')}else if((k==='u'||k==='U')&&st){e.preventDefault();undoMove()}else if(k==='?'){e.preventDefault();showKeys()}else if(k==='['){e.preventDefault();ptToggle('l')}else if(k===']'){e.preventDefault();ptToggle('r')}
 else if((k==='h'||k==='H')&&typeof showHistory==='function'&&st&&st.hist&&st.hist.length){e.preventDefault();showHistory()}
 else if(k.startsWith('Arrow')){e.preventDefault();const s=90/cam.z;if(k==='ArrowLeft')cam.x-=s;if(k==='ArrowRight')cam.x+=s;if(k==='ArrowUp')cam.y-=s;if(k==='ArrowDown')cam.y+=s;clampCam();need=true}
 else if(k==='+'||k==='='){cam.z*=1.15;clampCam();need=true}else if(k==='-'||k==='_'){cam.z/=1.15;clampCam();need=true}}

/* gilt marks on a unit's card for what its nation's research has given it, and its battle honours */
const CUPN={acc:['aim','Better aim'],rg:['range','Longer range'],rl:['reload','Faster loading'],dm:['shot','Heavier shot'],mo:['drill','Steadier'],ml:['blade','Better in close fighting']};
function campUps(f,u){if(!window.TW||!TW.upIcon||!window.TH)return'';const s=TH.T[u.t];if(!s)return'';const k=s.gun?'art':s.horse?'cav':s.woods?'war':s.light?'light':s.inf?'inf':null,tm=k&&batMods(f)[k]||{};
 const m=Object.keys(tm).filter(q=>CUPN[q]&&(q==='mo'?tm[q]>0:q==='rl'?tm[q]<.999:tm[q]>1.001));if(u.h&&u.h.length)m.push('hon');if(!m.length)return'';
 const tip=m.map(q=>q==='hon'?'battle honours':CUPN[q][1]).join(', ');return`<span class="ups" title="${tip}">${m.slice(0,4).map(q=>TW.upIcon(q==='hon'?'hon':CUPN[q][0])).join('')}</span>`}
