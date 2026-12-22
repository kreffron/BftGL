/* ---------------- free movement across the country ----------------
As in Total War, an army can march anywhere on land and halt wherever its movement runs out. The map is laid over a grid
(CDATA.GRID, built from the region map by build_grid.py): each cell belongs to a region, or is water. Marching off the
roads costs more according to the region's country: forest, wetland and hills are slow, long-settled farmland less so,
and the forest is cleared as the century goes on. Roads, trails, portages and ferries cost what they always did; railways
and canals far less. Water is crossed only by ferry, bridge or a lake crossing between ports.
Each army controls the ground round it: an enemy that marches into it must stop, and can then attack or hold. Battles
happen where armies meet; a battle in the open is fought on the country of the nearest town.
An army keeps a.at as its anchor: the town it stands in, or when in the open (a.fld) the town of the region it stands in,
so supply, ownership and the computer's planning still work by region. */
let meetMul=1;const ZR=34,TZR=24,MPU=.9;/* zone of control of an army, and of an enemy town (map units); miles per map unit *//* zone of control radius (map units); miles per map unit */
let GF=null;
function gridInit(){if(GF)return GF;const G=D.GRID,cs=G.cs,w=G.w,h=G.h,raw=typeof atob==='function'?atob(G.p):Buffer.from(G.p,'base64').toString('binary');const P=new Uint8Array(w*h);for(let i=0;i<P.length;i++)P[i]=raw.charCodeAt(i);
 const cellOf=(x,y)=>clamp(Math.floor(y/cs),0,h-1)*w+clamp(Math.floor(x/cs),0,w-1);
 const TC={},CT={};
 for(const s of D.S){const c=cellOf(s.x,s.y);TC[c]=s.id;CT[s.id]=c;if(P[c]===255)P[c]=PROV_OF[s.id]}
 /* routes drawn onto the grid: each cell remembers which roads pass through it */
 const RD=new Array(w*h);for(let r=0;r<D.R.length;r++){const p=D.R[r].p;let last=-1;for(let i=1;i<p.length;i++){const[x0,y0]=p[i-1],[x1,y1]=p[i],n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/(cs/3)));
  for(let k=0;k<=n;k++){const c=cellOf(x0+(x1-x0)*k/n,y0+(y1-y0)*k/n);if(c===last)continue;last=c;(RD[c]=RD[c]||[]);if(!RD[c].includes(r))RD[c].push(r)}}}
 const REDGE=D.R.map((r,i)=>(ADJ[r.a]||[]).find(e=>e.r===i)||null);
 GF={cs,w,h,P,cellOf,TC,CT,RD,REDGE,cx:c=>(c%w+.5)*cs,cy:c=>(Math.floor(c/w)+.5)*cs};return GF}
const provAtCell=c=>{const G=gridInit(),p=G.P[c];return p===255?null:p};
function anchorAt(x,y){/* the town of the region this point lies in */const G=gridInit(),c=G.cellOf(x,y);if(G.TC[c])return G.TC[c];const p=G.P[c];if(p!==255&&D.P[p])return D.P[p].cap;
 let b=null,bd=1e9;for(const s of D.S){const d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;b=s.id}}return b}
function apos(a){/* keep the army's map position in step with its anchor (anything that moves a.at puts it in that town) */
 if(a.x==null||a._at!==a.at){const s=SI[a.at];if(s){a.x=s.x;a.y=s.y}a.fld=false;a._at=a.at}return a}
const inField=a=>!!(apos(a).fld);
/* the country: how slow each region is off the roads, this year */
let TMY=-1,TM=null;
function terrMul(){if(TM&&TMY===st.year+'|'+BLDV)return TM;TMY=st.year+'|'+BLDV;TM=new Float32Array(D.P.length);
 D.P.forEach((p,i)=>{const s=SI[p.cap],tr=(s&&s.tr)||{};let fo=tr.fo!=null?tr.fo:.6;const clear=clamp((st.year-(tr.y0||1790))/90,0,.75);fo*=1-clear;
  TM[i]=(1.45+fo*1.6+(tr.wet?1.1:0)+(tr.hl?.45:0)+(tr.ro||0)*.5)/(1+.12*bl(p.cap,'road'))});return TM}
