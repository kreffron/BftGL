/* ---------------- map labels that suit the zoom ----------------
Zoomed out, the nations' names lie across their lands and only the largest cities are named; zoom in and towns, then
villages, appear. Names that would overlap give way to the more important place: the one selected, your own, the bigger. */
let lblShow=new Set(),lblKey='';
function labelPlan(){const z=cam.z,key=Math.round(z*20)+'|'+Math.round(cam.x/40)+'|'+Math.round(cam.y/40)+'|'+selS+'|'+hoverN+'|'+st.turn+'|'+st.player;if(key===lblKey)return lblShow;lblKey=key;
 const r=cv.getBoundingClientRect(),hw=r.width/2/z+80,hh=r.height/2/z+40,placed=[],out=new Set(),pl=st.player;
 const cand=[];for(const s of D.S){const fs=fogSt(s.id);if(fs==='u')continue;const[px,py]=POS[s.id];if(Math.abs(px-cam.x)>hw||Math.abs(py-cam.y)>hh)continue;
  const t=s.t||0,must=selS===s.id||hoverN===s.id,ok=must||z>2.2||t>=3&&z<.8&&z>.45;if(!ok)continue;
  const o=st.own[s.id],pr=(must?1e4:0)+t*100+(o===pl?60:0)+(s.k==='city'?30:0)+(holdOf(s.id)?10:0);cand.push({s,px,py,pr})}
 cand.sort((a,b)=>b.pr-a.pr);
 for(const c of cand){const w=(c.s.n.length*7.4+22)/z,h=20/z,x0=c.px-w/2,y0=c.py+24*ks()-h/2;
  if(c.pr<1e4&&placed.some(b=>x0<b[2]&&x0+w>b[0]&&y0<b[3]&&y0+h>b[1]))continue;placed.push([x0,y0,x0+w,y0+h]);out.add(c.s.id)}
 lblShow=out;return out}
function drawNationNames(){/* far out: the names of the nations across their lands */const z=cam.z;if(z>.88)return;const a=clamp((.88-z)/.25,0,1)*.85;if(a<.05)return;const by={};
 for(const s of D.S){if(fogSt(s.id)==='u')continue;const o=fogSt(s.id)==='e'?((st.fog.mem[s.id]||{}).o||st.own[s.id]):st.own[s.id];if(!o||o==='free')continue;(by[o]=by[o]||[]).push(POS[s.id])}
 cx.save();cx.textAlign='center';cx.textBaseline='middle';for(const[f,ps]of Object.entries(by)){if(ps.length<3)continue;const x=ps.reduce((t,p)=>t+p[0],0)/ps.length,y=ps.reduce((t,p)=>t+p[1],0)/ps.length;
  const n=(F[f].name||'').toUpperCase(),fs=Math.min(30,14+ps.length*.5)/z;cx.font=`600 ${fs}px Georgia,serif`;try{cx.letterSpacing=`${(.18*fs).toFixed(1)}px`}catch(e){}
  cx.globalAlpha=a;cx.lineWidth=4/z;cx.strokeStyle='rgba(242,238,226,.85)';cx.strokeText(n,x,y);cx.fillStyle=F[f].col;cx.fillText(n,x,y)}
 try{cx.letterSpacing='0px'}catch(e){}cx.restore()}
/* ---------------- armies: a coloured base and a flag; the name only on hover ---------------- */
let hoverA=null;
function emblemOf(f){if(f==='csa')return'saltire';if(f==='pat')return'tricolour';if(f==='fen')return'harp';if(f==='spain')return'castle';const b=BLOC(f);if(b==='union')return'star';if(b==='crown')return'cross';if(F[f].troops==='ind')return'diamond';return F[f].troops==='gb'?'cross':'star'}
function armyBase(x,y,a,k){const col=F[a.f].col;cx.save();cx.fillStyle='rgba(20,16,12,.35)';cx.beginPath();cx.ellipse(x,y+2*k,19*k,7*k,0,0,7);cx.fill();
 cx.fillStyle=col;cx.strokeStyle=sel===a?'#f2c94c':'#1d1a16';cx.lineWidth=(sel===a?2.4:1.4)*k;cx.beginPath();cx.ellipse(x,y,17*k,6*k,0,0,7);cx.fill();cx.stroke();
 cx.fillStyle='rgba(255,255,255,.25)';cx.beginPath();cx.ellipse(x-3*k,y-1.5*k,10*k,2.4*k,0,0,7);cx.fill();cx.restore()}
