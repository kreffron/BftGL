
/* ---------------- state ---------------- */
function newGame(player,sk){const S0=D.START[sk||'1812'];
 st={v:3,bloc:{},bld:{},bq:[],train:[],rail:{},works:[],canals:{},skey:sk||'1812',mode:S0.mode,player,year:S0.year,season:S0.season,turn:1,fac:{},own:{},gar:{},siege:{},armies:[],fleet:{},build:[],log:[],nid:1,done:null,start:{},
  war:S0.war.map(p=>pk(p[0],p[1])),ally:S0.ally.map(p=>pk(p[0],p[1])),sn:{},sk:{},fn:{},ev:[],warSince:{},dead:[]};
 for(const f in F){const tr=F[f].troops;st.fac[f]={gold:S0.gold[f]||0,tech:[...(S0.tech[f]||S0.tech[tr]||[])].filter(t=>TECHI[t]),res:null,rp:0}}
 st.tt={};for(const s of D.S){const L=s.late&&s.late[sk],o=L?L.o:sk==='1800'?s.o1800:s.o;st.own[s.id]=o;if(sk==='1800'&&s.n1800){st.sn[s.id]=s.n1800;st.sk[s.id]=s.k1800}if(L){if(L.n)st.sn[s.id]=L.n;if(L.k)st.sk[s.id]=L.k;if(L.t)st.tt[s.id]=L.t}}
 if(sk==='1800'){st.fn.conf={name:F.conf.name1800,short:F.conf.short1800};st.dead=['mo','csa','pat','fen']}else st.dead=S0.dead?[...S0.dead]:['spain','csa','pat','fen'];if(S0.fn)Object.assign(st.fn,JSON.parse(JSON.stringify(S0.fn)));
 refresh();for(const s of D.S)st.gar[s.id]=Math.max(s.g,Math.round(garBase(s)*.6));
 for(const l in D.L){st.fleet[l]={};for(const f in S0.fleets)if(S0.fleets[f][l])st.fleet[l][f]=S0.fleets[f][l]}
 initShips();initBuildings();for(const f in F)st.fac[f].mp=Math.round(mpGrowth(f)*3+300);
 for(const a of S0.armies)st.armies.push({id:st.nid++,f:a.f,n:a.n,title:a.title,at:a.at,from:a.at,u:a.u.map(u=>({...u})),mp:0,path:[]});
 for(const a of st.armies)a.mp=mpOf(a);markSig();
 for(const p of st.war)st.warSince[p]=0;
 st.start=countProv();st.home={...st.own};st.fog={exp:{},mem:{}};st.fogOff=!!window.GL_NOFOG;fogKey='';st.tech0=st.fac[player]?st.fac[player].tech.length:0;st.unrest={};st.hy={};
 lateStart(S0);st.hist=[];histRec();st.ally0=st.ally.slice();try{st.aim0={};for(const f in F){const p=alive(f)&&aimProg(f);if(p&&p.done)st.aim0[f]=1}}catch(e){}
 say(S0.intro||(sk==='1800'?`Spring 1800. A new century opens with the frontier at peace.`:`Autumn 1812. The war is three months old. Detroit and Mackinac have fallen to the British.`),player);save()}
function lateStart(S0){/* what a later start inherits from the years before it */
 if(S0.evDone)st.ev=[...S0.evDone];if(S0.removalT)st.removalT=S0.removalT;if(S0.recip)st.recip=S0.recip;
 for(const[id,f]of Object.entries(S0.canals||{}))finishCanal(id,f);
 if(S0.rails)D.R.forEach((r,i)=>{if(r.k!=='road')return;const o1=st.own[r.a],o2=st.own[r.b];if(o1&&o2&&o1!=='free'&&F[o1].troops!=='ind'&&allied(o1,o2)&&SI[r.a].t+SI[r.b].t>=3)st.rail[i]=o1});
 for(const[a,b]of S0.trade||[])if(alive(a)&&alive(b))addTrade(a,b);
 if(S0.unrestSouth)for(const s of D.S)if(['VA','NC','SC','GA','TN','AL','MS'].includes(s.st)&&BLOC(st.own[s.id])==='union')st.unrest[s.id]=S0.unrestSouth}
function refresh(){/* names, kinds and faction titles that change over the game */
 for(const s of D.S){s.n=st.sn[s.id]||s.n0;s.k=st.sk[s.id]||s.k0;if(s.t0==null)s.t0=s.t;s.t=(st.tt&&st.tt[s.id])||s.t0}if(st.lv)settleSync();
 for(const f in F){F[f].name=(st.fn[f]&&st.fn[f].name)||F[f].name0;F[f].short=(st.fn[f]&&st.fn[f].short)||F[f].short0}need=true}