function countryName(c){const p=provAtCell(c);if(p==null)return'water';const s=SI[D.P[p].cap],tr=(s&&s.tr)||{},fo=(tr.fo!=null?tr.fo:.6)*(1-clamp((st.year-(tr.y0||1790))/90,0,.75));
 return tr.wet?'wetland':tr.hl?'hill country':fo>.6?'deep forest':fo>.35?'woods and clearings':'farmland'}
/* the search: Dijkstra over the grid with roads, lake crossings and enemy zones */
function zoneCells(a,show){/* cells inside the zone of control of armies hostile to a (only those it knows about, for the player), and of enemy towns */const G=gridInit(),Z=new Set(),r=Math.ceil(ZR/G.cs);
 for(const t of D.S){if(!hostile(a.f,st.own[t.id])||Math.hypot(t.x-apos(a).x,t.y-a.y)<=ZR)continue;const c0=G.CT[t.id],i0=c0%G.w,j0=Math.floor(c0/G.w),rt=Math.ceil(TZR/G.cs);for(let j=j0-rt;j<=j0+rt;j++)for(let i=i0-rt;i<=i0+rt;i++){if(i<0||j<0||i>=G.w||j>=G.h)continue;const c=j*G.w+i;if(c!==c0&&Math.hypot(G.cx(c)-t.x,G.cy(c)-t.y)<=TZR)Z.add(c)}}
 for(const b of st.armies){if(b===a||!hostile(a.f,b.f)||!b.u.length)continue;if(Math.hypot(apos(b).x-apos(a).x,b.y-a.y)<=zr(b))continue;/* already in contact: the march itself decides */if(b.amb!=null&&!(a.f===st.player?ambSeen(b):false))continue;if(show&&a.f===st.player&&!armyShown(b))continue;apos(b);const c0=G.cellOf(b.x,b.y),i0=c0%G.w,j0=Math.floor(c0/G.w),R_=zr(b);
  for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++){if(i<0||j<0||i>=G.w||j>=G.h)continue;const c=j*G.w+i;if(Math.hypot(G.cx(c)-b.x,G.cy(c)-b.y)<=R_)Z.add(c)}}return Z}
function fieldSearch(a,goalCell,opt){/* opt: {limit: miles, zones: Set, goalTown: sid, ignoreZone: Set} → {dist, prev, via} */
 const G=gridInit(),N=G.w*G.h,TMs=terrMul(),dist=new Float64Array(N).fill(Infinity),prev=new Int32Array(N).fill(-1),lk=new Int8Array(N);
 const RM=D.R.map((r,i)=>{const e=G.REDGE[i];return e?edgeCost(a,e)/Math.max(1,e.mi):1}),MOB=opt.mob!=null?opt.mob:mobility(a);
 const start=G.cellOf(apos(a).x,a.y),Z=opt.zones||new Set(),limit=opt.limit||Infinity,own=st.own;
 const hostTown=c=>{const t=G.TC[c];return t&&hostile(a.f,own[t])};
 const heap=[];const push=(d,c)=>{heap.push([d,c]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
 const pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){const L=2*i+1,R=L+1;let m=i;if(L<heap.length&&heap[L][0]<heap[m][0])m=L;if(R<heap.length&&heap[R][0]<heap[m][0])m=R;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return t};
 dist[start]=0;push(0,start);const D8=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.4142],[1,-1,1.4142],[-1,1,1.4142],[-1,-1,1.4142]];
 while(heap.length){const[d,c]=pop();if(d>dist[c])continue;if(c===goalCell)break;if(d>limit)break;
  /* stop expanding at a hostile town or inside an enemy zone (it can be the end of a march, not a way through) */
  if(c!==start&&!opt.free&&(hostTown(c)||Z.has(c)&&!(opt.ignoreZone&&opt.ignoreZone.has(c))))continue;
  const i=c%G.w,j=(c-i)/G.w,rc=G.RD[c];
  for(const[di,dj,f]of D8){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=G.w||jj>=G.h)continue;const n=jj*G.w+ii;let step=Infinity;
   const rn=G.RD[n];if(rc&&rn)for(const r of rc)if(rn.includes(r)){const s=MPU*G.cs*f*RM[r];if(s<step)step=s}
   if(step===Infinity){if(G.P[n]===255||G.P[c]===255&&!G.TC[c])continue;const m=(TMs[G.P[n]]+(G.P[c]===255?TMs[G.P[n]]:TMs[G.P[c]]))/2;step=MPU*G.cs*f*Math.max(1.05,1+(m-1)*MOB)}
   const nd=d+step;if(nd<dist[n]){dist[n]=nd;prev[n]=c;lk[n]=0;push(nd,n)}}
  /* crossing a lake between ports */
  const t=G.TC[c];if(t&&LAKE_OF[t])for(const e of neighbours(a,t))if(e.lake!=null){const n=G.CT[e.to];if(n==null)continue;const nd=d+e.c;if(nd<dist[n]){dist[n]=nd;prev[n]=c;lk[n]=1;push(nd,n)}}}
 return{dist,prev,lk,start}}
