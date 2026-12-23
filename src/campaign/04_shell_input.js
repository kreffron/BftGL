
/* ---------------- UI shell ---------------- */
function css(){if(document.getElementById('gc-css'))return;const s=document.createElement('style');s.id='gc-css';s.textContent=`
#gc{position:fixed;inset:0;z-index:60;background:#17201a;color:#efe9da;font:14px/1.4 "EB Garamond",Georgia,serif;display:grid;grid-template-rows:auto 1fr auto}
#gc[hidden]{display:none}#gc button{font:inherit;color:inherit;cursor:pointer}
#gc header{display:flex;align-items:center;gap:12px;padding:8px 16px;background:#121915;border-bottom:1px solid #2e3a31;flex-wrap:wrap}
#gc header h1{margin:0;font:400 26px/1 "EB Garamond",Georgia,serif}#gc header .s{font-size:12px;color:#a9b3a8}
#gc .res{display:flex;gap:14px;margin-inline-start:auto;flex-wrap:wrap}
.hbs{display:flex;gap:6px;flex-wrap:nowrap}#gc .res div{display:flex;flex-direction:column}#gc .res span{font-size:12px;color:#a9b3a8}#gc .res b{font-size:16px;font-variant-numeric:tabular-nums}
#gc .hb{min-height:38px;padding:0 11px;border-radius:6px;border:1px solid #3a4a3e;background:transparent}
#gc .gold{background:#c9a24a;color:#1b1a14;border-color:#c9a24a;font-weight:700}
#gc .mapw{position:relative;overflow:hidden}#gc canvas{display:block;width:100%;height:100%;touch-action:none}
#gc aside{position:absolute;top:12px;width:300px;max-height:calc(100% - 24px);overflow:auto;background:rgba(18,25,21,.95);border:1px solid #2e3a31;border-radius:10px;padding:14px}
#gc aside[hidden]{display:none}
#gc #gcmm{position:absolute;right:12px;bottom:10px;width:240px;height:147px;border:2px solid rgba(245,240,225,.8);border-radius:4px;box-shadow:0 4px 14px rgba(0,0,0,.45);cursor:pointer;z-index:4;background:#93adb4}
#gc .rp{max-height:calc(100% - 185px)!important}
@media(max-width:760px){#gc #gcmm{width:150px;height:92px}}#gc .lp{left:12px}#gc .rp{right:12px}
#gc aside h2{margin:0;font:400 23px/1.1 "EB Garamond",Georgia,serif}#gc aside h3{margin:12px 0 4px;font:400 18px/1.1 "EB Garamond",Georgia,serif}
#gc .mut{color:#a9b3a8;font-size:12px}#gc .grow{display:grid;grid-template-columns:minmax(0,1fr) 54px 64px;gap:8px;align-items:center;margin:4px 0;font-size:13px}.bld{margin:4px 0;padding:6px 0 2px;border-top:1px solid rgba(255,255,255,.08)}.bld .ab{width:100%;margin-top:4px;font-size:12px;text-align:left}
#gc .gbar{display:block;height:6px;background:#2e3a31;border-radius:3px;overflow:hidden;padding:0;border:0;min-height:0}#gc .gbar i{display:block;height:100%}
#gc .grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:8px}
#gc .ab{min-height:38px;border-radius:6px;border:1px solid #3a4a3e;background:transparent;padding:0 8px;font-size:13px}#gc .ab:disabled{opacity:.4;cursor:default}
#gc .lake{margin:6px 0}
.views{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);background:rgba(18,22,16,.86);border:1px solid #3a4a3e;border-radius:8px;padding:5px 6px;z-index:3;text-align:center;max-width:min(560px,60%)}
.views .vb{display:flex;gap:3px;justify-content:center;flex-wrap:wrap}.views .vb button{min-height:30px;padding:0 10px;border-radius:5px;border:1px solid transparent;background:transparent;color:#d8d2c0;cursor:pointer;font-size:13px}.views .vb button.on{background:#e9c98a;color:#1a1a14}
.views .vl{font-size:12px;color:#b9b2a0;margin-top:3px}.views .vl i{display:inline-block;width:10px;height:10px;border-radius:2px;margin:0 3px 0 8px;vertical-align:-1px}
.slot{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid #33302a}.slot .sb{display:flex;gap:6px;flex-wrap:wrap}.slot .ab{min-height:34px;padding:2px 10px}
.guide{background:rgba(233,201,138,.08);border:1px solid rgba(233,201,138,.35);border-radius:8px;padding:8px 10px;margin-bottom:8px}
.gstep{font-size:13px;padding:1px 0;color:#cfc6b0}.gstep.ok{color:#8fae7a;text-decoration:line-through}.gstep.nx{color:#f2e3b8;font-weight:600}
.lk{background:none;border:0;color:#b9ad92;text-decoration:underline;cursor:pointer;font-size:12px;padding:2px}
.adv{display:block;width:100%;text-align:left;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-left:3px solid #e9c98a;color:#f2eee2;border-radius:6px;padding:6px 8px;margin:4px 0;font-size:13px;cursor:pointer;line-height:1.35}
.adv:hover{background:rgba(255,255,255,.1)}#gc .lake .gbar{height:8px;display:flex;margin-top:3px}#gc .lake .gbar i{height:100%}
#gc footer{display:flex;align-items:center;gap:12px;padding:8px 16px;background:#121915;border-top:1px solid #2e3a31;flex-wrap:wrap}
#gc #gclog{flex:1;font-size:13px;color:#c9c2b0;min-width:200px}
#gc .modal{position:absolute;inset:0;display:grid;place-items:center;background:rgba(8,12,9,.55);z-index:7;padding:16px}#gc .modal[hidden]{display:none}
#gc .mbox{--ink:#24201a;--mut:#6b5f4d;--rule:#cdbf9f;--acc:#6e2a1f;width:min(560px,100%);background:#ece5d3;color:var(--ink);border:1px solid #b9ab8c;border-radius:3px;padding:22px 28px 20px;max-height:calc(100% - 20px);overflow:auto;box-shadow:0 18px 40px rgba(0,0,0,.45)}
#gc .mbox h2{margin:0 0 8px;font:400 30px/1.08 "EB Garamond",Georgia,serif}#gc .mbox p{margin:0 0 8px}#gc .mbox h3{font:400 19px "EB Garamond",Georgia,serif;margin:14px 0 6px}#gc .mbox h4{margin:12px 0 4px}
#gc .mbox .mut{color:var(--mut)}#gc .mbox .gk{margin:0;font-size:13px;color:var(--mut)}#gc .mbox .won{color:var(--ink)}#gc .mbox .lost{color:var(--acc)}#gc .mbox a{color:var(--ink)}#gc .mbox b,#gc .mbox strong{color:inherit}
#gc .mbox table{border-collapse:collapse;font-variant-numeric:tabular-nums}#gc .mbox td,#gc .mbox th{border-bottom:1px solid var(--rule)}#gc .mbox th{color:var(--mut);font-weight:600}#gc .mbox .lst{width:100%;font-size:14px}#gc .mbox .lst td{padding:4px 6px}
#gc .mbox input,#gc .mbox select,#gc .mbox textarea{font:14px "EB Garamond",Georgia,serif;background:#f6f1e4!important;border:1px solid #8f8166!important;border-radius:3px;color:var(--ink)!important}#gc .mbox input[type=checkbox],#gc .mbox input[type=radio]{accent-color:var(--ink)}
#gc .mbox .slot{border-bottom:1px solid var(--rule);padding:9px 0}
#gc .mbox .ab,#gc .mbox .pick button{font:600 14px "EB Garamond",Georgia,serif;color:var(--ink);background:transparent;border:1px solid #8f8166;border-radius:3px;min-height:40px;padding:8px 14px}
#gc .mbox .ab{text-align:center}#gc .mbox .ab:disabled{opacity:.45}
#gc .mbox .ab:hover:not(:disabled),#gc .mbox .pick button:hover{background:rgba(36,32,26,.07)}#gc .mbox button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
#gc .mbox .pick{display:grid;gap:6px;margin-top:14px}#gc .mbox .pick button{text-align:left;min-height:48px}#gc .mbox .pick small{display:block;color:var(--mut);font-weight:400;margin-top:2px}
#gc .mbox.ppr{padding:24px 30px 20px}#gc .mbox.ppr h2{font-size:32px}
#gc .mbox.ppr .pick{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;border-top:1px solid var(--rule);padding-top:14px;margin-top:16px}#gc .mbox.ppr .pick button{min-height:40px}
#gc .mbox.ppr .pick button:last-child{background:var(--ink);color:#ece5d3;border-color:var(--ink)}#gc .mbox.ppr .pick button:last-child small{color:#cfc6b0}
#gc .mbox.ppr.car{width:min(640px,100%)}
/* the column of messages down the left of the map */
#gc .dq{position:absolute;left:10px;top:12px;z-index:4;list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;max-height:calc(100% - 24px);overflow:visible}
#gc .dqi{position:relative;display:block;width:44px;height:44px;padding:9px;background:#ece5d3;color:#24201a;border:1px solid #8f8166;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,.35);cursor:pointer}
#gc .dqi svg{width:24px;height:24px;display:block}#gc .dqi:hover,#gc .dqi:focus-visible{background:#f6f1e4;outline:none}
#gc .dqi.new::after{content:"";position:absolute;right:-2px;top:-2px;width:11px;height:11px;border-radius:50%;background:#6e2a1f;border:2px solid #ece5d3}
#gc .dqi:not(.new){opacity:.72}
#gc .dqi.k-world{background:#24201a;color:#ece5d3;border-color:#24201a}#gc .dqi.k-world:hover{background:#3a332a}
#gc .dqi.pend{border:2px solid #6e2a1f;padding:8px;color:#6e2a1f}
@media(prefers-reduced-motion:no-preference){#gc .dqi.pend{animation:dqp 1.6s ease-in-out infinite}@keyframes dqp{50%{box-shadow:0 0 0 4px rgba(110,42,31,.35),0 2px 6px rgba(0,0,0,.35)}}}
#gc .dql{display:none;position:absolute;left:52px;top:50%;transform:translateY(-50%);white-space:nowrap;max-width:340px;overflow:hidden;text-overflow:ellipsis;background:#ece5d3;color:#24201a;border:1px solid #8f8166;border-radius:3px;padding:5px 9px;font:13px/1.3 "EB Garamond",Georgia,serif;text-align:left;box-shadow:0 2px 6px rgba(0,0,0,.35);pointer-events:none}
#gc .dql b{display:block;font-size:11px;font-weight:600;color:#6b5f4d}
#gc .dqi:hover .dql,#gc .dqi:focus-visible .dql{display:block}
#gc .dqc{width:44px;font:600 10px/1.15 "EB Garamond",Georgia,serif;color:#ece5d3;background:rgba(20,26,22,.8);border:1px solid rgba(236,229,211,.35);border-radius:22px;padding:4px 2px;cursor:pointer}
#gc .mapw.hasq .lp{left:66px}
#gc .mbox{position:relative}
#gc .stl{padding:18px 30px 18px 22px}
#gc .stl h3{margin:14px 0 6px}
#gc .stl .kv{display:flex;flex-direction:column;align-items:flex-end;min-width:96px;font-size:12px;color:var(--mut)}
#gc .stl .kv b{font:600 20px "EB Garamond",Georgia,serif;color:var(--ink);font-variant-numeric:tabular-nums}
#gc .stl .taxr{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:12px 0 2px;padding:8px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)}
#gc .stl .taxr>span:first-child{font-weight:600;margin-right:4px}
#gc .stl .taxr .ab{padding:5px 10px;min-width:0}
#gc .stl .taxr .ab.on{background:#3d5a80;color:#f4efe2;border-color:#2c4566}
#gc .stl .stg{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:22px}
@media (max-width:820px){#gc .stl .stg{grid-template-columns:1fr}}
#gc .stl .sch{display:grid;grid-template-columns:minmax(0,1fr) 190px;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid var(--rule)}
#gc .stl .sch .ab{width:100%;text-align:left;font-size:13px;line-height:1.3}
#gc .stl .pp{margin-left:8px;display:inline-flex;gap:3px;vertical-align:middle}
#gc .stl .pp i{width:9px;height:9px;border-radius:50%;border:1px solid #8f8166;display:inline-block}
#gc .stl .pp i.on{background:#3d5a80;border-color:#2c4566}
#gc .stl .pp i.q{background:#c9b98f}
#gc .stl .pp i.lk{border-style:dotted;opacity:.55}
#gc .stl .brk{width:100%;font-size:13px}
#gc .stl .brk td{padding:2px 0}
#gc .stl .brk td:last-child{text-align:right;white-space:nowrap}
#gc .stl .brk .tot td{border-top:1px solid var(--rule);font-weight:600;padding-top:4px}
#gc .stl .bq{margin:0;padding-left:20px;font-size:14px}
#gc .stl .bq li{margin:3px 0}
#gc .stl .xq{border:0;background:none;color:var(--acc);font-size:16px;cursor:pointer;padding:0 4px}
#gc .fbc{position:absolute;z-index:7;max-width:280px;background:#ece5d3;color:#24201a;border:1px solid #b9ab8c;border-radius:3px;padding:8px 11px;font-size:13px;line-height:1.4;box-shadow:0 8px 22px rgba(0,0,0,.4);pointer-events:none}#gc .mbox .mx{position:sticky;top:0;float:right;margin:-12px -16px 0 8px;width:34px;height:34px;font:400 24px/1 "EB Garamond",Georgia,serif;color:#24201a;background:transparent;border:0;border-radius:3px;cursor:pointer;z-index:2}
#gc .mbox .mx:hover{background:rgba(36,32,26,.08)}#gc .mbox .mx:focus-visible{outline:2px solid #6e2a1f}
#gc .mbox.msg{width:min(600px,100%)}#gc .mbox .rl{display:flex;justify-content:space-between;gap:12px;padding:6px 4px;margin:0;border-bottom:1px solid var(--rule);font-size:14.5px;line-height:1.4}
#gc .mbox .rl.go{cursor:pointer}#gc .mbox .rl.go:hover{background:rgba(36,32,26,.06)}#gc .mbox .rl .mut{font-size:12px;white-space:nowrap;align-self:center}
#gc .agtr{font-size:12px;padding:1px 7px;border-radius:9px;background:#2f3b2a;border:1px solid #5a5040;cursor:help}#gc .agtr.bad{background:#4a3328}
#gc .mbox .chose{font-weight:600;border-top:1px solid var(--rule);padding-top:8px;margin-top:10px}
#gc .mbox .later{margin:10px 0 0;font-size:13px}#gc .mbox .lnk{font:600 13px "EB Garamond",Georgia,serif;background:none;border:0;padding:0;color:var(--ink);text-decoration:underline;cursor:pointer;margin-right:6px}
#gc .mbox .gold{background:var(--ink);color:#ece5d3;border-color:var(--ink)}#gc .mbox .gbar{background:rgba(36,32,26,.13)}#gc .mbox [style*="background:#2a2618"]{background:rgba(36,32,26,.07)!important}#gc .mbox [style*="background:#2f4a2a"]{background:rgba(63,91,43,.16)!important}#gc .mbox [style*="background:#3a2d24"]{background:transparent!important}#gc .mbox [style*="border:1px solid #5a5040"]{border-color:#8f8166!important}#gc .mbox [style*="background:rgba(255,255,255"]{background:rgba(36,32,26,.05)!important}
/* text coloured for the old dark boxes, mapped to ink on paper */
#gc .mbox [style*="color:#e9c98a"],#gc .mbox [style*="color:#f0d9a0"],#gc .mbox [style*="color:#f2e3b8"],#gc .mbox [style*="color:#f2eee2"],#gc .mbox [style*="color:#efe9da"],#gc .mbox [style*="color:#ece5d3"]{color:var(--ink)!important}
#gc .mbox [style*="color:#8fd07a"],#gc .mbox [style*="color:#9cc48a"],#gc .mbox [style*="color:#8fae7a"]{color:#3f5b2b!important}
#gc .mbox [style*="color:#e08a6a"],#gc .mbox [style*="color:#e07a6a"],#gc .mbox [style*="color:#e9967f"],#gc .mbox [style*="color:#e2553a"]{color:var(--acc)!important}
#gc .mbox [style*="color:#9cc0d8"]{color:#2d4a64!important}#gc .mbox [style*="color:#c9a24a"],#gc .mbox [style*="color:#b88a2e"],#gc .mbox [style*="color:#e0b866"]{color:#6f5216!important}
#gc .mbox [style*="color:#a9b3a8"],#gc .mbox [style*="color:#c9c2b0"],#gc .mbox [style*="color:#b9ad92"],#gc .mbox [style*="color:#b9b2a0"],#gc .mbox [style*="color:#cfc6b0"],#gc .mbox [style*="color:#d8d2c0"],#gc .mbox [style*="color:#8f8a78"]{color:var(--mut)!important}
#gc .tag{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px;vertical-align:-1px}
@media(max-width:760px){#gc aside{width:min(300px,calc(100% - 24px))}#gc aside.lp{width:min(340px,calc(100% - 24px))}#gc .rp{display:none}}`;document.head.appendChild(s)}
function shell(){css();root=document.createElement('div');root.id='gc';root.hidden=true;root.innerHTML=`
<header><div><h1 id="gct">Autumn 1812</h1><div class="s" id="gcs"></div></div>
<div class="res" id="gcr"></div><div class="hbs"><button class="hb" id="gcnat">Nation</button><button class="hb" id="gcrlm" title="All your towns, and where the money goes (T, F)">Realm</button><button class="hb" id="gcres">Research</button><button class="hb" id="gcdip">Diplomacy</button><button class="hb" id="gcagt" title="Your envoys, spies and traders (G)">Agents</button><button class="hb" id="gcsave">Saves</button><button class="hb" id="gcsnd" title="Silent, sound, or sound and music">Silent</button><button class="hb" id="gcenc" title="Units, nations, technologies, battles and events">Encyclopedia</button><button class="hb fsb" id="gcfs">Full screen</button><button class="hb" id="gcopt" title="Text size, colours, sound and keys (O)">Settings</button><button class="hb" id="gcmenu">Menu</button></div></header>
<div class="mapw"><canvas id="gccv"></canvas><aside class="lp" id="gcl" hidden></aside><aside class="rp" id="gcrp"></aside><div class="views" id="gcview"></div><ol class="dq" id="gcdq" hidden aria-label="Messages this turn"></ol><canvas id="gcmm" width="300" height="183" aria-label="Overview map: click to move there"></canvas><div class="modal" id="gcm" hidden></div></div>
<footer><div id="gclog"></div><button class="hb" id="gcrep" title="The season's newspaper and report">News</button><button class="hb" id="gcnext">Next army</button><button class="hb gold" id="gcend">End season</button></footer>`;
 document.body.appendChild(root);cv=root.querySelector('#gccv');mmCv=root.querySelector('#gcmm');{const go=e=>{const r=mmCv.getBoundingClientRect();cam.x=(e.clientX-r.left)/r.width*D.W;cam.y=(e.clientY-r.top)/r.height*D.H;clampCam();need=true;mmT=0};let dn=false;mmCv.addEventListener('pointerdown',e=>{dn=true;go(e)});mmCv.addEventListener('pointermove',e=>{if(dn)go(e)});addEventListener('pointerup',()=>{dn=false})}cx=cv.getContext('2d');ov=root.querySelector('#gcm');wireQ();mobSetup();
 /* anything that can be closed closes with Esc, a click outside it, or the cross in its corner */
 ov.addEventListener('click',e=>{if(e.target===ov){const b=ovDismissBtn();if(b)b.click()}});new MutationObserver(ovDecorate).observe(ov,{childList:true});
 addEventListener('keydown',e=>{if(e.key!=='Escape'||!root||root.hidden||!ov||ov.hidden)return;const b=ovDismissBtn();if(b){e.preventDefault();e.stopPropagation();b.click()}},true);
 overCv=document.createElement('canvas');
 /* the painted map: the lighter picture first so the map shows at once, then the sharp one swapped in once it has arrived */
 baseImg=new Image();baseImg.onload=()=>{need=true;dirtyOver=true;if(!(()=>{try{return localStorage.getItem('gl_q')==='low'}catch(e){return false}})()&&!/_hi\.jpg$/.test(baseImg.src)){const hi=new Image();hi.onload=()=>{baseImg=hi;need=true;dirtyOver=true};hi.src='game_base_hi.jpg'}};baseImg.src='game_base.jpg';
 provImg=new Image();provImg.onload=()=>{overCv.width=provImg.width;overCv.height=provImg.height;const t=document.createElement('canvas');t.width=provImg.width;t.height=provImg.height;const c=t.getContext('2d');c.drawImage(provImg,0,0);provData=c.getImageData(0,0,t.width,t.height);dirtyOver=true;need=true};provImg.src='provmap.png';
 root.querySelector('#gcend').onclick=()=>{if(!busy)endTurn()};
 root.querySelector('#gcnext').onclick=nextArmy;root.querySelector('#gcrep').onclick=()=>{if(st&&!busy&&st.rep){if(gazOn())showGazette();else showReport()}};root.querySelector('#gcsnd').onclick=sndCycle;root.querySelector('#gcsnd').textContent=sndLabel();
 root.querySelector('#gcenc').onclick=()=>{if(window.GL&&GL.enc)GL.enc()};{const fb=root.querySelector('#gcfs');if(window.GL&&GL.fsCan&&GL.fsCan()){fb.onclick=()=>GL.fs();fb.textContent=GL.fsOn()?'Exit full screen':'Full screen'}else fb.hidden=true}root.querySelector('#gcmenu').onclick=()=>{close();window.GL&&window.GL.menu()};{const ob=root.querySelector('#gcopt');if(ob)ob.onclick=()=>{if(!busy)showOptions()}}if(typeof applyCB==='function')applyCB();
 root.querySelector('#gcres').onclick=()=>{if(st&&!busy)showResearch()};root.querySelector('#gcagt').onclick=()=>{if(st&&!busy)showAgents()};root.querySelector('#gcnat').onclick=()=>{if(st&&!busy)showNation()};root.querySelector('#gcrlm').onclick=()=>{if(st&&!busy)showRealm('towns')};{const r=root.querySelector('#gcr');r.title='Finances: where the money comes from and goes (F)';r.style.cursor='pointer';r.onclick=()=>{if(st&&!busy)showRealm('fin')}}root.querySelector('#gcsave').onclick=()=>{if(st&&!busy)showSaves(false)};root.querySelector('#gcdip').onclick=()=>{if(st&&!busy)showDiplomacy()};
 input()}

