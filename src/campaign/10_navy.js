
/* ---------- named ships: every warship has a name, a hull that carries its damage, and a crew that learns ---------- */
const KP={ship:1.5,brig:1,schr:.5,gun:.8},KN_={ship:'ship-rigged sloop',brig:'brig',schr:'schooner',gun:'gunboat'};
function shipName(f){const used=new Set((st.ships||[]).filter(x=>x.f===f).map(x=>x.n)),L=SHIPN[f]||SHIPN[BLOC(f)==='crown'||F[f].troops==='gb'?'gb':'us']||SHIPN.us;let n=L.find(x=>!used.has(x));if(!n){let i=2;const b=L[st.nid%L.length];while(used.has(b+' '+['II','III','IV','V','VI'][i-2]||b+i))i++;n=b+' '+(['II','III','IV','V','VI'][i-2]||i)}return n}
function newShip(f,l,k,extra){const s={id:st.nid++,n:shipName(f),f,l,k,hp:1,v:0,y:st.year,...(extra||{})};st.ships.push(s);return s}
function syncFleet(){st.ships=st.ships.filter(s=>s.hp>0);for(const l in D.L){const o={};for(const s of st.ships)if(s.l===l&&s.hp>0)o[s.f]=(o[s.f]||0)+1;st.fleet[l]=o}}
function initShips(){st.ships=[];for(const l in st.fleet)for(const[f,n]of Object.entries(st.fleet[l]))for(let i=0;i<n;i++)newShip(f,l,i===0&&n>=3?'ship':i<Math.ceil(n*.6)?'brig':'schr');syncFleet()}
const shipsOf=(l,f)=>(st.ships||[]).filter(s=>s.l===l&&s.f===f&&s.hp>0).sort((a,b)=>KP[b.k]*b.hp-KP[a.k]*a.hp);
const shipPow=s=>KP[s.k]*(.4+.6*s.hp)*(1+.1*(s.v||0));
const yardOn=(l,f)=>D.L[l].ports.some(p=>allied(st.own[p],f)&&!st.siege[p]);
function repairShips(T){for(const s of st.ships){if(s.hp>=1)continue;s.hp=Math.min(1,s.hp+(yardOn(s.l,s.f)?.25:.05)*T)}}
const theL=l=>(D.L[l].river?'the ':'')+D.L[l].n;
const RIVK=['town','city','naval','fort_wood','fort_earth','fort_stone'];
const canYard=(sid,f,l)=>st.own[sid]===f&&!st.siege[sid]&&(D.L[l].river?has(f,'steamboats')&&RIVK.includes(SI[sid].k):SI[sid].k==='naval'||bl(sid,'port')>=3);
const shipCost=(l,f)=>Math.round((D.L[l].river?180:250)*nat(f||st.player,'shipC',1));
function batCount(l,f,weak){/* shore guns that can bear: on a river every fortified landing; on a lake only the harbour a beaten squadron shelters under */const own=D.L[l].ports.filter(p=>allied(st.own[p],f)&&!st.siege[p]&&(holdOf(p)||SI[p].t>=2||SI[p].k==='naval'));return D.L[l].river?Math.min(2,own.length):weak&&own.length?1:0}
/* ---------- blockades: a hostile squadron in command of the water strangles a port's trade ---------- */
function blockBy(sid){const o=st.own[sid];if(!o)return null;for(const l of LAKE_OF[sid]||[]){const c=lakeCtl(l);if(c&&hostile(c,o))return{l,by:c}}return null}
const blockF=sid=>blockBy(sid)?Math.min(.9,Math.max(.45,.65-.05*bl(sid,'mkt'))+.06*bl(sid,'port')):1;
function nextKind(f,l){if(D.L[l].river)return'gun';const mine=shipsOf(l,f),big=mine.filter(s=>s.k==='ship').length;return mine.length>=2&&big<Math.ceil(mine.length/3)?'ship':'brig'}
function sinkOrTake(s,by){/* a beaten ship goes down, or is taken and sails on under new colours */if(by&&Math.random()<.4){const old=s.f;s.f=by;s.hp=.35;s.v=0;s.prize=old;return'taken'}s.hp=0;return'sunk'}
function upkeep(T){works(T);for(const f in F){if(!alive(f))continue;const inc=income(f),g0=st.fac[f].gold,g1=g0+inc*(T>1&&inc>0?2:T);st.fac[f].gold=inc>0&&g1>goldCap(f)?Math.max(g0,goldCap(f)):g1;if(st.fac[f].gold<0){/* unpaid troops desert */const own=st.armies.filter(a=>a.f===f);for(const a of own)for(const u of a.u)u.s*=.92;st.fac[f].gold=0;if(f===st.player)say('The treasury is empty and unpaid men are deserting.',f)}}
 for(const s of D.S){if(st.siege[s.id])continue;const base=garBase(s);st.gar[s.id]=Math.min(base,Math.round((st.gar[s.id]||0)+base*.12*T))}
 for(const a of st.armies){const here=st.own[a.at],home=allied(here,a.f)&&!st.siege[a.at];
  {const g=gen(a);if(g.w>0){g.w=Math.max(0,g.w-T);if(!g.w&&a.f===st.player)say(`${a.n} has recovered from his wound.`,a.f)}if(st.year-g.y0>22&&Math.random()<.1*T){const old=newCommander(a);say(`${old} retires after long service. ${a.n} takes command.`,a.f)}}
  const sp=supplyOf(a);a.sup=sp.k;const r=home?0:attrition(a,sp,T),m0=menA(a);if(sp.k==='cut'&&Math.random()<.06*T&&gen(a).tr.length<3&&!hasT(a,'forager')){a.g.tr.push('forager');say(`${a.n} learns to live off the land: forager.`,a.f)}
  for(const u of a.u){if(home){const fa=st.fac[a.f],need=Math.min(.1*T,1-u.s),men=MEN(u.t)*need;if(fa&&(fa.mp||0)>=men){fa.mp-=men;u.s+=need*(1+.15*bl(a.at,'bar'))}if(hasF(a,'surgeon'))u.s+=.04*T;u.s=Math.min(1,u.s)}else if(r)u.s*=Math.pow(1-r*(u.t==='war'?.6:1),T)}
  if(r&&a.f===st.player){const lost=m0-menA(a);if(lost>20)say(`${a.n}'s army ${sp.k==='cut'?'is out of supply':'is in the field through the winter'} at ${SI[a.at].n} and loses ${lost} men${sp.k==='cut'&&st.season===3?' to cold, hunger and desertion':sp.k==='cut'?' to hunger and desertion':' to sickness and cold'}.`,a.f)}
  a.u=a.u.filter(u=>u.s>.12)}
 st.armies=st.armies.filter(a=>a.u.length);
 repairShips(T);for(const b of st.build.slice()){b.t-=T;if(b.t<=0){const ns=newShip(b.f,b.lake,b.k||nextKind(b.f,b.lake));syncFleet();say(`The ${F[b.f].short} ${KN_[ns.k]} ${ns.n} is launched on ${D.L[b.lake].n}.`,b.f);if(b.f===st.player)sfx('ship');st.build.splice(st.build.indexOf(b),1)}}}