function fieldRoute(a,goal,show){/* goal: {k:'t',id} a town, {k:'p',x,y} a point, {k:'a',id} an enemy army → {steps,cost} */
 const G=gridInit();let gx,gy,town=null,foe=null;
 if(goal.k==='t'){town=goal.id;gx=SI[town].x;gy=SI[town].y}else if(goal.k==='a'){foe=st.armies.find(b=>b.id===goal.id);if(!foe)return null;apos(foe);gx=foe.x;gy=foe.y}else{gx=goal.x;gy=goal.y}
 let gc=town?G.CT[town]:G.cellOf(gx,gy);if(!town&&G.P[gc]===255&&!G.RD[gc]&&!G.TC[gc])return null;
 const zones=zoneCells(a,show),ign=new Set();
 /* the goal's own zone does not stop a march aimed at it */
 if(foe||town){const r=Math.ceil((ZR+G.cs)/G.cs),i0=gc%G.w,j0=Math.floor(gc/G.w);for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++){if(i<0||j<0||i>=G.w||j>=G.h)continue;const c=j*G.w+i;if(Math.hypot(G.cx(c)-gx,G.cy(c)-gy)<=ZR+G.cs)ign.add(c)}}
 const S=fieldSearch(a,gc,{zones,ignoreZone:ign});if(!isFinite(S.dist[gc]))return null;
 const cells=[];for(let c=gc;c!==-1;c=S.prev[c]){cells.unshift(c);if(c===S.start)break}
 const steps=[];let px=a.x,py=a.y,pc=S.start;
 for(let k=1;k<cells.length;k++){const c=cells[k],last=k===cells.length-1,x=last?gx:G.cx(c),y=last?gy:G.cy(c),lake=S.lk[c]?(LAKE_OF[G.TC[c]]||[]).find(l=>(LAKE_OF[G.TC[pc]]||[]).includes(l)):null;
  steps.push({x,y,c:S.dist[c]-S.dist[pc],cell:c,lake:lake||null,port:S.lk[c]?G.TC[c]:null,from:S.lk[c]?G.TC[pc]:null});px=x;py=y;pc=c}
 if(town&&steps.length)steps[steps.length-1].to=town;return{steps,cost:S.dist[gc],goal}}
/* how far the army can go this season: the area for the map */
let RNG=null;
function fieldRange(a){const key=`${a.id}|${Math.round(a.x)}|${Math.round(a.y)}|${Math.round(a.mp)}|${st.turn}|${a.fm===st.turn}|${st.armies.length}`;if(RNG&&RNG.key===key)return RNG;
 const G=gridInit(),S=fieldSearch(a,-1,{limit:a.mp+1,zones:zoneCells(a,true)}),cv_=document.createElement('canvas');cv_.width=G.w;cv_.height=G.h;
 if(cv_.getContext){const g=cv_.getContext('2d');if(g&&g.createImageData){const im=g.createImageData(G.w,G.h),o=im.data;for(let c=0;c<S.dist.length;c++){if(S.dist[c]>a.mp)continue;o[c*4]=250;o[c*4+1]=226;o[c*4+2]=140;o[c*4+3]=95}g.putImageData(im,0,0)}}
 /* the edge of the area, traced between cell centres (marching squares) */const seg=[],v=(i,j)=>i>=0&&j>=0&&i<G.w&&j<G.h&&S.dist[j*G.w+i]<=a.mp?1:0;
 for(let j=-1;j<G.h;j++)for(let i=-1;i<G.w;i++){const q=v(i,j)|v(i+1,j)<<1|v(i+1,j+1)<<2|v(i,j+1)<<3;if(q===0||q===15)continue;const x=(i+1)*G.cs,y=(j+1)*G.cs,h=G.cs/2,T=[x,y-h],R=[x+h,y],B=[x,y+h],L=[x-h,y];
  const E={1:[[L,T]],2:[[T,R]],3:[[L,R]],4:[[R,B]],5:[[L,T],[R,B]],6:[[T,B]],7:[[L,B]],8:[[B,L]],9:[[T,B]],10:[[T,R],[B,L]],11:[[R,B]],12:[[R,L]],13:[[T,R]],14:[[L,T]]}[q];for(const e of E)seg.push(e)}
 RNG={key,cv:cv_,S,seg};return RNG}