/* ---------------- camera and input ---------------- */
let drag=null,pinch=null;
function toMap(px,py){const r=cv.getBoundingClientRect();return[(px-r.left)/cam.z+cam.x-r.width/2/cam.z,(py-r.top)/cam.z+cam.y-r.height/2/cam.z]}
const zMin=()=>{const r=cv.getBoundingClientRect();return clamp(r.width/(D.W*.6),.3,1.1)},ZMAX=3.2;
function clampCam(){cam.z=clamp(cam.z,zMin(),ZMAX);const r=cv.getBoundingClientRect(),hw=r.width/2/cam.z,hh=r.height/2/cam.z;cam.x=clamp(cam.x,Math.min(hw,D.W/2),Math.max(D.W-hw,D.W/2));cam.y=clamp(cam.y,Math.min(hh,D.H/2),Math.max(D.H-hh,D.H/2))}
function input(){
 for(const ev of['pointerdown','pointermove','pointerup','wheel','touchmove'])cv.addEventListener(ev,()=>{need=true},{passive:true});
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,moved:false,btn:e.button}});
 cv.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6)drag.moved=true;if(drag.moved){cam.x=drag.cx-dx/cam.z;cam.y=drag.cy-dy/cam.z;clampCam()}}
  else{const[mx,my]=toMap(e.clientX,e.clientY);const n=nodeAt(mx,my),ha=armyHit(mx,my);if(ha!==hoverA){hoverA=ha;need=true}if(selG&&!sel&&selG.f===st.player&&!busy){const goal=n?{k:'t',id:n}:{k:'p',x:mx,y:my},gk=n?'t'+n:'p'+Math.round(mx/12)+'|'+Math.round(my/12);if(gk!==agPrevK){agPrevK=gk;agPrev=n===selG.at&&!selG.fld?null:agFieldRoute(selG,goal);need=true}}else if(agPrev){agPrev=null;agPrevK=''}
  if(sel&&sel.f===st.player&&!busy){/* the route the army would take: to a town, an enemy army or open country */const goal=ha&&hostile(sel.f,ha.f)?(ha.fld?{k:'a',id:ha.id}:{k:'t',id:ha.at}):n?{k:'t',id:n}:{k:'p',x:mx,y:my},gk=goal.k==='p'?'p'+Math.round(mx/12)+'|'+Math.round(my/12):goal.k+(goal.id);if(gk!==hoverG){hoverG=gk;preview=n===sel.at&&!inField(sel)?null:fieldPreview(sel,goal);need=true}}else if(n!==hoverN){preview=null}if(n!==hoverN)hoverN=n;const fm=!n&&!ha?fbHit(mx,my):null,tt=fm?fbText(fm):n&&!ha?nodeTitle(n):'';if(cv.title!==tt)cv.title=tt;cv.style.cursor=n||ha||fm?'pointer':'grab'}});
 cv.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||d.moved||busy)return;const[mx,my]=toMap(e.clientX,e.clientY);click(mx,my,d.btn===2)});
 cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('wheel',e=>{e.preventDefault();const[mx,my]=toMap(e.clientX,e.clientY),k=Math.exp(-e.deltaY*.0015),z=clamp(cam.z*k,zMin(),ZMAX);cam.x=mx-(mx-cam.x)*cam.z/z;cam.y=my-(my-cam.y)*cam.z/z;cam.z=z;clampCam()},{passive:false});
 const tp={};cv.addEventListener('touchstart',e=>{if(e.touches.length===2){const[a,b]=e.touches;pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),z:cam.z};drag=null}},{passive:true});
 cv.addEventListener('touchmove',e=>{if(pinch&&e.touches.length===2){const[a,b]=e.touches;cam.z=clamp(pinch.z*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/pinch.d,zMin(),ZMAX);clampCam()}},{passive:true});
 cv.addEventListener('touchend',()=>{pinch=null},{passive:true});
 addEventListener('keydown',e=>{if(typeof campKeys==='function')campKeys(e)});
 addEventListener('keydown',e=>{if(root.hidden||busy||!ov.hidden)return;if(e.key==='Enter'&&e.shiftKey)endTurn();else if(e.key==='Tab'){e.preventDefault();nextArmy()}else if((e.key==='g'||e.key==='G')&&!e.ctrlKey&&!e.metaKey){nextAgent()}else if(e.key==='Escape'){sel=null;selS=null;preview=null;panel()}})}
