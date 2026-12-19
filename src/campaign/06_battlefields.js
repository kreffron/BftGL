
/* ---------------- battlefields from the real ground ---------------- */
const HISTB={moraviantown:'thames',frenchtown:'frenchtown',detroit:'detroit',burlington:'stoney'};
function b64bits(s,n){const b=atob(s),o=new Uint8Array(n);for(let i=0;i<n;i++)o[i]=(b.charCodeAt(i>>3)>>(7-(i&7)))&1;return o}
function segDist(px,py,P){let best=1e9,sg=0;for(let k=0;k<P.length-1;k++){const ax=P[k][0],ay=P[k][1],dx=P[k+1][0]-ax,dy=P[k+1][1]-ay,L=dx*dx+dy*dy||1,t=clamp(((px-ax)*dx+(py-ay)*dy)/L,0,1),d=Math.hypot(px-ax-dx*t,py-ay-dy*t);if(d<best){best=d;sg=dx*(py-ay)-dy*(px-ax)}}return[best,sg]}
const smst=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function edgeBearing(sid,e){/* true compass bearing (radians) of the road leaving sid along edge e */
 const s=SI[sid];let p;if(e.r!=null){const rp=D.R[e.r].p,pts=D.R[e.r].a===sid?rp:rp.slice().reverse();p=pts.find(q=>Math.hypot(q[0]-s.x,q[1]-s.y)>7)||pts[pts.length-1]}else{const o=SI[e.to];p=[o.x,o.y]}
 return Math.atan2(p[0]-s.x,-(p[1]-s.y))-((s.tr&&s.tr.gm)||0)}
const RIVN=n=>n==='Saint Lawrence'?'St. Lawrence River':/Creek|River|Bayou|Canal/.test(n)?n:n==='R. des Outaouais'?'Ottawa River':n+' River';
function eraKit(f,t){/* uniforms change over the century */const y=st.year,tr=F[f]&&F[f].troops;if(!tr||t==='gen')return{};const k={};
 if(tr==='ind'){/* frock coats, blanket coats and felt hats come in through the middle of the century */if(y>=1840&&t!=='chf'){const P=['#3c4a5a','#5a3a2a','#c8c0a8','#4a5a3a'];k.coat=P[(t.length+f.length)%P.length]}if(y>=1855&&['war','rw','cav','hg','mr','ash'].includes(t))k.hat=[1.9,.5,1.9,['#2a2a2a','#3a2e20'][f.length%2]];return k}
 if(tr==='us'&&f!=='csa'&&f!=='fen'){if(y>=1858){if(['reg','mil','rif','art','gat','uct','eng','hart','how'].includes(t)){k.coat=t==='mil'&&y<1861?'#3a4560':'#2a3550';k.legs='#6f86a8';k.hat=[1.2,.75,1.35,'#2a3550']}if(t==='cav'||t==='drg'||t==='rep'){k.coat='#2a3550';k.legs='#6f86a8';k.hat=[2,.5,2,'#1d1d1d']}}
  else if(y>=1833&&['reg','art'].includes(t)){k.coat='#2c3a5e';k.legs='#8a9ab8';k.hat=[1.25,.9,1.3,'#1b1a19']}}
 if(t==='zou')return k;if(f==='csa'){k.legs='#7a7466';if(!KGUN[t])k.hat=[2.1,.5,2,'#5a4a36'];if(t==='mil')k.coat='#8a7a5a'}
 if(f==='fen'){k.hat=[1.2,.75,1.35,'#2f4a2f'];k.legs='#6f86a8'}
 if(tr==='gb'&&f!=='pat'){if(y>=1855){if(['line','art','gat'].includes(t)){k.legs='#2a2a30';k.hat=[1.1,1.1,1.15,'#1b1a19']}if(t==='can'){k.coat=y>=1860?'#2f3f2e':'#3a4a3a';k.legs='#2f3f2e';k.hat=[1.2,.9,1.25,'#1d261d']}if(t==='lt'||t==='rif'){k.coat='#2f3f2e';k.legs='#2f3f2e'}}
  else if(y>=1830&&t==='line'){k.legs='#2a2a30'}}
 return k}