const alive=f=>!st.dead.includes(f);
function garBase(s){return (st&&st.gx&&st.gx[s.id]||0)+(st&&st.bld&&STYPE(s)!=='fort'?[0,60,120,250,400][bl(s.id,'def')]||0:0)+Math.max(s.g,{village:120,town:400,city:1200,native:200,naval:300,fort_wood:150,fort_earth:250,fort_stone:300}[s.k]||100)}
function save(){try{localStorage.setItem('gl1812_grand',JSON.stringify(st));save.warned=0;keepSaves()}catch(e){if(!save.warned&&st){save.warned=1;say('The game could not save itself: this browser has run out of room for saves. Open Saves to delete old ones, or download a save file.',st.player)}}if(typeof cloudAutoSoon==='function')cloudAutoSoon()}
function load(){try{const s=JSON.parse(localStorage.getItem('gl1812_grand')||'null');return s&&s.v===3?s:null}catch(e){return null}}
function say(t,f){need=true;if(!st)return;if(repBuf)repBuf.push({t,f});st.log.unshift({t,f,turn:st.turn});st.log.length=Math.min(st.log.length,60);toast.push({t,f,l:5})}
const armyAt=id=>st.armies.filter(a=>a.at===id&&(!inField(a)||Math.hypot(a.x-SI[id].x,a.y-SI[id].y)<=TZR));/* armies in the town, or camped right outside it; not those elsewhere in the region */
/* fitted against fought battles: skirmishers and warriors count for more than their price says, horse for less */
const KINDW=t=>KGUN[t]?.95:KHORSE[t]?.85:({war:1,rw:1,chf:1,sco:1,ash:1,cno:1})[t]?1.08:KLIGHT[t]?1.15:1;
const powerU=u=>U[u.t].p*u.s*(1+.12*(u.v||0))*(u.sig||1)*KINDW(u.t)*(u.eq&&u.eq.length?eqPow(u):1);
const powerA=a=>a.u.reduce((s,u)=>s+powerU(u),0);
const menA=a=>Math.round(a.u.reduce((s,u)=>s+MEN(u.t)*u.s,0)/10)*10;
const has=(f,t)=>!!st&&st.fac[f]&&st.fac[f].tech.includes(t);
function fx(f,key,init){/* combine one effect over every technology a faction has */let v=init;if(!st||!st.fac[f])return v;for(const t of st.fac[f].tech){const e=TECHI[t]&&TECHI[t].fx[key];if(e==null)continue;v=init===1?v*e:init===0?v+e:e}return v}
function batMods(f){const m={};if(!st||!st.fac[f])return m;for(const t of st.fac[f].tech){const b=TECHI[t]&&TECHI[t].fx.bat;if(!b)continue;for(const[k,o]of Object.entries(b)){m[k]=m[k]||{};for(const[q,v]of Object.entries(o))m[k][q]=q==='mo'?(m[k][q]||0)+v:(m[k][q]||1)*v}}return m}
const tf=()=>st&&st.mode==='century'&&!atWar(st.player)?4:1;
function mpOf(a){const fast=a.u.every(u=>u.t==='war'||u.t==='cav'||u.t==='drg'||u.t==='mi');return(fast?260:200)*(a.g&&a.g.tr.includes('marcher')?1.15:1)*(hasF(a,'surveyor')?1.1:1)*(a.g&&a.g.tr.includes('idle')?.9:1)*nat(a.f,'march',1)*fx(a.f,'mp',1)*(st&&st.season===3&&tf()===1?.5:1)*(tf()>1?2:1)}
function countProv(){const c={};D.P.forEach(p=>{const o=st.own[p.cap];c[o]=(c[o]||0)+1});return c}
const provOwner=i=>st.own[D.P[i].cap];
const fleetPow=(l,f)=>st.ships?shipsOf(l,f).reduce((t,s)=>t+shipPow(s),0)*fx(f,'fleet',1)*nat(f,'fleet',1)*(st.adm?admMul(l,f):1):(st.fleet[l][f]||0)*fx(f,'fleet',1);
function lakeCtl(l){let best=null,bp=0,second=0;for(const f in st.fleet[l]){const p=fleetPow(l,f);if(p>bp){second=bp;bp=p;best=f}else if(p>second)second=p}return bp>second?best:null}
function income(f){return Math.round(income0(f)*(income0(f)>0?aiMul(f):1))}
function income0(f){let g=(D.SUB[f]||0)*(st.fn[f]&&st.fn[f].sub||1),nT=0;for(const s of D.S)if(st.own[s.id]===f){nT++;if(!st.siege[s.id])g+=townIncome(s)*unrF(s.id)*blockF(s.id)*sickF(s.id)}g+=goodsInc(f);g/=1+Math.max(0,nT-20)*.015;g*=fx(f,'inc',1)*nat(f,'inc',1)*tradeF(f)*wwInc(f)*govInc(f);for(const a of st.armies)if(a.f===f){const pm=payMul(a);for(const u of a.u)g-=U[u.t].up*pm*(u.merc?MERC_MUL:1)}g+=freeUp(f).total;for(const q of st.train||[])if(q.f===f)g-=U[q.t].up*.5;return Math.round(g)}
function rpOf(f){let r=2+fx(f,'rp',0);for(const s of D.S)if(st.own[s.id]===f)r+=rpTown(s);return Math.round(r*nat(f,'rp',1))}
function techCost(t){const y=st.year,d=t.y-y;return Math.round(t.c*(d>0?1+d*.06:Math.max(.5,1+d*.02)))}
function techOpen(f,t){const tr=F[f].troops;return(t.for==='ind')===(tr==='ind')&&!has(f,t.id)&&t.req.every(r=>has(f,r))}