function drawFieldRange(){if(!sel||sel.f!==st.player||busy||!(sel.mp>0)||sel.ent!=null||sel.amb!=null)return;const r=fieldRange(sel),G=gridInit();if(!r.cv.getContext)return;cx.save();cx.imageSmoothingEnabled=true;cx.drawImage(r.cv,0,0,G.w*G.cs,G.h*G.cs);if(r.seg){cx.beginPath();for(const[p,q]of r.seg){cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1])}cx.lineCap='round';cx.lineWidth=4/cam.z;cx.strokeStyle='rgba(36,32,26,.55)';cx.stroke();cx.lineWidth=1.8/cam.z;cx.strokeStyle='#f2c94c';cx.stroke()}cx.restore()}
function mobility(a){/* how well the army moves off the roads: Indigenous war parties and light troops know the woods; a local guide helps anyone */const gd=hasF(a,'guide')?.67:1;if(F[a.f].troops==='ind')return .45*Math.max(.8,gd);if(a.u&&a.u.length&&a.u.every(u=>KLIGHT[u.t]||u.t==='cav'||u.t==='drg'||u.t==='mi'))return .7*Math.max(.8,gd);return gd}
/* marching */
const zr=b=>inField(b)?ZR:TZR;/* an army in a town holds only the town's own ground */
function hostileNear(a,x,y,known){return st.armies.filter(b=>b!==a&&b.u.length&&hostile(a.f,b.f)&&(b.amb==null||(a.f===st.player&&ambSeen(b)))&&(!known||a.f!==st.player||armyShown(b))&&Math.hypot(apos(b).x-x,b.y-y)<=zr(b))}
function aiWillFight(a,foes){const pa=powerA(a)*(entrenched(a)?1.1:1),pd=foes.reduce((t,b)=>t+powerA(b)*(entrenched(b)?1.3:1),0);return pa>=pd*1.15*tm(a.f,'odds')}
async function meetBattle(a,foes){/* armies meet in the open: fought on the country of the nearest town */const sid=anchorAt(foes[0].x,foes[0].y);a.from=a.at;if(window.AISTAT){const k=F[a.f].troops+'>'+F[foes[0].f].troops;AISTAT.meet=AISTAT.meet||{};AISTAT.meet[k]=(AISTAT.meet[k]||0)+1}
 const keep={x:a.x,y:a.y,at:a.at},cn=countryName(gridInit().cellOf(foes[0].x,foes[0].y)),wood=/forest|woods|wetland/.test(cn);
 /* in the woods, Indigenous war parties fight on their own ground */meetMul=wood?(foes.every(b=>F[b.f].troops==='ind')&&F[a.f].troops!=='ind'?1.25:F[a.f].troops==='ind'&&foes.every(b=>F[b.f].troops!=='ind')?.8:1):1;
 /* the ground where they met, for a battle the player may fight on the field */
 if(a.f===st.player||foes.some(b=>b.f===st.player)){try{if(await ftLoad())fieldSite=fieldSiteAt(foes[0].x,foes[0].y,sid,keep.x,keep.y,true)}catch(e){fieldSite=null}}
 const fx=foes[0].x,fy=foes[0].y,fn=fieldSite?fieldSite.n:null,seen=a.f===st.player||foes.some(b=>b.f===st.player)||armyShown(a)||foes.some(armyShown),ar={f:a.f,n:a.n},dr={f:foes[0].f,n:foes[0].n};lastFin=null;
 try{await battle(a,foes,sid,false)}finally{meetMul=1;fieldSite=null}
 if(lastFin&&seen)fbRecord(fx,fy,fn,ar,dr,lastFin.aWin)
 if(st.armies.includes(a)&&a.at===keep.at){a.x=keep.x;a.y=keep.y;a._at=a.at;a.fld=true}}