function nodeAt(x,y){let b=null,bd=Math.max(16,30/cam.z);for(const s of D.S){const d=Math.hypot(POS[s.id][0]-x,POS[s.id][1]-y-8*ks());if(d<bd){bd=d;b=s.id}}return b}
/* several of one side's armies in one town are drawn as one piece with a count; clicking the piece again takes the next */
function stackOf(a){if(!a||inField(a)||!a.at)return[a];return armyAt(a.at).filter(b=>b.f===a.f&&!inField(b))}
function stackLead(a){const S=stackOf(a);if(S.length<2)return a;if(S.includes(sel))return sel;return S.reduce((p,q)=>powerA(q)>powerA(p)?q:p)}
const stackHidden=a=>stackLead(a)!==a;
function armyPos(a){const k=ks();if(inField(a)){/* in the open: where it stands, nudged apart from others on the same spot */const near=st.armies.filter(b=>b.fld&&Math.abs(b.x-a.x)<10&&Math.abs(b.y-a.y)<10),i=near.indexOf(a);return[a.x+(i>0?i*22*k:0),a.y]}const here=armyAt(a.at).filter(b=>!stackHidden(b)&&armyShown(b)),i=Math.max(0,here.indexOf(stackLead(a))),p=POS[a.at];return[p[0]+(24+i*26)*k,p[1]+8*k]}
function armyHit(x,y){const k=ks();for(const a of st.armies){if(stackHidden(a)||!armyShown(a))continue;const[ax,ay]=armyPos(a);if(Math.abs(x-ax)<14*k&&y<ay+6*k&&y>ay-46*k)return a}return null}
function click(x,y,right){fbHide();if(!right&&!sel&&!selG&&!nodeAt(x,y)&&!armyHit(x,y)&&!agHit(x,y)){const m=fbHit(x,y);if(m){const r=cv.getBoundingClientRect();fbShow(m,(x-cam.x)*cam.z+r.left+r.width/2,(y-cam.y)*cam.z+r.top+r.height/2);return}}const g=right?null:agHit(x,y);if(g){selG=g;sel=null;selS=null;preview=null;panel();return}const a=armyHit(x,y);
 if(a&&sel&&sel.f===st.player&&a!==sel&&hostile(sel.f,a.f)&&!busy){/* attack an enemy army */if(!a.fld&&a.at){order(sel,a.at);return}order(sel,{k:'a',id:a.id});return}
 if(!right&&a){const S=stackOf(a);sel=a===sel&&S.length>1?S[(S.indexOf(a)+1)%S.length]:a;selS=null;selG=null;preview=null;panel();return}
 const n=nodeAt(x,y);
 if(n&&selG&&selG.f===st.player&&!sel){if(n===selG.at&&!selG.fld){selS=n;selG=null;panel();return}agOrder(selG,n);return}
 if(!n&&selG&&selG.f===st.player&&!sel&&!busy&&gridInit().P[gridInit().cellOf(x,y)]!==255){agOrder(selG,{k:'p',x,y});return}
 if(n&&sel&&sel.f===st.player){if(n===sel.at&&!inField(sel)){selS=n;panel();return}order(sel,n);return}
 if(!n&&sel&&sel.f===st.player&&!busy&&gridInit().P[gridInit().cellOf(x,y)]!==255){/* march into open country */order(sel,{k:'p',x,y});return}
 if(n){selS=n;sel=null;selG=null;preview=null;panel();return}
 sel=null;selS=null;selG=null;preview=null;panel()}
