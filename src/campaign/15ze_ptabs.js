/* ---------------- side panels that slide away ----------------
The army panel on the left and the advisor and lakes panel on the right sit over the map. Each has a tab on its inner
edge: click it (or press [ or ]) to slide the panel off the map and give it the whole width; click again to bring it back.
The choice is remembered. Phones lay out their panels differently, so the tabs are not shown there. */
const PT={l:{a:'#gcl',cls:'lpc',key:'gl_lpc',tip:'army and town panel'},r:{a:'#gcrp',cls:'rpc',key:'gl_rpc',tip:'advisor and lakes panel'}};
const ptOff=s=>{try{return localStorage.getItem(PT[s].key)==='1'}catch(e){return false}};
function ptToggle(s,v){const P=PT[s];if(!root)return;const off=v==null?!root.classList.contains(P.cls):v;root.classList.toggle(P.cls,off);try{localStorage.setItem(P.key,off?'1':'0')}catch(e){}ptSync();need=true}
function ptSync(){if(!root)return;const W=root.querySelector('.mapw');if(!W)return;const mob=root.classList.contains('mob');
 for(const s of['l','r']){const P=PT[s];let t=root.querySelector('#gcpt'+s);if(!t){t=document.createElement('button');t.id='gcpt'+s;t.className='ptab '+s;t.onclick=e=>{e.stopPropagation();ptToggle(s)};W.appendChild(t);root.classList.toggle(P.cls,ptOff(s))}
  const A=root.querySelector(P.a),off=root.classList.contains(P.cls),show=!mob&&A&&!A.hidden&&A.innerHTML.trim()!=='';t.hidden=!show;if(!show)continue;
  const arrow=s==='l'?(off?'›':'‹'):(off?'‹':'›');t.textContent=arrow;const what=(off?'Show':'Hide')+' the '+P.tip+(s==='l'?' ([)':' (])');t.title=what;t.setAttribute('aria-label',what);
  /* the tab sits on the panel's inner edge when it is open, on the map's edge when it is away */
  const wr=W.getBoundingClientRect();if(off){t.style.left=s==='l'?'0px':'';t.style.right=s==='r'?'0px':''}
  else{const was=A.style.transform;A.style.transition='none';A.style.transform='none';const r=A.getBoundingClientRect();A.style.transform=was;A.offsetWidth;A.style.transition='';
   if(s==='l'){t.style.left=Math.round(r.right-wr.left)+'px';t.style.right=''}else{t.style.right=Math.round(wr.right-r.left)+'px';t.style.left=''}}}}
addEventListener('resize',()=>{try{ptSync()}catch(e){}});
{const iv=setInterval(()=>{if(root&&!root.hidden&&st)try{ptSync()}catch(e){}},900);if(iv&&iv.unref)iv.unref()}/* headless tests must be able to exit */
