/* ---------------- phones and small screens ----------------
On a phone held sideways the campaign map was crowded out by the header, footer, panels, overview map and message column.
When the screen is short or narrow (a phone, either way up) the campaign switches to a compact layout: one slim header row with
the nation's numbers and a menu button for the rest, a slim footer, a narrower panel with a close button, the advisor and the
overview map hidden until asked for from the menu, and smaller message icons. The same screen on a computer is unchanged. */
const MOBQ='(max-height:560px),(max-width:760px)';
const isMob=()=>!!(root&&root.classList.contains('mob'));
function mobLayout(){if(!root)return;const m=matchMedia(MOBQ).matches;if(m!==isMob()){root.classList.toggle('mob',m);if(!m)root.classList.remove('rpo','mmo','mnu');need=true}if(typeof conLayout==='function'&&(root.classList.contains('con')===m||!conHome))conLayout()}
function mobSetup(){
 if(!document.getElementById('mobcss')){const c=document.createElement('style');c.id='mobcss';c.textContent=`
#gc.mob{font-size:13px}
#gc.mob header{position:relative;flex-wrap:nowrap;gap:10px;padding:4px 8px;min-height:0}
#gc.mob header h1{font-size:18px;white-space:nowrap}#gc.mob header .s{display:none}
#gc.mob .res{gap:10px;flex-wrap:nowrap;overflow:hidden}#gc.mob .res span{font-size:10px}#gc.mob .res b{font-size:13px}#gc.mob .res>div:nth-child(n+5){display:none}
#gc .mobb{display:none}#gc.mob .mobb{display:inline-flex;align-items:center}
#gc.mob .hbs{display:none}
#gc.mob.mnu .hbs{display:flex;flex-direction:column;gap:4px;position:absolute;top:calc(100% + 4px);right:6px;z-index:30;background:#121915;border:1px solid #3a4a3e;border-radius:8px;padding:6px;box-shadow:0 10px 26px rgba(0,0,0,.5);max-height:calc(100vh - 60px);overflow:auto}
#gc.mob.mnu .hbs .hb{text-align:left;min-height:34px}
#gc.mob .hb{min-height:32px;padding:0 9px;font-size:13px}
#gc.mob footer{gap:6px;padding:4px 8px;flex-wrap:nowrap}#gc.mob #gclog{font-size:11px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#gc.mob aside{top:6px;max-height:calc(100% - 12px);padding:10px;border-radius:8px}
#gc.mob aside.lp{left:6px;width:min(270px,40%)}#gc.mob .mapw.hasq aside.lp{left:46px}
#gc.mob aside h2{font-size:19px}#gc.mob aside h3{font-size:16px;margin-top:8px}
#gc.mob .rp{display:none}#gc.mob.rpo .rp{display:block;right:6px;width:min(270px,40%);max-height:calc(100% - 12px)!important}
#gc.mob #gcmm{display:none}#gc.mob.mmo #gcmm{display:block;width:150px;height:92px;right:6px;bottom:6px}
#gc.mob .dq{left:6px;top:6px;gap:4px}#gc.mob .dqi{width:34px;height:34px;padding:6px}#gc.mob .dqi svg{width:20px;height:20px}#gc.mob .dqc{width:34px;font-size:9px}#gc.mob .dql{left:40px}
#gc.mob .views{bottom:6px;padding:3px 4px;max-width:min(420px,46%)}#gc.mob .views .vb button{min-height:26px;padding:0 7px;font-size:11px}#gc.mob .views .vl{display:none}
#gc.mob .modal{padding:6px}#gc.mob .mbox{max-height:calc(100% - 4px);overflow:auto}#gc.mob .stl{padding:12px 26px 12px 14px}#gc.mob .stl .kv b{font-size:16px}#gc.mob .stl .kv{min-width:70px}
#gc .lpx{display:none}#gc.mob .lpx{display:block;position:sticky;top:-10px;float:right;margin:-6px -6px 0 6px;width:34px;height:34px;border-radius:50%;border:1px solid #3a4a3e;background:#121915;color:#efe9da;font-size:20px;line-height:1;cursor:pointer;z-index:2}`;document.head.appendChild(c)}
 /* the menu button and the two things it can bring back */
 const hb=root.querySelector('.hbs'),hd=root.querySelector('header');
 const more=document.createElement('button');more.className='hb mobb';more.id='gcmore';more.textContent='Menu';more.setAttribute('aria-expanded','false');hd.appendChild(more);
 more.onclick=e=>{e.stopPropagation();const o=root.classList.toggle('mnu');more.setAttribute('aria-expanded',String(o))};
 const adv=document.createElement('button');adv.className='hb mobb';adv.id='gcadv';adv.textContent='Show advisor';hb.insertBefore(adv,hb.firstChild);
 adv.onclick=()=>{const o=root.classList.toggle('rpo');adv.textContent=o?'Hide advisor':'Show advisor'};
 const mmb=document.createElement('button');mmb.className='hb mobb';mmb.id='gcmmt';mmb.textContent='Show overview map';hb.insertBefore(mmb,adv.nextSibling);
 mmb.onclick=()=>{const o=root.classList.toggle('mmo');mmb.textContent=o?'Hide overview map':'Show overview map'};
 hb.addEventListener('click',e=>{if(e.target.closest('.hb')&&isMob()){root.classList.remove('mnu');more.setAttribute('aria-expanded','false')}});
 addEventListener('pointerdown',e=>{if(isMob()&&root.classList.contains('mnu')&&!e.target.closest('.hbs')&&e.target!==more){root.classList.remove('mnu');more.setAttribute('aria-expanded','false')}},true);
 /* a close button on the side panel, since a phone has no Escape key */
 const L=root.querySelector('#gcl');new MutationObserver(()=>{if(L.firstChild&&!L.querySelector('.lpx')){const b=document.createElement('button');b.className='lpx';b.title='Close';b.setAttribute('aria-label','Close');b.textContent='×';
  b.onclick=e=>{e.stopPropagation();sel=null;selS=null;if(typeof selG!=='undefined')selG=null;preview=null;panel();need=true};L.prepend(b)}}).observe(L,{childList:true});
 addEventListener('resize',mobLayout);addEventListener('orientationchange',()=>setTimeout(mobLayout,150));mobLayout()}