function nextArmy(){const mine=st.armies.filter(a=>a.f===st.player);if(!mine.length)return;const i=(mine.indexOf(sel)+1)%mine.length;sel=mine[i];selS=null;selG=null;const s=SI[sel.at];cam.x=s.x;cam.y=s.y;cam.z=Math.max(cam.z,1);clampCam();panel()}

/* ---------------- orders ---------------- */
async function order(a,to){/* to: a town id, or a goal {k:'t'|'p'|'a',...} */if(busy)return;const goal=typeof to==='string'?{k:'t',id:to}:to;if(!fieldRoute(a,goal,true)){say(`${a.n} cannot find a way ${goal.k==='t'?'to '+SI[goal.id].n:'there'}.`,a.f);return}await orderField(a,goal)}
async function march(a){/* follow the army's orders as far as movement allows (02b_field.js) */tutHold(a);const go=a.goal||a.path&&a.path.length;if(go){if(a.amb!=null)delete a.amb;if(a.ent!=null)delete a.ent}if(a.f===st.player&&go){st.guide=st.guide||{};st.guide.march=1}
 await fieldMarch(a)}
async function marchNet(a){/* the old march from town to town, kept for reference */
 while(a.path&&a.path.length){const s=a.path[0];if(s.lake&&lakeIce(s.lake)){if(a.f===st.player)say(`${theL(s.lake)} has frozen. ${a.n} waits at ${SI[a.at].n} for the thaw.`,a.f);a.path=[];break}if(a.mp<s.c-1){if(a.f===st.player&&a.mp>=0)say(`${a.n} halts for the season ${Math.round(a.mp)} miles short of ${SI[s.to].n}.`,a.f);break}
  const foe=armyAt(s.to).filter(b=>hostile(a.f,b.f)),enemyTown=hostile(a.f,st.own[s.to]);
  if(forcedNow(a)&&(foe.length||enemyTown)){a.path=[];if(a.f===st.player)say(`${a.n} is too worn by the forced march to attack ${SI[s.to].n}, and halts.`,a.f);break}
  a.mp-=s.c;a.path.shift();await walk(a,a.at,s);a.from=a.at;a.at=s.to;
  if(s.lake){/* transports on the water can be caught by any enemy warships still afloat there */const rk=crossRisk(s.lake,a.f)*(canoesOf(a)?.4:1),en=rk;
   if(window.AISTAT&&en>0)AISTAT.exposed=(AISTAT.exposed||0)+1;if(window.AISTAT)AISTAT.cross=(AISTAT.cross||0)+1;
   if(rk>0&&Math.random()<rk){if(window.AISTAT)AISTAT.caught=(AISTAT.caught||0)+1;const m0=menA(a);for(const u of a.u)u.s*=1-rnd(.08,.22);a.u=a.u.filter(u=>u.s>.12);const lost=m0-menA(a);say(`Enemy warships fall on ${a.n}'s transports crossing ${theL(s.lake)}: ${lost} men lost.`,a.f);if(!a.u.length){st.armies=st.armies.filter(x=>x!==a);a.path=[];break}}}
  if(!s.lake&&await springAmbush(a,s.to)){if(!st.armies.includes(a))a.path=[];break}
  if(foe.length||enemyTown){a.path=[];a.land=s.lake||null;if(window.AISTAT&&s.lake)AISTAT.land=(AISTAT.land||0)+1;try{await arrive(a,s.to)}finally{delete a.land}break}}
 if(a.path&&!a.path.length)a.path=[]}
