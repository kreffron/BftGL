/* ---------------- merchant shipping on the lakes ----------------
Each nation with two ports on a lake runs a merchant route between its biggest two, and nations with a trade
agreement run one between their chief ports on a shared lake. The schooners can be seen sailing the routes. A route
earns its owners gold each season; a hostile squadron that commands the lake stops it dead (the ships stay in port),
and an enemy's warships on the lake that do not command it can still take the odd merchantman as a prize. */
let TRC=null;
function tradeRoutes(){if(TRC&&TRC.turn===st.turn&&TRC.n===(st.trade||[]).length)return TRC.r;const r=[],big=(f,l)=>D.L[l].ports.filter(p=>st.own[p]===f).sort((a,b)=>popOf(b)-popOf(a));
 for(const l in D.L){if(D.L[l].river)continue;const fs=[...new Set(D.L[l].ports.map(p=>st.own[p]).filter(f=>f&&f!=='free'))];
  for(const f of fs){const ps=big(f,l);if(ps.length>=2)r.push({l,a:ps[0],b:ps[1],fa:f,fb:f})}
  for(const p of st.trade||[]){const[x,y]=p.split('|');if(!fs.includes(x)||!fs.includes(y))continue;const pa=big(x,l)[0],pb=big(y,l)[0];if(pa&&pb)r.push({l,a:pa,b:pb,fa:x,fb:y})}}
 TRC={turn:st.turn,n:(st.trade||[]).length,r};return r}
const routeShut=rt=>{const c=lakeCtl(rt.l);return!!c&&(hostile(c,rt.fa)||hostile(c,rt.fb))};
/* a season's shipping: earnings, and prizes taken by enemy warships that do not command the lake */
function tradeTurn(T){if(!st||st.scn)return;const pl=st.player;for(const rt of tradeRoutes()){if(routeShut(rt))continue;
 const earn=Math.round((8+(popOf(rt.a)+popOf(rt.b))/900)*T);for(const f of new Set([rt.fa,rt.fb]))if(st.fac[f]){const v=Math.round(earn/(rt.fa===rt.fb?1:2));st.fac[f].gold+=v;finAdd(f,'route',v)}
 for(const g in st.fleet[rt.l]||{}){if(g===rt.fa||g===rt.fb||!(hostile(g,rt.fa)||hostile(g,rt.fb))||fleetPow(rt.l,g)<=0)continue;if(Math.random()<.22*Math.min(1,T)){const prize=Math.round(30+Math.random()*50);const vic=hostile(g,rt.fa)?rt.fa:rt.fb;
  if(st.fac[vic]){const v0=st.fac[vic].gold;st.fac[vic].gold=Math.max(0,v0-prize);finAdd(vic,'prize',st.fac[vic].gold-v0)}if(st.fac[g]){st.fac[g].gold+=prize;finAdd(g,'prize',prize)}
  if(g===pl)say(`Your warships on ${D.L[rt.l].n} take a ${F[vic].short} merchant schooner bound for ${SI[rt.b].n}: ${prize} gold in prize money.`,pl);
  else if(vic===pl)say(`${F[g].short} warships take one of your merchant schooners on ${D.L[rt.l].n}: ${prize} gold lost.`,pl)}}}}
/* on the map: schooners sailing between the ports by way of open water; a closed route shows a ship moored and a red mark */
function drawTrade(k){if(!st||!cx)return;const R=tradeRoutes(),T=performance.now()/1000;for(let i=0;i<R.length;i++){const rt=R[i],A=POS[rt.a],B=POS[rt.b],C=D.L[rt.l].xy;if(!A||!B)continue;
 if(fogSt&&fogSt(rt.a)==='u'&&fogSt(rt.b)==='u')continue;
 if(routeShut(rt)){shipIcon(A[0]+10*k,A[1]+8*k,0,k*.8,F[rt.fa].col,true);continue}
 const L1=Math.hypot(C[0]-A[0],C[1]-A[1]),L2=Math.hypot(B[0]-C[0],B[1]-C[1]),tot=L1+L2;if(tot<1)continue;
 for(let j=0;j<2;j++){let u=((T/55+i*.37+j*.5)%2+2)%2;const back=u>1;if(back)u=2-u;const d=u*tot;let x,y,ang;
  if(d<L1){const q=d/L1;x=A[0]+(C[0]-A[0])*q;y=A[1]+(C[1]-A[1])*q;ang=Math.atan2(C[1]-A[1],C[0]-A[0])}else{const q=(d-L1)/L2;x=C[0]+(B[0]-C[0])*q;y=C[1]+(B[1]-C[1])*q;ang=Math.atan2(B[1]-C[1],B[0]-C[0])}
  if(back)ang+=Math.PI;const own=j?rt.fb:rt.fa;shipIcon(x,y,ang,k*.95,F[own].col,false)}}}
function shipIcon(x,y,ang,k,col,moored){const right=Math.cos(ang)>=0;cx.save();cx.translate(x,y);if(!right)cx.scale(-1,1);
 cx.fillStyle='rgba(20,30,40,.25)';cx.beginPath();cx.ellipse(0,5*k,11*k,2.4*k,0,0,7);cx.fill();
 cx.fillStyle='#4a3420';cx.beginPath();cx.moveTo(-10*k,1*k);cx.lineTo(10*k,1*k);cx.lineTo(7*k,5*k);cx.lineTo(-8*k,5*k);cx.closePath();cx.fill();
 cx.strokeStyle='#2a1d10';cx.lineWidth=.9*k;cx.beginPath();cx.moveTo(-1*k,1*k);cx.lineTo(-1*k,-13*k);cx.moveTo(4*k,1*k);cx.lineTo(4*k,-10*k);cx.stroke();
 if(!moored){cx.fillStyle='#efe6cf';cx.beginPath();cx.moveTo(-1.5*k,-12*k);cx.quadraticCurveTo(-7*k,-6*k,-1.5*k,0);cx.closePath();cx.fill();cx.beginPath();cx.moveTo(3.5*k,-9*k);cx.quadraticCurveTo(-1*k,-4*k,3.5*k,0);cx.closePath();cx.fill();cx.beginPath();cx.moveTo(4.5*k,-9*k);cx.lineTo(10*k,0);cx.lineTo(4.5*k,0);cx.closePath();cx.fill()}
 cx.fillStyle=col;cx.fillRect(-1*k,-15.5*k,5*k,3*k);
 if(moored){cx.strokeStyle='#b8321f';cx.lineWidth=1.6*k;cx.beginPath();cx.moveTo(-6*k,-8*k);cx.lineTo(8*k,3*k);cx.moveTo(8*k,-8*k);cx.lineTo(-6*k,3*k);cx.stroke()}cx.restore()}
