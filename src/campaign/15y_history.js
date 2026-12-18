/* ---------------- the history of a campaign ----------------
Once a year (once a season in the 1812 war) the owner of every town is written down, a character per town. The history
screen replays the map from the first turn to now, with a chart of the towns each of the leading nations held. */
const FKEYS=Object.keys(F);
function histRec(){if(!st)return;st.hist=st.hist||[];const key=st.mode==='war'?st.turn:st.year,last=st.hist[st.hist.length-1];
 const o=D.S.map(s=>String.fromCharCode(48+Math.max(0,FKEYS.indexOf(st.own[s.id])))).join('');const x=typeof statsNow==='function'?statsNow():null;if(last&&last.k===key){last.o=o;if(x)last.x=x;return}st.hist.push({k:key,y:st.year,s:st.season,o,x})}
let histPx=null;
function histPixels(){if(histPx||!provData)return histPx;const W0=provData.width,H0=provData.height,S=2,W=Math.floor(W0/S),H=Math.floor(H0/S),d=provData.data,r=new Int16Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=d[((y*S)*W0+x*S)*4];r[y*W+x]=v===255?-1:v}histPx={W,H,r};return histPx}
const SIDX={};D.S.forEach((s,i)=>SIDX[s.id]=i);
const hexRGB=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
function histCounts(h){const c={};for(const ch of h.o){const f=FKEYS[ch.charCodeAt(0)-48];c[f]=(c[f]||0)+1}return c}
function showHistory(){const H=st.hist||[];if(!H.length||!ov)return;const P=histPixels();
 const tops=(()=>{const best={};for(const h of H){const c=histCounts(h);for(const f in c)if(f!=='free')best[f]=Math.max(best[f]||0,c[f])}return Object.entries(best).sort((a,b)=>b[1]-a[1]).slice(0,7).map(x=>x[0])})();
 if(!tops.includes(st.player)&&FKEYS.includes(st.player))tops.push(st.player);
 const cw=560,ch=170,px=i=>30+i/Math.max(1,H.length-1)*(cw-40);
 /* the standings: towns from the map record; treasury, men and warships from the yearly figures (kept since this version) */
 const MET=[['Towns held',h=>histCounts(h)],['Treasury',h=>h.x?Object.fromEntries(Object.entries(h.x).map(([f,v])=>[f,v[1]])):null],['Men under arms',h=>h.x?Object.fromEntries(Object.entries(h.x).map(([f,v])=>[f,v[2]])):null],['Warships',h=>h.x?Object.fromEntries(Object.entries(h.x).map(([f,v])=>[f,v[3]])):null]];
 const lineSet=m=>{const get=MET[m][1],vals=H.map(get),maxN=Math.max(1,...vals.flatMap(c=>c?tops.map(f=>c[f]||0):[0])),py=n=>ch-20-n/maxN*(ch-36);
  return tops.map(f=>{const pts=H.map((h,i)=>vals[i]?px(i).toFixed(1)+','+py(vals[i][f]||0).toFixed(1):null).filter(Boolean);return pts.length>1?`<polyline fill="none" stroke="${F[f].col}" stroke-width="${f===st.player?3.2:1.8}" points="${pts.join(' ')}"/>`:''}).join('')+`<text x="34" y="12" font-size="11" fill="#c9c2b0">${MET[m][0]} (most: ${maxN.toLocaleString()})</text>`};
 const lines=lineSet(0);
 ov.hidden=false;ov.innerHTML=`<div class="mbox" style="width:min(900px,100%);max-height:calc(100% - 20px);overflow:auto"><h2>How it unfolded</h2>
  <div style="position:relative"><canvas id="hcv" width="${P?P.W:960}" height="${P?P.H:587}" style="width:100%;border-radius:6px;background:#93adb4"></canvas><div id="hyr" style="position:absolute;left:12px;top:8px;font:400 34px/1 "EB Garamond",Georgia,serif;color:#1d1a16;text-shadow:0 0 6px #f2eee2"></div></div>
  <div style="display:flex;gap:10px;align-items:center;margin:8px 0"><button class="hb gold" data-h="play">▶ Play</button><input type="range" id="hsl" min="0" max="${H.length-1}" value="${H.length-1}" style="flex:1"></div>
  <div class="hmet" role="group" aria-label="Chart">${MET.map((m,i)=>`<button class="ab${i?'':' on'}" data-hm="${i}" aria-pressed="${!i}">${m[0]}</button>`).join('')}</div>
  <svg viewBox="0 0 ${cw} ${ch}" style="width:100%;max-width:${cw}px" role="img" aria-label="Towns held by the leading nations over time"><line x1="30" y1="${ch-20}" x2="${cw-10}" y2="${ch-20}" stroke="#777"/><line x1="30" y1="12" x2="30" y2="${ch-20}" stroke="#777"/>
   <text x="30" y="${ch-6}" font-size="11" fill="#c9c2b0">${H[0].y}</text><text x="${cw-10}" y="${ch-6}" font-size="11" fill="#c9c2b0" text-anchor="end">${H[H.length-1].y}</text><g id="hlines">${lines}</g><line id="hmk" x1="0" x2="0" y1="12" y2="${ch-20}" stroke="#e9c98a" stroke-dasharray="3 3"/></svg>
  <div style="display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;margin:4px 0 10px">${tops.map(f=>`<span><i style="display:inline-block;width:12px;height:4px;background:${F[f].col};vertical-align:middle;margin-right:5px"></i>${esc(F[f].name)}${f===st.player?' (you)':''}</span>`).join('')}</div>
  <div class="pick"><button data-k="close">Close</button></div></div>`;
 const cvH=ov.querySelector('#hcv'),g=cvH.getContext('2d'),sl=ov.querySelector('#hsl'),yr=ov.querySelector('#hyr'),mk=ov.querySelector('#hmk');let timer=null;
 const draw=i=>{const h=H[i];if(!h)return;yr.textContent=st.mode==='war'?`${SEAS[h.s]} ${h.y}`:h.y;mk.setAttribute('x1',px(i));mk.setAttribute('x2',px(i));
  if(baseImg.complete)g.drawImage(baseImg,0,0,cvH.width,cvH.height);if(!P)return;const col=D.P.map(p=>{const f=FKEYS[h.o.charCodeAt(SIDX[p.cap])-48];return hexRGB(F[f]&&f!=='free'?F[f].col:'#7a7466')});
  const img=g.getImageData(0,0,P.W,P.H),o=img.data;for(let k=0;k<P.r.length;k++){const rg=P.r[k];if(rg<0)continue;const c=col[rg];if(!c)continue;const j=k*4;o[j]=o[j]*.45+c[0]*.55;o[j+1]=o[j+1]*.45+c[1]*.55;o[j+2]=o[j+2]*.45+c[2]*.55}g.putImageData(img,0,0)};
 sl.oninput=()=>draw(+sl.value);draw(H.length-1);
 ov.querySelectorAll('[data-hm]').forEach(b=>b.onclick=()=>{ov.querySelector('#hlines').innerHTML=lineSet(+b.dataset.hm);ov.querySelectorAll('[data-hm]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)})});
 const play=ov.querySelector('[data-h="play"]');play.onclick=()=>{if(timer){clearInterval(timer);timer=null;play.textContent='▶ Play';return}if(+sl.value>=H.length-1)sl.value=0;play.textContent='❚❚ Pause';timer=setInterval(()=>{const v=+sl.value+1;if(v>=H.length){clearInterval(timer);timer=null;play.textContent='▶ Play';return}sl.value=v;draw(v)},Math.max(60,Math.min(400,9000/H.length)))};
 ov.querySelector('[data-k="close"]').onclick=()=>{if(timer)clearInterval(timer);ov.hidden=true;ov.innerHTML='';panel()}}