const defF0=(foes,sid)=>(foes[0]||{f:st.own[sid]}).f;
function genScenario(a,foes,gar,sid,fort,atTown,reA=[],reD=[]){const s=fieldSite&&fieldSite.sid===sid?fieldSite:SI[sid],fld=s.k==='field',t=s.tr||{},seed0=(sid.length*977+st.turn*131+st.year)%2147483647;let sd=seed0||7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const PI=Math.PI,nU=a.u.length+foes.reduce((t,b)=>t+b.u.length,0)+gar.length+reA.reduce((t,b)=>t+b.u.length,0)+reD.reduce((t,b)=>t+b.u.length,0),hk0=fld?null:HISTB[sid],lowQ=(()=>{try{return localStorage.getItem('gl_q')==='low'}catch(e){return false}})(),big=!lowQ&&!(hk0&&window.SCEN&&SCEN.list.some(x=>x.id===hk0))&&(st.year>=1855||nU>24||(atTown&&!fld&&s.k!=='native'&&!/^fort_/.test(s.k)&&Math.max(lvOf(sid),HISTC[sid]&&HISTC[sid].minL||1)>=2)),W=big?4400:SCW,H=big?3000:SCH,defF=(foes[0]||{f:st.own[sid]}).f,[attS,defS]=sides(a.f,defF),yr=st.year,own=st.own[sid];
 const indOwn=s.k==='native'||(own&&F[own]&&F[own].troops==='ind');
 const ph=[R()*6,R()*6,R()*6],roll=(x,y)=>8*Math.sin(x/520+ph[0])*Math.cos(y/610+ph[1])+4*Math.sin(x/230+ph[2])*Math.sin(y/190)+2.5*Math.sin((x-y)/410);
 const labels=[],units=[],map=[];let G,amphib=false;
 /* Indigenous warriors fighting in the woods lie in ambush */
 const indDef=(foes[0]?F[foes[0].f]:F[st.own[sid]]||{}).troops==='ind',indAtt=F[a.f].troops==='ind',indAmb=!atTown&&indDef&&!indAtt?sides(a.f,defF0(foes,sid))[1]:null;
 const hk=fld?null:HISTB[sid],hs=hk&&window.SCEN&&SCEN.list.find(x=>x.id===hk);
 const AY0=Math.round(H*(atTown?.3727:.4545));let ZD=ambushNow&&!atTown?[300,AY0-330,W-300,AY0-20]:[300,200,W-300,Math.round(H*.568)],ZA=ambushNow&&!atTown?[300,AY0+60,W-300,AY0+560]:[300,H-650,W-300,H-50],FD=[W/2,atTown?AY0+120:AY0-120],UD=[0,1],FA=[W/2,ambushNow&&!atTown?AY0+170:H-440],UA=[0,-1],edge={[defS]:'n',[attS]:'s'},face={[defS]:PI/2,[attS]:-PI/2};
 const AX=W/2,AY=AY0;
 let plan=null,swOn=null,preWorks=[],water,height,swamps=[],woods=[],streams=[],fences=[],fields=[],roads=[],houses=[],walls=[],fortGates=[],fortPoly=null,fortKind=null,fortR=0,fortDitch=null;
 if(hs){/* a famous field: keep its ground, put the campaign armies on it */
  ({water,height}=hs);swamps=hs.swamps||[];woods=hs.woods||[];streams=hs.streams||[];fences=hs.fences||[];fields=hs.fields||[];roads=hs.roads||[];houses=hs.houses||[];walls=hs.walls||[];labels.push(...(hs.labels||[]));
  const ks=Object.keys(hs.zones),hc=houses.length?houses.reduce((p,h)=>[p[0]+h[0]/houses.length,p[1]+h[1]/houses.length],[0,0]):[W/2,H/2];
  const zc=z=>[(z[0]+Math.min(z[2],W))/2,(z[1]+Math.min(z[3],H))/2];let dk=ks.sort((x,y)=>Math.hypot(...zc(hs.zones[x]).map((v,i)=>v-hc[i]))-Math.hypot(...zc(hs.zones[y]).map((v,i)=>v-hc[i])))[0];
  if(!atTown)dk=hs.attacker===ks[0]?ks[1]:ks[0];const ak=ks.find(k=>k!==dk);
  ZD=hs.zones[dk].map((v,i)=>Math.min(v,i%2?H:W));ZA=hs.zones[ak].map((v,i)=>Math.min(v,i%2?H:W));
  const cD=zc(ZD),cA=zc(ZA),u=[cA[0]-cD[0],cA[1]-cD[1]],ul=Math.hypot(...u)||1;UD=[u[0]/ul,u[1]/ul];UA=[-UD[0],-UD[1]];
  const half=(z,u)=>Math.abs(u[0])*(z[2]-z[0])/2+Math.abs(u[1])*(z[3]-z[1])/2;FD=[cD[0]+UD[0]*(half(ZD,UD)-120),cD[1]+UD[1]*(half(ZD,UD)-120)];FA=[cA[0]+UA[0]*(half(ZA,UA)-120),cA[1]+UA[1]*(half(ZA,UA)-120)];
  edge={[defS]:hs.edge[dk],[attS]:hs.edge[ak]};face={[defS]:Math.atan2(UD[1],UD[0]),[attS]:Math.atan2(UA[1],UA[0])}}
 else{
  /* which way the attackers came: they march in from the bottom of the field */
  const e0=fld?null:ADJ[sid].find(e=>e.to===a.from),amph=e0&&(e0.k==='lake'||e0.k==='ferry');amphib=!!amph&&!!t.w;
  const beta=fld&&s.beta!=null?s.beta:e0?edgeBearing(sid,e0):R()*2*PI;
  const ON=52,OC=100,OR=2600,g=t.w?b64bits(t.w,ON*ON):null;
  const gw=(ex,ey)=>{if(!g)return 0;const fi=(ex+OR)/OC-.5,fj=(ey+OR)/OC-.5,i0=Math.floor(fi),j0=Math.floor(fj),fx=fi-i0,fy=fj-j0,at=(i,j)=>g[clamp(j,0,ON-1)*ON+clamp(i,0,ON-1)];
   return at(i0,j0)*(1-fx)*(1-fy)+at(i0+1,j0)*fx*(1-fy)+at(i0,j0+1)*(1-fx)*fy+at(i0+1,j0+1)*fx*fy};
  let phi=beta+PI;
  const toW=(bx,by,p=phi)=>{const dx=bx-AX,dy=by-AY,c=Math.cos(p),n=Math.sin(p);return[dx*c-dy*n,dx*n+dy*c]};
  if(g){const zw=(p,z)=>{let w=0;for(let i=0;i<8;i++)for(let j=0;j<5;j++){const[ex,ey]=toW(z[0]+(z[2]-z[0])*(i+.5)/8,z[1]+(z[3]-z[1])*(j+.5)/5,p);if(gw(ex,ey)>.5)w++}return w/40};
   let best=1e9;for(let k=0;k<12;k++){const dk=k<=6?k:k-12,p=beta+PI+dk*PI/6,behind=amph?zw(p,[300,H-50,W-300,H+400]):0,v=3*zw(p,ZA)+zw(p,ZD)+(amph?.02:.08)*Math.abs(dk)-(amph?2.5*behind:0);if(v<best){best=v;phi=p}}}
  const cph=Math.cos(phi),sph=Math.sin(phi),toB=(ex,ey)=>[AX+ex*cph+ey*sph,AY-ex*sph+ey*cph],tb=P=>P.map(q=>toB(q[0],q[1]));
  const mids=(t.mid||[]).map(m=>({w:Math.max(60,m.w),n:m.n,p:tb(m.p)}));streams=(t.st||[]).map(tb);
  const ridges=(t.rd||[]).map(r=>({h:r.h,n:r.n,p:tb(r.p)})),hills=(t.hl||[]).map(h=>{const[x,y]=toB(h[0],h[1]);return{x,y,r:h[2],h:h[3],n:h[4]}});
  /* water raster: positive is water */
  const C=40,X0=-800,Y0=-800,NX=Math.ceil((W+1600)/C),NY=Math.ceil((H+1600)/C),WF=new Float32Array(NX*NY),nz=(x,y)=>.6*Math.sin(x/170+ph[1])*Math.cos(y/190+ph[2])+.4*Math.sin((x+y)/90);
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const bx=X0+(i+.5)*C,by=Y0+(j+.5)*C,[ex,ey]=toW(bx,by);WF[j*NX+i]=g?gw(ex,ey)-.5:-1}
  if(g)for(let pass=0;pass<4;pass++){/* soften the 100 m steps of the source grid */const tmp=new Float32Array(WF),hz=pass%2===0;
   for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){let s=0,n=0;for(let d=-2;d<=2;d++){const ii=hz?i+d:i,jj=hz?j:j+d;if(ii<0||jj<0||ii>=NX||jj>=NY)continue;s+=tmp[jj*NX+ii];n++}WF[j*NX+i]=s/n}}
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const bx=X0+(i+.5)*C,by=Y0+(j+.5)*C,k=j*NX+i;let v=WF[k]+(g?.08*nz(bx,by):0);for(const m of mids)v=Math.max(v,(m.w/2-segDist(bx,by,m.p)[0])/80);WF[k]=v}
  const cell=(x,y)=>clamp(Math.floor((y-Y0)/C),0,NY-1)*NX+clamp(Math.floor((x-X0)/C),0,NX-1);
  const carve=(x0,y0,x1,y1,r)=>{let n=0;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i;if(WF[k]<=0)continue;const bx=X0+(i+.5)*C,by=Y0+(j+.5)*C;if(segDist(bx,by,[[x0,y0],[x1,y1]])[0]<r){WF[k]=-.12;n++}}return n};
  /* roads out of the place, toward the real neighbours */
  const re=fld?(s.roads||[]).map(r=>({_b:r.b,_n:r.n})):ADJ[sid].filter(e=>e.k==='road'||e.k==='trail'||e.k==='portage');
  for(const e of re){const b=e._b!=null?e._b:edgeBearing(sid,e),dx=Math.sin(b),dy=-Math.cos(b),[ux,uy]=[dx*cph+dy*sph,-dx*sph+dy*cph],q=R()*6,pts=[];let last=null;
   for(let d=0;d<4200;d+=40){const w=55*Math.sin(d/480+q)*Math.min(1,d/400),x=AX+ux*d-uy*w,y=AY+uy*d+ux*w;pts.push([x,y]);last=[x,y];if(x<-60||y<-60||x>W+60||y>H+60)break}
   pts.n=e._n||SI[e.to].n;roads.push(pts)}
  if(!roads.length){const pts=[];for(let y=-20;y<=H+20;y+=40)pts.push([W/2+120*Math.sin(y/400+ph[1]),y]);roads.push(pts)}
  /* bridges and fords where the roads cross water, and a couple more on the smaller rivers */
  let bridged=0;for(let ri=0;ri<roads.length;ri++){const r=roads[ri];for(let k=0;k<r.length;k++){if(WF[cell(...r[k])]<=0)continue;let e=k;while(e<r.length&&WF[cell(...r[e])]>0)e++;
   if(e<r.length&&(e-k)*40<=700){for(let q=Math.max(0,k-1);q<e;q++)carve(r[q][0],r[q][1],r[q+1][0],r[q+1][1],34);if(!bridged++)labels.push(['Bridge',r[k][0]+60,r[k][1]-40]);k=e}
   else{roads[ri]=r.slice(0,k);break}}}
  roads=roads.filter(r=>r.length>1);for(const r of roads)if(r.n){const l=r[r.length-1],ex=l[0]<-40||l[1]<-40||l[0]>W+40||l[1]>H+40;labels.push([ex?`To ${r.n}`:`Landing for ${r.n}`,clamp(l[0],170,W-170),clamp(l[1],110,H-110)])}
  for(const m of mids){const inF=m.p.filter(q=>q[0]>200&&q[0]<W-200&&q[1]>150&&q[1]<H-150);for(let f=0;f<2&&inF.length>3;f++){const q=inF[Math.floor(R()*inF.length)];if(carve(q[0]-1,q[1],q[0]+1,q[1],70))labels.push(['Ford',q[0]+70,q[1]+50])}}
  /* make sure the attackers can reach the defenders */
  const land=k=>WF[k]<=0,seen=new Uint8Array(NX*NY),qq=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const bx=X0+(i+.5)*C,by=Y0+(j+.5)*C,k=j*NX+i;if(land(k)&&bx>ZA[0]&&bx<ZA[2]&&by>ZA[1]&&by<ZA[3]){seen[k]=1;qq.push(k)}}
  while(qq.length){const k=qq.pop(),i=k%NX,j=(k/NX)|0;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=NX||jj>=NY)continue;const kk=jj*NX+ii;if(!seen[kk]&&land(kk)){seen[kk]=1;qq.push(kk)}}}
  if(!seen[cell(AX,AY+60)]&&!seen[cell(FD[0],FD[1])]){carve(W/2,H-200,AX,AY,60);labels.push(['Ford',AX+90,(AY+H-200)/2])}
  const wAt=(x,y)=>{const fi=(x-X0)/C-.5,fj=(y-Y0)/C-.5,i0=clamp(Math.floor(fi),0,NX-2),j0=clamp(Math.floor(fj),0,NY-2),fx=clamp(fi-i0,0,1),fy=clamp(fj-j0,0,1),k=j0*NX+i0;
   return WF[k]*(1-fx)*(1-fy)+WF[k+1]*fx*(1-fy)+WF[k+NX]*(1-fx)*fy+WF[k+NX+1]*fx*fy};
  water=(x,y)=>wAt(x,y)>0;
  /* distance to water, for beaches and banks */
  const DW=new Float32Array(NX*NY);for(let k=0;k<NX*NY;k++)DW[k]=WF[k]>0?0:1e6;const D2=C*1.414;
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i;if(i)DW[k]=Math.min(DW[k],DW[k-1]+C);if(j)DW[k]=Math.min(DW[k],DW[k-NX]+C);if(i&&j)DW[k]=Math.min(DW[k],DW[k-NX-1]+D2);if(j&&i<NX-1)DW[k]=Math.min(DW[k],DW[k-NX+1]+D2)}
  for(let j=NY-1;j>=0;j--)for(let i=NX-1;i>=0;i--){const k=j*NX+i;if(i<NX-1)DW[k]=Math.min(DW[k],DW[k+1]+C);if(j<NY-1)DW[k]=Math.min(DW[k],DW[k+NX]+C);if(i<NX-1&&j<NY-1)DW[k]=Math.min(DW[k],DW[k+NX+1]+D2);if(j<NY-1&&i)DW[k]=Math.min(DW[k],DW[k+NX-1]+D2)}
  const dAt=(x,y)=>{const fi=(x-X0)/C-.5,fj=(y-Y0)/C-.5,i0=clamp(Math.floor(fi),0,NX-2),j0=clamp(Math.floor(fj),0,NY-2),fx=clamp(fi-i0,0,1),fy=clamp(fj-j0,0,1),k=j0*NX+i0;return DW[k]*(1-fx)*(1-fy)+DW[k+1]*fx*(1-fy)+DW[k+NX]*(1-fx)*fy+DW[k+NX+1]*fx*fy};
  /* wet ground, if not yet drained */
  if(t.wet&&yr<t.dry){const n=Math.round(t.wet*4*(yr<t.dry-25?1:.5));for(let i=0;i<n;i++){let bx=0,by=0,bd=1e9;for(let k=0;k<25;k++){const x=300+R()*(W-600),y=250+R()*(H-500);if(water(x,y)||atTown&&Math.abs(x-AX)<420&&Math.abs(y-AY)<300)continue;const d=dAt(x,y)+R()*500;if(d<bd){bd=d;bx=x;by=y}}
   if(bd<1e9)swamps.push({x:bx,y:by,rx:170+R()*200*t.wet,ry:150+R()*160*t.wet,k:5,p:R()*6})}if(swamps.length&&t.wn)labels.push([t.wn,swamps[0].x,swamps[0].y])}
  const ro=t.ro==null?.3:t.ro,amp=.3+2.2*ro;
  /* a creek, where the map knows of none: most of this country is cut by small streams, and many a fight was for a creek line.
     It follows the low ground across the field between the armies, or down one flank, and runs out into any lake or river it meets. */
  if(!streams.length&&!mids.length&&!hs&&R()<.65){const h0=(x,y)=>roll(x,y)+ridges.reduce((t2,r)=>{const[d,sg]=segDist(x,y,r.p);return t2+r.h*smst(-110,170,sg>0?d:-d)},0)+hills.reduce((t2,k)=>t2+k.h*Math.exp(-2*((x-k.x)**2+(y-k.y)**2)/(k.r*k.r)),0);
   const across=R()<.7,pts=[];if(across){let y=ZD[3]+60+(ZA[1]-120-ZD[3]-60)*(.25+R()*.5);if(atTown&&Math.abs(y-AY)<320)y=AY+340;
    for(let x=-60;x<=W+60;x+=80){let by=y,bv=1e9;for(const dy of[-50,-25,0,25,50]){const v=h0(x+40,y+dy)+Math.abs(dy)*.01+R()*.4;if(v<bv){bv=v;by=y+dy}}y=clamp(by,ZD[3]-40,ZA[1]-40);if(pts.length>2&&water(x,y))break;pts.push([x,y])}}
   else{let x=R()<.5?380+R()*260:W-380-R()*260;if(atTown&&Math.abs(x-AX)<420)x=AX+(x<AX?-440:440);for(let y=-60;y<=H+60;y+=80){let bx=x,bv=1e9;for(const dx of[-50,-25,0,25,50]){const v=h0(x+dx,y+40)+Math.abs(dx)*.01+R()*.4;if(v<bv){bv=v;bx=x+dx}}x=clamp(bx,200,W-200);if(pts.length>2&&water(x,y))break;pts.push([x,y])}}
   if(pts.length>4){streams.push(pts);labels.push(['Creek',pts[Math.floor(pts.length*.3)][0],pts[Math.floor(pts.length*.3)][1]-46]);
    /* where a road crosses it, a ford */let fd=0;for(const r of roads){if(fd>=2)break;for(let k=0;k<r.length-1;k++){let hit=null;for(let q=0;q<pts.length-1&&!hit;q++){const d=segDist(r[k][0],r[k][1],[pts[q],pts[q+1]])[0];if(d<30)hit=r[k]}if(hit){labels.push(['Ford',hit[0]+60,hit[1]+36]);fd++;break}}}}}
  height=(x,y)=>{const wv=wAt(x,y);if(wv>0)return .5-10.5*smst(0,.09,wv);let h=9*Math.min(1.3,amp)+roll(x,y)*amp;
   for(const r of ridges){const[d,sg]=segDist(x,y,r.p),sd=sg>0?d:-d;h+=r.h*smst(-110,170,sd)}
   for(const k of hills)h+=k.h*Math.exp(-2*((x-k.x)**2+(y-k.y)**2)/(k.r*k.r));
   for(const sw of swamps)if(SCEN.inSw(sw,x,y))h=Math.min(h,-1);
   h=Math.max(.5,h);const dw=dAt(x,y),fl=90+260*ro;if(dw<fl)h=.5+(h-.5)*smst(0,fl,dw);
   for(const p of streams){const d=segDist(x,y,p)[0];if(d<70)h=Math.min(h,d<22?-3.8-1.5*(1-d/22):-3.8+(h+3.8)*smst(22,70,d))}
   return h};
  /* woods and clearings: thinned as farms spread over the century */
  let cl=clamp((yr-(t.y0||1800))/75,0,.85);if(s.k==='city')cl=Math.min(.95,cl+.15);if(indOwn)cl=Math.min(cl,.12);
  const cover=(t.fo==null?.9:t.fo)*(1-cl),nW=Math.round(4+30*cover);
  for(let i=0;i<nW*2&&woods.length<nW;i++){const x=150+R()*(W-300),y=120+R()*(H-240),r=100+R()*(90+170*cover);if(water(x,y))continue;if(atTown&&Math.abs(x-AX)<320&&Math.abs(y-AY)<260)continue;
   if(Math.abs(x-W/2)<820&&(Math.abs(y-FA[1])<110||Math.abs(y-FD[1])<110))continue;woods.push([x,y,r])}
  const nF=Math.round(1+9*cl*(1-.5*ro));for(let i=0;i<nF*3&&fields.length<nF;i++){const f={x:300+R()*(W-600),y:250+R()*(H-500),w:240+R()*240,h:150+R()*140,a:R()*.4-.2};
   if(water(f.x,f.y)||water(f.x+f.w,f.y+f.h)||atTown&&Math.abs(f.x+f.w/2-AX)<380&&Math.abs(f.y+f.h/2-AY)<300)continue;fields.push(f);
   if(cl>.25){const c=Math.cos(f.a),n=Math.sin(f.a),P=[[0,0],[f.w,0],[f.w,f.h],[0,f.h]].map(([u,v])=>[f.x+u*c-v*n,f.y+u*n+v*c]);for(let k=0;k<4;k++)if(R()<.65)fences.push([P[k],P[(k+1)%4]])}
   if(cl>.35&&R()<.6)houses.push([f.x+f.w*R(),f.y-30,R()*.6-.3])}
  /* names on the ground */
  const inside=(x,y)=>x>220&&x<W-220&&y>140&&y<H-140;
  if(g){let lb=null,bd=1e9;for(let j=0;j<NY;j+=2)for(let i=0;i<NX;i+=2){const x=X0+(i+.5)*C,y=Y0+(j+.5)*C;if(!inside(x,y)||wAt(x,y)<=.15||wAt(x+160,y)<=0||wAt(x-160,y)<=0||wAt(x,y+80)<=0||wAt(x,y-80)<=0)continue;const d=Math.hypot(x-AX,y-AY);if(d<bd){bd=d;lb=[x,y]}}
   const ln=!fld&&LAKE_OF[sid]&&D.L[LAKE_OF[sid]]?D.L[LAKE_OF[sid]].n:(t.rn||[]).filter(n=>!mids.some(m=>m.n===n)).map(RIVN)[0];if(lb&&ln)labels.push([ln,lb[0],lb[1]])}
  for(const m of mids){const q=m.p.filter(p=>inside(p[0],p[1]));if(q.length&&m.n){const p=q[Math.floor(q.length/2)];labels.push([RIVN(m.n),p[0]+90,p[1]+60])}}
  const seenR={};for(const r of ridges){if(seenR[r.n])continue;let bp=null,bd=1e9;for(const p of r.p){const d=Math.hypot(p[0]-W/2,p[1]-H/2);if(inside(p[0],p[1])&&d<bd){bd=d;bp=p}}if(bp){seenR[r.n]=1;labels.push([r.n,bp[0],bp[1]-60])}}
  for(const k of hills)if(k.n&&inside(k.x,k.y))labels.push([k.n,k.x,k.y-40]);
  G={water,height}}
 if(!hs){const cx0=AX,cy0=AY;if(!fld)labels.unshift([s.n,cx0,cy0-280]);
  /* the town itself: as many houses as its size, along streets round an open square (an Indigenous town round its council ground) */
  const realFort=!!fort&&/^fort_/.test(s.k),lvl=Math.max(atTown&&st&&st.lv?lvOf(sid):1,atTown&&HISTC[sid]&&HISTC[sid].minL||1),ty=STYPE(s);
  const nH=!atTown?0:realFort?{fort_wood:4,fort_earth:4,fort_stone:3}[s.k]:ty==='civ'?[8,16,26,40,56][lvl-1]:ty==='ind'?[8,14,22][lvl-1]:ty==='naval'?16:8;
  const Rt=atTown&&!realFort?120+26*Math.sqrt(nH):0;let ra=0;{let bd=1e9;for(const r of roads)for(let k=0;k<r.length-1;k++){const d=Math.hypot(r[k][0]-cx0,r[k][1]-cy0);if(d<bd&&d<Rt+200){bd=d;ra=Math.atan2(r[k+1][1]-r[k][1],r[k+1][0]-r[k][0])}}}
  if(realFort||!atTown){for(let i=0;i<nH;i++){const q=R()*PI*2,r=fort?280+R()*160:60+R()*240;const x=cx0+Math.cos(q)*r*1.3,y=cy0+Math.sin(q)*r*.7;if(!water(x,y))houses.push([x,y,R()*.6-.3])}}
  plan=null;if(atTown&&!realFort){/* the town as a battle map: streets, blocks, the square, its walls and towers (06b_townplan) */
   const kind=fort?(fort==='fort_stone'?'stone':fort==='fort_earth'?'earth':'wood'):null;
   plan=townPlan({cx:cx0,cy:cy0,ra,lvl,ty,kind,water,R,FA,roads,hist:HISTC[sid],W,H,yMax:ZA[1]-260,streams,have:new Set(labels.map(l=>l[0]))});for(const l of plan.labels)if(!labels.some(m=>m[0]===l[0]))labels.push(l);if(plan.hAdd){const h1=height;height=(x,y)=>h1(x,y)+plan.hAdd(x,y)}const inT=(x,y,m)=>plan.inTown(x,y,m);
   houses=houses.filter(h=>!inT(h[0],h[1],80));fences=fences.filter(f=>!inT(f[0][0],f[0][1],40)&&!inT(f[1][0],f[1][1],40));
   fields=fields.filter(f=>![[0,0],[f.w,0],[f.w,f.h],[0,f.h]].some(([u,v])=>inT(f.x+u*Math.cos(f.a)-v*Math.sin(f.a),f.y+u*Math.sin(f.a)+v*Math.cos(f.a),70)));
   woods=woods.filter(([x,y,r])=>{const d=Math.hypot(cx0-x,cy0-y)||1,k=Math.min(d,r*.85);return!plan.inTown(x+(cx0-x)/d*k,y+(cy0-y)/d*k,70)});
   houses.push(...plan.houses);fences.push(...plan.fences);roads=plan.roads;woods.push(...plan.trees);
   if(kind){walls=plan.walls;fortGates=plan.gates;fortPoly=plan.poly;fortKind=kind;fortR=Math.max(plan.a,plan.b);fortDitch=plan.ditch;
    const dch=fortDitch,h0=height;if(dch)height=(x,y)=>{let v=h0(x,y);if(segDist(x,y,dch[0])[0]<20)v-=4;return v};
    const lp=plan.poly.reduce((a2,p)=>p[1]>a2[1]?p:a2,plan.poly[0]);labels.push([bName(defF,'def',bl(sid,'def'),sid),plan.cx,Math.min(H-120,lp[1]+70)])}
   const tp=plan.poly?plan.poly.reduce((a2,p)=>p[1]<a2[1]?p:a2,plan.poly[0])[1]:plan.cy-plan.b;if(labels[0]&&labels[0][0]===s.n){labels[0][1]=plan.cx;labels[0][2]=Math.max(90,tp-60)}}
  const townWall=!!plan&&!!plan.poly;

  if(fort&&!townWall&&!plan){const kind=fort==='fort_stone'?'stone':fort==='fort_earth'?'earth':'wood',h=kind==='stone'?160:kind==='earth'?135:115,g=24;let poly;
   if(kind==='wood')poly=[[-h,-h],[h,-h],[h,h],[g,h],[-g,h],[-h,h]];
   else{poly=[];for(let k=0;k<8;k++){const q=-PI/2+k*PI/4,r=k%2?h*1.4:h*.95;if(k===4){poly.push([g,r]);poly.push([-g,r])}else poly.push([Math.cos(q)*r,Math.sin(q)*r])}}
   poly=poly.map(([x,y])=>[cx0+x,cy0+y]);const gi=poly.findIndex(p=>Math.abs(p[0]-(cx0+g))<1&&p[1]>cy0);
   walls=[];fortGates=[];for(let k=0;k<poly.length;k++){const a2=poly[k],b2=poly[(k+1)%poly.length];if(k===gi)fortGates.push([a2,b2]);else walls.push([a2,b2])}
   fortPoly=poly;fortKind=kind;fortR=kind==='wood'?h*1.2:h*1.4;
   if(kind!=='wood'){fortDitch=[poly.concat([poly[0]]).map(([x,y])=>[cx0+(x-cx0)*1.3,cy0+(y-cy0)*1.3])]}
   const inP=(x,y)=>{let o=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)o=!o}return o},h0=height,dch=fortDitch;
   height=(x,y)=>{let v=h0(x,y);if(inP(x,y))v+=4;else if(dch&&segDist(x,y,dch[0])[0]<20)v-=5;return v};
   if(kind==='wood'){houses.push([cx0-h+28,cy0-h+28,0]);houses.push([cx0+h-28,cy0+h-28,0])}else houses.push([cx0,cy0-20,0]);
   labels.push([KN[fort],cx0,cy0+h*1.45+50])}}
 /* put the armies on dry land: lines in front, light troops on the flanks, guns and horse behind */
 const landFix=(x,y)=>{const ok=(x,y)=>x>150&&y>150&&x<W-150&&y<H-150&&!water(x,y);x=clamp(x,150,W-150);y=clamp(y,150,H-150);if(ok(x,y))return[x,y];
  for(let r=40;r<1400;r+=40)for(let k=0;k<16;k++){const q=k/16*2*PI,xx=x+Math.cos(q)*r,yy=y+Math.sin(q)*r;if(ok(xx,yy))return[xx,yy]}return[x,y]};
 const place=(list,side,Fp,u,att)=>{const fac=att?a.f:defF,coats=F[fac].coats||{},v=[-u[1],u[0]];
  const lines=list.filter(x=>KLINE[x.u.t]),light=list.filter(x=>KLIGHT[x.u.t]),guns=list.filter(x=>KGUN[x.u.t]),horse=list.filter(x=>KHORSE[x.u.t]);
  const put=(off,back,o)=>{const[x,y]=landFix(Fp[0]+v[0]*off-u[0]*back,Fp[1]+v[1]*off-u[1]*back);units.push([side,o.u.t,o.u.n,x,y,null,null,Object.assign({men:Math.max(10,Math.round(window.TH.T[o.u.t].men*clamp(o.u.s,.1,1))),vet:o.u.v||0,eq:eqFx(o.u),hon:(o.u.h||[]).length,coat:coats[o.u.t]},eraKit(fac,o.u.t))]);map.push({i:units.length-1,u:o.u,att})};
  lines.forEach((o,i)=>put((i-(lines.length-1)/2)*240,0,o));
  light.forEach((o,i)=>put((i%2?1:-1)*(300+lines.length*120+Math.floor(i/2)*200),-40,o));
  guns.forEach((o,i)=>put((i-(guns.length-1)/2)*200,170,o));
  horse.forEach((o,i)=>put(i%2?900:-900,230,o))};
 const defList=[...foes.flatMap(b=>b.u.map(u=>({u}))),...gar.map(u=>({u}))].slice(0,16),attList=a.u.map(u=>({u})).slice(0,14);