function research(T){for(const f in F){if(!alive(f)||f==='free')continue;const g=st.fac[f];
 if(!g.res||!TECHI[g.res]||has(f,g.res)){g.res=null;if(!isHuman(f)){const open=D.TECH.filter(t=>techOpen(f,t)).sort((x,y)=>techCost(x)-techCost(y));if(open.length)g.res=open[Math.floor(Math.random()*Math.min(3,open.length))].id}}
 if(!g.res)continue;g.rp+=rpOf(f)*T;const t=TECHI[g.res],c=techCost(t);
 if(g.rp>=c){g.rp-=c;g.tech.push(t.id);g.res=null;if(f===st.player){say(`Research complete: ${t.n}.`,f);sfx('research')}else if(hostile(f,st.player)&&['minie','breech','ironclads','railways'].includes(t.id))say(`Word comes that the ${F[f].short} have mastered ${t.n.toLowerCase()}.`,f)}}}
function sieges(){for(const[sid,sg]of Object.entries(st.siege)){let a=st.armies.find(x=>x.id===sg.by);if(!a||a.at!==sid||!hostile(a.f,st.own[sid])){const f0=a?a.f:sg.f,nb=st.armies.find(x=>x.at===sid&&hostile(x.f,st.own[sid])&&f0&&(x.f===f0||allied(x.f,f0)));if(nb){sg.by=nb.id;a=nb}else{delete st.siege[sid];dirtyOver=true;continue}}
 sg.t+=(hasT(a,'engineer')?1.5:1)+(a.u.some(u=>u.t==='eng')?.35:0)+(a.u.some(u=>u.t==='how')?.35:0);st.gar[sid]=Math.round(st.gar[sid]*.85);const need=holdOf(sid)||1;
 if(sg.t>=need){say(`Starved and cut off, the garrison of ${SI[sid].n} surrenders.`,a.f);capture(sid,a.f)}}}
