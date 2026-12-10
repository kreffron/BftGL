/* ---------------- where battles in the open were fought ----------------
Each battle fought away from a town that the player took part in or could see leaves a mark on the map: crossed swords in the
winner's colour, fading after a few years. Point at one to read who fought there and who won; click it when nothing is selected
to pin the note. */
let lastFin=null,fbCard=null;
function fbRecord(x,y,n,att,def,aWin){st.fb=st.fb||[];if(!n){let b=null,bd=1e9;for(const q of D.S){const d=Math.hypot(q.x-x,q.y-y);if(d<bd){bd=d;b=q}}n=b?b.n:'the frontier'}
 st.fb.push({x:Math.round(x*10)/10,y:Math.round(y*10)/10,n,t:st.turn,yr:st.year,se:st.season,a:att,d:def,w:aWin?'a':'d'});if(st.fb.length>60)st.fb.splice(0,st.fb.length-60);need=true}
const fbAge=m=>st.turn-m.t;
function fbHit(x,y){if(!st||!st.fb)return null;let b=null,bd=11/cam.z;for(const m of st.fb){const d=Math.hypot(m.x-x,m.y-y);if(d<bd){bd=d;b=m}}return b}
function fbText(m){const W=m.w==='a'?m.a:m.d,L=m.w==='a'?m.d:m.a,nm=f=>F[f]?F[f].short:f;
 return`Battle near ${m.n}, ${SEAS[m.se]} ${m.yr}. ${W.n} (${nm(W.f)}) ${m.w==='a'?'attacked and beat':'held off'} ${L.n} (${nm(L.f)}).`}
function drawFieldMarks(){if(!st||!st.fb||!st.fb.length)return;const r=8.5/cam.z;cx.save();cx.lineCap='round';
 for(const m of st.fb){const age=fbAge(m);if(age>24)continue;const W=m.w==='a'?m.a.f:m.d.f,col=F[W]?F[W].col:'#888';cx.globalAlpha=age>8?.55:1;
  cx.fillStyle='rgba(242,234,214,.92)';cx.strokeStyle='rgba(30,24,18,.8)';cx.lineWidth=1.2/cam.z;cx.beginPath();cx.arc(m.x,m.y,r,0,Math.PI*2);cx.fill();cx.stroke();
  /* crossed swords */cx.strokeStyle=col;cx.lineWidth=1.9/cam.z;const s=r*.62;cx.beginPath();cx.moveTo(m.x-s,m.y-s);cx.lineTo(m.x+s,m.y+s);cx.moveTo(m.x+s,m.y-s);cx.lineTo(m.x-s,m.y+s);cx.stroke();
  cx.lineWidth=1.3/cam.z;const g=r*.32;cx.beginPath();cx.moveTo(m.x-s+g*1.4,m.y+s-g*.2);cx.lineTo(m.x-s+g*.2,m.y+s-g*1.4);cx.moveTo(m.x+s-g*1.4,m.y+s-g*.2);cx.lineTo(m.x+s-g*.2,m.y+s-g*1.4);cx.stroke()}
 cx.restore()}
function fbShow(m,cx0,cy0){fbHide();if(!m)return;const w=root.querySelector('.mapw');fbCard=document.createElement('div');fbCard.className='fbc';fbCard.textContent=fbText(m);
 const R=w.getBoundingClientRect();fbCard.style.left=Math.min(cx0-R.left+14,R.width-300)+'px';fbCard.style.top=Math.max(8,cy0-R.top-20)+'px';w.appendChild(fbCard)}
function fbHide(){if(fbCard){fbCard.remove();fbCard=null}}