/* the siege works carried onto the field: approach trenches bring the storming army close under the walls, behind earthworks */
  if(fortPoly&&!hs){const swk=(st.swk&&st.swk[sid])||(st.siege[sid]&&st.siege[sid].w)||null;if(swk){swOn=Object.assign({},swk);
   if(swk.trench){const wb=Math.max(...fortPoly.map(p=>p[1])),top=Math.min(ZA[1],wb+340);if(top<ZA[1]){const d=ZA[1]-top;ZA[1]-=d;ZA[3]-=d;FA[1]-=d}
    const tx=fortPoly.reduce((t,p)=>t+p[0],0)/fortPoly.length;for(let k=-2;k<=2;k++){const x0=tx+k*150-60,x1=x0+120,y=ZA[1]-22;if(!water(x0,y)&&!water(x1,y))preWorks.push({t:'earth',side:attS,x0,y0:y,x1,y1:y})}
    if(swk.battery)for(const k of[-1,1]){const x0=tx+k*230-40,y=ZA[1]-60;if(!water(x0,y))preWorks.push({t:'earth',side:attS,x0,y0:y,x1:x0+80,y1:y})}}}}
 if(fortPoly||plan){const cx0=plan?plan.cx:AX,cy0=plan?plan.cy:AY,coats=F[defF].coats||{},tips=fortPoly?fortPoly.filter(([x,y])=>Math.hypot(x-cx0,y-cy0)>fortR*.8).map(([x,y])=>[cx0+(x-cx0)*.68,cy0+(y-cy0)*.68]):[];
  const tipsS=plan&&plan.gunSpots.length?plan.gunSpots:tips.slice().sort((p,q)=>q[1]-p[1]);let gk=0,ik=0;const angs=[PI/2,PI/2-.7,PI/2+.7,0,PI,PI/2-1.4,PI/2+1.4,-PI/2,-PI/2+.8,-PI/2-.8];
  /* the garrison mans the walls: foot just inside the parapet, most of it on the side the enemy comes from; the rest stand at the crossings of the streets behind, one company on the square */
  const spots=[];if(fortPoly){const segs=walls.concat(fortGates);for(const[p0,p1]of segs){const L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),n=Math.max(1,Math.round(L/60));for(let k=0;k<n;k++){const t2=(k+.5)/n,x=p0[0]+(p1[0]-p0[0])*t2,y=p0[1]+(p1[1]-p0[1])*t2,d=Math.hypot(x-cx0,y-cy0)||1,ix=x-(x-cx0)/d*30,iy=y-(y-cy0)/d*30;if(!water(ix,iy))spots.push([ix,iy,Math.hypot(ix-FA[0],iy-FA[1])])}}
   spots.sort((p,q)=>p[2]-q[2])}
  const ss=(plan?plan.spots:[]).map(([x,y])=>[x,y,Math.hypot(x-FA[0],y-FA[1])]).sort((p,q)=>p[2]-q[2]);
  const used=[],foot=defList.filter(o=>!KGUN[o.u.t]&&!KHORSE[o.u.t]),keep=foot.length>=3?foot[foot.length-1]:null,onWall=fortPoly?Math.ceil(foot.length*.6):0;let fi=0;
  const take=(list,gap)=>{const sp=list.find(p=>!used.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<gap));if(sp)used.push(sp);return sp};
  for(const o of defList){let x,y,f,sp=null,out=false;
   if(KGUN[o.u.t]){if(fortPoly&&gk<tipsS.length){[x,y]=tipsS[gk++];f=Math.atan2(y-cy0,x-cx0)}else sp=take(ss,150)}
   else if(KHORSE[o.u.t])sp=take(ss.slice().reverse(),160);
   else if(o===keep){x=cx0;y=cy0}
   else{if(fi++<onWall){sp=take(spots,130);out=!!sp}if(!sp)sp=take(ss,150)}
   if(sp){x=sp[0];y=sp[1];f=out?Math.atan2(y-cy0,x-cx0):Math.atan2(FA[1]-y,FA[0]-x)}
   else if(x==null){const q=angs[ik%angs.length];ik++;x=cx0+Math.cos(q)*30;y=cy0+Math.sin(q)*30}
   if(f==null)f=Math.atan2(FA[1]-cy0,FA[0]-cx0);
   units.push([defS,o.u.t,o.u.n,x,y,null,f,Object.assign({men:Math.max(10,Math.round(window.TH.T[o.u.t].men*clamp(o.u.s,.1,1))),vet:o.u.v||0,eq:eqFx(o.u),hon:(o.u.h||[]).length,coat:coats[o.u.t]},eraKit(defF,o.u.t))]);map.push({i:units.length-1,u:o.u,att:false})}
  place(attList,attS,FA,UA,true)}
 else{place(defList,defS,FD,UD,false);place(attList,attS,FA,UA,true)}if(ambushNow)for(const q of units){if(q[0]===defS)q[6]=R()<.5?0:Math.PI}
 /* reinforcements march on from their own edge of the field */
 const reinf=(arr,side,Fp,u0,att,t0)=>{let k=0;const fac=arr[0]&&arr[0].f;for(const b of arr){const coats=F[b.f].coats||{};for(const u of b.u.slice(0,10-k)){const v=[-u0[1],u0[0]],off=((k%5)-2)*220,x=clamp(Fp[0]-u0[0]*300+v[0]*off,150,W-150),y=clamp(Fp[1]-u0[1]*300+v[1]*off,150,H-150);const[lx,ly]=landFix(x,y);
   units.push([side,u.t,u.n,lx,ly,null,null,Object.assign({men:Math.max(10,Math.round(window.TH.T[u.t].men*clamp(u.s,.1,1))),vet:u.v||0,eq:eqFx(u),hon:(u.h||[]).length,coat:coats[u.t],arr:t0+k*15+(Math.floor(k/5))*60},eraKit(b.f,u.t))]);map.push({i:units.length-1,u,att});k++}}};
 reinf(reA,attS,[FA[0],H-120],UA,true,140);reinf(reD,defS,[FD[0],120],UD,false,170);
 {const[x,y]=landFix(FA[0]-UA[0]*260,FA[1]-UA[1]*260);units.push([attS,'gen',`${a.n} and staff`,x,y,'all',null,{vet:gen(a).rk||0}])}
 if(foes[0]){const[x,y]=landFix(FD[0]-UD[0]*(atTown?1000:320),FD[1]-UD[1]*(atTown?1000:320));units.push([defS,'gen',`${foes[0].n} and staff`,x,y,'all',null,{vet:gen(foes[0]).rk||0}])}
 const nm=hs?`${atTown?'':fld?'Battle near ':'Battle of '}${s.n}`:`${atTown?'':fld?'Battle near ':'Battle of '}${s.n}`,riv=(t.rn||[]).filter(n=>!(t.mid||[]).some(m=>m.n===n)).map(RIVN)[0]||(t.rn||[]).map(RIVN)[0];
 const sc={tech:{[attS]:batMods(a.f),[defS]:batMods(defF)},id:'camp_'+sid,objK:fort&&/^fort_/.test(s.k)?'fort':atTown?'town':'field',objN:s.n,name:nm,date:`${SEAS[st.season]} ${st.year}`,place:hs?hs.place:`${s.n}${!fld&&LAKE_OF[sid]&&D.L[LAKE_OF[sid]]?', on '+D.L[LAKE_OF[sid]].n:riv?', on the '+riv:''}${D.P[PROV_OF[sid]].n!==s.n?', '+D.P[PROV_OF[sid]].n+' district':''}`,
  blurb:`${a.n}'s ${F[a.f].short} army attacks ${foes[0]?foes[0].n+"'s "+F[defF].short+' army':'the '+F[defF].short+' garrison'}${atTown?' at '+s.n:''}.${hs?` The fighting is on the same ground as the ${hs.name.replace(/^The /,'')} battle of ${hs.date.slice(-4)}.`:''}`,hist:'A campaign battle. Its result carries back to the campaign map.',
  win:null,attacker:attS,defendUntil:fort||plan?1e9:900,holdHouses:atTown?1:0,works:{[defS]:(foes.some(entrenched)&&!fort?3:0)+(fort?3:atTown?2:1)+(yr>=1850?2:0)+(yr>=1862?2:0),[attS]:yr>=1855?2:0},edge,face,
  season:SEASK[st.season],light:'afternoon',snow:st.season===3,weather:st.season===3?'clear':R()<.2?'rain':'clear',hasWater:!!(t.w||(t.mid||[]).length||streams.length||hs),
  water,height,swamps,woods,walls,streams,fences,fields,roads,houses,labels,
  dig:yr>=1861?2:yr>=1855?1:0,
  sig:{[attS]:sigOf(a.f)?{[sigOf(a.f).t]:sigOf(a.f).b}:null,[defS]:sigOf(defF)?{[sigOf(defF).t]:sigOf(defF).b}:null},
  quality:{[attS]:genMul(a,'att'),[defS]:foes[0]?genMul(foes[0],'def',null,atTown):1},gmo:{[attS]:(hasT(a,'beloved')?6:0)+folMo(a),[defS]:(foes[0]&&hasT(foes[0],'beloved')?6:0)+(foes[0]?folMo(foes[0]):0)-(ambushNow?14:0)-(foes.some(forcedNow)?8:0)},
  W,H,pontoons:{[attS]:has(a.f,'pontoons')?2:0,[defS]:has(defF,'pontoons')?1:0},zones:{[defS]:ZD,[attS]:ZA},units,_map:map,walls,gates:fortGates,ditch:fortDitch||[],wallK:fortKind,wallSide:fortPoly?defS:null,fortC:fortPoly?(plan?[plan.cx,plan.cy]:[AX,AY]):null,fortR,fortIn:plan&&plan.poly?plan.poly:null,sw:swOn,preWorks,inner:plan&&plan.inner||null,rally:plan?(plan.inner?[[plan.cx,plan.cy],...[0,1,2,3].map(k=>[plan.cx+Math.cos(k*PI/2)*45,plan.cy+Math.sin(k*PI/2)*35])]:[[plan.cx,plan.cy],...plan.spots.filter(p=>Math.hypot(p[0]-plan.cx,p[1]-plan.cy)<380).sort((p,q)=>Math.hypot(p[0]-plan.cx,p[1]-plan.cy)-Math.hypot(q[0]-plan.cx,q[1]-plan.cy)).slice(0,6)]):null,towers:plan?plan.towers:[],obj:plan&&!plan.poly?{x:plan.cx,y:plan.cy,n:s.n,k:'town'}:undefined,wallDmg:fortPoly?((st.breach&&st.breach[sid])||(st.siege[sid]?Math.min(.9,st.siege[sid].t/(holdOf(sid)||1)*.9):0)):0,
  landing:amphib?attS:null,ambush:indAmb?indAmb:undefined,ambushT:indAmb?240:0};
 return sc}