async function navalBattles(){for(const l in st.fleet){const fl=st.fleet[l],fs=Object.keys(fl).filter(f=>fl[f]>0&&alive(f));
 for(let i=0;i<fs.length;i++)for(let j=i+1;j<fs.length;j++){const A=fs[i],B=fs[j];if(!hostile(A,B)||!(fl[A]>0&&fl[B]>0))continue;if(tutTruce()&&(A===st.player||B===st.player))continue;
  const pa=fleetPow(l,A),pb=fleetPow(l,B),edge=Math.max(pa,pb)/Math.max(.1,Math.min(pa,pb)),pl=st.player,mine=A===pl||B===pl;
  if(edge<1.4&&Math.random()>(mine?.45:.3))continue;
  {const weak=pa<pb?A:B;if(weak!==pl&&edge>=1.5&&Math.random()<.6){say(`The ${F[weak].short} squadron on ${D.L[l].n} stays in harbour under the guns of the forts.`,weak);continue}}
  if(mine){const me=A===pl?A:B,them=me===A?B:A;
   const k=await ask(`Battle on ${D.L[l].n}`,`<p>Your squadron of ${fl[me]} warship${fl[me]>1?'s':''} meets the ${esc(F[them].short)} squadron of ${fl[them]}.${has(me,'screw')||has(them,'screw')?' Steam warships ignore the wind.':''}</p><p class="mut">Odds by the numbers: ${oddsTxt(fleetPow(l,me),fleetPow(l,them),true)}.</p>`,
    [['field','Fight it on the water','Command the squadron yourself in 3D.'],['auto','Auto-resolve','Let your captains fight it out.'],['avoid','Stay in harbour','No battle this season, but the enemy may control the lake.']]);
   ptLog('naval',{l,choice:k});
   if(k==='avoid'){say(`Your squadron on ${D.L[l].n} stays in harbour.`,me);continue}
   if(k==='field'){await fieldNaval(l,A,B);continue}}
  autoNaval(l,A,B)}}}
function autoNaval(l,A,B){const pa0=fleetPow(l,A),pb0=fleetPow(l,B),pa=pa0+.7*batCount(l,A,pa0<pb0),pb=pb0+.7*batCount(l,B,pb0<pa0),ra=pa*rnd(.75,1.25),rb=pb*rnd(.75,1.25),w=ra>rb?A:B,lo=w===A?B:A,r=Math.min(ra,rb)/Math.max(ra,rb);
 const L=shipsOf(l,lo),Wn=shipsOf(l,w),out=[];let nLost=0;const want=Math.max(1,Math.round(L.length*(.45+.3*(1-r))));
 for(const s of L.slice().sort((a,b)=>a.hp-b.hp)){if(nLost<want){nLost++;const k=sinkOrTake(s,w);out.push(`${s.n} is ${k}`)}else{s.hp=Math.max(.1,s.hp-rnd(.2,.5));if(Math.random()<.15)s.v=Math.min(3,(s.v||0)+1)}}
 for(const s of Wn){s.hp=Math.max(.08,s.hp-rnd(.05,.35)*(.3+r));if(Math.random()<.4)s.v=Math.min(3,(s.v||0)+1)}
 if(Wn.length&&Math.random()<r*.5){const s=Wn[Math.floor(Math.random()*Wn.length)];s.hp=0;out.push(`${s.n} goes down with her colours flying`)}
 syncFleet();say(`Battle on ${D.L[l].n}: the ${F[w].short} squadron wins. ${out.join('; ')}.`,w);if(lo===st.player||w===st.player)say(`Battle on ${D.L[l].n}: ${out.join('; ')}.`,lo)}
