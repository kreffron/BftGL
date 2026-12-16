/* ---------------- towns and cities as battle maps ----------------
A settlement is laid out on a street grid squared to its main road: blocks of houses fronting the streets with yards
behind, an open square in the middle with the church and the court or market house on it, warehouses on the
waterfront. It grows with its level, as Medieval II's settlements do: a village round a green, a town of a few
blocks, a large town, a city, and a great city whose square is a citadel inside the outer walls. Walls follow the
edge of the town with towers along them and a gate wherever a road comes in; the roads end in its streets.
House entries are [x,y,yaw,kind]: 0 cottage, 1 town house, 2 church, 3 hall, 4 warehouse, 5 blockhouse, 6 longhouse. */
const HK_={cot:0,row:1,church:2,hall:3,store:4,block:5,long:6,hull:7},HSZ_=[[16,11],[15,10],[33,14],[22,15],[28,12],[14,14],[30,10],[34,9]];
/* the larger places as they were, at least in part: how their streets ran, what stood on the square, the fort that guarded
them and where it stood, the navy yard, the common, the hill. The level and the defences still decide how big the town is
and how strong its walls; these only shape it. plan: grid, radial (streets fanning out from the square, after L'Enfant's
Washington), river (a long town strung along the water), crooked (old lanes), twin (an upper town on the heights over a
lower town on the water). A fort stands on the shore beyond the end of town, on a point out in the water, or on the heights
behind; minL is the least size the place is drawn at. */
const HISTC={
 york:{church:"St. James' Church",hall:'Parliament Buildings',square:'Market Square',street:'King Street',fort:{n:'Fort York',at:'shore-end'},yard:'Dockyard'},
 kingston:{church:"St. George's Church",square:'Market Square',street:'King Street',fort:{n:'Fort Henry',at:'point'},yard:'Navy Yard, Point Frederick',minL:3},
 montreal:{plan:'river',church:'Notre-Dame',hall:'Château Ramezay',square:"Place d'Armes",common:'Champ de Mars',street:'Rue Notre-Dame',minL:4},
 quebec:{plan:'twin',church:'Notre-Dame Cathedral',hall:'Château Saint-Louis',square:"Place d'Armes",street:'Rue Saint-Louis',citadel:'Citadel, Cap Diamant',minL:4},
 troisrivieres:{plan:'river',church:'Parish Church',street:'Rue Notre-Dame'},
 halifax:{church:"St. Paul's Church",square:'Grand Parade',citadel:'Citadel Hill',yard:'Naval Dockyard',minL:3},
 saintjohn:{fort:{n:'Fort Howe',at:'height'}},
 buffalo:{plan:'radial',square:'Niagara Square',street:'Main Street',minL:2},
 sackets:{fort:{n:'Fort Tompkins',at:'shore-end'},yard:'Navy Yard'},
 albany:{plan:'river',church:"St. Peter's Church",hall:'Capitol',street:'State Street'},
 plattsburgh:{fort:{n:'Fort Moreau',at:'height'}},
 presqueisle:{yard:'Navy Yard, Erie'},
 cleveland:{square:'Public Square'},
 pittsburgh:{fort:{n:'Fort Pitt',at:'point'},square:'Market Square',street:'Market Street'},
 cincinnati:{square:'Public Landing',street:'Main Street'},
 stlouis:{plan:'river',street:'Rue Royale',fort:{n:'Fort San Carlos',at:'height'}},
 philadelphia:{plan:'penn',church:'Christ Church',hall:'State House',square:'Centre Square',street:'Market Street',minL:4},
 newyork:{plan:'crooked',church:'Trinity Church',hall:'City Hall',street:'Broadway',fort:{n:'Castle Clinton',at:'point'},minL:4},
 boston:{plan:'crooked',church:'Old North Church',hall:'Faneuil Hall',hall2:'Old State House',common:'Boston Common',hill:'Beacon Hill',street:'State Street',minL:4},
 baltimore:{church:'St. Paul\'s Church',fort:{n:'Fort McHenry',at:'point'},hill:'Federal Hill',street:'Baltimore Street',minL:4},
 washington:{plan:'radial',hall:'The Capitol',hall2:"President's House",street:'Pennsylvania Avenue',minL:3},
 norfolk:{fort:{n:'Fort Norfolk',at:'shore-end'},yard:'Gosport Navy Yard'},
 portsmouth:{fort:{n:'Fort Constitution',at:'point'},yard:'Navy Yard'},
 portland:{fort:{n:'Fort Preble',at:'point'}},
 richmond:{hall:'Virginia Capitol',hill:'Shockoe Hill'}};