const followOn=()=>{try{return localStorage.getItem('gl_follow')!=='0'}catch(e){return true}};
function followPan(a,p0,p1){/* Medieval II follows the computer's armies across the map: glide the camera onto an enemy march the player can see */
 if(!root||root.hidden||window.CAMP_AUTO||!st||a.f===st.player||!followOn()||quickOn()||!hostile(a.f,st.player)||!armyShown(a)||!cv)return null;
 const tx=(p0.x+p1.x)/2,ty=(p0.y+p1.y)/2;if(Math.abs(tx-cam.x)<120/cam.z&&Math.abs(ty-cam.y)<90/cam.z)return Promise.resolve(true);
 return new Promise(res=>{const x0=cam.x,y0=cam.y,t0=performance.now(),D=420;const step=()=>{const k=Math.min(1,(performance.now()-t0)/D),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;cam.x=x0+(tx-x0)*e;cam.y=y0+(ty-y0)*e;clampCam();need=true;dirtyOver=true;if(k<1)requestAnimationFrame(step);else res(true)};requestAnimationFrame(step)})}
async function walk(a,from,s){/* animate the piece along the road */
 const fol=followPan(a,SI[from],SI[s.to]);if(fol)await fol;
 return new Promise(res=>{const p0=SI[from],p1=SI[s.to];let pts;if(s.r!=null){const rp=D.R[s.r].p;pts=D.R[s.r].a===from?rp:rp.slice().reverse()}else pts=[[p0.x,p0.y],[p1.x,p1.y]];
  const vis=root&&!root.hidden&&(a.f===st.player||!quickOn()&&hostile(a.f,st.player)&&armyShown(a))&&(fol||onScreen(p0)||onScreen(p1)),dur=vis?(a.f===st.player?Math.min(600,120+pts.length*22):fol?Math.min(900,320+pts.length*16):Math.min(320,90+pts.length*12)):0;if(!dur)return res();anim.push({a,pts,t0:performance.now(),dur,res})})}
function onScreen(s){if(!cv)return false;const r=cv.getBoundingClientRect(),hw=r.width/2/cam.z,hh=r.height/2/cam.z;return Math.abs(s.x-cam.x)<hw&&Math.abs(s.y-cam.y)<hh}
function visible(a){if(a.f===st.player||allied(a.f,st.player))return true;if(a.amb!=null&&!ambSeen(a))return false;if(has(st.player,'telegraph'))return true;/* the player sees what is near their own pieces */
 const s=apos(a);return D.S.some(t=>allied(st.own[t.id],st.player)&&Math.hypot(t.x-s.x,t.y-s.y)<230)||st.armies.some(b=>allied(b.f,st.player)&&Math.hypot(apos(b).x-s.x,b.y-s.y)<300)}