const SHIPN={gb:['Royal George','Wolfe','Melville','Moira','Beresford','Prince Regent','Princess Charlotte','Confiance','Linnet','Detroit','Queen Charlotte','Lady Prevost','Hunter','Chippawa'],
 us:['Lawrence','Niagara','Madison','General Pike','Sylph','Oneida','Saratoga','Eagle','Ticonderoga','Caledonia','Ariel','Scorpion','Porcupine','Tigress'],
 ne:['Massachusetts','Constitution','Bunker Hill','Providence'],csa:['Virginia','Manassas','Arkansas','Tennessee','Albemarle']};
function genNaval(l,A,B){const[aS,dS]=sides(A,B),PI=Math.PI,units=[],map=[],riv=!!D.L[l].river;let sd=(l.length*331+st.turn*97)%2147483647||5;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const W=3200,H=2200,ph=R()*6;
 /* a lake has islands and, where a beaten squadron shelters, a shore with its harbour guns; a river is a winding channel between batteried banks */
 const cy=x=>1100+Math.sin(x/640+ph)*230+Math.sin(x/250+ph*2)*40,hw=x=>205+55*Math.sin(x/520+ph*3);
 const isl=[];if(!riv)for(let i=0;i<3;i++)isl.push([500+R()*2200,600+R()*1000,80+R()*120,50+R()*80]);
 const inI=(x,y)=>isl.some(([cx_,cy_,rx,ry])=>((x-cx_)/rx)**2+((y-cy_)/ry)**2<1);
 const pa=fleetPow(l,A),pb=fleetPow(l,B),bA=batCount(l,A,pa<pb),bB=batCount(l,B,pb<pa),shoreS=!riv&&(bA||bB)?(bA?aS:dS):null;
 const shoreY=y0=>shoreS===dS?y0<230:shoreS===aS?y0>H-230:false;
 const water=riv?(x,y)=>Math.abs(y-cy(x))<hw(x):(x,y)=>!inI(x,y)&&!shoreY(y);
 const height=riv?(x,y)=>{const d=Math.abs(y-cy(x))-hw(x);return d<0?-20:Math.min(16,-2+d*.05+4*Math.sin(x/170+y/210))}:(x,y)=>{if(shoreY(y)){const e=shoreS===dS?230-y:y-(H-230);return Math.min(14,-2+e*.08)}let h=-20;for(const[cx_,cy_,rx,ry]of isl){const d=((x-cx_)/rx)**2+((y-cy_)/ry)**2;if(d<1.3)h=Math.max(h,-6+18*(1-d))}return h};
 const fleetFor=(f,side,face)=>{const list=shipsOf(l,f).slice(0,7),n=list.length,steam=has(f,'screw')||riv&&has(f,'steamboats'),iron=has(f,'ironclads');
  for(let i=0;i<n;i++){const sh=list[i],kind=sh.k==='gun'?'schr':sh.k;let x,y;
   if(riv){x=side===aS?260+i*170:W-260-i*170;y=cy(x)+(i%2?55:-55)}else{x=900+i*260+(side===aS?300:0);y=(side===aS?1750:450+(shoreS===dS?120:0))+(i%2)*90}
   const ex=kind==='ship'?{L:10,C:8,hull:100,men:140,sp:.9}:kind==='brig'?{L:2,C:16,hull:80,men:110}:{L:2,piv:1,hull:25,men:35};
   if(sh.k==='gun'){Object.assign(ex,{L:4,C:0,piv:1,hull:60,men:45,steam:1,sp:.85,gboat:1,len:30})}ex.hp=sh.hp;ex.vet=sh.v||0;
   if(steam){ex.steam=1;ex.sp=(ex.sp||1)*1.15}if(iron){ex.hull*=2.2;ex.L+=4;ex.iron=1}
   units.push([side,kind,sh.n,x,y,null,face,ex]);map.push({i:units.length-1,f,sid:sh.id})}};
 fleetFor(A,aS,riv?0:-PI/2);fleetFor(B,dS,riv?PI:PI/2);
 /* shore batteries */
 const bat=(side,n,f)=>{const pn=D.L[l].ports.filter(p=>allied(st.own[p],f)).map(p=>SI[p].n);for(let i=0;i<n;i++){let x,y;
   if(riv){x=side===aS?900+i*420:W-900-i*420;const up=(side===aS)===(i%2===0);y=cy(x)+(up?-1:1)*(hw(x)+70)}else{x=1100+i*900;y=side===dS?150:H-150}
   units.push([side,'bat',`${pn[i%Math.max(1,pn.length)]||'Shore'} battery`,x,y,null,riv?(y<cy(x)?PI/2:-PI/2):(side===dS?PI/2:-PI/2),{L:7,C:0,piv:1,hull:240,men:70}])}};
 if(riv){bat(aS,bA,A);bat(dS,bB,B)}else if(shoreS)bat(shoreS,1,shoreS===aS?A:B);
 const nm=riv?`Battle on the ${D.L[l].n}`:`Battle on ${D.L[l].n}`;
 return{id:'navy_'+l,type:'naval',name:nm,date:`${SEAS[st.season]} ${st.year}`,place:D.L[l].n,blurb:riv?`Gunboats of the ${F[A].short} and ${F[B].short} meet on the ${D.L[l].n}${bA+bB?', under the guns of the river forts':''}.`:`The ${F[A].short} and ${F[B].short} squadrons meet on ${D.L[l].n}${shoreS?', close under a harbour battery':''}.`,hist:'A campaign battle. Ships struck or sunk are lost to their side; damage and crews carry over.',
  win:null,attacker:aS,defendUntil:0,works:{},edge:riv?{[aS]:'w',[dS]:'e'}:{[aS]:'s',[dS]:'n'},face:riv?{[aS]:0,[dS]:PI}:{[aS]:-PI/2,[dS]:PI/2},season:SEASK[st.season]==='winter'?'autumn':SEASK[st.season],light:'afternoon',wind:R()*PI*2,
  water,height,swamps:[],woods:riv?[...Array(26)].map((_,i)=>{const x=60+i*120,up=i%2;return[x,cy(x)+(up?-1:1)*(hw(x)+220+R()*200),110]}):isl.map(([x,y,rx])=>[x,y,rx*.6]),fences:[],fields:[],roads:[],houses:[],labels:[[D.L[l].n,1600,riv?cy(1600)+hw(1600)+120:1100]],
  zones:riv?{[aS]:[80,500,1150,1700],[dS]:[2050,500,3120,1700]}:{[aS]:[300,1350,2900,2050-(shoreS===aS?150:0)],[dS]:[300,150+(shoreS===dS?160:0),2900,850]},units,_map:map}}
function fieldNaval(l,A,B){return new Promise(res=>{const sc=genNaval(l,A,B),[aS,dS]=sides(A,B),side=A===st.player?aS:dS;setSideNames(A,B);
 pendingBattle={naval:1,l,A,B,map:sc._map,res,aSide:aS};root.hidden=true;window.GL.brief(sc,side,{mode:'cbat',diff:dif(),note:'Fought on the campaign map. Ships that strike or sink are lost to their squadron.'})})}