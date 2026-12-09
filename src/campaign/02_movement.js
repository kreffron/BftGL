
/* ---------------- movement ---------------- */
const railOn=e=>{if(e.r==null||!railBuilt(e.r))return false;const r=D.R[e.r];const o1=st.own[r.a],o2=st.own[r.b];return!!o1&&!!o2&&allied(o1,o2)};
function edgeCost(a,e){const canal=e.r!=null&&st.canal&&st.canal.includes(e.r);let c=e.mi*(canal?.35:e.k==='trail'?1.5:e.k==='portage'?2:e.k==='ferry'?2.5:1);if(e.r!=null&&railOn(e)&&allied(st.own[D.R[e.r].a],a.f)&&allied(st.own[D.R[e.r].b],a.f))c=Math.min(c,e.mi*.15);else if(e.k==='road'&&has(a.f,'railways')&&allied(st.own[e.to],a.f))c*=.6;if(e.k==='ferry'&&has(a.f,'pontoons'))c*=.5;if(e.k==='portage'&&!canal&&(a.u.length>6||a.u.some(u=>u.t==='art')))c*=1.8;return c}
const canoesOf=a=>a&&a.u?a.u.filter(u=>u.t==='cno').length:0;
function neighbours(a,id){const out=ADJ[id].map(e=>({to:e.to,c:edgeCost(a,e),r:e.r,k:e.k})),cn=canoesOf(a);
 if(F[a.f].troops!=='ind'||nat(a.f,'canoe',0)||cn)for(const l of(LAKE_OF[id]||[])){if(lakeIce(l))continue;const ctl=lakeCtl(l);/* your own squadron's water, or with steamboats any water no enemy commands; canoes slip along any shore */if(!cn&&(ctl?!allied(ctl,a.f):!has(a.f,'steamboats')))continue;if(a.u.length>Math.max(cn*5,cn?0:lift(a.f,l)))continue;const rk=crossRisk(l,a.f)*(cn?.4:1);/* the computer will not risk a crossing past a strong enemy squadron, and prices in a weak one */if(a.f!==st.player&&rk>.3)continue;for(const p of D.L[l].ports)if(p!==id)out.push({to:p,c:90*fx(a.f,'lake',1)*(a.f!==st.player?1+rk*5:1),lake:l,k:'lake'})}return out}
function crossRisk(l,f){let en=0,ow=0;for(const g in st.fleet[l]){const p=fleetPow(l,g);if(hostile(g,f))en+=p;else if(allied(g,f))ow+=p}return en>0?.6*en/(en+ow):0}
function blocked(a,id){/* can the army pass through (not stop at) this node? */
 if(armyAt(id).some(b=>hostile(a.f,b.f)))return true;const o=st.own[id];if(hostile(a.f,o))return true;return false}
function paths(a){const dist={},prev={},done=new Set(),h=[];dist[a.at]=0;
 const push=(n,d)=>{h.push([d,n]);let i=h.length-1;while(i>0){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}};
 const pop=()=>{const top=h[0],last=h.pop();if(h.length){h[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<h.length&&h[l][0]<h[m][0])m=l;if(r<h.length&&h[r][0]<h[m][0])m=r;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return top};
 push(a.at,0);
 while(h.length){const[d0,n]=pop();if(done.has(n))continue;done.add(n);if(n!==a.at&&blocked(a,n))continue;
  for(const e of neighbours(a,n)){const d=d0+e.c;if(dist[e.to]==null||d<dist[e.to]-.01){dist[e.to]=d;prev[e.to]={n,e};push(e.to,d)}}}
 return{dist,prev}}
function route(a,to,P){P=P||paths(a);if(P.dist[to]==null)return null;const steps=[];let n=to;while(n!==a.at){const p=P.prev[n];steps.unshift({to:n,c:p.e.c,lake:p.e.lake,r:p.e.r});n=p.n}return{steps,cost:P.dist[to]}}