function townPlan(o){const{lvl,ty,kind,water,R,FA}=o,PI=Math.PI,civ=ty!=='ind',hist=o.hist||{},labels=[],hills=[],clear=[],keep=[],radials=[];let cx=o.cx,cy=o.cy;
 const sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 /* where the water lies: a town on a lake or river runs along the shore, its waterfront on the water */
 let wv=[0,0],nw=0;for(const r of[300,550,850])for(let k=0;k<24;k++){const q=k/24*2*PI;if(water(cx+Math.cos(q)*r,cy+Math.sin(q)*r)){wv[0]+=Math.cos(q)*300/r;wv[1]+=Math.sin(q)*300/r;nw++}}
 const wet=civ&&nw>=3&&Math.hypot(wv[0],wv[1])>1.2,qa=Math.atan2(wv[1],wv[0]);
 /* otherwise the grid is squared to the road, turned so the long side of the town lies across the field */
 let ra;if(wet)ra=qa+PI/2;else{ra=((o.ra%PI)+PI)%PI;if(ra>PI/2)ra-=PI;if(Math.abs(ra)>PI/4)ra+=ra>0?-PI/2:PI/2}
 const L=civ?Math.min(Math.max(1,lvl),ty==='naval'?3:5):Math.min(Math.max(1,lvl),3);
 /* the streets curve a little and the grid leans a little, so no two towns are the same shape */
 const WA=civ?12+7*L:0,wl1=520+R()*520,wl2=560+R()*520,wp1=R()*6.3,wp2=R()*6.3,wsk=(R()-.5)*.07;
 const warp=(u,v)=>[u+WA*Math.sin(v/wl1+wp1)+wsk*v,v+WA*Math.sin(u/wl2+wp2)];
 const ca=Math.cos(ra),sa=Math.sin(ra),toW=(u,v)=>{const[p,q]=warp(u,v);return[cx+p*ca-q*sa,cy+p*sa+q*ca]},
  toL=(x,y)=>{const dx=x-cx,dy=y-cy,p=dx*ca+dy*sa,q=-dx*sa+dy*ca;let u=p,v=q;for(let k=0;k<6;k++){u=p-WA*Math.sin(v/wl1+wp1)-wsk*v;v=q-WA*Math.sin(u/wl2+wp2)}return[u,v]};
 const houses=[],fences=[],towers=[],gunSpots=[],trees=[],spots=[];
 /* a town of a level is a good stretch of the field: most of the fighting is in its streets */
 let P=civ?Object.assign({},[null,{nx:4,ny:3,bw:150,bh:100,st:60,sp:60,fill:.6},{nx:5,ny:4,bw:154,bh:104,st:62,sp:46,fill:.76},{nx:6,ny:5,bw:158,bh:108,st:64,sp:40,fill:.85},
  {nx:8,ny:6,bw:160,bh:110,st:64,sp:35,fill:.9},{nx:9,ny:7,bw:160,bh:110,st:66,sp:33,fill:.93}][L]):null;
 if(P&&hist.plan==='river'&&L>=2){P.nx+=2;P.ny=Math.max(3,P.ny-1)}
 const citH=civ&&!!kind&&!!hist.citadel&&L>=3,cit=!citH&&civ&&!!kind&&(L>=5||(L>=4&&kind!=='wood'));
 /* blocks of uneven size, streets of uneven width, and the square off to one side of the middle */
 let G=null,Ex,Ey,sexp;
 if(civ){const cw=[],rh=[],sx=[],sy=[];for(let i=0;i<P.nx;i++)cw.push(P.bw*(.78+.5*R()));for(let j=0;j<P.ny;j++)rh.push(P.bh*(.8+.45*R()));
  for(let i=0;i<=P.nx;i++)sx.push(P.st*(.85+.3*R()));for(let j=0;j<=P.ny;j++)sy.push(P.st*(.85+.3*R()));
  const jig=n=>n>=5?(R()<.6?(R()<.5?-1:1):0):0,pi=clamp(Math.floor((P.nx-1)/2)+jig(P.nx),1,Math.max(1,P.nx-2)),pj=clamp(Math.floor((P.ny-1)/2)+jig(P.ny),P.ny>2?1:0,Math.max(0,P.ny-2));
  for(const k of[pi,pi+1])sx[k]*=1.25;for(const k of[pj,pj+1])sy[k]*=1.25;
  const U0=[],U1=[],V0=[],V1=[];let t=0;for(let i=0;i<P.nx;i++){t+=sx[i];U0.push(t);t+=cw[i];U1.push(t)}const uE=t+sx[P.nx];t=0;for(let j=0;j<P.ny;j++){t+=sy[j];V0.push(t);t+=rh[j];V1.push(t)}const vE=t+sy[P.ny];
  const ou=(U0[pi]+U1[pi])/2,ov=(V0[pj]+V1[pj])/2;for(let i=0;i<P.nx;i++){U0[i]-=ou;U1[i]-=ou}for(let j=0;j<P.ny;j++){V0[j]-=ov;V1[j]-=ov}
  G={cw,rh,sx,sy,pi,pj,U0,U1,V0,V1,uA:-ou,uB:uE-ou,vA:-ov,vB:vE-ov};Ex=Math.max(ou,uE-ou)-P.st*.4;Ey=Math.max(ov,vE-ov)-P.st*.4;sexp=3}
 else{Ex=Ey=[0,170,230,290][L]+40;sexp=2}
 /* bring the waterfront down to the water, then keep the whole place on the field and clear of the attackers' ground */
 if(wet&&G){let ds=0;while(ds<1600&&!water(cx+Math.cos(qa)*ds,cy+Math.sin(qa)*ds))ds+=10;const m=clamp(ds-(-G.vA-10),-500,600);cx+=Math.cos(qa)*m;cy+=Math.sin(qa)*m}
 {const ex=Ex+70,ey=Ey+70;let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9;for(const[u,v]of[[ex,ey],[ex,-ey],[-ex,ey],[-ex,-ey]]){const[x,y]=toW(u,v);y0=Math.min(y0,y);y1=Math.max(y1,y);x0=Math.min(x0,x);x1=Math.max(x1,x)}
  if(o.yMax&&y1>o.yMax)cy-=y1-o.yMax;else if(y0<120)cy+=Math.min(120-y0,o.yMax?o.yMax-y1:1e9);if(o.W){if(x0<150)cx+=150-x0;else if(x1>o.W-150)cx-=x1-(o.W-150)}}
 const sup=(a,b,n,t)=>{const c=Math.cos(t),s=Math.sin(t);return[a*Math.sign(c)*Math.pow(Math.abs(c),2/n),b*Math.sign(s)*Math.pow(Math.abs(s),2/n)]};
 const inSup=(u,v,a,b,n=sexp)=>Math.pow(Math.abs(u/a),n)+Math.pow(Math.abs(v/b),n)<=1;
 /* yaw is given squared to the grid; it is turned to follow the curve of the street where the house stands */
 const addH=(u,v,yaw,k,to=houses,vr=0)=>{const la=yaw-ra,[x,y]=toW(u,v),[x2,y2]=toW(u+Math.cos(la)*6,v+Math.sin(la)*6);yaw=Math.atan2(y2-y,x2-x);if(water(x,y))return false;const[hl,hw]=HSZ_[k],c=Math.cos(yaw),s=Math.sin(yaw);
  for(const[f,l]of[[hl,hw],[hl,-hw],[-hl,hw],[-hl,-hw]])if(water(x+f*c-l*s,y+f*s+l*c))return false;to.push(vr?[x,y,yaw,k,vr]:[x,y,yaw,k]);return true};
 const named={},nameLm=(lm,p)=>{const key=lm==='church'?(named.church?null:'church'):named.hall?(named.hall2?null:'hall2'):'hall';if(!key)return;named[key]=1;if(hist[key])labels.push([hist[key],p[0],p[1]-58])};
 const nearWater=(u,v,r)=>{for(let k=0;k<8;k++){const q=k/8*2*PI,[x,y]=toW(u+Math.cos(q)*r,v+Math.sin(q)*r);if(water(x,y))return true}return false};
 let streets=[];
 if(civ){const key=(i,j)=>i+','+j,have=new Set(),blocks=[],sqs=[],com=[],lots=[],{U0,U1,V0,V1,pi,pj}=G,mid=(A,B,i)=>(A[i]+B[i])/2;
  const du=Math.max(1,Math.round((P.nx-1)/2*.6)),dv=Math.max(1,Math.round((P.ny-1)/2*.6));
  for(let i=0;i<P.nx;i++)for(let j=0;j<P.ny;j++){const bu=mid(U0,U1,i),bv=mid(V0,V1,j),bw=U1[i]-U0[i],bh=V1[j]-V0[j];
   if(i===pi&&j===pj)continue;
   /* a rounded, ragged edge: the corner blocks go, and some on the edge are only gardens */
   const fu=Math.max(Math.abs(U0[i]),Math.abs(U1[i])),fv=Math.max(Math.abs(V0[j]),Math.abs(V1[j]));if(!inSup(fu,fv,Ex+20+R()*60,Ey+20+R()*60))continue;
   if(hist.plan==='penn'&&L>=3&&Math.abs(i-pi)===du&&Math.abs(j-pj)===dv){sqs.push([bu,bv]);continue}
   if(hist.common&&L>=2&&j===P.ny-1&&Math.abs(i-pi)<=(L>=4?1:0)){com.push([bu,bv]);continue}
   const[x,y]=toW(bu,bv);if(water(x,y))continue;
   const edge=i===0||j===0||i===P.nx-1||j===P.ny-1,near=Math.abs(i-pi)<=1&&Math.abs(j-pj)<=1;
   if(!near&&R()<(edge?.16:.05)){lots.push({bu,bv,bw,bh});continue}
   have.add(key(i,j));blocks.push({bu,bv,bw,bh,i,j,edge,works:L>=3&&!near&&!edge&&R()<.07})}
  /* garden lots and orchards where a block was never built */
  for(const l of lots){const c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a2,b2])=>toW(l.bu+a2*(l.bw/2-6),l.bv+b2*(l.bh/2-6)));for(let k=0;k<4;k++)if(R()<.75)fences.push([c[k],c[(k+1)%4]]);if(R()<.6){const[x,y]=toW(l.bu,l.bv);trees.push([x,y,Math.min(l.bw,l.bh)*.42])}}
  const plazaAt=(i,j)=>i===pi&&j===pj;
  /* faces: the four sides of each block, each fronting a street; the ones on the square take the church and the hall */
  const faces=[];for(const b of blocks)for(const[di,dj]of[[0,-1],[0,1],[-1,0],[1,0]]){const ni=b.i+di,nj=b.j+dj,sq=plazaAt(ni,nj),out=!have.has(key(ni,nj))&&!sq;faces.push({b,di,dj,sq,out})}
  const sqF=faces.filter(f=>f.sq),land=new Map();for(let k=sqF.length-1;k>0;k--){const q=(R()*(k+1))|0;[sqF[k],sqF[q]]=[sqF[q],sqF[k]]}
  if(sqF.length){land.set(sqF[0],'church');if(L>=2&&sqF[1])land.set(sqF[1],'hall');if(L>=3&&sqF[2])land.set(sqF[2],'hall')}
  {const far=faces.filter(f=>!f.sq&&!f.out&&!land.has(f)&&(Math.abs(f.b.i-pi)>1||Math.abs(f.b.j-pj)>1));for(let k=0;k<(L>=5?2:L>=3?1:0)&&far.length;k++)land.set(far.splice((R()*far.length)|0,1)[0],'church')}
  for(const f of faces){const{b,di,dj}=f,vf=dj!==0,fl=vf?b.bw:b.bh,ox=b.bu+di*b.bw/2,oy=b.bv+dj*b.bh/2,yaw=ra+(vf?0:PI/2),inn=[-di,-dj];
   const lm=land.get(f);if(lm){const k=lm==='church'?HK_.church:HK_.hall,d=HSZ_[k][1]+4,lu=ox+inn[0]*d,lv=oy+inn[1]*d;if(addH(lu,lv,yaw+(lm==='church'&&R()<.5?PI:0),k,keep))nameLm(lm,toW(lu,lv));continue}
   const wet2=L>=2&&nearWater(ox,oy,90);
   const span=vf?fl/2:fl/2-26,fill=(f.out?P.fill*.55:P.fill)*(.85+.3*R());
   if((wet2||b.works)&&vf){for(let t=-span+30;t<=span-30+1;t+=62){if(R()>fill+.1)continue;const d=HSZ_[4][1]+3;addH(ox+inn[0]*d+t,oy+inn[1]*d,yaw,HK_.store)}if(b.works&&R()<.5){const d=HSZ_[3][1]+3;addH(b.bu,b.bv,yaw,HK_.hall)}continue}
   const core=Math.hypot(b.bu/Ex,b.bv/Ey)<.55,pick=()=>L<=2?(R()<.72?HK_.cot:HK_.row):L===3?(R()<(core?.3:.6)?HK_.cot:HK_.row):(R()<(core?.04:.2)?HK_.cot:HK_.row);
   const sp=P.sp*(.92+.25*R()),n=Math.max(1,Math.floor((2*span-26)/sp)+1),t0=-(n-1)*sp/2+(R()-.5)*sp*.4;
   for(let q=0;q<n;q++){const t=t0+q*sp;if(Math.abs(t)>span-14)continue;if(R()>fill)continue;const k=pick(),d=HSZ_[k][1]+3+R()*3,jit=L<=3?R()*.1-.05:R()*.04-.02;
    addH(ox+inn[0]*d+(vf?t:0),oy+inn[1]*d+(vf?0:t),yaw+jit,k,houses,k===HK_.row&&L>=4&&core&&R()<.55?1:0)}}
  /* yards behind the houses, fenced, in the smaller places */
  if(L<=3)for(const b of blocks){if(R()<.25)continue;const a2=toW(b.bu-b.bw/2+30,b.bv+(R()-.5)*14),c=toW(b.bu+b.bw/2-30,b.bv+(R()-.5)*14);if(!water(a2[0],a2[1])&&!water(c[0],c[1]))fences.push([a2,c]);
   if(L<=2&&R()<.6){const e=toW(b.bu,b.bv-b.bh/2+28),g=toW(b.bu,b.bv+b.bh/2-28);if(!water(e[0],e[1])&&!water(g[0],g[1]))fences.push([e,g])}}
  /* the streets themselves, as roads, out to the edge of the town; where they cross is where the defenders stand */
  const su=[G.uA+G.sx[0]/2];for(let i=1;i<=P.nx;i++)su.push((U1[i-1]+(i<P.nx?U0[i]:U1[i-1]+G.sx[i]))/2);const sv=[G.vA+G.sy[0]/2];for(let j=1;j<=P.ny;j++)sv.push((V1[j-1]+(j<P.ny?V0[j]:V1[j-1]+G.sy[j]))/2);
  const lineIn=(p0,p1)=>{const pts=[];for(let k=0;k<=48;k++){const t=k/48,u=p0[0]+(p1[0]-p0[0])*t,v=p0[1]+(p1[1]-p0[1])*t;if(inSup(u,v,Ex+30,Ey+30))pts.push([u,v])}return pts.length>2?pts:null};
  for(const u of su){const l=lineIn([u,G.vA-60],[u,G.vB+60]);if(l)streets.push(l)}for(const v of sv){const l=lineIn([G.uA-60,v],[G.uB+60,v]);if(l)streets.push(l)}
  for(const u of su)for(const v of sv)if(inSup(u,v,Ex-30,Ey-30)){const[x,y]=toW(u,v);if(!water(x,y))spots.push([x,y])}
  for(const[a2,b2]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const[x,y]=toW(a2*G.cw[pi]*.3,b2*G.rh[pj]*.3);spots.push([x,y])}
  /* a blockhouse on the corner of the square, where a walled town has no citadel */
  if(kind&&!cit&&L>=2){const sgn=R()<.5?-1:1;addH(sgn*(G.cw[pi]/2-26),-(G.rh[pj]/2-26),ra,HK_.block)}
  /* eight streets fanning out from the square, cut through the blocks */
  if(hist.plan==='radial'&&L>=2)for(let k=0;k<8;k++){const q=k*PI/4,du2=Math.cos(q),dv2=Math.sin(q);let t1=0;for(let t=60;t<2400;t+=20){if(!inSup(du2*t,dv2*t,Ex+30,Ey+30))break;t1=t}if(t1>260){const sg=[];for(let t=180;t<=t1;t+=40)sg.push([du2*t,dv2*t]);streets.push(sg);radials.push(sg.map(([u,v])=>toW(u,v)))}}
  /* old lanes: the houses set every which way */
  if(hist.plan==='crooked')for(const h of houses)if(h[3]<=1){h[2]+=(R()-.5)*.45;h[0]+=(R()-.5)*9;h[1]+=(R()-.5)*9}
  /* an upper town on the heights, a lower town along the water below the cliff */
  if(hist.plan==='twin'&&L>=2){const vc=V1[0]+G.sy[1]/2;hills.push({type:'plateau',v:vc,h:30});labels.push(['Upper Town',...toW(G.uA*.45,G.vB*.35)]);labels.push(['Lower Town',...toW(G.uA*.45,(V0[0]+V1[0])/2)])}
  if(hist.hill&&L>=2&&!(o.have&&o.have.has(hist.hill))){const[x,y]=toW(Ex*.5,Ey*.5);hills.push({x,y,r:260,h:26});labels.push([hist.hill,x,y-40])}
  if(sqs.length){for(const[u,v]of sqs){const[x,y]=toW(u,v);labels.push(['Square',x,y])}}
  if(com.length){const u=com.reduce((t,c)=>t+c[0],0)/com.length,v=com.reduce((t,c)=>t+c[1],0)/com.length,[x,y]=toW(u,v);labels.push([hist.common,x,y])}
  if(hist.square){const[x,y]=toW(0,G.rh[pj]/2+22);labels.push([hist.square,x,y])}
  if(hist.street){const[x,y]=toW(Ex*.42,sv[pj+1]);labels.push([hist.street,x,y])}}
 else{/* an Indigenous town: longhouses round the council ground, cabins between */const nL=[0,6,10,14][L],rr0=[0,140,190,240][L];
  for(let k=0;k<nL;k++){const q=k/nL*2*PI+R()*.15,r=rr0*(.92+R()*.16);addH(Math.cos(q)*r,Math.sin(q)*r*.85,ra+q+PI/2,HK_.long)}
  for(let k=0;k<Math.round(nL*.6);k++){const q=R()*2*PI,r=rr0*(.45+R()*.25),u=Math.cos(q)*r,v=Math.sin(q)*r*.85,[x,y]=toW(u,v);if(!houses.some(h=>Math.hypot(h[0]-x,h[1]-y)<55))addH(u,v,ra+R()*PI,HK_.cot)}}
 /* the outer wall: a palisade with blockhouse towers, or an earthwork or stone trace with bastions */
 let walls=[],gates=[],poly=null,ditch=null,a=Ex+(civ?65:40),b=Ey+(civ?65:40);
 if(kind){const N=kind==='wood'?28:24,pts=[];for(let k=0;k<N;k++){const t=(k/N)*2*PI;let[u,v]=sup(a,b,sexp,t);if(kind!=='wood'){const m=k%2?1.1:.97;u*=m;v*=m}pts.push([u,v])}
  poly=pts.map(([u,v])=>toW(u,v));
  const tw=kind==='wood'?pts.map((p,k)=>k%4===0?k:-1).filter(k=>k>=0):pts.map((p,k)=>k%4===1?k:-1).filter(k=>k>=0);
  for(const k of tw){const[x,y]=poly[k];if(!water(x,y))towers.push([x,y,kind])}
  for(let k=0;k<pts.length;k++){if(kind==='wood'?k%2:k%2===0)continue;const[u,v]=pts[k],d=Math.hypot(u,v),[x,y]=toW(u*(1-45/d),v*(1-45/d));if(!water(x,y))gunSpots.push([x,y])}
  if(kind!=='wood')ditch=[poly.concat([poly[0]]).map(([x,y])=>[cx+(x-cx)*1.1,cy+(y-cy)*1.1])]}
 /* roads: cut where they enter the town and led in through a gate to the end of the nearest street */
 const ends=[];for(const s of streets)for(const[e,f]of[[s[0],s[1]],[s[s.length-1],s[s.length-2]]]){const d=Math.hypot(e[0]-f[0],e[1]-f[1])||1;ends.push({e,dir:[(e[0]-f[0])/d,(e[1]-f[1])/d]})}
 if(!civ){for(let k=0;k<6;k++){const q=k/6*2*PI;ends.push({e:[Math.cos(q)*(Ex-50),Math.sin(q)*(Ey-50)],dir:[Math.cos(q),Math.sin(q)]})}}
 const ca2=a+(kind?45:25),cb2=b+(kind?45:25),gateAt=[],newRoads=[],links=[];
 const polyHit=(p,d)=>{/* where a ray from p (local) meets the wall */let best=null;if(!poly)return null;const pl=poly.map(([x,y])=>toL(x,y));for(let k=0;k<pl.length;k++){const A=pl[k],B=pl[(k+1)%pl.length],ex=B[0]-A[0],ey=B[1]-A[1],den=d[0]*ey-d[1]*ex;if(Math.abs(den)<1e-9)continue;
   const t=((A[0]-p[0])*ey-(A[1]-p[1])*ex)/den,s=((A[0]-p[0])*d[1]-(A[1]-p[1])*d[0])/den;if(t>0&&s>=0&&s<=1&&(!best||t<best.t))best={t,k,s}}return best};
 const link=(Pin)=>{/* Pin: local point where a road reaches the town; returns world polyline into the streets */
  let best=null,bd=1e9;for(const en of ends){const d=Math.hypot(en.e[0]-Pin[0],en.e[1]-Pin[1]);if(d<bd){bd=d;best=en}}if(!best)return null;
  const out=[],E=best.e;let G=null;if(poly){const h=polyHit(E,best.dir);if(h){G=[E[0]+best.dir[0]*h.t,E[1]+best.dir[1]*h.t];const gw=toW(G[0],G[1]);let g=gateAt.find(q=>Math.hypot(q.p[0]-gw[0],q.p[1]-gw[1])<110);if(!g){g={p:gw,k:h.k};gateAt.push(g)}G=toL(g.p[0],g.p[1])}}
  const o2=G?[G[0]+best.dir[0]*55,G[1]+best.dir[1]*55]:[E[0]+best.dir[0]*40,E[1]+best.dir[1]*40];
  out.push(toW(o2[0],o2[1]));if(G)out.push(toW(G[0],G[1]));out.push(toW(E[0],E[1]));return out};
 for(const r of o.roads){let cur=[];const flush=()=>{if(cur.length>1)newRoads.push(cur);cur=[]};
  for(let k=0;k<r.length;k++){const[u,v]=toL(r[k][0],r[k][1]),inn=inSup(u,v,ca2,cb2);
   if(!inn){if(k>0&&cur.length===0){const[pu,pv]=toL(r[k-1][0],r[k-1][1]);if(inSup(pu,pv,ca2,cb2)){const l=link([u,v]);if(l){cur=l.reverse();links.push(l)}}}cur.push(r[k])}
   else if(cur.length){const l=link(toL(cur[cur.length-1][0],cur[cur.length-1][1]));if(l){links.push(l);cur.push(...l)}flush()}}
  flush()}
 /* every walled place has a gate facing the enemy's approach */
 if(poly){let bk=0,bd=1e9;poly.forEach((p,k)=>{const q=poly[(k+1)%poly.length],m=[(p[0]+q[0])/2,(p[1]+q[1])/2],d=Math.hypot(m[0]-FA[0],m[1]-FA[1]);if(d<bd&&!water(m[0],m[1])){bd=d;bk=k}});
  const m=[(poly[bk][0]+poly[(bk+1)%poly.length][0])/2,(poly[bk][1]+poly[(bk+1)%poly.length][1])/2];if(!gateAt.some(g=>Math.hypot(g.p[0]-m[0],g.p[1]-m[1])<300)){gateAt.push({p:m,k:bk});
   if(civ){const[mu,mv]=toL(m[0],m[1]);let be=null,bd2=1e9;for(const en of ends){const d=Math.hypot(en.e[0]-mu,en.e[1]-mv);if(d<bd2){bd2=d;be=en}}if(be)links.push([m,toW(be.e[0],be.e[1])])}}
  /* cut the wall into stretches with the gates in them */
  const g=24;for(let k=0;k<poly.length;k++){const A=poly[k],B=poly[(k+1)%poly.length];if(water((A[0]+B[0])/2,(A[1]+B[1])/2)&&water(A[0],A[1]))continue;const Lk=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/Lk,uy=(B[1]-A[1])/Lk;
   const gs=gateAt.filter(q=>q.k===k).map(q=>clamp(((q.p[0]-A[0])*ux+(q.p[1]-A[1])*uy),g+4,Lk-g-4)).sort((p,q)=>p-q);let s0=0;
   for(const s of gs){if(s-g>s0+2)walls.push([[A[0]+ux*s0,A[1]+uy*s0],[A[0]+ux*(s-g),A[1]+uy*(s-g)]]);gates.push([[A[0]+ux*(s-g),A[1]+uy*(s-g)],[A[0]+ux*(s+g),A[1]+uy*(s+g)]]);s0=s+g;
    if(kind==='stone'){for(const sd of[-1,1]){const tx=A[0]+ux*(s+sd*(g+10)),ty=A[1]+uy*(s+sd*(g+10));if(!towers.some(t=>Math.hypot(t[0]-tx,t[1]-ty)<40))towers.push([tx,ty,kind])}}
    else{const tx=A[0]+ux*(s+g+12),ty=A[1]+uy*(s+g+12);if(!towers.some(t=>Math.hypot(t[0]-tx,t[1]-ty)<60))towers.push([tx,ty,kind])}}
   if(Lk>s0+2)walls.push([[A[0]+ux*s0,A[1]+uy*s0],B])}}
 /* the place's own fort: on the shore beyond the end of town, on a point out in the water, or on the heights behind */
 const okAt=(x,y,h)=>{if(x<180||y<140||x>(o.W||1e9)-180||y>(o.yMax||1e9)-40||water(x,y))return false;for(let k=0;k<12;k++){const q=k/12*2*PI;if(water(x+Math.cos(q)*h*1.45,y+Math.sin(q)*h*1.45))return false}const[u,v]=toL(x,y);return!inSup(u,v,a+h+70,b+h+70)};
 const wetN=(x,y,r)=>{let n=0;for(let k=0;k<16;k++){const q=k/16*2*PI;if(water(x+Math.cos(q)*r,y+Math.sin(q)*r))n++}return n};
 const site=(at,h)=>{let best=null,bs=-1e9;
  if(at==='point'){for(let r=Math.min(a,b)+h+120;r<Math.max(a,b)+1100;r+=60)for(let k=0;k<36;k++){const q=k/36*2*PI,x=cx+Math.cos(q)*r,y=cy+Math.sin(q)*r;if(!okAt(x,y,h))continue;const sc=wetN(x,y,h*2.3)*10-r*.01;if(sc>bs){bs=sc;best=[x,y]}}if(bs<40)best=null}
  if(!best&&at==='height'){for(const u of[0,-a*.45,a*.45]){for(let v=b+h+60;v<b+h+520;v+=40){const[x,y]=toW(u,v);if(okAt(x,y,h)){best=[x,y];break}}if(best)break}}
  if(!best){bs=-1e9;for(const sd of[1,-1])for(let t=a+h+40;t<a+h+520;t+=40)for(let v=-b-250;v<=b;v+=30){const[x,y]=toW(sd*t,v);if(!okAt(x,y,h))continue;const sc=(wet?wetN(x,y,h*2.2)*6:0)-t*.02-Math.abs(v)*.01;if(sc>bs){bs=sc;best=[x,y]}}}
  return best};
 const work=(px,py,kd,name)=>{const h=kd==='wood'?85:kd==='earth'?105:115,g=20,pl=[];
  if(kd==='wood')for(let k=0;k<4;k++){const q=PI/4+k*PI/2;pl.push([Math.cos(q)*h*1.41,Math.sin(q)*h*1.41])}else for(let k=0;k<8;k++){const q=k*PI/4,r=k%2?h*1.35:h*.95;pl.push([Math.cos(q)*r,Math.sin(q)*r])}
  const P2=pl.map(([u,v])=>[px+u*ca-v*sa,py+u*sa+v*ca]);let gi=0,gd=1e9;P2.forEach((A,k)=>{const B=P2[(k+1)%P2.length],d=Math.hypot((A[0]+B[0])/2-cx,(A[1]+B[1])/2-cy);if(d<gd){gd=d;gi=k}});
  for(let k=0;k<P2.length;k++){const A=P2[k],B=P2[(k+1)%P2.length];if(k!==gi){walls.push([A,B]);continue}const Lk=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/Lk,uy=(B[1]-A[1])/Lk,s2=Lk/2;
   walls.push([A,[A[0]+ux*(s2-g),A[1]+uy*(s2-g)]]);gates.push([[A[0]+ux*(s2-g),A[1]+uy*(s2-g)],[A[0]+ux*(s2+g),A[1]+uy*(s2+g)]]);walls.push([[A[0]+ux*(s2+g),A[1]+uy*(s2+g)],B]);
   const gm=[A[0]+ux*s2,A[1]+uy*s2],dd=Math.hypot(gm[0]-px,gm[1]-py)||1,go=[gm[0]+(gm[0]-px)/dd*50,gm[1]+(gm[1]-py)/dd*50];
   let be=null,bd=1e9;const tg=gateAt.length?gateAt.map(q=>q.p):ends.map(en=>toW(en.e[0],en.e[1]));for(const w of tg){const d=Math.hypot(w[0]-go[0],w[1]-go[1]);if(d<bd){bd=d;be=w}}
   const rd=[gm,go,be||[cx,cy]];newRoads.push(rd);links.push(rd)}
  for(let k=kd==='wood'?0:1;k<P2.length;k+=kd==='wood'?1:2){const[x,y]=P2[k];towers.push([x,y,kd])}
  const[lu,lv]=toL(px,py);addH(lu-h*.32,lv-h*.28,ra,HK_.block,keep);addH(lu+h*.3,lv+h*.32,ra,HK_.store,keep);
  clear.push([px,py,h*1.55+30]);labels.push([name,px,py-h*1.45-34]);return h};
 let fortAt=null;
 if(hist.fort&&kind&&civ){const h0=kind==='wood'?85:kind==='earth'?105:115,p=site(hist.fort.at,h0);if(p){work(p[0],p[1],kind,hist.fort.n);fortAt=p;if(hist.fort.at==='height')hills.push({x:p[0],y:p[1],r:h0*2.6,h:16})}}
 if(citH){const kd=kind==='wood'?'earth':kind,h0=kd==='earth'?105:115,p=site('height',h0);if(p){work(p[0],p[1],kd,hist.citadel);hills.push({x:p[0],y:p[1],r:h0*2.8,h:24})}}
 /* the navy yard: ships on the stocks at the water's edge, storehouses behind */
 if(hist.yard&&wet&&civ){const fs=fortAt?Math.sign(toL(fortAt[0],fortAt[1])[0])||1:1,pts=[];
  for(let t=a*.15;t<a+320&&pts.length<3;t+=45){const u=-fs*t;let vs=null;for(let v=60;v>-(b+420);v-=10){const[x,y]=toW(u,v);if(water(x,y)){vs=v+10;break}}if(vs==null)continue;const[x,y]=toW(u,vs);if(x<200||x>(o.W||1e9)-200||y<160||y>(o.yMax||1e9))continue;
   if(pts.some(p=>Math.abs(p[0]-u)<110))continue;pts.push([u,vs])}
  pts.forEach(([u,vs],i)=>{const[x,y]=toW(u,vs+14);keep.push([x,y,ra-PI/2,HK_.hull]);clear.push([x,y,62]);if(i<2){const[x2,y2]=toW(u,vs+92);if(!water(x2,y2)){keep.push([x2,y2,ra,HK_.store]);clear.push([x2,y2,46])}}});
  if(pts.length){const[x,y]=toW(pts[0][0],pts[0][1]+150);labels.push([hist.yard,x,y])}}
 /* the citadel on the square: a bastioned work with a blockhouse, the last place to hold */
 let inner=null;if(cit){const Cu=G.cw[G.pi]/2+Math.min(G.sx[G.pi],G.sx[G.pi+1])*.42,Cv=G.rh[G.pj]/2+Math.min(G.sy[G.pj],G.sy[G.pj+1])*.42,rect=[[Cu,-Cv],[Cu,Cv],[-Cu,Cv],[-Cu,-Cv]],ip=[];
  for(let k=0;k<4;k++){const c=rect[k],pv=rect[(k+3)%4],nx2=rect[(k+1)%4],d1=Math.hypot(pv[0]-c[0],pv[1]-c[1]),d2=Math.hypot(nx2[0]-c[0],nx2[1]-c[1]);
   ip.push([c[0]+(pv[0]-c[0])/d1*30,c[1]+(pv[1]-c[1])/d1*30]);ip.push([c[0]*1.16,c[1]*1.2]);ip.push([c[0]+(nx2[0]-c[0])/d2*30,c[1]+(nx2[1]-c[1])/d2*30])}
  inner=ip.map(([u,v])=>toW(u,v));
  for(let k=0;k<inner.length;k++){const A=inner[k],B=inner[(k+1)%inner.length],[mu,mv]=toL((A[0]+B[0])/2,(A[1]+B[1])/2);
   if(Math.abs(mu)<8&&Math.abs(Math.abs(mv)-Cv)<6){/* a gate in the middle of each long side */const Lk=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/Lk,uy=(B[1]-A[1])/Lk,g=20,s=Lk/2;
    walls.push([A,[A[0]+ux*(s-g),A[1]+uy*(s-g)]]);gates.push([[A[0]+ux*(s-g),A[1]+uy*(s-g)],[A[0]+ux*(s+g),A[1]+uy*(s+g)]]);walls.push([[A[0]+ux*(s+g),A[1]+uy*(s+g)],B])}
   else walls.push([A,B])}
  for(let k=1;k<inner.length;k+=3){const[x,y]=inner[k];towers.push([x,y,kind])}
  addH(-Cu*.55,-Cv*.35,ra,HK_.block);addH(Cu*.5,Cv*.3,ra,HK_.store)}
 /* clear the houses out of the way of the roads in, the walls and the gates */
 const lineD=(x,y,pl)=>{let m=1e9;for(let k=0;k<pl.length-1;k++)m=Math.min(m,segDist(x,y,[pl[k],pl[k+1]])[0]);return m};
 for(let i=houses.length-1;i>=0;i--){const[x,y,,k]=houses[i],r=Math.max(...HSZ_[k]),r2=(HSZ_[k][0]+HSZ_[k][1])/2;
  if(links.some(l=>lineD(x,y,l)<r+14)||radials.some(l=>lineD(x,y,l)<r+10)||(o.streams||[]).some(l=>lineD(x,y,l)<r2+16)||clear.some(([qx,qy,qr])=>Math.hypot(x-qx,y-qy)<qr+r2)||walls.concat(gates).some(w=>segDist(x,y,w)[0]<r2+22))houses.splice(i,1)}
 houses.push(...keep);
 const hAdd=hills.length?(x,y)=>{let e=0;for(const H of hills){if(H.type==='plateau'){const[u,v]=toL(x,y),f=1-sm((Math.abs(u)-a-120)/300);if(f>0)e+=H.h*sm((v-H.v+30)/60)*f}else{const d=Math.hypot(x-H.x,y-H.y);if(d<H.r)e+=H.h*sm(1-d/H.r)}}return e}:null;
 const roads=newRoads.concat(streets.map(s=>s.map(([u,v])=>toW(u,v))));
 return{houses,fences,roads,walls,gates,towers,poly,ditch,inner,labels,hAdd,cx,cy,trees,spots,gunSpots:gunSpots.sort((p,q)=>Math.hypot(p[0]-FA[0],p[1]-FA[1])-Math.hypot(q[0]-FA[0],q[1]-FA[1])),
  a,b,ra,toL,inTown:(x,y,m=0)=>{const[u,v]=toL(x,y);return inSup(u,v,a+m,b+m)},cit,L}}