async function fieldAnim(a,pts){/* show the march on screen */if(pts.length<2)return;const fol=followPan(a,{x:pts[0][0],y:pts[0][1]},{x:pts[pts.length-1][0],y:pts[pts.length-1][1]});if(fol)await fol;return new Promise(res=>{const p0={x:pts[0][0],y:pts[0][1]},p1={x:pts[pts.length-1][0],y:pts[pts.length-1][1]};
 const vis=root&&!root.hidden&&(a.f===st.player||!quickOn()&&hostile(a.f,st.player)&&armyShown(a))&&(fol||onScreen(p0)||onScreen(p1)),dur=vis?(a.f===st.player?Math.min(700,140+pts.length*14):fol?Math.min(950,340+pts.length*9):Math.min(360,90+pts.length*7)):0;if(!dur)return res();anim.push({a,pts,t0:performance.now(),dur,res})})}
async function fieldMarch(a){/* follow a.goal as far as movement allows */apos(a);if(!(a.path&&a.path.length)){a.goal=null;return}/* orders cancelled */
 if(a.path&&a.path.length&&a.path[0].x==null){/* the computer plans on the network of towns: march to the last town of its plan */const last=a.path[a.path.length-1];a.goal={k:'t',id:last.to}}
 if(!a.goal){a.path=[];return}
 const R=fieldRoute(a,a.goal,a.f===st.player);if(!R){if(a.f===st.player)say(`${a.n} can find no way there.`,a.f);a.path=[];a.goal=null;return}
 /* the computer does not leave an army in the open within reach of the enemy: if it cannot arrive this season, it halts at
    the last friendly town on the way (as it used to, marching from town to town) */
 let stopAt=null;if(a.f!==st.player&&!(st.hot&&st.hot.includes(a.f))){let m=a.mp,reach=-1,lastTown=-1;const G=gridInit();for(let i=0;i<R.steps.length;i++){m-=R.steps[i].c;if(m<-.5)break;reach=i;const t=G.TC[R.steps[i].cell];if(t&&!hostile(a.f,st.own[t])&&i<R.steps.length-1)lastTown=i}
  if(reach<R.steps.length-1){const e=R.steps[Math.max(0,reach)],danger=reach>=0&&st.armies.some(b=>hostile(a.f,b.f)&&b.u.length&&Math.hypot(apos(b).x-e.x,b.y-e.y)<220);if(danger&&lastTown>=0)stopAt=lastTown}}
 const goal=a.goal,pts=[[a.x,a.y]],flush=async()=>{if(pts.length>1){const q=pts.splice(0,pts.length-1);q.push(pts[0]);await fieldAnim(a,q)}};
 let arrived=false;
 for(let i=0;i<R.steps.length;i++){const s=R.steps[i];
  if(s.lake&&lakeIce(s.lake)){if(a.f===st.player)say(`${theL(s.lake)} has frozen. ${a.n} waits for the thaw.`,a.f);break}
  if(stopAt!=null&&i>stopAt){/* halt inside the friendly town just passed */const t=gridInit().TC[R.steps[stopAt].cell];if(t){a.at=t;a._at=t;a.fld=false;a.x=SI[t].x;a.y=SI[t].y}break}
  if(a.mp<s.c-.5){if(a.f===st.player&&a.mp>=0)say(`${a.n} halts for the season in ${countryName(s.cell)}${goal.k==='t'?`, ${Math.round(R.steps.slice(i).reduce((t,q)=>t+q.c,0))} miles short of ${SI[goal.id].n}`:''}.`,a.f);break}
  /* an enemy's zone of control: stop, then fight or hold */
  const foes=hostileNear(a,s.x,s.y).filter(b=>{const d0=Math.hypot(b.x-a.x,b.y-a.y);return d0>zr(b)||Math.hypot(b.x-s.x,b.y-s.y)<d0-1});/* entering a zone, or pressing deeper into it; stepping away is allowed */
  if(foes.length){const aim=goal.k==='a'?foes.find(b=>b.id===goal.id):null,atGoalTown=goal.k==='t'&&foes.every(b=>!b.fld&&b.at===goal.id);
   if(atGoalTown){/* the enemy stands at the town we are marching on: go on to it, and the arrival brings the fight */}
   else{await flush();a.path=[];a.goal=null;
    if(forcedNow(a)){if(a.f===st.player)say(`${a.n} is too worn by the forced march to attack, and halts before the ${F[foes[0].f].short}.`,a.f);return}
    if(aim||(a.f!==st.player&&aiWillFight(a,foes))){
     /* war parties in the woods fade away rather than be caught by a stronger army */
     const cn=countryName(gridInit().cellOf(foes[0].x,foes[0].y));if(foes.every(b=>F[b.f].troops==='ind'&&b.f!==st.player&&b.fld)&&/forest|woods|wetland|hill/.test(cn)&&powerA(a)>foes.reduce((t,b)=>t+powerA(b),0)*1.15&&Math.random()<.5){for(const b of foes)retreat(b);if(a.f===st.player)say(`The ${F[foes[0].f].short} melt away into the ${cn} before ${a.n} can bring them to battle.`,a.f);return}
     if(a.f===st.player||foes.some(b=>b.f===st.player))sfx('battle');await meetBattle(a,aim?[aim,...foes.filter(b=>b!==aim)]:foes);return}
    if(a.f===st.player)say(`${a.n} halts: ${foes.length>1?'enemy armies bar':`${foes[0].n}'s army bars`} the way. Click an enemy army to attack it.`,a.f);return}}
  const tz=D.S.find(t=>hostile(a.f,st.own[t.id])&&!(goal.k==='t'&&goal.id===t.id)&&Math.hypot(t.x-s.x,t.y-s.y)<=TZR&&Math.hypot(t.x-a.x,t.y-a.y)>TZR);
  if(tz&&!s.lake){await flush();if(a.f===st.player)say(`${a.n} halts before ${tz.n}: the ${F[st.own[tz.id]].short} hold it. Click the town to attack it.`,a.f);a.path=[];a.goal=null;return}
  a.mp-=s.c;a.x=s.x;a.y=s.y;pts.push([s.x,s.y]);
  if(s.lake){const rk=crossRisk(s.lake,a.f)*(canoesOf(a)?.4:1);if(rk>0&&Math.random()<rk){const m0=menA(a);for(const u of a.u)u.s*=1-rnd(.08,.22);a.u=a.u.filter(u=>u.s>.12);say(`Enemy warships fall on ${a.n}'s transports crossing ${theL(s.lake)}: ${m0-menA(a)} men lost.`,a.f);if(!a.u.length){st.armies=st.armies.filter(x=>x!==a);return}}}
  const anc=anchorAt(a.x,a.y),last=i===R.steps.length-1;
  if(anc!==a.at){/* into a new region: an ambush may be waiting */a.from=a.at;a.at=anc;a._at=anc;a.fld=true;if(!s.lake&&ambushersOf(a,anc).length){await flush();if(await springAmbush(a,anc)){if(st.armies.includes(a)){apos(a)}a.path=[];a.goal=null;return}}}
  a.fld=true;
  if(last&&goal.k==='t'){await flush();a.from=a.at===goal.id?a.from:a.at;a.at=goal.id;a._at=goal.id;a.fld=false;arrived=true;
   const foes2=armyAt(goal.id).filter(b=>hostile(a.f,b.f)),enemyTown=hostile(a.f,st.own[goal.id]);
   if((foes2.length||enemyTown)&&forcedNow(a)){a.x=s.x;a.y=s.y;a.fld=true;a.at=anchorAt(a.x,a.y);a._at=a.at;if(a.f===st.player)say(`${a.n} is too worn by the forced march to attack ${SI[goal.id].n}, and halts.`,a.f);break}
   a.path=[];a.goal=null;if(foes2.length||enemyTown){a.land=s.lake||null;try{await arrive(a,goal.id)}finally{delete a.land}}return}
  if(last&&goal.k==='a'){/* reached the enemy's position without meeting it: it has moved on */}}
 await flush();
 if(arrived)return;const rest=R.steps.slice(R.steps.findIndex(s=>s.x===a.x&&s.y===a.y)+1);
 if(rest.length&&(a.goal===goal)){a.path=rest}else{a.path=[];a.goal=null}}
async function orderField(a,goal){if(busy)return;if(a.f===st.player)sfx('march');const U0=undoBegin(a);a.goal=goal;a.path=[{x:0}];busy=true;try{await march(a)}finally{busy=false}try{undoEnd(a,U0)}catch(e){st.undo=null}preview=null;panel();save()}
function fieldPreview(a,goal){/* the route the army would take, for the map */try{const r=fieldRoute(a,goal,true);return r&&r.steps.length?r:null}catch(e){return null}}