function armyFlag(x,y,a,k){/* a pennant on a pole beside the figure: the nation's colour and its emblem */const col=F[a.f].col,px=x+13*k,top=y-58*k,w=20*k,h=13*k;cx.save();
 cx.strokeStyle='#2a2018';cx.lineWidth=1.6*k;cx.beginPath();cx.moveTo(px,y-2*k);cx.lineTo(px,top-2*k);cx.stroke();
 cx.fillStyle=col;cx.strokeStyle='#1d1a16';cx.lineWidth=1*k;cx.beginPath();cx.moveTo(px,top);cx.lineTo(px+w,top);cx.lineTo(px+w-4*k,top+h/2);cx.lineTo(px+w,top+h);cx.lineTo(px,top+h);cx.closePath();cx.fill();cx.stroke();
 const e=emblemOf(a.f),cx0=px+w*.42,cy0=top+h/2;cx.fillStyle='#f6f0e0';cx.strokeStyle='#f6f0e0';
 if(e==='star'){cx.beginPath();for(let i=0;i<10;i++){const r=i%2?2*k:4.6*k,q=-Math.PI/2+i*Math.PI/5;cx.lineTo(cx0+Math.cos(q)*r,cy0+Math.sin(q)*r)}cx.closePath();cx.fill()}
 else if(e==='cross'){cx.fillRect(cx0-1.2*k,top+1.5*k,2.4*k,h-3*k);cx.fillRect(px+2*k,cy0-1.2*k,w-8*k,2.4*k)}
 else if(e==='saltire'){cx.lineWidth=2.2*k;cx.beginPath();cx.moveTo(px+2*k,top+2*k);cx.lineTo(px+w-6*k,top+h-2*k);cx.moveTo(px+2*k,top+h-2*k);cx.lineTo(px+w-6*k,top+2*k);cx.stroke()}
 else if(e==='diamond'){cx.beginPath();cx.moveTo(cx0,top+2*k);cx.lineTo(cx0+4*k,cy0);cx.lineTo(cx0,top+h-2*k);cx.lineTo(cx0-4*k,cy0);cx.closePath();cx.fill();cx.fillStyle=col;cx.beginPath();cx.arc(cx0,cy0,1.3*k,0,7);cx.fill()}
 else if(e==='tricolour'){cx.fillStyle='#2f7a3a';cx.fillRect(px+1,top+1,w/3,h-2);cx.fillStyle='#f6f0e0';cx.fillRect(px+w/3,top+1,w/3,h-2);cx.fillStyle='#b5232b';cx.fillRect(px+2*w/3-2*k,top+1,w/3-2*k,h-2)}
 else{cx.beginPath();cx.arc(cx0,cy0,3.4*k,0,7);cx.fill()}
 if(a.f===st.player&&a.path&&a.path.length){cx.fillStyle='#f2c94c';cx.beginPath();cx.arc(px+w,top,3*k,0,7);cx.fill()}
 cx.restore()}
/* ---------------- region names painted into the land, as on an old map ---------------- */
let RGEO=null;
function regionGeo(){if(RGEO||!provData)return RGEO;const W=provData.width,H=provData.height,d=provData.data,sx=D.W/W,sy=D.H/H,n=D.P.length,A=new Float64Array(n*6);
 for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const r=d[(y*W+x)*4];if(r===255||r>=n)continue;const X=x*sx,Y=y*sy,o=r*6;A[o]++;A[o+1]+=X;A[o+2]+=Y;A[o+3]+=X*X;A[o+4]+=Y*Y;A[o+5]+=X*Y}
 RGEO=D.P.map((p,i)=>{const o=i*6,c=A[o];if(c<4)return null;const mx=A[o+1]/c,my=A[o+2]/c,vxx=A[o+3]/c-mx*mx,vyy=A[o+4]/c-my*my,vxy=A[o+5]/c-mx*my;
  let ang=.5*Math.atan2(2*vxy,vxx-vyy);const tr=(vxx+vyy)/2,dt=Math.sqrt(Math.max(0,((vxx-vyy)/2)**2+vxy*vxy)),l1=tr+dt,l2=Math.max(1,tr-dt);
  if(ang>Math.PI/2)ang-=Math.PI;if(ang<-Math.PI/2)ang+=Math.PI;ang=clamp(ang,-.6,.6);return{x:mx,y:my,ang,len:3.4*Math.sqrt(l1),wid:3.4*Math.sqrt(l2),cap:p.cap}});return RGEO}
function drawRegionNames(){const z=cam.z;if(z<.8||z>2.3||!st)return;const G=regionGeo();if(!G)return;const a=Math.min(clamp((z-.8)/.2,0,1),clamp((2.3-z)/.35,0,1))*.62;if(a<.03)return;
 const r=cv.getBoundingClientRect(),hw=r.width/2/z+300,hh=r.height/2/z+200;cx.save();cx.textAlign='center';cx.textBaseline='middle';
 for(const g of G){if(!g||Math.abs(g.x-cam.x)>hw||Math.abs(g.y-cam.y)>hh)continue;const fs_=fogSt(g.cap);if(fs_==='u')continue;const s=SI[g.cap],n=(s.n||'').toUpperCase();if(!n)continue;
  let fs=Math.min(g.len*.82/(n.length*.78),g.wid*.55,46);if(fs*z<9)continue;fs=Math.max(fs,10/z);
  cx.save();cx.translate(g.x,g.y);cx.rotate(g.ang);cx.font=`600 ${fs}px Georgia,"IM Fell English",serif`;try{cx.letterSpacing=`${(fs*.22).toFixed(1)}px`}catch(e){}
  cx.globalAlpha=a*(fs_==='e'?.7:1);cx.fillStyle='rgba(58,40,24,1)';cx.fillText(n,0,0);cx.restore()}
 try{cx.letterSpacing='0px'}catch(e){}cx.restore()}
