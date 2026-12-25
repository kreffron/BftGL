/* Grand campaign: the strategic map. Seasons, armies on roads, lakes and fleets, sieges, money, AI, and battles fought in the 3D engine. */
window.CAMP=(()=>{
const D=window.CDATA,PC=window.CPIECES,SEAS=['Spring','Summer','Autumn','Winter'],SEASK=['summer','summer','autumn','winter'];
const SI={},ADJ={},PROV_OF={},LAKE_OF={};
D.S.forEach(s=>{SI[s.id]=s;ADJ[s.id]=[]});
D.R.forEach((r,i)=>{ADJ[r.a].push({to:r.b,r:i,mi:r.mi,k:r.k});ADJ[r.b].push({to:r.a,r:i,mi:r.mi,k:r.k})});
D.P.forEach((p,i)=>{for(const s of p.s)if(PROV_OF[s]==null)PROV_OF[s]=i;PROV_OF[p.cap]=i});
for(const s of D.S)if(PROV_OF[s.id]==null){let b=0,bd=1e9;D.P.forEach((p,i)=>{const c=SI[p.cap],d=Math.hypot(c.x-s.x,c.y-s.y);if(d<bd){bd=d;b=i}});PROV_OF[s.id]=b}
for(const[k,l]of Object.entries(D.L))for(const p of l.ports)(LAKE_OF[p]=LAKE_OF[p]||[]).push(k);
const POS={};D.S.forEach(s=>POS[s.id]=[s.x,s.y]);
for(let it=0;it<80;it++)for(let i=0;i<D.S.length;i++)for(let j=i+1;j<D.S.length;j++){const a=POS[D.S[i].id],b=POS[D.S[j].id],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.1;if(d<24){const m=(24-d)/2*.5;a[0]-=dx/d*m;a[1]-=dy/d*m;b[0]+=dx/d*m;b[1]+=dy/d*m}}
const F=D.F,U=D.U,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* the full roster: units added for the later armies and the Indigenous nations, with who may raise them */
Object.assign(U,{
 sco:{n:'Scouts',c:35,up:4,p:4.5,need:1,troops:['ind']},
 rw:{n:'Rifle warriors',c:60,up:7,p:8.5,need:2,troops:['ind'],tech:'indrifles'},
 chf:{n:"War chief's band",c:110,up:12,p:9,need:3,troops:['ind'],tech:'prophet'},
 gre:{n:'Grenadiers',c:120,up:16,p:11,need:3,troops:['gb'],nf:['pat']},
 rkt:{n:'Congreve rockets',c:110,up:14,p:6,need:2,troops:['gb'],nf:['pat'],from:1806},
 hart:{n:'Horse artillery',c:170,up:20,p:7.5,need:3,troops:['gb','us'],tech:'colleges',nf:['pat','fen']},
 how:{n:'Heavy guns',c:190,up:26,p:9,need:3,troops:['gb','us'],tech:'shrapnel',nf:['pat','fen']},
 eng:{n:'Engineers',c:80,up:10,p:5,need:2,troops:['gb','us'],tech:'pontoons',nf:['pat','fen']},
 rep:{n:'Repeating cavalry',c:170,up:20,p:11,need:3,troops:['us'],tech:'mountedinf',nf:['csa','fen']},
 hg:{n:'Home Guard',c:90,up:12,p:9.5,need:2,troops:['ind'],tech:'homeguard'},
 ash:{n:'Anishinaabe Sharpshooters',c:120,up:14,p:9.5,need:2,troops:['ind'],tech:'sharpind',only:['ojibwe','odawa','pota','miss']},
 mr:{n:'Mounted rifles',c:130,up:15,p:10,need:2,troops:['ind'],tech:'mountedrifles'},
 met:{n:'Métis buffalo hunters',c:140,up:16,p:10.5,need:2,troops:['ind'],tech:'mountedrifles',only:['ojibwe','odawa','pota','miss'],from:1869},
 cno:{n:'Canoe brigade',c:45,up:5,p:5.5,need:1,troops:['ind'],only:['odawa','ojibwe','miss','pota','wyandot','six','conf','three']},
 qor:{n:'Volunteer rifles',c:90,up:11,p:9,need:2,troops:['gb'],tech:'minie',only:['gb','lc','mar'],from:1855},
 nwmp:{n:'Mounted Police',c:150,up:18,p:10,need:2,troops:['gb'],only:['gb'],from:1873},
 uct:{n:'U.S. Colored Troops',c:100,up:14,p:11,need:2,troops:['us'],tech:'conscription',nf:['csa','fen'],from:1863}});
for(const[t,nf]of[['line',['pat']],['drg',['pat','fen']],['art',['pat','fen']],['zou',['pat']],['gat',['pat','fen']],['cav',['fen']]])U[t].nf=[...new Set([...(U[t].nf||[]),...nf])];
const KGUN={art:1,gat:1,rkt:1,hart:1,how:1},KMIL={mil:1,can:1,war:1,sco:1,rw:1,chf:1,cno:1},KHORSE={cav:1,drg:1,rep:1,mr:1,met:1,nwmp:1},KLIGHT={lt:1,rif:1,shp:1,mi:1,war:1,sco:1,rw:1,chf:1,ash:1,cno:1,qor:1},KLINE={line:1,reg:1,can:1,mil:1,zou:1,gre:1,uct:1,eng:1,hg:1};
const unitOK=(f,t)=>{const u=U[t];if(!u||!F[f])return false;if(!u.troops.includes(F[f].troops))return false;if(u.only&&!u.only.includes(f))return false;if(u.nf&&u.nf.includes(f))return false;if(u.from&&st&&st.year<u.from)return false;return true};
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* the later decades: technologies that keep the Indigenous nations' armies developing */
if(!D.TECH.some(t=>t.id==='indmuskets'))D.TECH.push(
 {id:'indmuskets',n:'Rifle-muskets',cat:'Warriors',y:1855,c:200,req:['indrifles'],for:'ind',fx:{bat:{war:{rg:1.15,acc:1.15},cav:{acc:1.15},inf:{rg:1.4,acc:1.3}}},d:'Enfields and Springfields bought or taken: warriors and horsemen shoot further and straighter.'},
 {id:'homeguard',n:'Home Guard companies',cat:'Warriors',y:1855,c:160,req:['indrifles'],for:'ind',fx:{bat:{inf:{mo:4}}},d:'Companies drilled to fight in line, like the Six Nations militia and the Indian Home Guard. Unlocks the Home Guard.'},
 {id:'mountedrifles',n:'Mounted rifles',cat:'Warriors',y:1855,c:170,req:['horsebreed'],for:'ind',fx:{bat:{cav:{mo:4,acc:1.2}}},d:'Horsemen with carbines who fight mounted or on foot. Unlocks mounted rifles, and for the Anishinaabe nations the Métis buffalo hunters.'},
 {id:'indbreech',n:'Breech-loaders',cat:'Warriors',y:1866,c:220,req:['indmuskets','homeguard'],for:'ind',fx:{bat:{inf:{rl:.6}}},d:'Converted Snider and Springfield breech-loaders for the Home Guard companies.'},
 {id:'sharpind',n:'Sharpshooters',cat:'Warriors',y:1858,c:190,req:['indmuskets'],for:'ind',fx:{},d:'Marksmen of the hunt in companies of their own, like Company K of the Michigan Sharpshooters. Unlocks Anishinaabe Sharpshooters.'});
{const r=D.TECH.find(t=>t.id==='indrepeat');if(r){r.y=1866;r.req=['indmuskets'];r.d='Henry and Winchester repeaters for the war parties and horsemen.'}}
const TECHI={};for(const t of D.TECH)TECHI[t.id]=t;
const pk=(a,b)=>a<b?a+'|'+b:b+'|'+a,hostile=(a,b)=>!!st&&a!==b&&st.war.includes(pk(a,b)),allied=(a,b)=>a===b||!!st&&(st.ally.includes(pk(a,b))||!!BLOC(a)&&BLOC(a)===BLOC(b));
const atWar=f=>st.war.some(p=>p.split('|').includes(f));
for(const f in F){F[f].name0=F[f].name;F[f].short0=F[f].short}
for(const s of D.S){s.n0=s.n;s.k0=s.k}
const MEN=t=>({hg:440,ash:320,mr:360,met:320,cno:280,qor:440,nwmp:240,sco:200,rw:300,chf:300,gre:480,uct:480,eng:280,rep:320,rkt:80,hart:100,how:120,zou:480,shp:320,mi:400,gat:60,line:480,reg:480,lt:360,rif:400,can:440,mil:600,war:300,cav:320,drg:280,art:100,gen:40})[t]||400;
const KN={village:'Village',town:'Town',city:'City',fort_wood:'Wooden fort',fort_earth:'Earthwork fort',fort_stone:'Stone fort',naval:'Naval yard',native:'Indigenous town'};
const HOLD={fort_wood:1,fort_earth:2,fort_stone:3,city:2,naval:1};
const INC0={village:5,town:15,city:36,fort_wood:4,fort_earth:4,fort_stone:5,naval:12,native:6};
/* regions are balanced: what a settlement is worth depends less on its size and more on the land around it */
const INC={village:6.5,town:12,city:20,fort_wood:5,fort_earth:5,fort_stone:6,naval:11,native:6.5};
const AREAMED=(()=>{const a=D.P.map(p=>p.a||0).sort((x,y)=>x-y);return Math.max(1,a[a.length>>1])})();
const LANDF={};D.P.forEach(p=>{LANDF[p.cap]=clamp(Math.sqrt((p.a||AREAMED)/AREAMED),.45,2.1)});
const landF=sid=>LANDF[sid]||1;
const GENS={gb:['Sheaffe','Rottenburg','de Salaberry','Drummond','Riall','Harvey','Bisshopp','Morrison','Fitzgibbon','Merritt'],us:['Winder','Chandler','Boyd','Brown','Scott','Ripley','Wilkinson','Hampton','Izard','Porter','McClure','Winchester'],
 conf:['Roundhead','Stayeta','Black Partridge','Shabbona','Kickapoo Chief'],three:['Naiwash','Ogemawahj','Blackbird'],six:['Brant','Karonghyontye','Kerr'],sen:['Red Jacket','Farmer\'s Brother'],sauk:['Keokuk','Wapello'],free:['Elder'],
 cherokee:['Major Ridge','John Ross','Sequoyah','Junaluska','Doublehead'],chickasaw:['Levi Colbert','Tishomingo','George Colbert'],spain:['Delassus','Trudeau'],ne:['Strong','Otis','Cabot'],
 csa:['Lee','Jackson','Longstreet','Johnston','Beauregard','Stuart','Early','Hill'],pat:['Nelson','Papineau','Mackenzie','Duncombe','Chénier'],fen:['O\'Neill','Spear','Sweeny'],ny:['Van Rensselaer','Porter','Tompkins','Brown','Wadsworth','Swift'],pa:['Tannehill','Mead','Cass','Irvine','Hand'],car:['Pinckney','Davie','Hampton','Moultrie','Floyd'],oh:['Harrison','Tupper','Meigs','Hull','Cass','Croghan'],ky:['Jackson','Shelby','Hopkins','Coffee','Carroll','Adair'],mo:['Howard','Dodge','Russell','Clark','Atkinson'],lc:['de Salaberry','de Rottenburg','Macdonell','Prevost','Sewell'],mar:['Sherbrooke','Smith','Coffin','Wentworth'],miami:['Pacanne','Little Turtle','Richardville','Francis Godfroy'],lenape:['Anderson','Buckongahelas','Killbuck','Netawatwees'],wyandot:['Roundhead','Splitlog','Walk-in-the-Water','Tarhe'],odawa:['Assiginack','Blackbird','Shingwauk','Egushawa'],ojibwe:['Kishkako','Keewaygooshkum','Waabojiig','Bugonaygeshig'],miss:['Quinipeno','Kahkewaquonaby','Golden Eagle'],pota:['Main Poc','Topinabee','Black Partridge','Shabbona','Metea']};
let hoverG=null,need=true,st=null,root=null,cv=null,cx=null,ov=null,cam={x:1500,y:800,z:.7},sel=null,selS=null,hoverN=null,preview=null,anim=[],raf=0,dirtyOver=true,overCv=null,provImg=null,provData=null,baseImg=null,busy=false,toast=[];
const IMG={};for(const[k,v]of Object.entries(PC)){const im=new Image();im.onload=()=>{need=true};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(v.svg);IMG[k]=im}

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

/* ---------------- province overlay ---------------- */
function buildOverlay(){need=true;if(!provData)return;prepView();const w=provData.width,h=provData.height,src=provData.data,img=overCv.getContext('2d').createImageData(w,h),o=img.data;
 const hex=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)],col=D.P.map((p,i)=>hex(viewCol(i))),hideR=D.P.map(p=>fogSt(p.cap)==='u');
 const sieg=new Set(Object.keys(st.siege).map(s=>PROV_OF[s]));
 for(let i=0,j=0;i<src.length;i+=4,j+=4){const id=src[i];if(id===255){o[j+3]=0;continue}if(hideR[id]){o[j+3]=0;continue}const c=col[id],e=src[i+1]/255;o[j]=c[0];o[j+1]=c[1];o[j+2]=c[2];o[j+3]=(mapView==='nations'?.13+.55*e*e:.4+.4*e*e)*255+(sieg.has(id)?20:0)}
 overCv.getContext('2d').putImageData(img,0,0);dirtyOver=false}

/* ---------- map views: nations, blocs, wars, wealth, supply ---------- */
let mapView='nations';
const VIEWS=[['nations','Nations'],['blocs','Blocs'],['wars','Wars'],['wealth','Wealth'],['supply','Supply']];
function provVal(i){let v=0,b=0;for(const s of D.P[i].s.concat([D.P[i].cap])){const t=SI[s];if(!t)continue;v+=townIncome(t)*unrF(s)*blockF(s);b+=['farm','mkt','wks','bar'].reduce((x,k)=>x+bl(s,k),0)}return{v,b}}
let wealthMax=1,supCache=null;
function viewCol(i){const f=shownOwner(D.P[i].cap)||provOwner(i),pl=st.player;
 if(mapView==='blocs'){const B=BLOC(f);return B==='union'?'#3d6fb0':B==='crown'?'#b5302f':F[f]&&F[f].troops==='ind'&&f!=='free'?'#c08a3a':'#8a867c'}
 if(mapView==='wars'){if(f===pl)return'#e9c98a';if(allied(f,pl))return'#5f9b4b';if(hostile(f,pl))return'#c9462e';if(st.war.some(p=>p.split('|').includes(f)))return'#d98c3a';return'#8a867c'}
 if(mapView==='wealth'){const{v}=provVal(i),k=Math.min(1,v/wealthMax);const a=[78,84,104],m=[200,170,80],b=[255,226,90],q=k<.5?k*2:(k-.5)*2,A=k<.5?a:m,B=k<.5?m:b;return'#'+A.map((x,j)=>Math.round(x+(B[j]-x)*q).toString(16).padStart(2,'0')).join('')}
 if(mapView==='supply'){const k=supCache&&supCache[i];return k==='home'?'#4f9a4a':k==='line'?'#9cc48a':k==='lake'?'#6fa0c8':k==='enemy'?'#a8443a':'#77746c'}
 return F[f].col}
function prepView(){if(mapView==='wealth'){const vs=D.P.map((p,i)=>provVal(i).v).sort((a,b)=>a-b);wealthMax=Math.max(1,vs[Math.floor(vs.length*.85)])}
 if(mapView==='supply'){const pl=st.player;supCache=D.P.map((p,i)=>{const sid=p.cap,o=st.own[sid];if(hostile(o,pl))return'enemy';const sp=supplyOf({f:pl,at:sid,u:[]});return sp.k==='cut'?'cut':sp.k})}}
function viewLegend(){const L={nations:'Each colour is a nation.',blocs:'<i style="background:#3d6fb0"></i>Union <i style="background:#b5302f"></i>Crown <i style="background:#c08a3a"></i>Indigenous nations <i style="background:#8a867c"></i>Others',
 wars:'<i style="background:#e9c98a"></i>You <i style="background:#5f9b4b"></i>Allies <i style="background:#c9462e"></i>At war with you <i style="background:#d98c3a"></i>At war with others <i style="background:#8a867c"></i>At peace',
 wealth:'Brighter regions bring in more gold a season, after unrest and blockades.',supply:'<i style="background:#4f9a4a"></i>Your towns <i style="background:#9cc48a"></i>Within a supply line <i style="background:#6fa0c8"></i>Supplied by water <i style="background:#a8443a"></i>Enemy <i style="background:#77746c"></i>Out of supply'};return L[mapView]}
function viewBar(){const el=root.querySelector('#gcview');if(!el)return;el.innerHTML=`<div class="vb">${VIEWS.map(([k,n])=>`<button data-view="${k}" class="${mapView===k?'on':''}">${n}</button>`).join('')}</div><div class="vl">${viewLegend()}</div>`;
 el.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{mapView=b.dataset.view;prepView();dirtyOver=true;viewBar();need=true})}
/* ---------- fog of war: what the player can see, what they have seen, and what is still blank ---------- */
const SIGHT=250;let fogCv=null,dirtyFog=true,fogVis=new Set(),fogKey='';
const fogOn=()=>!!st&&!st.fogOff;
function fogUpdate(force){if(!st)return;const pl=st.player,F_=st.fog=st.fog||{exp:{},mem:{}};
 const key=st.turn+'|'+st.player+'|'+st.armies.filter(a=>a.f===pl).map(a=>Math.round(apos(a).x/20)+','+Math.round(a.y/20)).join(';')+'|'+D.S.filter(s=>st.own[s.id]===pl).length+'|'+(st.fogOff?1:0)+'|'+(st.scouts||[]).filter(e=>e.f===pl&&e.until>=st.turn).length+'|'+(st.ag||[]).filter(g=>g.f===pl).map(g=>g.at).join(',');if(!force&&key===fogKey)return;fogKey=key;
 const vis=new Set(),eyes=[];for(const s of D.S)if(st.own[s.id]===pl)vis.add(s.id);
 for(const a of st.armies)if(a.f===pl){const p=apos(a);eyes.push(hasF(a,'scouts')?{x:p.x,y:p.y,r:SIGHT*1.5}:p)}
 for(const e of st.scouts||[])if(e.f===pl&&e.until>=st.turn)eyes.push(e);
 for(const e of agEyes(pl))eyes.push(e);
 for(const s of D.S)if(st.own[s.id]===pl)eyes.push({x:s.x,y:s.y,town:1});
 for(const s of D.S){if(vis.has(s.id))continue;for(const e of eyes){if(Math.hypot(e.x-s.x,e.y-s.y)<(e.r||(e.town?SIGHT*.55:SIGHT))){vis.add(s.id);break}}}
 /* your warships watch the shores of their lake */for(const l in D.L)if(shipsOf(l,pl).length)for(const p of D.L[l].ports)vis.add(p);
 fogVis=vis;for(const id of vis){F_.exp[id]=1;const s=SI[id];F_.mem[id]={o:st.own[id],k:s.k,n:s.n,y:st.year}}
 if(!F_.init){F_.init=1;for(const id of vis)for(const e of ADJ[id])F_.exp[e.to]=F_.exp[e.to]||1}
 for(const id in F_.exp)if(!F_.mem[id]&&SI[id])F_.mem[id]={o:(st.home&&st.home[id])||st.own[id],k:SI[id].k,n:SI[id].n,y:st.year};
 dirtyFog=true;dirtyOver=true;need=true}
const fogSt=sid=>!fogOn()?'v':fogVis.has(sid)?'v':st.fog&&st.fog.exp[sid]?'e':'u';
const shownOwner=sid=>{const f=fogSt(sid);return f==='v'?st.own[sid]:f==='e'?(st.fog.mem[sid]||{}).o||st.own[sid]:null};
function armyShown(a){if(a.f===st.player)return true;if(intelOn(st.player,a.f))return true;if(a.amb!=null&&!allied(a.f,st.player)&&!ambSeen(a))return false;if(!fogOn())return visible(a)||allied(a.f,st.player);if(inField(a)&&!allied(a.f,st.player)){/* in the open: seen if any of your eyes reach the spot */const pl=st.player;return st.armies.some(b=>b.f===pl&&Math.hypot(apos(b).x-a.x,b.y-a.y)<SIGHT)||D.S.some(t=>st.own[t.id]===pl&&Math.hypot(t.x-a.x,t.y-a.y)<SIGHT*.55)||(st.scouts||[]).some(e=>e.f===pl&&e.until>=st.turn&&Math.hypot(e.x-a.x,e.y-a.y)<e.r)||agEyes(pl).some(e=>Math.hypot(e.x-a.x,e.y-a.y)<e.r)}const f=fogSt(a.at);return f==='v'||(f==='e'&&has(st.player,'telegraph'))}
function buildFog(){if(!provData)return;const w=provData.width,h=provData.height,src=provData.data;if(!fogCv){fogCv=document.createElement('canvas')}fogCv.width=w;fogCv.height=h;const g=fogCv.getContext('2d');
 if(!fogOn()){g.clearRect(0,0,w,h);dirtyFog=false;return}
 const img=g.createImageData(w,h),o=img.data,stv=D.P.map(p=>{const f=fogSt(p.cap);return f==='v'?0:f==='e'?1:2});
 for(let i=0;i<src.length;i+=4){let id=src[i];if(id===255)id=src[i+2];const k=id===255?2:stv[id];if(!k)continue;
  if(k===1){o[i]=58;o[i+1]=54;o[i+2]=48;o[i+3]=92}else{const n=((i*2654435761)>>>24)&15;o[i]=34+n;o[i+1]=37+n;o[i+2]=42+n;o[i+3]=244}}
 g.putImageData(img,0,0);/* soften the edge of the unknown */g.filter='blur(3px)';g.drawImage(fogCv,0,0);g.filter='none';dirtyFog=false}
/* ---------- minimap: the whole country at a glance, click to go there ---------- */
let mmCv=null,mmBg=null,mmT=0;
function drawMini(){if(!mmCv||!st)return;const now=performance.now();if(now-mmT<250)return;mmT=now;const g=mmCv.getContext('2d'),w=mmCv.width,h=mmCv.height,sx=w/D.W,sy=h/D.H;
 if(!mmBg&&baseImg.complete){mmBg=document.createElement('canvas');mmBg.width=w;mmBg.height=h;mmBg.getContext('2d').drawImage(baseImg,0,0,w,h)}
 g.clearRect(0,0,w,h);if(mmBg)g.drawImage(mmBg,0,0);if(overCv&&overCv.width)g.drawImage(overCv,0,0,w,h);if(fogCv&&fogCv.width)g.drawImage(fogCv,0,0,w,h);
 for(const a of st.armies){if(a.f!==st.player&&!armyShown(a))continue;const s=SI[a.at];g.fillStyle=a.f===st.player?'#fff2b0':hostile(a.f,st.player)?'#ff6a50':'#d8d8d8';g.fillRect(s.x*sx-2,s.y*sy-2,4,4)}
 const r=cv.getBoundingClientRect(),hw=r.width/2/cam.z,hh=r.height/2/cam.z;g.strokeStyle='#fff';g.lineWidth=1.5;g.strokeRect((cam.x-hw)*sx,(cam.y-hh)*sy,hw*2*sx,hh*2*sy)}
/* ---------------- UI shell ---------------- */
function css(){if(document.getElementById('gc-css'))return;const s=document.createElement('style');s.id='gc-css';s.textContent=`
#gc{position:fixed;inset:0;z-index:60;background:#17201a;color:#efe9da;font:14px/1.4 "EB Garamond",Georgia,serif;display:grid;grid-template-rows:auto 1fr auto}
#gc[hidden]{display:none}#gc button{font:inherit;color:inherit;cursor:pointer}
#gc header{display:flex;align-items:center;gap:12px;padding:8px 16px;background:#121915;border-bottom:1px solid #2e3a31;flex-wrap:wrap}
#gc header h1{margin:0;font:400 26px/1 "EB Garamond",Georgia,serif}#gc header .s{font-size:12px;color:#a9b3a8}
#gc .res{display:flex;gap:14px;margin-inline-start:auto;flex-wrap:wrap}
.hbs{display:flex;gap:6px;flex-wrap:nowrap}#gc .res div{display:flex;flex-direction:column}#gc .res span{font-size:12px;color:#a9b3a8}#gc .res b{font-size:16px;font-variant-numeric:tabular-nums}
#gc .hb{min-height:38px;padding:0 11px;border-radius:6px;border:1px solid #3a4a3e;background:transparent}
#gc .gold{background:#c9a24a;color:#1b1a14;border-color:#c9a24a;font-weight:700}
#gc .mapw{position:relative;overflow:hidden}#gc canvas{display:block;width:100%;height:100%;touch-action:none}
#gc aside{position:absolute;top:12px;width:300px;max-height:calc(100% - 24px);overflow:auto;background:rgba(18,25,21,.95);border:1px solid #2e3a31;border-radius:10px;padding:14px}
#gc aside[hidden]{display:none}
#gc #gcmm{position:absolute;right:12px;bottom:10px;width:240px;height:147px;border:2px solid rgba(245,240,225,.8);border-radius:4px;box-shadow:0 4px 14px rgba(0,0,0,.45);cursor:pointer;z-index:4;background:#93adb4}
#gc .rp{max-height:calc(100% - 185px)!important}
@media(max-width:760px){#gc #gcmm{width:150px;height:92px}}#gc .lp{left:12px}#gc .rp{right:12px}
#gc aside h2{margin:0;font:400 23px/1.1 "EB Garamond",Georgia,serif}#gc aside h3{margin:12px 0 4px;font:400 18px/1.1 "EB Garamond",Georgia,serif}
#gc .mut{color:#a9b3a8;font-size:12px}#gc .grow{display:grid;grid-template-columns:minmax(0,1fr) 54px 64px;gap:8px;align-items:center;margin:4px 0;font-size:13px}.bld{margin:4px 0;padding:6px 0 2px;border-top:1px solid rgba(255,255,255,.08)}.bld .ab{width:100%;margin-top:4px;font-size:12px;text-align:left}
#gc .gbar{display:block;height:6px;background:#2e3a31;border-radius:3px;overflow:hidden;padding:0;border:0;min-height:0}#gc .gbar i{display:block;height:100%}
#gc .grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:8px}
#gc .ab{min-height:38px;border-radius:6px;border:1px solid #3a4a3e;background:transparent;padding:0 8px;font-size:13px}#gc .ab:disabled{opacity:.4;cursor:default}
#gc .lake{margin:6px 0}
.views{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);background:rgba(18,22,16,.86);border:1px solid #3a4a3e;border-radius:8px;padding:5px 6px;z-index:3;text-align:center;max-width:min(560px,60%)}
.views .vb{display:flex;gap:3px;justify-content:center;flex-wrap:wrap}.views .vb button{min-height:30px;padding:0 10px;border-radius:5px;border:1px solid transparent;background:transparent;color:#d8d2c0;cursor:pointer;font-size:13px}.views .vb button.on{background:#e9c98a;color:#1a1a14}
.views .vl{font-size:12px;color:#b9b2a0;margin-top:3px}.views .vl i{display:inline-block;width:10px;height:10px;border-radius:2px;margin:0 3px 0 8px;vertical-align:-1px}
.slot{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid #33302a}.slot .sb{display:flex;gap:6px;flex-wrap:wrap}.slot .ab{min-height:34px;padding:2px 10px}
.guide{background:rgba(233,201,138,.08);border:1px solid rgba(233,201,138,.35);border-radius:8px;padding:8px 10px;margin-bottom:8px}
.gstep{font-size:13px;padding:1px 0;color:#cfc6b0}.gstep.ok{color:#8fae7a;text-decoration:line-through}.gstep.nx{color:#f2e3b8;font-weight:600}
.lk{background:none;border:0;color:#b9ad92;text-decoration:underline;cursor:pointer;font-size:12px;padding:2px}
.adv{display:block;width:100%;text-align:left;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-left:3px solid #e9c98a;color:#f2eee2;border-radius:6px;padding:6px 8px;margin:4px 0;font-size:13px;cursor:pointer;line-height:1.35}
.adv:hover{background:rgba(255,255,255,.1)}#gc .lake .gbar{height:8px;display:flex;margin-top:3px}#gc .lake .gbar i{height:100%}
#gc footer{display:flex;align-items:center;gap:12px;padding:8px 16px;background:#121915;border-top:1px solid #2e3a31;flex-wrap:wrap}
#gc #gclog{flex:1;font-size:13px;color:#c9c2b0;min-width:200px}
#gc .modal{position:absolute;inset:0;display:grid;place-items:center;background:rgba(8,12,9,.55);z-index:7;padding:16px}#gc .modal[hidden]{display:none}
#gc .mbox{--ink:#24201a;--mut:#6b5f4d;--rule:#cdbf9f;--acc:#6e2a1f;width:min(560px,100%);background:#ece5d3;color:var(--ink);border:1px solid #b9ab8c;border-radius:3px;padding:22px 28px 20px;max-height:calc(100% - 20px);overflow:auto;box-shadow:0 18px 40px rgba(0,0,0,.45)}
#gc .mbox h2{margin:0 0 8px;font:400 30px/1.08 "EB Garamond",Georgia,serif}#gc .mbox p{margin:0 0 8px}#gc .mbox h3{font:400 19px "EB Garamond",Georgia,serif;margin:14px 0 6px}#gc .mbox h4{margin:12px 0 4px}
#gc .mbox .mut{color:var(--mut)}#gc .mbox .gk{margin:0;font-size:13px;color:var(--mut)}#gc .mbox .won{color:var(--ink)}#gc .mbox .lost{color:var(--acc)}#gc .mbox a{color:var(--ink)}#gc .mbox b,#gc .mbox strong{color:inherit}
#gc .mbox table{border-collapse:collapse;font-variant-numeric:tabular-nums}#gc .mbox td,#gc .mbox th{border-bottom:1px solid var(--rule)}#gc .mbox th{color:var(--mut);font-weight:600}#gc .mbox .lst{width:100%;font-size:14px}#gc .mbox .lst td{padding:4px 6px}
#gc .mbox input,#gc .mbox select,#gc .mbox textarea{font:14px "EB Garamond",Georgia,serif;background:#f6f1e4!important;border:1px solid #8f8166!important;border-radius:3px;color:var(--ink)!important}#gc .mbox input[type=checkbox],#gc .mbox input[type=radio]{accent-color:var(--ink)}
#gc .mbox .slot{border-bottom:1px solid var(--rule);padding:9px 0}
#gc .mbox .ab,#gc .mbox .pick button{font:600 14px "EB Garamond",Georgia,serif;color:var(--ink);background:transparent;border:1px solid #8f8166;border-radius:3px;min-height:40px;padding:8px 14px}
#gc .mbox .ab{text-align:center}#gc .mbox .ab:disabled{opacity:.45}
#gc .mbox .ab:hover:not(:disabled),#gc .mbox .pick button:hover{background:rgba(36,32,26,.07)}#gc .mbox button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
#gc .mbox .pick{display:grid;gap:6px;margin-top:14px}#gc .mbox .pick button{text-align:left;min-height:48px}#gc .mbox .pick small{display:block;color:var(--mut);font-weight:400;margin-top:2px}
#gc .mbox.ppr{padding:24px 30px 20px}#gc .mbox.ppr h2{font-size:32px}
#gc .mbox.ppr .pick{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;border-top:1px solid var(--rule);padding-top:14px;margin-top:16px}#gc .mbox.ppr .pick button{min-height:40px}
#gc .mbox.ppr .pick button:last-child{background:var(--ink);color:#ece5d3;border-color:var(--ink)}#gc .mbox.ppr .pick button:last-child small{color:#cfc6b0}
#gc .mbox.ppr.car{width:min(640px,100%)}
/* the column of messages down the left of the map */
#gc .dq{position:absolute;left:10px;top:12px;z-index:4;list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;max-height:calc(100% - 24px);overflow:visible}
#gc .dqi{position:relative;display:block;width:44px;height:44px;padding:9px;background:#ece5d3;color:#24201a;border:1px solid #8f8166;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,.35);cursor:pointer}
#gc .dqi svg{width:24px;height:24px;display:block}#gc .dqi:hover,#gc .dqi:focus-visible{background:#f6f1e4;outline:none}
#gc .dqi.new::after{content:"";position:absolute;right:-2px;top:-2px;width:11px;height:11px;border-radius:50%;background:#6e2a1f;border:2px solid #ece5d3}
#gc .dqi:not(.new){opacity:.72}
#gc .dqi.k-world{background:#24201a;color:#ece5d3;border-color:#24201a}#gc .dqi.k-world:hover{background:#3a332a}
#gc .dqi.pend{border:2px solid #6e2a1f;padding:8px;color:#6e2a1f}
@media(prefers-reduced-motion:no-preference){#gc .dqi.pend{animation:dqp 1.6s ease-in-out infinite}@keyframes dqp{50%{box-shadow:0 0 0 4px rgba(110,42,31,.35),0 2px 6px rgba(0,0,0,.35)}}}
#gc .dql{display:none;position:absolute;left:52px;top:50%;transform:translateY(-50%);white-space:nowrap;max-width:340px;overflow:hidden;text-overflow:ellipsis;background:#ece5d3;color:#24201a;border:1px solid #8f8166;border-radius:3px;padding:5px 9px;font:13px/1.3 "EB Garamond",Georgia,serif;text-align:left;box-shadow:0 2px 6px rgba(0,0,0,.35);pointer-events:none}
#gc .dql b{display:block;font-size:11px;font-weight:600;color:#6b5f4d}
#gc .dqi:hover .dql,#gc .dqi:focus-visible .dql{display:block}
#gc .dqc{width:44px;font:600 10px/1.15 "EB Garamond",Georgia,serif;color:#ece5d3;background:rgba(20,26,22,.8);border:1px solid rgba(236,229,211,.35);border-radius:22px;padding:4px 2px;cursor:pointer}
#gc .mapw.hasq .lp{left:66px}
#gc .mbox{position:relative}
#gc .stl{padding:18px 30px 18px 22px}
#gc .stl h3{margin:14px 0 6px}
#gc .stl .kv{display:flex;flex-direction:column;align-items:flex-end;min-width:96px;font-size:12px;color:var(--mut)}
#gc .stl .kv b{font:600 20px "EB Garamond",Georgia,serif;color:var(--ink);font-variant-numeric:tabular-nums}
#gc .stl .taxr{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:12px 0 2px;padding:8px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)}
#gc .stl .taxr>span:first-child{font-weight:600;margin-right:4px}
#gc .stl .taxr .ab{padding:5px 10px;min-width:0}
#gc .stl .taxr .ab.on{background:#3d5a80;color:#f4efe2;border-color:#2c4566}
#gc .stl .stg{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:22px}
@media (max-width:820px){#gc .stl .stg{grid-template-columns:1fr}}
#gc .stl .sch{display:grid;grid-template-columns:minmax(0,1fr) 190px;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid var(--rule)}
#gc .stl .sch .ab{width:100%;text-align:left;font-size:13px;line-height:1.3}
#gc .stl .pp{margin-left:8px;display:inline-flex;gap:3px;vertical-align:middle}
#gc .stl .pp i{width:9px;height:9px;border-radius:50%;border:1px solid #8f8166;display:inline-block}
#gc .stl .pp i.on{background:#3d5a80;border-color:#2c4566}
#gc .stl .pp i.q{background:#c9b98f}
#gc .stl .pp i.lk{border-style:dotted;opacity:.55}
#gc .stl .brk{width:100%;font-size:13px}
#gc .stl .brk td{padding:2px 0}
#gc .stl .brk td:last-child{text-align:right;white-space:nowrap}
#gc .stl .brk .tot td{border-top:1px solid var(--rule);font-weight:600;padding-top:4px}
#gc .stl .bq{margin:0;padding-left:20px;font-size:14px}
#gc .stl .bq li{margin:3px 0}
#gc .stl .xq{border:0;background:none;color:var(--acc);font-size:16px;cursor:pointer;padding:0 4px}
#gc .fbc{position:absolute;z-index:7;max-width:280px;background:#ece5d3;color:#24201a;border:1px solid #b9ab8c;border-radius:3px;padding:8px 11px;font-size:13px;line-height:1.4;box-shadow:0 8px 22px rgba(0,0,0,.4);pointer-events:none}#gc .mbox .mx{position:sticky;top:0;float:right;margin:-12px -16px 0 8px;width:34px;height:34px;font:400 24px/1 "EB Garamond",Georgia,serif;color:#24201a;background:transparent;border:0;border-radius:3px;cursor:pointer;z-index:2}
#gc .mbox .mx:hover{background:rgba(36,32,26,.08)}#gc .mbox .mx:focus-visible{outline:2px solid #6e2a1f}
#gc .mbox.msg{width:min(600px,100%)}#gc .mbox .rl{display:flex;justify-content:space-between;gap:12px;padding:6px 4px;margin:0;border-bottom:1px solid var(--rule);font-size:14.5px;line-height:1.4}
#gc .mbox .rl.go{cursor:pointer}#gc .mbox .rl.go:hover{background:rgba(36,32,26,.06)}#gc .mbox .rl .mut{font-size:12px;white-space:nowrap;align-self:center}
#gc .agtr{font-size:12px;padding:1px 7px;border-radius:9px;background:#2f3b2a;border:1px solid #5a5040;cursor:help}#gc .agtr.bad{background:#4a3328}
#gc .mbox .chose{font-weight:600;border-top:1px solid var(--rule);padding-top:8px;margin-top:10px}
#gc .mbox .later{margin:10px 0 0;font-size:13px}#gc .mbox .lnk{font:600 13px "EB Garamond",Georgia,serif;background:none;border:0;padding:0;color:var(--ink);text-decoration:underline;cursor:pointer;margin-right:6px}
#gc .mbox .gold{background:var(--ink);color:#ece5d3;border-color:var(--ink)}#gc .mbox .gbar{background:rgba(36,32,26,.13)}#gc .mbox [style*="background:#2a2618"]{background:rgba(36,32,26,.07)!important}#gc .mbox [style*="background:#2f4a2a"]{background:rgba(63,91,43,.16)!important}#gc .mbox [style*="background:#3a2d24"]{background:transparent!important}#gc .mbox [style*="border:1px solid #5a5040"]{border-color:#8f8166!important}#gc .mbox [style*="background:rgba(255,255,255"]{background:rgba(36,32,26,.05)!important}
/* text coloured for the old dark boxes, mapped to ink on paper */
#gc .mbox [style*="color:#e9c98a"],#gc .mbox [style*="color:#f0d9a0"],#gc .mbox [style*="color:#f2e3b8"],#gc .mbox [style*="color:#f2eee2"],#gc .mbox [style*="color:#efe9da"],#gc .mbox [style*="color:#ece5d3"]{color:var(--ink)!important}
#gc .mbox [style*="color:#8fd07a"],#gc .mbox [style*="color:#9cc48a"],#gc .mbox [style*="color:#8fae7a"]{color:#3f5b2b!important}
#gc .mbox [style*="color:#e08a6a"],#gc .mbox [style*="color:#e07a6a"],#gc .mbox [style*="color:#e9967f"],#gc .mbox [style*="color:#e2553a"]{color:var(--acc)!important}
#gc .mbox [style*="color:#9cc0d8"]{color:#2d4a64!important}#gc .mbox [style*="color:#c9a24a"],#gc .mbox [style*="color:#b88a2e"],#gc .mbox [style*="color:#e0b866"]{color:#6f5216!important}
#gc .mbox [style*="color:#a9b3a8"],#gc .mbox [style*="color:#c9c2b0"],#gc .mbox [style*="color:#b9ad92"],#gc .mbox [style*="color:#b9b2a0"],#gc .mbox [style*="color:#cfc6b0"],#gc .mbox [style*="color:#d8d2c0"],#gc .mbox [style*="color:#8f8a78"]{color:var(--mut)!important}
#gc .tag{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px;vertical-align:-1px}
@media(max-width:760px){#gc aside{width:min(300px,calc(100% - 24px))}#gc aside.lp{width:min(340px,calc(100% - 24px))}#gc .rp{display:none}}`;document.head.appendChild(s)}
function shell(){css();root=document.createElement('div');root.id='gc';root.hidden=true;root.innerHTML=`
<header><div><h1 id="gct">Autumn 1812</h1><div class="s" id="gcs"></div></div>
<div class="res" id="gcr"></div><div class="hbs"><button class="hb" id="gcnat">Nation</button><button class="hb" id="gcrlm" title="All your towns, and where the money goes (T, F)">Realm</button><button class="hb" id="gcres">Research</button><button class="hb" id="gcdip">Diplomacy</button><button class="hb" id="gcagt" title="Your envoys, spies and traders (G)">Agents</button><button class="hb" id="gcsave">Saves</button><button class="hb" id="gcsnd" title="Silent, sound, or sound and music">Silent</button><button class="hb" id="gcenc" title="Units, nations, technologies, battles and events">Encyclopedia</button><button class="hb fsb" id="gcfs">Full screen</button><button class="hb" id="gcopt" title="Text size, colours, sound and keys (O)">Settings</button><button class="hb" id="gcmenu">Menu</button></div></header>
<div class="mapw"><canvas id="gccv"></canvas><aside class="lp" id="gcl" hidden></aside><aside class="rp" id="gcrp"></aside><div class="views" id="gcview"></div><ol class="dq" id="gcdq" hidden aria-label="Messages this turn"></ol><canvas id="gcmm" width="300" height="183" aria-label="Overview map: click to move there"></canvas><div class="modal" id="gcm" hidden></div></div>
<footer><div id="gclog"></div><button class="hb" id="gcrep" title="The season's newspaper and report">News</button><button class="hb" id="gcnext">Next army</button><button class="hb gold" id="gcend">End season</button></footer>`;
 document.body.appendChild(root);cv=root.querySelector('#gccv');mmCv=root.querySelector('#gcmm');{const go=e=>{const r=mmCv.getBoundingClientRect();cam.x=(e.clientX-r.left)/r.width*D.W;cam.y=(e.clientY-r.top)/r.height*D.H;clampCam();need=true;mmT=0};let dn=false;mmCv.addEventListener('pointerdown',e=>{dn=true;go(e)});mmCv.addEventListener('pointermove',e=>{if(dn)go(e)});addEventListener('pointerup',()=>{dn=false})}cx=cv.getContext('2d');ov=root.querySelector('#gcm');wireQ();mobSetup();
 /* anything that can be closed closes with Esc, a click outside it, or the cross in its corner */
 ov.addEventListener('click',e=>{if(e.target===ov){const b=ovDismissBtn();if(b)b.click()}});new MutationObserver(ovDecorate).observe(ov,{childList:true});
 addEventListener('keydown',e=>{if(e.key!=='Escape'||!root||root.hidden||!ov||ov.hidden)return;const b=ovDismissBtn();if(b){e.preventDefault();e.stopPropagation();b.click()}},true);
 overCv=document.createElement('canvas');
 /* the painted map: the lighter picture first so the map shows at once, then the sharp one swapped in once it has arrived */
 baseImg=new Image();baseImg.onload=()=>{need=true;dirtyOver=true;if(!(()=>{try{return localStorage.getItem('gl_q')==='low'}catch(e){return false}})()&&!/_hi\.jpg$/.test(baseImg.src)){const hi=new Image();hi.onload=()=>{baseImg=hi;need=true;dirtyOver=true};hi.src='game_base_hi.jpg'}};baseImg.src='game_base.jpg';
 provImg=new Image();provImg.onload=()=>{overCv.width=provImg.width;overCv.height=provImg.height;const t=document.createElement('canvas');t.width=provImg.width;t.height=provImg.height;const c=t.getContext('2d');c.drawImage(provImg,0,0);provData=c.getImageData(0,0,t.width,t.height);dirtyOver=true;need=true};provImg.src='provmap.png';
 root.querySelector('#gcend').onclick=()=>{if(!busy)endTurn()};
 root.querySelector('#gcnext').onclick=nextArmy;root.querySelector('#gcrep').onclick=()=>{if(st&&!busy&&st.rep){if(gazOn())showGazette();else showReport()}};root.querySelector('#gcsnd').onclick=sndCycle;root.querySelector('#gcsnd').textContent=sndLabel();
 root.querySelector('#gcenc').onclick=()=>{if(window.GL&&GL.enc)GL.enc()};{const fb=root.querySelector('#gcfs');if(window.GL&&GL.fsCan&&GL.fsCan()){fb.onclick=()=>GL.fs();fb.textContent=GL.fsOn()?'Exit full screen':'Full screen'}else fb.hidden=true}root.querySelector('#gcmenu').onclick=()=>{close();window.GL&&window.GL.menu()};{const ob=root.querySelector('#gcopt');if(ob)ob.onclick=()=>{if(!busy)showOptions()}}if(typeof applyCB==='function')applyCB();
 root.querySelector('#gcres').onclick=()=>{if(st&&!busy)showResearch()};root.querySelector('#gcagt').onclick=()=>{if(st&&!busy)showAgents()};root.querySelector('#gcnat').onclick=()=>{if(st&&!busy)showNation()};root.querySelector('#gcrlm').onclick=()=>{if(st&&!busy)showRealm('towns')};{const r=root.querySelector('#gcr');r.title='Finances: where the money comes from and goes (F)';r.style.cursor='pointer';r.onclick=()=>{if(st&&!busy)showRealm('fin')}}root.querySelector('#gcsave').onclick=()=>{if(st&&!busy)showSaves(false)};root.querySelector('#gcdip').onclick=()=>{if(st&&!busy)showDiplomacy()};
 input()}

/* ---------------- camera and input ---------------- */
let drag=null,pinch=null;
function toMap(px,py){const r=cv.getBoundingClientRect();return[(px-r.left)/cam.z+cam.x-r.width/2/cam.z,(py-r.top)/cam.z+cam.y-r.height/2/cam.z]}
const zMin=()=>{const r=cv.getBoundingClientRect();return clamp(r.width/(D.W*.6),.3,1.1)},ZMAX=3.2;
function clampCam(){cam.z=clamp(cam.z,zMin(),ZMAX);const r=cv.getBoundingClientRect(),hw=r.width/2/cam.z,hh=r.height/2/cam.z;cam.x=clamp(cam.x,Math.min(hw,D.W/2),Math.max(D.W-hw,D.W/2));cam.y=clamp(cam.y,Math.min(hh,D.H/2),Math.max(D.H-hh,D.H/2))}
function input(){
 for(const ev of['pointerdown','pointermove','pointerup','wheel','touchmove'])cv.addEventListener(ev,()=>{need=true},{passive:true});
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,moved:false,btn:e.button}});
 cv.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6)drag.moved=true;if(drag.moved){cam.x=drag.cx-dx/cam.z;cam.y=drag.cy-dy/cam.z;clampCam()}}
  else{const[mx,my]=toMap(e.clientX,e.clientY);const n=nodeAt(mx,my),ha=armyHit(mx,my);if(ha!==hoverA){hoverA=ha;need=true}if(selG&&!sel&&selG.f===st.player&&!busy){const goal=n?{k:'t',id:n}:{k:'p',x:mx,y:my},gk=n?'t'+n:'p'+Math.round(mx/12)+'|'+Math.round(my/12);if(gk!==agPrevK){agPrevK=gk;agPrev=n===selG.at&&!selG.fld?null:agFieldRoute(selG,goal);need=true}}else if(agPrev){agPrev=null;agPrevK=''}
  if(sel&&sel.f===st.player&&!busy){/* the route the army would take: to a town, an enemy army or open country */const goal=ha&&hostile(sel.f,ha.f)?(ha.fld?{k:'a',id:ha.id}:{k:'t',id:ha.at}):n?{k:'t',id:n}:{k:'p',x:mx,y:my},gk=goal.k==='p'?'p'+Math.round(mx/12)+'|'+Math.round(my/12):goal.k+(goal.id);if(gk!==hoverG){hoverG=gk;preview=n===sel.at&&!inField(sel)?null:fieldPreview(sel,goal);need=true}}else if(n!==hoverN){preview=null}if(n!==hoverN)hoverN=n;const fm=!n&&!ha?fbHit(mx,my):null,tt=fm?fbText(fm):n&&!ha?nodeTitle(n):'';if(cv.title!==tt)cv.title=tt;cv.style.cursor=n||ha||fm?'pointer':'grab'}});
 cv.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||d.moved||busy)return;const[mx,my]=toMap(e.clientX,e.clientY);click(mx,my,d.btn===2)});
 cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('wheel',e=>{e.preventDefault();const[mx,my]=toMap(e.clientX,e.clientY),k=Math.exp(-e.deltaY*.0015),z=clamp(cam.z*k,zMin(),ZMAX);cam.x=mx-(mx-cam.x)*cam.z/z;cam.y=my-(my-cam.y)*cam.z/z;cam.z=z;clampCam()},{passive:false});
 const tp={};cv.addEventListener('touchstart',e=>{if(e.touches.length===2){const[a,b]=e.touches;pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),z:cam.z};drag=null}},{passive:true});
 cv.addEventListener('touchmove',e=>{if(pinch&&e.touches.length===2){const[a,b]=e.touches;cam.z=clamp(pinch.z*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/pinch.d,zMin(),ZMAX);clampCam()}},{passive:true});
 cv.addEventListener('touchend',()=>{pinch=null},{passive:true});
 addEventListener('keydown',e=>{if(typeof campKeys==='function')campKeys(e)});
 addEventListener('keydown',e=>{if(root.hidden||busy||!ov.hidden)return;if(e.key==='Enter'&&e.shiftKey)endTurn();else if(e.key==='Tab'){e.preventDefault();nextArmy()}else if((e.key==='g'||e.key==='G')&&!e.ctrlKey&&!e.metaKey){nextAgent()}else if(e.key==='Escape'){sel=null;selS=null;preview=null;panel()}})}
function nodeAt(x,y){let b=null,bd=Math.max(16,30/cam.z);for(const s of D.S){const d=Math.hypot(POS[s.id][0]-x,POS[s.id][1]-y-8*ks());if(d<bd){bd=d;b=s.id}}return b}
/* several of one side's armies in one town are drawn as one piece with a count; clicking the piece again takes the next */
function stackOf(a){if(!a||inField(a)||!a.at)return[a];return armyAt(a.at).filter(b=>b.f===a.f&&!inField(b))}
function stackLead(a){const S=stackOf(a);if(S.length<2)return a;if(S.includes(sel))return sel;return S.reduce((p,q)=>powerA(q)>powerA(p)?q:p)}
const stackHidden=a=>stackLead(a)!==a;
function armyPos(a){const k=ks();if(inField(a)){/* in the open: where it stands, nudged apart from others on the same spot */const near=st.armies.filter(b=>b.fld&&Math.abs(b.x-a.x)<10&&Math.abs(b.y-a.y)<10),i=near.indexOf(a);return[a.x+(i>0?i*22*k:0),a.y]}const here=armyAt(a.at).filter(b=>!stackHidden(b)&&armyShown(b)),i=Math.max(0,here.indexOf(stackLead(a))),p=POS[a.at];return[p[0]+(24+i*26)*k,p[1]+8*k]}
function armyHit(x,y){const k=ks();for(const a of st.armies){if(stackHidden(a)||!armyShown(a))continue;const[ax,ay]=armyPos(a);if(Math.abs(x-ax)<14*k&&y<ay+6*k&&y>ay-46*k)return a}return null}
function click(x,y,right){fbHide();if(!right&&!sel&&!selG&&!nodeAt(x,y)&&!armyHit(x,y)&&!agHit(x,y)){const m=fbHit(x,y);if(m){const r=cv.getBoundingClientRect();fbShow(m,(x-cam.x)*cam.z+r.left+r.width/2,(y-cam.y)*cam.z+r.top+r.height/2);return}}const g=right?null:agHit(x,y);if(g){selG=g;sel=null;selS=null;preview=null;panel();return}const a=armyHit(x,y);
 if(a&&sel&&sel.f===st.player&&a!==sel&&hostile(sel.f,a.f)&&!busy){/* attack an enemy army */if(!a.fld&&a.at){order(sel,a.at);return}order(sel,{k:'a',id:a.id});return}
 if(!right&&a){const S=stackOf(a);sel=a===sel&&S.length>1?S[(S.indexOf(a)+1)%S.length]:a;selS=null;selG=null;preview=null;panel();return}
 const n=nodeAt(x,y);
 if(n&&selG&&selG.f===st.player&&!sel){if(n===selG.at&&!selG.fld){selS=n;selG=null;panel();return}agOrder(selG,n);return}
 if(!n&&selG&&selG.f===st.player&&!sel&&!busy&&gridInit().P[gridInit().cellOf(x,y)]!==255){agOrder(selG,{k:'p',x,y});return}
 if(n&&sel&&sel.f===st.player){if(n===sel.at&&!inField(sel)){selS=n;panel();return}order(sel,n);return}
 if(!n&&sel&&sel.f===st.player&&!busy&&gridInit().P[gridInit().cellOf(x,y)]!==255){/* march into open country */order(sel,{k:'p',x,y});return}
 if(n){selS=n;sel=null;selG=null;preview=null;panel();return}
 sel=null;selS=null;selG=null;preview=null;panel()}
function nextArmy(){const mine=st.armies.filter(a=>a.f===st.player);if(!mine.length)return;const i=(mine.indexOf(sel)+1)%mine.length;sel=mine[i];selS=null;selG=null;const s=SI[sel.at];cam.x=s.x;cam.y=s.y;cam.z=Math.max(cam.z,1);clampCam();panel()}

/* ---------------- orders ---------------- */
async function order(a,to){/* to: a town id, or a goal {k:'t'|'p'|'a',...} */if(busy)return;const goal=typeof to==='string'?{k:'t',id:to}:to;if(!fieldRoute(a,goal,true)){say(`${a.n} cannot find a way ${goal.k==='t'?'to '+SI[goal.id].n:'there'}.`,a.f);return}await orderField(a,goal)}
async function march(a){/* follow the army's orders as far as movement allows (02b_field.js) */tutHold(a);const go=a.goal||a.path&&a.path.length;if(go){if(a.amb!=null)delete a.amb;if(a.ent!=null)delete a.ent}if(a.f===st.player&&go){st.guide=st.guide||{};st.guide.march=1}
 await fieldMarch(a)}
async function marchNet(a){/* the old march from town to town, kept for reference */
 while(a.path&&a.path.length){const s=a.path[0];if(s.lake&&lakeIce(s.lake)){if(a.f===st.player)say(`${theL(s.lake)} has frozen. ${a.n} waits at ${SI[a.at].n} for the thaw.`,a.f);a.path=[];break}if(a.mp<s.c-1){if(a.f===st.player&&a.mp>=0)say(`${a.n} halts for the season ${Math.round(a.mp)} miles short of ${SI[s.to].n}.`,a.f);break}
  const foe=armyAt(s.to).filter(b=>hostile(a.f,b.f)),enemyTown=hostile(a.f,st.own[s.to]);
  if(forcedNow(a)&&(foe.length||enemyTown)){a.path=[];if(a.f===st.player)say(`${a.n} is too worn by the forced march to attack ${SI[s.to].n}, and halts.`,a.f);break}
  a.mp-=s.c;a.path.shift();await walk(a,a.at,s);a.from=a.at;a.at=s.to;
  if(s.lake){/* transports on the water can be caught by any enemy warships still afloat there */const rk=crossRisk(s.lake,a.f)*(canoesOf(a)?.4:1),en=rk;
   if(window.AISTAT&&en>0)AISTAT.exposed=(AISTAT.exposed||0)+1;if(window.AISTAT)AISTAT.cross=(AISTAT.cross||0)+1;
   if(rk>0&&Math.random()<rk){if(window.AISTAT)AISTAT.caught=(AISTAT.caught||0)+1;const m0=menA(a);for(const u of a.u)u.s*=1-rnd(.08,.22);a.u=a.u.filter(u=>u.s>.12);const lost=m0-menA(a);say(`Enemy warships fall on ${a.n}'s transports crossing ${theL(s.lake)}: ${lost} men lost.`,a.f);if(!a.u.length){st.armies=st.armies.filter(x=>x!==a);a.path=[];break}}}
  if(!s.lake&&await springAmbush(a,s.to)){if(!st.armies.includes(a))a.path=[];break}
  if(foe.length||enemyTown){a.path=[];a.land=s.lake||null;if(window.AISTAT&&s.lake)AISTAT.land=(AISTAT.land||0)+1;try{await arrive(a,s.to)}finally{delete a.land}break}}
 if(a.path&&!a.path.length)a.path=[]}
const followOn=()=>{try{return localStorage.getItem('gl_follow')!=='0'}catch(e){return true}};
function followPan(a,p0,p1){/* Medieval II follows the computer's armies across the map: glide the camera onto an enemy march the player can see */
 if(!root||root.hidden||window.CAMP_AUTO||!st||a.f===st.player||!followOn()||quickOn()||!hostile(a.f,st.player)||!armyShown(a)||!cv)return null;
 const tx=(p0.x+p1.x)/2,ty=(p0.y+p1.y)/2;if(Math.abs(tx-cam.x)<120/cam.z&&Math.abs(ty-cam.y)<90/cam.z)return Promise.resolve(true);
 return new Promise(res=>{const x0=cam.x,y0=cam.y,t0=performance.now(),D=420;const step=()=>{const k=Math.min(1,(performance.now()-t0)/D),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;cam.x=x0+(tx-x0)*e;cam.y=y0+(ty-y0)*e;clampCam();need=true;dirtyOver=true;if(k<1)requestAnimationFrame(step);else res(true)};requestAnimationFrame(step)})}
async function walk(a,from,s){/* animate the piece along the road */
 const fol=followPan(a,SI[from],SI[s.to]);if(fol)await fol;
 return new Promise(res=>{const p0=SI[from],p1=SI[s.to];let pts;if(s.r!=null){const rp=D.R[s.r].p;pts=D.R[s.r].a===from?rp:rp.slice().reverse()}else pts=[[p0.x,p0.y],[p1.x,p1.y]];
  const vis=root&&!root.hidden&&(a.f===st.player||!quickOn()&&hostile(a.f,st.player)&&armyShown(a))&&(fol||onScreen(p0)||onScreen(p1)),dur=vis?(a.f===st.player?Math.min(600,120+pts.length*22):fol?Math.min(900,320+pts.length*16):Math.min(320,90+pts.length*12)):0;if(!dur)return res();anim.push({a,pts,t0:performance.now(),dur,res})})}
function onScreen(s){if(!cv)return false;const r=cv.getBoundingClientRect(),hw=r.width/2/cam.z,hh=r.height/2/cam.z;return Math.abs(s.x-cam.x)<hw&&Math.abs(s.y-cam.y)<hh}
function visible(a){if(a.f===st.player||allied(a.f,st.player))return true;if(a.amb!=null&&!ambSeen(a))return false;if(has(st.player,'telegraph'))return true;/* the player sees what is near their own pieces */
 const s=apos(a);return D.S.some(t=>allied(st.own[t.id],st.player)&&Math.hypot(t.x-s.x,t.y-s.y)<230)||st.armies.some(b=>allied(b.f,st.player)&&Math.hypot(apos(b).x-s.x,b.y-s.y)<300)}
/* ---------------- phones and small screens ----------------
On a phone held sideways the campaign map was crowded out by the header, footer, panels, overview map and message column.
When the screen is short or narrow (a phone, either way up) the campaign switches to a compact layout: one slim header row with
the nation's numbers and a menu button for the rest, a slim footer, a narrower panel with a close button, the advisor and the
overview map hidden until asked for from the menu, and smaller message icons. The same screen on a computer is unchanged. */
const MOBQ='(max-height:560px),(max-width:760px)';
const isMob=()=>!!(root&&root.classList.contains('mob'));
function mobLayout(){if(!root)return;const m=matchMedia(MOBQ).matches;if(m!==isMob()){root.classList.toggle('mob',m);if(!m)root.classList.remove('rpo','mmo','mnu');need=true}if(typeof conLayout==='function'&&(root.classList.contains('con')===m||!conHome))conLayout()}
function mobSetup(){
 if(!document.getElementById('mobcss')){const c=document.createElement('style');c.id='mobcss';c.textContent=`
#gc.mob{font-size:13px}
#gc.mob header{position:relative;flex-wrap:nowrap;gap:10px;padding:4px 8px;min-height:0}
#gc.mob header h1{font-size:18px;white-space:nowrap}#gc.mob header .s{display:none}
#gc.mob .res{gap:10px;flex-wrap:nowrap;overflow:hidden}#gc.mob .res span{font-size:10px}#gc.mob .res b{font-size:13px}#gc.mob .res>div:nth-child(n+5){display:none}
#gc .mobb{display:none}#gc.mob .mobb{display:inline-flex;align-items:center}
#gc.mob .hbs{display:none}
#gc.mob.mnu .hbs{display:flex;flex-direction:column;gap:4px;position:absolute;top:calc(100% + 4px);right:6px;z-index:30;background:#121915;border:1px solid #3a4a3e;border-radius:8px;padding:6px;box-shadow:0 10px 26px rgba(0,0,0,.5);max-height:calc(100vh - 60px);overflow:auto}
#gc.mob.mnu .hbs .hb{text-align:left;min-height:34px}
#gc.mob .hb{min-height:32px;padding:0 9px;font-size:13px}
#gc.mob footer{gap:6px;padding:4px 8px;flex-wrap:nowrap}#gc.mob #gclog{font-size:11px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#gc.mob aside{top:6px;max-height:calc(100% - 12px);padding:10px;border-radius:8px}
#gc.mob aside.lp{left:6px;width:min(270px,40%)}#gc.mob .mapw.hasq aside.lp{left:46px}
#gc.mob aside h2{font-size:19px}#gc.mob aside h3{font-size:16px;margin-top:8px}
#gc.mob .rp{display:none}#gc.mob.rpo .rp{display:block;right:6px;width:min(270px,40%);max-height:calc(100% - 12px)!important}
#gc.mob #gcmm{display:none}#gc.mob.mmo #gcmm{display:block;width:150px;height:92px;right:6px;bottom:6px}
#gc.mob .dq{left:6px;top:6px;gap:4px}#gc.mob .dqi{width:34px;height:34px;padding:6px}#gc.mob .dqi svg{width:20px;height:20px}#gc.mob .dqc{width:34px;font-size:9px}#gc.mob .dql{left:40px}
#gc.mob .views{bottom:6px;padding:3px 4px;max-width:min(420px,46%)}#gc.mob .views .vb button{min-height:26px;padding:0 7px;font-size:11px}#gc.mob .views .vl{display:none}
#gc.mob .modal{padding:6px}#gc.mob .mbox{max-height:calc(100% - 4px);overflow:auto}#gc.mob .stl{padding:12px 26px 12px 14px}#gc.mob .stl .kv b{font-size:16px}#gc.mob .stl .kv{min-width:70px}
#gc .lpx{display:none}#gc.mob .lpx{display:block;position:sticky;top:-10px;float:right;margin:-6px -6px 0 6px;width:34px;height:34px;border-radius:50%;border:1px solid #3a4a3e;background:#121915;color:#efe9da;font-size:20px;line-height:1;cursor:pointer;z-index:2}`;document.head.appendChild(c)}
 /* the menu button and the two things it can bring back */
 const hb=root.querySelector('.hbs'),hd=root.querySelector('header');
 const more=document.createElement('button');more.className='hb mobb';more.id='gcmore';more.textContent='Menu';more.setAttribute('aria-expanded','false');hd.appendChild(more);
 more.onclick=e=>{e.stopPropagation();const o=root.classList.toggle('mnu');more.setAttribute('aria-expanded',String(o))};
 const adv=document.createElement('button');adv.className='hb mobb';adv.id='gcadv';adv.textContent='Show advisor';hb.insertBefore(adv,hb.firstChild);
 adv.onclick=()=>{const o=root.classList.toggle('rpo');adv.textContent=o?'Hide advisor':'Show advisor'};
 const mmb=document.createElement('button');mmb.className='hb mobb';mmb.id='gcmmt';mmb.textContent='Show overview map';hb.insertBefore(mmb,adv.nextSibling);
 mmb.onclick=()=>{const o=root.classList.toggle('mmo');mmb.textContent=o?'Hide overview map':'Show overview map'};
 hb.addEventListener('click',e=>{if(e.target.closest('.hb')&&isMob()){root.classList.remove('mnu');more.setAttribute('aria-expanded','false')}});
 addEventListener('pointerdown',e=>{if(isMob()&&root.classList.contains('mnu')&&!e.target.closest('.hbs')&&e.target!==more){root.classList.remove('mnu');more.setAttribute('aria-expanded','false')}},true);
 /* a close button on the side panel, since a phone has no Escape key */
 const L=root.querySelector('#gcl');new MutationObserver(()=>{if(L.firstChild&&!L.querySelector('.lpx')){const b=document.createElement('button');b.className='lpx';b.title='Close';b.setAttribute('aria-label','Close');b.textContent='×';
  b.onclick=e=>{e.stopPropagation();sel=null;selS=null;if(typeof selG!=='undefined')selG=null;preview=null;panel();need=true};L.prepend(b)}}).observe(L,{childList:true});
 addEventListener('resize',mobLayout);addEventListener('orientationchange',()=>setTimeout(mobLayout,150));mobLayout()}

/* ---------------- arriving, battles, sieges ---------------- */
function garUnits(sid){const f=st.own[sid],men=st.gar[sid]||0;if(men<20)return[];const s=SI[sid],tr=F[f].troops,out=[];let left=men;
 const pick=i=>tr==='ind'?'war':tr==='gb'?(s.t>=2&&i%2===0?'line':'can'):(s.t>=2&&i%2===0?'reg':'mil');
 for(let i=0;left>40&&i<6;i++){const t=s.k.startsWith('fort')&&i===1&&tr!=='ind'?'art':pick(i),m=Math.min(left,MEN(t));out.push({t,n:i===0?`${s.n} garrison`:`${s.n} garrison (${i+1})`,s:clamp(m/MEN(t),.15,1),v:0,gar:1});left-=m}return out}
/* the militia turn out: when an enemy comes against one of a nation's own settlements (one it held when the campaign
   began), the men of the district come in to defend it, once a season, drawing in part on the nation's manpower. Settled
   country is the harder to take the more people live there, as it was in 1812. */
function levy(sid,a){const o=st.own[sid],s=SI[sid],g=o&&st.fac[o];if(!g||!st.home||st.home[sid]!==o||!hostile(o,a.f))return 0;st.levy=st.levy||{};if(st.levy[sid]===st.turn)return 0;
 const n=[60,130,260,420][s.t]||60;st.levy[sid]=st.turn;g.mp=Math.max(0,(g.mp||0)-Math.round(n*.5));/* the men of the district: half of them would have been called up anyway */{const c=st.gar[sid]||0;st.gar[sid]=Math.max(c,Math.min(c+n,garBase(s)+n))}/* never more than the usual garrison and one turn-out, however long the siege */
 if(o===st.player)say(`The militia turn out to defend ${s.n}: ${n} men.`,o);else if(a.f===st.player)say(`The militia of ${s.n} turn out against you: ${n} men.`,a.f);return n}
function raid(a,sid){/* strike, burn, carry off what can be carried, and go */const s=SI[sid],o=st.own[sid],g=st.fac[o];const loot=Math.min(Math.max(0,g?g.gold:0),Math.round((40+townIncome(s)*4)*(hasT(a,'raider')?1.5:1)*(hasT(a,'plunder')?1.25:1)*nat(a.f,'raid',1)));if(Math.random()<.15)addTrait(a,'plunder');if(g)g.gold-=loot;st.fac[a.f].gold+=loot;
 const b=['farm','mkt','bar'].filter(k=>bl(sid,k)>0);if(b.length&&Math.random()<.6)st.bld[sid][b[Math.floor(Math.random()*b.length)]]--;st.gar[sid]=Math.round((st.gar[sid]||0)*.85);for(const u of a.u)u.s=Math.max(.15,u.s*.96);
 addGrudge(o,a.f,1);const back=a.from&&a.from!==sid&&!hostile(a.f,st.own[a.from])&&!armyAt(a.from).some(x=>hostile(x.f,a.f))?a.from:null;if(back){a.at=back;a.mp=0;a.path=[]}
 say(`${a.n}'s ${F[a.f].troops==='ind'?'warriors raid':'landing party raids'} ${s.n}, burning and carrying off ${loot} gold${a.land?', and sails away':''}.`,a.f);dirtyOver=true}
async function arrive(a,sid){await arrive0(a,sid);if(postQ.some(q=>q.k==='sack'))await afterBattle()}
async function arrive0(a,sid){const foes=armyAt(sid).filter(b=>hostile(a.f,b.f)),s=SI[sid],town=hostile(a.f,st.own[sid]);
 if(foes.length){await battle(a,foes,sid,town);return}
 if(town&&a.f===st.player&&F[a.f].troops==='ind'&&garUnits(sid).length){const k=await ask(`${s.n}`,`<p>Your warriors reach ${esc(s.n)}, held by about ${st.gar[sid]} ${esc(F[st.own[sid]].short)}.</p>`,[['attack','Attack and take it',''],['raid','Raid and withdraw','Burn what you can, take their gold, and slip away before they can fight back.']]);if(k==='raid'){raid(a,sid);return}}
 else if(town&&a.land&&garUnits(sid).length){/* a landing party may strike and sail away again */
  if(a.f===st.player){if(holdOf(s.id)){/* the fort prompt below offers the raid */}else{const k=await ask(`Landing at ${s.n}`,`<p>Your boats come ashore at ${esc(s.n)}, held by about ${st.gar[sid]} ${esc(F[st.own[sid]].short)}.</p>`,[['attack','Land and attack',landCover(a)==='guns'?'Your warships cover the landing.':'No warships cover the landing: the attack goes in at a disadvantage.'],['raid','Raid and re-embark',`Burn the stores, carry off what gold you can, and sail back to ${a.from&&SI[a.from]?SI[a.from].n:'the boats'}.`]]);if(k==='raid'){raid(a,sid);return}}}
  else{const gp=garUnits(sid).reduce((t,u)=>t+powerU(u),0)*(holdOf(s.id)?1.6:1.15)*landMul(a);/* (water landings) */if(powerA(a)<gp*1.1&&a.from&&allied(st.own[a.from],a.f)){if(window.AISTAT)AISTAT.raid=(AISTAT.raid||0)+1;raid(a,sid);return}}}
 else if(town&&a.f!==st.player&&isInd(a.f)&&garUnits(sid).length){/* warriors strike a strong place and slip away */const gp=garUnits(sid).reduce((t,u)=>t+powerU(u),0)*(holdOf(s.id)?1.6:1.15);if(powerA(a)<gp*1.3&&a.from&&!hostile(a.f,st.own[a.from])&&!armyAt(a.from).some(b=>hostile(b.f,a.f))){if(window.AISTAT)AISTAT.iraid=(AISTAT.iraid||0)+1;raid(a,sid);return}}
 if(town){const gu=garUnits(sid);
  if(!gu.length){capture(sid,a.f);return}
  {const sg=st.siege[sid],by=sg&&st.armies.find(b=>b.id===sg.by);if(by&&by.at===sid&&by.f!==a.f&&!hostile(by.f,a.f)&&allied(by.f,a.f)&&a.f!==st.player){say(`${a.n} joins the siege of ${s.n}.`,a.f);return}}
  if(holdOf(s.id)){/* fortified: siege or storm */
   const pl=a.f===st.player,choice=pl?await ask(`${s.n}`,`<p>${esc(KN[s.k])}, held by the ${esc(F[st.own[sid]].short)} with about ${st.gar[sid]} men. Their stores last ${storesOf(s.id)} seasons if nobody relieves them. Each season your men dig siege works (ladders, a battery if you brought guns, approach trenches, then a mine) and every work is there when you storm; but sickness thins your lines, and a strong garrison will sally out. Or you can storm the walls now.</p>`,[['siege','Lay siege','Dig in, starve them out and dig your works. Your army stays here.'],['storm','Storm it',a.land?(landCover(a)==='guns'?'Fight for the walls now, under the guns of your warships.':'Fight for the walls now, straight from the boats and with no warships to cover you.'):'Fight for the walls now, on the battlefield or by auto-resolve.'],...(a.land&&a.from&&allied(st.own[a.from],a.f)?[['raid','Raid and re-embark',`Burn the stores, carry off what gold you can, and sail back to ${SI[a.from].n}.`]]:[])]):(powerA(a)>gu.reduce((t,u)=>t+powerU(u),0)*2.6?'storm':'siege');
   if(choice==='raid'){raid(a,sid);return}
   if(choice==='siege'){st.siege[sid]=st.siege[sid]&&st.armies.some(b=>b.id===st.siege[sid].by&&b.at===sid&&!hostile(b.f,a.f))?{...st.siege[sid],by:a.id}:{by:a.id,t:0,f:a.f};dirtyOver=true;say(`${a.n} lays siege to ${s.n}.`,a.f);return}}
  await battle(a,[],sid,true)}}
function capture(sid,f){const s=SI[sid],old=st.own[sid];if((s.k==='city'||s.k==='fort_stone'||holdOf(s.id)>=2)&&(f===st.player||old===st.player||allied(f,st.player)||allied(old,st.player)))tpAdd(`${(st.sn&&st.sn[sid])||s.n} falls to the ${F[f].short}`,true);if(f===st.player)sfx('capture');else if(old===st.player)sfx('loss');addGrudge(old,f,1);st.own[sid]=f;setUnrest(sid,f,'capture');if(st.bld[sid])for(const b of['bar','mkt','wks'])if(Math.random()<.5)st.bld[sid][b]=Math.max(0,st.bld[sid][b]-1);st.bq=st.bq.filter(q=>q.sid!==sid);st.gar[sid]=Math.round((s.g||100)*.2);delete st.siege[sid];dirtyOver=true;
 say(`${s.n} falls to the ${F[f].short}${old?` (taken from the ${F[old].short})`:''}.`,f);
 for(const b of armyAt(sid))if(hostile(b.f,f))retreat(b,null);
 sackAfter(sid,f,old)}
function retreat(b,avoidFrom){const opts=ADJ[b.at].map(e=>e.to).filter(n=>!armyAt(n).some(x=>hostile(x.f,b.f))&&!hostile(b.f,st.own[n]));
 opts.sort((x,y)=>(allied(st.own[y],b.f)?1:0)-(allied(st.own[x],b.f)?1:0));
 if(!opts.length){say(`${b.n}'s army is cut off and surrenders.`,b.f);st.armies=st.armies.filter(x=>x!==b);if(sel===b)sel=null;return}
 b.from=b.at;b.at=opts[0];b.path=[];b.mp=0}
function autoResolve(A,B,defMul,aAI,bAI,gA=1,gB=1){const k=[.9,1,1.1][dif()],pa=A.reduce((t,u)=>t+powerU(u),0)*gA*rnd(.76,1.24)*(aAI?k:1),pb=B.reduce((t,u)=>t+powerU(u),0)*gB*defMul*rnd(.76,1.24)*(bAI?k:1);
 const aWin=pa>=pb,r=Math.min(pa,pb)/Math.max(pa,pb,.01);return{aWin,lw:clamp(.12+.3*r,.1,.45),ll:clamp(.5+.25*r,.42,.8)}}
function applyLoss(units,frac){for(const u of units)u.s=Math.max(0,u.s*(1-frac*rnd(.6,1.3)));return units.filter(u=>u.s>.12)}
async function battle(a,foes,sid,atTown){foes=foes.slice();/* a attacks; defenders = enemy armies here + garrison if the settlement is theirs */
 if(atTown)levy(sid,a);
 const s=SI[sid],gar=atTown?garUnits(sid):[],D_=foes[0]||null,defF=D_?D_.f:st.own[sid],fort=atTown&&holdOf(sid)?fortKindOf(sid):null;
 const pl=st.player,involved=a.f===pl||defF===pl||foes.some(b=>b.f===pl);
 const defUnits=[...foes.flatMap(b=>b.u.map(u=>({u,b}))),...gar.map(u=>({u,b:null}))];
 const near=(f0,ex)=>st.armies.filter(b=>b!==a&&!ex.includes(b)&&b.u.length&&allied(b.f,f0)&&ADJ[sid].some(e=>e.to===b.at&&e.k!=='lake')&&!Object.values(st.siege).some(sg=>sg.by===b.id)&&!armyAt(b.at).some(x=>hostile(x.f,b.f))).slice(0,2);
 const reA=near(a.f,[]),reD=near(defF,foes);
 const swk=fort?((st.swk&&st.swk[sid])||(st.siege[sid]&&st.siege[sid].w)||{}):{},brk=fort?Math.min(.95,((st.breach&&st.breach[sid])||(st.siege[sid]?Math.min(.9,st.siege[sid].t/(holdOf(s.id)||1)*.9):0))+(swk.battery?.12:0)+(swk.mine?.18:0)):0;
 const defMul=meetMul*(ambushNow?.55:1)*(foes.some(entrenched)&&!fort?1.3:1)*(foes.some(forcedNow)?.8:1)*1.15*(fort?1+([1,1.35,1.6,1.9][holdOf(s.id)]-1)*(1-.6*brk):atTown?1.15:1)*(st.season===3?1.05:1)*landMul(a)*(swk.ladders?.95:1)*(swk.trench?.95:1);
 let res=null;
 if(involved){sfx('battle');const iAtt=a.f===pl;const mine=iAtt?a:D_,their=iAtt?(D_||{n:`${s.n} garrison`,f:defF}):a;
  const list=(arr)=>arr.map(u=>`${esc(u.n)} <span class="mut">${Math.round(u.s*100)}%</span>`).join('<br>');
  const fs=fieldSite&&fieldSite.sid===sid?fieldSite:null,fsT=fs&&fs.tr||{};
  const choice=await ask(`Battle ${fs?'near '+fs.n:'at '+s.n}`,`<p>${a.sally?`The garrison of ${esc(s.n)} sallies out of the gates against ${esc(D_?D_.n:'the besiegers')}. The battle is fought in the open before the town: win and the siege is broken`:iAtt?`${esc(a.n)} attacks`:`${esc(a.n)} attacks you`}${fort?`. The defenders hold the ${esc(KN[fort].toLowerCase())}`:atTown?'. The defenders hold the town':''}.</p>${fs?`<p class="mut">The armies meet in open country near ${esc(fs.n)}${(fsT.wf||0)>.12?', by the water':fsT.rn&&fsT.rn.length?', by the '+esc(RIVN(fsT.rn[0])):''}${(fsT.wet||0)>.4?', in wet ground':''}. ${fs.held?`${esc(D_?D_.n:'The defenders')} ${fs.held.k==='river'?`ha${D_?'s':'ve'} fallen back behind the ${esc(RIVN(fs.held.n))} to meet the attack`:`ha${D_?'s':'ve'} drawn up with a flank on the water`}.`:''} The battle is fought on that ground.</p>`:''}
   <div class="vs"><div><b style="color:${F[a.f].col}">${esc(a.n)}</b> <span class="mut">${esc(F[a.f].short)}, ${menA(a)} men</span><br>${list(a.u)}</div><div class="c">vs</div><div><b style="color:${F[defF].col}">${esc(D_?D_.n:s.n+' garrison')}</b> <span class="mut">${esc(F[defF].short)}, ${Math.round(defUnits.reduce((t,x)=>t+MEN(x.u.t)*x.u.s,0)/10)*10} men</span><br>${list(defUnits.map(x=>x.u))}</div></div>
   ${reA.length||reD.length?`<p class="mut">Marching to join the fight: ${[...reA,...reD].map(b=>`${esc(b.n)} (${esc(F[b.f].short)}, ${b.u.length} units)`).join(', ')}. They arrive part-way through the battle.</p>`:''}${a.land?`<p style="color:#9cc0d8">${landCover(a)==='guns'?`Landing from the boats under the guns of the squadron on ${esc(theL(a.land))}: the defenders are shaken.`:`Landing from the boats with no warships to cover it: the attack goes in at a disadvantage.`}</p>`:''}${brk?`<p class="mut">The siege has battered the walls (${Math.round(brk*100)}% damage).</p>`:''}
   ${foes.some(entrenched)&&!fort?`<p style="color:#9cc0d8">${esc(foes.find(entrenched).n)} fights from its entrenchments.</p>`:''}${foes.some(forcedNow)?`<p style="color:#e9967f">${esc(foes.find(forcedNow).n)} is caught worn out by a forced march.</p>`:''}${ambushNow?`<p style="color:#e9c98a"><b>Ambush!</b> ${iAtt?`Your men are hidden along the road and the enemy is strung out on the march. They are badly shaken before a shot is fired back.`:`Your column is caught strung out on the march. The men are shaken and there is no time to form up properly.`}</p>`:''}<p class="mut">Odds by the numbers: ${oddsTxt(powerA(a)+reA.reduce((t,b)=>t+powerA(b)*.7,0),(defUnits.reduce((t,x)=>t+powerU(x.u),0)+reD.reduce((t,b)=>t+powerA(b)*.7,0))*defMul,iAtt)}.</p>`,
   [['field','Fight it on the field','Command the battle yourself in 3D.'],['auto','Auto-resolve','Let your officers fight it out.'],
    ...(iAtt&&a.from&&a.from!==sid&&!hostile(a.f,st.own[a.from])&&!armyAt(a.from).some(b=>hostile(b.f,a.f))?[['withdraw','Call off the attack',`Pull back to ${SI[a.from].n} before the lines close. No battle, but the season's march is spent.`]]:[]),
    ...(!iAtt&&foes.some(b=>b.f===pl)&&!fort&&!ambushNow?[['fallback','Fall back',`Your army gives up ${s.n} and retreats to a neighbouring town; the rearguard loses some men.${gar.length?' The garrison stays to fight.':''}`]]:[])]);
  {const o1=powerA(a)+reA.reduce((t,b)=>t+powerA(b)*.7,0),o2=(defUnits.reduce((t,x)=>t+powerU(x.u),0)+reD.reduce((t,b)=>t+powerA(b)*.7,0))*defMul;ptLog('battle',{at:s.n,att:iAtt,choice,odds:(iAtt?o1/Math.max(1,o2):o2/Math.max(1,o1)).toFixed(2),fort:fort?1:0});lastHow=choice}
  if(choice==='field'){await fieldBattle(a,foes,gar,sid,fort,atTown,iAtt,reA,reD);await afterBattle();return}
  if(choice==='withdraw'){a.at=a.from;a.path=[];a.mp=0;say(`${a.n} calls off the attack on ${s.n} and falls back to ${SI[a.at].n}.`,a.f);panel();return}
  if(choice==='fallback'){for(const b of foes.filter(b=>b.f===pl)){for(const u of b.u)u.s*=1-rnd(.04,.1);retreat(b);if(st.armies.includes(b))say(`${b.n} falls back from ${s.n} to ${SI[b.at].n}.`,b.f)}
   foes=foes.filter(b=>b.f!==pl&&st.armies.includes(b)&&b.at===sid);if(!foes.length&&!gar.length){if(atTown&&hostile(a.f,st.own[sid]))capture(sid,a.f);panel();return}
   return battle(a,foes,sid,atTown)}}
 else if(foes.length&&!fort&&!ambushNow&&foes.every(b=>b.f!==pl)&&a.f!==pl){/* a computer general who is badly outnumbered in open country may fall back rather than fight */
  const mine=foes.reduce((t,b)=>t+powerA(b),0)+gar.reduce((t,u)=>t+powerU(u),0)*defMul,theirs=powerA(a)+reA.reduce((t,b)=>t+powerA(b)*.7,0);
  if(theirs>mine*2.6&&Math.random()<.6){for(const b of foes){for(const u of b.u)u.s*=1-rnd(.03,.08);retreat(b)}if(window.AISTAT)AISTAT.fallback=(AISTAT.fallback||0)+1;
   if(hostile(foes[0].f,st.player)||foes[0].f===st.player)say(`${foes[0].n} falls back from ${s.n} rather than fight.`,foes[0].f);
   if(!gar.length){if(atTown&&hostile(a.f,st.own[sid]))capture(sid,a.f);return}return battle(a,[],sid,atTown)}}
 const w7=b=>b.u.map(u=>({t:u.t,s:u.s*.7,v:u.v}));battleOdds=[powerA(a)+reA.reduce((t,b)=>t+powerA(b)*.7,0),(defUnits.reduce((t,x)=>t+powerU(x.u),0)+reD.reduce((t,b)=>t+powerA(b)*.7,0))*defMul];res=autoResolve([...a.u,...reA.flatMap(w7)],[...defUnits.map(x=>x.u),...reD.flatMap(w7)],defMul,involved&&a.f!==pl,involved&&defF!==pl,genMul(a,'att'),foes[0]?genMul(foes[0],'def',null,atTown):1);finishBattle(a,foes,gar,sid,res.aWin,res.aWin?res.lw:res.ll,res.aWin?res.ll:res.lw,atTown,reA,reD);await afterBattle()}
function oddsTxt(pa,pd,iAtt){const r=iAtt?pa/pd:pd/pa;return r>1.8?'strongly in your favour':r>1.2?'in your favour':r>.85?'about even':r>.55?'against you':'heavily against you'}
let fieldFin=false,lastHow=null;
function finishBattle(a,foes,gar,sid,aWin,lossA,lossD,atTown,reA=[],reD=[]){const s=SI[sid];lastFin={aWin};try{honBattle(a,foes,gar,sid,aWin,atTown,reA,reD)}catch(e){}
 a.u=applyLoss(a.u,lossA);for(const b of foes)b.u=applyLoss(b.u,lossD);for(const b of reA)b.u=applyLoss(b.u,lossA*.6);for(const b of reD)b.u=applyLoss(b.u,lossD*.6);
 for(const x of[...reA,...reD])if(!x.u.length)st.armies=st.armies.filter(y=>y!==x);if(st.breach)delete st.breach[sid];if(st.swk)delete st.swk[sid];
 {const R=battleRating||rateAuto(aWin,lossA,lossD,...(battleOdds||[1,1]));battleRating=null;battleOdds=null;applyRating(R,aWin?[a,...reA]:foes,aWin?foes:[a],sid)}
 spoils(aWin?[a,...reA]:foes.length?foes:reD,aWin?[a,...reA]:[a],aWin?foes:[a],aWin);
 if(gar.length){const before=st.gar[sid];st.gar[sid]=Math.round(before*(1-lossD*rnd(.8,1.2)));if(aWin)st.gar[sid]=0}
 {const pl=st.player,mine=a.f===pl?'att':foes.some(b=>b.f===pl)||st.own[sid]===pl?'def':null;if(mine)ptLog('result',{at:s.n,att:mine==='att',win:(mine==='att')===aWin,how:fieldFin?'field':lastHow||'auto'});lastHow=null}
 const W=aWin?[a]:foes,L=aWin?foes:[a];for(const w of W)for(const u of w.u){u.h=(u.h||[]);if(!u.h.includes(s.n))u.h.push(s.n);if(u.h.length>6)u.h.shift()}genAfterBattle(W,L,{att:a,sid,atTown,fort:!!holdOf(s.id)&&atTown,field:fieldFin,odds:powerA(a)/Math.max(1,foes.reduce((t,b)=>t+powerA(b),0)+gar.reduce((t,u)=>t+powerU(u),0))*(aWin?1:1/Math.max(.01,1))});for(const w of W)for(const u of w.u)if(Math.random()<.35)u.v=Math.min(3,(u.v||0)+1);for(const l of L)for(const u of l.u)if(Math.random()<.12)u.v=Math.min(3,(u.v||0)+1);
 for(const x of[a,...foes])if(!x.u.length){st.armies=st.armies.filter(y=>y!==x);say(`${x.n}'s army has been destroyed.`,x.f);if(sel===x)sel=null}
 const dn=foes[0]?foes[0].n:`the ${s.n} garrison`;
 say(aWin?`${a.n} defeats ${dn} at ${s.n}.`:`${dn} beats off ${a.n} at ${s.n}.`,aWin?a.f:(foes[0]?foes[0].f:st.own[sid]));
 if(aWin){for(const b of foes)if(st.armies.includes(b))retreat(b);if(atTown&&hostile(a.f,st.own[sid])&&!armyAt(sid).some(b=>hostile(a.f,b.f)))capture(sid,a.f)}
 else if(st.armies.includes(a)){const back=a.from&&a.from!==sid?a.from:null;if(back&&!armyAt(back).some(b=>hostile(b.f,a.f))&&!hostile(a.f,st.own[back])){a.at=back;a.mp=0;a.path=[]}else retreat(a)}
 {/* a siege outlasts someone else's failed assault: it ends only when the besiegers are gone or the town has changed hands */const sg=st.siege[sid],by=sg&&st.armies.find(b=>b.id===sg.by);if(sg&&!(by&&by.at===sid&&hostile(by.f,st.own[sid])))delete st.siege[sid]}dirtyOver=true;checkEnd();save();panel()}

/* ---------------- 3D battles ---------------- */
let pendingBattle=null;
function sides(af,df){let aS=F[af].bside,dS=F[df].bside;if(aS===dS)aS=aS==='gb'?'us':'gb';return[aS,aS==='gb'?'us':'gb']}
let SIDE0=null;function setSideNames(af,df){const SIDE=window.TH.SIDE,[aS,dS]=sides(af,df);if(!SIDE0)SIDE0=JSON.parse(JSON.stringify(SIDE));SIDE[aS].n=F[af].name;SIDE[aS].c=F[af].col;SIDE[dS].n=F[df].name;SIDE[dS].c=F[df].col;SIDE[aS].bl=BLOC(af)||'';SIDE[dS].bl=BLOC(df)||''}
function resetSideNames(){if(!SIDE0)return;const SIDE=window.TH.SIDE;for(const k in SIDE0){Object.assign(SIDE[k],SIDE0[k]);delete SIDE[k].bl}}
function battleCtx(a,foes,sid,atTown,aS,dS,df){/* what the generals know of the day, for their address to the troops */
 const s=SI[sid]||{n:''},fld=!s||s.k==='field'||(fieldSite&&fieldSite.sid===sid&&!atTown),towns=f=>D.S.filter(x=>st.own[x.id]===f).length,
  gi=(arm,f)=>{if(!arm)return null;const g=gen(arm),c=g.car||[];return{n:String(arm.n).replace(/ and (his )?staff$/i,''),rank:((RANKS[F[f].troops]||RANKS.us)[g.rk||0]),tr:(g.tr||[]).filter(t=>TRAITS[t]).map(t=>t),w:c.filter(x=>x.w).length,l:c.filter(x=>!x.w).length,old:(g.rk||0)>=2||(g.xp||0)>=9}},
  fac=f=>({k:f,n:F[f].name,sh:F[f].short,ind:F[f].troops==='ind',bl:BLOC(f)||'',towns:towns(f),cap:chiefTown(f)===sid,grudge:grudge(f,f===a.f?df:a.f)});
 const own=st.own[sid],sg=st.siege[sid];
 return{year:st.year,season:st.season,place:fieldSite&&fieldSite.sid===sid?fieldSite.n:s.n,town:atTown&&!fld?s.n:null,ownS:own===a.f?aS:own===df?dS:null,homeS:st.home&&st.home[sid]?(st.home[sid]===a.f?aS:st.home[sid]===df?dS:null):null,
  siegeT:atTown&&sg?Math.max(1,sg.t||1):0,att:aS,f:{[aS]:fac(a.f),[dS]:fac(df)},g:{[aS]:gi(a,a.f),[dS]:gi(foes[0],df)}}}
function fieldBattle(a,foes,gar,sid,fort,atTown,iAtt,reA=[],reD=[]){return new Promise(res=>{
 const df=(foes[0]||{f:st.own[sid]}).f,[aS,dS]=sides(a.f,df),sc=genScenario(a,foes,gar,sid,fort,atTown,reA,reD),side=iAtt?aS:dS;
 try{sc.ctx=battleCtx(a,foes,sid,atTown,aS,dS,df)}catch(e){}setSideNames(a.f,df);pendingBattle={a,foes,gar,sid,atTown,map:sc._map,res,aSide:aS,reA,reD};
 root.hidden=true;window.GL.brief(sc,side,{mode:'cbat',diff:dif(),note:`Fought on the campaign map. The result carries back to your armies.`})})}
function battleResult(w,R){/* called from the battle's end screen */
 const p=pendingBattle;if(!p)return;battleRating=R&&R.k?R:null;pendingBattle=null;const S=window.TH.S;
 if(p.naval){const win=arguments[0]?(arguments[0]===p.aSide?p.A:p.B):null,out=[];
  for(const m of p.map){const u=S.units[m.i],sh=st.ships.find(x=>x.id===m.sid);if(!u||!sh)continue;
   if(u.gone&&!u.struck){sh.hp=0;out.push(`${sh.n} sinks`)}else if(u.struck){const taker=win&&win!==sh.f?win:null;if(taker){const old=sh.f;sh.f=taker;sh.hp=Math.max(.2,u.hull/u.hmax);sh.v=0;sh.prize=old;out.push(`${sh.n} is taken`)}else{sh.hp=0;out.push(`${sh.n} is lost`)}}
   else{sh.hp=clamp(u.hull/u.hmax,.05,1);if(Math.random()<(sh.f===win?.45:.15))sh.v=Math.min(3,(sh.v||0)+1)}}
  syncFleet();if(win)admAfter(p.l,win,win===p.A?p.B:p.A,!!p.pw0&&(win===p.A?p.pw0[0]<p.pw0[1]:p.pw0[1]<p.pw0[0]));say(`Battle on ${D.L[p.l].n}${win?`: the ${F[win].short} win`:''}. ${out.join('; ')||'Both squadrons draw off.'}.`,win||p.A);save();p.res();return}
 const aWin=w===p.aSide;
 for(const m of p.map){if(!m.u)continue;const won=aWinFor(m.att,aWin);if(Math.random()<(won?.45:.2))m.u.v=Math.min(3,(m.u.v||0)+1)}
 for(const m of p.map){const su=S.units[m.i];if(!su||!m.u)continue;const kept=su.max?su.men/su.max:0;m.u.s=Math.max(0,m.u.s*clamp(.15+.85*kept-(su.state==='rout'&&!aWinFor(m.att,aWin)?.1:0),0,1))}
 const gar=p.gar,sid=p.sid;
 p.a.u=p.a.u.filter(u=>u.s>.12);for(const b of p.foes)b.u=b.u.filter(u=>u.s>.12);for(const b of[...(p.reA||[]),...(p.reD||[])]){b.u=b.u.filter(u=>u.s>.12);if(!b.u.length)st.armies=st.armies.filter(y=>y!==b)}
 /* a general killed or taken on the field */
 const gens=S.units.filter(u=>u.s.gen&&u.gone&&!u.fled);for(const gu of gens){const army=gu.side===p.aSide?p.a:p.foes[0];if(!army||!st.armies.includes(army))continue;const old=newCommander(army);for(const u of army.u)u.s*=.95;say(`${old} has fallen at ${SI[p.sid].n}. ${army.n} takes command.`,army.f)}
 if(gar.length)st.gar[sid]=aWin?0:Math.round(gar.reduce((t,u)=>t+MEN(u.t)*u.s,0));
 fieldFin=true;try{finishBattle(p.a,p.foes,[],sid,aWin,0,0,p.atTown)}finally{fieldFin=false}p.res()}
function spoils(W,Wl,L,aWin){/* the winner hauls off abandoned guns */const lostGuns=L.flatMap(b=>b.u).filter(u=>u.t==='art'&&u.s<.35).length+(Math.random()<.25?1:0);const w0=W.find(b=>st.armies.includes(b)&&b.u.length<12&&F[b.f].troops!=='ind');if(!w0||!lostGuns||!L.some(b=>b.u.some(u=>u.t==='art')))return;w0.u.push({t:'art',n:'Captured guns',s:.5,v:0});say(`${w0.n} captures enemy guns.`,w0.f)}
const aWinFor=(att,aWin)=>att?aWin:!aWin;
function resume(){if(pendingBattle)autoPending();resetSideNames();open(true)}
function autoPending(){const p=pendingBattle;if(!p)return;pendingBattle=null;resetSideNames();if(p.naval){autoNaval(p.l,p.A,p.B);p.res();return}const defU=[...p.foes.flatMap(b=>b.u),...p.gar],s=SI[p.sid];
 const w7=b=>b.u.map(u=>({t:u.t,s:u.s*.7,v:u.v}));const r=autoResolve([...p.a.u,...(p.reA||[]).flatMap(w7)],[...defU,...(p.reD||[]).flatMap(w7)],1.15*(p.atTown&&holdOf(s.id)?1.5:p.atTown?1.15:1),p.a.f!==st.player,p.a.f===st.player,genMul(p.a,'att'),p.foes[0]?genMul(p.foes[0],'def',null,p.atTown):1);finishBattle(p.a,p.foes,p.gar,p.sid,r.aWin,r.aWin?r.lw:r.ll,r.aWin?r.ll:r.lw,p.atTown,p.reA||[],p.reD||[]);p.res()}

const SCW=3200,SCH=2200;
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
/* ---------------- battlefields in open country ----------------
When armies meet away from any town, the battle is fought on the ground where they met. The geography comes from
fieldterrain.js (map/build_fieldterrain.py: Natural Earth land, lakes and rivers, and the ridges, hills, relief, wetlands and
open country of map/terrain.py), loaded in the background when the campaign opens. ftBuild makes the same terrain record
map/terrain.py makes for each town (water mask, rivers, streams, ridges, hills, roughness, forest, wetland, settlement year,
map north), for any point; fieldSite wraps it as a place genScenario can lay out, with no town on it, the roads that
really pass that way, and the attackers coming from the way they marched. */
let FTP=null,fieldSite=null;const FTD=new Map();
function ftLoad(){if(window.FTERR)return Promise.resolve(true);if(typeof document==='undefined'||!document.head||!document.head.appendChild||typeof Image==='undefined')return Promise.resolve(false);
 if(!FTP)FTP=new Promise(res=>{try{const sc=document.createElement('script');if(!('onload' in sc)&&!sc.setAttribute)return res(false);setTimeout(()=>res(!!window.FTERR),15000);sc.src='fieldterrain.js';sc.async=true;sc.onload=()=>res(!!window.FTERR);sc.onerror=()=>{FTP=null;res(false)};document.head.appendChild(sc)}catch(e){res(false)}});return FTP}
function ftDec(s){/* lon/lat pairs, 1e-4 degrees, delta-coded zigzag varints */if(FTD.has(s))return FTD.get(s);const b=atob(s),out=[];let x=0,y=0,i=0;
 const rd=()=>{let v=0,m=1,c;do{c=b.charCodeAt(i++);v+=(c&127)*m;m*=128}while(c&128);return v%2?-(v+1)/2:v/2};while(i<b.length){x+=rd();y+=rd();out.push([x/1e4,y/1e4])}FTD.set(s,out);return out}
let FTPJ=null;
function ftProj(){if(FTPJ)return FTPJ;const P=FTERR.proj,r=Math.PI/180,p1=P.p1*r,p2=P.p2*r,lat0=P.lat0*r,lon0=P.lon0*r,q=Math.PI/4;
 const n=Math.log(Math.cos(p1)/Math.cos(p2))/Math.log(Math.tan(q+p2/2)/Math.tan(q+p1/2)),Fk=Math.cos(p1)*Math.pow(Math.tan(q+p1/2),n)/n,R0=Fk/Math.pow(Math.tan(q+lat0/2),n),S=P.w/(P.xmax-P.xmin);
 const fwd=(lon,lat)=>{const la=clamp(lat,-89,89)*r,rr=Fk/Math.pow(Math.tan(q+la/2),n),t=n*(lon*r-lon0);return[(rr*Math.sin(t)-P.xmin)*S,(P.ymax-(R0-rr*Math.cos(t)))*S]};
 const inv=(x,y)=>{const X=x/S+P.xmin,Y=P.ymax-y/S,dy=R0-Y,rr=Math.sign(n)*Math.hypot(X,dy),th=Math.atan2(X,dy);return[(lon0+th/n)/r,(2*Math.atan(Math.pow(Fk/rr,1/n))-Math.PI/2)/r]};
 return FTPJ={fwd,inv}}
function ftGauss(lon,lat,lst,base){let v=base;for(const it of lst){const d=Math.hypot((lon-it[0])*81,(lat-it[1])*111),w=Math.exp(-((d/it[2])**2));if(w>.02)v=v*(1-w)+it[3]*w}return v}
function ftSettleYear(lat,lon){if(lon>-71.5||(lon>-74.5&&lat<42.8)||(lat>45.2&&lon>-74.6&&lat<47.2))return 1700;if(lon>-78.5&&lat<41.5)return 1745;if(lon>-77&&lat<44)return 1770;
 if(lat<39.3&&lon>-87)return 1790;if(lat<45&&lon>-80.5)return 1798;if(lat<41.2&&lon>-85)return 1805;if(lat<41.8&&lon>-88)return 1820;if(lat<43.5)return 1832;return 1865}
function ftClip(P,lim){/* pieces of a polyline (metres) inside |x|,|y|<lim, resampled about every 90 m */const out=[];let cur=[];
 for(let k=0;k<P.length-1;k++){const a=P[k],b=P[k+1],n=Math.max(1,Math.floor(Math.hypot(b[0]-a[0],b[1]-a[1])/90));
  for(let t=0;t<n;t++){const x=a[0]+(b[0]-a[0])*t/n,y=a[1]+(b[1]-a[1])*t/n;if(Math.abs(x)<lim&&Math.abs(y)<lim)cur.push([Math.round(x),Math.round(y)]);else if(cur.length){if(cur.length>2)out.push(cur);cur=[]}}}
 if(cur.length>2)out.push(cur);return out}
function ftBuild(lon,lat,depth=0){/* the terrain record for a battlefield centred on lon/lat */const T=FTERR,OUTR=2600,OC=100,ON=52,kx=111320*Math.cos(lat*Math.PI/180),ky=110574;
 const L=pts=>pts.map(p=>[(p[0]-lon)*kx,-(p[1]-lat)*ky]),dlo=(OUTR+300)/kx,dla=(OUTR+300)/ky,hit=bb=>!(bb[2]<lon-dlo||bb[0]>lon+dlo||bb[3]<lat-dla||bb[1]>lat+dla);
 const m=new Uint8Array(ON*ON);/* 1 = land */
 const fill=(ring,val)=>{const P=ftDec(ring);for(let j=0;j<ON;j++){const la=lat-(-OUTR+(j+.5)*OC)/ky,xs=[];for(let k=0,n=P.length;k<n;k++){const a=P[k],b=P[(k+1)%n];if((a[1]>la)!==(b[1]>la))xs.push(a[0]+(la-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
  xs.sort((p,q)=>p-q);for(let k=0;k+1<xs.length;k+=2){const i0=Math.ceil(((xs[k]-lon)*kx+OUTR)/OC-.5),i1=Math.floor(((xs[k+1]-lon)*kx+OUTR)/OC-.5);for(let i=Math.max(0,i0);i<=Math.min(ON-1,i1);i++)m[j*ON+i]=val}}};
 for(const r of T.land)if(r[0]&&hit(r.slice(1,5)))fill(r[5],1);for(const r of T.land)if(!r[0]&&hit(r.slice(1,5)))fill(r[5],0);
 for(const r of T.lakes)if(r[0]&&hit(r.slice(1,5)))fill(r[5],0);for(const r of T.lakes)if(!r[0]&&hit(r.slice(1,5)))fill(r[5],1);
 const mids=[],streams=[],names=[];
 for(const v of T.riv){const[nm,cls,w]=v,bb=v.slice(3,7);if(!hit(bb))continue;const P=L(ftDec(v[7]));
  if(cls==='big'){let near=false;for(let j=0;j<ON;j++)for(let i=0;i<ON;i++){const x=-OUTR+(i+.5)*OC,y=-OUTR+(j+.5)*OC;if(segDist(x,y,P)[0]<Math.max(w/2,55)){m[j*ON+i]=0;near=true}}if(near||segDist(0,0,P)[0]<OUTR+w)names.push(nm);continue}
  if(!(bb[0]<lon+.05&&bb[2]>lon-.05&&bb[1]<lat+.04&&bb[3]>lat-.04))continue;if(cls==='brook'&&segDist(0,0,P)[0]>700)continue;
  const pcs=ftClip(P,OUTR+200);for(const pc of pcs){if(cls==='mid')mids.push({w,p:pc,n:nm});else streams.push(pc)}if(pcs.length&&nm)names.push(nm)}
 /* the armies stand on land: if the spot is water, step to the nearest dry ground */
 const c=(ON>>1)*ON+(ON>>1);if(!m[c]&&depth<2){let best=null,bd=1e9;for(let j=0;j<ON;j++)for(let i=0;i<ON;i++)if(m[j*ON+i]){const d=Math.hypot(i-ON/2,j-ON/2);if(d<bd){bd=d;best=[i,j]}}
  if(best){const x=(-OUTR+(best[0]+.5)*OC)*1.15,y=(-OUTR+(best[1]+.5)*OC)*1.15;return ftBuild(lon+x/kx,lat-y/ky,depth+1)}}
 let wN=0;const bits=new Uint8Array(Math.ceil(ON*ON/8));for(let k=0;k<ON*ON;k++)if(!m[k]){wN++;bits[k>>3]|=128>>(k&7)}
 let wb='';if(wN){let s='';for(const b of bits)s+=String.fromCharCode(b);wb=btoa(s)}
 const rd=[];for(const[nm,h,pts]of T.ridges){const P=L(pts);if(segDist(0,0,P)[0]<OUTR+1500)for(const pc of ftClip(P,OUTR+1500))rd.push({h,p:pc,n:nm})}
 const hl=[];for(const[lo,la,r,h,nm]of T.hills){const p=L([[lo,la]])[0];if(Math.hypot(p[0],p[1])<OUTR+r)hl.push([Math.round(p[0]),Math.round(p[1]),r,h,nm])}
 let wet=0,wn=null,dry=2000;for(const[lo,la,r,w,nm,yr]of T.wet){const d=Math.hypot((lon-lo)*81,(lat-la)*111),k=w*Math.exp(-((d/r)**2));if(k>wet){wet=k;wn=d<r?nm:null;dry=yr}}
 const pj=ftProj(),a0=pj.fwd(lon,lat),a1=pj.fwd(lon,lat+.1),tr={w:wb||null,wf:+(wN/(ON*ON)).toFixed(3),mid:mids,st:streams,rd,hl,rn:[...new Set(names.filter(Boolean))].slice(0,3),
  ro:+ftGauss(lon,lat,T.flat,ftGauss(lon,lat,T.relief,.3)).toFixed(2),wet:+wet.toFixed(2),wn,dry,fo:+ftGauss(lon,lat,T.open,.92).toFixed(2),y0:ftSettleYear(lat,lon),gm:+Math.atan2(a1[0]-a0[0],-(a1[1]-a0[1])).toFixed(4)};
 for(const k of Object.keys(tr))if(tr[k]==null||(Array.isArray(tr[k])&&!tr[k].length)||tr[k]===0)delete tr[k];tr.lon=lon;tr.lat=lat;return tr}
function fieldSiteAt(x,y,anchor,fromX,fromY,choose){/* a place for genScenario: the ground at map point x,y */if(!window.FTERR)return null;
 let[lon,lat]=ftProj().inv(x,y),held=null;
 if(choose&&fromX!=null&&Math.hypot(fromX-x,fromY-y)>.3){const[l1,a1]=ftProj().inv(fromX,fromY),kx=Math.cos(lat*Math.PI/180),vx=(l1-lon)*kx,vy=a1-lat,m=Math.hypot(vx,vy);
  const c=ftChoose(lon,lat,vx/m,vy/m);if(c){held=c.why;const p=ftProj().fwd(c.lon,c.lat);fromX+=p[0]-x;fromY+=p[1]-y;x=p[0];y=p[1];lon=c.lon;lat=c.lat}}
 const tr=ftBuild(lon,lat),gm=tr.gm||0,b=(px,py)=>Math.atan2(px-x,-(py-y))-gm;
 /* roads that pass within the field: each way along them is a road off the field */const roads=[];
 for(const r of D.R){if(!(r.k==='road'||r.k==='trail'||r.k==='portage'))continue;const p=r.p;let bi=-1,bd=1e9;for(let i=0;i<p.length;i++){const d=Math.hypot(p[i][0]-x,p[i][1]-y);if(d<bd){bd=d;bi=i}}
  if(bd>1.4)continue;const fw=p.slice(bi).find(q=>Math.hypot(q[0]-x,q[1]-y)>2.5),bw=p.slice(0,bi+1).reverse().find(q=>Math.hypot(q[0]-x,q[1]-y)>2.5);
  if(fw)roads.push({b:b(fw[0],fw[1]),n:SI[r.b].n});if(bw)roads.push({b:b(bw[0],bw[1]),n:SI[r.a].n})}
 let near=SI[anchor],nd=1e9;for(const q of D.S){const d=Math.hypot(q.x-x,q.y-y);if(d<nd){nd=d;near=q}}
 return{sid:anchor,id:anchor,n:near.n,x,y,k:'field',tr,held,beta:fromX!=null?b(fromX,fromY):null,roads:roads.slice(0,4)}}

/* ---- the defender's choice of ground ----
An army standing on the defensive does not wait on the exact spot where the enemy finds it: within a mile or so it falls back
behind a river or creek across the enemy's road, or rests a flank on a lake or marsh, as the defenders did at Chippawa and on the
Thames. ftChoose looks at the real water around the defender and moves the centre of the field to the best of that ground. */
function ftInRing(P,lon,lat){let c=false;for(let k=0,n=P.length,j=n-1;k<n;j=k++){const a=P[k],b=P[j];if((a[1]>lat)!==(b[1]>lat)&&lon<a[0]+(lat-a[1])/(b[1]-a[1])*(b[0]-a[0]))c=!c}return c}
function ftWater(lon,lat){const T=FTERR,inb=r=>lon>=r[1]&&lon<=r[3]&&lat>=r[2]&&lat<=r[4],any=(L,o)=>L.some(r=>r[0]===o&&inb(r)&&ftInRing(ftDec(r[5]),lon,lat));
 if(!any(T.land,1)||any(T.land,0))return true;return any(T.lakes,1)&&!any(T.lakes,0)}
function ftChoose(lon,lat,ux,uy){/* ux,uy: unit vector (metres, y north) from the defender toward the attackers */const kx=111320*Math.cos(lat*Math.PI/180),ky=110574,R=3400;
 const near=v=>!(v[3]>lon+R/kx||v[5]<lon-R/kx||v[4]>lat+R/ky||v[6]<lat-R/ky);
 const rivs=FTERR.riv.filter(v=>v[1]!=='brook'&&near(v)).map(v=>({n:v[0],c:v[1],p:ftDec(v[7]).map(q=>[(q[0]-lon)*kx,(q[1]-lat)*ky])}));
 const cross=(x0,y0,x1,y1)=>{for(const r of rivs)for(let k=0;k<r.p.length-1;k++){const[a,b]=[r.p[k],r.p[k+1]],d=(x1-x0)*(b[1]-a[1])-(y1-y0)*(b[0]-a[0]);if(!d)continue;
  const t=((a[0]-x0)*(b[1]-a[1])-(a[1]-y0)*(b[0]-a[0]))/d,u=((a[0]-x0)*(y1-y0)-(a[1]-y0)*(x1-x0))/d;if(t>0&&t<1&&u>=0&&u<=1)return r}return null};
 const W=(x,y)=>ftWater(lon+x/kx,lat+y/ky),score=(x,y)=>{if(W(x,y))return null;let v=-.4*Math.hypot(x,y)/1000,why=null;
  const r=cross(x+ux*200,y+uy*200,x+ux*1500,y+uy*1500);if(r){v+=r.c==='stream'?1.6:2.2;why={k:'river',n:r.n}}
  else if(W(x+ux*900,y+uy*900)||W(x+ux*1500,y+uy*1500))v-=1;/* water in front with no crossing to defend: the enemy is not coming that way */
  for(const sd of[1,-1])if(W(x-uy*sd*800,y+ux*sd*800)){v+=.7;if(!why)why={k:'flank'}}
  if(W(x-ux*500,y-uy*500))v-=.8;/* backs to the water: no retreat */return{v,why,x,y}};
 let best=score(0,0)||{v:-9,x:0,y:0};const here=best.v;
 for(const d of[600,1200,1800])for(let k=0;k<12;k++){const q=k/12*2*Math.PI,c=score(Math.cos(q)*d,Math.sin(q)*d);if(c&&c.v>best.v)best=c}
 if(best.v<here+.9||!best.why)return null;return{lon:lon+best.x/kx,lat:lat+best.y/ky,why:best.why}}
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

/* ---------------- turns ---------------- */
async function endTurn(){if(busy||st.done&&!st.done.ack)return;if(myPend().length){openDec(myPend()[0]);return}if(await hotEnd())return;ptTick();busy=true;sel=null;preview=null;msgClearTurn();panel();
 const T=tf();markSig();const repLab=T>1?`The year ${st.year}`:`${SEAS[st.season]} ${st.year}`;repStart();
 for(const a of st.armies.filter(a=>a.f===st.player&&a.path&&a.path.length))await march(a);
 {const cam0={x:cam.x,y:cam.y,z:cam.z};for(const f of Object.keys(F))if(!isHuman(f)&&f!=='free'&&alive(f))await aiTurn(f);if(followOn()&&!quickOn()&&(cam.x!==cam0.x||cam.y!==cam0.y)){cam.x=cam0.x;cam.y=cam0.y;cam.z=cam0.z;if(cv)clampCam();need=true}}aiAmbush();await afterBattle();
 await navalBattles();
 upkeep(T);unrestTurn(T);research(T);await nationsTurn(T);await politicsTurn(T);folTurn();agEnsure();agTurn();aiAgents();aiAgitators();
 if(T>1){st.year++;st.season=1}else{st.season=(st.season+1)%4;if(st.season===0)st.year++}st.turn++;
 for(const a of st.armies){a.mp=mpOf(a);a.sup=supplyOf(a).k}
 sieges();await aiDiplomacy();await aiAmbitions();
 say(T>1&&tf()>1?`The year ${st.year}. Peace holds, so a year passes each turn.`:`${SEAS[st.season]} ${st.year} begins.`,st.player);
 await events();await callsTurn();await fameTurn();await missionsTurn();brigTurn();diseaseTurn();infTurn();await houseTurn();await afterBattle();finRoll();
 checkAims();checkEnd();try{honSeason()}catch(e){}save();await backupNudge();busy=false;histRec();panel();hotAfterWorld();repEnd(repLab);sfx('season');qAfterTurn()}
const goldCap=f=>900+70*(countProv()[f]||0);
const dif=()=>st&&st.diff!=null?st.diff:1,aiMul=f=>isHuman(f)?1:[.8,1,1.25][dif()];
/* ---------- supply: an army lives off friendly towns within a couple of days' march, off a lake its side controls, or off the land ---------- */
const srcOK=(sid,f)=>allied(st.own[sid],f)&&!st.siege[sid];
function supplyOf(a){const f=a.f;if(srcOK(a.at,f))return{k:'home'};
 for(const l of LAKE_OF[a.at]||[]){const c=lakeCtl(l);if(c&&allied(c,f))return{k:'lake',l}}
 const best={[a.at]:0},q=[[a.at,0]];let found=null;
 while(q.length){q.sort((x,y)=>x[1]-y[1]);const[s,d]=q.shift();if(d>best[s])continue;if(s!==a.at&&srcOK(s,f)){found=[s,d];break}
  if(s!==a.at&&hostile(st.own[s],f))continue;/* the line cannot run through enemy towns */
  for(const e of ADJ[s]){const rail=railOn(e);const w=rail?.25:e.k==='road'?1:e.k==='trail'?1.5:e.k==='portage'?2:1.6;const nd=d+w;if(nd<=2.6&&(best[e.to]==null||nd<best[e.to])){best[e.to]=nd;q.push([e.to,nd])}}}
 if(found)return{k:'line',from:found[0],d:found[1]};
 return{k:'cut'}}
function attrition(a,sp,T){/* fraction of strength lost per season */const win=st.season===3&&T===1,ind=F[a.f].troops==='ind';let r=0;
 if(sp.k==='cut'){r=win?.15:.06;const s=SI[a.at];if(!win&&hostile(st.own[a.at],a.f)&&(s.t>=2||bl(a.at,'farm')))r*=.6/* foraging off rich farmland */}
 else if(sp.k==='line'||sp.k==='lake')r=win?.035:0;
 if(ind)r*=.5;if(hasT(a,'forager'))r*=.5;r*=nat(a.f,'forage',1);if(win&&sp.k!=='cut'&&nat(a.f,'winter',1)===0)r=0;return r}
const supTxt=sp=>sp.k==='home'?'In supply':sp.k==='lake'?`Supplied across ${D.L[sp.l].n}`:sp.k==='line'?`Supplied from ${SI[sp.from].n}`:'Out of supply';
/* ---------- what makes each nation itself: a national trait and a signature unit ---------- */
const NAT={
 us:{n:'The Federal City',d:'The capital and its treasury: +10% income and +15% research.',fx:{inc:1.1,rp:1.15},sig:{t:'cav',n:'Virginia Light Horse',d:'Cavalry in the tradition of Lee\'s Legion: steadier and harder-hitting.',p:1.15,b:{mo:8,dm:1.1}}},
 ny:{n:'The Empire State',d:'Canal trade and the port of New York: +15% income; warships cost 10% less.',fx:{inc:1.15,shipC:.9},sig:{t:'mil',n:'Excelsior Volunteers',d:'City volunteers who stand like regulars.',p:1.2,b:{mo:8,acc:1.1}}},
 pa:{n:'Forges of Pittsburgh',d:'Iron and coal: buildings cost 20% less and research runs 10% faster.',fx:{bldC:.8,rp:1.1},sig:{t:'art',n:'Keystone Battery',d:'Guns cast at home and served well: more accurate, faster to reload.',p:1.15,b:{acc:1.15,rl:.9}}},
 ne:{n:'Yankee Shipyards',d:'Ships cost 25% less and fight 15% better.',fx:{shipC:.75,fleet:1.15,inc:1.05},sig:{t:'mil',n:'Green Mountain Boys',d:'Hill-country volunteers and fine shots.',p:1.15,b:{acc:1.12,mo:6}}},
 car:{n:'Cotton and Rice',d:'Plantation wealth: +15% income.',fx:{inc:1.15},sig:{t:'cav',n:'Partisan Rangers',d:'Marion\'s heirs: swamp-fox cavalry, fast and hard to pin down.',p:1.15,b:{mo:8,dm:1.08}}},
 oh:{n:'The Settler Tide',d:'+20% manpower, and newly taken towns settle down faster.',fx:{mp:1.2,calm:2},sig:{t:'reg',n:'Iron Brigade',d:'Western regulars famous for standing under fire.',p:1.2,b:{mo:10,ml:1.1}}},
 ky:{n:'Long Rifles',d:'+10% manpower; riflemen are the best in America.',fx:{mp:1.1},sig:{t:'rif',n:'Kentucky Riflemen',d:'Backwoods marksmen: longer reach and deadlier aim.',p:1.2,b:{acc:1.2,rg:1.1}}},
 mo:{n:'Gateway of the West',d:'Armies march 15% farther and lose a third less out of supply.',fx:{march:1.15,forage:.67},sig:{t:'cav',n:'Missouri Rangers',d:'Mounted rangers of the river frontier.',p:1.15,b:{acc:1.1,mo:6}}},
 gb:{n:'King\'s Regulars and the Royal Navy',d:'Squadrons fight 20% better; regulars are steadier.',fx:{fleet:1.2},sig:{t:'line',n:'British Regulars',d:'Veteran redcoats who fire by platoons and do not run.',p:1.15,b:{mo:8,acc:1.08}}},
 lc:{n:'The Fortress of Quebec',d:'+10% when defending, and towns of their own people are calm.',fx:{def:1.1,calm:1},sig:{t:'lt',n:'Canadian Voltigeurs',d:'De Salaberry\'s light infantry, masters of the woods.',p:1.15,b:{acc:1.12,mo:6}}},
 mar:{n:'Halifax Station',d:'Ships cost 20% less and fight 10% better; privateers bring in raid money.',fx:{shipC:.8,fleet:1.1,raid:1.3},sig:{t:'can',n:'Nova Scotia Fencibles',d:'Provincial regulars, better than any militia.',p:1.2,b:{mo:8,acc:1.08}}},
 conf:{n:'The Great Alliance',d:'Indigenous towns taken by the Confederacy settle quickly; joining towns ask less.',fx:{calmInd:4,treaty:.7},sig:{t:'war',n:'Tecumseh\'s Warriors',d:'The pick of every nation under one leader.',p:1.2,b:{mo:10,dm:1.1}}},
 miami:{n:'Victors of the Wabash',d:'+12% when fighting in their own country.',fx:{home:.12},sig:{t:'war',n:'Little Turtle\'s Warriors',d:'Masters of the ambush who broke two American armies.',p:1.15,b:{acc:1.1,mo:6}}},
 lenape:{n:'The Long Road West',d:'Armies march 10% farther and lose half as much out of supply.',fx:{march:1.1,forage:.5},sig:{t:'war',n:'Lenape Scouts',d:'Scouts who know every trail and crossing.',p:1.1,b:{dm:1.1,mo:4}}},
 wyandot:{n:'Keepers of the Council Fire',d:'Respected by all: towns join for less, and held towns are calm.',fx:{treaty:.7,calm:2},sig:{t:'war',n:'Wyandot Warriors',d:'Veterans of every war in the Northwest.',p:1.15,b:{mo:8}}},
 odawa:{n:'Lake Traders',d:'+15% income, and their canoes can carry armies across the lakes they share.',fx:{inc:1.15,canoe:1},sig:{t:'war',n:'Odawa Canoe Men',d:'Fighters of the lakes and shores.',p:1.1,b:{mo:6,acc:1.05}}},
 ojibwe:{n:'People of the North',d:'Winter is no enemy: no extra winter losses and half losses out of supply.',fx:{winter:0,forage:.5},sig:{t:'war',n:'Ojibwe Warriors',d:'Hard, patient fighters of the upper lakes.',p:1.1,b:{mo:6}}},
 miss:{n:'Credit River Fisheries',d:'+10% income and +10% manpower.',fx:{inc:1.1,mp:1.1},sig:{t:'war',n:'Mississauga Warriors',d:'Warriors of the north shore.',p:1.1,b:{mo:6}}},
 pota:{n:'Prairie Horsemen',d:'Mounted warriors cost 20% less.',fx:{cavC:.8},sig:{t:'cav',n:'Potawatomi Horsemen',d:'Riders of the prairie edge.',p:1.2,b:{mo:6,dm:1.1}}},
 sauk:{n:'Black Hawk\'s Band',d:'+5% in the attack; raids carry off half as much again.',fx:{att:1.05,raid:1.5},sig:{t:'war',n:'British Band',d:'Black Hawk\'s defiant warriors.',p:1.15,b:{mo:10}}},
 six:{n:'The Great Peace',d:'+10% in their own country; joining towns ask less.',fx:{home:.1,treaty:.8},sig:{t:'war',n:'Grand River Warriors',d:'Brant\'s Haudenosaunee, steady allies and fine shots.',p:1.15,b:{acc:1.1,mo:6}},late:{from:1855,t:'hg',n:'Six Nations Militia',d:'Drilled Grand River companies who stand in line as well as any regiment.',p:1.15,b:{acc:1.1,mo:6}}},
 cherokee:{n:'Sequoyah\'s Syllabary',d:'Schools and a printing press: +25% research.',fx:{rp:1.25},sig:{t:'war',n:'Cherokee Riflemen',d:'Well-armed warriors with long rifles.',p:1.15,b:{acc:1.15,rg:1.1}}},
 chickasaw:{n:'The Unconquered',d:'+12% in their own country; mounted warriors cost 20% less.',fx:{home:.12,cavC:.8},sig:{t:'cav',n:'Chickasaw Horsemen',d:'Feared riders of the bluffs.',p:1.2,b:{mo:8}}},
 spain:{n:'The Old Colony',d:'Towns of their own people are calm; +10% when defending.',fx:{calm:2,def:1.1},sig:{t:'line',n:'Louisiana Regiment',d:'The colony\'s regulars.',p:1.1,b:{mo:6}}},
 csa:{n:'Southern Élan',d:'+8% in the attack, and cavalry costs a fifth less.',fx:{att:1.08,cavC:.8},sig:{t:'reg',n:'Stonewall Brigade',d:'Hard-marching infantry that will not give ground.',p:1.2,b:{mo:10,ml:1.1}}},
 pat:{n:'Fils de la Liberté',d:'+20% manpower.',fx:{mp:1.2},sig:{t:'can',n:'Patriote Volunteers',d:'Rebels fighting for a republic.',p:1.15,b:{mo:8}}},
 fen:{n:'Veterans of the Civil War',d:'+8% in the attack and recruits cost 15% less.',fx:{att:1.08,trainC:.85},sig:{t:'reg',n:'Irish Republican Army',d:'Union and Confederate veterans under the green flag.',p:1.2,b:{mo:8,acc:1.08}}}};
const nat=(f,k,d)=>{const n=NAT[f];return n&&n.fx&&n.fx[k]!=null?n.fx[k]:d};
const sigOf=f=>{/* some nations' best troops change with the century */const N=NAT[f];if(!N)return null;const L=N.late;return L&&st&&st.year>=L.from?L:N.sig};
function markSig(){for(const a of st.armies){const sg=sigOf(a.f);for(const u of a.u)u.sig=sg&&sg.t===u.t?sg.p:0}}
/* ---------- generals: rank, reputation, wounds and death ---------- */
const TRAITS={aggr:{n:'Aggressive',d:'Hits hard in the attack (+8% attacking, −3% defending).',att:.08,def:-.03},
 steady:{n:'Steady',d:'Holds his ground (+10% defending).',def:.1},
 cautious:{n:'Cautious',d:'Careful after a defeat (−5% attacking, +6% defending).',att:-.05,def:.06},
 milit:{n:'Militia leader',d:'Gets the best from militia, volunteers and warriors (+12% for them).'},
 gunner:{n:'Gunner',d:'An artilleryman: the guns fire better (+12% for batteries).'},
 forager:{n:'Forager',d:'Lives off the land: half the losses when out of supply.'},
 marcher:{n:'Hard marcher',d:'Drives the army 15% farther each season.'},
 engineer:{n:'Engineer',d:'Sieges move faster and walls are breached sooner.'},
 beloved:{n:'Beloved',d:'The men will follow him anywhere (+6 morale, +4% in battle).',att:.04,def:.04,mo:6},
 raider:{n:'Raider',d:'Raids take half again as much plunder.'},
 drink:{n:'Drinks',d:'Unreliable on campaign (−6% in battle).',att:-.06,def:-.06}};
const HIST={Brock:['aggr','beloved'],Tecumseh:['beloved','raider'],Harrison:['steady'],Hull:['cautious'],Procter:['cautious'],Dearborn:['cautious','drink'],Prevost:['cautious'],
 Scott:['aggr'],Brown:['aggr'],Jackson:['aggr','beloved'],'de Salaberry':['milit','steady'],Drummond:['aggr'],'Van Rensselaer':['milit'],Wilkinson:['drink'],Winchester:['cautious'],
 'Black Hawk':['raider'],'Little Turtle':['steady','raider'],Roundhead:['raider'],Brant:['raider'],Norton:['milit'],'Main Poc':['raider'],Lee:['aggr','beloved'],Longstreet:['steady'],Stuart:['raider','marcher'],Croghan:['steady'],Fitzgibbon:['raider'],Shelby:['milit'],Hampton:['drink']};
const RANKS={us:['Colonel','Brigadier General','Major General','Lieutenant General'],gb:['Colonel','Brigadier','Major-General','Lieutenant-General'],ind:['War leader','War chief','Great war chief','Head war chief']},XPR=[0,4,9,16];
function gen(a){if(!a.g){const h=HIST[a.n],r=Math.random();a.g={xp:HIST[a.n]?9:0,rk:HIST[a.n]?2:/General|Governor|Commander/.test(a.title||'')?1:0,tr:h?h.slice():r<.35?[['aggr','steady','milit','gunner','marcher'][Math.floor(Math.random()*5)]]:[],w:0,y0:st.year}}return a.g}
const rankN=a=>{const tr=F[a.f]&&F[a.f].troops;return(RANKS[tr]||RANKS.us)[gen(a).rk]};
const hasT=(a,t)=>!!a&&(gen(a).tr.includes(t)||folEff(a,t));
function genMul(a,role,units,atTown){/* how much the commander adds to (or takes from) his army in battle */if(!a||!a.u)return 1;const g=gen(a);let m=(1+.03*g.rk)*nat(a.f,role==='att'?'att':'def',1)+(nat(a.f,'home',0)&&homeOf(a.at)===a.f?nat(a.f,'home',0):0);for(const t of g.tr){const T_=TRAITS[t];m+=(role==='att'?T_.att:T_.def)||0;if(role==='def'&&atTown)m+=T_.dtown||0}for(const k of folOf(a)){const Fo=FOLLOW[k];m+=(role==='att'?Fo.att:Fo.def)||0}
 const us=units||a.u,n=us.length||1;if(g.tr.includes('milit'))m+=.12*us.filter(u=>KMIL[u.t]).length/n;if(g.tr.includes('gunner'))m+=.12*us.filter(u=>KGUN[u.t]).length/n;if(g.w>0)m*=.9;return m}
function newCommander(a,why){retireGen(a,why||'fallen');if(isHuman(a.f)&&!window.CAMP_AUTO)postQ.push({k:'succ',id:a.id,old:a.n});const f=a.f,names=GENS[f]||GENS[F[f].troops==='ind'?'conf':F[f].troops]||['Officer'],used=new Set(st.armies.map(x=>x.n)),old=a.n,og=a.g;a.n=names.find(x=>!used.has(x))||(names[st.nid%names.length]+' '+['II','III','IV'][st.nid%3]);a.g=null;gen(a);a.g.tr=[];folSuccession(a,og);return old}
function genAfterBattle(W,L,ctx){/* experience, promotion, reputation, and the risk every commander runs */
 const give=(a,won)=>{if(!a||!st.armies.includes(a))return;const g=gen(a);g.xp+=(won?2+(ctx.odds<.9?1:0):1)*(hasF(a,'aide')?1.5:1);folAfterBattle(a,won,ctx);
  while(g.rk<3&&g.xp>=XPR[g.rk+1]){g.rk++;say(`${a.n} is promoted to ${rankN(a)}.`,a.f);onPromote(a)}
  if(g.tr.filter(t=>!BADTR.has(t)).length<TRMAX-1){let pick=null;const n=a.u.length||1;
   if(won&&Math.random()<.3){const opts=[ctx.att===a?'aggr':'steady'];if(a.u.filter(u=>KMIL[u.t]).length/n>.5)opts.push('milit','milit');if(a.u.filter(u=>KGUN[u.t]).length>=2)opts.push('gunner');if(ctx.fort&&ctx.att===a)opts.push('engineer','engineer');if(a.u.filter(u=>(KHORSE[u.t]||['mi','war','sco'].includes(u.t))).length/n>.4)opts.push('marcher');if(g.xp>=8)opts.push('beloved');pick=opts[Math.floor(Math.random()*opts.length)]}
   else if(!won&&Math.random()<.22)pick=g.tr.includes('aggr')?null:'cautious';
   if(Math.random()<.02)pick='drink';
   if(pick&&!g.tr.includes(pick)&&!(pick==='cautious'&&g.tr.includes('aggr'))&&!(pick==='aggr'&&g.tr.includes('cautious'))){g.tr.push(pick);say(`${a.n} earns a name: ${TRAITS[pick].n.toLowerCase()}.`,a.f)}}
  if(ctx.field)return;/* in a fought battle the general on the field takes his own chances */
  const pd=(won?.015:.055)+(g.tr.includes('aggr')?.02:0),pw=won?.05:.09,r=Math.random();
  if(r<pd){const old=newCommander(a);for(const u of a.u)u.s*=.97;say(`${old} is killed at ${SI[ctx.sid].n}. ${a.n} takes command.`,a.f)}
  else if(r<pd+pw&&!g.w){g.w=1+Math.floor(Math.random()*2);say(`${a.n} is wounded at ${SI[ctx.sid].n} and a deputy leads for a while.`,a.f)}};
 for(const a of W)give(a,true);for(const a of L)give(a,false)}/* ---------------- ambushes on the campaign map ----------------
An army can hide in the country round a friendly or neutral town. It is hidden from the enemy, and the next enemy army that
marches into that region or a neighbouring one by land may be caught on the march: surprised, strung out and shaken.
Cavalry, scouts sent out that season and winter make it likelier the trap is found first. Moving the army ends the ambush. */
let ambushNow=false;
const canAmbush=a=>!!a&&a.u.length>0&&!hostile(a.f,st.own[a.at])&&!Object.values(st.siege).some(sg=>sg.by===a.id)&&!armyAt(a.at).some(b=>hostile(b.f,a.f));
function setAmbush(a,on){if(on){if(!canAmbush(a)||a.fm===st.turn)return false;delete a.ent;a.amb=st.turn;a.path=[];a.mp=0;if(a.f===st.player)say(`${a.n} hides in the country round ${SI[a.at].n} to wait for the enemy.`,a.f)}
 else{delete a.amb;if(a.f===st.player)say(`${a.n} comes out of hiding.`,a.f)}return true}
function ambSeen(a){/* the player finds a hidden army only with troops on the spot or scouts close by */const s=SI[a.at];
 return st.armies.some(b=>b.f===st.player&&b.at===a.at)||(st.scouts||[]).some(e=>e.f===st.player&&e.until>=st.turn&&Math.hypot(e.x-s.x,e.y-s.y)<e.r*.5)}
function ambChance(b,a){/* b lies in wait, a marches into the trap */let p=.7;if(F[b.f].troops==='ind')p+=.1;if(b.u.some(u=>KLIGHT[u.t]))p+=.05;
 if(a.u.some(u=>u.t==='cav'||u.t==='drg'))p-=.15;if(a.scT===st.turn)p-=.25;if(hasF(a,'scouts'))p-=.3;if(st.season===3)p-=.15;return clamp(p,.15,.9)}
function ambushersOf(a,sid){return st.armies.filter(b=>b.amb!=null&&b!==a&&b.u.length&&hostile(b.f,a.f)&&(b.at===sid||ADJ[sid].some(e=>e.to===b.at&&e.k!=='lake'&&e.k!=='portage')))}
async function springAmbush(a,sid){/* true if a was caught, which ends its march */const bs=ambushersOf(a,sid);if(!bs.length)return false;const b=bs.sort((x,y)=>powerA(y)-powerA(x))[0],pl=st.player;delete b.amb;
 if(Math.random()>ambChance(b,a)){if(a.f===pl)say(`${a.n}'s outriders find ${F[b.f].short} troops lying in wait near ${SI[sid].n}. The ambush is spoiled.`,a.f);if(b.f===pl)say(`${b.n} is spotted before the trap can be sprung near ${SI[sid].n}.`,b.f);return false}
 a.path=[];const from=b.at;b.from=from;b.at=sid;
 if(a.f===pl||b.f===pl)say(`Ambush! ${b.n} falls on ${a.n} on the march near ${SI[sid].n}.`,b.f===pl?b.f:a.f);if(window.AISTAT)AISTAT.ambush=(AISTAT.ambush||0)+1;
 ambushNow=true;try{await battle(b,[a],sid,false)}finally{ambushNow=false}
 if(st.armies.includes(b)&&b.at===sid&&from!==sid&&hostile(b.f,st.own[sid]))b.at=from;/* the ambushers slip back to their hiding place */
 return true}
function aiAmbush(){/* computer generals sometimes wait in ambush for a stronger enemy close by */
 for(const b of st.armies){if(isHuman(b.f)||b.amb!=null||(b.path&&b.path.length)||!canAmbush(b))continue;
  const foes=st.armies.filter(x=>hostile(x.f,b.f)&&x.u.length&&ADJ[b.at].some(e=>e.to===x.at&&e.k!=='lake'));if(!foes.length)continue;
  const r=Math.max(...foes.map(powerA))/Math.max(1,powerA(b));if(r<.8||r>2.6)continue;if(Math.random()<(F[b.f].troops==='ind'?.4:.22))b.amb=st.turn;else if(r>=1.3&&F[b.f].troops!=='ind'&&Math.random()<.2)b.ent=st.turn}}
/* ---------------- command on the campaign map: stances, how a battle went, prisoners, and choosing a general's name ----------------
Forced march: half again as far this season, but the army cannot attack, and if it is caught it fights tired.
Entrench: the army digs in where it stands. From the next season it defends much more strongly, until it moves.
Each battle is rated decisive, close, pyrrhic or heroic. Decisive and heroic wins teach the general more; pyrrhic ones
tire the winner's people; crushing defeats tire the loser's. After a big win the player decides what to do with the prisoners.
When one of the player's generals is promoted, the player chooses one of two traits for him. */
const forcedNow=a=>a&&a.fm===st.turn;
const entrenched=a=>a&&a.ent!=null&&a.ent<st.turn;
function setForced(a,on){if(on){if(a.fm===st.turn||a.ent!=null)return false;a.fm=st.turn;a.mp+=mpOf(a)*.5;delete a.amb;if(a.f===st.player)say(`${a.n} will force the march this season: half again as far, but in no state to attack.`,a.f)}
 else if(a.fm===st.turn){delete a.fm;a.mp=Math.max(0,a.mp-mpOf(a)*.5)}return true}
function setEntrench(a,on){if(on){if(hostile(a.f,st.own[a.at])||a.fm===st.turn)return false;a.ent=st.turn;a.path=[];a.mp=0;delete a.amb;if(a.f===st.player)say(`${a.n} starts to dig in at ${SI[a.at].n}. The works will be ready next season.`,a.f)}
 else{delete a.ent;if(a.f===st.player)say(`${a.n} leaves its works.`,a.f)}return true}
/* how a battle went, judged from the winner's side */
const RATE={heroic:{w:'Heroic victory',l:'humiliating defeat'},decisive:{w:'Decisive victory',l:'crushing defeat'},close:{w:'Close victory',l:'close defeat'},pyrrhic:{w:'Pyrrhic victory',l:'valiant defeat'}};
let battleRating=null,battleOdds=null,postQ=[];
function rateAuto(aWin,lossA,lossD,pA,pD){const lw=aWin?lossA:lossD,ll=aWin?lossD:lossA,odds=aWin?pA/Math.max(1,pD):pD/Math.max(1,pA);
 return{k:odds<.7&&ll>.25?'heroic':lw>=.45||lw>=ll*.9?'pyrrhic':ll>=.5||ll>=lw*3?'decisive':'close',lw,ll,odds}}
function applyRating(R,W,L,sid){for(const b of W)if(b&&st.armies.includes(b))careerAdd(b,1,sid,R&&R.k);for(const b of L)if(b&&st.armies.includes(b))careerAdd(b,0,sid,R&&R.k);if(!R||!R.k||R.k==='draw')return;const w0=W.find(b=>st.armies.includes(b)),l0=L[0];
 if(w0&&(R.k==='decisive'||R.k==='heroic')){const g=gen(w0);g.xp+=R.k==='heroic'?2:1}
 st.ww=st.ww||{};if(R.k==='pyrrhic'&&w0)st.ww[w0.f]=clamp((st.ww[w0.f]||0)+6,0,100);if((R.k==='decisive'||R.k==='heroic')&&l0&&l0.f)st.ww[l0.f]=clamp((st.ww[l0.f]||0)+4,0,100);
 const pl=st.player,mine=W.some(b=>b.f===pl)?'w':L.some(b=>b&&b.f===pl)?'l':null;
 if(mine&&R.k!=='close')tpAdd(`${mine==='w'?RATE[R.k].w:RATE[R.k].l[0].toUpperCase()+RATE[R.k].l.slice(1)} at ${SI[sid].n}`,pl);
 if(mine)say(`${mine==='w'?RATE[R.k].w:RATE[R.k].l[0].toUpperCase()+RATE[R.k].l.slice(1)} at ${SI[sid].n}.`,pl);
 /* prisoners: only the player decides; a share of the loser's dead and missing were taken */
 if(mine==='w'&&!window.CAMP_AUTO&&l0&&l0.f){const left=L.reduce((t,b)=>t+(st.armies.includes(b)?menA(b):0),0),ll=clamp(R.ll||0,0,.95),lost=ll>0?left*ll/(1-ll):0,pf=R.prisF!=null&&R.prisF>0?R.prisF:R.k==='heroic'||R.k==='decisive'?.35:R.k==='close'?.15:.1;
  const n=Math.round(lost*pf/10)*10;if(n>=100)postQ.push({k:'pris',n,from:l0.f,sid})}
 /* and when the player loses, the enemy holds some of his men and names a price for them */
 if(mine==='l'&&!window.CAMP_AUTO&&w0&&w0.f&&R.k!=='close'){const mineL=L.filter(b=>b&&b.f===pl).reduce((t,b)=>t+(st.armies.includes(b)?menA(b):0),0),ll=clamp(R.ll||0,0,.95),lost=ll>0?mineL*ll/(1-ll):0,n=Math.round(lost*(R.k==='decisive'||R.k==='heroic'?.3:.12)/10)*10;if(n>=100)postQ.push({k:'prisL',n,by:w0.f,sid})}}
function traitOpts(a){const g=gen(a),n=a.u.length||1,pool=['steady','aggr','beloved','forager','marcher'];
 if(a.u.filter(u=>KMIL[u.t]).length/n>.3)pool.push('milit');if(a.u.some(u=>KGUN[u.t]))pool.push('gunner');pool.push('engineer');if(F[a.f].troops==='ind'||a.u.some(u=>(KHORSE[u.t]||['war','mi','sco'].includes(u.t))))pool.push('raider');
 const ok=t=>!g.tr.includes(t)&&!(t==='aggr'&&g.tr.includes('cautious'))&&!(t==='cautious'&&g.tr.includes('aggr'));const c=[...new Set(pool)].filter(ok);
 for(let i=c.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c[i],c[j]]=[c[j],c[i]]}return c.slice(0,2)}
function onPromote(a){/* the player chooses; the computer's generals take one of the two at random */const g=gen(a);if(g.tr.filter(t=>!BADTR.has(t)).length>=TRMAX)return;const o=traitOpts(a);if(!o.length)return;
 if(isHuman(a.f)&&!window.CAMP_AUTO)postQ.push({k:'trait',id:a.id,o});else{g.tr.push(o[Math.floor(Math.random()*o.length)])}}
async function afterBattle(){while(postQ.length){const q=postQ.shift();
 if(q.k==='sack'){await sackAsk(q);continue}
 if(q.k==='succ'){const a=st.armies.find(x=>x.id===q.id);if(a)await chooseSuccessor(a,q.old,'fallen');continue}
 if(q.k==='trait'){const a=st.armies.find(x=>x.id===q.id);if(!a)continue;const g=gen(a);if(g.tr.filter(t=>!BADTR.has(t)).length>=TRMAX)continue;
  const k=await ask(`${a.n} is promoted`,`<div style="float:right;margin:0 0 6px 12px">${portrait(a.n,a.f,64)}</div><p>${esc(a.n)} is now ${esc(rankN(a))}. What kind of commander is he becoming?</p>`,q.o.map(t=>[t,TRAITS[t].n,TRAITS[t].d]));
  if(TRAITS[k]&&!g.tr.includes(k)){g.tr.push(k);say(`${a.n} earns a name: ${TRAITS[k].n.toLowerCase()}.`,a.f)}}
 else if(q.k==='prisL'){const pl=st.player,o=q.by;if(!F[o])continue;const price=Math.round(q.n*.5/10)*10,has=st.fac[pl].gold>=price;
  const k=await ask('Our men in their hands',`<p>About ${q.n} of your soldiers were taken at ${esc(SI[q.sid].n)}. ${esc(F[o].name)} sends an officer under a flag of truce: they will hand them back for ${price} gold.</p>`,
   [...(has?[['pay','Pay the ransom',`${price} gold, and ${Math.round(q.n*.8)} men come back to the ranks at once.`]]:[]),['refuse','Refuse',has?'Keep the gold. The men stay prisoners, and the people grumble at it.':'You have not the money. The men stay prisoners, and the people grumble at it.']]);
  if(k==='pay'){st.fac[pl].gold-=price;st.fac[o].gold+=price;st.fac[pl].mp=(st.fac[pl].mp||0)+Math.round(q.n*.8);say(`You ransom ${Math.round(q.n*.8)} of your men from ${F[o].name} for ${price} gold.`,pl)}
  else{st.ww=st.ww||{};st.ww[pl]=Math.min(100,(st.ww[pl]||0)+2);say(`Your men taken at ${SI[q.sid].n} stay in ${F[o].short} hands.`,pl)}}
 else if(q.k==='pris'){const pl=st.player,o=q.from;if(!F[o])continue;
  const k=await ask('Prisoners',`<p>About ${q.n} ${esc(F[o].short)} soldiers laid down their arms at ${esc(SI[q.sid].n)}. What is to be done with them?</p>`,
   [...(()=>{const price=Math.round(q.n*.4/10)*10,can=st.fac[o]&&st.fac[o].gold>=price*1.2;q.price=price;return can?[['ransom','Ransom them',`${F[o].name} will pay ${price} gold to have them back. The money is yours; the men go home to fight again.`]]:[]})(),
    ['parole','Parole them','They give their word not to fight again until exchanged, and go home. The enemy thinks better of you.'],
    ['exchange','Exchange them',`Trade them for your own men held by the enemy: about ${Math.round(q.n*.6)} of yours come back to the ranks, and as many of theirs.`],
    ['camps','Send them to the camps',`Feeding and guarding them costs ${Math.round(q.n/10)} gold now and more for two years, but the enemy loses them for good.`]]);
  if(k==='ransom'){const p=Math.min(q.price,Math.round(st.fac[o].gold));st.fac[o].gold-=p;st.fac[pl].gold+=p;if(st.fac[o])st.fac[o].mp=(st.fac[o].mp||0)+Math.round(q.n*.8);say(`${F[o].name} ransoms the prisoners from ${SI[q.sid].n} for ${p} gold.`,pl)}
  else if(k==='parole'){if(st.grudge&&st.grudge[o]&&st.grudge[o][pl])st.grudge[o][pl]=Math.max(0,st.grudge[o][pl]-1);say(`The prisoners from ${SI[q.sid].n} are paroled and go home.`,pl)}
  else if(k==='exchange'){const m=Math.round(q.n*.6);st.fac[pl].mp=(st.fac[pl].mp||0)+m;if(st.fac[o])st.fac[o].mp=(st.fac[o].mp||0)+m;say(`Prisoners exchanged: ${m} of your men come back to the ranks.`,pl)}
  else{st.fac[pl].gold-=Math.round(q.n/10);addPay(pl,null,Math.max(5,Math.round(q.n/120)),2,'Prison camps');if(st.fac[o])st.fac[o].mp=Math.max(0,(st.fac[o].mp||0)-q.n);addGrudge(o,pl,1);say(`The prisoners from ${SI[q.sid].n} are marched off to the camps.`,pl)}}}}
/* the towns the selected army can reach this season */
let rangeC=null;
function marchRange(a){const key=`${a.id}|${a.at}|${Math.round(a.mp)}|${st.turn}|${a.fm===st.turn?1:0}`;if(rangeC&&rangeC.key===key)return rangeC.r;
 const P=paths(a),r=[];if(a.mp>0)for(const id in P.dist){if(id===a.at||P.dist[id]>a.mp+1)continue;r.push(id)}rangeC={key,r};return r}
function drawRange(k){if(!sel||sel.f!==st.player||busy||!(sel.mp>0)||sel.ent!=null)return;
 for(const id of marchRange(sel)){if(fogSt(id)==='u')continue;const p=POS[id],foe=hostile(sel.f,st.own[id])||armyAt(id).some(b=>hostile(b.f,sel.f)&&armyShown(b));
  cx.beginPath();cx.arc(p[0],p[1],20*k,0,Math.PI*2);cx.fillStyle=foe?'rgba(224,110,80,.16)':'rgba(242,201,76,.14)';cx.fill();cx.lineWidth=1.6/cam.z;cx.strokeStyle=foe?'rgba(224,110,80,.7)':'rgba(242,201,76,.6)';cx.stroke()}}
/* ---------------- generals: portraits, careers, appointing and replacing ----------------
Portraits are drawn here in the manner of a steel engraving, from the general's name, so the same man always looks the same.
Each general keeps a record of his battles. The player appoints new generals in a town, choosing from three candidates,
and chooses a successor when one falls or is replaced. */
function hashN(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
/* real likenesses for the famous few, from period prints: used whenever the game draws them, in their own years */
const REALP=[/* name, picture, caption, first and last year, side */
 [/\bbrock\b/i,'art/p_brock.jpg','Isaac Brock, after George Theodore Berthon',0,1820,'crown'],
 [/\btecumseh|tecumtha\b/i,'art/p_tecumseh.jpg','Tecumseh, after Benson Lossing',0,1820,null],
 [/\bperry\b/i,'art/p_perry.jpg','Oliver Hazard Perry, from a print of 1888',0,1825,'union'],
 [/\bmacdonough\b/i,'art/p_macdonough.jpg','Thomas Macdonough, engraved after John Wesley Jarvis',0,1825,'union'],
 [/\bharrison\b/i,'art/p_harrison.jpg','William Henry Harrison, by Rembrandt Peale',0,1841,'union'],
 [/\bhull\b/i,'art/p_hull.jpg','William Hull, by James Sharples',0,1825,'union'],
 [/\bscott\b/i,'art/p_scott.jpg','Winfield Scott, as he appeared in the War of 1812',0,1846,'union',['us','ny','pa']],
 [/\bdrummond\b/i,'art/p_drummond.jpg','Gordon Drummond, by George Theodore Berthon',0,1830,'crown'],
 [/\bgrant\b/i,'art/p_grant.jpg','Ulysses S. Grant, photographed by Mathew Brady, 1864',1846,1885,'union'],
 [/\bsherman\b/i,'art/p_sherman.jpg','William Tecumseh Sherman, photographed by Mathew Brady',1846,1891,'union'],
 [/\bstuart\b/i,'art/p_stuart.jpg','J.E.B. Stuart, a wartime photograph',1850,1864,null,['csa']],
 [/\blongstreet\b/i,'art/p_longstreet.jpg','James Longstreet, from a wartime photograph',1846,1904,null],
 [/^(nathaniel |nathl?\.? )?lyon$/i,'art/p_lyon.jpg','Nathaniel Lyon, engraved by G. E. Perine for the Rebellion Record',1845,1861,null],
 [/\bsickles\b/i,'art/p_sickles.jpg','Daniel Sickles, a wartime photograph',1850,1914,null],
 [/\bbeauregard\b/i,'art/p_beauregard.jpg','P. G. T. Beauregard, a wartime photograph (National Archives)',1846,1893,null],
 [/\bhooker\b/i,'art/p_hooker.jpg','Joseph Hooker, photographed in 1862',1846,1879,null],
 [/\bmcdowell\b/i,'art/p_mcdowell.jpg','Irvin McDowell, from the Brady-Handy collection',1846,1885,null],
 [/\bmcclellan\b/i,'art/p_mcclellan.jpg','George B. McClellan, from the Brady-Handy collection',1846,1885,null],
 [/\bmeade\b/i,'art/p_meade.jpg','George Gordon Meade, a wartime photograph',1846,1872,null],
 [/\bcroghan\b/i,'art/p_croghan.jpg','George Croghan, a period portrait',0,1849,null],
 [/\bshelby\b/i,'art/p_shelby.jpg','Isaac Shelby, a period portrait',0,1826,null],
 [/\bpinckney\b/i,'art/p_pinckney.jpg','Thomas Pinckney, a period portrait',0,1828,null],
 [/\bsmyth\b/i,'art/p_smyth.jpg','Alexander Smyth, a lithograph (New York Public Library)',0,1830,null],
 [/\bgaines\b/i,'art/p_gaines.jpg','Edmund P. Gaines, painted about 1820',0,1849,null],
 [/\bwinchester\b/i,'art/p_winchester.jpg','James Winchester, by Ralph E. W. Earl',0,1826,null],
 [/\bjackson\b/i,'art/p_jackson.jpg','Andrew Jackson, by Nathan Wheeler, 1818',0,1845,null],
 [/van rensselaer/i,'art/p_vanrensselaer.jpg','Stephen Van Rensselaer, by John Wesley Jarvis (National Portrait Gallery)',0,1839,null],
 [/\bwilkinson\b/i,'art/p_wilkinson.jpg','James Wilkinson, by Charles Willson Peale',0,1825,null],
 [/\btarhe\b/i,'art/p_tarhe.jpg','Tarhe, from a History of Columbus (1909)',0,1818,null],
 [/\brichardville\b/i,'art/p_richardville.jpg','Jean Baptiste Richardville, a period portrait',0,1841,null],
 [/\bross\b/i,'art/p_ross.jpg','John Ross, a daguerreotype',0,1866,null,['cherokee']],
 [/\bnorton\b/i,'art/p_norton.jpg','John Norton (Teyoninhokarawen), a period miniature',0,1831,null,['six','gb']],
 [/\bkeokuk\b/i,'art/p_keokuk.jpg','Keokuk, a daguerreotype by Thomas Easterly',0,1848,null],
 [/black hawk/i,'art/p_blackhawk.jpg','Black Hawk, by George Catlin (Smithsonian American Art Museum)',0,1838,null],
 [/\bmilnes\b/i,'art/p_milnes.jpg','Robert Shore Milnes, by George Romney',0,1837,null],
 [/\bwetherall\b/i,'art/p_wetherall.jpg','George Augustus Wetherall, a period engraving',0,1868,null],
 [/\bmacnab\b/i,'art/p_macnab.jpg','Allan MacNab, a portrait in the House of Commons collection',0,1862,null],
 [/^(sir )?(francis )?(bond )?head$/i,'art/p_head.jpg','Francis Bond Head, a period engraving',1835,1838,null,['gb']],
 [/\bcolborne\b/i,'art/p_colborne.jpg','John Colborne, a period portrait',0,1863,null],
 [/salaberry/i,'art/p_salaberry.jpg','Charles-Michel de Salaberry, a period portrait',0,1829,null],
 [/\bsheaffe\b/i,'art/p_sheaffe.jpg','Roger Hale Sheaffe, by Mather Brown, about 1790',0,1851,null],
 [/\bdix\b/i,'art/p_dix.jpg','John A. Dix, a daguerreotype',1830,1879,null],
 [/\bbutler\b/i,'art/p_butler.jpg','Benjamin Butler, a Brady-Handy photograph',1850,1893,null]];
function realPortrait(name,size,yr,f){const n=String(name||'');if(/envoy\|/.test(n))return null;const y=yr||(st&&st.year)||1812,b=f&&F[f]?BLOC(f):null;
 const r=REALP.find(([re,,,from,until,side,fs])=>re.test(n)&&y>=from&&y<=until&&(!side||!b||b===side)&&(!fs||!f||fs.includes(f)));if(!r)return null;const id='rp'+(hashN(n)%99999);
 return`<svg viewBox="0 0 100 120" width="${size}" height="${size*1.2}" role="img" aria-label="Portrait of ${esc(n)}" style="display:block"><title>${esc(r[2])}</title><defs><clipPath id="${id}"><ellipse cx="50" cy="60" rx="46" ry="56"/></clipPath></defs><ellipse cx="50" cy="60" rx="46" ry="56" fill="#ece3cc"/><image href="${r[1]}" x="0" y="0" width="100" height="120" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/><ellipse cx="50" cy="60" rx="46" ry="56" fill="none" stroke="#3a2a1c" stroke-width="2"/></svg>`}
function portrait(name,f,size,yr){{const rp=realPortrait(name,size,yr,f);if(rp)return rp}const R=(()=>{let x=hashN(name+'|'+f)||1;return()=>((x=Math.imul(x^x>>>15,2246822507)^Math.imul(x^x>>>13,3266489909))>>>0)/4294967296})();
 const tr=F[f]?F[f].troops:'us',ink='#3a2a1c',y=yr||(st&&st.year)||1812,ind=tr==='ind',csa=f==='csa';
 const fw=30+R()*8,fh=40+R()*6,cx=50,cy=54,age=R(),jaw=R(),bald=R()<.25+age*.2,hairC=age>.7?'#8a8070':'#4a3a2a';
 const coat=ind?['#6a4a32','#3c4a5a','#6a2e2a'][Math.floor(R()*3)]:csa?'#7a7a72':f==='pat'?'#4a5a6a':f==='fen'?'#2f5a3a':tr==='gb'?'#9a2a2a':'#2a3a5c',trim=ind?'#c8b48a':csa?'#c8b070':'#d8c070';
 const beard=y>=1850?R()<.55:R()<.08,mous=beard||R()<(y>=1840?.5:.15),side=!beard&&R()<(y<1840?.6:.3);
 const id='p'+(hashN(name)%99999);let s=`<svg viewBox="0 0 100 120" width="${size}" height="${size*1.2}" role="img" aria-label="Portrait of ${esc(name)}" style="display:block">
 <defs><pattern id="${id}h" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(${30+R()*20})"><line x1="0" y1="0" x2="0" y2="3" stroke="${ink}" stroke-width=".7" opacity=".55"/></pattern>
 <clipPath id="${id}c"><ellipse cx="50" cy="60" rx="46" ry="56"/></clipPath></defs>
 <ellipse cx="50" cy="60" rx="46" ry="56" fill="#ece3cc"/><g clip-path="url(#${id}c)">
 <rect x="0" y="0" width="100" height="120" fill="url(#${id}h)" opacity=".35"/>`;
 /* shoulders and coat */
 s+=`<path d="M4 120 C8 92 26 86 50 84 C74 86 92 92 96 120Z" fill="${coat}"/><path d="M4 120 C8 92 26 86 50 84 C74 86 92 92 96 120Z" fill="url(#${id}h)" opacity=".6"/>`;
 if(ind){s+=`<path d="M40 86 L50 100 L60 86" fill="none" stroke="${trim}" stroke-width="2"/><path d="M38 94 Q50 104 62 94" fill="none" stroke="#c9c9c0" stroke-width="3"/>`}
 else{s+=`<path d="M38 84 L50 98 L62 84 L58 80 L50 88 L42 80Z" fill="${csa?'#5a5a52':'#1d1d1d'}"/><rect x="14" y="88" width="18" height="7" rx="3" fill="${trim}"/><rect x="68" y="88" width="18" height="7" rx="3" fill="${trim}"/>`;for(let i=0;i<3;i++)s+=`<circle cx="50" cy="${103+i*7}" r="1.6" fill="${trim}"/>`}
 /* neck, face */
 s+=`<rect x="${cx-9}" y="${cy+fh*.35}" width="18" height="16" fill="#e6d6b8"/><rect x="${cx-9}" y="${cy+fh*.35}" width="18" height="16" fill="url(#${id}h)" opacity=".5"/>`;
 s+=`<ellipse cx="${cx-fw/2}" cy="${cy+1}" rx="3.2" ry="5.5" fill="#e3d2b0" stroke="${ink}" stroke-width=".8"/><ellipse cx="${cx+fw/2}" cy="${cy+1}" rx="3.2" ry="5.5" fill="#d8c4a0" stroke="${ink}" stroke-width=".8"/>`;
 s+=`<ellipse cx="${cx}" cy="${cy}" rx="${fw/2}" ry="${fh/2}" fill="#ecdcbc" stroke="${ink}" stroke-width="1.1"/>`;
 s+=`<path d="M${cx+fw*.12} ${cy-fh*.47} Q${cx+fw*.62} ${cy} ${cx+fw*.12} ${cy+fh*.49} Q${cx+fw*.36} ${cy} ${cx+fw*.12} ${cy-fh*.47}Z" fill="url(#${id}h)"/><path d="M${cx-fw*.1} ${cy+fh*.3} Q${cx} ${cy+fh*.5} ${cx+fw*.2} ${cy+fh*.38}" fill="none" stroke="${ink}" stroke-width=".5" opacity=".6"/>`;
 /* hair or headwrap */
 if(ind){s+=`<path d="M${cx-fw*.56} ${cy-fh*.12} Q${cx-fw*.5} ${cy-fh*.75} ${cx} ${cy-fh*.72} Q${cx+fw*.5} ${cy-fh*.75} ${cx+fw*.56} ${cy-fh*.12} Q${cx} ${cy-fh*.38} ${cx-fw*.56} ${cy-fh*.12}Z" fill="${['#a8432e','#3a5a7a','#c8b48a'][Math.floor(R()*3)]}" stroke="${ink}" stroke-width=".9"/><path d="M${cx-fw*.5} ${cy-fh*.3} Q${cx} ${cy-fh*.5} ${cx+fw*.5} ${cy-fh*.3}" fill="none" stroke="${ink}" stroke-width=".6"/>`;
  s+=`<path d="M${cx-fw*.5} ${cy-fh*.1} Q${cx-fw*.62} ${cy+fh*.3} ${cx-fw*.45} ${cy+fh*.55}" fill="none" stroke="#2a221a" stroke-width="3"/><path d="M${cx+fw*.5} ${cy-fh*.1} Q${cx+fw*.62} ${cy+fh*.3} ${cx+fw*.45} ${cy+fh*.55}" fill="none" stroke="#2a221a" stroke-width="3"/>`}
 else if(!bald||R()<.6){const top=bald?.42:.56+R()*.08,part=R()<.5?-1:1;s+=`<path d="M${cx-fw*.53} ${cy-fh*.12} Q${cx-fw*.58} ${cy-fh*top-5} ${cx} ${cy-fh*top-4} Q${cx+fw*.6} ${cy-fh*top-5} ${cx+fw*.53} ${cy-fh*.12} Q${cx+fw*.42} ${cy-fh*.42} ${cx+part*fw*.12} ${cy-fh*.46} Q${cx-fw*.38} ${cy-fh*.42} ${cx-fw*.53} ${cy-fh*.12}Z" fill="${hairC}"/><path d="M${cx-fw*.5} ${cy-fh*.1} Q${cx-fw*.2} ${cy-fh*.5} ${cx+fw*.45} ${cy-fh*.12}" fill="none" stroke="${ink}" stroke-width=".5" opacity=".6"/>`}
 /* eyes, brows, nose, mouth */
 const ey=cy-fh*.06,ex=fw*.2;s+=`<path d="M${cx-ex-4} ${ey-4} q4 -2 8 0 M${cx+ex-4} ${ey-4} q4 -2 8 0" stroke="${hairC}" stroke-width="1.6" fill="none"/><path d="M${cx-ex-3} ${ey} q3 -2 6 0 M${cx+ex-3} ${ey} q3 -2 6 0" stroke="${ink}" stroke-width=".9" fill="none"/><ellipse cx="${cx-ex}" cy="${ey+.6}" rx="2.6" ry="1.3" fill="#f6efe0"/><ellipse cx="${cx+ex}" cy="${ey+.6}" rx="2.6" ry="1.3" fill="#f6efe0"/><circle cx="${cx-ex+.3}" cy="${ey+.6}" r="1.1" fill="${ink}"/><circle cx="${cx+ex+.3}" cy="${ey+.6}" r="1.1" fill="${ink}"/>`;
 s+=`<path d="M${cx} ${ey+2} L${cx+2+R()*2} ${cy+fh*.18} L${cx-2} ${cy+fh*.2}" stroke="${ink}" stroke-width=".9" fill="none"/>`;
 if(age>.5)s+=`<path d="M${cx-ex-6} ${ey+5} q2 3 0 6 M${cx+ex+6} ${ey+5} q-2 3 0 6 M${cx-8} ${cy-fh*.36} q8 -2 16 0" stroke="${ink}" stroke-width=".5" fill="none" opacity=".7"/>`;
 const my=cy+fh*.3;if(beard)s+=`<path d="M${cx-fw*.48} ${cy+fh*.05} Q${cx-fw*.45} ${cy+fh*.6+jaw*6} ${cx} ${cy+fh*.62+jaw*8} Q${cx+fw*.45} ${cy+fh*.6+jaw*6} ${cx+fw*.48} ${cy+fh*.05} Q${cx} ${cy+fh*.42} ${cx-fw*.48} ${cy+fh*.05}Z" fill="${hairC}"/>`;
 else if(side)s+=`<path d="M${cx-fw*.5} ${cy-fh*.05} L${cx-fw*.46} ${cy+fh*.28} L${cx-fw*.36} ${cy+fh*.22} L${cx-fw*.4} ${cy-fh*.05}Z M${cx+fw*.5} ${cy-fh*.05} L${cx+fw*.46} ${cy+fh*.28} L${cx+fw*.36} ${cy+fh*.22} L${cx+fw*.4} ${cy-fh*.05}Z" fill="${hairC}"/>`;
 if(mous)s+=`<path d="M${cx-8} ${my-1} Q${cx} ${my-5} ${cx+8} ${my-1} Q${cx} ${my-2} ${cx-8} ${my-1}Z" fill="${hairC}"/>`;
 s+=`<path d="M${cx-5} ${my+1} q5 ${1+R()} 10 0" stroke="${ink}" stroke-width=".9" fill="none"/>`;
 s+=`</g><ellipse cx="50" cy="60" rx="46" ry="56" fill="none" stroke="#8a6a3a" stroke-width="2.5"/><ellipse cx="50" cy="60" rx="43" ry="53" fill="none" stroke="#8a6a3a" stroke-width=".6"/></svg>`;return s}
/* the record of a general's battles */
function careerAdd(a,won,sid,k){const g=gen(a);g.car=g.car||[];g.car.push({y:st.year,s:st.season,at:sid,w:won?1:0,k:k||''});if(g.car.length>40)g.car.shift()}
function careerLine(g){const c=g.car||[],w=c.filter(x=>x.w).length;return c.length?`${c.length} battle${c.length>1?'s':''}, ${w} won`:'No battles yet'}
function retireGen(a,why){/* keep a fallen or retired general's record for the end of the campaign */const g=gen(a);st.gone=st.gone||[];st.gone.push({n:a.n,f:a.f,rk:g.rk,tr:g.tr.slice(),car:(g.car||[]).slice(-20),why,y:st.year});if(st.gone.length>60)st.gone.shift()}
/* candidates for a new command */
const GEN_COST=[120,240,420];
function usedNames(){return new Set([...st.armies.map(x=>x.n),...(st.gone||[]).map(x=>x.n)])}
function candidates(f,n,free){const names=(GENS[f]||GENS[F[f].troops==='ind'?'conf':F[f].troops]||['Colonel']).slice(),used=usedNames(),pool=names.filter(x=>!used.has(x));
 while(pool.length<n)pool.push(names[(st.nid+pool.length)%names.length]+' '+['II','III','IV','V'][pool.length%4]);
 const T=['steady','aggr','milit','gunner','marcher','forager','engineer','raider','beloved'];const out=[];
 for(let i=0;i<n;i++){const rk=free?Math.min(1,i):i,tr=[];const pick=()=>{const t=T[Math.floor(Math.random()*T.length)];if(!tr.includes(t)&&!(t==='beloved'&&rk<2))tr.push(t)};
  if(rk>=1)pick();if(rk>=2)pick();if(rk===0&&Math.random()<.5)pick();
  out.push({n:pool[i],rk,tr,xp:XPR[rk],c:free?0:GEN_COST[rk]})}return out}
function candHTML(f,cs){return`<div style="display:grid;grid-template-columns:repeat(${cs.length},1fr);gap:10px;margin:8px 0">${cs.map(c=>`<div style="text-align:center">${portrait(c.n,f,64)}<b style="display:block;margin-top:4px">${esc((RANKS[F[f].troops]||RANKS.us)[c.rk])} ${esc(c.n)}</b><span class="mut" style="font-size:12px">${c.tr.map(t=>esc(TRAITS[t].n)).join(', ')||'no reputation yet'}${c.c?` · ${c.c} gold`:''}</span></div>`).join('')}</div>`}
const armyCap=f=>Math.max(3,Math.floor((countProv()[f]||0)/5)+2);
function canAppoint(f,sid){const s=SI[sid];if(!s||st.own[sid]!==f)return'Only in your own towns.';if(armyAt(sid).some(b=>hostile(b.f,f)))return'Not with the enemy here.';
 if(st.armies.filter(a=>a.f===f).length>=armyCap(f))return`You can field ${armyCap(f)} armies; hold more regions to raise more.`;if(st.fac[f].gold<GEN_COST[0])return`Needs ${GEN_COST[0]} gold.`;return''}
async function appointGeneral(f,sid){const why=canAppoint(f,sid);if(why)return false;const cs=candidates(f,3,false),g=st.fac[f].gold;
 const k=await ask('Appoint a general',`<p>Three officers seek a command at ${esc(SI[sid].n)}. The new army forms around a company of local troops.</p>${candHTML(f,cs)}`,[...cs.map((c,i)=>[String(i),`${c.n}`,`${c.c} gold${g<c.c?' (not enough)':''}`]),['no','Not now','']]);
 const c=cs[+k];if(!c||st.fac[f].gold<c.c)return false;st.fac[f].gold-=c.c;
 const tr=F[f].troops,ut=SI[sid].k==='native'||tr==='ind'?'war':tr==='gb'?'can':'mil';
 const a={id:st.nid++,f,n:c.n,title:'New command',at:sid,from:sid,u:[{t:ut,n:ut==='war'?'Warriors':ut==='can'?'Militia':'Volunteers',s:1,v:0}],mp:0,path:[],g:{xp:c.xp,rk:c.rk,tr:c.tr.slice(),w:0,y0:st.year,car:[]}};st.armies.push(a);
 say(`${(RANKS[tr]||RANKS.us)[c.rk]} ${c.n} takes command of a new army at ${SI[sid].n}.`,f);sel=a;selS=null;return true}
async function chooseSuccessor(a,old,why){/* the player picks who takes over */const cs=candidates(a.f,3,true);
 const k=await ask(`${why==='fallen'?old+' has fallen':'A new commander'}`,`<p>${why==='fallen'?`${esc(old)} is gone. Who takes command of the army at ${esc(SI[a.at].n)}?`:`Who replaces ${esc(old)} at the head of the army at ${esc(SI[a.at].n)}?`}</p>${candHTML(a.f,cs)}`,cs.map((c,i)=>[String(i),c.n,c.tr.map(t=>TRAITS[t].n).join(', ')||'No reputation yet']));
 const c=cs[+k]||cs[0];a.n=c.n;a.g={xp:c.xp,rk:c.rk,tr:c.tr.slice(),w:0,y0:st.year,car:[]};say(`${a.n} takes command.`,a.f)}
async function replaceGeneral(a){if(st.fac[a.f].gold<60)return false;st.fac[a.f].gold-=60;const old=a.n;retireGen(a,'replaced');await chooseSuccessor(a,old,'replaced');return true}
function showCareer(a){const g=gen(a),c=(g.car||[]).slice().reverse();
 return ask(`${rankN(a)} ${a.n}`,`<div class="chr"><div class="chrp">${portrait(a.n,a.f,120)}<span class="chrs" aria-label="Rank ${g.rk+1}">${'★'.repeat(Math.min(5,g.rk+1))}<i>${'★'.repeat(Math.max(0,5-Math.min(5,g.rk+1)))}</i></span><span class="chrf" style="background:${F[a.f].col}">${esc(F[a.f].short)}</span></div>
  <div class="chrx"><p style="margin-top:0">${esc(F[a.f].name)}. In command since ${g.y0||st.year}. ${careerLine(g)}.${g.xp!=null&&XPR[g.rk+1]?` Experience ${g.xp} of ${XPR[g.rk+1]} for the next rank.`:''}</p>
  <h3>Reputation</h3><div class="chrt">${g.tr.map(t=>`<div class="chrti${BADTR.has(t)?' bad':''}"><b>${esc(TRAITS[t].n)}</b><span>${esc(TRAITS[t].d)}</span></div>`).join('')||'<span class="mut">No reputation yet.</span>'}</div>
  ${typeof folChips==='function'?(x=>x?`<h3>Followers</h3><div class="chrfol">${x}</div>`:'')(folChips(a,false)):''}</div></div>
  ${c.length?`<h3>Battles</h3><table class="lst">${c.map(x=>`<tr><td style="padding:2px 6px">${SEAS[x.s]} ${x.y}</td><td style="padding:2px 6px">${esc(SI[x.at]?SI[x.at].n:x.at)}</td><td class="${x.w?'won':'lost'}" style="padding:2px 6px">${x.w?(x.k?RATE[x.k].w:'Victory'):(x.k?RATE[x.k].l[0].toUpperCase()+RATE[x.k].l.slice(1):'Defeat')}</td></tr>`).join('')}</table>`:''}`,[['ok','Close','']],'ppr car')}
/* ---------------- a general's staff, and the names he earns on campaign (Medieval II's retinue and traits) ----------------
Followers join a general's staff through what he does: a victory brings an aide or a band, a long stay in a town a surgeon
or a quartermaster, hard country a guide or scouts, a siege an engineer officer. Each helps in its own way; a general keeps up
to four, and some stay with the army when he falls. Generals also earn more traits on campaign, good and bad: a hero's name
after a victory against the odds, a stubborn defender's after holding a town, idleness after long seasons in quarters at war,
timidity after defeats he should have won, a plunderer's name after raiding. */
const FOLLOW={
 aide:{n:'Aide-de-camp',d:'Carries his orders fast: +4% in battle, and the general gains experience half again as quickly.',att:.04,def:.04},
 band:{n:'Regimental band',d:'Drums and fifes lift the men: +3 morale and +2% in the attack.',mo:3,att:.02},
 chaplain:{n:'Chaplain',d:'Keeps the men steady: +3 morale, and a town of his own people where the army stands is calmer (unrest −1 a season).',mo:3},
 surgeon:{n:'Army surgeon',d:'Saves the wounded: the army regains 4% of its strength each season it rests in a friendly town, and the general recovers from wounds sooner.'},
 qm:{n:'Quartermaster',d:'Keeps the wagons rolling: the army costs 10% less pay, and loses half as many men out of supply.',eff:'forager'},
 sutler:{n:'Sutler',d:'Sells the men what the army does not issue: +2 morale, but the army costs 5% more pay.',mo:2},
 sapper:{n:'Engineer officer',d:'Knows his trade: sieges go faster and walls are breached sooner.',eff:'engineer'},
 guide:{n:'Local guide',d:'Knows the country: woods, hills and marsh slow the army a third less.'},
 surveyor:{n:'Surveyor',d:'Maps the roads ahead: the army marches 10% farther each season.'},
 scouts:{n:'Scouts',d:'Find the enemy first: the army sees half again as far, and is harder to catch in an ambush.'},
 interp:{n:'Interpreter',d:'Speaks the languages of the country: an Indigenous town where the army stands or which it holds is calmer (unrest −2 a season).'}};
const FOMAX=4,TRMAX=4,BADTR=new Set(['drink','cautious','timid','idle','plunder']);
Object.assign(TRAITS,{
 hero:{n:'Hero',d:'Won the battle no one thought could be won (+5 morale, +4% in battle).',att:.04,def:.04,mo:5},
 stubborn:{n:'Stubborn defender',d:'Will not give up a town (+10% defending inside a town or fort).',dtown:.1},
 scarred:{n:'Scarred',d:'Came back from his wounds and fears nothing now (+3% in battle).',att:.03,def:.03},
 timid:{n:'Timid',d:'Lost battles he should have won, and it shows (−6% attacking).',att:-.06},
 idle:{n:'Idle',d:'Grown comfortable in quarters while the war went on (−4% in battle, marches 10% less). A victory cures it.',att:-.04,def:-.04},
 plunder:{n:'Plunderer',d:'Takes what he can: raids bring a quarter more, but a town he stands in grows restless (unrest +1.5 a season).'}});
const folOf=a=>(a&&a.g&&a.g.fo)||[];
const hasF=(a,k)=>folOf(a).includes(k);
const folEff=(a,t)=>folOf(a).some(k=>FOLLOW[k].eff===t);
const folMo=a=>folOf(a).reduce((t,k)=>t+(FOLLOW[k].mo||0),0)+gen(a).tr.reduce((t,k)=>t+(TRAITS[k].mo&&k!=='beloved'?TRAITS[k].mo:0),0);
const payMul=a=>(hasF(a,'qm')?.9:1)*(hasF(a,'sutler')?1.05:1);
function addFollower(a,k,why){const g=gen(a);g.fo=g.fo||[];if(g.fo.length>=FOMAX||g.fo.includes(k)||!FOLLOW[k])return false;g.fo.push(k);
 say(`${why?why+' ':''}${/^[AEIOU]/.test(FOLLOW[k].n)?'An':'A'} ${FOLLOW[k].n.toLowerCase()} joins ${a.n}'s staff.`,a.f);return true}
function addTrait(a,k,why){const g=gen(a);if(g.tr.includes(k)||g.tr.length>=TRMAX&&!BADTR.has(k))return false;if(g.tr.length>=TRMAX+1)return false;
 if(k==='timid'&&(g.tr.includes('aggr')||g.tr.includes('hero')))return false;g.tr.push(k);say(`${a.n} earns a name: ${TRAITS[k].n.toLowerCase()}${why?' '+why:''}.`,a.f);return true}
const pick=L=>L[Math.floor(Math.random()*L.length)];
function folAfterBattle(a,won,ctx){/* called for each general after a battle */const g=gen(a);g.idleT=0;
 if(won&&g.tr.includes('idle')){g.tr=g.tr.filter(t=>t!=='idle');say(`${a.n} has shaken off his idleness.`,a.f)}
 if(won&&ctx.odds!=null&&ctx.odds<.45&&Math.random()<.5)addTrait(a,'hero','after the victory at '+SI[ctx.sid].n);
 if(won&&ctx.att!==a&&ctx.atTown&&Math.random()<.25)addTrait(a,'stubborn');
 if(!won&&ctx.odds!=null&&ctx.odds>1.3&&Math.random()<.2)addTrait(a,'timid');
 if(won&&Math.random()<.22)addFollower(a,pick(['aide','band','chaplain','aide']),'After the victory,');
 if(won&&ctx.fort&&ctx.att===a&&Math.random()<.35)addFollower(a,'sapper');
 if(!won&&Math.random()<.12)addFollower(a,'surgeon')}
function folTurn(){/* each season: followers join on campaign; idleness grows in quarters at war; wounds heal sooner with a surgeon */
 for(const a of st.armies){if(!a.g||!F[a.f])continue;const g=a.g,f=a.f,s=SI[a.at],town=!inField(a)&&st.own[a.at]===f,ind=F[f].troops==='ind';
  if(g.w&&hasF(a,'surgeon')&&Math.random()<.5)g.w=Math.max(0,g.w-1);
  if(town&&atWar(f)){g.idleT=(g.idleT||0)+1;if(g.idleT>=8&&Math.random()<.18)addTrait(a,'idle','after long seasons in quarters')}else if(!atWar(f))g.idleT=0;
  if((g.fo||[]).length>=FOMAX)continue;const r=Math.random();
  if(town&&lvOf(a.at)>=2&&r<.035)addFollower(a,pick(['surgeon','qm','chaplain','sutler',...(lvOf(a.at)>=3?['band','aide']:[])]),`At ${s.n},`);
  else if(inField(a)&&r<.03)addFollower(a,pick(['guide','scouts','surveyor','guide']),'On the march,');
  else if(!ind&&r<.04&&(ppl(homeOf(a.at))==='ind'||a.u.some(u=>u.t==='war')))addFollower(a,'interp')}}
function folSuccession(a,old){/* when a general falls, some of his staff stay with the army */if(!old||!old.fo)return;const g=gen(a);g.fo=old.fo.filter(()=>Math.random()<.5).slice(0,FOMAX)}
function folChips(a,mine){const g=gen(a);return(g.fo||[]).map(k=>`<span title="${esc(FOLLOW[k].d)}" style="font-size:12px;padding:1px 7px;border-radius:9px;background:#2a3340;border:1px solid #4a5468;cursor:help">${esc(FOLLOW[k].n)}${mine?` <button data-fdis="${k}" title="Send him away" style="border:0;background:none;color:#b9b2a0;cursor:pointer;padding:0 0 0 2px">×</button>`:''}</span>`).join('')}

/* ---------- unrest: a captured town does not love its new masters ---------- */
const homeOf=sid=>(st.home&&st.home[sid])||st.own[sid];
const ppl=f=>!f?'none':F[f].troops==='ind'?'ind':BLOC(f)||f;
const kin=(sid,f)=>{const h=homeOf(sid);return h===f||allied(h,f)&&ppl(h)===ppl(f)||ppl(h)===ppl(f)&&ppl(f)!=='none'};
const unr=sid=>(st.unrest&&st.unrest[sid])||0;
const unrF=sid=>1-.7*unr(sid)/100;
function setUnrest(sid,f,how){st.unrest=st.unrest||{};st.hy=st.hy||{};st.hy[sid]=st.year;st.ht=st.ht||{};st.ht[sid]=st.turn;const s=SI[sid];
 if(kin(sid,f)){st.unrest[sid]=how==='capture'?10:0;return}
 let u=how==='capture'?55:how==='treaty'?25:40;if(ppl(homeOf(sid))==='ind'&&F[f].troops!=='ind')u+=15;if(s.k==='city')u+=10;st.unrest[sid]=Math.min(95,u)}
/* a great realm finds its conquests harder to hold: beyond 25 regions, occupied towns grow restless faster */
const overreach=(o,n)=>Math.max(0,((n||countProv())[o]||0)-25)*.06;
function unrestTurn(T){st.unrest=st.unrest||{};st.hy=st.hy||{};st.home=st.home||{...st.own};const cache={n:countProv(),cap:{}};for(const f in F)if(alive(f))cache.cap[f]=seatOf(f);
 for(const s of D.S){const sid=s.id,o=st.own[sid];if(!o||o==='free'){delete st.unrest[sid];continue}let u=unr(sid);
  /* after long, quiet rule the town comes to think of itself as the owner's */
  if(!kin(sid,o)&&st.hy[sid]!=null&&st.year-st.hy[sid]>=15&&u<25){st.home[sid]=o}
  const d=orderParts(sid,cache).d;if(!u&&d<=0)continue;const h=homeOf(sid),held=armyAt(sid).filter(a=>allied(a.f,o));
  u=clamp(u+d*T,0,100);st.unrest[sid]=Math.round(u);
  if(u>=70&&!held.length&&!st.siege[sid]&&Math.random()<Math.min(.6,(u-65)/100*T)){
   const to=alive(h)&&h!==o&&hostile(h,o)?h:'free';const was=o;st.own[sid]=to;st.ht=st.ht||{};st.ht[sid]=st.turn;st.gar[sid]=Math.round(garBase(s)*.4);st.unrest[sid]=15;st.hy[sid]=st.year;dirtyOver=true;refresh();
   const v=/s$/.test(s.n)?'rise':'rises';say(`${s.n} ${v} against the ${F[was].short}${to==='free'?' and declares itself free':` and goes back to the ${F[to].short}`}.`,was);if(to!=='free')say(`${s.n} ${v} and returns to us.`,to);addGrudge(was,to,1)}}}
/* towns grow: see 09b_settle.js (population and levels) */
const growNeed=()=>null;
/* ---------------- settlements, in the manner of Medieval II ----------------
Every settlement has a population that grows each season. Farms, churches, inns, roads and markets, peace, settlers arriving and
low taxes make it grow; war, unrest, high taxes and crowding slow it. When enough people live there, building the next level of the
core building (the town hall, or the council fire in an Indigenous town) raises the settlement a level: village, town, large town,
city, large city. Each level lets every other building chain rise higher. Forts rise by their defences instead: wooden, earthwork,
stone. Twelve building chains, a queue of up to four buildings in each settlement, a tax rate for each, and public order worked out
from parts the player can read. */
const STYPE=s=>s.k==='native'?'ind':s.k==='naval'?'naval':/^fort_/.test(s.k)?'fort':'civ';
const LVN={civ:['Village','Town','Large town','City','Large city'],ind:['Camp','Village','Town'],fort:['Wooden fort','Earthwork fort','Stone fort'],naval:['Naval yard']};
const POPT={civ:[0,1500,5000,15000,40000],ind:[0,600,2000]};/* people needed for each level */
const POP0={civ:[700,2600,7000,19000,46000],ind:[320,1000,2600],fort:[220,380,600],naval:[3200]};/* a typical settlement of each level */
const LVKIND=['village','town','town','city','city'],LVT=[1,1,2,2,3],FORTK=['fort_wood','fort_earth','fort_stone'];
const QMAX=4;
const BLD={
 hall:{n:'Town hall',lv:['Village green','Town hall','Courthouse','City hall','Capitol'],lvi:['Camp fire','Council fire','Great council fire'],d:'The heart of the settlement. Each level raises it to the next size once enough people live here, and lets every other building rise higher.',c:[0,150,320,620,1000],t:[0,2,2,3,3]},
 def:{n:'Defences',lv:['Stockade','Blockhouse','Earthwork fort','Masonry fort'],lvi:['Palisade','Fortified town'],lvf:['Wooden fort','Earthwork fort','Stone fort'],d:'Walls an enemy must besiege or storm. Stronger works hold out longer, add to the garrison and are harder to storm.',df:'The fort itself. Each level rebuilds it stronger: it holds out longer, keeps a bigger garrison and allows more buildings.',c:[90,220,420,700],t:[1,2,2,3]},
 farm:{n:'Farms',lv:['Clearings','Mixed farms','Improved farms','Model farms'],lvi:['Gardens','Cornfields','Fields and orchards'],d:'Each level: growth +0.12% a season, recruits +20%, income +8%.',c:[60,130,240,400]},
 road:{n:'Roads',lv:['Cart tracks','Turnpike','Plank roads','Macadam roads'],d:'Each level: armies cross this district 12% faster, income +5%, growth +0.05% a season.',c:[60,140,260,420]},
 mkt:{n:'Markets',lv:['Trading post','Market','Exchange','Bank'],lvi:['Trading post','Trade house'],d:'Each level: income +30%, growth +0.04% a season.',c:[80,170,320,500]},
 port:{n:'Docks',lv:['Landing','Wharf','Shipyard','Docks'],d:'Only beside a lake or river. Each level: income +12%, and blockades cost less. A shipyard can build warships for the lake.',c:[90,200,380,550]},
 church:{n:'Churches and schools',lv:['Meeting house','Church','Academy','College'],lvi:['Medicine lodge','Great lodge'],d:'Each level: unrest −1.2 a season (half that among a conquered people), growth +0.06% a season. An academy adds half a point of research, a college a point and a half.',c:[70,160,300,520]},
 inn:{n:'Taverns and inns',lv:['Tavern','Inn','Hotel'],d:'Each level: income +8%, growth +0.05% a season.',c:[60,150,300]},
 bar:{n:'Military',lv:['Muster ground','Depot','Barracks','Garrison'],lvi:['Council house','Horse herds','War lodge'],d:'Each level unlocks better troops, one more company in training at once and more companies ready to raise.',c:[50,140,300,480]},
 art:{n:'Artillery',lv:['Gun park','Arsenal','Foundry'],d:'Guns are raised only where there is a gun park. Horse artillery, siege trains and Gatlings need an arsenal.',c:[90,220,420]},
 stab:{n:'Stables',lv:['Horse lines','Stables','Remount depot'],d:'Horsemen are raised only where there are horse lines. Each level adds horsemen ready to raise.',c:[70,170,320]},
 wks:{n:'Mills and works',lv:['Mill','Ironworks','Factory'],lvi:['Smithy'],d:'Each level: +0.6 research, income +5%.',c:[100,230,420]}};
const CHAINS=['hall','def','farm','road','mkt','port','church','inn','bar','art','stab','wks'];
/* how high each chain may rise at each level of the settlement */
const GATE={civ:{hall:[1,2,3,4,5],def:[1,1,2,3,4],farm:[2,3,3,4,4],road:[1,2,3,3,4],mkt:[1,2,3,4,4],port:[1,2,3,4,4],church:[1,2,2,3,4],inn:[1,1,2,3,3],bar:[1,2,3,3,4],art:[0,1,2,3,3],stab:[1,1,2,3,3],wks:[1,1,2,3,3]},
 ind:{hall:[1,2,3],def:[1,1,2],farm:[2,3,3],mkt:[1,1,2],church:[1,1,2],bar:[2,3,3],wks:[0,1,1]},
 fort:{def:[2,3,3],farm:[1,1,1],road:[1,1,2],mkt:[1,1,1],port:[1,1,1],church:[1,1,1],inn:[1,1,1],bar:[2,3,4],art:[1,2,3],stab:[1,2,2],wks:[1,1,2]}};
const TAXN=['Low','Normal','High','Very high'],TAXI=[.75,1,1.25,1.5],TAXG=[.0015,0,-.0015,-.003],TAXO=[-1.5,0,2.5,5.5];
const bl=(sid,b)=>(st.bld&&st.bld[sid]&&st.bld[sid][b])||0;
const waterside=sid=>!!(LAKE_OF[sid]&&LAKE_OF[sid].length);
function lvGuess(s){const ty=STYPE(s);if(ty==='civ')return s.k==='village'?1:s.k==='town'?(s.t>=2?3:2):(s.t>=3?5:4);if(ty==='ind')return s.t>=2?3:2;if(ty==='fort')return FORTK.indexOf(s.k)+1;return 1}
const lvOf=sid=>(st.lv&&st.lv[sid])||lvGuess(SI[sid]);
const lvName=sid=>{const L=LVN[STYPE(SI[sid])];return L[Math.min(L.length,lvOf(sid))-1]};
const popRef=s=>{const P=POP0[STYPE(s)];return P[Math.min(P.length,lvOf(s.id))-1]};
const popOf=sid=>(st.pop&&st.pop[sid])||popRef(SI[sid]);
const popF=s=>clamp(Math.sqrt(popOf(s.id)/popRef(s)),.6,1.7);
const taxOf=sid=>(st.tax&&st.tax[sid]!=null)?st.tax[sid]:1;
const qOf=sid=>st.bq.filter(q=>q.sid===sid);
function qLv(sid,b){/* the level a chain will have once the queue here is done */let v=bl(sid,b);for(const q of st.bq)if(q.sid===sid&&q.b===b)v=Math.max(v,q.lv);return v}
function gateLv(sid,withQ){const ty=STYPE(SI[sid]);if(ty==='naval')return 3;return withQ?Math.max(lvOf(sid),ty==='fort'?qLv(sid,'def'):qLv(sid,'hall')):lvOf(sid)}
function bcap(sid,b,withQ){/* the highest level chain b may reach here now */const s=SI[sid],ty=STYPE(s),T=GATE[ty==='naval'?'civ':ty];if(ty==='naval'&&b==='hall')return 0;const row=T[b];if(!row)return 0;
 if(b==='port'&&!waterside(sid))return 0;return row[Math.min(row.length,gateLv(sid,withQ))-1]}
function bmax(s,b){/* the highest it can ever reach in this kind of settlement */const ty=STYPE(s),T=GATE[ty==='naval'?'civ':ty];if(ty==='naval'&&b==='hall')return 0;const row=T[b];if(!row)return 0;if(b==='port'&&!waterside(s.id))return 0;
 return Math.min(Math.max(...row),(BLD[b].c||[]).length)}
function bName(f,b,lv,sid){const B=BLD[b];if(!lv)return B.n;const ty=sid?STYPE(SI[sid]):null;if(b==='def'&&ty==='fort')return B.lvf[lv-1];
 const ind=ty?ty==='ind'||b==='bar'&&F[f]&&F[f].troops==='ind':F[f]&&F[f].troops==='ind';const L=(ind&&B.lvi)||B.lv;return L[Math.min(L.length,lv)-1]}
const holdOf=sid=>{const s=SI[sid],d=bl(sid,'def'),ty=STYPE(s);return Math.max(HOLD[s.k]||0,ty==='ind'?d:ty==='fort'?0:[0,1,1,2,3][d]||0)};
function fortKindOf(sid){const s=SI[sid],ty=STYPE(s),d=bl(sid,'def');if(ty==='fort')return s.k;if(!d)return HOLD[s.k]&&s.k!=='city'?s.k:null;return ty==='ind'?FORTK[Math.min(1,d-1)]:['fort_wood','fort_wood','fort_earth','fort_stone'][d-1]}
function buildCost(sid,b){const lv=qLv(sid,b)+1;return Math.round((BLD[b].c[lv-1]||9999)*nat(st.own[sid],'bldC',1))}
const buildTime=(b,lv)=>(BLD[b].t&&BLD[b].t[lv-1])||[1,1,2,2,3][lv-1]||3;
function canBuild(f,sid,b){const s=SI[sid];if(st.own[sid]!==f)return 'Not yours';if(st.siege[sid])return 'Under siege';const mx=bmax(s,b);if(!mx)return b==='port'?'Not beside navigable water':`Not possible in a ${lvName(sid).toLowerCase()}`;
 const lv=qLv(sid,b);if(lv>=mx)return lv>bl(sid,b)?'Already queued':'Fully built';const ty=STYPE(s);
 if(b==='hall'){const need=POPT[ty][lv];if(popOf(sid)<need)return `Needs ${need.toLocaleString('en-US')} people`}
 else if(lv>=bcap(sid,b,true)){const L=LVN[ty==='naval'?'civ':ty],T=GATE[ty==='naval'?'civ':ty][b];let k=T.findIndex(x=>x>lv);return k<0?'Fully built':`Needs a ${L[k].toLowerCase()}`}
 if(qOf(sid).length>=QMAX)return 'Building queue full';if(st.fac[f].gold<buildCost(sid,b))return 'Not enough gold';return ''}
function startBuild(f,sid,b){if(canBuild(f,sid,b))return false;const c=buildCost(sid,b),lv=qLv(sid,b)+1;st.fac[f].gold-=c;st.bq.push({f,sid,b,lv,left:buildTime(b,lv),c});
 if(f===st.player)say(`${qOf(sid).length>1?'Queued':'Work begins on'} ${bName(f,b,lv,sid).toLowerCase()} at ${SI[sid].n}.`,f);return true}
function cancelBuild(f,q){const i=st.bq.indexOf(q);if(i<0||q.f!==f)return;/* later items of the same chain depend on this one */
 const drop=st.bq.filter(x=>x.sid===q.sid&&x.b===q.b&&x.lv>=q.lv),first=qOf(q.sid)[0];
 for(const x of drop){const started=x===first&&x.left<buildTime(x.b,x.lv);st.fac[f].gold+=Math.round((x.c||0)*(started?.5:1));st.bq.splice(st.bq.indexOf(x),1)}}
let BLDV=0;/* bumps when buildings change, so cached travel costs are worked out again */
function setLevel(sid,lv){const s=SI[sid],ty=STYPE(s);st.lv[sid]=lv;
 if(ty==='civ'){st.sk[sid]=LVKIND[lv-1];st.tt[sid]=LVT[lv-1]}else if(ty==='ind'){st.tt[sid]=[1,1,2][lv-1]}else if(ty==='fort'){st.sk[sid]=FORTK[lv-1]}
 refresh();st.gar[sid]=Math.max(st.gar[sid]||0,Math.round(garBase(SI[sid])*.4));dirtyOver=true}
function buildDone(q){const sid=q.sid;st.bld[sid][q.b]=Math.max(st.bld[sid][q.b]||0,q.lv);BLDV++;const s=SI[sid],ty=STYPE(s);
 if(q.b==='hall'&&(ty==='civ'||ty==='ind')&&q.lv>lvOf(sid)){const was=lvName(sid);setLevel(sid,q.lv);say(`${s.n} has grown from a ${was.toLowerCase()} into a ${lvName(sid).toLowerCase()}.`,q.f)}
 else if(q.b==='def'&&ty==='fort'&&q.lv>lvOf(sid)){setLevel(sid,q.lv);if(q.f===st.player)say(`${s.n} is rebuilt as ${/^[AEIOU]/.test(lvName(sid))?'an':'a'} ${lvName(sid).toLowerCase()}.`,q.f)}
 else if(q.f===st.player)say(`${bName(q.f,q.b,q.lv,sid)} completed at ${s.n}.`,q.f);if(q.f===st.player)sfx('build')}
function buildWorks(T){const seen=new Set();
 for(const q of st.bq.slice()){if(st.own[q.sid]!==q.f){st.bq.splice(st.bq.indexOf(q),1);continue}if(seen.has(q.sid)||st.siege[q.sid])continue;seen.add(q.sid);
  q.left-=T;if(q.left>0)continue;st.bq.splice(st.bq.indexOf(q),1);buildDone(q)}}
/* ---- income, recruits, research ---- */
const INCB=sid=>.08*bl(sid,'farm')+.3*bl(sid,'mkt')+.05*bl(sid,'road')+.12*bl(sid,'port')+.08*bl(sid,'inn')+.05*bl(sid,'wks');
function townIncome(s){const id=s.id;return(INC[s.k]*(s.t>=2?1.2:1)+3.5*landF(id)+transInc(id))*popF(s)*TAXI[taxOf(id)]*(1+INCB(id))}
const mpTown=s=>((MPG[s.k]||20)+16*landF(s.id))*popF(s)*(1+.2*bl(s.id,'farm'))*(taxOf(s.id)===3?.9:1);
const rpTown=s=>(s.k==='city'?1.2:s.t>=2?.4:0)+.6*bl(s.id,'wks')+[0,0,0,.5,1.5][bl(s.id,'church')];
/* ---- population ---- */
function growthParts(sid){const s=SI[sid],o=st.own[sid],ty=STYPE(s),P=[],add=(n,v)=>{if(Math.abs(v)>=.0001)P.push([n,v])};
 add('Natural increase',ty==='ind'?.0008:ty==='fort'?.0005:.0015);
 add(BLD.farm.n,(ty==='ind'?.0008:.0012)*bl(sid,'farm'));add(BLD.church.n,.0006*bl(sid,'church'));add(BLD.inn.n,.0005*bl(sid,'inn'));add(BLD.road.n,.0005*bl(sid,'road'));add(BLD.mkt.n,.0004*bl(sid,'mkt'));
 if(ty!=='ind'&&ty!=='fort')add('Settlers arriving',st.year<1815?.0015:st.year<1870?.003:.0015);
 add('Land around it',(landF(sid)-1)*.001);
 if(o&&o!=='free'){add(`${TAXN[taxOf(sid)]} taxes`,TAXG[taxOf(sid)]);if(atWar(o))add('War',-.001)}
 let r=P.reduce((t,p)=>t+p[1],0);const mul=[];
 const nx=POPT[ty]&&POPT[ty][lvOf(sid)];if(nx&&popOf(sid)>=nx&&r>0){mul.push(['Crowding: needs a bigger '+(ty==='ind'?'council fire':'town hall'),.35])}
 else if(ty==='civ'&&lvOf(sid)>=5&&r>0)mul.push(['A great city grows slowly',clamp(60000/popOf(sid),.3,1)]);
 if(ty==='fort'&&popOf(sid)>=1200&&r>0)mul.push(['Room inside the fort',.3]);
 const u=unr(sid);if(u>=20&&r>0)mul.push(['Unrest',1-u/100]);if(st.siege[sid])mul.push(['Under siege',0]);
 for(const[,m]of mul)r*=m;return{r,P,mul}}
function popTurn(T){st.pop=st.pop||{};for(const s of D.S){const g=growthParts(s.id).r;st.pop[s.id]=Math.max(80,Math.round(popOf(s.id)*(1+g*T)))}}
function seatOf(f){/* the seat of government: a capital the nation holds, else its biggest settlement */let b=null,bs=-1;for(const s of D.S){if(st.own[s.id]!==f)continue;const z=(/^Capital/.test(s.note||'')?1e7:0)+popOf(s.id);if(z>bs){bs=z;b=s.id}}return b}
/* ---- public order: the change in unrest each season, in parts ---- */
function orderParts(sid,cache){const s=SI[sid],o=st.own[sid],P=[],add=(n,v)=>{if(Math.abs(v)>=.05)P.push([n,v])};if(!o||o==='free')return{d:0,P};
 const occ=!kin(sid,o),h=homeOf(sid),held=armyAt(sid).filter(a=>allied(a.f,o)),nOwn=(cache&&cache.n)||countProv();
 add('Settled life',-4);if(occ)add('Foreign rule',5);if(occ&&alive(h)&&hostile(h,o))add(`The ${F[h].short} still at war with us`,3);if(occ&&ppl(h)==='ind'&&F[o].troops!=='ind')add('A people not our own',3);
 if(st.siege[sid])add('Under siege',5);if(occ)add('Realm too large to hold',overreach(o,nOwn));add('War-weariness',Math.max(0,ww(o)-60)*.05);add('Government',govUnrest(o));
 add('National character and policies',-(nat(o,'calm',0)+fx(o,'calm',0))*(kin(sid,o)?1:.5)-(ppl(h)==='ind'?nat(o,'calmInd',0):0));
 add('Troops in the town',-Math.min(8,held.reduce((t,a)=>t+2+.5*a.u.length,0)));const own=held.filter(a=>a.f===o);
 add('Chaplain with the army',own.some(a=>hasF(a,'chaplain'))&&kin(sid,o)?-1:0);add('Interpreter with the army',own.some(a=>hasF(a,'interp'))&&ppl(h)==='ind'&&F[o].troops!=='ind'?-2:0);add('A plunderer in command',own.some(a=>hasT(a,'plunder'))?1.5:0);add('A butcher in command',own.some(a=>hasT(a,'butcher'))?3:0);add('Garrison',-3*Math.min(1,(st.gar[sid]||0)/garBase(s)));
 add(`${TAXN[taxOf(sid)]} taxes`,TAXO[taxOf(sid)]);add(BLD.church.n,-1.2*bl(sid,'church')*(kin(sid,o)?1:.5));
 if(F[o].troops!=='ind'){const cap=cache&&cache.cap?cache.cap[o]:seatOf(o);if(cap&&cap!==sid)add('Distance from the capital',Math.min(3,Math.hypot(SI[cap].x-s.x,SI[cap].y-s.y)/350))}
 const ty=STYPE(s),nx=POPT[ty]&&POPT[ty][lvOf(sid)];if(nx&&popOf(sid)>=nx*1.3)add('Crowding',2.5);
 return{d:P.reduce((t,p)=>t+p[1],0),P}}
/* ---- start of a game, and older saves ---- */
function settleSync(){/* a settlement whose kind changed by treaty or event takes the level that kind implies */for(const s of D.S){const ty=STYPE(s),lv=st.lv[s.id];if(!lv)continue;
 const bad=ty==='civ'?LVKIND[lv-1]!==s.k:ty==='ind'?lv>3:ty==='fort'?FORTK[lv-1]!==s.k:lv!==1;if(!bad)continue;const n=lvGuess(s);st.lv[s.id]=n;const b=st.bld&&st.bld[s.id];if(b){if(ty==='civ'||ty==='ind')b.hall=n;if(ty==='fort')b.def=n}}}
function bld0(s){const k=s.k,ty=STYPE(s),lv=lvGuess(s),w=waterside(s.id),b={farm:1,mkt:0,wks:0,bar:0,hall:0,def:0,road:0,port:0,church:0,inn:0,art:0,stab:0};
 if(k==='native'){b.bar=1}else if(k==='village'){}else if(k==='town'){b.bar=1;b.mkt=1}else if(k==='city'){b.bar=2;b.mkt=2;b.farm=2;b.wks=1}else if(k==='naval'){b.bar=1;b.mkt=1;b.wks=1;b.farm=0}else{b.bar=k==='fort_wood'?1:2;b.farm=0}
 if(ty==='civ'||ty==='ind')b.hall=lv;if(ty==='fort')b.def=lv;
 if(ty==='civ'||ty==='naval'){b.road=lv>=4?2:lv>=2?1:0;b.church=lv>=4?2:lv>=2?1:0;b.inn=lv>=2?1:0;if(w)b.port=k==='naval'?3:lv>=4?2:lv>=2?1:0}
 if(ty==='fort')b.road=1;if(b.wks>=1&&ty!=='ind')b.art=1;if(b.bar>=2&&ty!=='ind')b.stab=1;
 for(const x in b)b[x]=Math.min(b[x],bmax(s,x));if(ty==='civ'||ty==='ind')b.hall=lv;if(ty==='fort')b.def=lv;return b}
function popInit(s){return Math.round(popRef(s)*(.8+.2*landF(s.id))*(.9+((s.x*7+s.y*13)%20)/100))}
function initBuildings(){st.bld={};st.lv={};st.pop={};st.tax={};for(const s of D.S){st.lv[s.id]=lvGuess(s);st.bld[s.id]=bld0(s);st.pop[s.id]=popInit(s)}}
function settleMigrate(){/* a save from before settlements had people: fill in what is missing, keep what was built */
 st.lv=st.lv||{};st.tax=st.tax||{};const np=!st.pop;st.pop=st.pop||{};st.bld=st.bld||{};
 for(const s of D.S){const sid=s.id;if(!st.lv[sid])st.lv[sid]=lvGuess(s);const b0=bld0(s),b=st.bld[sid]=st.bld[sid]||{};for(const k of CHAINS)if(b[k]==null)b[k]=b0[k];if(STYPE(s)==='civ'||STYPE(s)==='ind')b.hall=Math.max(b.hall||0,st.lv[sid]);if(STYPE(s)==='fort')b.def=Math.max(b.def||0,st.lv[sid]);
  if(np||!st.pop[sid])st.pop[sid]=popInit(s)}
 for(const q of st.bq)if(q.c==null)q.c=0}
/* ---- the computer builds and sets taxes ---- */
function aiTax(f){for(const s of D.S){if(st.own[s.id]!==f)continue;const u=unr(s.id),g=st.fac[f].gold;st.tax=st.tax||{};
 st.tax[s.id]=u>=45?0:u<4&&kin(s.id,f)&&g<600&&!st.siege[s.id]?2:1}}
function aiBuild(f){const g=st.fac[f],atw=atWar(f),mine=D.S.filter(s=>st.own[s.id]===f&&!st.siege[s.id]);if(!mine.length)return;aiTax(f);
 const reserve=atw?140:220,ind=F[f].troops==='ind';let n=0;const want=[],hasAny=b=>mine.some(x=>bl(x.id,b)>=1),front=new Set();
 if(atw)for(const s of mine)if(ADJ[s.id].some(e=>hostile(f,st.own[e.to])))front.add(s.id);const near2=new Set();for(const id of front)for(const e of ADJ[id])if(st.own[e.to]===f&&!front.has(e.to))near2.add(e.to);
 const yardWant=new Set();if(!ind)for(const l in D.L){const lk=D.L[l];if(lk.river)continue;const ports=lk.ports.filter(p=>st.own[p]===f);if(!ports.length||ports.some(p=>canYard(p,f,l)))continue;
  const fl=st.fleet[l]||{},foe=Object.keys(fl).some(o=>o!==f&&fl[o]>0&&hostile(o,f));if(!foe)continue;const best=ports.filter(p=>bmax(SI[p],'port')>=3).sort((a,b)=>lvOf(b)-lvOf(a)+bl(b,'port')-bl(a,'port'))[0];if(best)yardWant.add(best)}
 for(const s of mine){const id=s.id,w=1+lvOf(id)*.5*(STYPE(s)==='fort'?.6:1),q=qOf(id).length;if(q>=2)continue;const W=(b,v)=>{if(!canBuild(f,id,b))want.push([id,b,v*w*tmBias(f,b)-q*2])};
  W('hall',14);W('farm',atw?2:4.5);W('mkt',atw?2.5:5.5);W('road',1.6);W('port',2.4);W('church',unr(id)>=15?7:1.5);W('inn',1.4);W('wks',2);
  W('bar',!mine.some(x=>bl(x.id,'bar')>=2)?10:bl(id,'bar')<1?(atw?6:3):atw?3:1);
  if(!ind){W('art',hasAny('art')?(atw?1.6:.8):8);W('stab',hasAny('stab')?(atw?1.2:.6):6)}
  W('def',front.has(id)?(lvOf(id)>=3?6:3.5):near2.has(id)&&lvOf(id)>=3?1.5:.4);
  /* roads toward the front carry the armies there faster */if(atw&&(front.has(id)||near2.has(id)))W('road',3);
  /* a shipyard on a lake where an enemy squadron sails and there is no yard of ours */if(yardWant.has(id))W('port',bl(id,'port')>=2?12:9)}
 want.sort((a,b)=>b[2]-a[2]+Math.random()*2-1);
 for(const[sid,b]of want){if(n>=2)break;if(g.gold-buildCost(sid,b)<reserve)continue;if(startBuild(f,sid,b))n++}
 aiGarrison(f,front,reserve)}
function aiGarrison(f,front,reserve){/* a front town with room for troops kept free of pay, and no army in it, gets a company of foot to hold it */const g=st.fac[f];
 for(const sid of front){if(freeSlots(sid)<1||st.armies.some(a=>a.f===f&&a.at===sid&&!inField(a))||st.train.some(q=>q.f===f&&q.sid===sid))continue;
  const o=trainable(f,SI[sid]).filter(x=>!x.why&&freeOK(x.t)).sort((a,b)=>costOf(f,a.t)-costOf(f,b.t))[0];if(!o||g.gold-costOf(f,o.t)<reserve*.7)continue;if(startTrain(f,sid,o.t))return}}
/* ---- recruitment pools: companies ready to raise, refilling each season (as in Medieval II) ----
Each kind of troop comes from its own building: foot from the military buildings, light troops from the better ones, horsemen from
the stables, guns from the artillery. Militia and volunteers are raised from the people at large and need no pool. */
const POOLK=['line','light','horse','gun'],POOLN={line:'Foot',light:'Light troops',horse:'Horsemen',gun:'Guns'},NOPOOL={mil:1,can:1,hg:1};
function poolCap(sid){const ind=STYPE(SI[sid])==='ind'||F[st.own[sid]]&&F[st.own[sid]].troops==='ind',b=bl(sid,'bar');
 if(ind)return{line:b?b+1:0,light:b,horse:b>=2?b-1:0,gun:bl(sid,'wks')};
 return{line:b?b+(lvOf(sid)>=4?1:0):0,light:Math.max(0,b-1),horse:bl(sid,'stab'),gun:bl(sid,'art')}}
function poolOf(sid){st.pool=st.pool||{};const c=poolCap(sid);if(!st.pool[sid])st.pool[sid]={...c};const p=st.pool[sid];for(const k of POOLK)p[k]=Math.min(c[k],p[k]==null?c[k]:p[k]);return p}
const poolRate=(sid,k)=>.3+.1*(k==='horse'?bl(sid,'stab'):k==='gun'?bl(sid,'art'):bl(sid,'bar'));
function poolTurn(T){for(const s of D.S){const o=st.own[s.id];if(!o||o==='free')continue;const p=poolOf(s.id),c=poolCap(s.id);for(const k of POOLK)p[k]=Math.min(c[k],p[k]+poolRate(s.id,k)*T*(unr(s.id)>=40?.5:1))}}
const poolNeed=t=>NOPOOL[t]?null:catOf(t);
/* ---- free upkeep for troops in garrison (as in Medieval II) ----
Each settlement feeds and quarters some companies of foot standing in it at no cost: more in bigger towns and in forts. The
dearest foot companies are kept free first. Horsemen and guns always cost their pay, and so does an army out in the field. */
const FREEUP={civ:[0,1,2,3,4],ind:[0,1,2],fort:[1,2,3],naval:[1]};
const freeSlots=sid=>{const L=FREEUP[STYPE(SI[sid])];return L[Math.min(L.length,lvOf(sid))-1]};
const freeOK=t=>{const c=catOf(t);return c==='line'||c==='light'};
function freeUp(f){/* {total, by:{sid:{used,cap,saved}}} */const by={},units={};let total=0;
 for(const a of st.armies){if(a.f!==f||!a.at||st.own[a.at]!==f||inField(a))continue;(units[a.at]=units[a.at]||[]).push(...a.u.filter(u=>freeOK(u.t)).map(u=>U[u.t].up))}
 for(const sid in units){const cap=freeSlots(sid),L=units[sid].sort((x,y)=>y-x).slice(0,cap),saved=L.reduce((t,v)=>t+v,0);by[sid]={used:L.length,cap,saved};total+=saved}
 return{total,by}}
/* ---- on the map: bigger settlements draw bigger, walls show, building work shows ---- */
function lvScale(s,mem){const ty=STYPE(s);if(mem||ty==='fort'||ty==='naval')return s.t>=3?1.15:s.t===2?1:.85;const l=lvOf(s.id);return ty==='ind'?[.8,.9,1.02][l-1]:[.78,.88,1,1.08,1.22][l-1]}
function drawWalls(sid,x,y,sk,front){/* the back half of the works before the town is drawn, the front half after */const s=SI[sid],ty=STYPE(s),d=bl(sid,'def');if(!d||ty==='fort'||ty==='naval')return;
 const ind=ty==='ind',rx=30*sk,ry=13*sk,cy=y-2*sk,a0=front?0:Math.PI,a1=front?Math.PI:2*Math.PI,lvl=ind?1:d;cx.save();
 if(lvl<=2){/* stockade or blockhouse: a ring of pickets (a fortified Indigenous town has two) */cx.strokeStyle='#5a3d22';cx.lineWidth=Math.max(.6,1.6*sk);
  for(const f of ind&&d>=2?[1,.8]:[1]){const n=Math.round(26*f);for(let i=0;i<n;i++){const q=i/n*2*Math.PI;if(q<a0||q>=a1)continue;const px=x+Math.cos(q)*rx*f,py=cy+Math.sin(q)*ry*f;cx.beginPath();cx.moveTo(px,py);cx.lineTo(px,py-5*sk);cx.stroke()}}
  if(lvl===2&&front){cx.fillStyle='#6b4a2b';cx.strokeStyle='#2e1f12';cx.lineWidth=Math.max(.5,sk);const bx=x-rx*.72,by=cy+ry*.55;cx.fillRect(bx-4*sk,by-9*sk,8*sk,8*sk);cx.strokeRect(bx-4*sk,by-9*sk,8*sk,8*sk);cx.beginPath();cx.moveTo(bx-5.5*sk,by-9*sk);cx.lineTo(bx,by-13*sk);cx.lineTo(bx+5.5*sk,by-9*sk);cx.closePath();cx.fill();cx.stroke()}}
 else{/* earthworks or masonry: a bastioned trace */const stone=lvl>=4,n=5,pts=[];for(let i=0;i<n*2;i++){const q=i/(n*2)*2*Math.PI-Math.PI/2,r=i%2?.8:1.13;pts.push([x+Math.cos(q)*rx*r,cy+Math.sin(q)*ry*r])}
  cx.strokeStyle=stone?'#8d877a':'#6f5f36';cx.lineWidth=Math.max(1,(stone?3.2:3.6)*sk);cx.lineJoin='miter';cx.beginPath();let on=false;
  for(let i=0;i<=pts.length;i++){const p=pts[i%pts.length],mid=(p[1]>=cy)===!!front;if(mid){if(!on){cx.moveTo(...p);on=true}else cx.lineTo(...p)}else{if(on)cx.lineTo(...p);on=false}}cx.stroke();
  cx.strokeStyle=stone?'rgba(255,255,255,.45)':'rgba(220,200,140,.35)';cx.lineWidth=Math.max(.5,sk);cx.stroke()}
 cx.restore()}
function drawWorks(x,y,sk){/* a small crane: something is being built here */cx.save();cx.strokeStyle='#2a2116';cx.fillStyle='#e9c98a';cx.lineWidth=Math.max(.6,1.2*sk);const bx=x+22*sk,by=y-22*sk;
 cx.beginPath();cx.arc(bx,by,6.5*sk,0,Math.PI*2);cx.fill();cx.stroke();cx.beginPath();cx.moveTo(bx-2.5*sk,by+3.5*sk);cx.lineTo(bx-2.5*sk,by-3.5*sk);cx.lineTo(bx+3.5*sk,by-3.5*sk);cx.moveTo(bx+2.5*sk,by-3.5*sk);cx.lineTo(bx+2.5*sk,by+.5*sk);cx.stroke();cx.restore()}
function nodeTitle(sid){const s=SI[sid],o=st.own[sid],fs=fogSt(sid);if(fs==='u')return'';const d=bl(sid,'def'),ty=STYPE(s);
 if(fs==='e')return`${s.n}: ${F[o]?F[o].name:'free'} when last seen`;return`${s.n}: ${lvName(sid)}, ${popOf(sid).toLocaleString('en-US')} people · ${F[o]?F[o].name:'Free'}${d&&ty!=='fort'?` · ${bName(o,'def',d,sid).toLowerCase()}`:''}${st.siege[sid]?' · under siege':''}`}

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
const shipCost=(l,f)=>Math.round((D.L[l].river?180:250)*nat(f||st.player,'shipC',1)*(st.adm&&admHas(l,f||st.player,'builder')?.85:1));
function batCount(l,f,weak){/* shore guns that can bear: on a river every fortified landing; on a lake only the harbour a beaten squadron shelters under */const own=D.L[l].ports.filter(p=>allied(st.own[p],f)&&!st.siege[p]&&(holdOf(p)||SI[p].t>=2||SI[p].k==='naval'));return D.L[l].river?Math.min(2,own.length):weak&&own.length?1:0}
/* ---------- blockades: a hostile squadron in command of the water strangles a port's trade ---------- */
function blockBy(sid){const o=st.own[sid];if(!o)return null;for(const l of LAKE_OF[sid]||[]){const c=lakeCtl(l);if(c&&hostile(c,o))return{l,by:c}}return null}
const blockF=sid=>blockBy(sid)?Math.min(.9,Math.max(.45,.65-.05*bl(sid,'mkt'))+.06*bl(sid,'port')):1;
function nextKind(f,l){if(D.L[l].river)return'gun';const mine=shipsOf(l,f),big=mine.filter(s=>s.k==='ship').length;return mine.length>=2&&big<Math.ceil(mine.length/3)?'ship':'brig'}
function sinkOrTake(s,by){/* a beaten ship goes down, or is taken and sails on under new colours */if(by&&Math.random()<.4){const old=s.f;s.f=by;s.hp=.35;s.v=0;s.prize=old;return'taken'}s.hp=0;return'sunk'}
function upkeep(T){works(T);tradeTurn(T);mercTurn(T);eqTurn();admEnsure();for(const f in F){if(!alive(f))continue;const inc=income(f),g0=st.fac[f].gold,g1=g0+inc*(T>1&&inc>0?2:T);st.fac[f].gold=inc>0&&g1>goldCap(f)?Math.max(g0,goldCap(f)):g1;finAdd(f,'inc',st.fac[f].gold-g0);if(st.fac[f].gold<0){/* unpaid troops desert */const own=st.armies.filter(a=>a.f===f);for(const a of own)for(const u of a.u)u.s*=.92;st.fac[f].gold=0;if(f===st.player)say('The treasury is empty and unpaid men are deserting.',f)}}
 for(const s of D.S){if(st.siege[s.id])continue;const base=garBase(s);st.gar[s.id]=Math.min(base,Math.round((st.gar[s.id]||0)+base*.12*T))}
 for(const a of st.armies){const here=st.own[a.at],home=allied(here,a.f)&&!st.siege[a.at];
  {const g=gen(a);if(g.w>0){g.w=Math.max(0,g.w-T);if(!g.w&&a.f===st.player)say(`${a.n} has recovered from his wound.`,a.f)}if(st.year-g.y0>22&&Math.random()<.1*T){const old=newCommander(a);say(`${old} retires after long service. ${a.n} takes command.`,a.f)}}
  const sp=supplyOf(a);a.sup=sp.k;const r=home?0:attrition(a,sp,T),m0=menA(a);if(sp.k==='cut'&&Math.random()<.06*T&&gen(a).tr.length<3&&!hasT(a,'forager')){a.g.tr.push('forager');say(`${a.n} learns to live off the land: forager.`,a.f)}
  for(const u of a.u){if(home&&!u.merc){const fa=st.fac[a.f],need=Math.min(.1*T,1-u.s),men=MEN(u.t)*need;if(fa&&(fa.mp||0)>=men){fa.mp-=men;u.s+=need*(1+.15*bl(a.at,'bar'))}if(hasF(a,'surgeon'))u.s+=.04*T;u.s=Math.min(1,u.s)}else if(r)u.s*=Math.pow(1-r*(u.t==='war'?.6:1),T)}
  if(r&&a.f===st.player){const lost=m0-menA(a);if(lost>20)say(`${a.n}'s army ${sp.k==='cut'?'is out of supply':'is in the field through the winter'} at ${SI[a.at].n} and loses ${lost} men${sp.k==='cut'&&st.season===3?' to cold, hunger and desertion':sp.k==='cut'?' to hunger and desertion':' to sickness and cold'}.`,a.f)}
  a.u=a.u.filter(u=>u.s>.12)}
 st.armies=st.armies.filter(a=>a.u.length);
 repairShips(T);for(const b of st.build.slice()){b.t-=T;if(b.t<=0){const ns=newShip(b.f,b.lake,b.k||nextKind(b.f,b.lake));syncFleet();say(`The ${F[b.f].short} ${KN_[ns.k]} ${ns.n} is launched on ${D.L[b.lake].n}.`,b.f);if(b.f===st.player)sfx('ship');st.build.splice(st.build.indexOf(b),1)}}}
function research(T){for(const f in F){if(!alive(f)||f==='free')continue;const g=st.fac[f];
 if(!g.res||!TECHI[g.res]||has(f,g.res)){g.res=null;if(!isHuman(f)){const open=D.TECH.filter(t=>techOpen(f,t)).sort((x,y)=>techCost(x)-techCost(y));if(open.length)g.res=open[Math.floor(Math.random()*Math.min(3,open.length))].id}}
 if(!g.res)continue;g.rp+=rpOf(f)*T;const t=TECHI[g.res],c=techCost(t);
 if(g.rp>=c){g.rp-=c;g.tech.push(t.id);g.res=null;if(f===st.player){say(`Research complete: ${t.n}.`,f);sfx('research')}else if(hostile(f,st.player)&&['minie','breech','ironclads','railways'].includes(t.id))say(`Word comes that the ${F[f].short} have mastered ${t.n.toLowerCase()}.`,f)}}}
async function navalBattles(){admEnsure();for(const l in st.fleet){const fl=st.fleet[l],fs=Object.keys(fl).filter(f=>fl[f]>0&&alive(f));
 for(let i=0;i<fs.length;i++)for(let j=i+1;j<fs.length;j++){const A=fs[i],B=fs[j];if(!hostile(A,B)||!(fl[A]>0&&fl[B]>0))continue;if(tutTruce()&&(A===st.player||B===st.player))continue;
  const pa=fleetPow(l,A),pb=fleetPow(l,B),edge=Math.max(pa,pb)/Math.max(.1,Math.min(pa,pb)),pl=st.player,mine=A===pl||B===pl;
  if(edge<1.4&&Math.random()>(mine?.45:.3))continue;
  {const weak=pa<pb?A:B;if(weak!==pl&&edge>=1.5&&Math.random()<.6*admStay(l,weak)){say(`The ${F[weak].short} squadron on ${D.L[l].n} stays in harbour under the guns of the forts.`,weak);continue}}
  if(mine){const me=A===pl?A:B,them=me===A?B:A;
   const k=await ask(`Battle on ${D.L[l].n}`,`<p>Your squadron of ${fl[me]} warship${fl[me]>1?'s':''} meets the ${esc(F[them].short)} squadron of ${fl[them]}.${has(me,'screw')||has(them,'screw')?' Steam warships ignore the wind.':''}</p>${admBrief(l,me,them)}<p class="mut">Odds by the numbers: ${oddsTxt(fleetPow(l,me),fleetPow(l,them),true)}.</p>`,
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
 syncFleet();admAfter(l,w,lo,w===A?pa0<pb0:pb0<pa0);say(`Battle on ${D.L[l].n}: the ${F[w].short} squadron wins. ${out.join('; ')}.`,w);if(lo===st.player||w===st.player)say(`Battle on ${D.L[l].n}: ${out.join('; ')}.`,lo)}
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
 pendingBattle={naval:1,l,A,B,map:sc._map,res,aSide:aS,pw0:[fleetPow(l,A),fleetPow(l,B)]};root.hidden=true;window.GL.brief(sc,side,{mode:'cbat',diff:dif(),note:'Fought on the campaign map. Ships that strike or sink are lost to their squadron.'})})}/* ---------------- merchant shipping on the lakes ----------------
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
/* ---------------- trade goods (Medieval II's resources) ----------------
Many places have something worth selling: furs from the posts of the upper lakes, timber from New Brunswick and the
Saginaw, grain from the Genesee and Ohio country, salt from Onondaga, iron from Pittsburgh and the Saint-Maurice forges,
lead from the Mississippi diggings, copper from Lake Superior, tobacco and cotton from the South. The owner of the place
earns from it every season, and a trader standing in the place earns more: in your own towns he works the trade himself,
in a foreign town at peace he takes a share. Values follow the century: furs fade after 1840, iron, timber and grain
grow with the canals and railways, copper only pays once the Superior mines open in 1843. */
const GOODS={fur:{n:'Furs',v:10,c:'#7a4a2a',p:'M12 3c3 0 4 2 4 4l3 2-2 2 1 6-3-1-1 4h-4l-1-4-3 1 1-6-2-2 3-2c0-2 1-4 4-4z'},
 timber:{n:'Timber',v:6,c:'#3f5f34',p:'M12 2l6 9h-3l4 6h-5v5h-4v-5H5l4-6H6z'},
 grain:{n:'Grain',v:6,c:'#b8902e',p:'M11 22V9h2v13zM12 9C9 8 8 5 8 3c3 1 4 3 4 6zm0 0c3-1 4-4 4-6-3 1-4 3-4 6zm0 6c-3-1-4-4-4-6 3 1 4 3 4 6zm0 0c3-1 4-4 4-6-3 1-4 3-4 6z'},
 fish:{n:'Fish',v:5,c:'#3f6688',p:'M2 12c3-4 8-5 12-3l6-4v14l-6-4c-4 2-9 1-12-3z'},
 iron:{n:'Iron',v:9,c:'#4a4a52',p:'M3 17l3-8h12l3 8zM7 9l1-3h8l1 3'},
 salt:{n:'Salt',v:8,c:'#9a9488',p:'M12 2l7 5v10l-7 5-7-5V7z'},
 lead:{n:'Lead',v:8,c:'#62627a',p:'M3 17l3-8h12l3 8z'},
 copper:{n:'Copper',v:10,c:'#a8582a',p:'M3 17l3-8h12l3 8zM9 9l1-3h4l1 3'},
 maple:{n:'Maple sugar',v:4,c:'#9a4a1e',p:'M12 2l2 4 3-1-1 4 3 1-3 3 1 3-4-1v5h-2v-5l-4 1 1-3-3-3 3-1-1-4 3 1z'},
 tob:{n:'Tobacco',v:8,c:'#6a5a22',p:'M12 2c5 4 6 10 0 20C6 12 7 6 12 2zM12 5v15'},
 cotton:{n:'Cotton',v:9,c:'#8a8478',p:'M12 4a4 4 0 0 1 4 4 4 4 0 0 1 0 8 4 4 0 0 1-8 0 4 4 0 0 1 0-8 4 4 0 0 1 4-4zM12 16v6'},
 horses:{n:'Horses',v:8,c:'#5a3a22',p:'M6 21l2-8-3-3 4-6 4 1 5-3-1 5 2 4-3 2v8h-2v-6h-4l-2 6z'}};
const GOODAT={/* places known for their trade */onondaga:'salt',abingdon:'salt',pittsburgh:'iron',bedford:'iron',troisrivieres:'iron',plattsburgh:'iron',
 stegenevieve:'lead',prairie:'lead',lanse:'copper',michipicoten:'copper',ftwilliam:'fur',sault:'fur',mackinac:'fur',greenbay:'fur',nipigon:'fur',montreal:'fur',stlouis:'fur',detroit:'fur',lapointe:'fur',nipissing:'fur',
 miramichi:'timber',fredericton:'timber',saintjohn:'timber',sherbrooke:'timber',newcastle:'timber',saginaw:'timber',williamsport:'timber',
 halifax:'fish',sydney:'fish',eastport:'fish',standrews:'fish',portland:'fish',longpoint:'fish',kamouraska:'fish',
 oxford:'grain',delaware:'grain',batavia:'grain',canandaigua:'grain',utica:'grain',chillicothe:'grain',urbana:'grain',zanesville:'grain',brookville:'grain',cincinnati:'grain',meadville:'grain',
 richmond:'tob',lynchburg:'tob',petersburg:'tob',danville:'tob',columbia:'cotton',athens:'cotton',huntsville:'cotton',memphis:'cotton',lexington:'horses'};
const GOODMAP=(()=>{const M={},north=new Set(['ojibwe','odawa','miss','sauk','pota','free']),east=new Set(['six','lenape','wyandot','miami','conf']);
 for(const s of D.S){if(GOODAT[s.id]){M[s.id]=GOODAT[s.id];continue}if(s.k==='native'){const r=hashN(s.id)%10;if(north.has(s.o1800)&&r<5)M[s.id]='fur';else if(east.has(s.o1800)&&r<4)M[s.id]='maple'}}return M})();
const goodOf=sid=>GOODMAP[sid]||null;
function goodV(k){const y=(st&&st.year)||1812,G=GOODS[k];if(!G)return 0;let v=G.v;
 if(k==='fur'&&y>=1840)v*=.5;if((k==='iron'&&y>=1845)||(k==='timber'&&y>=1840)||(k==='cotton'&&y>=1820))v*=1.4;if(k==='grain'&&y>=1830)v*=1.3;if(k==='copper')v*=y>=1843?1.5:.3;return Math.round(v)}
function goodsInc(f){let g=0;for(const sid in GOODMAP)if(st.own[sid]===f&&!st.siege[sid])g+=goodV(GOODMAP[sid])*(blockF?blockF(sid):1);return g}
function goodHTML(sid){const k=goodOf(sid);if(!k)return'';const G=GOODS[k],o=st.own[sid],tr=(st.ag||[]).filter(g=>g.t==='trd'&&g.at===sid&&!g.fld);
 return`<p style="display:flex;gap:8px;align-items:center;margin:8px 0 4px"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" style="flex:none"><circle cx="12" cy="12" r="11.3" fill="${G.c}" stroke="#e9c98a" stroke-width="1.2"/><g transform="translate(4.5 4.5) scale(.625)"><path d="${G.p}" fill="#f3ead2"/></g></svg><span><b>${esc(G.n)}</b> <span class="mut">· ${goodV(k)} gold a season to ${o?esc(F[o].short):'its owner'}${tr.length?` · traders here: ${tr.map(g=>esc(F[g.f].short)).join(', ')}`:' · a trader here earns more'}</span></span></p>`}
let goodPaint=null;
function drawGood(px,py,k,sid){const g=goodOf(sid);if(!g||cam.z<1.15&&mapView!=='wealth')return;const G=GOODS[g];goodPaint=goodPaint||{};const P=goodPaint[g]||(goodPaint[g]=new Path2D(G.p)),r=11*k,x=px+36*k,y=py-28*k;
 cx.save();cx.beginPath();cx.arc(x,y+1.5*k,r,0,7);cx.fillStyle='rgba(20,14,8,.35)';cx.fill();cx.beginPath();cx.arc(x,y,r,0,7);cx.fillStyle=G.c;cx.fill();cx.lineWidth=1.6*k;cx.strokeStyle='#e9c98a';cx.stroke();cx.translate(x-r*.66,y-r*.66);cx.scale(r*1.32/24,r*1.32/24);cx.fillStyle='#f3ead2';cx.fill(P);cx.restore()}
/* ---------------- sieges ----------------
A siege is a contest of seasons. The garrison eats its stores and dwindles; the besiegers dig their works, one stage a season
(two with engineers): ladders and fascines, a breaching battery if they brought guns, approach trenches, and at last a mine under
the walls. Every stage is there on the battlefield when they storm. Meanwhile sickness thins the siege lines, worst in winter, and
a strong garrison sallies out to wreck the newest works. A place starves out when its stores are gone. */
const SWK=[['ladders','Ladders and fascines','Storming parties climb the walls half again as fast.'],['battery','Breaching battery','The walls facing the siege lines are badly battered before the storm begins.'],
 ['trench','Approach trenches','The storming army starts close under the walls, behind earthworks.'],['mine','A mine under the walls','The mine goes up as the storm begins and blows a breach.']];
/* a place's stores: a season more than its walls' strength; the breaching clock (sg.t) runs on separately and quicker with engineers and heavy guns */
const storesOf=sid=>(holdOf(sid)||1)+(st&&st.tut&&!st.tut.done?0:1);/* the tutorial's siege keeps its old pace */
const swOrder=a=>SWK.map(w=>w[0]).filter(k=>k!=='battery'||a.u.some(u=>KGUN[u.t]&&u.t!=='gat'));
const swList=w=>SWK.filter(x=>w&&w[x[0]]);
function swDig(sg,a){sg.w=sg.w||{};let n=(hasT(a,'engineer')||a.u.some(u=>u.t==='eng'))?2:1;for(const k of swOrder(a)){if(n<=0)break;if(sg.w[k])continue;if(k==='mine'&&(sg.n||0)<2)break;sg.w[k]=1;n--}}
function swHtml(sid){const sg=st.siege[sid];if(!sg)return'';const need=storesOf(sid),left=Math.max(0,Math.ceil(need-(sg.e||0))),w=swList(sg.w);
 return`<p class="mut" style="margin:4px 0">Siege of ${esc(SI[sid].n)}: the garrison has stores for about ${left} more season${left===1?'':'s'}. Works ready: ${w.length?w.map(x=>`<span title="${esc(x[2])}" style="cursor:help;border-bottom:1px dotted">${esc(x[1])}</span>`).join(', '):'none yet'}.</p>`}
function stormPrep(sid){/* storming out of a siege: the breach the guns have made and the works dug are carried onto the battlefield */const sg=st.siege[sid];if(!sg)return;st.breach=st.breach||{};st.breach[sid]=Math.min(.9,sg.t/(holdOf(sid)||1)*.9);st.swk=st.swk||{};st.swk[sid]=Object.assign({},sg.w||{});delete st.siege[sid]}
function sieges(){for(const[sid,sg]of Object.entries(st.siege)){let a=st.armies.find(x=>x.id===sg.by);if(!a||a.at!==sid||!hostile(a.f,st.own[sid])){const f0=a?a.f:sg.f,nb=st.armies.find(x=>x.at===sid&&hostile(x.f,st.own[sid])&&f0&&(x.f===f0||allied(x.f,f0)));if(nb){sg.by=nb.id;a=nb}else{delete st.siege[sid];dirtyOver=true;continue}}
 const s=SI[sid];sg.n=(sg.n||0)+1;sg.t+=(hasT(a,'engineer')?1.5:1)+(a.u.some(u=>u.t==='eng')?.35:0)+(a.u.some(u=>u.t==='how')?.35:0);sg.e=(sg.e||0)+1;st.gar[sid]=Math.round(st.gar[sid]*.88);const need=storesOf(sid);
 if(sg.e>=need){say(`Starved and cut off, the garrison of ${s.n} surrenders.`,a.f);capture(sid,a.f);continue}
 const had=swList(sg.w).length;swDig(sg,a);const got=swList(sg.w).slice(had);if(got.length)say(`Before ${s.n}, ${a.n}'s men finish ${got.map(x=>x[1].toLowerCase()).join(' and ')}.`,a.f);
 /* sickness in the siege lines */const sick=st.season===3?.06:.03;for(const u of a.u)u.s=Math.max(.15,u.s*(1-sick));
 /* the garrison sallies out against the newest works */const gp=garUnits(sid).reduce((t,u)=>t+powerU(u),0),ap=Math.max(1,powerA(a));
 if(st.own[sid]!==st.player&&gp>ap*.45&&Math.random()<clamp(gp/ap,.2,.6)){const w=swList(sg.w),last=w[w.length-1],wreck=last&&Math.random()<.6;if(wreck)delete sg.w[last[0]];for(const u of a.u)u.s=Math.max(.15,u.s*(1-.03-Math.random()*.04));st.gar[sid]=Math.round(st.gar[sid]*.94);
  say(`The garrison of ${s.n} sallies out against ${a.n}'s siege lines${wreck?` and wrecks the ${last[1].toLowerCase()}`:''}.`,a.f)}}}

/* your own garrison sallies out: it marches out of the gates to fight the besiegers in the open before the town. Win and the
siege is broken; lose and the survivors fall back inside. Once a season. */
function canSally(sid){const sg=st.siege[sid];if(!sg||st.own[sid]!==st.player)return'Not your town under siege';if(sg.sallied===st.turn)return'The garrison has already sallied this season';
 if(!st.armies.some(b=>b.id===sg.by&&b.at===sid))return'No besieging army in the lines';if((st.gar[sid]||0)<100)return'Too few men in the garrison to sally';return''}
async function sallyOut(sid){if(canSally(sid))return;const sg=st.siege[sid],by=st.armies.find(b=>b.id===sg.by),s=SI[sid];sg.sallied=st.turn;
 const u=garUnits(sid).filter(x=>x.t!=='art');if(!u.length)return;const keep=Math.max(0,(st.gar[sid]||0)-u.reduce((t,x)=>t+MEN(x.t)*x.s,0));
 const sa={id:'sally_'+sid+'_'+st.turn,f:st.player,n:`${s.n} garrison`,at:sid,from:sid,u,mp:0,path:[],sally:1};st.armies.push(sa);
 say(`The garrison of ${s.n} sallies out against ${by.n}.`,st.player);
 try{await battle(sa,[by],sid,false)}finally{
  const left=st.armies.includes(sa)?sa.u.reduce((t,x)=>t+MEN(x.t)*x.s,0):0;st.armies=st.armies.filter(x=>x!==sa);if(sel===sa)sel=null;
  st.gar[sid]=Math.round(keep+left);const sg2=st.siege[sid],b2=sg2&&st.armies.find(b=>b.id===sg2.by);
  if(sg2&&(!b2||b2.at!==sid)){delete st.siege[sid];say(`The siege of ${s.n} is broken.`,st.player)}
  else if(sg2&&b2&&lastFin&&lastFin.aWin){/* a win that leaves the besiegers in their lines still costs them their newest works */const w=swList(sg2.w),last=w[w.length-1];if(last){delete sg2.w[last[0]];say(`The sally wrecks ${b2.n}'s ${last[1].toLowerCase()}.`,st.player)}}
  dirtyOver=true;save();panel()}}

/* ---------------- blocs: the Union and the Crown ---------------- */
const BN={union:'Union',crown:'Crown'};
function BLOC(f){if(!f||!F[f])return null;if(st&&st.bloc&&f in st.bloc)return st.bloc[f];return F[f].bloc||null}
const members=b=>Object.keys(F).filter(f=>alive(f)&&BLOC(f)===b);
const leaderOf=b=>{const m=members(b);return m.find(f=>F[f].lead)||m[0]||null};
const isLead=f=>!!BLOC(f)&&leaderOf(BLOC(f))===f;
function leaveBloc(f,quiet){const b=BLOC(f);if(!b)return;st.bloc[f]=null;for(const m of members(b)){st.ally=st.ally.filter(p=>p!==pk(f,m))}if(!quiet)say(`${F[f].name} breaks with the ${BN[b]}.`,f);dirtyOver=true}
function joinBloc(f,b){st.bloc[f]=b;const L=leaderOf(b);for(const m of members(b))if(m!==f){makePeace(f,m,true,true);ally(f,m)}
 if(L&&L!==f)for(const p of st.war.slice()){const[x,y]=p.split('|');const o=x===L?y:y===L?x:null;if(o&&o!==f&&!hostile(f,o))declare(f,o,true,true)}}
function declare(a,b,quiet,noProp){if(a===b||hostile(a,b))return;if(!noProp&&st&&(a===st.player||b===st.player))tpAdd(`War between the ${F[a].short} and the ${F[b].short}`,true);if(BLOC(a)&&BLOC(a)===BLOC(b))leaveBloc(a);if(traded(a,b)){endTrade(a,b);if(!quiet&&(a===st.player||b===st.player))say(`War ends the trade agreement between the ${F[a].short} and the ${F[b].short}.`,a)}
 const p=pk(a,b);st.ally=st.ally.filter(x=>x!==p);st.war.push(p);st.warSince[p]=st.turn;st.warStart=st.warStart||{};st.warStart[p]=countProv();dirtyOver=true;
 if(a===st.player||b===st.player)for(const x of st.armies)x.mp=Math.min(x.mp,mpOf(x));
 if(!noProp){/* a bloc defends any member that is attacked; it goes to war with a member only when its leader declares */
  const A=BLOC(a),B=BLOC(b),s1=A&&isLead(a)?members(A):[a],s2=B?members(B):[b];
  for(const x of s1)for(const y of s2)if(x!==y&&!hostile(x,y)&&!(BLOC(x)&&BLOC(x)===BLOC(y)))declare(x,y,true,true);
  /* allies outside the blocs answer the call more often than not */for(const p of st.ally.slice()){const[x,y]=p.split('|');const fr=x===a?y:y===a?x:null;if(!fr||BLOC(fr)||hostile(fr,b)||fr===b||!alive(fr))continue;if(fr!==st.player&&Math.random()<Math.min(.95,.65*tm(fr,'call',tm(fr,'ally')))){declare(fr,b,true,true);if(a===st.player)say(`Your ally the ${F[fr].short} join the war.`,a)}else if(fr!==st.player){st.ally=st.ally.filter(q=>q!==p);if(a===st.player)say(`The ${F[fr].short} will not fight with you, and the alliance is over.`,a)}}
  /* and allies of the side attacked come to its defence */for(const p of st.ally.slice()){const[x,y]=p.split('|');const fr=x===b?y:y===b?x:null;if(!fr||BLOC(fr)||fr===a||hostile(fr,a)||!alive(fr))continue;
   if(fr===st.player){st.allyCall=(st.allyCall||[]).filter(q=>q.b!==b||q.a!==a);st.allyCall.push({b,a,t:st.turn});continue}if(isHuman(fr))continue;
   if(Math.random()<Math.min(.95,.6*tm(fr,'call',tm(fr,'ally')))){declare(fr,a,true,true);if(b===st.player)say(`Your ally the ${F[fr].short} come to your defence.`,b);else if(a===st.player)say(`The ${F[fr].short} stand by their allies the ${F[b].short} and are at war with you.`,a)}}
  if(!quiet){const n1=s1.length>1?`The ${BN[A]}`:F[a].name,n2=s2.length>1?`the ${BN[B]}`:F[b].name;say(`${n1} and ${n2} are at war.`,a)}
  if(st.player!==a&&st.player!==b&&(s1.includes(st.player)||s2.includes(st.player)))say(`Your ${BN[BLOC(st.player)]==='Crown'?'colony':'state'} is called to war with the rest of the ${BN[BLOC(st.player)]}.`,st.player)}
 else if(!quiet)say(`${F[a].name} and ${F[b].name} are at war.`,a)}
function makePeace(a,b,quiet,noProp){const p=pk(a,b);if(!st.war.includes(p))return;if(!noProp&&(a===st.player||b===st.player))tpAdd(`Peace between the ${F[a].short} and the ${F[b].short}`,true);st.war=st.war.filter(x=>x!==p);delete st.warSince[p];for(const[sid,sg]of Object.entries(st.siege)){const s=st.armies.find(x=>x.id===sg.by);if(s&&(s.f===a||s.f===b))delete st.siege[sid]}
 if(!noProp){const A=BLOC(a),B=BLOC(b),s1=A&&isLead(a)?members(A):[a],s2=B&&isLead(b)?members(B):[b];
  for(const x of s1)for(const y of s2)if(x!==y)makePeace(x,y,true,true);
  for(const[f,o]of[[a,b],[b,a]]){const bl=BLOC(f);if(bl&&!isLead(f)){const L=leaderOf(bl);if(L&&hostile(L,o))leaveBloc(f)}}}
 if(!quiet)say(`Peace between ${F[a].name} and ${F[b].name}.`,a);dirtyOver=true}

function ally(a,b){const p=pk(a,b);if(!st.ally.includes(p)&&!hostile(a,b))st.ally.push(p)}
/* ---------------- AI ambitions: wars of their own, peace when it's no longer worth it, and buying land ---------------- */
const AGGR={us:.35,ny:.45,pa:.45,ne:.2,car:.8,oh:.9,ky:.9,mo:.9,gb:.3,lc:.15,mar:.1,spain:.1,csa:.5,pat:.2,fen:.6};
const strength=f=>powerF(f)+D.S.reduce((t,s)=>t+(st.own[s.id]===f?(st.gar[s.id]||0)/100:0),0);
function effStrength(t){/* what an attacker would really face: the target, its bloc, and some of its allies */
 let v=strength(t);const b=BLOC(t);if(b)for(const m of members(b))if(m!==t)v+=strength(m)*.7;
 for(const p of st.ally){const[x,y]=p.split('|');const o=x===t?y:y===t?x:null;if(o&&alive(o)&&BLOC(o)!==b)v+=strength(o)*.3}return v}
function border(f,t){let n=0;for(const r of D.R){if(r.k==='lake')continue;const a=st.own[r.a],b=st.own[r.b];if(a===f&&b===t||a===t&&b===f)n++}return n}
function grudge(f,t){return(st.grudge&&st.grudge[f]&&st.grudge[f][t])||0}
function addGrudge(f,t,n){if(!f||!t||f===t)return;st.grudge=st.grudge||{};st.grudge[f]=st.grudge[f]||{};st.grudge[f][t]=Math.min(5,(st.grudge[f][t]||0)+n)}
const WHY={land:'They want your land.',grudge:'They mean to take back what was taken from them.',chance:'They think you are weak.',bloc:'Old rivals see their chance.',balance:'No one power may be allowed to rule the lakes.',weak:'They strike while your strength is spent elsewhere.'};
const leaderF=()=>{if(!st._ldT||st._ldT!==st.turn){const r=Object.keys(F).filter(f=>alive(f)&&f!=='free').map(f=>[f,score(f)]).sort((a,b)=>b[1]-a[1]);st._ld=r.length>1&&r[0][1]>r[1][1]*1.4?r[0][0]:null;st._ldT=st.turn}return st._ld};
async function aiAmbitions(){if(st.mode!=='century')return;st.cool=st.cool||{};let declared=0;
 const fs=Object.keys(F).filter(f=>!isHuman(f)&&f!=='free'&&alive(f)&&D.S.some(s=>st.own[s.id]===f)).sort(()=>Math.random()-.5);
 for(const f of fs){if(declared||atWar(f)||(st.cool[f]||0)>st.turn)continue;const g=st.fac[f];if(g.gold<200)continue;
  const ind=F[f].troops==='ind',B=BLOC(f),lead=isLead(f);let best=null,bs=0;
  for(const t of Object.keys(F)){if(t===f||t==='free'||!alive(t)||allied(f,t)||hostile(f,t))continue;
   const tb=BLOC(t);if(B&&!lead&&tb)continue;/* only a bloc's leader can start a war with another bloc */
   const bord=border(f,t);if(!bord)continue;
   let ag=(AGGR[f]!=null?AGGR[f]:.3)*[.6,1,1.4][dif()]*tm(f,'war'),why='chance';if(tm(f,'opp',0)&&(atWar(t)||powerF(t)<strength(t)*.35)){ag*=1.7;why='weak'}if(grudge(f,t)&&!ind)ag*=1+.15*grudge(f,t)*tm(f,'grudge');
   if(BLOC(f)==='union'&&F[t].troops==='ind'){ag*=st.year>=1825&&st.year<=1865?1.5:1;why='land'}
   if(ind&&BLOC(t)==='union'){ag=grudge(f,t)?.25+.2*grudge(f,t):.05;why='grudge'}
   if(lead&&tb){ag*=.35;why='bloc'}
   if(t===st.player)ag*=1-.25*gw(f,t);/* your presents and good talk keep the peace with you */
   if(st.year>1803&&t===leaderF()&&t!==f){ag*=2.2;why='balance'}
   const ratio=(strength(f)+(B&&lead?members(B).filter(m=>m!==f).reduce((s,m)=>s+strength(m)*.7,0):0))/Math.max(1,effStrength(t));
   const need=(why==='grudge'?1.15:why==='balance'?1.05:why==='weak'?1.2:1.4)*tm(f,'odds');if(ratio<need)continue;
   const d=ag*Math.min(1.5,ratio-1)*Math.min(3,bord)/3*(g.gold>500?1:.6);if(d>bs){bs=d;best=[t,why]}}
  if(!best||Math.random()>bs*.12)continue;
  const[t,why]=best;declared++;declare(f,t,true);st.cool[f]=st.turn+12;
  for(const p of st.ally){const[x,y]=p.split('|');const o=x===t?y:y===t?x:null;if(o&&alive(o)&&o!=='free'&&!BLOC(o)&&!hostile(f,o)&&Math.random()<.5)declare(f,o,true,true)}
  const who=BLOC(t)&&members(BLOC(t)).length>1?`the ${BN[BLOC(t)]}`:F[t].name,by=lead&&BLOC(t)?`The ${BN[B]}`:F[f].name;
  say(`${by} declares war on ${who}.`,f);
  if(hostile(st.player,f))await ask('War',`<p>${esc(by)} ${lead&&BLOC(t)?'have':'has'} declared war${st.player===t?' on you':` on ${esc(who)}, and you are drawn in`}. ${WHY[why]}</p>`,[['ok','To arms','']])}
 /* buying land from the independent towns */
 for(const f of fs){const g=st.fac[f];if(g.gold<700||atWar(f)||Math.random()>.15)continue;
  const cand=D.S.filter(s=>st.own[s.id]==='free'&&ADJ[s.id].some(e=>st.own[e.to]===f));if(!cand.length)continue;const s=cand[Math.floor(Math.random()*cand.length)],price=landPrice(s,f);if(g.gold<price+300)continue;
  g.gold-=price;giveTo([s.id],f);say(F[f].troops==='ind'?`The people of ${s.n} join the ${F[f].name}.`:`${F[f].name} buys ${s.n} by treaty.`,f)}}
const landPrice=(s,f)=>{f=f||(st&&st.player);return Math.round((150+garBase(s)*.6+INC[s.k]*8)*(st?nat(f,'treaty',1)*fx(f,'treaty',1):1))};
async function aiTrade(){const wt=Object.keys(F).find(o=>o!=='free'&&alive(o)&&envoyWaiting(o,'trade'));if(Math.random()>.35&&!wt)return;const fs=Object.keys(F).filter(f=>f!=='free'&&alive(f)&&!(st.hot&&st.hot.includes(f))&&D.S.some(s=>st.own[s.id]===f));const a=wt||fs[Math.floor(Math.random()*fs.length)],b=wt?st.player:fs[Math.floor(Math.random()*fs.length)];if(wt&&(hostile(a,b)||traded(a,b))){envoyDone(wt);return}if(!a||!b||a===b||hostile(a,b)||traded(a,b)||trades(a)>=4||trades(b)>=4||grudge(a,b)>1||grudge(b,a)>1)return;
 if(b===st.player||a===st.player){const o=a===st.player?b:a;if(atWar(st.player)&&Math.random()<.5&&!envoyWaiting(o,'trade'))return;if(!envoyReady(o,'trade'))return;envoyDone(o);const k=await ask('A trade proposal',`<p>${esc(F[o].name)} propose a trade agreement: 8% more income for both of you until either goes to war with the other.</p>`,[['yes','Agree',''],['no','Decline','']]);if(k==='yes'){addTrade(a,b);say(`A trade agreement with the ${F[o].short}.`,st.player)}return}
 {const tw=tm(a,'trade')*tm(b,'trade');if(tw<1&&Math.random()>tw)return}addTrade(a,b)}
async function aiDiplomacy(){await aiTrade();await aiPacts();for(const p of st.war.slice()){if(!st.war.includes(p))continue;const[a,b]=p.split('|');const age=st.turn-(st.warSince[p]||0),pl=st.player;
  const sep=[a,b].some(f=>BLOC(f)&&!isLead(f)&&hostile(leaderOf(BLOC(f)),f===a?b:a));if(sep)continue;
  if(a===pl||b===pl){/* an AI enemy that is losing, or tired, may offer the player peace */const o=a===pl?b:a;if(age<6||(st.peaceAsk&&st.peaceAsk[o]||0)>st.turn)continue;
   const pc=peaceChance(o),waiting=envoyWaiting(o,'peace');if(!waiting&&Math.random()>pc*.5)continue;if(!envoyReady(o,'peace')){st.peaceAsk=st.peaceAsk||{};st.peaceAsk[o]=st.turn+1;continue}st.peaceAsk=st.peaceAsk||{};st.peaceAsk[o]=st.turn+6;envoyDone(o);
   const ws=warScore(o,pl),g=ws<-.25?Math.min(Math.round(st.fac[o].gold*.5/50)*50,400):ws>.3?Math.min(Math.round(st.fac[pl].gold*.4/50)*50,400):0,term=ws<-.25&&g>=100?{k:'theypay',g,txt:`They will pay you ${g} gold.`}:ws>.3&&g>=100?{k:'youpay',g,txt:`They want ${g} gold from you.`}:{k:'even',txt:'Each side keeps what it holds.'};
   const k=await ask('An offer of peace',`<p>${esc(F[o].name)} ${BLOC(o)&&isLead(o)?'and the rest of the '+BN[BLOC(o)]+' ':''}offer${BLOC(o)&&isLead(o)?'':'s'} peace. ${term.txt}</p>`,[['yes','Accept',''],['no','Fight on','']]);if(k==='yes')applyTerms(o,term);continue}
  const w=st.warStart&&st.warStart[p],now=countProv(),gainA=w?(now[a]||0)-(w[a]||0):0,gainB=w?(now[b]||0)-(w[b]||0):0,collapse=[a,b].some(f=>w&&(w[f]||0)>=3&&(now[f]||0)<=(w[f]||0)*.4);
  let ch=st.mode==='century'?.04+.03*Math.max(0,age-4):.02;if(Math.abs(gainA)+Math.abs(gainB)>0&&age>4)ch+=.1;ch+=Math.max(0,Math.max(ww(a),ww(b))-50)/100;if(collapse)ch*=.3;
  ch*=Math.sqrt(tm(a,'peace')*tm(b,'peace'));if(a==='csa'||b==='csa')ch=.01+Math.max(0,Math.max(ww(a),ww(b))-60)/120;/* the Civil War: neither side gives up lightly */
  if(age>4&&Math.random()<Math.min(.45,ch)){makePeace(a,b);for(const f of[a,b])if(st.cool)st.cool[f]=st.turn+10}}}
function peaceChance(f){/* how willing an AI faction is to make peace with the player */
 const p=pk(f,st.player),w=st.warStart&&st.warStart[p],now=countProv(),lost=w?(w[f]||0)-(now[f]||0):0,age=st.turn-(st.warSince[p]||0);
 return clamp(tm(f,'peace')*(.08+lost*.12+age*.015-(powerF(f)>powerF(st.player)*1.5?.2:0)+Math.max(0,ww(f)-50)/100+envBonus(st.player,f)-infOf(st.player)*.025),.02,.9)}
const powerF=f=>st.armies.filter(a=>a.f===f).reduce((t,a)=>t+powerA(a),0);

/* ---------------- AI ---------------- */
async function aiTurn(f){return st.aiOld&&st.aiOld[f]?aiTurnOld(f):aiTurnNew(f)}
/* ---------------- campaign AI v2: concentrate, defend, refit, then strike together ---------------- */
function aiMerge(f){for(const s of D.S){const here=st.armies.filter(a=>a.f===f&&a.at===s.id&&!Object.values(st.siege).some(sg=>sg.by===a.id));if(here.length<2)continue;
 here.sort((a,b)=>b.u.length-a.u.length);const main=here[0];for(const o of here.slice(1)){while(o.u.length&&main.u.length<12)main.u.push(o.u.shift());if(!o.u.length)st.armies=st.armies.filter(x=>x!==o)}}}
function threatTo(f,sid){/* enemy power that could reach this town next turn */let p=0;for(const b of st.armies){if(!hostile(f,b.f)||!seenA(b))continue;const s=SI[sid],o=SI[b.at];if(b.at===sid||ADJ[sid].some(e=>e.to===b.at)||Math.hypot(s.x-o.x,s.y-o.y)<120)p+=powerA(b)}return p}
const garPow=sid=>garUnits(sid).reduce((t,u)=>t+powerU(u),0)*(holdOf(sid)?1.6:1.15);
async function moveTo(a,dest,P,stage){const r=route(a,dest,P);if(!r)return false;a.path=stage&&r.steps.length>1?r.steps.slice(0,-1):r.steps;const was=a.at;await march(a);need=true;
 if(root&&!root.hidden&&a.at!==was&&hostile(a.f,st.player)&&visible(a)&&onScreen(SI[a.at]))await sleep(40);return true}
/* behaviours that can be switched per faction for testing; AIDEF is what the game plays */
const AIDEF={retreat:0,defend:0,relief:0,pin:0};
const aiOpt=(k,f)=>{const X=window.AIX;if(X&&X.grp){if(X.grp.includes(f)&&X.on&&k in X.on)return X.on[k];return AIDEF[k]}if(X&&k in X)return X[k];return AIDEF[k]};
const D2on=f=>{const X=window.AIX||{};return!(X.nodef2&&(!X.nd||X.nd.includes(f)))};
/* the computer's generals know only what their own towns, armies and ships can see (shared with allies) */
let AIV=null;const seenA=b=>!AIV||AIV.has(b.at);
function aiSight(f){const v=new Set(),R=SIGHT*(dif()===2?1.4:1),eyes=[];for(const a of st.armies)if(allied(a.f,f))eyes.push([apos(a),R]);for(const s of D.S)if(allied(st.own[s.id],f)){v.add(s.id);eyes.push([s,R*.55])}
 for(const s of D.S){if(v.has(s.id))continue;for(const[e,r]of eyes)if(Math.hypot(e.x-s.x,e.y-s.y)<r){v.add(s.id);break}}for(const l in D.L)if(Object.keys(st.fleet[l]||{}).some(g=>allied(g,f)&&st.fleet[l][g]>0))for(const p of D.L[l].ports)v.add(p);return v}
/* how far a power carries the war in the War of 1812, as it did. Britain fought a defensive war in the Canadas: it took the
   frontier posts across the border (Detroit, Michilimackinac, Fort Niagara, Ogdensburg, the Maine coast) but did not march
   into the heart of the United States. New England would not invade Canada at all: its governors kept their militia at
   home. Each still fights anyone who comes into its own country, and the limit is lifted once the war of 1812 is over. */
const POSTURE={gb:{front:1,also:['detroit','mackinac','prairie','ftniagara','buffalo','oswego','sackets','ogdensburg']},lc:{front:1,also:['plattsburgh','ogdensburg','sackets']},mar:{front:0,also:['castine','eastport']},ne:{front:0,also:[]}};
function postureOK(f,n){const P=POSTURE[f];if(st.skey!=='1812'||st.year>1815||isHuman(f)||!P)return true;if(P.also.includes(n))return true;const h=st.home||{};
 if(h[n]===f||BLOC(h[n])&&BLOC(h[n])===BLOC(f))return true;/* its own country, or a friend's, taken by the enemy */
 return !!P.front&&ADJ[n].some(e=>{const o=h[e.to];return o===f||!!BLOC(o)&&BLOC(o)===BLOC(f)})}
async function aiTurnNew(f){AIV=fogOn()?aiSight(f):null;try{return await aiTurnNew0(f)}finally{AIV=null}}
async function aiTurnNew0(f){const g=st.fac[f],atw=atWar(f);
 aiBuild(f);aiTransport(f);aiCanalShips(f);aiTrain(f,atw);aiShare(f);brigAI(f);mercAI(f);sickAI(f);
 if(income(f)<0&&g.gold<120){const own=st.armies.filter(x=>x.f===f);const all=own.flatMap(x=>x.u.map(u=>[x,u])).sort((p,q)=>powerU(p[1])-powerU(q[1]));for(let k=0;k<2&&all.length>1&&income(f)<0;k++){const[x,u]=all.shift();x.u=x.u.filter(y=>y!==u);g.mp=(g.mp||0)+MEN(u.t)*u.s*.8}st.armies=st.armies.filter(x=>x.u.length)}
 for(const[l,lk]of Object.entries(D.L)){const fl=st.fleet[l],yard=lk.ports.find(p=>canYard(p,f,l));if(!yard)continue;if(lk.river&&!atw&&Math.random()<.85)continue;const building=st.build.filter(b=>b.lake===l&&b.f===f).length;
  const foe=Object.keys(fl).filter(o=>o!==f&&(hostile(o,f)||BLOC(o)&&BLOC(o)!==BLOC(f))).reduce((t,o)=>Math.max(t,fleetPow(l,o)),0);
  if(g.gold>=shipCost(l,f)+80&&fleetPow(l,f)+building<=foe+1&&(atw||Math.random()<.25)){g.gold-=shipCost(l,f);st.build.push({lake:l,f,t:Math.max(1,2-fx(f,'ship',0)),k:nextKind(f,l)})}}
 for(const[sid,sg]of Object.entries(st.siege)){const a=st.armies.find(x=>x.id===sg.by);if(!a||a.f!==f)continue;const prog=sg.t/(holdOf(sid)||1),gp=garUnits(sid).reduce((t,u)=>t+powerU(u),0);if(prog>=.34&&powerA(a)>gp*(2.2-1.4*prog-(sg.w&&sg.w.mine?.35:0)-(sg.w&&sg.w.battery?.15:0))){stormPrep(sid);await battle(a,armyAt(sid).filter(b=>hostile(f,b.f)),sid,true)}}
 if(!(window.AIX||{}).nomerge)aiMerge(f);
 const ind=F[f].troops==='ind',mine=D.S.filter(s=>st.own[s.id]===f);
 const free=st.armies.filter(x=>x.f===f&&!Object.values(st.siege).some(sg=>sg.by===x.id));if(!free.length)return;
 const used=new Set(),PA=new Map(free.map(a=>[a,paths(a)])),reach=(a,n)=>{const d=PA.get(a).dist[n];return d==null?null:d/Math.max(1,mpOf(a))};
 const hostTowns=new Set(D.S.filter(s=>hostile(f,st.own[s.id])).map(s=>s.id));
 const nearFront=sid=>{let m=1e9;for(const h of hostTowns){const a=SI[sid],b=SI[h];m=Math.min(m,Math.hypot(a.x-b.x,a.y-b.y))}return m};
 /* 1. armies in danger fall back on a fort or a friend */
 for(const a of free){if(!aiOpt('retreat',f))break;const here=SI[a.at],mine_=st.own[a.at]===f,danger=threatTo(f,a.at)-(mine_?garPow(a.at):0);if(danger<=powerA(a)*1.4)continue;
  const opts=Object.entries(PA.get(a).dist).filter(([n,c])=>allied(st.own[n],f)&&c<=mpOf(a)&&threatTo(f,n)<powerA(a)+garPow(n)+st.armies.filter(b=>b.f===f&&b.at===n&&b!==a).reduce((t,b)=>t+powerA(b),0)).map(([n])=>n);
  if(!opts.length)continue;opts.sort((x,y)=>(holdOf(y)||0)+(armyAt(y).some(b=>b.f===f)?2:0)-(holdOf(x)||0)-(armyAt(x).some(b=>b.f===f)?2:0));
  if(opts[0]!==a.at){used.add(a);(window.AISTAT||{}).retreat=((window.AISTAT||{}).retreat||0)+1;await moveTo(a,opts[0],PA.get(a))}}
 /* 2. refit: worn-out armies go home to a barracks town */
 for(const a of free){if((window.AIX||{}).norefit)break;if(used.has(a))continue;const avg=a.u.reduce((t,u)=>t+u.s,0)/a.u.length;if(avg>=.55||!atw&&avg>=.75)continue;
  if(st.own[a.at]===f&&bl(a.at,'bar')>=1){used.add(a);continue}
  if(window.AISTAT)AISTAT.refit=(AISTAT.refit||0)+1;const home=mine.filter(s=>bl(s.id,'bar')>=1&&reach(a,s.id)!=null).sort((x,y)=>reach(a,x.id)-reach(a,y.id)+(nearFront(y.id)<nearFront(x.id)?.3:0))[0];if(home){used.add(a);await moveTo(a,home.id,PA.get(a))}}
 /* winter quarters: armies cut off from supply as winter comes fall back to a friendly town */
 if(st.season===2||st.season===3)for(const a of free){if(used.has(a)||!st.armies.includes(a))continue;if(supplyOf(a).k!=='cut')continue;const home=Object.entries(PA.get(a).dist).filter(([n,d])=>srcOK(n,f)&&d<=mpOf(a)*1.5).sort((x,y)=>x[1]-y[1])[0];if(home){used.add(a);if(window.AISTAT)AISTAT.winter=(AISTAT.winter||0)+1;await moveTo(a,home[0],PA.get(a))}}
 if(!atw){/* peace: keep the armies on the frontier with the likeliest enemy */
  for(const a of free){if(used.has(a)||Math.random()<.6)continue;const rivals=D.S.filter(s=>{const o=st.own[s.id];return o&&o!=='free'&&o!==f&&!allied(o,f)});if(!rivals.length)continue;
   const border=mine.filter(s=>ADJ[s.id].some(e=>rivals.some(r=>r.id===e.to))&&reach(a,s.id)!=null&&reach(a,s.id)<=2);if(!border.length)continue;
   const b=border.sort((x,y)=>(bl(y.id,'bar')+SI[y.id].t)-(bl(x.id,'bar')+SI[x.id].t))[0];if(b.id!==a.at)await moveTo(a,b.id,PA.get(a))}return}
 /* 3. defend: a threatened town gets the nearest army that can stop the threat */
 for(const s of mine){if(!aiOpt('defend',f))break;const th=threatTo(f,s.id);if(!th)continue;const have=garPow(s.id)+st.armies.filter(b=>b.f===f&&b.at===s.id).reduce((t,b)=>t+powerA(b),0);if(have>=th*1.1)continue;
  const val=[1,2,4,7][s.t]+(D.P[PROV_OF[s.id]].cap===s.id?3:0)+(holdOf(s.id)?2:0);if(val<3&&th>have*2.5)continue;
  const c=free.filter(a=>!used.has(a)&&reach(a,s.id)!=null&&reach(a,s.id)<=1.05&&powerA(a)+have>=th*.9).sort((x,y)=>reach(x,s.id)-reach(y,s.id))[0];
  if(c){used.add(c);if(window.AISTAT)AISTAT.defend=(AISTAT.defend||0)+1;if(c.at!==s.id)await moveTo(c,s.id,PA.get(c))}}
 if(ind&&Math.random()<.15&&!st.scn)return;/* the nations rest some seasons */
 /* armies holding a threatened town stay unless the town can hold without them */
 if(aiOpt('pin',f))for(const a of free){if(used.has(a)||st.own[a.at]!==f)continue;const th=threatTo(f,a.at);if(!th)continue;const rest=garPow(a.at)+st.armies.filter(b=>b!==a&&b.f===f&&b.at===a.at&&!used.has(b)).reduce((t,b)=>t+powerA(b),0);if(rest<th*1.1)used.add(a)}
 /* 4. strike: choose objectives and send enough strength to take them, together */
 const objs=[];
 for(const n of new Set([...hostTowns,...st.armies.filter(b=>hostile(f,b.f)&&seenA(b)).map(b=>b.at)])){const s=SI[n],foe=armyAt(n).filter(b=>hostile(f,b.f)&&seenA(b)),ht=hostile(f,st.own[n]);
  if(ht&&!ADJ[n].some(e=>allied(st.own[e.to],f))&&!(LAKE_OF[n]||[]).some(l=>allied(lakeCtl(l)||'',f)))continue;
  const def=foe.reduce((t,b)=>t+powerA(b),0)+(ht?garPow(n):0),sup=threatTo(st.own[n]||'free',n)*0;/* nearby relief is judged by the defence of the town itself */
  const val=(ht?[0,3,6,10][s.t]+(D.P[PROV_OF[n]].cap===n?3:0)+(holdOf(s.id)&&s.k!=='city'?1:0):2)+(foe.length?3+foe.reduce((t,b)=>t+b.u.length,0)*.3:0)+(scnGoal(f,n)&&ht?9:0);objs.push({n,def,val,fort:!!holdOf(s.id)&&ht&&!foe.length})}
 for(const a of free){if(used.has(a)||!st.armies.includes(a))continue;if(Object.values(st.siege).some(sg=>sg.by===a.id))continue;
  const P=paths(a),pw=powerA(a);let best=null,bs=0;
  for(const[n,cst]of Object.entries(P.dist)){if(n===a.at)continue;const s=SI[n],foe=armyAt(n).filter(b=>hostile(f,b.f)&&seenA(b)),ht=hostile(f,st.own[n]);if(!foe.length&&!ht)continue;
   const reachT=cst/Math.max(1,mpOf(a));if(reachT>(ind?1.4:2))continue;if(ht&&!postureOK(f,n))continue;if(ht&&!ADJ[n].some(e=>allied(st.own[e.to],f))&&!(LAKE_OF[n]||[]).some(l=>allied(lakeCtl(l)||'',f)))continue;
   const fort=ht&&holdOf(s.id)&&s.k!=='city',dmul=1.15*(fort?[1,1.35,1.6,1.9][holdOf(s.id)]:ht?1.15:1)*(st.season===3?1.05:1),gr=ht?garUnits(n).reduce((t,u)=>t+powerU(u),0):0;
   const exact=!(window.AIX||{}).oldodds,siege=exact&&fort&&!foe.length,def=exact?(siege?gr*.5:(foe.reduce((t,b)=>t+powerA(b),0)+gr)*dmul/1.25*1.15):foe.reduce((t,b)=>t+powerA(b),0)+(ht?garPow(n):0);
   /* friends already heading there, or close enough to join in */
   const help=st.armies.filter(b=>b!==a&&b.f===f&&b.path&&b.path.length&&b.path[b.path.length-1].to===n).reduce((t,b)=>t+powerA(b),0);
   if(pw+help*.8<def*[1.4,1.25,1.12][dif()])continue;
   const D2=D2on(f),relief=D2&&aiOpt('relief',f)&&!ht&&foe.length&&allied(st.own[n],f)?(st.siege[n]?6:3)+[0,1,2,4][s.t]:0,lost=D2&&aiOpt('relief',f)&&ht&&(st.skey==='1800'?s.o1800:s.o)===f?2:0;const val=(ht?[0,3,6,10][s.t]+(D.P[PROV_OF[n]].cap===n?3:0):2)+(foe.length?3:0)+relief+lost;/* the nations make war as they did: they fight for their own country, and strike settlers' towns to burn and plunder rather than to hold them */
   const o0=st.skey==='1800'?s.o1800:s.o,settler=ind&&ht&&st.home&&st.home[n]&&F[st.home[n]]&&F[st.home[n]].troops!=='ind'&&o0!==f&&(F[o0]||{}).troops!=='ind';
   if(settler&&!scnGoal(f,n)&&!ADJ[n].some(e=>st.own[e.to]===f&&(st.skey==='1800'?SI[e.to].o1800:SI[e.to].o)===f)){if(Math.random()<.85)continue}
   const sc=val/(1+reachT)*Math.min(2,(pw+help*.8)/(def+1))*(settler?.35:1);if(sc>bs){bs=sc;best=n}}
  if(!best&&ind&&Math.random()<.5){const tgt=ADJ[a.at].map(e=>e.to).filter(n=>hostile(f,st.own[n])&&!armyAt(n).some(b=>hostile(f,b.f))&&st.fac[st.own[n]]);if(tgt.length){used.add(a);a.from=a.at;const n=tgt[Math.floor(Math.random()*tgt.length)],was=a.at;a.at=n;raid(a,n);if(a.at===n)a.at=was;continue}}
  if(!best&&!D2on(f)){const threat=D.S.filter(s=>st.own[s.id]===f&&st.armies.some(b=>hostile(f,b.f)&&ADJ[s.id].some(e=>e.to===b.at)));if(threat.length&&P.dist[threat[0].id]!=null&&threat[0].id!==a.at)best=threat[0].id}
  if(!best)continue;used.add(a);if(window.AISTAT)AISTAT.strike=(AISTAT.strike||0)+1;const r=route(a,best,P);if(!r)continue;a.path=r.steps;const was=a.at;await march(a);need=true;if(root&&!root.hidden&&a.at!==was&&hostile(f,st.player)&&visible(a)&&onScreen(SI[a.at]))await sleep(40)}
 /* 4b. hold the line: armies that are not striking guard the threatened towns most worth saving */
 if(D2on(f)&&!(window.AIX||{}).no4b){const hv=sid=>garPow(sid)+st.armies.filter(b=>b.f===f&&b.at===sid&&(used.has(b)||!free.includes(b))).reduce((t,b)=>t+powerA(b),0);
  for(const a of free){if(used.has(a)||!st.armies.includes(a)||st.own[a.at]!==f||unr(a.at)<60||a.u.length>5)continue;if(st.armies.some(b=>b!==a&&b.f===f&&b.at===a.at&&used.has(b)))continue;used.add(a);if(window.AISTAT)AISTAT.police=(AISTAT.police||0)+1}
  /* an army already standing in a threatened town stays if the town falls without it */
  for(const a of free){if(used.has(a)||!st.armies.includes(a)||!allied(st.own[a.at],f))continue;const th=threatTo(f,a.at);if(!th)continue;const rest=hv(a.at);if(rest<th*1.05&&powerA(a)+rest>=th*.7){used.add(a);if(window.AISTAT)AISTAT.hold=(AISTAT.hold||0)+1}}
  const thr=mine.map(s=>({s,th:threatTo(f,s.id)})).filter(o=>o.th>0).map(o=>({...o,have:hv(o.s.id),val:[1,2,4,7][o.s.t]+(D.P[PROV_OF[o.s.id]].cap===o.s.id?4:0)+(holdOf(o.s.id)?2:0)+(bl(o.s.id,'bar')+bl(o.s.id,'mkt'))})).filter(o=>o.have<o.th*1.05).sort((x,y)=>y.val-x.val);
  for(const o of thr){const c=free.filter(a=>!used.has(a)&&st.armies.includes(a)&&reach(a,o.s.id)!=null&&reach(a,o.s.id)<=1&&powerA(a)+o.have>=o.th*.85).sort((x,y)=>powerA(x)-powerA(y))[0];
   if(c){used.add(c);if(window.AISTAT)AISTAT.defend=(AISTAT.defend||0)+1;if(c.at!==o.s.id)await moveTo(c,o.s.id,PA.get(c))}}}
 /* weak armies with nothing to do join the strongest army nearby */
 for(const a of free){if(used.has(a)||!st.armies.includes(a)||(window.AIX||{}).nojoin)continue;const pal=st.armies.filter(b=>b!==a&&b.f===f&&powerA(b)>powerA(a)&&reach(a,b.at)!=null&&reach(a,b.at)<=1.2&&b.u.length+a.u.length<=12).sort((x,y)=>powerA(y)-powerA(x))[0];if(pal){used.add(a);await moveTo(a,pal.at,PA.get(a))}}
 /* 5. the rest move up to the front town nearest the enemy */
 for(const a of free){if((window.AIX||{}).nofront)break;if(used.has(a)||!st.armies.includes(a))continue;const fr=mine.filter(s=>reach(a,s.id)!=null&&reach(a,s.id)<=2).sort((x,y)=>nearFront(x.id)-nearFront(y.id))[0];if(fr&&fr.id!==a.at&&nearFront(fr.id)<nearFront(a.at)-20)await moveTo(a,fr.id,PA.get(a))}}

async function aiTurnOld(f){const g=st.fac[f],atw=atWar(f);
 aiBuild(f);aiTransport(f);aiCanalShips(f);aiTrain(f,atw);
 if(income(f)<0&&g.gold<120){/* cannot pay its troops: send the weakest home */const own=st.armies.filter(x=>x.f===f);const all=own.flatMap(x=>x.u.map(u=>[x,u])).sort((p,q)=>powerU(p[1])-powerU(q[1]));for(let k=0;k<2&&all.length>1&&income(f)<0;k++){const[x,u]=all.shift();x.u=x.u.filter(y=>y!==u);g.mp=(g.mp||0)+MEN(u.t)*u.s*.8}st.armies=st.armies.filter(x=>x.u.length)}
 for(const[l,lk]of Object.entries(D.L)){const fl=st.fleet[l],yard=lk.ports.find(p=>st.own[p]===f&&SI[p].k==='naval'&&!st.siege[p]);if(!yard)continue;const building=st.build.filter(b=>b.lake===l&&b.f===f).length;
  const foe=Object.keys(fl).filter(o=>o!==f&&(hostile(o,f)||BLOC(o)&&BLOC(o)!==BLOC(f))).reduce((t,o)=>Math.max(t,fleetPow(l,o)),0);
  if(g.gold>=330&&fleetPow(l,f)+building<=foe+1&&(atw||Math.random()<.25)){g.gold-=250;st.build.push({lake:l,f,t:Math.max(1,2-fx(f,'ship',0))})}}
 if(!atw)return;
 if(F[f].troops==='ind'&&Math.random()<.3)return;/* the nations act more cautiously */
 for(const a of st.armies.filter(x=>x.f===f)){if(!st.armies.includes(a))continue;if(Object.values(st.siege).some(sg=>sg.by===a.id))continue;
  const P=paths(a),pw=powerA(a);let best=null,bs=0;
  for(const[n,c]of Object.entries(P.dist)){if(n===a.at)continue;const s=SI[n],foe=armyAt(n).filter(b=>hostile(f,b.f)),ht=hostile(f,st.own[n]);if(!foe.length&&!ht)continue;
   const reachT=c/Math.max(1,mpOf(a));if(reachT>(F[f].troops==='ind'?1.4:2))continue;if(ht&&!ADJ[n].some(e=>allied(st.own[e.to],f))&&!(LAKE_OF[n]||[]).some(l=>allied(lakeCtl(l)||'',f)))continue;
   const def=foe.reduce((t,b)=>t+powerA(b),0)+(ht?garUnits(n).reduce((t,u)=>t+powerU(u),0)*(holdOf(s.id)?1.6:1.15):0);if(pw<def*1.25)continue;
   const val=(ht?[0,3,6,10][s.t]+(D.P[PROV_OF[n]].cap===n?3:0):2)+(foe.length?3:0);const sc=val/(1+reachT)*Math.min(2,pw/(def+1));if(sc>bs){bs=sc;best=n}}
  if(!best){const threat=D.S.filter(s=>st.own[s.id]===f&&st.armies.some(b=>hostile(f,b.f)&&ADJ[s.id].some(e=>e.to===b.at)));if(threat.length&&P.dist[threat[0].id]!=null&&threat[0].id!==a.at)best=threat[0].id}
  if(!best)continue;const r=route(a,best,P);if(!r)continue;a.path=r.steps;const was=a.at;await march(a);need=true;if(root&&!root.hidden&&a.at!==was&&hostile(f,st.player)&&visible(a)&&onScreen(SI[a.at]))await sleep(40)}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function costOf(f,t){return Math.round(U[t].c*fx(f,'cost',1)*((t==='can'||t==='mil')?fx(f,'milcost',1):1)*nat(f,'trainC',1)*(KHORSE[t]?nat(f,'cavC',1):1))}
function recruitable(f,s){if(!s||st.own[s.id]!==f)return[];const tr=F[f].troops;const indK=()=>['war'].concat(has(f,'horse')?['cav']:[],Object.keys(U).filter(k=>k!=='war'&&k!=='cav'&&unitOK(f,k)&&(!U[k].tech||has(f,U[k].tech))&&(s.t||1)>=U[k].need));if(s.k==='native')return tr==='ind'?indK():[];
 if(tr==='ind')return indK();
 return Object.entries(U).filter(([k,u])=>unitOK(f,k)&&s.t>=u.need&&k!=='war'&&!(k==='drg'&&s.k!=='city'&&s.t<3)&&!(u.tech&&!has(f,u.tech))).map(([k])=>k)}
function recruit(f,sid,t,quiet){const g=st.fac[f],c=costOf(f,t);if(g.gold<c)return false;g.gold-=c;
 let a=armyAt(sid).find(x=>x.f===f&&x.u.length<12);
 if(!a){const names=GENS[f]||['Officer'],used=new Set(st.armies.map(x=>x.n));let nm0=names.find(x=>!used.has(x));if(!nm0)nm0=names[st.nid%names.length]+' '+['II','III','IV','V'][st.nid%4];a={id:st.nid++,f,n:nm0,title:'New command',at:sid,from:sid,u:[],mp:0,path:[]};st.armies.push(a)}
 const tr=F[f].troops,nm={line:'Regiment of Foot',reg:'Infantry regiment',lt:'Light company',rif:'Rifle company',can:'Militia',mil:'Volunteers',war:'Warriors',cav:tr==='ind'?'Mounted warriors':'Mounted riflemen',drg:'Dragoons',art:'Battery'}[t];
 a.u.push({t,n:`${SI[sid].n} ${nm}`,s:.7,v:0});a.mp=0;if(!quiet)say(`${U[t].n} raised at ${SI[sid].n}.`,f);return a}

/* a nation with far more gold than it can spend sends half the surplus to the ally that needs it most, rather than sitting on it */
function aiShare(f){const g=st.fac[f];if(!g||st.scn||isHuman(f))return;const towns=D.S.filter(s=>st.own[s.id]===f).length,cap=2500+400*towns;if(g.gold<=cap)return;
 const pals=Object.keys(st.fac).filter(o=>o!==f&&o!=='free'&&alive(o)&&allied(o,f));if(!pals.length)return;
 const to=pals.sort((a,b)=>((atWar(b)?1:0)-(atWar(a)?1:0))||(st.fac[a].gold-st.fac[b].gold))[0],amt=Math.round((g.gold-cap)*.5/50)*50;if(amt<100)return;
 g.gold-=amt;st.fac[to].gold+=amt;if(isHuman(to))msgAdd({k:'dip',t:`${F[f].name} sends you ${amt} gold`,html:`<p>Your allies in ${esc(F[f].name)} have more in their treasury than they can use, and send ${amt} gold for the common cause.</p>`})}
/* ---------------- temperaments of the computer's factions ----------------
Each faction the computer plays has a temperament: its usual character, or now and then that of a new leader. It shapes
when it goes to war, how hard a battle it will take on, when it makes peace, whether it trades, how it treats its allies,
whether it will sell land, and what it builds. The temperament is shown on the diplomacy screen. */
const TEMPER={
 exp:{n:'Expansionist',d:'Hungry for land. Quick to make war on a weaker neighbour and slow to give back what it has taken.',war:1.3,odds:.95,peace:.7,trade:.9,ally:.9,sell:.6,bias:{bar:1.4,road:1.3}},
 cau:{n:'Cautious',d:'Guards what it has. Rarely starts a war, fights only with the odds well in its favour, and takes peace when it is offered.',war:.5,odds:1.35,peace:1.5,trade:1,ally:1.15,sell:.8,bias:{def:2,church:1.3}},
 mer:{n:'Mercantile',d:'Lives by trade. Welcomes agreements, dislikes wars that close its markets, and builds markets and harbours first.',war:.6,odds:1.15,peace:1.35,trade:1.6,ally:1,sell:1,bias:{mkt:1.5,port:1.5,road:1.2,inn:1.4}},
 loy:{n:'Loyal',d:'Keeps its word. Stands by its allies, answers their call to war, and is not easily turned against them.',war:.8,odds:1.1,peace:1,trade:1.1,ally:1.5,call:.95,sell:.7},
 prd:{n:'Proud',d:'Never forgets an insult. Holds a grudge, fights on when beaten, and asks a high price for its land or for peace.',war:1.1,odds:1,peace:.55,trade:.8,ally:.9,sell:.3,grudge:1.6,bias:{bar:1.2}},
 opp:{n:'Opportunist',d:'Strikes where others are weak: a neighbour already at war elsewhere, or one whose armies are gone.',war:1,odds:1.05,peace:1.1,trade:1.1,ally:.8,sell:.9,opp:1}};
const TEMPER0={us:'exp',ny:'mer',pa:'mer',ne:'cau',car:'prd',oh:'exp',ky:'exp',mo:'exp',gb:'cau',lc:'loy',mar:'loy',spain:'cau',csa:'prd',pat:'prd',fen:'opp',
 conf:'prd',miami:'prd',lenape:'cau',wyandot:'loy',odawa:'loy',ojibwe:'cau',miss:'loy',pota:'opp',sauk:'prd',six:'loy',cherokee:'mer',chickasaw:'opp'};
function tempRoll(f,first){/* mostly the faction's usual character; sometimes a leader with his own */const d=TEMPER0[f]||'cau',ks=Object.keys(TEMPER);return Math.random()<(first?.8:.55)?d:ks[Math.floor(Math.random()*ks.length)]}
function tempKey(f){if(!st||!F[f]||f==='free')return null;st.temper=st.temper||{};if(!TEMPER[st.temper[f]])st.temper[f]=tempRoll(f,true);return st.temper[f]}
const tempOf=f=>TEMPER[tempKey(f)]||null;
/* a temperament's number for a computer faction; humans decide for themselves */
const tm=(f,k,def=1)=>{if(!st||!f||isHuman(f))return def;const t=tempOf(f);return t&&t[k]!=null?t[k]:def};
const tmBias=(f,b)=>{const t=!isHuman(f)&&tempOf(f);return t&&t.bias&&t.bias[b]||1};
function tempNewLeader(f){/* a change of leader may change the character of the government */if(!st||!F[f]||f==='free')return;st.temper=st.temper||{};const was=st.temper[f],now=tempRoll(f,false);st.temper[f]=now;
 if(was&&was!==now&&f!==st.player&&!isHuman(f)&&(border(f,st.player)||hostile(f,st.player)||allied(f,st.player)))say(`The new leader of the ${F[f].short} is ${TEMPER[now].n.toLowerCase()}, where the last was ${TEMPER[was].n.toLowerCase()}.`,f)}
function tempLine(f){const t=tempOf(f);if(!t||isHuman(f))return'';return`<span class="temper" title="${esc(t.d)}">${esc(t.n)}</span>`}

/* ---------------- defensive alliances ----------------
A faction the computer plays that is threatened by a stronger, warlike neighbour looks for friends among that neighbour's
other enemies and victims. If one of them is you, its envoy brings you the offer. */
function threatOf(f){/* the most dangerous faction bearing on f: an enemy at war with it, or a much stronger warlike neighbour */let best=null,bs=0;const sf=Math.max(1,strength(f));
 for(const t of Object.keys(F)){if(t===f||t==='free'||!alive(t)||allied(f,t)||(BLOC(f)&&BLOC(f)===BLOC(t)))continue;const at=hostile(f,t),bd=border(f,t);if(!at&&!bd)continue;
  const r=strength(t)/sf,warlike=(AGGR[t]!=null?AGGR[t]:.3)*tm(t,'war')+(grudge(t,f)?.3:0);const sc=at?r*1.5:r>=1.5&&warlike>=.35?r*warlike:0;if(sc>bs){bs=sc;best=t}}
 return bs>=1.2?best:null}
async function allyCalls(){/* an ally of yours has been attacked: will you stand by it? */const pl=st.player,q=st.allyCall||[];st.allyCall=[];
 for(const c of q){const{b,a}=c;if(!alive(b)||!alive(a)||!allied(pl,b)||hostile(pl,a)||!hostile(b,a)||st.turn-c.t>2)continue;
  const k=await ask('An ally is attacked',`<p>Your allies, the ${esc(F[b].name.replace(/^The /,""))}, have been attacked by ${esc(F[a].name)}. They call on you to honour the alliance.</p>`,[['yes','Stand by them',`War with the ${F[a].short}.`],['no','Stay out of it',`The alliance with the ${F[b].short} ends, and they will remember it.`]]);
  if(k==='yes'){declare(pl,a,true,true);say(`You go to war with the ${F[a].short} at the side of the ${F[b].short}.`,pl)}else{st.ally=st.ally.filter(p=>p!==pk(pl,b));addGrudge(b,pl,1);say(`The ${F[b].short} end their alliance with you.`,pl)}}}
async function aiPacts(){await allyCalls();if(st.mode!=='century'||st.scn)return;st.pactCool=st.pactCool||{};const pl=st.player;
 const fs=Object.keys(F).filter(f=>f!=='free'&&alive(f)&&!isHuman(f)&&!BLOC(f)&&(st.pactCool[f]||0)<=st.turn).sort(()=>Math.random()-.5);
 for(const f of fs){if(Math.random()>.3&&!envoyWaiting(f,'ally'))continue;const T=threatOf(f);if(!T)continue;const mine=st.ally.filter(p=>p.split('|').includes(f)).length;if(mine>=2)continue;
  const cands=Object.keys(F).filter(o=>o!==f&&o!==T&&o!=='free'&&alive(o)&&!hostile(o,f)&&!allied(o,f)&&(!BLOC(o)||o===pl&&!BLOC(pl))&&grudge(f,o)<2&&grudge(o,f)<2&&(hostile(o,T)||border(o,T)&&strength(T)>strength(o)*1.2)&&(border(o,f)||border(o,T)));
  if(!cands.length)continue;const o=cands.sort((a,b)=>(hostile(b,T)-hostile(a,T))||(strength(b)-strength(a)))[0];
  if(o===pl){if(!envoyReady(f,'ally')){st.pactCool[f]=st.turn+1;continue}envoyDone(f);st.pactCool[f]=st.turn+8;
    const why=hostile(o,T)?`You are both at war with the ${F[T].short}.`:`The ${F[T].short} threaten you both.`,t=tempOf(f);
    const k=await ask('An alliance is offered',`<p>${esc(F[f].name)} send an envoy to propose an alliance. ${esc(why)}</p>${t?`<p class="mut">Their government is ${esc(t.n.toLowerCase())}: ${esc(t.d)}</p>`:''}<p class="mut">Allies are expected to join each other's wars.</p>`,[['yes','Accept',''],['no','Decline','']]);
    if(k==='yes'){ally(pl,f);say(`An alliance with the ${F[f].short}.`,pl)}continue}
  st.pactCool[f]=st.turn+6;
  if(isHuman(o))continue;
  const p=.25*tm(f,'ally')*tm(o,'ally')*(hostile(o,T)?1.6:1);if(Math.random()>p)continue;
  ally(f,o);
  if(border(f,pl)||border(o,pl)||hostile(T,pl)||T===pl)say(`The ${F[f].short} and the ${F[o].short} make an alliance against the ${F[T].short}.`,f)}}

/* ---------------- buildings, manpower and training ---------------- */
const catOf=t=>KGUN[t]?'gun':KHORSE[t]?'horse':KLIGHT[t]&&t!=='war'?'light':'line';
const NEED={hg:2,ash:2,mr:2,met:2,cno:1,qor:2,nwmp:2,sco:1,rw:2,chf:3,gre:3,uct:2,eng:2,rep:3,rkt:2,hart:3,how:3,can:1,mil:1,war:1,line:2,reg:2,cav:2,art:2,lt:3,rif:3,drg:3,gat:3,zou:3,shp:3,mi:2},TT={hg:2,ash:2,mr:2,met:2,cno:1,qor:2,nwmp:2,sco:1,rw:1,chf:2,gre:2,uct:2,eng:2,rep:2,rkt:2,hart:2,how:3,can:1,mil:1,war:1,line:2,reg:2,cav:2,art:2,lt:2,rif:2,drg:2,gat:2,zou:2,shp:2,mi:2};
const MPG={village:20,town:36,city:62,native:30,naval:22,fort_wood:10,fort_earth:12,fort_stone:12};
function mpGrowth(f){let g=0;for(const s of D.S)if(st.own[s.id]===f&&!st.siege[s.id])g+=mpTown(s)*(1-.8*unr(s.id)/100);return Math.round(g*(F[f].troops==='ind'?1.15:1)*nat(f,'mp',1)*fx(f,'pop',1))}
const mpCap=f=>mpGrowth(f)*6+400;
const mpG=f=>Math.round(mpGrowth(f)*aiMul(f));
function trainable(f,s){/* every kind of troop this faction can ever raise here, with the reason it can't yet */
 if(!s||st.own[s.id]!==f)return[];const tr=F[f].troops;
 const kinds=tr==='ind'?['war','cav',...Object.keys(U).filter(k=>k!=='war'&&k!=='cav'&&unitOK(f,k))]:Object.entries(U).filter(([k,u])=>k!=='war'&&unitOK(f,k)).map(([k])=>k);
 return kinds.map(t=>{const u=U[t];let why='';const b=bl(s.id,'bar');
  if(tr==='ind'&&t==='cav'&&!has(f,'horse'))why='Research: Mounted warriors';else if(u.tech&&!has(f,u.tech))why=`Research: ${TECHI[u.tech]?TECHI[u.tech].n:u.tech}`;
  else if(unr(s.id)>=60)why='Too restless to raise troops';else if(b<NEED[t])why=`Needs a ${bName(f,'bar',NEED[t]).toLowerCase()}`;else if(KGUN[t]&&tr!=='ind'&&bl(s.id,'art')<(t==='hart'||t==='how'||t==='gat'?2:1))why=`Needs ${(t==='hart'||t==='how'||t==='gat'?'an arsenal':'a gun park')}`;else if(KGUN[t]&&tr==='ind'&&bl(s.id,'wks')<1)why=`Needs ${bName(f,'wks',1,s.id).toLowerCase()}`;else if(KHORSE[t]&&tr!=='ind'&&bl(s.id,'stab')<1)why='Needs horse lines';
  else if(st.siege[s.id])why='Under siege';else if(st.train.filter(q=>q.sid===s.id).length>=Math.max(1,b))why='Training places full';else if(poolNeed(t)&&poolOf(s.id)[poolNeed(t)]<1){const k=poolNeed(t),c=poolCap(s.id)[k];why=c?`No ${POOLN[k].toLowerCase()} ready: next in ${Math.ceil((1-poolOf(s.id)[k])/poolRate(s.id,k))} season${Math.ceil((1-poolOf(s.id)[k])/poolRate(s.id,k))>1?'s':''}`:`No ${POOLN[k].toLowerCase()} raised here`}
  else if(st.fac[f].gold<costOf(f,t))why='Not enough gold';else if((st.fac[f].mp||0)<MEN(t))why='Not enough men';return{t,why}})}
function startTrain(f,sid,t){const s=SI[sid],o=trainable(f,s).find(x=>x.t===t);if(!o||o.why)return false;if(poolNeed(t))poolOf(sid)[poolNeed(t)]-=1;st.fac[f].gold-=costOf(f,t);st.fac[f].mp-=MEN(t);
 const tr=F[f].troops,nm={line:'Regiment of Foot',reg:'Infantry regiment',lt:'Light company',rif:'Rifle company',can:'Militia',mil:'Volunteers',war:'Warriors',cav:tr==='ind'?'Mounted warriors':'Mounted riflemen',drg:'Dragoons',art:'Battery',gat:'Gatling battery',zou:'Zouaves',shp:'Sharpshooters',mi:'Mounted infantry',hg:'Home Guard',ash:'Sharpshooters',mr:'Mounted rifles',met:'Buffalo hunters',cno:'Canoe brigade',qor:'Volunteer rifles',nwmp:'Mounted Police',sco:'Scouts',rw:'Rifle warriors',chf:'War band',gre:'Grenadier companies',uct:'U.S. Colored Infantry',eng:'Engineers',rep:'Cavalry',rkt:'Rocket troop',hart:'Horse battery',how:'Siege train'}[t];
 const sg=sigOf(f);st.train.push({f,sid,t,n:sg&&sg.t===t?`${sg.n} (${s.n})`:`${s.n} ${nm}`,left:TT[t]});if(f===st.player)say(`${U[t].n} begin training at ${s.n}.`,f);return true}
function joinArmy(f,sid,unit){let a=armyAt(sid).find(x=>x.f===f&&x.u.length<12);
 if(!a){const names=GENS[f]||GENS[F[f].troops==='ind'?'conf':F[f].troops]||['Officer'],used=new Set(st.armies.map(x=>x.n));let nm0=names.find(x=>!used.has(x));if(!nm0)nm0=names[st.nid%names.length]+' '+['II','III','IV','V'][st.nid%4];
  a={id:st.nid++,f,n:nm0,title:'New command',at:sid,from:sid,u:[],mp:0,path:[]};st.armies.push(a)}a.u.push(unit);return a}
function works(T){/* buildings finish, recruits finish training, manpower grows */transportWorks(T);payTick(T);
 buildWorks(T);popTurn(T);poolTurn(T);
 for(const q of st.train.slice()){q.left-=T;if(q.left>0)continue;st.train.splice(st.train.indexOf(q),1);if(st.own[q.sid]!==q.f){st.fac[q.f].mp+=MEN(q.t)*.5;continue}
  const b=bl(q.sid,'bar'),nu={t:q.t,n:q.n,s:Math.min(1,.8+.07*b),v:q.t==='war'&&b>=3?1:0};eqUp(q.f,q.sid,nu);joinArmy(q.f,q.sid,nu);if(q.f===st.player)say(`${q.n} have finished training.`,q.f)}
 for(const f in F){if(!alive(f)||f==='free')continue;const g=st.fac[f];g.mp=Math.min(mpCap(f),(g.mp||0)+mpG(f)*Math.min(T,2))}}
const LATE_ELITE={ash:1,met:1,nwmp:1,qor:1};/* the computer should use the later specialists it has unlocked */
function aiTrain(f,atw){const g=st.fac[f],mine=D.S.filter(s=>st.own[s.id]===f&&!st.siege[s.id]);const units=st.armies.filter(a=>a.f===f).reduce((t,a)=>t+a.u.length,0)+st.train.filter(q=>q.f===f).length;
 const cap=(atw?Math.max(6,Math.round(mine.length*1.2)):Math.max(3,Math.round(mine.length/3)))+Math.floor(Math.max(0,g.gold-800)/500);let tries=0;
 while(units+tries<cap&&tries<5&&g.gold>(atw?120:300)){tries++;const hostT=D.S.filter(x=>hostile(f,st.own[x.id])),fr=x=>hostT.reduce((m,h)=>Math.min(m,Math.hypot(SI[h.id].x-x.x,SI[h.id].y-x.y)),1e9);const s=mine.filter(x=>bl(x.id,'bar')>=1).sort((x,y)=>(atw?fr(x)-fr(y):0)+(bl(y.id,'bar')-bl(x.id,'bar'))*40)[Math.floor(Math.random()*2)];if(!s)break;
  const opts=trainable(f,s).filter(o=>!o.why);if(!opts.length)continue;
  const have={},ht={};let nU=0;for(const x of st.armies)if(x.f===f)for(const u of x.u){const k=catOf(u.t);have[k]=(have[k]||0)+1;ht[u.t]=(ht[u.t]||0)+1;nU++}for(const q of st.train)if(q.f===f)ht[q.t]=(ht[q.t]||0)+1;
  const want={line:.6,light:.14,horse:.14,gun:.12},gap=t=>(want[catOf(t)]||0)-(have[catOf(t)]||0)/Math.max(1,nU);
  const sc=t=>gap(t)*12+U[t].p*.4-(ht[t]||0)/Math.max(1,nU)*(t==='gat'?40:18)-(t==='gat'&&(ht.gat||0)>=(ht.art||0)?3:0)-(t==='sco'?3:0)-((t==='rkt'||t==='eng')&&(ht[t]||0)>=1?3:0)-(t==='cno'?((ht.cno||0)>=2?6:2):0)+(LATE_ELITE[t]&&!(ht[t]>=2)?2:0)+Math.random()*1.5;const best=opts.map(o=>[o,sc(o.t)]).sort((a,b)=>b[1]-a[1])[0][0];if(g.gold-costOf(f,best.t)<60)break;startTrain(f,s.id,best.t)}}
/* ---------------- equipment from the towns (Medieval II's armour and weapon upgrades) ----------------
Research makes a whole nation's troops better. Buildings do it unit by unit: a regiment trained in a town with an
ironworks, or resting there for a season, draws better muskets; a factory adds better cartridges; an arsenal casts
heavier shot and a foundry longer guns; stables bring better horses and a remount depot finer sabres; a full garrison
drills the men until they are steadier. A unit keeps what it has drawn wherever it marches. */
const EQ={/* key: [label, effect, building, level, which troops] */
 musk:['Better muskets',{acc:1.08},'wks',2,'foot'],cart:['Better cartridges',{rl:.92},'wks',3,'foot'],
 shot:['Heavier shot',{dm:1.12},'art',2,'gun'],bore:['Longer guns',{rg:1.1},'art',3,'gun'],
 horse:['Better horses',{mo:2,ml:1.06},'stab',2,'horse'],sabre:['Finer sabres',{ml:1.1},'stab',3,'horse'],
 drill:['Garrison drill',{mo:3},'bar',3,'any']};
const EQI={musk:'aim',cart:'reload',shot:'shot',bore:'range',horse:'drill',sabre:'blade',drill:'drill'};
const eqKind=t=>KGUN[t]?'gun':KHORSE[t]?'horse':'foot';
function eqUp(f,sid,u){/* draw whatever this town's buildings can issue; returns the new keys */
 if(!u||u.gar||st.own[sid]!==f)return[];const kd=eqKind(u.t),got=[];u.eq=u.eq||[];
 for(const[k,[,,b,lv,who]]of Object.entries(EQ)){if(u.eq.includes(k))continue;if(who!=='any'&&who!==kd)continue;if(bl(sid,b)>=lv){u.eq.push(k);got.push(k)}}return got}
function eqFx(u){/* the combined effect, for the battle */if(!u||!u.eq||!u.eq.length)return null;const m={};for(const k of u.eq){const e=EQ[k]&&EQ[k][1];if(!e)continue;for(const[q,v]of Object.entries(e))m[q]=q==='mo'?(m[q]||0)+v:(m[q]||1)*v}return m}
function eqPow(u){const m=eqFx(u);if(!m)return 1;return(m.acc||1)*(m.dm||1)*Math.sqrt(m.ml||1)*(1/Math.sqrt(m.rl||1))*Math.sqrt(m.rg||1)*(1+(m.mo||0)*.01)}
function eqMarks(u){if(!window.TW||!TW.upIcon||!u.eq||!u.eq.length)return'';return`<span class="ups eqm" title="${esc(u.eq.map(k=>EQ[k][0]).join(', '))}">${u.eq.slice(0,3).map(k=>TW.upIcon(EQI[k])).join('')}</span>`}
function eqTurn(){/* armies resting in their own towns draw equipment */const pl=st.player;let n=0;
 for(const a of st.armies){if(st.own[a.at]!==a.f||st.siege[a.at])continue;for(const u of a.u){const g=eqUp(a.f,a.at,u);if(g.length&&a.f===pl)n++}
  if(n&&a.f===pl){say(`${a.n}'s army draws new equipment at ${SI[a.at].n}.`,pl);n=0}}}
/* ---------- railways, canals and steamboats ----------
Railways are laid line by line between your towns once you know how; canals are the great historical cuts, dug when you hold
the whole route. Both make marching cheap, bring trade, and help towns grow. The Welland Canal lets warships pass between
Lake Ontario and Lake Erie. Steamboats let transports sail any water no enemy squadron commands; in winter the Great Lakes
freeze and no one crosses them. */
const CANALS=[
 {id:'erie',n:'Erie Canal',y:1825,p:['albany','utica','canandaigua','batavia','buffalo'],c:700,s:6,d:'Albany to Buffalo: the Hudson joined to the Great Lakes.'},
 {id:'champlain',n:'Champlain Canal',y:1823,p:['albany','plattsburgh'],c:250,s:3,d:'The Hudson to Lake Champlain.'},
 {id:'welland',n:'Welland Canal',y:1829,p:['ftgeorge','fterie'],c:320,s:4,ships:['ontario','erie'],d:'Around Niagara Falls. Warships can pass between Lake Ontario and Lake Erie.'},
 {id:'lachine',n:'Lachine Canal',y:1825,p:['montreal','coteau'],c:200,s:2,d:'Past the Lachine Rapids above Montreal.'},
 {id:'rideau',n:'Rideau Canal',y:1832,p:['kingston','algonquin'],c:420,s:4,d:'Kingston to the Ottawa River, out of reach of American guns.'},
 {id:'ohioerie',n:'Ohio and Erie Canal',y:1832,p:['cleveland','zanesville','chillicothe'],c:450,s:4,d:'Lake Erie to the Ohio country.'},
 {id:'miami',n:'Miami Canal',y:1829,p:['cincinnati','piqua'],c:250,s:3,d:'Cincinnati up the Miami valley.'},
 {id:'mainline',n:'Pennsylvania Main Line',y:1834,p:['philadelphia','harrisburg','bedford','pittsburgh'],c:600,s:5,d:'Canals and inclined railways over the Alleghenies.'},
 {id:'raritan',n:'Delaware and Raritan Canal',y:1834,p:['trenton','newyork'],c:200,s:2,d:'Philadelphia\'s trade to New York without the open sea.'},
 {id:'jrk',n:'James River and Kanawha Canal',y:1840,p:['richmond','lynchburg'],c:300,s:3,d:'Up the James toward the mountains.'},
 {id:'ilmich',n:'Illinois and Michigan Canal',y:1848,p:['fortdearborn','kankakee','peoria'],c:450,s:4,d:'Lake Michigan to the Illinois River and the Mississippi.'}];
const roadBetween=(a,b)=>D.R.findIndex(r=>r.a===a&&r.b===b||r.a===b&&r.b===a);
for(const c of CANALS){c.r=[];for(let i=1;i<c.p.length;i++){const r=roadBetween(c.p[i-1],c.p[i]);if(r>=0)c.r.push(r)}}
const CANI={};CANALS.forEach(c=>CANI[c.id]=c);
const otherEnd=(r,sid)=>D.R[r].a===sid?D.R[r].b:D.R[r].a;
const railBuilt=r=>!!(st.rail&&st.rail[r]);
const canalBuilt=id=>!!(st.canals&&st.canals[id]);
const worksOf=f=>(st.works||[]).filter(w=>w.f===f);
const workOn=(k,x)=>(st.works||[]).find(w=>w.k===k&&w.x===x);
const lakeIce=l=>st.season===3&&!D.L[l].river;
function railCost(r){const R=D.R[r];return Math.round((40+.8*R.mi)*(R.k==='trail'?1.25:1))}
const railTime=r=>D.R[r].mi>150?3:2;
function whyNoRail(f,r){const R=D.R[r];if(!has(f,'railways'))return'Needs Railways';if(R.k==='ferry'||R.k==='portage')return'No line across water';if(railBuilt(r))return'Already laid';if(workOn('rail',r))return'Being laid';
 const o1=st.own[R.a],o2=st.own[R.b];if(o1!==f&&o2!==f)return'Not yours';if(!allied(o1,f)||!allied(o2,f))return'The far end is not friendly';if(st.siege[R.a]||st.siege[R.b])return'Under siege';if(worksOf(f).length>=3)return'Three works under way already';if(st.fac[f].gold<railCost(r))return'Not enough gold';return''}
function whyNoCanal(f,c){if(!has(f,'canals'))return'Needs Canals';if(canalBuilt(c.id))return'Already dug';if(workOn('canal',c.id))return'Being dug';if(c.r.length<c.p.length-1)return'No route';
 if(!c.p.some(id=>st.own[id]===f))return'Not yours';const miss=c.p.filter(id=>!allied(st.own[id],f));if(miss.length)return`Needs ${miss.map(id=>SI[id].n).join(', ')}`;if(worksOf(f).length>=3)return'Three works under way already';if(st.fac[f].gold<c.c)return'Not enough gold';return''}
function startRail(f,r){if(whyNoRail(f,r))return false;st.works=st.works||[];st.fac[f].gold-=railCost(r);st.works.push({k:'rail',x:r,f,left:railTime(r)});
 if(f===st.player)say(`Work begins on a railway from ${SI[D.R[r].a].n} to ${SI[D.R[r].b].n}.`,f);dirtyOver=true;return true}
function startCanal(f,c){if(whyNoCanal(f,c))return false;st.works=st.works||[];st.fac[f].gold-=c.c;st.works.push({k:'canal',x:c.id,f,left:c.s});
 say(`The ${F[f].short} begin digging the ${c.n}.`,f);dirtyOver=true;return true}
function finishCanal(id,f){const c=CANI[id];st.canals=st.canals||{};st.canals[id]=f;st.canal=st.canal||[];for(const r of c.r)if(!st.canal.includes(r))st.canal.push(r);dirtyOver=true}
function transportWorks(T){/* works in progress: a line stops if either end falls to someone unfriendly */for(const w of(st.works||[]).slice()){
 const ends=w.k==='rail'?[D.R[w.x].a,D.R[w.x].b]:CANI[w.x].p;if(!alive(w.f)||ends.some(id=>!allied(st.own[id],w.f))){st.works.splice(st.works.indexOf(w),1);if(w.f===st.player)say(`Work on the ${w.k==='rail'?`railway from ${SI[ends[0]].n} to ${SI[ends[1]].n}`:CANI[w.x].n} stops: the route is no longer ours.`,w.f);continue}
 if(ends.some(id=>st.siege[id]))continue;w.left-=T;if(w.left>0)continue;st.works.splice(st.works.indexOf(w),1);
 if(w.k==='rail'){st.rail=st.rail||{};st.rail[w.x]=w.f;dirtyOver=true;if(w.f===st.player||st.year>=1840&&!railCount(w.f,1))say(`The railway from ${SI[ends[0]].n} to ${SI[ends[1]].n} opens.`,w.f)}
 else{finishCanal(w.x,w.f);say(`The ${CANI[w.x].n} opens. ${CANI[w.x].d}`,w.f)}}}
const railCount=(f,lim)=>{let n=0;for(const r in st.rail||{})if(st.own[D.R[r].a]===f||st.own[D.R[r].b]===f)if(++n>lim)break;return n};
function railLinks(sid){let n=0;for(const e of ADJ[sid])if(e.r!=null&&railOn(e))n++;return n}
function onCanal(sid){if(!st.canals)return null;for(const id in st.canals)if(CANI[id]&&CANI[id].p.includes(sid))return CANI[id];return null}
function transInc(sid){/* trade carried by rail and canal */return 1.5*Math.min(3,railLinks(sid))+(onCanal(sid)?3:0)}
/* Welland: warships pass between the lakes, one passage per ship per season */
function canalLakes(f){const out=[];for(const c of CANALS){if(!c.ships||!canalBuilt(c.id))continue;if(c.p.every(id=>allied(st.own[id],f)&&!st.siege[id]))out.push(c)}return out}
function passShip(sh,to){sh.l=to;sh.cT=st.turn;syncFleet();dirtyOver=true}
function aiTransport(f){const g=st.fac[f];if(!g||F[f].troops==='ind'||worksOf(f).length>=2)return;const reserve=atWar(f)?600:300;if(g.gold<reserve+60)return;
 /* canals first: they pay best */
 if(has(f,'canals'))for(const c of CANALS){if(st.year<c.y-6)continue;if(!whyNoCanal(f,c)&&g.gold-c.c>=reserve&&Math.random()<.5){startCanal(f,c);return}}
 if(!has(f,'railways')||Math.random()<.35)return;let best=null,bv=-1e9;
 for(let r=0;r<D.R.length;r++){const R=D.R[r];if(st.own[R.a]!==f&&st.own[R.b]!==f)continue;if(whyNoRail(f,r))continue;
  const v=(SI[R.a].t+SI[R.b].t)*10+(st.own[R.a]===f&&st.own[R.b]===f?6:0)+(railLinks(R.a)+railLinks(R.b)?8:0)-R.mi*.05;if(v>bv){bv=v;best=r}}
 if(best!=null&&g.gold-railCost(best)>=reserve)startRail(f,best)}
/* passage for an AI squadron that is outmatched on one lake while it has spare ships on the other */
function aiCanalShips(f){for(const c of canalLakes(f)){const[a,b]=c.ships;const need=l=>{let en=0;for(const g in st.fleet[l])if(hostile(g,f))en+=fleetPow(l,g);return en-fleetPow(l,f)};
 const na=need(a),nb=need(b);const[from,to]=na<nb?[a,b]:[b,a];if(Math.max(na,nb)<=0||Math.min(na,nb)>-1)continue;const sh=shipsOf(from,f).filter(s=>s.cT!==st.turn).pop();if(sh){passShip(sh,to);if(hostile(f,st.player)&&fogOn()===false)say(`A ${F[f].short} warship passes through the ${c.n} onto ${D.L[to].n}.`,f)}}}
function seedRails(){/* saves from before railways were laid by hand keep the lines they had */if(st.rail)return;st.rail={};st.works=st.works||[];if(st.year<1835)return;
 D.R.forEach((r,i)=>{if(r.k!=='road')return;const o1=st.own[r.a],o2=st.own[r.b];if(o1&&o2&&has(o1,'railways')&&allied(o1,o2)&&SI[r.a].t+SI[r.b].t>=3)st.rail[i]=o1})}
function transportHTML(sid,pl){const s=SI[sid];if(st.own[sid]!==pl)return'';let h='';
 const rails=ADJ[sid].filter(e=>e.r!=null&&e.k!=='ferry'&&e.k!=='portage'&&allied(st.own[e.to],pl));
 const canals=CANALS.filter(c=>c.p.includes(sid)&&c.r.length===c.p.length-1);
 const lines=[];
 if(has(pl,'railways')||rails.some(e=>railBuilt(e.r))){for(const e of rails){const w=workOn('rail',e.r);if(railBuilt(e.r))lines.push(`<p class="mut" style="margin:3px 0">🚂 Railway to ${esc(SI[e.to].n)}${railOn(e)?'':' (cut)'}</p>`);else if(w)lines.push(`<p class="mut" style="margin:3px 0">Railway to ${esc(SI[e.to].n)}: being laid, ${Math.max(1,Math.ceil(w.left))} season${w.left>1?'s':''} left${w.f!==pl?` by the ${esc(F[w.f].short)}`:''}.</p>`);
  else{const why=whyNoRail(pl,e.r);if(why==='Already laid'||why==='Being laid')continue;lines.push(`<button class="ab" style="display:block;width:100%;text-align:left;margin:4px 0" data-rail="${e.r}" ${why?'disabled':''} title="${esc(why)}">Lay a railway to ${esc(SI[e.to].n)}<br><span class="mut">${railCost(e.r)} gold · ${railTime(e.r)} seasons · ${D.R[e.r].mi} miles${why&&why!=='Not enough gold'?' · '+esc(why):''}</span></button>`)}}}
 else if(st.year>=1830&&rails.length)lines.push(`<p class="mut" style="font-size:12px;margin:3px 0">Research Railways to lay track from here.</p>`);
 for(const c of canals){const w=workOn('canal',c.id);if(canalBuilt(c.id))lines.push(`<p class="mut" style="margin:3px 0">〰 ${esc(c.n)}: open. ${esc(c.d)}</p>`);else if(w)lines.push(`<p class="mut" style="margin:3px 0">${esc(c.n)}: being dug, ${Math.max(1,Math.ceil(w.left))} season${w.left>1?'s':''} left.</p>`);
  else if(st.year>=c.y-15){const why=whyNoCanal(pl,c);lines.push(`<button class="ab" style="display:block;width:100%;text-align:left;margin:4px 0" data-canal="${c.id}" ${why?'disabled':''} title="${esc(why)}">Dig the ${esc(c.n)}<br><span class="mut">${c.c} gold · ${c.s} seasons · ${esc(c.p.map(id=>SI[id].n).join(' – '))}${why&&why!=='Not enough gold'?' · '+esc(why):''}</span></button>`)}}
 for(const c of canalLakes(pl)){if(!c.p.includes(sid))continue;for(const l of c.ships){const to=c.ships.find(x=>x!==l),sh=shipsOf(l,pl).filter(x=>x.cT!==st.turn);if(!sh.length)continue;
  lines.push(`<button class="ab" style="display:block;width:100%;text-align:left;margin:4px 0" data-pass="${l}">Send a warship from ${esc(D.L[l].n)} through to ${esc(D.L[to].n)}<br><span class="mut">${sh.length} can pass this season · ${esc(sh[0].n)} goes first</span></button>`)}}
 if(!lines.length)return'';
 return`<h3>Railways and canals</h3>${lines.join('')}<p class="mut" style="font-size:12px;margin:4px 0 0">Each line or canal brings trade to the towns it joins (now +${Math.round(transInc(sid)*10)/10} gold here) and armies move along it at a fraction of the cost.</p>`}
function wireTransport(L,pl){L.querySelectorAll('[data-rail]').forEach(b=>b.onclick=()=>{if(startRail(pl,+b.dataset.rail)){panel();save()}});
 L.querySelectorAll('[data-canal]').forEach(b=>b.onclick=()=>{if(startCanal(pl,CANI[b.dataset.canal])){panel();save()}});
 L.querySelectorAll('[data-pass]').forEach(b=>b.onclick=()=>{const l=b.dataset.pass,c=canalLakes(pl).find(c=>c.ships.includes(l));if(!c)return;const to=c.ships.find(x=>x!==l),sh=shipsOf(l,pl).filter(x=>x.cT!==st.turn)[0];if(!sh)return;passShip(sh,to);say(`${sh.n} passes through the ${c.n} onto ${D.L[to].n}.`,pl);panel();save()})}
function drawWorks(){/* canals as blue cuts; works in progress dashed */const z=cam.z;cx.lineCap='round';
 for(const r of st.canal||[]){const R=D.R[r];if(fogSt(R.a)==='u'&&fogSt(R.b)==='u')continue;cx.strokeStyle='rgba(30,70,100,.9)';cx.lineWidth=4.2/z;cx.beginPath();R.p.forEach((p,j)=>j?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.stroke();cx.strokeStyle='#7fb6d6';cx.lineWidth=2/z;cx.stroke()}
 for(const w of st.works||[]){if(w.f!==st.player&&fogOn()&&!(w.k==='rail'?[D.R[w.x].a,D.R[w.x].b]:CANI[w.x].p).some(id=>fogSt(id)==='v'))continue;const rs=w.k==='rail'?[w.x]:CANI[w.x].r;
  for(const r of rs){const R=D.R[r];cx.strokeStyle=w.k==='rail'?'rgba(42,36,32,.8)':'rgba(60,120,160,.85)';cx.lineWidth=2.4/z;cx.setLineDash([6/z,5/z]);cx.beginPath();R.p.forEach((p,j)=>j?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.stroke();cx.setLineDash([])}}}
/* ---------- armies by water ----------
Transports carry an army across a lake or down a river between any two ports. How big an army can go depends on the
shipping: your own warships and allies' squadrons on that water, and steamboats. Landing straight onto an enemy shore is
hard without warships to cover it, and easier under their guns. A landing party can also raid a port and sail away. */
function lift(f,l){let own=0,al=0;for(const s of st.ships||[]){if(s.l!==l||s.hp<=0)continue;if(s.f===f)own++;else if(allied(s.f,f))al++}return Math.min(12,6+2*own+al+(has(f,'steamboats')?4:0))}
function landCover(a){/* 'guns' when a friendly squadron holds the water the army came across, 'bare' when not */if(!a||!a.land)return null;const c=lakeCtl(a.land);return c&&allied(c,a.f)&&(st.fleet[a.land]&&Object.keys(st.fleet[a.land]).some(g=>allied(g,a.f)&&st.fleet[a.land][g]>0))?'guns':'bare'}
const landMul=a=>{const c=landCover(a);return c==='guns'?.88:c==='bare'?1.18:1};
function waterInfo(a){/* what the army panel says about going by water from here */const ls=(LAKE_OF[a.at]||[]);if(!ls.length)return'';const out=[];
 for(const l of ls){const name=theL(l);if(lakeIce(l)){out.push(`${name} is frozen until spring.`);continue}const ctl=lakeCtl(l),ok=ctl?allied(ctl,a.f):has(a.f,'steamboats');
  if(!ok){out.push(ctl?`The ${F[ctl].short} squadron commands ${name}: no crossing.`:`No one commands ${name}. ${D.L[l].river?'Steamboats':'Warships of your own, or steamboats,'} would carry you.`);continue}
  const L=lift(a.f,l),rk=crossRisk(l,a.f);out.push(`By water: ${name} to any port on it. Transports for ${L} units${a.u.length>L?` <b style="color:#e9c98a">(this army has ${a.u.length}: too many)</b>`:''}.${rk>0?` About ${Math.round(rk*100)}% chance enemy warships catch the crossing.`:''}`)}
 return out.join(' ')}

/* ---------------- events: the century's history, which the player can bend ---------------- */
const own=(id,f)=>st.own[id]===f;
async function offerSwitch(f,txt){if(!alive(f)||st.player===f||!ov||window.CAMP_AUTO||st.hot&&st.hot.length>1)return;const k=await ask(`Take command of ${F[f].name}?`,`<p>${esc(txt)}</p><p class="mut">You can switch sides now and play on as the ${esc(F[f].short)}, or carry on as you are.</p>`,
 [['switch',`Play as ${F[f].name}`,''],['stay',`Stay with ${F[st.player].name}`,'']]);if(k!=='switch')return;
 st.player=f;st.finNow={};st.finLast=null;st.finG0=st.fac[f].gold;st.undo=null;st.fac[f].res=null;sel=null;selS=null;const a=st.armies.find(x=>x.f===f),s=a?SI[a.at]:D.S.find(x=>st.own[x.id]===f);if(s&&cv){cam.x=POS[s.id][0];cam.y=POS[s.id][1]}say(`You now lead ${F[f].name}.`,f);dirtyOver=true}
function giveTo(ids,f,quiet){for(const id of ids){if(!SI[id])continue;const was=st.own[id];st.own[id]=f;if(was!==f)setUnrest(id,f,'treaty');delete st.siege[id];if(st.sn[id]&&(F[f].troops!=='ind')){delete st.sn[id];delete st.sk[id]}
 for(const b of armyAt(id))if(hostile(b.f,f))retreat(b)}refresh();dirtyOver=true}
function spawn(f,n,title,at,units){const a={id:st.nid++,f,n,title,at,from:at,u:units.map(([t,nm,s])=>({t,n:nm,s:s||1,v:0})),mp:0,path:[]};a.mp=mpOf(a);st.armies.push(a);return a}
function revive(f){st.dead=st.dead.filter(x=>x!==f);st.fac[f]=st.fac[f]||{gold:0,tech:[],res:null,rp:0};if(!st.fac[f].tech.length){const base=F[f].troops==='ind'?'conf':F[f].troops==='us'?'us':'gb';st.fac[f].mp=st.fac[f].mp||400;st.fac[f].tech=[...(st.fac[base]||{tech:[]}).tech]}}
function kill(f){if(!st.dead.includes(f))st.dead.push(f);if(f==='csa'&&st.home)for(const k in st.home)if(st.home[k]==='csa')st.home[k]=alive('us')?'us':st.own[k];st.war=st.war.filter(p=>!p.split('|').includes(f));st.ally=st.ally.filter(p=>!p.split('|').includes(f));st.armies=st.armies.filter(a=>a.f!==f)}
function cede(ids,from,to,gold){/* a land cession treaty: the owner gives up towns for money */giveTo(ids.filter(id=>st.own[id]===from),to);st.fac[from].gold+=gold;st.fac[to].gold-=gold}
const after=(y,s)=>st.year>y||st.year===y&&st.season>=(s||0);
const BRIT_ALLIES=['conf','miami','pota','odawa','ojibwe','miss','wyandot','lenape','sauk','six'];
function memberFor(b,sid){/* the bloc member holding the nearest town */const s=SI[sid];let best=null,bd=1e9;for(const t of D.S){const o=st.own[t.id];if(!o||BLOC(o)!==b)continue;const d=Math.hypot(t.x-s.x,t.y-s.y);if(d<bd){bd=d;best=o}}return best||leaderOf(b)}
const EVENTS=[
 {id:'louisiana',when:()=>after(1803,1)&&alive('spain'),run:async()=>{const ids=D.S.filter(s=>st.own[s.id]==='spain').map(s=>s.id),pl=st.player,L=leaderOf('union');
  if(pl==='spain'){const k=await ask('Louisiana',`<p>Spain has secretly promised Louisiana to France, and Napoleon means to sell it to the Americans. The orders to hand over St. Louis have arrived.</p>`,[['keep','Defy the treaty and hold Louisiana','The Americans will want it all the more.'],['go','Hand it over','Your part ends here. You can play on as the new Missouri territory.']]);
   if(k==='keep'){say('Spain refuses to give up Louisiana.','spain');if(L&&Math.random()<.6)declare(L,'spain');return}}
  if(pl===L){const k=await ask('The Louisiana Purchase',`<p>Napoleon offers to sell all of Louisiana, which Spain has secretly handed back to France, for fifteen million dollars. St. Louis and the west bank of the Mississippi would become a new territory of the Union.</p>`,[['buy','Buy Louisiana','Costs you 500 gold now.'],['no','Decline','Leave it to France and Spain.']]);if(k!=='buy')return say('Congress declines to buy Louisiana.',pl);st.fac[pl].gold-=500}
  revive('mo');joinBloc('mo','union');st.fac.mo.gold=250;
  const more=D.S.filter(s=>BLOC(st.own[s.id])==='union'&&['MO','IL'].includes(s.st)).map(s=>s.id);giveTo([...ids,...more],'mo');
  for(const a of st.armies.filter(a=>a.f==='spain'))a.f='mo';spawn('mo','Lewis','Territorial militia','stlouis',[['mil','Missouri militia',.8],['mil','Illinois rangers',.7]]);
  say('The Louisiana Purchase: St. Louis and the west bank of the Mississippi become the Missouri Territory.','mo');if(pl==='spain'){st.player='mo';say('You now lead Missouri and Illinois.','mo')}kill('spain')}},
 {id:'dearborn',when:()=>after(1803,2)&&own('fortdearborn','pota'),run:async()=>{const to=memberFor('union','fortdearborn');if(!to)return;await treaty('pota',to,['fortdearborn'],150,'Under the Treaty of Greenville the Americans claim six square miles at Chicagou, and mean to build a fort there.')}},
 {id:'prophet',when:()=>after(1805,1)&&alive('conf'),run:async()=>{if(!has('conf','prophet'))st.fac.conf.tech.push('prophet');say("The Shawnee prophet Tenskwatawa preaches a return to the old ways. Thousands come to hear him.",'conf')}},
 {id:'cession1805',when:()=>after(1805,2)&&own('murfreesboro','cherokee')&&alive('ky'),run:async()=>{await treaty('cherokee','ky',['murfreesboro','huntsville'],300,'Tennessee asks the Cherokee to sell their hunting grounds on the Duck River and in the Tennessee valley.')}},
 {id:'boonslick',when:()=>after(1806,2)&&BLOC(st.own.stlouis)==='union'&&own('boonslick','free'),run:async()=>{delete st.sn.boonslick;delete st.sk.boonslick;giveTo(['boonslick'],st.own.stlouis);say("Settlers follow Daniel Boone's sons up the Missouri to Boon's Lick.",st.own.stlouis)}},
 {id:'confederacy',when:()=>after(1808,1)&&alive('conf'),run:async()=>{const pl=st.player;
  if(st.own.prophetstown!=='conf'&&!hostile('conf',st.own.prophetstown)){const o=st.own.prophetstown;let yes=BLOC(o)?false:o==='free'||Math.random()<.7;
   if(pl===o&&!BLOC(o)){const k=await ask('Tenskwatawa on the Wabash',`<p>The Prophet asks to found a new town at the mouth of the Tippecanoe, on your land, for the nations who follow him.</p>`,[['yes','Welcome him','Prophetstown passes to the Confederacy.'],['no','Refuse','']]);yes=k==='yes'}
   if(yes){delete st.sn.prophetstown;delete st.sk.prophetstown;giveTo(['prophetstown'],'conf')}}
  delete st.fn.conf;refresh();
  for(const f of ['miami','pota','sauk','wyandot','lenape','odawa','ojibwe']){if(!alive(f)||hostile('conf',f))continue;
   if(f===pl){const k=await ask("Tecumseh's confederacy",`<p>Tecumseh asks every nation of the Northwest to stand together: no more land sold to the Americans without the consent of all.</p>`,[['join','Join the confederacy','An alliance with the Shawnee and their friends.'],['no','Go your own way','']]);if(k==='join')ally('conf',f)}
   else if(Math.random()<.6)ally('conf',f)}
  say("Tecumseh and his brother found Prophetstown on the Wabash. Nation after nation joins their confederacy.",'conf')}},
 {id:'ftwayne1809',when:()=>after(1809,3)&&own('ftharrison','miami')&&alive('oh'),run:async()=>{await treaty('miami','oh',['ftharrison'],250,'Governor Harrison asks for the lands around Terre Haute, under the Treaty of Fort Wayne.')}},
 {id:'stephenson',when:()=>after(1810,1)&&own('ftstephenson','wyandot')&&alive('oh'),run:async()=>{await treaty('wyandot','oh',['ftstephenson'],150,'Ohio asks the Wyandot to sell Lower Sandusky, where the Americans want a fort.')}},
 {id:'tippecanoe',when:()=>after(1811,2)&&alive('conf')&&alive('oh')&&!hostile('oh','conf'),run:async()=>{const pl=st.player;
  if(pl==='oh'){const k=await ask('Prophetstown',`<p>Governor Harrison asks leave to march on Prophetstown and break Tecumseh's confederacy while Tecumseh is away in the south.</p>`,[['war','March on Prophetstown','War with the Confederacy.'],['no','Keep the peace','For now.']]);if(k!=='war')return}
  else if(pl==='conf'){await ask('Harrison marches',`<p>While Tecumseh is away recruiting in the south, Governor Harrison marches on Prophetstown with a thousand men.</p>`,[['ok','To arms','']])}
  declare('oh','conf');if(!st.armies.some(a=>a.f==='oh'&&a.n==='Harrison')){const at=allied(st.own.vincennes,'oh')?'vincennes':D.S.find(s=>st.own[s.id]==='oh').id;spawn('oh','Harrison','Army of the Northwest',at,[['reg','4th Infantry',.9],['mil','Indiana militia',.8],['cav','Kentucky dragoons',.7]])}
  say('Harrison marches up the Wabash toward Prophetstown.','oh')}},
 {id:'war1812',when:()=>after(1812,1)&&alive('gb')&&alive('us')&&!hostile('gb','us'),run:async()=>{const pl=st.player,L=leaderOf('union');
  if(pl===L){const k=await ask('War with Britain?',`<p>British warships stop American ships and press their sailors. In the west, Britain arms the nations that resist the frontier. The War Hawks in Congress want Canada.</p><p class="mut">Every state of the Union will be called to war with you.</p>`,[['war','Declare war','The Crown and its Indigenous allies.'],['no','Keep the peace','An alternative history begins.']]);if(k!=='war')return say('Congress votes against war. Peace with Britain holds, for now.',pl)}
  declare(L,leaderOf('crown'));
  for(const f of BRIT_ALLIES){if(!alive(f)||BLOC(f))continue;let join=f==='conf'?true:Math.random()<(f==='six'?.55:.75);
   if(f===pl){const k=await ask('War between the Americans and the British',`<p>The Americans have declared war on Britain. British agents bring presents and muskets, and ask you to fight with them.</p>`,[['join','Fight beside the British','War with every state of the Union.'],['no','Stay out of it','']]);join=k==='join'}
   if(join){for(const c of members('crown'))ally(c,f);declare(L,f,true)}}
  if(BLOC(pl)==='union'&&pl!==L)await ask('Congress declares war',`<p>On 18 June 1812 Congress declares war on Britain, and your state is at war with the Crown and its allies.</p><p class="mut">You can seek a separate peace from the diplomacy screen, but your state would leave the Union.</p>`,[['ok','To arms','']]);
  else if(BLOC(pl)==='crown')await ask('The Americans declare war',`<p>On 18 June 1812 the United States declares war. Britain is fighting Napoleon in Europe and can spare few troops. The defence of the colonies rests on a few regulars, the militia, and your allies.</p>`,[['ok','To arms','']]);
  say("The United States declares war on Britain. Many nations of the lakes join the British.",L)}},
 {id:'hartford',when:()=>after(1814,3)&&hostile('gb','us')&&alive('ne')&&BLOC('ne')==='union',run:async()=>{const pl=st.player;
  let chance=.3+(st.start.ne&&(countProv().ne||0)<st.start.ne?.25:0);
  if(pl===leaderOf('union')){const k=await ask('The Hartford Convention',`<p>Delegates from New England meet at Hartford. The war has ruined their trade, and some speak openly of a separate peace with Britain.</p>`,[['give','Make concessions','Costs 300 gold, and the danger passes.'],['defy','Refuse them','New England may leave the Union.']]);if(k==='give'){st.fac[pl].gold-=300;return say('Congress buys off the Hartford Convention with tariff and militia concessions.',pl)}chance+=.25}
  let go=Math.random()<chance;
  if(pl==='ne'){const k=await ask('The Hartford Convention',`<p>Your delegates at Hartford are ready to declare that New England will make its own peace with Britain.</p>`,[['leave','Leave the Union','Peace with the Crown, and a country of your own.'],['stay','Stay in the Union','']]);go=k==='leave'}
  if(!go)return say('The Hartford Convention ends in grumbling, not secession.','ne');
  leaveBloc('ne',true);for(const c of [...members('crown'),...BRIT_ALLIES])if(hostile('ne',c))makePeace('ne',c,true,true);
  st.fn.ne={name:'New England Confederation',short:'New England'};refresh();say('New England leaves the Union and makes its own peace with Britain.','ne')}},
 {id:'ghent',when:()=>after(1815,0)&&hostile('gb','us')&&st.mode==='century',run:async()=>{const pl=st.player;
  if(pl===leaderOf('union')||pl===leaderOf('crown')){const k=await ask('The Treaty of Ghent',`<p>Envoys at Ghent have agreed a peace: each side keeps what it holds. The war in Europe is over, and both sides are tired.</p>`,[['peace','Sign the peace',''],['war','Fight on','']]);if(k!=='peace')return}
  makePeace(leaderOf('union'),leaderOf('crown'),true);for(const p of st.war.slice()){const[a,b]=p.split('|');if(BLOC(a)==='union'&&BRIT_ALLIES.includes(b)||BLOC(b)==='union'&&BRIT_ALLIES.includes(a))makePeace(a,b,true,true)}
  say('The Treaty of Ghent ends the war between Britain and the United States.','gb')}},
 {id:'eriecanal',when:()=>after(1825,2)&&!canalBuilt('erie')&&!workOn('canal','erie')&&['albany','utica','canandaigua','batavia','buffalo'].every(id=>own(id,'ny')),run:async()=>{finishCanal('erie','ny');
  st.fn.ny=Object.assign(st.fn.ny||{},{sub:2});refresh();say('The Erie Canal opens from Albany to Buffalo. Grain and armies move west at a fraction of the cost.','ny')}},
 {id:'removal',when:()=>after(1830,1)&&(alive('cherokee')||alive('chickasaw'))&&alive('us'),run:async()=>{const pl=st.player;
  if(pl==='cherokee'||pl==='chickasaw'){const k=await ask('The Indian Removal Act',`<p>Congress has passed a law to move the nations of the South west of the Mississippi. Commissioners demand that you sign away your homeland.</p>`,[['resist','Refuse, and defend the land','War with Georgia or Tennessee may follow.'],['courts','Fight it in the courts','Gain research and time; the Americans may still come.']]);
   if(k==='courts'){st.fac[pl].rp+=150;st.removalT=st.year+4;return say('Your leaders take the case to the Supreme Court.',pl)}st.removalT=st.year}
  else st.removalT=st.year+(Math.random()<.5?6:8);say('Congress passes the Indian Removal Act.','us')}},
 {id:'removalwar',when:()=>st.removalT&&st.year>=st.removalT,run:async()=>{for(const[f,by]of[['cherokee','car'],['chickasaw','ky']]){if(!alive(f)||!alive(by)||hostile(by,f))continue;if(st.player===by){const k=await ask('Removal',`<p>Your legislature demands that the ${F[f].name} be removed by force.</p>`,[['war','Send the militia','War with the '+F[f].short+'.'],['no','Refuse','The pressure will not go away.']]);if(k!=='war')continue}declare(by,f)}}},
 {id:'blackhawk',when:()=>after(1832,0)&&alive('sauk')&&own('saukenuk','sauk'),run:async()=>{const by=memberFor('union','saukenuk');if(!by||hostile(by,'sauk'))return;declare('sauk',by);say("Black Hawk leads his band back across the Mississippi to Saukenuk. Militia are called out.",'sauk')}},
 {id:'rebellion',when:()=>after(1837,2)&&['sorel','chateauguay','delaware'].some(id=>BLOC(st.own[id])==='crown'),run:async()=>{const pl=st.player;
  revive('pat');st.fac.pat.gold=200;const ids=['sorel','chateauguay','delaware'].filter(id=>BLOC(st.own[id])==='crown');giveTo(ids,'pat');declare('pat',leaderOf('crown'));
  spawn('pat','Nelson','Patriotes of the Richelieu',ids.includes('sorel')?'sorel':ids[0],[['can','Patriote militia',1],['can','Patriote militia',.9],['can','Fils de la Liberté',.8]]);
  if(ids.includes('delaware'))spawn('pat','Duncombe','Rebels of the London District','delaware',[['can','Upper Canada rebels',.8],['can','Upper Canada rebels',.7]]);
  say('Rebellion! Patriotes in Lower Canada and reformers in Upper Canada take up arms for a republic.','pat');
  if(pl===leaderOf('union')){const k=await ask('Rebellion in the Canadas',`<p>Hunters' Lodges along the border want to help the Canadian rebels. Washington could look the other way, or join in.</p>`,[['help','Support the rebels','Alliance with the Republic of Canada, and war with the Crown.'],['no','Stay neutral','']]);if(k==='help'){ally(pl,'pat');declare(pl,leaderOf('crown'))}}
  else if(BLOC(pl)==='crown')await ask('Rebellion',`<p>Rebels have risen in both Canadas. Put them down before the Americans join in.</p>`,[['ok','Call out the regulars','']]);await offerSwitch('pat','Patriotes in Lower Canada and reformers in Upper Canada have declared a republic. They are few and badly armed, but the people may rise with them.')}},
 {id:'secession',when:()=>after(1861,0)&&alive('us'),run:async()=>{const S_=['VA','NC','SC','GA','TN','AL','MS'],ids=D.S.filter(s=>BLOC(st.own[s.id])==='union'&&(S_.includes(s.st)&&!['wheeling','morgantown','washington','baltimore'].includes(s.id)||['littlerock','arkpost'].includes(s.id))).map(s=>s.id);if(ids.length<3)return;
  const pl=st.player,was=new Set(ids.map(id=>st.own[id]));revive('csa');st.fac.csa.gold=1200;st.fac.csa.mp=Math.max(st.fac.csa.mp||0,1200);st.fac.csa.tech=[...st.fac.us.tech];giveTo(ids,'csa');st.home=st.home||{...st.own};st.unrest=st.unrest||{};for(const id of ids){st.home[id]='csa';st.unrest[id]=0}for(const a of st.armies.filter(x=>BLOC(x.f)==='union'&&ids.includes(x.at)))a.f='csa';
  for(const f of was)if(f!=='us'&&!D.S.some(s=>st.own[s.id]===f)&&!st.armies.some(a=>a.f===f)){if(st.hot&&st.hot.includes(f)){st.hot=st.hot.map(x=>x===f?'csa':x);if(st.fogs&&st.fogs[f])st.fogs.csa=st.fogs[f]}if(f===pl){st.player='csa';say('Your state has joined the Confederacy. You now lead the Confederate States.','csa')}kill(f)}
  declare('csa',leaderOf('union'));const at=k=>ids.includes(k)?k:ids[0];st.gx=st.gx||{};for(const[k,v]of[['richmond',900],['petersburg',400],['nashville',300],['norfolk',200]])if(ids.includes(k)){st.gx[k]=v;st.gar[k]=garBase(SI[k])}
  if(ids.includes('staunton'))spawn('csa','Jackson','Army of the Valley','staunton',[['reg','Stonewall Brigade',1],['reg','Virginia infantry',.9],['cav','Valley cavalry',.8]]);
  spawn('csa','Lee','Army of Northern Virginia',at('richmond'),[['reg','Virginia infantry',1],['reg','Virginia infantry',1],['reg','Georgia infantry',.9],['cav',"Stuart's cavalry",.9],['art','Virginia artillery',.9]]);
  spawn('csa','Johnston','Army of Tennessee',at('nashville'),[['reg','Tennessee infantry',1],['reg','Mississippi infantry',.9],['mil','Kentucky volunteers',.8],['art','Tennessee artillery',.8]]);
  if(alive('us')&&st.own.washington==='us')spawn('us','McDowell','Army of the Potomac','washington',[['reg','U.S. Regulars',1],['mil','New York volunteers',1],['mil','Pennsylvania volunteers',1],['art','U.S. Artillery',1]]);
  say('Eleven Southern states secede and form the Confederate States. Civil war begins.','csa');
  if(pl===leaderOf('crown')){const k=await ask('Civil war in America',`<p>The Southern states have left the Union. Their envoys ask for recognition, and for the Royal Navy to break the blockade of their cotton.</p>`,[['recog','Recognise the Confederacy','Alliance with the South, and war with the Union.'],['no','Stay neutral','']]);if(k==='recog'){ally(pl,'csa');declare(pl,leaderOf('union'))}}
  else if(BLOC(pl)==='union')await ask('Secession',`<p>The Southern states have left the Union. Every state still in it is at war with the Confederacy.</p>`,[['ok','Call for volunteers','']]);if(st.player!=='csa')await offerSwitch('csa','The Southern states have formed the Confederate States, with armies at Richmond and Nashville. Independence, or defeat.')}},
 {id:'fenians',when:()=>after(1866,1)&&alive('gb')&&!hostile('gb','us'),run:async()=>{revive('fen');st.fac.fen.gold=100;declare('fen',leaderOf('crown'));
  spawn('fen',"O'Neill",'Irish Republican Army','buffalo',[['reg','Fenian veterans',1],['reg','Fenian veterans',.8],['mil','Fenian volunteers',.8]]);
  spawn('fen','Spear','Fenians of Vermont','burlingtonvt',[['mil','Fenian volunteers',.9],['mil','Fenian volunteers',.7]]);say('Fenian raiders cross from Buffalo and Vermont to hold Canada hostage for Ireland.','fen');await offerSwitch('fen','Irish veterans of the Civil War mean to seize Canada and trade it for Ireland\'s freedom. You have no towns, only two small armies and a cause.')}},
 {id:'confederation',when:()=>after(1867,1)&&alive('gb')&&BLOC('gb')==='crown',run:async()=>{const pl=st.player;
  for(const f of members('crown').filter(x=>x!=='gb')){let join=Math.random()<.85;
   if(f===pl){const k=await ask('Confederation',`<p>Delegates at Charlottetown and Quebec have agreed to unite the colonies as the Dominion of Canada.</p>`,[['join','Join the Dominion','Your colony merges into Canada, and you lead the Dominion.'],['stay','Stay a separate colony','']]);join=k==='join'}
   if(!join)continue;giveTo(D.S.filter(s=>st.own[s.id]===f).map(s=>s.id),'gb',true);for(const a of st.armies)if(a.f===f)a.f='gb';for(const s of st.ships)if(s.f===f)s.f='gb';syncFleet();st.fac.gb.gold+=st.fac[f].gold;
   if(f===pl){st.player='gb'}kill(f)}
  st.fn.gb={name:'Dominion of Canada',short:'Canadian',sub:1.5};refresh();say('Confederation: the colonies unite as the Dominion of Canada.','gb')}},
]

async function treaty(from,to,ids,gold,txt){if(!alive(from)||!alive(to)||hostile(from,to))return;const pl=st.player;let yes;
 if(pl===from){const k=await ask('A treaty is offered',`<p>${esc(txt)}</p>`,[['sign','Sign',`Receive ${gold} gold.`],['refuse','Refuse','The Americans will not forget it.']]);yes=k==='sign'}
 else if(pl===to){const k=await ask('Buy land by treaty?',`<p>${esc(txt)}</p>`,[['offer','Offer the treaty',`Costs ${gold} gold. They may refuse.`],['no','Leave it','']]);if(k!=='offer')return;yes=Math.random()<Math.min(.9,.7*(.5+.5*tm(from,'sell'))*(from!=='conf'&&allied(from,'conf')?.6:1))}
 else{/* a nation will not easily sell its last lands, nor break faith with Tecumseh's confederacy */const left=D.S.filter(s=>st.own[s.id]===from).length-ids.length;yes=Math.random()<.8*tm(from,'sell')*(left<=2?.3:left<=4?.7:1)*(from!=='conf'&&allied(from,'conf')?.4:1)}
 if(yes){for(const id of ids){delete st.sn[id];delete st.sk[id]}cede(ids,from,to,gold);addGrudge(from,to,1);say(`The ${F[from].short} sign a treaty ceding ${ids.map(i=>SI[i].n).join(' and ')}.`,to)}
 else{say(`The ${F[from].short} refuse to sell their land.`,from);st.fac[to].grudge=(st.fac[to].grudge||0)+1}}
async function events(){if(st.mode!=='century')return;for(const e of EVENTS){if(st.ev.includes(e.id))continue;let ok=false;try{ok=e.when()}catch(x){}if(!ok)continue;st.ev.push(e.id);if(EVLORE[e.id])tpAdd(EVLORE[e.id].n,true);
  /* a decision this brings waits in the column of messages; the event finishes when it is answered */
  const wait=window.CAMP_AUTO||!ov||st.hot&&st.hot.length>1;QA=!wait;let p;try{p=e.run()}finally{QA=false}
  if(wait){await p;refresh();dirtyOver=true}else Promise.resolve(p).then(()=>{refresh();dirtyOver=true;if(!busy){panel();save()}},err=>console.error(err))}}

/* ---------------- end of the war, or the century ---------------- */
function score(f){const c=countProv();return(c[f]||0)*10+st.fac[f].tech.length*6+Math.round(Math.min(st.fac[f].gold,5000)/100)+Math.round(powerF(f)/20)+(st.mode==='century'?aimBonus(f)+Math.max(0,((c[f]||0)-(st.start[f]||0))*4):0)}
function checkEnd(){if(st.done)return;if(st.scn){scenarioCheck();return}const pl=st.player,ownA=id=>allied(st.own[id],pl);let msg=null,win=null;
 if(!st.armies.some(a=>a.f===pl)&&!D.S.some(s=>st.own[s.id]===pl)){const others=Object.keys(F).filter(f=>f!==pl&&f!=='free'&&alive(f)&&(D.S.some(s=>st.own[s.id]===f)));
  if(st.mode==='century'&&others.length){setTimeout(async()=>{const k=await ask('Your cause is lost',`<p>${esc(F[pl].name)} has no towns and no armies left. You can carry on the century as another power.</p>`,others.slice(0,8).map(f=>[f,F[f].name,''])) ;if(!F[k]){st.done={win:false,msg:'Your cause is lost.'};try{honSeason()}catch(e){}save();return}try{honRecord({win:false,msg:'Your cause was lost, and you carried on as another power.'})}catch(e){}st.ally0=st.ally.slice();st.player=k;st.finNow={};st.finLast=null;st.finG0=st.fac[k].gold;st.undo=null;st.fac[k].res=null;sel=null;selS=null;refresh();panel();save()},400);if(ov&&!window.CAMP_AUTO)return}msg='Your cause is lost.';win=false}
 const end=D.START[st.skey].end,over=st.year>end[0]||st.year===end[0]&&st.season>=end[1];
 if(st.mode==='war'){
  if(BLOC(pl)==='union'&&(ownA('montreal')||ownA('york')&&ownA('kingston')&&ownA('amherstburg'))){msg=ownA('montreal')?'Montreal has fallen. The Canadas are yours to take.':'York, Kingston and Amherstburg are in American hands. Upper Canada is conquered.';win=true}
  if(BLOC(pl)==='crown'&&(!ownA('montreal')||!ownA('quebec'))){msg='The heart of British North America has fallen.';win=false}
  if(pl==='conf'&&ownA('vincennes')&&ownA('ftwayne')&&ownA('prophetstown')){msg='Fort Wayne and Vincennes are taken. The frontier is pushed back to the Ohio.';win=true}
  if(pl==='conf'&&!ownA('prophetstown')&&!st.armies.some(a=>a.f==='conf'&&a.n==='Tecumseh')){msg='Prophetstown is lost and Tecumseh is gone.';win=false}
  if(!msg&&over){const c=countProv(),me=Object.entries(c).filter(([f])=>allied(f,pl)).reduce((t,[,n])=>t+n,0),was=Object.entries(st.start).filter(([f])=>allied(f,pl)).reduce((t,[,n])=>t+n,0),ap=aimProg(pl),met=ap&&(ap.done||st.aims&&st.aims[pl]);
   win=!!met||me>was;msg=`Peace is signed at Ghent. ${ap?`Your war aim, ${ap.A.n}: ${met?'achieved':'not achieved'} (${ap.have.length} of ${ap.t.length}). `:''}Your side holds ${me} regions, against ${was} when the campaign began.`}}
 else if(!msg&&over){const rank=Object.keys(F).filter(f=>alive(f)&&f!=='free').map(f=>[f,score(f)]).sort((a,b)=>b[1]-a[1]);const i=rank.findIndex(r=>r[0]===pl),ap=aimProg(pl),aimed=ap&&(ap.done||st.aims&&st.aims[pl]);
  win=i===0||!!aimed;msg=`${aimed?`Your great aim, ${ap.A.n}, is met. `:''}The century ends. ${rank.slice(0,5).map(([f,s],k)=>`${k+1}. ${F[f].name} (${s})`).join(', ')}. You finish ${i+1}${(i+1)%100>10&&(i+1)%100<14?'th':['th','st','nd','rd'][(i+1)%10]||'th'}.`}
 if(msg){st.done={win,msg};const dn=st.done;save();setTimeout(()=>showEnding(win,msg).then(()=>{dn.ack=1;save()}),400)}}
/* ---------------- more of the century: hard times, border quarrels, newcomers and treaties ----------------
Each of these asks the player to choose when it touches them, and settles itself for the computer's nations. */
const portsOf=f=>D.S.filter(s=>st.own[s.id]===f&&LAKE_OF[s.id]).map(s=>s.id);
const states=()=>Object.keys(F).filter(f=>alive(f)&&f!=='free'&&F[f].troops!=='ind');
/* standing payments: loans repaid, annuities for land sold, presents from the Crown */
function payTick(T){st.pay=(st.pay||[]).filter(p=>p.until>st.year&&(!p.from||alive(p.from))&&(!p.to||alive(p.to)));for(const p of st.pay){const g=Math.round(p.g*T);if(p.from){st.fac[p.from].gold-=g;finAdd(p.from,'pay',-g)}if(p.to){st.fac[p.to].gold+=g;finAdd(p.to,'pay',g)}}}
function addPay(from,to,g,yrs,why){st.pay=st.pay||[];st.pay.push({from,to,g,until:st.year+yrs,why})}
function paysOf(f){return(st.pay||[]).filter(p=>p.from===f||p.to===f)}
EVENTS.push(
 {id:'cholera',when:()=>after(1832,2),run:async()=>{const pl=st.player;
  for(const f of states()){const ports=portsOf(f);if(!ports.length)continue;let k='open';
   if(f===pl)k=await ask('Cholera',`<p>Cholera has come up the St. Lawrence with the immigrant ships, and it is spreading along the lakes and rivers. ${ports.length} of your towns are ports.</p>`,[['quarantine','Quarantine the ports','Ships wait at the quarantine stations: trade suffers, but far fewer die.'],['open','Keep the ports open','Trade goes on, and the sickness with it.']]);
   else k=Math.random()<.5?'quarantine':'open';
   if(k==='quarantine'){st.fac[f].gold=Math.max(0,st.fac[f].gold-Math.round(income(f)*.7));st.quar=st.quar||{};st.quar[f]=st.turn+8}
   else for(const id of ports.slice(0,2))if(Math.random()<.5)sickSeed(id,2)}
  say('Cholera spreads along the lakes and rivers.',pl)}},
 {id:'panic1837',when:()=>after(1837,1),run:async()=>{const pl=st.player;
  for(const f of states()){const g=st.fac[f];let k='cut';
   if(f===pl)k=await ask('The Panic of 1837',`<p>The banks have stopped paying out in gold. Trade collapses and the treasury is short.</p>`,[['cut','Cut spending','Lose a quarter of your gold now, and halt all works under way.'],['borrow','Borrow','Keep your gold and your works, and repay 30 gold a season for ten years.']]);
   else k=g.gold>500?'cut':'borrow';
   if(k==='cut'){g.gold=Math.round(g.gold*.75);st.works=(st.works||[]).filter(w=>w.f!==f)}else addPay(f,null,30,10,'Loan after the Panic of 1837')}
  say('Panic! Banks fail across the continent and trade falls away.',pl)}},
 {id:'caroline',when:()=>after(1838,0)&&st.ev.includes('rebellion')&&alive(leaderOf('crown'))&&alive(leaderOf('union'))&&!hostile(leaderOf('crown'),leaderOf('union')),run:async()=>{const pl=st.player,C=leaderOf('crown'),U=leaderOf('union');
  say('Canadian militia cross the Niagara by night and burn the American steamer Caroline, which was carrying supplies to the rebels on Navy Island.',C);
  if(BLOC(pl)==='crown'){const k=await ask('The Caroline affair',`<p>The Caroline was burned in American waters, and an American was killed. Washington demands an apology.</p>`,[['sorry','Apologise and pay','150 gold to the Union; the quarrel ends.'],['firm','Stand by the militia','No apology. The Americans will not forget it.']]);
   if(k==='sorry'){st.fac[pl].gold-=150;st.fac[U].gold+=150}else{addGrudge(U,C,2);if(Math.random()<.25)declare(U,C)}}
  else if(BLOC(pl)==='union'){const k=await ask('The Caroline affair',`<p>British-led militia have burned an American steamer in American waters. The border is in uproar.</p>`,[['demand','Demand reparations','They may pay; if not, there will be bad blood.'],['war','Go to war','Settle it with the Crown by force.'],['pass','Let it pass','Keep the peace.']]);
   if(k==='war')declare(U,C);else if(k==='demand'){if(Math.random()<.6){st.fac[C].gold-=150;st.fac[pl].gold+=150;say('The British pay reparations for the Caroline.',pl)}else addGrudge(U,C,2)}}
  else addGrudge(U,C,1)}},
 {id:'aroostook',when:()=>after(1839,0)&&alive('ne')&&alive('mar')&&!hostile('ne','mar'),run:async()=>{const pl=st.player;
  say('Lumbermen from Maine and New Brunswick clash over the timber of the Aroostook valley. Both sides call out the militia.',pl);
  if(pl==='ne'||pl==='mar'){const o=pl==='ne'?'mar':'ne',k=await ask('The Aroostook War',`<p>Your militia and theirs face each other across the disputed forest. No shot has yet been fired.</p>`,[['talk','Leave it to the commissioners','Peace, and the border is settled by treaty. +10 research.'],['hold','Hold the forest','The timber is yours: +250 gold. They will resent it, and it may come to shooting.']]);
   if(k==='talk')st.fac[pl].rp=(st.fac[pl].rp||0)+10;else{st.fac[pl].gold+=250;addGrudge(o,pl,2);if(Math.random()<.3)declare(o,pl)}}}},
 {id:'mexicanwar',when:()=>after(1846,1)&&alive('us'),run:async()=>{const pl=st.player,U=leaderOf('union');
  say('The United States goes to war with Mexico. Volunteers march south from every state.',U);
  for(const f of members('union')){let k='send';
   if(f===pl)k=await ask('War with Mexico',`<p>Washington asks every state for volunteer regiments to fight in Mexico, far beyond this map.</p>`,[['send','Send volunteers','400 of your recruits go south. The new lands bring you 200 gold.'],['refuse','Refuse','Keep your men. Washington will remember.']]);
   else k=Math.random()<.8?'send':'refuse';
   if(k==='send'){st.fac[f].mp=Math.max(0,(st.fac[f].mp||0)-400);st.fac[f].gold+=200}else if(f!==U)addGrudge(U,f,1)}}},
 {id:'famine',when:()=>after(1847,1),run:async()=>{const pl=st.player;
  for(const f of states()){const cities=D.S.filter(s=>st.own[s.id]===f&&LAKE_OF[s.id]&&s.t>=2);if(!cities.length)continue;let k='open';
   if(f===pl)k=await ask('The famine ships',`<p>Famine in Ireland: tens of thousands are crossing the Atlantic, many of them sick. Ships are arriving at your ports.</p>`,[['open','Take them in','+600 recruits over time, but fever and crowding raise unrest in your port cities.'],['shut','Turn the ships away','No new hands, and no fever.']]);
   if(k==='open'){st.unrest=st.unrest||{};st.fac[f].mp=(st.fac[f].mp||0)+600;for(const s of cities)st.unrest[s.id]=Math.min(100,unr(s.id)+12)}}
  say('The famine ships arrive. Fever sheds go up at Grosse Île and on the wharves.',pl)}},
 {id:'goldrush',when:()=>after(1849,0)&&alive('us'),run:async()=>{const pl=st.player;
  say('Gold in California! Young men leave by the thousand for the far West.',pl);
  for(const f of states()){let k='go';
   if(f===pl)k=await ask('Gold in California',`<p>Your young men are leaving for the gold fields.</p>`,[['grant','Offer land grants to keep them','Pay 200 gold and keep your recruits.'],['go','Let them go','A fifth of your waiting recruits leave.']]);
   else k=st.fac[f].gold>600?'grant':'go';
   if(k==='grant')st.fac[f].gold-=200;else st.fac[f].mp=Math.round((st.fac[f].mp||0)*.8)}}},
 {id:'fugitive',when:()=>after(1850,3)&&D.S.some(s=>s.st==='UC'&&BLOC(st.own[s.id])==='crown'),run:async()=>{
  const ids=D.S.filter(s=>s.st==='UC'&&BLOC(st.own[s.id])==='crown').map(s=>s.id),f=st.own[ids[0]];
  st.fac[f].mp=(st.fac[f].mp||0)+400;st.gp=st.gp||{};for(const id of ids)st.gp[id]=(st.gp[id]||0)+3;
  say('Since the Fugitive Slave Act, thousands escaping slavery follow the Underground Railroad to freedom in Upper Canada. They settle at St. Catharines, Chatham and Amherstburg, and the towns grow.',f)}},
 {id:'reciprocity',when:()=>after(1854,2)&&alive(leaderOf('crown'))&&alive(leaderOf('union'))&&!hostile(leaderOf('crown'),leaderOf('union')),run:async()=>{const pl=st.player,C=leaderOf('crown'),U=leaderOf('union');let k='sign';
  if(pl===C||pl===U)k=await ask('The Reciprocity Treaty',`<p>Lord Elgin offers free trade in timber, grain and fish between British North America and the United States, and American fishing in Canadian waters.</p>`,[['sign','Sign it','A trade agreement between the two great powers, for twelve years.'],['no','Decline','']]);
  if(k==='sign'&&!traded(C,U)){addTrade(C,U);st.recip=st.year+12;say('The Reciprocity Treaty is signed: free trade across the border.',pl)}}},
 {id:'reciprocityend',when:()=>st.recip&&st.year>=st.recip,run:async()=>{const C=leaderOf('crown'),U=leaderOf('union');if(C&&U&&traded(C,U)){endTrade(C,U);say('Congress ends the Reciprocity Treaty. Free trade across the border is over.',st.player)}}});
/* ---------------- the Indigenous nations: land, presents and raids ----------------
Settlers press on every Indigenous town that borders a state at peace with it, faster where there are bigger towns and
railways next door. When the pressure is high the strongest neighbour offers to buy the land: the nation can sell (gold now
and an annuity for twenty years), refuse (squatters, bad blood, perhaps war), or, if it is allied with the Crown, appeal
to the Crown for protection. Nations allied with the Crown receive presents each season. */
const PRESS_MAX=16;
const isInd=f=>!!f&&f!=='free'&&F[f]&&F[f].troops==='ind';
function pressNb(sid){const o=st.own[sid];return ADJ[sid].map(e=>e.to).filter(n=>{const q=st.own[n];return q&&q!=='free'&&!isInd(q)&&!hostile(q,o)})}
function landPriceInd(s){return Math.round(120+60*(s.t||0)+townIncome(s)*6)}
async function nationsTurn(T){if(st.mode!=='century'||window.NO_PRESS)return;st.press=st.press||{};const pl=st.player,C=leaderOf('crown');
 /* presents from the Crown's Indian Department */
 if(C&&alive(C))for(const f of Object.keys(F)){if(!isInd(f)||!alive(f)||!allied(f,C)||hostile(f,C))continue;const g=Math.round(20*T);st.fac[f].gold+=g;st.fac[C].gold-=Math.round(g*.5)}
 let talks=false;
 for(const s of D.S){const sid=s.id,o=st.own[sid];if(!isInd(o))continue;const nbs=pressNb(sid);
  if(!nbs.length){st.press[sid]=Math.max(0,(st.press[sid]||0)-T);continue}
  let p=0;for(const n of nbs)p+=1+.5*(SI[n].t||0)+(ADJ[sid].some(e=>e.to===n&&e.r!=null&&railOn(e))?1:0);
  const crownShield=C&&allied(o,C)&&nbs.every(n=>BLOC(st.own[n])==='crown');
  st.press[sid]=Math.min(PRESS_MAX+6,(st.press[sid]||0)+p*.22*T*(st.year<1815?.5:st.year<1835?.9:1.3)*(crownShield?.4:1));
  if(st.press[sid]<PRESS_MAX||talks||(st.talkT&&st.talkT[o]||0)>st.year)continue;
  const buyer=nbs.map(n=>st.own[n]).sort((a,b)=>powerF(b)-powerF(a))[0],price=landPriceInd(s);if(!buyer||st.fac[buyer].gold<price)continue;
  talks=true;st.talkT=st.talkT||{};st.talkT[o]=st.year+4;await landTalks(sid,o,buyer,price)}}
async function landTalks(sid,o,buyer,price){const s=SI[sid],pl=st.player,C=leaderOf('crown');
 let want=true;if(buyer===pl){const k=await ask(`Buy ${s.n}?`,`<p>Your settlers are pressing on the lands of ${esc(F[o].name)} around ${esc(s.n)}. You could offer to buy them.</p>`,[['buy',`Offer ${price} gold`,`If they accept, ${s.n} is yours, and you pay them an annuity of ${Math.round(price*.03)} gold a season for twenty years.`],['no','Not now','']]);want=k==='buy'}
 if(!want){st.press[sid]=PRESS_MAX*.5;return}
 let k;
 if(o===pl){const shield=C&&C!==buyer&&allied(o,C)&&BLOC(buyer)!=='crown';
  k=await ask(`Settlers at ${s.n}`,`<p>Settlers from ${esc(F[buyer].name)} are clearing land and building cabins on your hunting grounds around ${esc(s.n)}. Their government offers to buy the land.</p>`,
   [['sell',`Sell for ${price} gold`,`${s.n} passes to them. They pay you ${Math.round(price*.03)} gold a season for twenty years.`],['refuse','Refuse','The squatters stay; there will be bad blood, and perhaps war.'],...(shield?[['crown','Appeal to the Crown','Your British allies warn the Americans off, for a time.']]:[])])}
 else k=Math.random()<.12+(powerF(buyer)>2*powerF(o)?.2:0)+(st.fac[o].gold<100?.1:0)?'sell':'refuse';
 if(k==='sell'){cede([sid],o,buyer,price);addPay(buyer,o,Math.round(price*.03),20,`Annuity for ${s.n}`);delete st.press[sid];say(`${F[o].name} sell the lands around ${s.n} to ${F[buyer].name} for ${price} gold and an annuity.`,o)}
 else if(k==='crown'){st.press[sid]=PRESS_MAX*.3;addGrudge(buyer,C,1);st.fac[C].gold-=60;say(`The Crown warns ${F[buyer].name} off the lands around ${s.n}.`,o)}
 else{st.press[sid]=PRESS_MAX*.4;if(o===pl)addGrudge(o,buyer,1);
  if(Math.random()<.35){st.gar[sid]=Math.round((st.gar[sid]||0)*.7);say(`Squatters from ${F[buyer].name} clash with the people of ${s.n}.`,o)}
  if(buyer!==pl&&Math.random()<.06&&!hostile(buyer,o)){declare(buyer,o);say(`${F[buyer].name} go to war with ${F[o].name} over the lands around ${s.n}.`,buyer)}}}
function pressHTML(sid){const o=st.own[sid];if(!isInd(o)||st.mode!=='century')return'';const p=Math.round((st.press&&st.press[sid])||0),nbs=pressNb(sid);if(!nbs.length&&!p)return'';
 return`<div class="grow"><span>Settlers</span><span style="text-align:right">${Math.min(p,PRESS_MAX)}/${PRESS_MAX}</span><span class="gbar"><i style="width:${Math.min(100,p/PRESS_MAX*100)}%;background:#b8874a"></i></span></div><p class="mut" style="font-size:12px;margin:2px 0 6px">${nbs.length?`Settlers from ${[...new Set(nbs.map(n=>F[st.own[n]].short))].join(' and ')} press on these lands. When the pressure is full, they will offer to buy.`:'The settlers have drawn back for now.'}</p>`}
function nationsDipHTML(pl){if(!isInd(pl)||st.mode!=='century')return'';const C=leaderOf('crown'),ps=paysOf(pl).filter(p=>p.to===pl);
 const pr=C&&allied(pl,C)&&!hostile(pl,C)?`<b>Presents from the Crown:</b> ${Math.round(20*(tf()))} gold a turn while you are allied with ${esc(F[C].short)}.`:`Allied with the Crown, you would receive its yearly presents.`;
 const press=D.S.filter(s=>st.own[s.id]===pl&&(st.press&&st.press[s.id]||0)>=PRESS_MAX*.6).map(s=>s.n);
 return`<p class="mut" style="margin-top:6px">${pr}${ps.length?` <b>Annuities:</b> ${ps.map(p=>`${p.g} gold a season (${esc(p.why.replace('Annuity for ',''))}, until ${p.until})`).join('; ')}.`:''}${press.length?` <b style="color:#e9c98a">Settlers press hard on ${esc(press.slice(0,4).join(', '))}.</b>`:''}</p>`}
/* ---------------- politics at home ----------------
War-weariness: every nation at war grows tired of it, faster when it loses towns, and recovers in peace. Past 40 it cuts
income, past 50 it stirs unrest everywhere, and tired nations make peace more readily. When the player's people reach 70
and 90, a peace party demands an end to the war.
Elections: the American states go to the polls every four years. Approval rests on weariness, conquests, money and
order; the player chooses what to campaign on, and losing has a price.
Governors: London sends each colony a new governor every six years or so; the player picks between two candidates. */
const ww=f=>(st.ww&&st.ww[f])||0;
/* a war for the Union itself: both sides tire of it more slowly */
const civilWar=f=>alive('csa')&&(f==='csa'?atWar('csa'):BLOC(f)==='union'&&hostile(f,'csa'));
const wwInc=f=>1-Math.max(0,ww(f)-40)/240;   /* income lost to weariness: up to 25% */
const GOVT={reform:{n:'a reformer',d:'Unrest falls faster in every town, and weariness fades quicker.'},soldier:{n:'a soldier',d:'Your people tire of war more slowly.'},tory:{n:'a Tory of the old school',d:'Income +10%, but every town is a little more restless.'},merchant:{n:'a man of business',d:'Income +6%, and trade agreements come easier.'}};
const GOVN={gb:['Maitland','Colborne','Head','Arthur','Sydenham','Bagot','Metcalfe','Elgin','Head','Monck','Lisgar','Dufferin','Lorne','Lansdowne','Stanley','Aberdeen'],
 lc:['Craig','Prevost','Sherbrooke','Richmond','Dalhousie','Aylmer','Gosford','Durham','Colborne','Thomson','Cathcart','Elgin','Head','Monck','Young'],
 mar:['Wentworth','Sherbrooke','Kempt','Maitland','Campbell','Falkland','Harvey','Le Marchant','Mulgrave','Doyle','Archibald','Richey']};
const govOf=f=>st.gov&&st.gov[f];
const govIs=(f,t)=>{const g=govOf(f);return!!g&&g.tr===t};
function govInc(f){return govIs(f,'tory')?1.1:govIs(f,'merchant')?1.06:1}
function govUnrest(o){return govIs(o,'reform')?-1.5:govIs(o,'tory')?1:0}
async function politicsTurn(T){st.ww=st.ww||{};st.pT=st.pT||{};const now=countProv(),pl=st.player;
 for(const f in F){if(!alive(f)||f==='free')continue;const lost=Math.max(0,(st.pT[f]||now[f]||0)-(now[f]||0)),won=Math.max(0,(now[f]||0)-(st.pT[f]||0));let w=ww(f);
  if(atWar(f)){const longest=Math.max(0,...st.war.filter(p=>p.split('|').includes(f)).map(p=>st.turn-(st.warSince[p]||st.turn)));w+=(1.2+(longest>8?.6:0))*T*(govIs(f,'soldier')?.6:1)*(civilWar(f)?.5:1)+5*lost*(civilWar(f)?.6:1)-2*won}
  else w-=(4+(govIs(f,'reform')?2:0))*T;
  st.ww[f]=clamp(Math.round(w),0,100);st.pT[f]=now[f]||0}
 if(st.mode!=='century'||!alive(pl))return;
 /* the peace party */
 const w=ww(pl);st.wwAsk=st.wwAsk||{};
 for(const lvl of[90,70])if(w>=lvl&&atWar(pl)&&(st.wwAsk[lvl]||0)<st.year){st.wwAsk[lvl]=st.year+3;const foe=st.war.filter(p=>p.split('|').includes(pl)).map(p=>p.split('|').find(x=>x!==pl)).sort((a,b)=>powerF(b)-powerF(a))[0];if(!foe)break;
  const k=await ask('The peace party',`<p>Your people are ${lvl>=90?'sick':'tired'} of war (weariness ${w}). Petitions pour in, and ${lvl>=90?'there are riots in the towns':'the newspapers call for peace'}.</p>`,[['peace',BLOC(pl)&&!isLead(pl)&&BLOC(foe)!==BLOC(pl)?`Press ${F[leaderOf(BLOC(pl))].short} leaders to make peace with ${F[foe].name}`:`Make peace with ${F[foe].name}`,'Each side keeps what it holds. Weariness falls quickly.'],['on','Fight on',`Every town grows more restless${lvl>=90?', and 200 gold goes to keeping order':''}.`]]);
  if(k==='peace'){const L=BLOC(pl)&&!isLead(pl)&&BLOC(foe)!==BLOC(pl)?leaderOf(BLOC(pl)):null;if(L&&hostile(L,foe)){if(Math.random()<.6){makePeace(L,foe);say(`Petitions from your people help push ${F[L].name} to make peace with ${F[foe].name}.`,pl)}else say(`${F[L].name} will not hear of peace with ${F[foe].name}.`,pl)}else makePeace(pl,foe);st.ww[pl]=Math.max(0,w-25)}
  else{st.unrest=st.unrest||{};for(const s of D.S)if(st.own[s.id]===pl)st.unrest[s.id]=Math.min(100,unr(s.id)+(lvl>=90?15:8));if(lvl>=90)st.fac[pl].gold=Math.max(0,st.fac[pl].gold-200)}break}
 /* elections in the states */
 if(BLOC(pl)==='union'&&st.year%4===0&&(st.elec||0)<st.year){st.elec=st.year;await election(pl)}
 /* governors for the colonies */
 st.gov=st.gov||{};for(const f of['gb','lc','mar']){if(!alive(f))continue;const g=st.gov[f];if(g&&g.until>st.year)continue;await newGovernor(f)}}
function approval(f){const now=countProv()[f]||0,start=(st.eT&&st.eT[f])!=null?st.eT[f]:now,own=D.S.filter(s=>st.own[s.id]===f);const avgU=own.length?own.reduce((t,s)=>t+unr(s.id),0)/own.length:0;
 return Math.round(clamp(58-ww(f)*.45+(now-start)*3+(st.fac[f].gold>=500?5:0)-avgU*.3,5,95))}
async function election(f){const a=approval(f),war=atWar(f);st.eT=st.eT||{};
 const k=await ask(`Elections, ${st.year}`,`<p>The voters of ${esc(F[f].name)} go to the polls. Your party stands at about <b>${a}%</b>${a>=50?', ahead, but not safely.':', behind.'}</p><p class="mut">Weariness ${ww(f)}. What you have won or lost since the last election, the treasury and the mood of the towns all count.</p>`,
  [war?['war','Campaign on the war','Rally the country: +6 if you have gained towns, -6 if you have lost them.']:['peace','Campaign on peace and prosperity','+5 while at peace.'],['spend','Spend 250 gold on the campaign','+10.'],['quiet','Let the record speak','']]);
 const gain=(countProv()[f]||0)-((st.eT[f]!=null)?st.eT[f]:(countProv()[f]||0));let v=a+(k==='war'?(gain>0?6:gain<0?-6:0):k==='peace'?5:k==='spend'?10:0)+rnd(-8,8);if(k==='spend')st.fac[f].gold-=250;
 st.eT[f]=countProv()[f]||0;
 if(v>=50){st.ww[f]=Math.max(0,ww(f)-20);st.fac[f].gold+=150;say(`Your party wins the election with ${Math.round(v)}% of the vote. A fresh mandate: weariness falls, and the legislature votes 150 gold.`,f)}
 else{st.ww[f]=Math.max(0,ww(f)-30);st.fac[f].gold=Math.round(st.fac[f].gold*.75);say(`Your party loses the election (${Math.round(v)}%). The new legislature cuts spending by a quarter${war?' and demands peace':''}.`,f);if(typeof newHead==='function')newHead(f,'after the election');
  if(war){const foe=st.war.filter(p=>p.split('|').includes(f)).map(p=>p.split('|').find(x=>x!==f))[0];if(foe){const k2=await ask('A new legislature',`<p>The new majority demands peace with ${esc(F[foe].name)}.</p>`,[['yes','Make peace','Each side keeps what it holds.'],['no','Defy them','Unrest rises in every town.']]);
   if(k2==='yes'){const L=BLOC(f)&&!isLead(f)&&BLOC(foe)!==BLOC(f)?leaderOf(BLOC(f)):null;if(L&&hostile(L,foe)){if(Math.random()<.6)makePeace(L,foe)}else makePeace(f,foe)}else{st.unrest=st.unrest||{};for(const s of D.S)if(st.own[s.id]===f)st.unrest[s.id]=Math.min(100,unr(s.id)+12)}}}}}
async function newGovernor(f){const used=new Set(Object.values(st.gov).map(g=>g.n)),L=GOVN[f],i0=Math.min(L.length-1,Math.max(0,Math.floor((st.year-1800)/7)));const pick=k=>{for(let i=i0+k;i<L.length+i0+k;i++){const n=L[i%L.length];if(!used.has(n)){used.add(n);return n}}return L[(i0+k)%L.length]};
 const trs=Object.keys(GOVT).sort(()=>Math.random()-.5).slice(0,2),c=[{n:pick(0),tr:trs[0]},{n:pick(1),tr:trs[1]}];let ch=c[Math.random()<.5?0:1];
 if(f===st.player){const k=await ask('A new governor',`<p>London is sending ${esc(F[f].name)} a new governor, and asks whom you would prefer.</p>`,c.map((g,i)=>[String(i),`Sir ${g.n}, ${GOVT[g.tr].n}`,GOVT[g.tr].d]));ch=c[+k]||c[0]}
 st.gov[f]={n:ch.n,tr:ch.tr,until:st.year+6};if(f===st.player)say(`Sir ${ch.n} arrives as governor.`,f)}
function politicsHTML(f){const w=ww(f),g=govOf(f);const col=w>=70?'#c0583f':w>=40?'#d1a52c':'#6fae5a';
 return`${typeof headHTML==='function'?headHTML(f):''}<h3>At home</h3><div class="grow" style="display:grid;grid-template-columns:110px 40px 1fr;gap:8px;align-items:center"><span>War-weariness</span><span style="text-align:right">${w}</span><span class="gbar"><i style="width:${w}%;background:${col}"></i></span></div>
 <p class="mut" style="font-size:13px">${w<40?'Your people bear the war well enough.':w<70?`Income is down ${Math.round((1-wwInc(f))*100)}%${w>=50?' and the towns are restless':''}.`:`Income is down ${Math.round((1-wwInc(f))*100)}%, the towns are restless, and a peace party is loud.`} Weariness grows with every season at war and every town lost, and fades in peace.</p>
 ${BLOC(f)==='union'&&st.mode==='century'?`<p class="mut" style="font-size:13px">Elections every four years; the next in ${st.elec===st.year?st.year+4:st.year+((4-st.year%4)%4)}. Your party stands at about ${approval(f)}%.</p>`:''}
 ${g?`<p class="mut" style="font-size:13px">Governor: Sir ${esc(g.n)}, ${esc(GOVT[g.tr].n)}, until ${g.until}. ${esc(GOVT[g.tr].d)}</p>`:''}`}
/* ---------------- scouts and spies ----------------
Scouts: an army can send out scouts (a little gold, once a season), who see twice as far as the army until the next turn.
Indigenous scouts see farther still. Spies work from any town you know of: learn the owner's plans (all their armies
shown for three turns), stir up unrest, or sabotage a building or the work in hand. Spies can fail, and caught spies cause
bad blood. Enemies at war with you send agitators of their own. */
const SCOUT_C=25,SPY={plans:{n:'Learn their plans',c:120,p:.65,d:'All their armies are shown to you for three turns.'},stir:{n:'Stir up unrest',c:100,p:.55,d:'Unrest in this town rises sharply.'},sabotage:{n:'Sabotage',c:150,p:.5,d:'A building here loses a level, or the work in hand is set back.'}};
function scoutR(f){return SIGHT*2*(F[f].troops==='ind'?1.3:1)*(has(f,'scouts')?1.2:1)}
function sendScouts(a){const g=st.fac[a.f];if(a.scT===st.turn||g.gold<SCOUT_C)return false;g.gold-=SCOUT_C;a.scT=st.turn;const s=SI[a.at];st.scouts=(st.scouts||[]).filter(e=>e.until>=st.turn);st.scouts.push({f:a.f,x:s.x,y:s.y,r:scoutR(a.f),until:st.turn+1});
 if(a.f===st.player){fogKey='';fogUpdate(true);say(`${a.n}'s scouts ride out from ${s.n}.`,a.f)}return true}
const intelOn=(f,o)=>!!(st.intel&&st.intel[f]&&(st.intel[f][o]||0)>=st.turn);
function spyChance(f,sid,k){const o=st.own[sid];return clamp(SPY[k].p-(has(o,'telegraph')?.1:0)+(F[f].troops==='ind'&&k!=='sabotage'?.05:0)-(dif()===2&&o!==st.player?.05:0),.15,.9)}
function spy(f,sid,k,win){/* win given: a spy on the spot has already paid and thrown the dice */const o=st.own[sid],s=SI[sid],g=st.fac[f],M=SPY[k];if(!o||o===f)return null;if(win==null){if(g.gold<M.c||(st.spyT&&st.spyT[f]===st.turn))return null;g.gold-=M.c;st.spyT=st.spyT||{};st.spyT[f]=st.turn}
 if(win!=null?win:Math.random()<spyChance(f,sid,k)){
  if(k==='plans'){st.intel=st.intel||{};st.intel[f]=st.intel[f]||{};st.intel[f][o]=st.turn+3;fogKey='';return`Your agents learn the plans of the ${F[o].short}: their armies are known to you for three turns.`}
  if(k==='stir'){st.unrest=st.unrest||{};st.unrest[sid]=Math.min(100,unr(sid)+(kin(sid,o)?15:25));return`Your agents stir up trouble in ${s.n}.`}
  const b=['bar','mkt','farm','wks'].filter(x=>bl(sid,x)>0),q=st.bq.find(q=>q.sid===sid)||st.train.find(q=>q.sid===sid);
  if(q&&(!b.length||Math.random()<.5)){q.left+=2;return`Saboteurs set back the work at ${s.n} by two seasons.`}
  if(b.length){const x=b[Math.floor(Math.random()*b.length)];st.bld[sid][x]--;return`Saboteurs burn the ${BLD[x].n.toLowerCase()} at ${s.n}.`}
  return`Your saboteurs find nothing worth burning at ${s.n}.`}
 if(Math.random()<.5){addGrudge(o,f,1);if(o===st.player||f===st.player)say(`A ${F[f].short} spy is caught at ${s.n}.`,o);return`Your agent is caught at ${s.n}. The ${F[o].short} will not forget it.`}
 return`Your agent at ${s.n} comes back with nothing.`}
function spyHTML(sid,pl){const o=st.own[sid];if(!o||o===pl||fogSt(sid)==='u')return'';const g=st.fac[pl],used=st.spyT&&st.spyT[pl]===st.turn;
 return`<h3>Agents</h3>${Object.entries(SPY).map(([k,M])=>`<button class="ab" style="display:block;width:100%;text-align:left;margin:4px 0" data-spy="${k}" ${used||g.gold<M.c?'disabled':''}>${esc(M.n)}<br><span class="mut">${M.c} gold · about ${Math.round(spyChance(pl,sid,k)*100)}% chance · ${esc(M.d)}</span></button>`).join('')}<p class="mut" style="font-size:12px;margin:2px 0 6px">${used?'Your agents are already out this season.':'One mission a season. A caught spy causes bad blood'+(allied(o,pl)?', even with friends':'')+'.'}${intelOn(pl,o)?` You know the ${esc(F[o].short)} plans until turn ${st.intel[pl][o]}.`:''}</p>`}
function wireSpy(L,pl,sid){L.querySelectorAll('[data-spy]').forEach(b=>b.onclick=()=>{const r=spy(pl,sid,b.dataset.spy);if(r)say(r,pl);fogUpdate(true);dirtyOver=true;panel();save()})}
function aiAgitators(){/* enemies at war with the player sometimes pay agitators in a border town (before there were agents on the map) */const pl=st.player;if(st.ag||st.mode!=='century'&&st.turn<3)return;
 for(const f of Object.keys(F)){if(f===pl||!alive(f)||!hostile(f,pl)||st.fac[f].gold<400||Math.random()>.06)continue;
  const near=D.S.filter(s=>st.own[s.id]===pl&&ADJ[s.id].some(e=>st.own[e.to]===f));if(!near.length)continue;const s=near[Math.floor(Math.random()*near.length)];
  st.fac[f].gold-=100;st.unrest=st.unrest||{};st.unrest[s.id]=Math.min(100,unr(s.id)+12);say(`Agitators paid by the ${F[f].short} stir up trouble in ${s.n}.`,pl)}}
/* ---------------- the last third of the century: the West, raids, fires, hard times and strikes ----------------
Like the others, each asks the player when it touches them and settles itself for the computer's nations. */
const crownL=()=>leaderOf('crown'),unionL=()=>leaderOf('union');
const atPeaceCU=()=>{const C=crownL(),U=unionL();return!!C&&!!U&&alive(C)&&alive(U)&&!hostile(C,U)};
const ownedBy=(f,test)=>D.S.filter(s=>st.own[s.id]===f&&test(s)).map(s=>s.id);
const stir=(ids,n)=>{st.unrest=st.unrest||{};for(const id of ids)st.unrest[id]=clamp(unr(id)+n,0,100)};
const railTowns=f=>ownedBy(f,s=>ADJ[s.id].some(e=>railOn(e)));
EVENTS.push(
 {id:'redriver',when:()=>after(1869,3)&&st.ev.includes('confederation')&&alive('gb'),run:async()=>{const pl=st.player,C='gb',sault=st.own.sault,closed=!!sault&&sault!==C&&!allied(sault,C);let k='troops';
  if(pl===C)k=await ask('The Red River resistance',`<p>Canada has bought Rupert's Land from the Hudson's Bay Company. At Red River the Métis, led by Louis Riel, have set up a provisional government and will not be annexed without terms.</p>`,[['talk','Negotiate with Riel','Manitoba joins Canada as a province with French and Métis rights. Lower Canada is pleased; Upper Canada less so.'],['troops',"Send Wolseley's expedition",`Militia and regulars go west by the lakes: 150 gold and 300 men${closed?'. The Americans hold the Sault canal, so the boats must be hauled round it: another 100 gold':''}.`]]);
  else k=Math.random()<.5?'talk':'troops';
  if(k==='talk'){stir(ownedBy(C,s=>s.st==='LC'),-8);stir(ownedBy(C,s=>s.st==='UC'),6);say('The Manitoba Act: Red River joins Canada as a province, with French and Métis rights written in.',C)}
  else{st.fac[C].gold-=150+(closed?100:0);st.fac[C].mp=Math.max(0,(st.fac[C].mp||0)-300);if(closed){addGrudge(C,sault,1);say(`The ${F[sault].short} refuse Canadian troopships passage through the Sault canal.`,C)}say("Wolseley's expedition reaches Fort Garry. Riel has fled across the border.",C)}}},
 {id:'fenians1870',when:()=>after(1870,1)&&st.ev.includes('fenians')&&atPeaceCU()&&['burlingtonvt','rutland','montpelier'].some(id=>BLOC(st.own[id])==='union'),run:async()=>{const pl=st.player,C=crownL(),U=unionL(),from=['burlingtonvt','rutland','montpelier'].find(id=>BLOC(st.own[id])==='union');let k='arrest';
  if(BLOC(pl)==='union')k=await ask('The Fenians again',`<p>John O'Neill has gathered Fenian veterans at ${esc(SI[from].n)} for another raid on Canada. A federal marshal is in town.</p>`,[['arrest',"Arrest O'Neill",'The raid falls apart before it starts, and London is grateful.'],['blind','Look the other way','The raiders cross, and London will hold Washington to account.']]);
  else k=Math.random()<.7?'arrest':'blind';
  if(k==='arrest'){if(st.grudge&&st.grudge[C]&&st.grudge[C][U])st.grudge[C][U]--;say(`A U.S. marshal arrests John O'Neill near ${SI[from].n}, and the Fenian raid collapses at Eccles Hill.`,U);return}
  revive('fen');st.fac.fen.gold=50;declare('fen',C);spawn('fen',"O'Neill",'Fenian raiders',from,[['reg','Fenian veterans',.8],['mil','Fenian volunteers',.7]]);addGrudge(C,U,1);say(`Fenian raiders cross the border from ${SI[from].n}.`,'fen');
  if(BLOC(pl)==='crown')await ask('A Fenian raid',`<p>Fenians are over the border again from Vermont, and the Americans did nothing to stop them.</p>`,[['ok','Call out the militia','']])}},
 {id:'washington1871',when:()=>after(1871,1)&&atPeaceCU(),run:async()=>{const pl=st.player,C=crownL(),U=unionL();let k='arb';
  const html=`<p>Washington demands payment for the damage done by the Confederate raider <i>Alabama</i> and other ships built in British yards. A joint commission proposes arbitration at Geneva, with the fisheries and the San Juan boundary settled too.</p>`;
  if(pl===C)k=await ask('The Alabama claims',html,[['arb','Accept arbitration','Pay 250 gold to the Americans, and old quarrels with them are forgotten.'],['refuse','Refuse','Keep the gold. The Americans will not forget it.']]);
  else if(pl===U)k=await ask('The Alabama claims',html,[['arb','Accept arbitration','Receive 250 gold, and old quarrels with the British are forgotten.'],['press','Demand Canada instead','Some in Congress want the Dominion handed over in payment. London will refuse, and be angry.']]);
  if(k==='arb'){const g=Math.min(250,Math.max(0,st.fac[C].gold));st.fac[C].gold-=g;st.fac[U].gold+=g;if(st.grudge){if(st.grudge[C])delete st.grudge[C][U];if(st.grudge[U])delete st.grudge[U][C]}say('The Treaty of Washington: Britain pays for the Alabama, and the old border quarrels go to arbitration.',pl)}
  else if(k==='refuse'){addGrudge(U,C,2);if(Math.random()<.1)declare(U,C);say('London refuses to pay the Alabama claims.',pl)}
  else{addGrudge(C,U,2);say('Congress demands Canada in payment for the Alabama. London refuses outright.',pl)}}},
 {id:'fires1871',when:()=>after(1871,2),run:async()=>{const pl=st.player,ids=['fortdearborn','greenbay','menominee','manistee','saginaw'].filter(id=>SI[id]&&st.own[id]&&st.own[id]!=='free'&&F[st.own[id]].troops!=='ind');if(!ids.length)return;
  for(const id of ids){st.bld[id]=st.bld[id]||{};if(bl(id,'mkt'))st.bld[id].mkt--;st.gar[id]=Math.round((st.gar[id]||0)*.7)}
  say('After a long dry summer, Chicago burns, and fire sweeps the forests round Peshtigo and across Michigan.',pl);
  for(const f of new Set(ids.map(id=>st.own[id]))){const mine=ids.filter(id=>st.own[id]===f);let k=st.fac[f].gold>=300?'relief':'leave';
   if(f===pl)k=await ask('The great fires',`<p>Fire has burned through ${mine.map(id=>esc(SI[id].n)).join(', ')}. Markets are ashes, and thousands are homeless.</p>`,[['relief','Send relief','150 gold. The towns are calmer and rebuild faster.'],['leave','Leave it to the towns','Keep your gold. The burned towns will be restless.']]);
   if(k==='relief'){st.fac[f].gold-=150;stir(mine,-10);st.gp=st.gp||{};for(const id of mine)st.gp[id]=(st.gp[id]||0)+4}else stir(mine,20)}}},
 {id:'panic1873',when:()=>after(1873,2),run:async()=>{const pl=st.player;
  for(const f of states()){const g=st.fac[f];let k=g.gold>600?'cut':Math.random()<.5?'tariff':'borrow';
   if(f===pl)k=await ask('The Panic of 1873',`<p>A great railway bank has failed in New York and the Vienna exchange has crashed. Prices fall, mills close and the long depression begins.</p>`,[['cut','Cut spending','Lose a fifth of your gold now.'],['tariff','Raise tariffs','Keep your gold, but end every trade agreement with nations outside your bloc.'],['borrow','Borrow','Keep your gold and your trade, and repay 25 gold a season for eight years.']]);
   if(k==='cut')g.gold=Math.round(g.gold*.8);
   else if(k==='tariff'){for(const p of(st.trade||[]).slice()){const[a,b]=p.split('|');if(a!==f&&b!==f)continue;const o=a===f?b:a;if(!BLOC(f)||BLOC(o)!==BLOC(f))endTrade(a,b)}}
   else addPay(f,null,25,8,'Loan after the Panic of 1873')}
  say('Panic! Banks fail on both sides of the Atlantic, and a long depression sets in.',pl)}},
 {id:'strike1877',when:()=>after(1877,1),run:async()=>{const pl=st.player;let any=false;
  for(const f of states().filter(f=>F[f].troops==='us')){const ids=railTowns(f);if(ids.length<2)continue;any=true;let k='troops';
   if(f===pl)k=await ask('The Great Railroad Strike',`<p>The railways have cut wages for the third time. Firemen and brakemen walk off the job, crowds stop the trains, and the strike spreads along your lines through ${ids.length} towns.</p>`,[['troops','Send in the militia','The strike is broken. 150 men are drawn off, and the railway towns are angry.'],['talk','Lean on the railways','The wage cut is taken back: 120 gold, and the towns settle down.'],['wait','Wait it out','No cost now, but the strike drags on and the towns grow restless.']]);
   if(k==='troops'){st.fac[f].mp=Math.max(0,(st.fac[f].mp||0)-150);stir(ids,10)}else if(k==='talk'){st.fac[f].gold-=120;stir(ids,-5)}else stir(ids,25)}
  if(any)say('The Great Railroad Strike: from Martinsburg to Pittsburgh and beyond, railway workers stop the trains.',pl)}},
 {id:'nwrebellion',when:()=>after(1885,0)&&alive('gb')&&st.ev.includes('confederation'),run:async()=>{const pl=st.player,C='gb';let k='rail',r='hang';
  if(pl===C){k=await ask('The North-West Rebellion',`<p>Louis Riel has come back from exile. At Batoche the Métis have taken up arms, and some of the Cree have joined them.</p>`,[['rail','Send the militia west by railway','The unfinished Canadian Pacific carries 3,000 men west in days: 200 gold and 300 men.'],['police','Leave it to the Mounted Police','Cheaper, but the rising may spread: every Indigenous town you hold grows restless.']]);
   r=await ask("Riel's trial",`<p>Riel has surrendered and been found guilty of treason at Regina. The jury asked for mercy. Quebec sees a French Catholic hero; Ontario sees a traitor.</p>`,[['hang','Let the sentence stand','Upper Canada is satisfied; Lower Canada is outraged.'],['spare','Commute the sentence','Lower Canada is grateful; Upper Canada is furious.']])}
  if(k==='rail'){st.fac[C].gold-=200;st.fac[C].mp=Math.max(0,(st.fac[C].mp||0)-300)}else stir(ownedBy(C,s=>F[homeOf(s.id)]&&F[homeOf(s.id)].troops==='ind'),20);
  if(r==='hang'){stir(ownedBy(C,s=>s.st==='LC'),15);say('Louis Riel is hanged at Regina. Quebec is in mourning and in uproar.',C)}else{stir(ownedBy(C,s=>s.st==='UC'),12);say("Riel's sentence is commuted. Orange lodges in Ontario are furious.",C)}}},
 {id:'klondike',when:()=>after(1897,1),run:async()=>{const pl=st.player;
  for(const f of states())st.fac[f].mp=Math.round((st.fac[f].mp||0)*.9);
  if(alive('gb')&&st.ev.includes('confederation')){let k='police';
   if(pl==='gb')k=await ask('Gold in the Klondike',`<p>Gold has been found on a creek of the Yukon. Tens of thousands are heading north over the passes, most of them Americans.</p>`,[['police','Send the Mounted Police to the passes','100 gold now. Customs at the summits bring in 40 gold a season for six years, and the border holds.'],['open','Let the miners come','150 gold now from outfitting the rush.']]);
   if(k==='police'){st.fac.gb.gold-=100;addPay(null,'gb',40,6,'Customs at the Klondike passes')}else st.fac.gb.gold+=150}
  say('Gold in the Klondike! Young men from every town head north, and fewer are left to enlist.',pl)}}
);
/* ---------------- agents: envoys, spies and traders ----------------
As in Medieval II, agents are pieces on the map. Every nation starts with one of each in its chief town, and recruits
more in its own towns (a few of each, more as the nation grows). They travel the roads faster than armies and pass
freely through foreign land. Each agent acts once a season, in the town where it stands:
 Envoys improve relations with the town's owner (and their presence makes treaties likelier), and can buy over the
  garrison of an enemy town.
 Spies learn the owner's plans, stir up unrest or sabotage; they see farther than anyone, and can unmask enemy agents.
 Traders settle in a foreign town at peace and bring gold home every season; the longer they stay, the warmer the
  welcome. War sends them home.
Any agent in a foreign town may be caught; a spy waiting in the same town makes that far likelier. */
const AGT={env:{n:'Envoy',c:150,mp:340,sight:.9,d:'Improves relations, makes treaties likelier, and can buy over an enemy garrison.'},
 spy:{n:'Spy',c:120,mp:340,sight:1.3,d:'Learns plans, stirs unrest, sabotages, and unmasks enemy agents.'},
 trd:{n:'Trader',c:100,mp:300,sight:.7,d:'Settles in a foreign town at peace and brings gold home every season.'}};
const AGTR={/* agents' traits, earned in play as in Medieval II */
 silver:{n:'Silver-tongued',d:'Talks, presents and bribes go better (+10%).',k:'env',x:'pompous'},pompous:{n:'Pompous',d:'Gives offence: talks and bribes go worse (−10%).',k:'env',x:'silver'},
 nerve:{n:'Nerves of steel',d:'Hard to catch: less than half as likely to be found out.',k:'spy',x:'clumsy'},clumsy:{n:'Clumsy',d:'Missions go worse (−10%), and more likely to be caught.',k:'spy',x:'nerve'},
 connected:{n:'Well connected',d:'Brings home a quarter more gold.',k:'trd'},sharp:{n:'Sharp dealer',d:'Wins out against rival traders in the same town.',k:'trd'},
 veteran:{n:'Old hand',d:'Years of experience: +5% to everything.'},drink:{n:'Drinks',d:'Talks too much in taverns: −5% to everything, and more likely to be caught.'}};
const AGLORE={env:'Commissioners, emissaries and officers of the Indian Departments carried the talk between governments and councils. On the frontier, presents of cloth, kettles, guns and powder were the currency of goodwill, and a trusted agent could keep a nation at peace or bring its warriors into a war.',
 spy:'Both sides ran informers along the border: merchants, smugglers, deserters and settlers with family on the other side. Laura Secord\'s walk through the woods in June 1813 to warn FitzGibbon before Beaver Dams is the best remembered.',
 trd:'The fur trade tied the lakes together long before the armies came: the North West Company out of Montreal, the Hudson\'s Bay Company, and John Jacob Astor\'s American Fur Company. A trader welcome in a town brought home furs and gold, and news.'};
const agHasT=(g,t)=>!!(g.tr&&g.tr.includes(t));
const TSAY={silver:'is now known for a silver tongue',pompous:'has given offence once too often, and is thought pompous',nerve:'has shown nerves of steel',clumsy:'is thought clumsy after that last mission',connected:'is now well connected',sharp:'has a name as a sharp dealer',veteran:'is an old hand now',drink:'has taken to drink'};
function giveT(g,t,p){if(agHasT(g,t)||Math.random()>=p)return;const T=AGTR[t];if(T.x&&agHasT(g,T.x))return;g.tr=g.tr||[];g.tr.push(t);if(g.f===st.player)say(`${agTitle(g)} ${TSAY[t]}.`,g.f)}
function tMod(g){return(agHasT(g,'silver')?.1:0)-(agHasT(g,'pompous')?.1:0)-(agHasT(g,'clumsy')?.1:0)+(agHasT(g,'veteran')?.05:0)-(agHasT(g,'drink')?.05:0)}
function tCatch(g){return(agHasT(g,'nerve')?.4:1)*(agHasT(g,'clumsy')?1.5:1)*(agHasT(g,'drink')?1.4:1)}
function agWin(g){/* experience and traits after a success */g.ok=(g.ok||0)+1;if(g.t==='env')giveT(g,'silver',g.ok>=3?.35:0);if(g.t==='spy')giveT(g,'nerve',g.ok>=2?.35:0);giveT(g,'veteran',g.ok>=5?.3:0)}
function agFail(g){if(g.t==='env')giveT(g,'pompous',.15);if(g.t==='spy')giveT(g,'clumsy',.2)}
const AGI={env:'M3 6h18v13H3zM3 7l9 7 9-7',spy:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6',trd:'M4 9h16v10H4zM4 9l3-4h10l3 4M9 13h6'};
const SURN=['Hale','Dupuis','Ellicott','McKee','Girard','Askin','Elliott','Ward','Hunter','Lefebvre','Morris','Clark','Bouchette','Graves','Vrooman','Pike','Kerr','Leroux','Talbot','Brant','Wells','Ogden','Mercer','Hamel','Prescott','Duff','Ainslie','Cass','Fraser'];
let selG=null,agPaint=null,agPrev=null,agPrevK='';const anA=w=>/^[AEIOU]/i.test(w)?'An':'A';
const skind=id=>(st.sk&&st.sk[id])||SI[id].k,SZ={city:5,fort_stone:4,naval:3,town:3,fort_earth:2,fort_wood:2,native:2,village:1};
function chiefTown(f){let b=null,bs=-1;for(const s of D.S){if(st.own[s.id]!==f)continue;const z=(SZ[skind(s.id)]||1)*10+(st.gar[s.id]||0)/100;if(z>bs){bs=z;b=s.id}}return b}
const agOf=f=>(st.ag||[]).filter(g=>g.f===f),agHere=sid=>(st.ag||[]).filter(g=>g.at===sid&&!g.fld);/* in the town, not out in its country */
const agXY=g=>g.fld&&g.x!=null?{x:g.x,y:g.y}:SI[g.at];
function agCap(f){const n=D.S.filter(s=>st.own[s.id]===f).length;return Math.min(3,1+Math.floor(n/12))}
function agName(f,t){if(F[f].troops==='ind')return`${F[f].short} ${t==='env'?'speaker':t==='spy'?'scout':'trader'}`;const used=new Set(agOf(f).map(g=>g.n));const c=SURN.filter(n=>!used.has(n));return c.length?c[Math.floor(Math.random()*c.length)]:SURN[Math.floor(Math.random()*SURN.length)]}
const agTitle=g=>F[g.f].troops==='ind'?g.n.charAt(0).toUpperCase()+g.n.slice(1):`${AGT[g.t].n} ${g.n}`;
function agNew(f,t,sid){const g={id:st.agid=(st.agid||0)+1,f,t,at:sid,path:[],mp:AGT[t].mp,xp:0,n:agName(f,t),act:0,since:st.turn};st.ag.push(g);return g}
function agEnsure(){/* every nation starts with one of each, as in Medieval II (older saves get theirs now) */if(st&&!FTP&&!window.FTERR&&root)ftLoad();/* and the geography for battles in the open loads in the background */if(!st||st.ag)return;st.ag=[];
 for(const f of Object.keys(F)){if(f==='free'||!alive(f))continue;const sid=chiefTown(f);if(!sid)continue;for(const t of['env','spy','trd'])agNew(f,t,sid)}}
function agRecruit(f,sid,t){const g=st.fac[f],c=AGT[t].c;if(st.own[sid]!==f||g.gold<c||agOf(f).filter(x=>x.t===t).length>=agCap(f)||st.siege[sid])return null;g.gold-=c;const a=agNew(f,t,sid);a.act=st.turn;a.mp=0;return a}
/* travel: agents go anywhere on land, like armies (02b_field.js), but pass freely through foreign country and enemy lines,
   and travel light: off the roads they go faster than an army */
function agProxy(g){const p=agXY(g);return{f:g.f,u:[],x:p.x,y:p.y,at:g.at,_at:g.at,fld:!!g.fld,id:'g'+g.id,mp:g.mp}}
function agFieldRoute(g,goal){const G=gridInit(),P=agProxy(g);let gx,gy,town=null;if(goal.k==='t'){town=goal.id;gx=SI[town].x;gy=SI[town].y}else{gx=goal.x;gy=goal.y}
 const gc=town?G.CT[town]:G.cellOf(gx,gy);if(!town&&G.P[gc]===255&&!G.RD[gc])return null;const S=fieldSearch(P,gc,{free:true,mob:F[g.f].troops==='ind'?.45:.6});if(!isFinite(S.dist[gc]))return null;
 const cells=[];for(let c=gc;c!==-1;c=S.prev[c]){cells.unshift(c);if(c===S.start)break}const steps=[];let pc=S.start;
 for(let k=1;k<cells.length;k++){const c=cells[k],last=k===cells.length-1;steps.push({x:last?gx:G.cx(c),y:last?gy:G.cy(c),c:S.dist[c]-S.dist[pc]});pc=c}if(town&&steps.length)steps[steps.length-1].to=town;return{steps,cost:S.dist[gc]}}
function agRoute(g,to){/* to a town: {steps,cost} or null */return to===g.at&&!g.fld?{steps:[],cost:0}:agFieldRoute(g,{k:'t',id:to})}
function agGo(g,to){/* set out for a town or a point; travel happens now if there is time left, else next season */const goal=typeof to==='string'?{k:'t',id:to}:to,r=agFieldRoute(g,goal);if(!r){g.path=[];g.goal=null;return false}g.goal=goal;g.path=r.steps;return true}
function agMove(g){/* travel on as far as this season allows */if(!g.goal&&g.path&&g.path.length&&g.path[0].x==null&&g.path[g.path.length-1].to)g.goal={k:'t',id:g.path[g.path.length-1].to};/* older saves */if(!g.goal||!g.path||!g.path.length){g.path=[];g.goal=null;return}const r=agFieldRoute(g,g.goal);if(!r){g.path=[];g.goal=null;return}let k=0;
 for(;k<r.steps.length;k++){const s=r.steps[k];if(g.mp<s.c-.5)break;g.mp-=s.c;g.x=s.x;g.y=s.y;if(s.to){g.at=s.to;g.fld=false}else{g.fld=true;g.at=anchorAt(s.x,s.y)}}
 g.path=r.steps.slice(k);if(!g.path.length)g.goal=null;if(g.f===st.player){fogKey='';fogUpdate(true)}dirtyOver=true;need=true}
function agOrder(g,to){const goal=typeof to==='string'?{k:'t',id:to}:to;if(!agGo(g,goal)){say(`${agTitle(g)} can find no way ${goal.k==='t'?'to '+SI[goal.id].n:'there'}.`,g.f);return}agMove(g);panel();save()}
function agEyes(pl){return(st.ag||[]).filter(g=>g.f===pl).map(g=>{const s=agXY(g);return{x:s.x,y:s.y,r:SIGHT*AGT[g.t].sight}})}
/* what an agent can do where it stands */
const gw=(f,t)=>(st.gw&&st.gw[f]&&st.gw[f][t])||0;
function addGw(f,t,n){st.gw=st.gw||{};st.gw[f]=st.gw[f]||{};st.gw[f][t]=clamp((st.gw[f][t]||0)+n,0,3)}
function envoyNear(pl,f){/* an envoy of pl in, or next to, a town of f */return agOf(pl).some(g=>g.t==='env'&&!g.fld&&(st.own[g.at]===f||ADJ[g.at].some(e=>st.own[e.to]===f)))}
const envBonus=(pl,f)=>(envoyNear(pl,f)?.15:0)+gw(f,pl)*.05;
function bribePrice(sid){return Math.round(150+(st.gar[sid]||0)*1.1+(holdOf(sid)||0)*120+(SZ[skind(sid)]||1)*30)}
function agActs(g){const sid=g.at,o=st.own[sid],out=[];if(g.fld||!o||o===g.f||g.act===st.turn)return out;const guard=agHere(sid).some(x=>x.t==='spy'&&x.f===o),xp=g.xp*.05+tMod(g)-(guard?.15:0),gd=guard?` A ${F[o].short} spy is watching here (−15%).`:'';
 if(g.t==='env'){out.push({k:'talk',n:'Improve relations',c:40,p:clamp(.7+xp-(hostile(o,g.f)?.25:0),.1,.95),d:`The ${F[o].short} think better of you: old grievances fade, and treaties come easier.${gd}`});
  if(F[o].troops==='ind'&&o!=='free')out.push({k:'gifts',n:'Give presents at the council',c:120,p:1,d:`Cloth, kettles, guns and powder. Goodwill is certain; with enough of it the ${F[o].short} may stand with you in war.`});
  if((hostile(o,g.f)||o==='free')&&!st.siege[sid]&&chiefTown(o)!==sid)out.push({k:'bribe',n:'Buy over the garrison',c:bribePrice(sid),p:clamp(.45+xp-(unr(sid)<20?.1:0)+(unr(sid)>=50?.15:0),.1,.85),d:`${SI[sid].n} changes hands without a shot. If it fails, your envoy may be taken.${gd}`})}
 if(g.t==='spy')for(const[k,M]of Object.entries(SPY))out.push({k,n:M.n,c:M.c,p:clamp(spyChance(g.f,sid,k)+xp,.1,.92),d:M.d+gd});
 if(g.t==='spy'&&hostile(o,g.f)&&unr(sid)>=50&&chiefTown(o)!==sid&&!st.armies.some(a=>a.at===sid&&allied(a.f,o)))out.push({k:'revolt',n:'Incite a revolt',c:200,p:clamp(.3+(unr(sid)-50)/100+xp,.1,.85),d:`Unrest here is ${unr(sid)}. The town rises against the ${F[o].short} and goes back to its old masters, or declares itself free.${gd}`});
 if(g.t==='spy'){const foes=agHere(sid).filter(x=>x.f!==g.f&&!allied(x.f,g.f));if(foes.length)out.push({k:'unmask',n:'Unmask an enemy agent',c:30,p:clamp(.5+xp,.1,.9),d:`${foes.length} foreign agent${foes.length>1?'s':''} here. Unmasked agents are sent packing, spies hanged.`})}
 return out}
function agHome(g){/* sent back to the nearest town of its own */const s=agXY(g);g.fld=false;g.goal=null;let b=null,bd=1e9;for(const t of D.S)if(st.own[t.id]===g.f){const d=Math.hypot(t.x-s.x,t.y-s.y);if(d<bd){bd=d;b=t.id}}if(!b){st.ag=st.ag.filter(x=>x!==g);return}g.at=b;g.path=[]}
function agLose(g,why){st.ag=st.ag.filter(x=>x!==g);if(selG===g)selG=null;if(g.f===st.player)say(why,g.f)}
function agDo(g,k){/* returns a line for the report */const sid=g.at,o=st.own[sid],s=SI[sid],A=agActs(g).find(a=>a.k===k),fac=st.fac[g.f];if(!A||fac.gold<A.c)return null;fac.gold-=A.c;g.act=st.turn;const win=Math.random()<A.p,who=agTitle(g);st.agN=st.agN||{};st.agN[k+(win?'+':'-')]=(st.agN[k+(win?'+':'-')]||0)+1;
 if(k==='talk'){if(win){if(grudge(o,g.f))st.grudge[o][g.f]=Math.max(0,st.grudge[o][g.f]-1);else addGw(o,g.f,1);g.xp=Math.min(3,g.xp+.5);agWin(g);return`${who} is well received by the ${F[o].short} at ${s.n}.`}agFail(g);return`The ${F[o].short} at ${s.n} hear ${who} out, and promise nothing.`}
 if(k==='gifts'){/* presents buy goodwill, not forgiveness: old grievances over land are a matter for talk */addGw(o,g.f,1);g.xp=Math.min(3,g.xp+.5);agWin(g);
  if(g.f===st.player&&gw(o,g.f)>=3&&!allied(o,g.f)&&!hostile(o,g.f)&&!BLOC(o)&&Math.random()<.5+(agHasT(g,'silver')?.1:0)){ally(g.f,o);return`The ${F[o].short} council accepts the presents from ${who} and takes up the hatchet beside you: an alliance.`}
  return`The ${F[o].short} council at ${s.n} accepts the presents from ${who}${gw(o,g.f)>=3?', and speaks warmly of you':''}.`}
 if(k==='revolt'){if(win){const to=riseTown(sid);g.xp=Math.min(3,g.xp+1);agWin(g);addGrudge(o,g.f,1);return`${who} sets ${s.n} alight: it rises against the ${F[o].short}${to==='free'?' and declares itself free':` and goes back to the ${F[to].short}`}.`}
  agFail(g);if(Math.random()<.5*tCatch(g)){agLose(g,`${who} is caught stirring revolt at ${s.n}, and hanged.`);addGrudge(o,g.f,1);if(o===st.player)say(`${anA(F[g.f].short)} ${F[g.f].short} spy is caught stirring revolt at ${s.n}, and hanged.`,o);return`${who} is caught stirring revolt at ${s.n}, and hanged.`}return`${s.n} will not rise yet.`}
 if(k==='bribe'){if(win){const men=st.gar[sid]||0;giveTo([sid],g.f);st.gar[sid]=Math.round(men*.5);addGrudge(o,g.f,1);g.xp=Math.min(3,g.xp+1);agWin(g);if(o===st.player)say(`${s.n} is sold to the ${F[g.f].short} by its own garrison.`,o);return`${who} buys over the garrison of ${s.n}: it is yours.`}
  agFail(g);addGrudge(o,g.f,1);if(Math.random()<.4*tCatch(g)){agLose(g,`${who} is arrested at ${s.n}.`);if(o===st.player)say(`${anA(F[g.f].short)} ${F[g.f].short} envoy is caught offering bribes at ${s.n}.`,o);return`${who} is arrested at ${s.n}.`}return`The garrison of ${s.n} will not be bought.`}
 if(k==='unmask'){const foes=agHere(sid).filter(x=>x.f!==g.f&&!allied(x.f,g.f));const v=foes[Math.floor(Math.random()*foes.length)];if(win&&v){const vt=agTitle(v);if(v.t==='spy')agLose(v,`${vt} is unmasked and hanged at ${s.n}.`);else{agHome(v);if(v.f===st.player)say(`${vt} is unmasked and sent home from ${s.n}.`,v.f)}g.xp=Math.min(3,g.xp+1);agWin(g);addGrudge(v.f,g.f,1);return`${who} unmasks ${anA(F[v.f].short).toLowerCase()} ${F[v.f].short} ${AGT[v.t].n.toLowerCase()} at ${s.n}.`}return`${who} finds no one at ${s.n}.`}
 /* spy missions: the old missions, now carried out by a spy in the town */
 const r=spy(g.f,sid,k,win)||'';if(win){g.xp=Math.min(3,g.xp+1);agWin(g)}else{agFail(g);if(/caught/.test(r)&&Math.random()<tCatch(g))agLose(g,`${who} is caught and hanged at ${s.n}.`)}return r.replace(/^Your (agents|saboteurs) (\w+)/,(m,x,v)=>`${who} ${v.endsWith('s')?v:v+'s'}`).replace(/^Your agent( at [^,]+?)? (is|comes)/,(m,x,v)=>`${who}${x||''} ${v}`)}
function riseTown(sid){/* the same rising that unrest brings about */const s=SI[sid],o=st.own[sid],h=homeOf(sid),to=alive(h)&&h!==o&&hostile(h,o)?h:'free';st.own[sid]=to;st.ht=st.ht||{};st.ht[sid]=st.turn;st.gar[sid]=Math.round(garBase(s)*.4);st.unrest=st.unrest||{};st.unrest[sid]=15;st.hy=st.hy||{};st.hy[sid]=st.year;delete st.siege[sid];dirtyOver=true;refresh();
 const v=/s$/.test(s.n)?'rise':'rises';if(o===st.player||to===st.player)say(`${s.n} ${v} against the ${F[o].short}${to==='free'?' and declares itself free':` and goes back to the ${F[to].short}`}.`,o);addGrudge(o,to,1);return to}
function sendAway(g){/* a foreign envoy or trader in your town is turned out */const pl=st.player,at=SI[g.at].n;agHome(g);if(g.mis){st.peaceAsk=st.peaceAsk||{};st.peaceAsk[g.f]=st.turn+6;delete g.mis}addGrudge(g.f,pl,1);say(`You turn ${agTitle(g)} of the ${F[g.f].short} out of ${at}.`,pl)}
function envoyReady(o,kind){/* the computer's offers come by envoy: true once its envoy is in or next to one of your towns */const pl=st.player;if(envoyNear(o,pl))return true;
 let g=agOf(o).find(x=>x.t==='env'&&x.mis&&x.mis.k===kind)||agOf(o).find(x=>x.t==='env'&&!x.mis);if(!g){const c=chiefTown(o);g=c&&agRecruit(o,c,'env');if(!g)return true}
 if(g.mis&&g.path&&g.path.length)return false;const tg=agTarget(g,s=>st.own[s.id]===pl);if(!tg)return true;if(!agGo(g,tg))return true;
 g.mis={k:kind,to:pl,t:st.turn};say(`An envoy of the ${F[o].short} sets out for ${SI[tg].n}${kind==='peace'?', with talk of peace':kind==='trade'?', to talk of trade':kind==='ally'?', with the offer of an alliance':''}.`,pl);return false}
const envoyWaiting=(o,kind)=>agOf(o).some(g=>g.t==='env'&&g.mis&&g.mis.k===kind)&&envoyNear(o,st.player);
const envoyDone=o=>{for(const g of agOf(o))if(g.mis)delete g.mis};
/* each season: travel on, traders' gold, and the chance of being caught */
function agTurn(){if(!st.ag)return;for(const g of st.ag.slice()){if(!alive(g.f)){st.ag=st.ag.filter(x=>x!==g);continue}g.mp=AGT[g.t].mp*(st.season===3?.75:1);agMove(g)}
 for(const g of st.ag.slice()){const sid=g.at,o=st.own[sid];
  if(!g.fld&&o===g.f&&g.t==='trd'&&goodOf(sid)&&!(g.path&&g.path.length)&&!agHere(sid).some(x=>x.t==='trd'&&x.f===g.f&&x.id<g.id)){/* working a trade good in his own country */const v=Math.round(goodV(goodOf(sid))*.7*(agHasT(g,'connected')?1.25:1)*(st.season===3?.7:1));st.fac[g.f].gold+=v;finAdd(g.f,'trd',v);g.earn=(g.earn||0)+v;g.ts=(g.ts||0)+1;giveT(g,'connected',g.ts>=6?.3:0);continue}
  if(g.fld||!o||o===g.f)continue;
  if(g.t==='trd'){if(hostile(o,g.f)){agHome(g);if(g.f===st.player)say(`${agTitle(g)} is turned out of ${SI[sid].n} by the war and comes home.`,g.f);continue}
   if(agHere(sid).some(x=>x.t==='trd'&&x.f===g.f&&x.id<g.id))continue;/* one of your traders to a town */
   if(st.armies.some(a=>hostile(a.f,g.f)&&(a.at===sid||ADJ[sid].some(e=>e.to===a.at)))&&Math.random()<.15){agHome(g);if(g.f===st.player)say(`${agTitle(g)} is robbed on the frontier near ${SI[sid].n} and comes home empty-handed.`,g.f);continue}
   const gold=Math.round((12+8*bl(sid,'mkt')+(SZ[skind(sid)]||1)*3+(F[o].troops==='ind'?14:0)+(goodOf(sid)?goodV(goodOf(sid))*.8:0))*(st.season===3?.6:1)*(agHasT(g,'connected')?1.25:1));st.fac[g.f].gold+=gold;finAdd(g.f,'trd',gold);g.earn=(g.earn||0)+gold;g.ts=(g.ts||0)+1;giveT(g,'connected',g.ts>=6?.3:0);
   if((st.turn-(g.since||0))%4===3){if(grudge(o,g.f))st.grudge[o][g.f]=Math.max(0,st.grudge[o][g.f]-1);else addGw(o,g.f,1)}}
  /* caught? a garrison notices strangers now and then; a spy of the owner's waiting in the town makes it likely */
  const watch=agHere(sid).some(x=>x.t==='spy'&&x.f===o),p=((g.t==='spy'?.06:.03)+(watch?.22:0)+(hostile(o,g.f)?.04:0))*tCatch(g);giveT(g,'drink',.012);
  if(Math.random()<p){const t=agTitle(g);if(g.t==='spy'&&hostile(o,g.f)){agLose(g,`${t} is caught and hanged at ${SI[sid].n}.`);if(o===st.player)say(`${anA(F[g.f].short)} ${F[g.f].short} spy is caught and hanged at ${SI[sid].n}.`,o)}else{agHome(g);if(g.f===st.player)say(`${t} is found out at ${SI[sid].n} and sent home.`,g.f);if(o===st.player)say(`${anA(F[g.f].short)} ${F[g.f].short} ${AGT[g.t].n.toLowerCase()} is found out at ${SI[sid].n} and sent home.`,o)}}}
 /* rival traders: two nations' traders in one town, and in time one squeezes the other out */
 const byTown={};for(const g of st.ag)if(g.t==='trd'&&!g.fld&&st.own[g.at]&&st.own[g.at]!==g.f)(byTown[g.at]=byTown[g.at]||[]).push(g);
 for(const[sid,gs]of Object.entries(byTown)){const fs=[...new Set(gs.map(g=>g.f))];if(fs.length<2||Math.random()>.25)continue;
  const sc=g=>g.xp+(agHasT(g,'sharp')?2:0)+(agHasT(g,'connected')?1:0)+Math.random()*2.5;const ranked=gs.slice().sort((a,b)=>sc(b)-sc(a)),w=ranked[0],l=ranked.find(x=>x.f!==w.f);if(!l)continue;
  agHome(l);w.xp=Math.min(3,w.xp+.5);giveT(w,'sharp',.3);if(l.f===st.player)say(`${agTitle(l)} is squeezed out of ${SI[sid].n} by ${anA(F[w.f].short).toLowerCase()} ${F[w.f].short} trader and comes home.`,l.f);if(w.f===st.player)say(`${agTitle(w)} squeezes the ${F[l.f].short} trader out of ${SI[sid].n}.`,w.f)}
 /* enemy agents newly seen near your lands */
 const pl=st.player,seen=new Set(st.agSeen||[]),now=[];for(const g of st.ag){if(g.f===pl||!hostile(g.f,pl)||!agShown(g))continue;now.push(g.id);if(!seen.has(g.id)&&now.length<=3)say(`${anA(F[g.f].short)} ${F[g.f].short} ${AGT[g.t].n.toLowerCase()} is seen near ${SI[g.at].n}.`,pl)}st.agSeen=now}

/* the computer's agents */
function aiAgents(){if(!st.ag)return;for(const f of Object.keys(F)){if(f==='free'||!alive(f)||isHuman(f))continue;const fac=st.fac[f],mine=agOf(f);
  /* recruit when short and rich */for(const t of['spy','env','trd'])if(mine.filter(g=>g.t===t).length<Math.min(agCap(f),t==='spy'&&atWar(f)?2:1)&&fac.gold>500&&Math.random()<.25){const s=chiefTown(f);if(s)agRecruit(f,s,t)}
  for(const g of agOf(f)){if(g.path&&g.path.length)continue;const o=g.fld?null:st.own[g.at];
   if(g.t==='trd'){if(o&&o!==f&&!hostile(o,f))continue;if(o===f&&goodOf(g.at)&&!agHere(g.at).some(x=>x.t==='trd'&&x.f===f&&x.id<g.id))continue;const tg=agTarget(g,s=>{const ow=st.own[s.id],free=!agHere(s.id).some(x=>x.t==='trd'&&x.f===f);return free&&(ow&&ow!==f&&ow!=='free'&&!hostile(ow,f)||ow===f&&goodOf(s.id))});if(tg)agGo(g,tg)}
   else if(g.t==='spy'){if(o&&hostile(o,f)&&g.act!==st.turn){const acts=agActs(g),pick=acts.find(a=>a.k==='unmask')||acts.find(a=>a.k===(o===st.player?(Math.random()<.5?'stir':'sabotage'):'plans'));if(pick&&fac.gold>pick.c+150){const r=agDo(g,pick.k);if(r&&o===st.player&&pick.k!=='plans')say(r.replace(agTitle(g),`${anA(F[f].short)} ${F[f].short} spy`),st.player)}continue}
    const tg=agTarget(g,s=>{const ow=st.own[s.id];return ow&&hostile(ow,f)});if(tg)agGo(g,tg)}
   else if(g.t==='env'){if(g.mis&&st.turn-(g.mis.t||0)>8)delete g.mis;if(g.mis){if(!(g.path&&g.path.length)&&!envoyNear(f,g.mis.to)){const tg=agTarget(g,s=>st.own[s.id]===g.mis.to);if(tg)agGo(g,tg);else delete g.mis}continue}
    const weak=s=>{const ow=st.own[s.id];return ow&&hostile(ow,f)&&chiefTown(ow)!==s.id&&!st.siege[s.id]&&(unr(s.id)>=50||(st.gar[s.id]||0)<garBase(s)*.3)&&!st.armies.some(a=>a.at===s.id&&allied(a.f,ow))&&fac.gold>bribePrice(s.id)+300};
    const want=s=>{const ow=st.own[s.id];return ow&&ow!==f&&ow!=='free'&&(grudge(ow,f)>0||hostile(ow,f)&&peaceWish(f,ow)||F[ow].troops==='ind'&&F[f].troops!=='ind'&&!hostile(ow,f)&&gw(ow,f)<2&&fac.gold>600)};
    if(o&&g.act!==st.turn){const acts=agActs(g),hs=SI[g.at];if(weak(hs)&&acts.some(a=>a.k==='bribe')&&Math.random()<.5){agDo(g,'bribe');continue}
     if(acts.some(a=>a.k==='gifts')&&F[f].troops!=='ind'&&fac.gold>400&&gw(o,f)<3){agDo(g,'gifts');continue}if(want(hs)&&fac.gold>200){agDo(g,'talk');continue}}
    const tg=agTarget(g,s=>weak(s)&&Math.random()<.5||want(s));if(tg)agGo(g,tg)}}}}
function peaceWish(f,o){return ww(f)>40||powerF(o)>powerF(f)*1.3}
function agTarget(g,ok){/* the nearest town that suits */const s0=agXY(g);let b=null,bd=1e9;for(const s of D.S){if(!ok(s))continue;const d=Math.hypot(s.x-s0.x,s.y-s0.y);if(d<bd&&d<1400){bd=d;b=s.id}}return b}
/* on the map: a round token for each agent, to the left of the town */
/* foreign agents show only near your own towns, armies and agents: farther from a spy of yours, closer for anything else */
let agVis=null,agVisK='';
function agNearSet(){const pl=st.player,mine=agOf(pl),key=st.turn+'|'+pl+'|'+st.ag.map(g=>{const p=agXY(g);return Math.round(p.x)+','+Math.round(p.y)}).join()+'|'+st.armies.filter(a=>a.f===pl).map(a=>Math.round(apos(a).x)+','+Math.round(a.y)).join()+'|'+(st.fogOff?1:0);
 if(key===agVisK&&agVis)return agVis;agVisK=key;const eyes=[];for(const s of D.S)if(st.own[s.id]===pl)eyes.push([s.x,s.y,SIGHT*.45]);
 for(const a of st.armies)if(a.f===pl){const s=apos(a);eyes.push([s.x,s.y,SIGHT*.55])}for(const g of mine){const s=agXY(g);eyes.push([s.x,s.y,SIGHT*(g.t==='spy'?.9:.45)])}
 agVis=new Set();for(const g of st.ag){if(g.f===pl)continue;const s=agXY(g);if(eyes.some(([x,y,r])=>Math.hypot(x-s.x,y-s.y)<=r))agVis.add(g.id)}return agVis}
function agShown(g){if(g.f===st.player)return true;if(intelOn(st.player,g.f))return true;return agNearSet().has(g.id)&&(g.fld||fogSt(g.at)!=='u')}
function agPos(g){const k=ks();if(g.fld&&g.x!=null){const near=(st.ag||[]).filter(x=>x.fld&&agShown(x)&&Math.abs(x.x-g.x)<8&&Math.abs(x.y-g.y)<8),i=near.indexOf(g);return[g.x-(i*20)*k,g.y+12*k]}const here=agHere(g.at).filter(agShown),i=here.indexOf(g),p=POS[g.at];return[p[0]-(26+i*20)*k,p[1]+12*k]}
function agDraw(items){if(!st.ag)return;if(!agPaint)agPaint={env:new Path2D(AGI.env),spy:new Path2D(AGI.spy),trd:new Path2D(AGI.trd)};const k=ks();
 if(agPrev&&selG&&selG.f===st.player&&agPrev.steps.length){const g=selG,P=agPrev;items.push({y:-1e9,f:()=>{const p0=agXY(g);cx.save();cx.beginPath();cx.moveTo(p0.x,p0.y);let m=g.mp,cut=null;for(const s_ of P.steps){m-=s_.c;cx.lineTo(s_.x,s_.y);if(m<-.5&&!cut)cut=[s_.x,s_.y]}cx.lineCap='round';cx.lineJoin='round';cx.lineWidth=6*k;cx.strokeStyle='rgba(20,16,12,.4)';cx.stroke();cx.setLineDash([5*k,5*k]);cx.lineWidth=2.6*k;cx.strokeStyle='#f6f1e4';cx.stroke();cx.setLineDash([]);if(cut){cx.beginPath();cx.arc(cut[0],cut[1],4.5*k,0,7);cx.fillStyle='#24201a';cx.fill()}cx.restore()}})}
 if(selG&&selG.path&&selG.path.length&&agShown(selG)){const g=selG;items.push({y:-1e9,f:()=>{cx.save();const ln=()=>{const p0=agXY(g);cx.beginPath();cx.moveTo(p0.x,p0.y);for(const st_ of g.path)cx.lineTo(st_.x,st_.y)};cx.lineCap='round';cx.lineJoin='round';ln();cx.lineWidth=7*k;cx.strokeStyle='rgba(236,229,211,.85)';cx.stroke();ln();cx.setLineDash([9*k,7*k]);cx.lineWidth=3.2*k;cx.strokeStyle='#24201a';cx.stroke();cx.setLineDash([]);cx.lineWidth=2*k;const e0=g.path[g.path.length-1],e=[e0.x,e0.y];cx.beginPath();cx.arc(e[0],e[1],5*k,0,7);cx.fillStyle='#ece5d3';cx.fill();cx.stroke();cx.restore()}})}
 for(const g of st.ag){if(!agShown(g))continue;const[x,y]=agPos(g);items.push({y:y-1,f:()=>{const r=9*k;cx.beginPath();cx.arc(x,y,r,0,7);cx.fillStyle='#ece5d3';cx.fill();cx.lineWidth=(selG===g?3.2:2.2)*k;cx.strokeStyle=selG===g?'#fff8e6':F[g.f].col;cx.stroke();
  if(selG===g){cx.beginPath();cx.arc(x,y,r+2.6*k,0,7);cx.lineWidth=1.2*k;cx.strokeStyle='#24201a';cx.stroke()}
  cx.save();cx.translate(x-6*k,y-6*k);cx.scale(.5*k,.5*k);cx.lineWidth=2;cx.strokeStyle='#24201a';cx.lineCap='round';cx.lineJoin='round';cx.stroke(agPaint[g.t]);cx.restore();
  if(g.f===st.player&&g.act!==st.turn&&agActs(g).length){cx.beginPath();cx.arc(x+r*.75,y-r*.75,2.8*k,0,7);cx.fillStyle='#6e2a1f';cx.fill()}}})}}
function agHit(x,y){if(!st.ag)return null;const k=ks();for(const g of st.ag){if(!agShown(g))continue;const[ax,ay]=agPos(g);if(Math.hypot(x-ax,y-ay)<11*k)return g}return null}
/* the left panel for an agent */
function agPanelHTML(g){const mine=g.f===st.player,s=SI[g.at],o=g.fld?null:st.own[g.at],acts=mine?agActs(g):[],fac=st.fac[st.player];
 const where=g.fld?`in ${countryName(gridInit().cellOf(g.x,g.y))} near ${esc(s.n)}`:o===g.f?`in ${esc(s.n)}`:`in ${esc(s.n)}, ${o?'a town of the '+esc(F[o].short):'open country'}`;
 const trs=(g.tr||[]).map(t=>`<span class="agtr${t==='drink'||t==='pompous'||t==='clumsy'?' bad':''}" title="${esc(AGTR[t].d)}">${esc(AGTR[t].n)}</span>`).join('');
 return`<div class="chrh">${portrait(agTitle(g)+'|'+g.id,g.f,58,st.year)}<div><h2>${esc(agTitle(g))}</h2><div class="mut">${esc(AGT[g.t].n)} of ${esc(F[g.f].name)}, ${where}${g.xp>=1?`. ${'★'.repeat(Math.floor(g.xp))}`:''}</div></div></div>${trs?`<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">${trs}</div>`:''}
  <p style="margin-top:8px">${esc(AGT[g.t].d)}</p>${g.mis&&g.f!==st.player&&g.mis.to===st.player?`<p style="color:#e9c98a">Coming to talk${g.mis.k==='peace'?' of peace':g.mis.k==='trade'?' of trade':''}.</p>`:''}${!mine&&o===st.player&&g.t!=='spy'?`<button class="ab" data-ga="away">Turn them out of ${esc(s.n)}</button><p class="mut" style="font-size:12px">They go home, and the ${esc(F[g.f].short)} take offence.${g.mis?' Their offer goes with them.':''}</p>`:''}${!mine&&g.t==='spy'?'<p class="mut">Only a spy of yours in the same town can unmask a spy.</p>':''}${g.t==='trd'&&g.earn?`<p class="mut">Has brought home ${g.earn} gold.</p>`:''}
  ${mine?`<div class="mut" style="margin:6px 0">Travel left: ${Math.max(0,Math.round(g.mp))} of ${Math.round(AGT[g.t].mp)} miles${g.path&&g.path.length?`. On the way to ${g.goal&&g.goal.k==='t'?esc(SI[g.goal.id].n):'a spot in open country'}`:''}</div>
  ${acts.length?`<h3>Here</h3>${acts.map(a=>`<button class="ab" style="display:block;width:100%;text-align:left;margin:4px 0" data-ga="${a.k}" ${fac.gold<a.c?'disabled':''}>${esc(a.n)}<br><span class="mut">${a.c} gold, about ${Math.round(a.p*100)}% chance. ${esc(a.d)}</span></button>`).join('')}`:
   (o===g.f||g.fld)?`<p class="mut">Click a town, or anywhere on land, to send ${g.t==='trd'?'this trader':g.t==='spy'?'this spy':'this envoy'} there. ${g.t==='trd'?'A trader earns in any foreign town at peace with you, or working a trade good in one of your own towns.':'Agents act in the town where they stand.'}</p>`:g.act===st.turn?'<p class="mut">Has done what can be done this season.</p>':g.t==='trd'?(hostile(o,g.f)?'':'<p class="mut">Trading here: gold comes home each season.</p>'):''}
  <div style="margin-top:10px;display:flex;gap:6px"><button class="ab" data-ga="home">Recall home</button><button class="ab" data-ga="dismiss">Dismiss</button></div>`:''}`}
function wireAg(L,g){L.querySelectorAll('[data-ga]').forEach(b=>b.onclick=()=>{const k=b.dataset.ga;
 if(k==='away'){sendAway(g);selG=null}else if(k==='dismiss'){st.ag=st.ag.filter(x=>x!==g);selG=null}else if(k==='home'){const h=chiefTown(g.f);if(h)agOrder(g,h);return}else{const r=agDo(g,k);if(r)say(r,g.f)}fogUpdate(true);dirtyOver=true;panel();save()})}
function agTownHTML(sid,pl){/* the agents section of a town panel */const mine=st.own[sid]===pl,here=agHere(sid).filter(agShown),fac=st.fac[pl];
 const list=here.length?`<div style="display:flex;flex-wrap:wrap;gap:6px;margin:4px 0">${here.map(g=>`<button class="ab" data-gsel="${g.id}" style="border-left:4px solid ${F[g.f].col}">${esc(agTitle(g))}</button>`).join('')}</div>`:'';
 if(!mine)return here.length?`<h3>Agents here</h3>${list}`:'';
 return`<h3>Agents</h3>${list}<div style="display:flex;flex-wrap:wrap;gap:6px">${Object.entries(AGT).map(([t,A])=>{const n=agOf(pl).filter(g=>g.t===t).length,cap=agCap(pl);return`<button class="ab" data-grec="${t}" ${n>=cap||fac.gold<A.c||st.siege[sid]?'disabled':''} title="${esc(A.d)}">${F[pl].troops==='ind'?(t==='env'?'Speaker':t==='spy'?'Scout':'Trader'):A.n} <span class="mut">${A.c} gold, ${n} of ${cap}</span></button>`}).join('')}</div>`}
function wireAgTown(L,sid,pl){L.querySelectorAll('[data-grec]').forEach(b=>b.onclick=()=>{const g=agRecruit(pl,sid,b.dataset.grec);if(g){say(`${agTitle(g)} enters your service at ${SI[sid].n}.`,pl);selG=g;sel=null;selS=null;panel();save()}});
 L.querySelectorAll('[data-gsel]').forEach(b=>b.onclick=()=>{selG=st.ag.find(g=>g.id===+b.dataset.gsel)||null;if(selG){sel=null;selS=null}panel()})}

/* the agents screen: every agent you have, where it is and what it is doing */
function agStatus(g){const o=g.fld?null:st.own[g.at];if(g.path&&g.path.length)return g.goal&&g.goal.k==='t'?`On the way to ${SI[g.goal.id].n}`:'Travelling';if(g.fld)return'In open country';if(o===g.f)return g.t==='trd'?(goodOf(g.at)?`Working the ${GOODS[goodOf(g.at)].n.toLowerCase()}, ${g.earn||0} gold so far`:'Idle at home'):'At home';
 if(g.t==='trd')return hostile(o,g.f)?'Stranded':`Trading, ${g.earn||0} gold so far`;return g.act===st.turn?'Done for this season':agActs(g).length?'Ready to act':'Waiting'}
function showAgents(){const pl=st.player,mine=agOf(pl),cap=agCap(pl);ov.hidden=false;
 ov.innerHTML=`<div class="mbox" style="width:min(720px,100%)"><h2>Agents</h2><p class="mut">Up to ${cap} of each kind; more as your nation grows. Recruit them in your towns. Press G on the map to go from one agent to the next.</p>
 ${['env','spy','trd'].map(t=>{const gs=mine.filter(g=>g.t===t);return`<h3>${{env:'Envoys',spy:'Spies',trd:'Traders'}[t]} <span class="mut" style="font:13px "EB Garamond",Georgia,serif">${gs.length} of ${cap}</span></h3>${gs.length?`<table class="lst"><tbody>${gs.map(g=>`<tr><td><b>${esc(agTitle(g))}</b>${g.xp>=1?' '+'★'.repeat(Math.floor(g.xp)):''}${(g.tr||[]).length?`<br><span class="mut" style="font-size:12px">${g.tr.map(x=>esc(AGTR[x].n)).join(', ')}</span>`:''}</td><td>${esc(SI[g.at].n)}</td><td class="mut">${esc(agStatus(g))}</td><td style="text-align:right"><button class="ab" data-gs="${g.id}">Show</button></td></tr>`).join('')}</tbody></table>`:'<p class="mut">None.</p>'}`}).join('')}
 <div class="pick"><button data-k="close">Close</button></div></div>`;
 ov.querySelectorAll('[data-gs]').forEach(b=>b.onclick=()=>{const g=st.ag.find(x=>x.id===+b.dataset.gs);ov.hidden=true;ov.innerHTML='';if(g)focusAg(g)});ov.querySelector('[data-k="close"]').onclick=()=>{ov.hidden=true;ov.innerHTML='';panel()}}
function focusAg(g){selG=g;sel=null;selS=null;const p=agXY(g);cam.x=p.x;cam.y=p.y;cam.z=Math.max(cam.z,1.2);clampCam();panel()}
function nextAgent(){const mine=agOf(st.player);if(!mine.length)return;focusAg(mine[(mine.indexOf(selG)+1)%mine.length])}
function agAdvice(add){/* the advisor's word on agents */const pl=st.player;if(st.turn<2)return;
 const idle=agOf(pl).filter(g=>!g.fld&&st.own[g.at]===pl&&!(g.path&&g.path.length)&&!(g.t==='trd'&&goodOf(g.at)));const tr=idle.find(g=>g.t==='trd');if(tr)add(4,`${agTitle(tr)} is idle at home. A trader earns in any foreign town at peace with you, or on a trade good in your own country.`,()=>focusAg(tr));
 const sp=idle.find(g=>g.t==='spy');if(sp&&atWar(pl))add(3,`${agTitle(sp)} waits at home. Send a spy into an enemy town, or keep one at home to guard it.`,()=>focusAg(sp));
 const en=agOf(pl).find(g=>g.t==='env'&&g.act!==st.turn&&agActs(g).some(a=>a.k==='gifts'));if(en)add(5,`${agTitle(en)} could give presents at the ${F[st.own[en.at]].short} council.`,()=>focusAg(en));
 const foe=st.ag.find(g=>g.f!==pl&&hostile(g.f,pl)&&!g.fld&&st.own[g.at]===pl&&agShown(g));if(foe)add(7,`${anA(F[foe.f].short)} ${F[foe.f].short} ${AGT[foe.t].n.toLowerCase()} is in ${SI[foe.at].n}. A spy of yours there can unmask them.`,()=>focusAg(foe));
 const come=st.ag.find(g=>g.mis&&g.mis.to===pl);if(come)add(6,`An envoy of the ${F[come.f].short} is coming${come.mis.k==='peace'?' with talk of peace':' to talk'}.`,()=>focusAg(come))}
const agEnc=()=>({types:Object.fromEntries(Object.entries(AGT).map(([k,a])=>[k,{n:a.n,c:a.c,d:a.d,lore:AGLORE[k]}])),traits:AGTR});
/* ---------------- orders from home, calls to arms, heads of state, famous generals, and the standings ----------------
Orders: every so often your government (Congress, the Governor-General's council, or the council of your nation) sets you a
task with a deadline: take a town, build something, sign a treaty, make peace, hold a threatened town, or raise more men.
Done in time, it pays in gold and goodwill; missed, it costs both. A mission is offered in the column of messages and kept in
the right-hand panel with its deadline.
Calls to arms: now and then the leader of a bloc proclaims a cause against an enemy town. Members are asked to send troops;
those who answer share the reward if the town falls in time, and the leader remembers those who did not.
Heads of state: every nation has a named head (a governor, a governor-general's man, or a chief) shown in the Nation panel. The
states' governors change when an election is lost.
Fame: a general who wins again and again is talked of for office. Let him stand and he leaves the army for a political prize;
keep him and he grumbles.
Standings: once a year (once a season in the 1812 war) each nation's towns, treasury, men under arms and warships are written
down for the charts in the history and at the end. */

/* ---------- the standings ---------- */
function statsNow(){const c=countProv(),x={};for(const f in F){if(f==='free'||!alive(f))continue;let men=0;for(const a of st.armies)if(a.f===f)men+=a.u.reduce((s,u)=>s+MEN(u.t)*u.s,0);
 for(const s of D.S)if(st.own[s.id]===f)men+=st.gar[s.id]||0;let sh=0;for(const l in st.fleet)sh+=st.fleet[l][f]||0;x[f]=[c[f]||0,Math.round(st.fac[f].gold),Math.round(men/10)*10,sh]}return x}

/* ---------- heads of state ---------- */
const HEADN={us:['Clinton','Tompkins','Morris','Livingston','Van Buren','Marcy','Seward','Fish','Hunt','Clark','Dix','Fenton','Hoffman','Tilden','Robinson','Cornell','Hill','Flower'],
 ind:['Blackbird','Walks-Far','Red Cloud of the Lakes','Stands-Tall','Little Turtle the Younger','Grey Eagle','Two Rivers','White Pine','Thunder-Over-Water','Long Hair','Swift Canoe']};
const headTitle=f=>F[f].troops==='ind'?'Head of the council':BLOC(f)==='crown'||['gb','lc','mar'].includes(f)?'Governor':'Governor';
/* the governors the Crown actually sent, by the year they took office */
const HEADY={gb:[[1799,'Hunter'],[1806,'Gore'],[1818,'Maitland'],[1828,'Colborne'],[1836,'Head'],[1838,'Arthur'],[1841,'Sydenham'],[1842,'Bagot'],[1843,'Metcalfe'],[1847,'Elgin'],[1854,'Head'],[1861,'Monck'],[1868,'Lisgar'],[1872,'Dufferin'],[1878,'Lorne'],[1883,'Lansdowne'],[1888,'Stanley'],[1893,'Aberdeen']],
 lc:[[1799,'Milnes'],[1807,'Craig'],[1811,'Prevost'],[1816,'Sherbrooke'],[1818,'Richmond'],[1820,'Dalhousie'],[1830,'Aylmer'],[1835,'Gosford'],[1838,'Durham'],[1839,'Thomson'],[1841,'Bagot'],[1843,'Metcalfe'],[1846,'Cathcart'],[1847,'Elgin'],[1854,'Head'],[1861,'Monck'],[1868,'Young']],
 mar:[[1792,'Wentworth'],[1808,'Prevost'],[1811,'Sherbrooke'],[1816,'Dalhousie'],[1820,'Kempt'],[1828,'Maitland'],[1834,'Campbell'],[1840,'Falkland'],[1846,'Harvey'],[1852,'Le Marchant'],[1858,'Mulgrave'],[1864,'Doyle'],[1873,'Archibald'],[1883,'Richey']],
 spain:[[1796,'Trudeau'],[1799,'Delassus']],pat:[[1837,'Mackenzie'],[1838,'Nelson'],[1839,'Papineau']]};
const headPool=f=>F[f].troops==='ind'?'ind':HEADY[f]||F[f].troops==='gb'?'crown':'us';
function headHist(f,used){const L=HEADY[f]||HEADY.gb;let pick=null;for(const[y,n]of L)if(y<=st.year&&!(used&&used.has(n)))pick=n;if(!pick)pick=(L.find(([y,n])=>y>st.year&&!(used&&used.has(n)))||L[L.length-1])[1];return pick}
function headOf(f){st.head=st.head||{};if(govOf&&govOf(f))return{n:'Sir '+govOf(f).n,since:govOf(f).until-6,title:'Governor'};
 if(st.head[f]&&headPool(f)==='crown'&&HEADN.us.includes(st.head[f].n))delete st.head[f];/* older saves gave the colonies American names */
 if(!st.head[f]){if(headPool(f)==='crown')st.head[f]={n:headHist(f),since:st.year};else{const L=HEADN[headPool(f)],i=(Object.keys(F).indexOf(f)*7+Math.floor((st.year-1800)/4))%L.length;st.head[f]={n:L[i],since:st.year}}}
 return{...st.head[f],title:headTitle(f)}}
function newHead(f,why){st.head=st.head||{};const used=new Set(Object.values(st.head).map(h=>h.n));let n;if(headPool(f)==='crown'){if(st.head[f])used.add(st.head[f].n);n=headHist(f,used)}else{const L=HEADN[headPool(f)];n=L[Math.floor(Math.random()*L.length)];for(let i=0;i<L.length&&used.has(n);i++)n=L[(L.indexOf(n)+1)%L.length]}
 st.head[f]={n,since:st.year};tempNewLeader(f);if(f===st.player&&why)say(`${n} takes office as ${headTitle(f).toLowerCase()} of ${F[f].name}${why?', '+why:''}.`,f)}
function headHTML(f){const h=headOf(f);return`<div class="hos">${portrait('head|'+h.n+'|'+f,f,64,st.year)}<div><b>${esc(h.title)} ${esc(h.n)}</b><span class="mut">In office since ${h.since}. Approval about ${approval(f)}%.</span></div></div>`}

/* ---------- orders from home ---------- */
const MISFROM=f=>F[f].troops==='ind'?'the council':BLOC(f)==='crown'||['gb','lc','mar'].includes(f)?'the Governor-General':'the legislature';
const misOn=()=>st&&st.mode!=='scenario'&&!st.scn&&!(st.tut&&!st.tut.done)&&alive(st.player);
function misBorderFoes(pl){const out=[];for(const s of D.S){const o=st.own[s.id];if(!o||o===pl||!hostile(pl,o))continue;if(ADJ[s.id].some(e=>st.own[e.to]===pl))out.push(s.id)}return out}
function misPick(){const pl=st.player,c=countProv(),opts=[];
 const foes=misBorderFoes(pl);if(foes.length){const sid=foes.sort((a,b)=>(st.gar[a]||0)-(st.gar[b]||0))[Math.floor(Math.random()*Math.min(3,foes.length))];opts.push({k:'take',sid,by:st.turn+6,gold:300+Math.round((SI[sid].g||200)/2),t:`Take ${SI[sid].n}`,d:`${MISFROM(pl)[0].toUpperCase()+MISFROM(pl).slice(1)} wants ${SI[sid].n} taken from ${F[st.own[sid]].name}.`})}
 const mine=D.S.filter(s=>st.own[s.id]===pl&&!st.siege[s.id]).sort((a,b)=>popOf(b.id)-popOf(a.id));
 if(mine.length){const sid=mine[Math.floor(Math.random()*Math.min(3,mine.length))].id,b=['mkt','def','farm','road','church','bar'].filter(b=>BLD[b]&&bl(sid,b)<4)[Math.floor(Math.random()*4)]||'mkt';
  opts.push({k:'build',sid,b,lv:bl(sid,b)+1,by:st.turn+5,gold:220,t:`Improve the ${BLD[b].n.toLowerCase()} at ${SI[sid].n}`,d:`Raise the ${BLD[b].n.toLowerCase()} at ${SI[sid].n} to the next level.`})}
 const peaceful=Object.keys(F).filter(f=>f!==pl&&f!=='free'&&alive(f)&&!hostile(pl,f)&&!(st.trade||[]).includes(pk(pl,f))&&!allied(pl,f));
 if(peaceful.length){const f=peaceful[Math.floor(Math.random()*peaceful.length)];opts.push({k:'trade',o:f,by:st.turn+5,gold:180,t:`A treaty of trade with ${F[f].short}`,d:`Merchants want a trade agreement signed with ${F[f].name}.`})}
 if(atWar(pl)&&ww(pl)>=45){const foe=st.war.filter(p=>p.split('|').includes(pl)).map(p=>p.split('|').find(x=>x!==pl))[0];if(foe)opts.push({k:'peace',o:foe,by:st.turn+6,gold:150,ww:15,t:`Peace with ${F[foe].short}`,d:`The people are tired. Make peace with ${F[foe].name}.`})}
 const threat=D.S.filter(s=>st.own[s.id]===pl&&ADJ[s.id].some(e=>st.armies.some(a=>a.at===e.to&&hostile(a.f,pl))));
 if(threat.length){const sid=threat[0].id;opts.push({k:'hold',sid,by:st.turn+4,gold:200,t:`Hold ${SI[sid].n}`,d:`The enemy is close to ${SI[sid].n}. It must not fall.`})}
 const men=statsNow()[pl]?statsNow()[pl][2]:0;opts.push({k:'raise',n:Math.round((men*1.2+500)/100)*100,by:st.turn+5,gold:160,t:'Raise more men',d:`Bring the men under arms up to ${Math.round((men*1.2+500)/100)*100}.`});
 return opts.length?opts[Math.floor(Math.random()*opts.length)]:null}
function misDone(m){const pl=st.player;if(m.k==='take')return st.own[m.sid]===pl;if(m.k==='build')return bl(m.sid,m.b)>=m.lv&&st.own[m.sid]===pl;if(m.k==='trade')return (st.trade||[]).includes(pk(pl,m.o));
 if(m.k==='peace')return!hostile(pl,m.o);if(m.k==='hold')return st.turn>=m.by&&st.own[m.sid]===pl;if(m.k==='raise')return(statsNow()[pl]||[0,0,0])[2]>=m.n;return false}
function misFailed(m){const pl=st.player;if(m.k==='hold'&&st.own[m.sid]!==pl)return true;if(m.k==='trade'&&hostile(pl,m.o))return true;return st.turn>m.by}
async function missionsTurn(){if(!misOn())return;const pl=st.player;const m=st.mis;
 if(m){if(misDone(m)){st.fac[pl].gold+=m.gold;if(m.ww)st.ww[pl]=Math.max(0,ww(pl)-m.ww);st.eT=st.eT||{};st.misDone=(st.misDone||0)+1;st.mis=null;st.misNext=st.turn+3;
   msgAdd({k:'mis',t:`Orders carried out: ${m.t}`,html:`<p>${esc(MISFROM(pl)[0].toUpperCase()+MISFROM(pl).slice(1))} is pleased. You receive ${m.gold} gold${m.ww?' and the people take heart':''}.</p>`});tpAdd(`Orders carried out: ${m.t}`,true);return}
  if(misFailed(m)){st.misFail=(st.misFail||0)+1;st.ww=st.ww||{};st.ww[pl]=Math.min(100,ww(pl)+(m.k==='hold'?6:3));st.mis=null;st.misNext=st.turn+3;
   msgAdd({k:'mis',t:`Orders not carried out: ${m.t}`,html:`<p>${esc(MISFROM(pl)[0].toUpperCase()+MISFROM(pl).slice(1))} is displeased${m.k==='hold'?', and the loss is felt across the country':''}. The people grow a little wearier of the war. Missions cost nothing to ignore except this.</p>`});return}
  return}
 if((st.misNext||0)>st.turn)return;const n=misPick();if(!n)return;st.mis=n;
 msgAdd({k:'mis',t:`Orders: ${n.t}`,html:`<p>${esc(n.d)}</p><p>Deadline: ${misWhen(n.by)}. Reward: ${n.gold} gold${n.ww?' and less weariness':''}. If you fail: ${Math.round(n.gold/2)} gold withheld and more weariness.</p>`})}
function misWhen(turn){const d=turn-st.turn;return d<=0?'this season':`${d} season${d>1?'s':''}`}
function misHTML(){const m=st&&st.mis;if(!m)return'';const left=m.by-st.turn;return`<div class="misbox"><h3>Orders from ${esc(MISFROM(st.player))}</h3><p><b>${esc(m.t)}</b><br><span class="mut">${esc(m.d)}</span></p><p class="mut">${left>0?`${left} season${left>1?'s':''} left`:'Due now'} · reward ${m.gold} gold</p></div>`}

/* ---------- calls to arms ---------- */
async function callsTurn(){if(!st||st.mode==='scenario'||st.scn)return;st.cta=st.cta||null;const pl=st.player;
 const c=st.cta;if(c){const fell=BLOC(st.own[c.sid])===c.b||st.own[c.sid]===c.L;
  if(fell||st.turn>c.by){const ans=c.yes||[];for(const f of ans)if(alive(f)){st.fac[f].gold+=fell?250:0}
   if(ans.includes(pl)||c.no&&c.no.includes(pl))msgAdd({k:'dip',t:`The call to arms for ${SI[c.sid].n}`,html:`<p>${fell?`${SI[c.sid].n} has fallen to the ${BN[c.b]}.`:`The ${BN[c.b]} failed to take ${SI[c.sid].n} in time.`} ${ans.includes(pl)?(fell?'Your share of the reward is 250 gold.':'Your troops come home with nothing.'):'You stayed out of it, and the leaders remember.'}</p>`});
   if(c.no&&c.no.includes(pl)&&fell){st.rel=st.rel||{};st.rel[pk(pl,c.L)]=(st.rel[pk(pl,c.L)]||0)-20}
   st.cta=null;st.ctaNext=st.turn+12;return}return}
 if((st.ctaNext||st.turn+4)>st.turn){if(st.ctaNext==null)st.ctaNext=st.turn+4;return}
 for(const b of['union','crown']){const L=leaderOf(b);if(!L||!alive(L))continue;const foes=st.war.filter(p=>p.split('|').includes(L)).map(p=>p.split('|').find(x=>x!==L));if(!foes.length)continue;
  const targets=D.S.filter(s=>foes.includes(st.own[s.id])&&ADJ[s.id].some(e=>BLOC(st.own[e.to])===b)).sort((x,y)=>popOf(y.id)-popOf(x.id));if(!targets.length)continue;
  const sid=targets[0].id,mem=members(b).filter(f=>f!==L&&alive(f));st.cta={b,L,sid,by:st.turn+6,yes:[],no:[]};st.ctaN=(st.ctaN||0)+1;st.ctaNext=st.turn+12;
  for(const f of mem){if(f===pl)continue;if(Math.random()<.7){st.cta.yes.push(f);if(!hostile(f,st.own[sid]))declare(f,st.own[sid],true,true)}else st.cta.no.push(f)}
  if(mem.includes(pl)){const k=await ask(`A call to arms`,`<p>${esc(F[L].name)}, leading the ${esc(BN[b])}, proclaims a campaign to take <b>${esc(SI[sid].n)}</b> from ${esc(F[st.own[sid]].name)} within six seasons, and calls on every member to send troops.</p><p class="mut">If the town falls in time, everyone who answered shares the spoils.</p>`,
   [['yes','Answer the call',`War with ${F[st.own[sid]].short} if you are not already; 250 gold if the town falls in time.`],['no','Stay out of it',`${F[L].short} will remember.`]]);
   if(k==='yes'){st.cta.yes.push(pl);if(!hostile(pl,st.own[sid]))declare(pl,st.own[sid])}else st.cta.no.push(pl)}
  else say(`${F[L].name} calls the ${BN[b]} to arms against ${SI[sid].n}.`,pl);
  tpAdd(`The ${BN[b]} is called to arms against ${SI[sid].n}`,mem.includes(pl));break}}
function ctaHTML(){const c=st&&st.cta;if(!c||!(c.yes||[]).includes(st.player))return'';const left=c.by-st.turn;return`<div class="misbox cta"><h3>Call to arms</h3><p><b>Take ${esc(SI[c.sid].n)}</b><br><span class="mut">With the ${esc(BN[c.b])}. ${left>0?`${left} season${left>1?'s':''} left.`:'Due now.'}</span></p></div>`}

/* ---------- a famous general ---------- */
async function fameTurn(){if(!st||st.mode==='scenario'||st.scn||!alive(st.player))return;const pl=st.player;st.fame=st.fame||{};
 for(const a of st.armies.filter(a=>a.f===pl)){const g=gen(a),w=(g.car||[]).filter(x=>x.w).length;if(w<4||st.fame[a.n])continue;st.fame[a.n]=st.year;
  const k=await ask(`${a.n}, the hero of the hour`,`<p>After ${w} victories, ${esc(a.n)} is toasted in every tavern. His friends talk of him for ${F[pl].troops==='ind'?'a seat at the head of the council':'high office'}.</p>`,
   [['run','Let him stand','He leaves the army for office: approval rises and weariness falls by 15. A new general takes his army.'],['keep','Keep him in uniform','He stays, but his pride is wounded: he will want the next big command.']]);
  if(k==='run'){st.ww=st.ww||{};st.ww[pl]=Math.max(0,ww(pl)-15);st.fac[pl].gold+=100;newHead(pl,'swept in on his fame');st.head[pl].n=a.n.split(' ').pop();newCommander(a,'politics');say(`${a.n} leaves the army for office.`,pl)}
  else say(`${a.n} stays with the army, though he lets it be known he deserves better.`,pl);break}}
/* ---------------- brigands and rebels ----------------
Where order breaks down, bands of deserters, smugglers and rebels take to the woods. A band sits by a town and raids
it each season: the treasury loses the town's dues, the people grow angrier, and if nothing is done the town may
rise. Any army that marches into the town scatters the band, and the farmers are grateful. Bands wander to the next
town of the same owner, and break up of their own accord after a few years. The computer's armies hunt them too. */
const BRN={us:['Deserters','Whiskey men','Border ruffians','Smugglers','Hunters\' Lodge men'],gb:['Deserters','Smugglers','Rebels in the bush','Patriote hold-outs','Disbanded militia'],ind:['Renegades','Young men gone raiding','Outcast warriors']};
function brigOn(){return st&&!st.scn&&st.mode!=='short'&&!(tutOn&&tutOn())}
function brigName(o){const tr=F[o]&&F[o].troops||'us',l=BRN[tr]||BRN.us;return l[Math.floor(Math.random()*l.length)]}
function brigTurn(){if(!brigOn())return;st.brig=st.brig||[];const B=st.brig,pl=st.player;
 /* armies scatter the bands in their towns */
 for(const b of B.slice()){const o=st.own[b.sid],here=armyAt(b.sid).filter(a=>a.u.length&&a.f!=='free'&&(a.f===o||allied(a.f,o)));
  if(here.length){const a=here[0],loss=Math.round(b.men*.05);B.splice(B.indexOf(b),1);st.unrest[b.sid]=Math.max(0,(st.unrest[b.sid]||0)-8);if(a.f===pl||o===pl){st.fac[a.f].gold+=30;finAdd(a.f,'brig',30);say(`${a.n} scatters the ${b.n.toLowerCase()} at ${SI[b.sid].n}. The farmers send 30 gold in thanks.`,a.f)}continue}
  /* or they raid, move on, or drift apart */
  if(!o||o==='free'){B.splice(B.indexOf(b),1);continue}
  const take=Math.min(Math.round(st.fac[o].gold),Math.round(25+popOf(b.sid)/250));st.fac[o].gold-=take;finAdd(o,'brig',-take);st.unrest[b.sid]=Math.min(100,(st.unrest[b.sid]||0)+6);b.raids=(b.raids||0)+1;
  if(o===pl)say(`${b.n} raid the farms around ${SI[b.sid].n}: ${take} gold lost and the people are angry. Send an army there to scatter them.`,pl);
  if(st.turn-b.born>=10||Math.random()<.06){B.splice(B.indexOf(b),1);if(o===pl)say(`The ${b.n.toLowerCase()} near ${SI[b.sid].n} break up and go home.`,pl);continue}
  if(b.raids%2===0){const nb=ADJ[b.sid].map(e=>e.to).filter(t=>st.own[t]===o&&!armyAt(t).some(a=>allied(a.f,o))&&!B.some(x=>x.sid===t));if(nb.length)b.sid=nb[Math.floor(Math.random()*nb.length)]}}
 /* new bands where towns are restless and unguarded */
 if(B.length<7)for(const s of D.S){const o=st.own[s.id],u=unr(s.id);if(!o||o==='free'||u<45||B.some(b=>b.sid===s.id)||armyAt(s.id).some(a=>allied(a.f,o)))continue;
  if(B.filter(b=>st.own[b.sid]===o).length>=2)continue;if(Math.random()<(u-40)/260){const b={id:(st.bid=(st.bid||0)+1),sid:s.id,n:brigName(o),men:Math.round(120+Math.random()*260),born:st.turn,raids:0};B.push(b);
   if(o===pl)say(`${b.n} have taken to the woods near ${s.n}, about ${b.men} of them. Send an army before they burn the farms.`,pl);if(B.length>=7)break}}}
/* the computer sends an idle army to a band in its lands */
function brigAI(f){if(!st.brig||!st.brig.length)return;for(const b of st.brig){if(st.own[b.sid]!==f)continue;const idle=st.armies.find(a=>a.f===f&&a.u.length&&!a.path.length&&ADJ[a.at]&&ADJ[a.at].some(e=>e.to===b.sid));if(idle&&Math.random()<.5)idle.at=b.sid}}
function brigAt(sid){return st&&st.brig?st.brig.find(b=>b.sid===sid):null}
function brigHTML(sid){const b=brigAt(sid);if(!b)return'';return`<div class="brigw"><b>${esc(b.n)}</b> are raiding here, about ${b.men} men. They take money from the treasury every season and stir up the people. Bring any army into ${esc(SI[sid].n)} to scatter them.</div>`}
/* on the map: a dark camp with a fire, beside the town */
function drawBrig(px,py,k,sid){const b=brigAt(sid);if(!b)return;const x=px-44*k,y=py+26*k,T=performance.now()/1000;cx.save();
 cx.fillStyle='rgba(20,14,8,.85)';cx.beginPath();cx.moveTo(x-12*k,y+6*k);cx.lineTo(x,y-12*k);cx.lineTo(x+12*k,y+6*k);cx.closePath();cx.fill();
 cx.strokeStyle='#C9A24B';cx.lineWidth=1.2*k;cx.stroke();const fl=.6+.4*Math.sin(T*9+sid.length);cx.fillStyle=`rgba(255,${150+fl*60|0},60,.95)`;cx.beginPath();cx.arc(x+12*k,y+3*k,2.6*k*fl+1.2*k,0,7);cx.fill();
 cx.fillStyle='rgba(90,80,70,.35)';cx.beginPath();cx.arc(x+14*k,y-6*k-fl*3*k,4*k,0,7);cx.fill();
 cx.font=`italic 600 ${Math.max(12,14*k)}px "EB Garamond",Georgia,serif`;cx.textAlign='center';cx.fillStyle='#F1E2B5';cx.strokeStyle='rgba(10,8,4,.85)';cx.lineWidth=3;cx.strokeText(b.n,x,y+20*k);cx.fillText(b.n,x,y+20*k);cx.restore()}
/* ---------------- the ruling house ----------------
The player's head of state has a family, and a rival. Sons come of age and can be sent to the army or into
politics; the heir can be matched with the family of an ally; the old man dies or retires and the heir succeeds,
or a rival family takes over if there is no grown heir. The rival's loyalty sinks when the war goes badly and the
people are unhappy; left alone, a disloyal rival can take a restless town with him and split the country. */
const FIRSTN={us:['John','William','James','George','Thomas','Henry','Samuel','Charles','Daniel','Robert','Edward','Benjamin'],gb:['John','William','George','Henry','Charles','Edward','Robert','Arthur','Frederick','Richard'],
 fr:['Jean','Louis','Pierre','Joseph','François','Antoine','Charles','Michel'],ind:['Blackbird','Swift Canoe','White Pine','Grey Eagle','Two Rivers','Long Hair','Walks-Far','Stands-Tall']};
const WIFEN={us:['Mary','Elizabeth','Sarah','Anne','Margaret','Catherine','Martha','Jane'],gb:['Mary','Elizabeth','Charlotte','Anne','Harriet','Caroline','Jane'],fr:['Marie','Marguerite','Angélique','Josephte','Geneviève'],ind:['Morning Star','Sweet Water','Little Bird','Moon Woman']};
const RIVALN={us:['Clay','Burr','Randolph','Calhoun','Webster','Pickering','Otis','Quincy','Hamlin','Wade'],gb:['Strachan','Robinson','Boulton','Jarvis','Macaulay','Hagerman','Allan','Merritt'],fr:['Papineau','Viger','Bédard','Panet','Neilson','Cartier'],ind:['Split Log','Black Partridge','Walk-in-the-Water','Shabbona','Big Foot']};
const hCult=f=>F[f].troops==='ind'?'ind':f==='lc'?'fr':BLOC(f)==='crown'||F[f].bside==='gb'&&F[f].troops==='gb'?'gb':'us';
const hPick=(L,i,used)=>{let j=Math.abs(i|0)%L.length;if(used)for(let n=0;n<L.length&&used.has(L[j]);n++)j=(j+1)%L.length;const v=L[j];if(used)used.add(v);return v};
function houseOf(f){if(!st||f!==st.player)return null;st.house=st.house||{};let H=st.house[f];const c=hCult(f),h=headOf(f);if(H&&H.headN!==h.n&&!H.split){H=null}/* a new head from outside the family: a new house */
 if(!H){const sur=String(h.n).split(' ').pop(),seed=gzHash?gzHash(f+sur):7,y=st.year,id=()=>(st.hid=(st.hid||0)+1),U=new Set();
  const m=[{id:id(),first:c==='ind'?sur:hPick(FIRSTN[c],seed,U),rel:'head',born:y-46-seed%9},
   ...(c==='ind'?[]:[{id:id(),first:hPick(WIFEN[c],seed>>2),rel:'spouse',born:y-41-seed%7}]),
   {id:id(),first:hPick(FIRSTN[c],seed>>3,U),rel:'heir',born:y-17-seed%6},{id:id(),first:hPick(FIRSTN[c],seed>>5,U),rel:'child',born:y-11-seed%5},
   {id:id(),first:hPick(FIRSTN[c],seed>>7,U),rel:'brother',born:y-42-seed%8},
   {id:id(),first:hPick(FIRSTN[c],seed>>9),sur:hPick(RIVALN[c],seed>>4),rel:'rival',born:y-44-seed%6,loyal:60}];
  H=st.house[f]={sur:c==='ind'?'':sur,headN:h.n,m,since:st.year,match:null,lastY:st.year};}
 return H}
const hAge=p=>st.year-p.born;
const hName=(H,p)=>p.rel==='rival'?`${p.first} ${p.sur}`:H.sur?`${p.first} ${H.sur}`:p.first;
const hRel=(p,ind)=>({head:ind?'Head of the council':'Head of state',spouse:'Wife',heir:ind?'Sister\'s son, the heir':'Eldest son, the heir',child:ind?'Nephew':'Younger son',brother:'Brother',rival:'Rival'})[p.rel]||p.rel;
async function houseTurn(){if(!st||st.scn||window.CAMP_AUTO||(tutOn&&tutOn())||govOf&&govOf(st.player))return;const f=st.player,H=houseOf(f);if(!H||H.split)return;const ind=hCult(f)==='ind';
 const yrs=st.year-H.lastY;H.lastY=st.year;
 /* the years pass */
 for(let y=0;y<yrs;y++)for(const p of H.m){if(p.dead||p.rel==='rival')continue;const a=hAge(p);if(a>58&&Math.random()<(a-55)*.012){p.dead=st.year;if(p.rel!=='head')say(`${hName(H,p)} has died, aged ${a}. The family is in mourning.`,f)}}
 const head=H.m.find(p=>p.rel==='head');
 if(head&&head.dead){const heir=H.m.find(p=>p.rel==='heir'&&!p.dead);
  if(heir&&hAge(heir)>=21){head.rel='late';heir.rel='head';st.head[f]={n:hName(H,heir),since:st.year};H.headN=st.head[f].n;const nx=H.m.find(p=>p.rel==='child'&&!p.dead);if(nx)nx.rel='heir';
   await ask(ind?'The council chooses':'The succession',`<p>${esc(hName(H,head))} has died. ${esc(hName(H,heir))} ${ind?'is chosen by the council':'succeeds him'}, at ${hAge(heir)}.</p>`,[['ok','Carry on']]);}
  else{const r=H.m.find(p=>p.rel==='rival');newHead(f,'');st.head[f].n=r?`${r.first} ${r.sur}`:st.head[f].n;st.house[f]=null;say(`${hName(H,head)} has died with no grown heir. ${st.head[f].n} takes his place, and a new family holds power.`,f);return}}
 /* sons come of age */
 for(const p of H.m){if((p.rel==='heir'||p.rel==='child')&&!p.dead&&!p.path&&hAge(p)>=17){
  const k=await ask(`${hName(H,p)} comes of age`,`<p>${esc(hName(H,p))}, ${hAge(p)}, is a grown man. What is his road?</p>`,[['army','The army','He joins the army as an officer. In time he may lead it, and the soldiers like to see the family share the danger.'],['pol','Politics','He takes a seat and learns the trade of government. The people warm to the family: approval rises.'],['trade','Trade','He goes into business on the lakes. The family grows richer: 120 gold now.']]);
  p.path=k;if(k==='pol'){st.ww=st.ww||{};st.ww[f]=Math.max(0,(st.ww[f]||0)-4)}else if(k==='trade')st.fac[f].gold+=120;else{const a=st.armies.find(x=>x.f===f&&x.u.length);if(a){const g=gen(a);g.tr=g.tr||[];say(`${hName(H,p)} joins ${a.n}'s staff as an aide.`,f)}}}}
 /* a match for the heir */
 const heir=H.m.find(p=>p.rel==='heir'&&!p.dead);if(heir&&!heir.wed&&hAge(heir)>=19&&Math.random()<.18){const pals=Object.keys(F).filter(o=>o!==f&&o!=='free'&&alive(o)&&!hostile(f,o)&&(allied(f,o)||!atWar(o)));if(pals.length){const o=pals[Math.floor(Math.random()*pals.length)],c=hCult(o),bride=hPick(WIFEN[c],st.turn*7);
  const k=await ask('A match for your heir',`<p>The family of ${esc(headOf(o).n)}, ${esc(headTitle(o).toLowerCase())} of ${esc(F[o].name)}, offers ${esc(bride)} in marriage to ${esc(hName(H,heir))}.</p>`,[['yes','Agree to the match',`A dowry of 150 gold, and ${F[o].name} will think of you as family: trade and friendship come easier.`],['no','Decline politely','No harm done, but no friends made.']]);
  heir.wed=k==='yes'?{o,n:bride}:{no:1};if(k==='yes'){st.fac[f].gold+=150;if(st.grudge&&st.grudge[o]&&st.grudge[o][f])st.grudge[o][f]=0;if(!(st.trade||[]).includes(pk(f,o))&&typeof addTrade==='function'){try{addTrade(f,o)}catch(e){}}say(`${hName(H,heir)} marries ${bride} of ${F[o].name}.`,f)}}}
 /* the rival */
 const r=H.m.find(p=>p.rel==='rival');if(!r)return;const ap=approval(f),w=ww(f),aim=58-(w>40?(w-40)/2:0)-(ap<40?12:0)+(r.bought?10:0);r.loyal=Math.round(r.loyal+(aim-r.loyal)*.25+(Math.random()*8-4));r.loyal=clamp(r.loyal,0,100);
 if(r.loyal<22&&!r.warned){r.warned=1;const k=await ask(`${hName(H,r)} is plotting`,`<p>Your rival ${esc(hName(H,r))} is meeting your opponents in back rooms, and men say he means to take the country from you.</p>`,
  [['buy','Buy him off','150 gold and a lucrative contract. His loyalty rises a good deal.'],['post','Give him a post','A seat in the cabinet. He is flattered, but the people see it as weakness: approval falls a little.'],['watch','Have him watched','Your agents follow him. If they catch him plotting he is disgraced; if not, he is angrier still.'],['none','Do nothing','Perhaps he will think better of it.']]);
  if(k==='buy'){st.fac[f].gold-=150;r.loyal+=35;r.bought=1}else if(k==='post'){r.loyal+=25;st.ww=st.ww||{};st.ww[f]=Math.min(100,(st.ww[f]||0)+3)}else if(k==='watch'){if(Math.random()<.5){say(`${hName(H,r)} is caught plotting and disgraced. A new man takes up his cause.`,f);r.first=hPick(FIRSTN[hCult(f)],st.turn);r.sur=hPick(RIVALN[hCult(f)],st.turn*3);r.loyal=55;r.warned=0;r.bought=0}else{r.loyal=Math.max(0,r.loyal-8)}}}
 else if(r.loyal>=35)r.warned=0;
 if(r.loyal<10){/* the split: the most restless town goes over to the rival and declares itself free */const t=D.S.filter(s=>st.own[s.id]===f&&chiefTown(f)!==s.id&&!armyAt(s.id).some(a=>a.f===f)).sort((a,b)=>unr(b.id)-unr(a.id))[0];
  if(t){st.own[t.id]='free';st.gar[t.id]=Math.round(garBase(t)*.5);st.unrest[t.id]=10;dirtyOver=true;refresh();r.loyal=45;r.warned=0;
   await ask('The country splits',`<p>${esc(hName(H,r))} has raised his standard at ${esc(t.n)}, which declares itself free of your government. Take it back by force, or let him have his little republic.</p>`,[['ok','So be it']]);}}}
function houseHTML(f){const H=houseOf(f);if(!H)return'';const ind=hCult(f)==='ind',P=(p,big)=>`<div class="hm${p.dead?' dead':''}${p.rel==='head'?' head':''}">${portrait('fam|'+hName(H,p)+'|'+p.id,f,big?54:42,st.year)}<b>${esc(hName(H,p))}</b><span>${esc(hRel(p,ind))}${p.dead?` · died ${p.dead}`:` · ${hAge(p)}`}${p.path?` · ${({army:'officer',pol:'in politics',trade:'merchant'})[p.path]}`:''}${p.wed&&p.wed.n?` · married to ${esc(p.wed.n)}`:''}</span></div>`;
 const head=H.m.find(p=>p.rel==='head'),sp=H.m.find(p=>p.rel==='spouse'),kids=H.m.filter(p=>p.rel==='heir'||p.rel==='child'),bro=H.m.find(p=>p.rel==='brother'),r=H.m.find(p=>p.rel==='rival');
 const lc=r?r.loyal>=50?'#6fae5a':r.loyal>=25?'#d1a52c':'#c0583f':'#888';
 return`<h3>${ind?'The council family':`The House of ${esc(H.sur)}`}</h3><div class="house"><div class="htree"><div class="hrow">${head?P(head,1):''}${sp?P(sp):''}${bro?P(bro):''}</div><div class="hline"></div><div class="hrow">${kids.map(p=>P(p)).join('')}</div></div>
  ${r?`<div class="hriv">${P(r)}<div class="hloy"><span>Loyalty</span><i><em style="width:${r.loyal}%;background:${lc}"></em></i><span class="mut">${r.loyal<25?'Plotting against you':r.loyal<50?'Restless':'Content, for now'}</span></div></div>`:''}</div>`}

/* the player's side sets the colours of every panel */
function campSkin(){if(!window.TW||!TW.skin||!st)return;const f=st.player;if(!F[f])return;const k=F[f].troops==='ind'?'ind':f==='lc'?'lc':(BLOC(f)==='crown'||F[f].bside==='gb'&&F[f].troops==='gb')?'gb':'us';TW.skin(k,'camp')}
/* ---------------- after a town falls: occupy it, sack it, or put it to the sword (Medieval II's choice) ----------------
The general who takes a town of another people decides what becomes of it. Occupying keeps the town whole and calms it a
little. Sacking fills the war chest at the cost of people, trade and a long grudge. A massacre fills it less, leaves a cowed
town half empty, and makes the conqueror's name infamous with every nation of the same people. Infamy fades slowly; while it
lasts, enemies are slower to make peace. The computer makes the same choice, and its generals earn the same names. */
Object.assign(TRAITS,{butcher:{n:'Butcher',d:'Put a town to the sword. The enemy fears his name (+3% in the attack), but any town he stands in seethes (unrest +3 a season).',att:.03}});
BADTR.add('butcher');
const infOf=f=>(st.inf&&st.inf[f])||0;
function addInf(f,n){if(!f)return;st.inf=st.inf||{};st.inf[f]=clamp((st.inf[f]||0)+n,0,12)}
function infTurn(){if(st.inf&&st.turn%6===0)for(const f in st.inf)if(st.inf[f]>0)st.inf[f]--}
const infName=f=>{const v=infOf(f);return v>=7?'Infamous':v>=4?'Feared':v>=1?'Hard-handed':'Honourable'};
function infHTML(f){const v=infOf(f);return`<h3>Reputation</h3><p><b>${infName(f)}</b>${v?`<span class="mut"> · enemies are ${Math.round(v*2.5)}% less willing to make peace. It fades a step every year and a half.</span>`:'<span class="mut"> · your armies have spared the towns they took.</span>'}</p>`}
function sackLoot(sid,k){const p=popOf(sid),inc=townIncome(SI[sid]);return Math.round(k==='sack'?40+p/30+inc*3:k==='kill'?25+p/45+inc*2:10+p/150)}
function sackable(sid,f,old){const s=SI[sid];return!!old&&old!==f&&old!=='free'&&F[old]&&!kin(sid,f)&&popOf(sid)>=150&&!/^fort|naval/.test(s.k)}
function sackAfter(sid,f,old){/* called by capture() once the town has changed hands */
 if(!sackable(sid,f,old))return;const a=armyAt(sid).find(b=>b.f===f)||null;
 if(isHuman(f)&&!window.CAMP_AUTO){postQ.push({k:'sack',sid,f,old,id:a&&a.id});return}
 const r=Math.random(),pk=(grudge(f,old)>=4?.06:0)+(a&&hasT(a,'butcher')?.12:0),ps=.09+(a&&hasT(a,'plunder')?.25:0)+(a&&hasT(a,'aggr')?.1:0)+(st.fac[f].gold<80?.15:0);
 sackDo(sid,f,old,r<pk?'kill':r<pk+ps?'sack':'occupy',a)}
function sackDo(sid,f,old,k,a){const s=SI[sid],nm=(st.sn&&st.sn[sid])||s.n,g=st.fac[f],loot=sackLoot(sid,k);g.gold+=loot;finAdd(f,'loot',loot);st.pop=st.pop||{};st.unrest=st.unrest||{};
 st.sackLog=st.sackLog||[];st.sackLog.unshift({sid,f,k,t:st.turn});st.sackLog.length=Math.min(st.sackLog.length,30);
 if(k==='sack'){st.pop[sid]=Math.max(80,Math.round(popOf(sid)*.88));st.unrest[sid]=Math.min(95,(st.unrest[sid]||0)+20);
  if(st.bld[sid])for(const b of['mkt','wks'])if(st.bld[sid][b]>0)st.bld[sid][b]--;addGrudge(old,f,1);addInf(f,1);
  if(a&&Math.random()<.4)addTrait(a,'plunder',`after the sack of ${nm}`);
  say(`${F[f].short} soldiers sack ${nm}: ${loot} gold carried off, shops and houses stripped.`,f)}
 else if(k==='kill'){st.pop[sid]=Math.max(80,Math.round(popOf(sid)*.5));st.unrest[sid]=Math.max(10,(st.unrest[sid]||0)-25);
  if(st.bld[sid])for(const b in st.bld[sid])if(typeof st.bld[sid][b]==='number'&&st.bld[sid][b]>0&&Math.random()<.4)st.bld[sid][b]--;
  addGrudge(old,f,2);for(const x of Object.keys(F))if(x!==f&&x!==old&&alive(x)&&F[x].troops===F[old].troops)addGrudge(x,f,1);addInf(f,3);
  if(a)addTrait(a,'butcher',`after the massacre at ${nm}`);
  say(`${nm} is put to the sword by the ${F[f].short}. Half its people are dead or fled.`,f);tpAdd(`Massacre at ${nm}`,true)}
 else{st.unrest[sid]=Math.max(0,(st.unrest[sid]||0)-5);if(f===st.player)say(`${nm} is occupied in good order. The town chest yields ${loot} gold.`,f)}
 dirtyOver=true}
async function sackAsk(q){const s=SI[q.sid];if(st.own[q.sid]!==q.f||!F[q.old])return;const a=st.armies.find(x=>x.id===q.id),nm=(st.sn&&st.sn[q.sid])||s.n,L=k=>sackLoot(q.sid,k),gn=a?esc(a.n):'your general';
 const k=await ask(`${esc(nm)} is ours`,`<p>${gn} holds ${esc(nm)}, a ${esc(KN[s.k].toLowerCase())} of about ${Math.round(popOf(q.sid)/10)*10} people, taken from the ${esc(F[q.old].short)}. The men wait to hear what is to become of it.</p>`,
  [['occupy','Occupy it',`Keep order and spare the people: ${L('occupy')} gold from the town chest, and unrest eases a little.`],
   ['sack','Sack the town',`Let the men loose for a day: ${L('sack')} gold, but the town loses people, shops and workshops, unrest rises sharply, and the ${esc(F[q.old].short)} will not forget it.${a&&!hasT(a,'plunder')?` ${gn} may come to be known as a plunderer.`:''}`],
   ['kill','Put it to the sword',`${L('kill')} gold and a cowed town with half its people gone. Every nation of the same people will hate you, your name becomes infamous and slows any peace, and ${gn} will be known as a butcher.`]],'sackq');
 sackDo(q.sid,q.f,q.old,k||'occupy',a);panel();save()}
/* ---------------- mercenaries (Medieval II's hired bands) ----------------
A general can hire the fighting men of the country his army stands in: Swiss regiments in British pay during the war of
1812, Canadian voyageurs, frontier rangers, Indigenous war parties, mounted volunteers of the prairies, the German exiles
of 1848, old soldiers looking for pay. They join at once and come seasoned, but cost half again as much to hire and to
keep, are never replaced (no recruits make good their losses), and desert if the treasury runs dry. Each country has only
so many: a band hired is gone from that country until new men drift in, about one every year. */
const MERC=[
 {k:'swiss',n:"De Meuron's Swiss",t:'line',max:1,y0:1813,y1:1816,d:'Swiss and German veterans of the wars in Europe, in British pay.',who:f=>F[f].troops==='gb',at:(s,h)=>['gb','lc','mar'].includes(h)&&(s.k==='city'||s.t>=2)},
 {k:'watt',n:"De Watteville's Regiment",t:'line',max:1,y0:1813,y1:1816,d:'A Swiss regiment shipped from Spain to the Canadas in 1813.',who:f=>F[f].troops==='gb',at:(s,h)=>['gb','lc'].includes(h)&&(s.k==='city'||s.t>=2)},
 {k:'voy',n:'Canadian Voyageurs',t:'lt',max:2,y0:1800,y1:1840,d:'Fur-trade boatmen of the rivers and lakes: tireless, at home in the woods.',who:f=>F[f].troops==='gb',at:(s,h)=>['lc','gb'].includes(h)},
 {k:'rang',n:'Frontier rangers',t:'rif',max:2,y0:1800,y1:1870,d:'Backwoodsmen with long rifles who will fight for pay and plunder.',who:f=>F[f].troops!=='ind',at:(s,h)=>['oh','ky','mo','pa','us','ny'].includes(h)&&s.k!=='city'},
 {k:'warp',n:'war party',t:'war',max:2,y0:1800,y1:1870,d:'Warriors of the country who take up the hatchet for gifts and pay.',who:f=>true,at:(s,h,sid)=>ppl(h)==='ind'||s.k==='native'||ADJ[sid].some(e=>isInd(st.own[e.to])),name:(s,h,sid)=>{const o=ppl(h)==='ind'?h:(ADJ[sid].map(e=>st.own[e.to]).find(isInd)||h);return`${F[o]?F[o].short:'Indigenous'} war party`}},
 {k:'mvol',n:'Mounted volunteers',t:'cav',max:1,y0:1830,y1:1870,d:'Prairie horsemen who sign on for a season.',who:f=>F[f].troops!=='ind',at:(s,h)=>['mo','ky','oh'].includes(h)},
 {k:'g48',n:'German Forty-Eighters',t:'reg',max:2,y0:1849,y1:1870,d:'Exiles of the failed revolutions of 1848: drilled, earnest, and hungry for a cause.',who:f=>F[f].troops==='us'&&f!=='csa',at:(s,h)=>['ny','pa','oh','mo','us'].includes(h)&&(s.k==='city'||s.t>=3)},
 {k:'vets',n:'Old soldiers',t:'@',max:1,y0:1816,y1:1900,d:'Discharged veterans of earlier wars, who know their drill and want their pay.',who:f=>F[f].troops!=='ind',at:s=>s.k==='city'}];
const MERC_MUL=1.6;
function mercT(m,f){return m.t==='@'?(unitOK(f,'line')?'line':'reg'):m.t}
function mercKey(m,sid){return m.k+'|'+(homeOf(sid)||sid)}
function mercLeft(m,sid){st.mpool=st.mpool||{};const k=mercKey(m,sid);if(st.mpool[k]==null)st.mpool[k]=m.max;return st.mpool[k]}
function mercCost(m,f){const t=mercT(m,f);return Math.round(U[t].c*fx(f,'cost',1)*(t==='war'?1.25:1.5))}
function mercsAt(a){/* the bands an army can hire where it stands */
 if(!a||!a.u||st.scn&&!st.scnMerc)return[];const sid=a.at,s=SI[sid];if(!s||hostile(a.f,st.own[sid])||st.siege[sid])return[];const h=homeOf(sid)||st.own[sid],y=st.year;
 return MERC.filter(m=>y>=m.y0&&y<=m.y1&&m.who(a.f)&&m.at(s,h,sid)&&!(m.k==='warp'&&isInd(a.f)&&ppl(h)===ppl(a.f))&&!(m.k==='warp'&&(o=>o&&alive(o)&&hostile(a.f,o))(ppl(h)==='ind'?h:(ADJ[sid].map(e=>st.own[e.to]).find(isInd)||null)))).map(m=>({m,t:mercT(m,a.f),n:m.name?m.name(s,h,sid):m.n,c:mercCost(m,a.f),left:mercLeft(m,sid)}))}
function hireMerc(a,k){const o=mercsAt(a).find(x=>x.m.k===k);if(!o||o.left<1||a.u.length>=12)return false;const g=st.fac[a.f];if(g.gold<o.c)return false;
 g.gold-=o.c;finAdd(a.f,'merc',-o.c);st.mpool[mercKey(o.m,a.at)]--;a.u.push({t:o.t,n:o.n,s:.85,v:1,merc:1});
 say(`${a.n} hires ${o.n} at ${SI[a.at].n} for ${o.c} gold.`,a.f);return true}
function mercTurn(T){/* new men drift into each country, and unpaid hirelings walk away */
 if(st.mpool&&st.turn%4===0)for(const k in st.mpool){const m=MERC.find(x=>x.k===k.split('|')[0]);if(m&&st.mpool[k]<m.max)st.mpool[k]++}
 for(const a of st.armies){if(!a.u.some(u=>u.merc))continue;const g=st.fac[a.f];if(g&&g.gold<=0){const n0=a.u.length;a.u=a.u.filter(u=>!u.merc||Math.random()>.35);if(a.u.length<n0&&a.f===st.player)say(`Unpaid, ${n0-a.u.length} hired band${n0-a.u.length>1?'s':''} leave${n0-a.u.length>1?'':'s'} ${a.n}'s army.`,a.f)}}
 st.armies=st.armies.filter(a=>a.u.length)}
function mercAI(f){/* a computer general with gold to spare and a war on hires what he can */
 const g=st.fac[f];if(!g||!atWar(f)||g.gold<280)return;for(const a of st.armies.filter(x=>x.f===f&&x.u.length<11)){if(Math.random()>.18)continue;const o=mercsAt(a).filter(x=>x.left>0&&x.c<g.gold-120);if(!o.length)continue;hireMerc(a,o[Math.floor(Math.random()*o.length)].m.k);return}}
function mercHTML(a){const L=mercsAt(a);if(!L.length)return'';const g=st.fac[a.f],full=a.u.length>=12;
 return`<h3>Mercenaries</h3><div class="grid2">${L.map(o=>{const why=o.left<1?'None left in this country for now':full?'The army is full (12 units)':g.gold<o.c?'Not enough gold':'';return`<button class="ab${window.TW?' rcard':''}" data-merc="${o.m.k}" ${why?'disabled':''} title="${esc(o.m.d+(why?' '+why+'.':''))}">${window.TW?`<span class="rpt">${TW.unit(o.t,(F[a.f].coats||{})[o.t],F[a.f].col,40,58)}</span>`:''}<span class="rtx">${esc(o.n)}<br><span class="mut">${o.left<1?'none left':`${o.c} gold · joins now · ${o.left} left`}</span></span></button>`}).join('')}</div><p class="mut" style="font-size:12px;margin-top:4px">Hired bands come seasoned and join at once, but cost ${Math.round((MERC_MUL-1)*100)}% more to keep, are never reinforced, and desert if you cannot pay.</p>`}
/* ---------------- commodores of the lakes (Medieval II's admirals) ----------------
Every squadron has a commander. On each lake a nation's ships sail under one officer, historical where history put one
there (Perry and Barclay on Erie, Chauncey and Yeo on Ontario, Macdonough and Downie on Champlain, Sinclair and Worsley
on Huron, Foote and Porter on the rivers in the Civil War) and otherwise an officer of the service. Commodores gain
experience and rank from battle and earn names good and bad, as generals do; a beaten one may be killed or taken. */
const ADMTR={gunner:{n:'Fine gunnery',d:'Drills his gun crews hard: +8% in battle.',m:.08},
 seaman:{n:'Fine seaman',d:'Handles a squadron well in any wind: +5% in battle.',m:.05},
 bold:{n:'Bold',d:'Seeks battle: +6% in battle, and will not hide under the harbour guns.',m:.06},
 cautious:{n:'Cautious',d:'Keeps the squadron safe: likelier to stay in harbour when outmatched, and −4% in battle.',m:-.04},
 builder:{n:'Shipbuilder',d:'Presses the yards: warships on his lake cost 15% less.',m:0},
 hero:{n:'Hero of the lakes',d:'Won a battle no one thought could be won: +6% in battle.',m:.06},
 drink:{n:'Drinks',d:'Too fond of the bottle: −5% in battle.',m:-.05}};
const ADMBAD=new Set(['cautious','drink']);
const ADMRK={gb:['Lieutenant','Commander','Captain','Commodore','Rear-Admiral'],us:['Lieutenant','Master Commandant','Captain','Commodore','Flag Officer'],csa:['Lieutenant','Commander','Captain','Commodore','Flag Officer']},ADMXP=[0,3,7,12,18];
const ADMH=[/* name, lake, service, from, until, starting rank, trait */
 ['Perry','erie','us',1812,1815,1,'bold'],['Barclay','erie','gb',1812,1814,2,'seaman'],['Elliott','erie','us',1812,1820,1,'cautious'],
 ['Chauncey','ontario','us',1812,1815,3,'cautious'],['Yeo','ontario','gb',1813,1815,3,'builder'],['Woolsey','ontario','us',1808,1814,1,null],['Sandom','ontario','gb',1837,1843,3,null],
 ['Macdonough','champlain','us',1812,1815,2,'seaman'],['Downie','champlain','gb',1814,1814,2,'bold'],['Pring','champlain','gb',1812,1815,1,null],
 ['Sinclair','huron','us',1813,1815,2,null],['Worsley','huron','gb',1813,1815,1,'bold'],['Champlin','erie','us',1840,1855,2,null],['Bullus','erie','us',1844,1850,1,null],
 ['Foote','ohio','us',1861,1862,3,'builder'],['Porter','miss','us',1862,1865,3,'bold'],['Hollins','miss','csa',1861,1862,3,null],['Montgomery','miss','csa',1862,1862,2,null]];
const ADMN={gb:['Mulcaster','Popham','Owen','Finnis','Spilsbury','Collier','Hickey','Bouchier','Barrie','Fisher','Dobbs','Hall'],us:['Kennedy','Trenchard','Leonard','Henley','Budd','Crane','Dexter','Smith','Deacon','Jones','Holdup','Turner'],csa:['Tattnall','Buchanan','Lynch','Brown','Mitchell','Pegram']};
const admSvc=f=>f==='csa'?'csa':F[f].troops==='gb'||BLOC(f)==='crown'?'gb':'us';
const admOf=(l,f)=>st.adm&&st.adm[l]&&st.adm[l][f]||null;
const admRank=(a,f)=>(ADMRK[admSvc(f)]||ADMRK.us)[Math.min(4,a.rk)];
function admNew(l,f){const sv=admSvc(f),y=st.year,used=new Set();for(const L in st.adm||{})for(const g in st.adm[L])used.add(st.adm[L][g].n);for(const n of st.admGone||[])used.add(n);
 const h=ADMH.find(([n,lk,s,a,b])=>lk===l&&s===sv&&y>=a&&y<=b&&!used.has(n));if(h)return{n:h[0],rk:h[5],xp:ADMXP[h[5]],tr:h[6]?[h[6]]:[],y0:y,h:1};
 const L=ADMN[sv]||ADMN.us;const n=L.find(x=>!used.has(x))||L[(st.nid++)%L.length];return{n,rk:0,xp:0,tr:[],y0:y}}
function admEnsure(){if(!st||!st.ships)return;st.adm=st.adm||{};for(const l in D.L){st.adm[l]=st.adm[l]||{};const fs=new Set(st.ships.filter(s=>s.l===l&&s.hp>0).map(s=>s.f));
 for(const f of fs){if(!F[f]||F[f].troops==='ind')continue;const cur=st.adm[l][f];if(!cur){st.adm[l][f]=admNew(l,f);continue}
  if(!cur.h&&cur.rk<=1&&!cur.tr.length){/* the officer history sent arrives to take over from a stopgap */const sv=admSvc(f),y=st.year,used=new Set([...Object.values(st.adm).flatMap(o=>Object.values(o).map(a=>a.n)),...(st.admGone||[])]);const hh=ADMH.find(([n,lk,s2,a,b])=>lk===l&&s2===sv&&y>=a&&y<=b&&!used.has(n));
   if(hh){const nu=admNew(l,f);if(nu.h){st.adm[l][f]=nu;if(f===st.player)say(`${admRank(nu,f)} ${nu.n} arrives to take command of your squadron on ${theL(l)}.`,f)}}}}
 for(const f in st.adm[l])if(!fs.has(f))delete st.adm[l][f]}}
function admMul(l,f){const a=admOf(l,f);if(!a)return 1;return 1+.035*a.rk+a.tr.reduce((t,k)=>t+((ADMTR[k]&&ADMTR[k].m)||0),0)}
const admHas=(l,f,k)=>{const a=admOf(l,f);return!!a&&a.tr.includes(k)};
function admStay(l,f){return admHas(l,f,'bold')?0:admHas(l,f,'cautious')?1.4:1}
function admTrait(l,f,k,why){const a=admOf(l,f);if(!a||a.tr.includes(k)||a.tr.length>=3)return;if(k==='cautious'&&a.tr.includes('bold')||k==='bold'&&a.tr.includes('cautious'))return;a.tr.push(k);if(f===st.player)say(`${admRank(a,f)} ${a.n} earns a name on ${theL(l)}: ${ADMTR[k].n.toLowerCase()}${why?' '+why:''}.`,f)}
function admAfter(l,w,lo,under){/* experience, names and the fortunes of war after a fight on the water */admEnsure();const A=admOf(l,w),B=admOf(l,lo),pl=st.player;
 if(A){A.xp+=2+(under?2:0);while(A.rk<4&&A.xp>=ADMXP[A.rk+1]){A.rk++;if(w===pl)say(`${A.n} is promoted ${admRank(A,w)} after the battle on ${theL(l)}.`,w)}
  if(under&&Math.random()<.6)admTrait(l,w,'hero',`after the victory on ${theL(l)}`);else if(Math.random()<.18)admTrait(l,w,Math.random()<.5?'gunner':'seaman','');if(Math.random()<.02)admTrait(l,w,'drink','')}
 if(B){B.xp+=1;if(Math.random()<.18){const fate=Math.random()<.5?'is killed on his quarterdeck':'is badly wounded and taken prisoner';say(`${admRank(B,lo)} ${B.n} ${fate} on ${theL(l)}.`,lo);if(w===pl&&lo!==pl)say(`The enemy commodore, ${B.n}, ${fate}.`,pl);st.admGone=(st.admGone||[]).concat(B.n);delete st.adm[l][lo];admEnsure();const C=admOf(l,lo);if(C&&lo===pl)say(`${admRank(C,lo)} ${C.n} takes command of your squadron on ${theL(l)}.`,lo)}
  else if(Math.random()<.2)admTrait(l,lo,'cautious','after the defeat')}}
function admName(l,f){const a=admOf(l,f);return a?`${admRank(a,f)} ${a.n}`:null}
function admHTML(l){const f=st.player,a=admOf(l,f);if(!a)return'';
 return`<div style="display:flex;gap:8px;align-items:center;margin:4px 0 2px"><span style="flex:none">${portrait(a.n,f,26,st.year)}</span><span style="font-size:12px;line-height:1.3"><b>${esc(admRank(a,f))} ${esc(a.n)}</b>${a.tr.length?`<br><span class="mut">${a.tr.map(k=>`<span title="${esc(ADMTR[k].d)}" style="color:${ADMBAD.has(k)?'#e0a080':'#cfe0a8'}">${esc(ADMTR[k].n)}</span>`).join(' · ')}</span>`:''}</span></div>`}
function admBrief(l,me,them){const a=admName(l,me),b=admName(l,them);return a||b?`<p class="mut">${a?`${esc(a)} commands your squadron`:''}${a&&b?'; ':''}${b?`${esc(b)} the ${esc(F[them].short)}`:''}.</p>`:''}
/* ---------------- sickness: cholera years and camp fever (Medieval II's plague) ----------------
Cholera came to the lakes in waves: up the St. Lawrence with the immigrant ships in 1832 and 1834, up the Mississippi and
the canals in 1849 and 1854, and with the armies' return in 1866. In those summers it lands at the great ports and spreads
along roads, lakes and trade routes from town to town; winter kills it. A sick town loses people, trade and order, and its
garrison thins; an army standing in it catches it and carries it on. Besieging armies and big armies kept in the field in
winter can breed camp fever on their own. An army surgeon halves the deaths in the ranks; a town with a hospital order
(a church of the second level) loses fewer people. A nation can close the roads into a sick town of its own: the sickness
spreads far less from it, but its trade stops almost entirely. */
const EPI={1832:['quebec','montreal','newyork'],1834:['quebec','kingston','montreal'],1849:['stlouis','cincinnati','newyork'],1854:['quebec','buffalo','detroit'],1866:['newyork','cincinnati','stlouis']};
const sickT=sid=>(st.sick&&st.sick[sid])||0;
const sickF=sid=>sickT(sid)?(st.quarT&&st.quarT[sid]?.35:.7):1;
function sickSeed(sid,n){if(!SI[sid]||!st.own[sid])return false;st.sick=st.sick||{};if(st.sick[sid])return false;st.sick[sid]=n||2+Math.floor(Math.random()*2);dirtyOver=true;
 const o=st.own[sid];if(o===st.player)say(`Cholera breaks out at ${SI[sid].n}.`,o);return true}
function diseaseTurn(){if(st.scn&&!st.scnSick)return;st.sick=st.sick||{};st.quarT=st.quarT||{};const y=st.year,pl=st.player,sev=y>=1855?.7:1;
 /* a new wave lands at the ports in summer */
 if(st.season===1&&EPI[y]&&!(st.epi||[]).includes(y)){st.epi=(st.epi||[]).concat(y);let n=0;for(const sid of EPI[y])if(sickSeed(sid,3))n++;if(n){tpAdd(`Cholera, ${y}`,true);if(st.player)say(`Cholera has reached the lakes country (${EPI[y].filter(s=>SI[s]).map(s=>SI[s].n).join(', ')}). It will spread along the roads and the water until winter.`,pl)}}
 /* camp fever: crowded siege lines, and big armies out in the winter */
 for(const a of st.armies){if(a.sick)continue;const sieging=Object.values(st.siege).some(sg=>sg.by===a.id),winterOut=st.season===3&&!allied(st.own[a.at],a.f)&&a.u.length>=8;
  if((sieging&&a.u.length>=6&&Math.random()<.07)||(winterOut&&Math.random()<.06)){a.sick=2;if(a.f===pl)say(`Camp fever breaks out in ${a.n}'s army at ${SI[a.at].n}.`,pl)}}
 /* the toll */
 for(const sid of Object.keys(st.sick)){const s=SI[sid];if(!s){delete st.sick[sid];continue}const hosp=bl(sid,'church')>=2?.6:1;
  st.pop=st.pop||{};st.pop[sid]=Math.max(80,Math.round(popOf(sid)*(1-rnd(.03,.06)*hosp*sev)));st.unrest=st.unrest||{};st.unrest[sid]=Math.min(95,(st.unrest[sid]||0)+4);st.gar[sid]=Math.round((st.gar[sid]||0)*(1-.12*hosp*sev))}
 for(const a of st.armies){const here=sickT(a.at)&&!a.fld;if(here&&!a.sick&&Math.random()<.65)a.sick=2;if(!a.sick)continue;const surg=hasF(a,'surgeon')?.5:1,m0=menA(a);
  for(const u of a.u)u.s*=1-rnd(.03,.07)*surg*sev;a.u=a.u.filter(u=>u.s>.12);const lost=m0-menA(a);if(a.f===pl&&lost>20)say(`Sickness costs ${a.n}'s army ${lost} men at ${SI[a.at].n}.`,pl)}
 st.armies=st.armies.filter(a=>a.u.length);
 /* spread: along roads and water, faster on trade routes; sick armies carry it */
 const add=[],rts=typeof tradeRoutes==='function'?tradeRoutes():[];
 for(const sid of Object.keys(st.sick)){const q=st.quarT[sid]?.25:1,onRoute=new Set(rts.filter(r=>r.a===sid||r.b===sid).flatMap(r=>[r.a,r.b]));
  for(const e of ADJ[sid]){if(sickT(e.to)||!st.own[e.to])continue;const o=st.own[e.to],qq=st.quar&&st.quar[o]>st.turn?.4:1;if(Math.random()<(.16+(e.k==='lake'?.08:0)+(onRoute.has(e.to)?.12:0))*q*qq*(st.season===3?.2:1))add.push(e.to)}}
 for(const a of st.armies)if(a.sick&&!a.fld&&!sickT(a.at)&&st.own[a.at]&&Math.random()<.3*(st.season===3?.3:1))add.push(a.at);
 for(const sid of add)sickSeed(sid,2);
 /* it runs its course; winter ends most of it */
 for(const sid of Object.keys(st.sick)){st.sick[sid]--;if(st.season===3&&Math.random()<.7)st.sick[sid]=0;if(st.sick[sid]<=0){delete st.sick[sid];delete st.quarT[sid];if(st.own[sid]===pl)say(`The sickness at ${SI[sid].n} has passed.`,pl)}}
 for(const a of st.armies)if(a.sick){a.sick--;if(st.season===3&&Math.random()<.5)a.sick=0;if(!a.sick)delete a.sick}dirtyOver=true}
function quarantine(sid){const f=st.own[sid];if(!sickT(sid)||!f)return false;st.quarT=st.quarT||{};st.quarT[sid]=1;say(`The roads into ${SI[sid].n} are closed. Trade there all but stops until the sickness passes.`,f);return true}
function sickAI(f){if(isHuman(f))return;for(const sid in st.sick||{})if(st.own[sid]===f&&!(st.quarT&&st.quarT[sid])&&Math.random()<.4)quarantine(sid)}
function sickHTML(sid){const t=sickT(sid);if(!t)return'';const q=st.quarT&&st.quarT[sid],mine=st.own[sid]===st.player;
 return`<div style="margin:8px 0;padding:6px 8px;border-left:3px solid #d8b830;background:rgba(216,184,48,.1)"><b style="color:#e9d27a">Cholera</b> <span class="mut">· people are dying, trade is ${q?'stopped: the roads are closed':'down by a third'}, and order suffers. It spreads to neighbours along the roads and the water${q?' far less while the roads are closed':''}. Winter usually ends it.</span>${mine&&!q?`<br><button class="ab" data-quar="1" style="margin-top:6px">Close the roads<br><span class="mut">Trade there all but stops; the sickness spreads far less</span></button>`:''}</div>`}
function drawSick(px,py,k,sid){if(!sickT(sid))return;const x=px-38*k,y=py-30*k;cx.save();cx.strokeStyle='#2a2218';cx.lineWidth=1.6*k;cx.beginPath();cx.moveTo(x,y+18*k);cx.lineTo(x,y-6*k);cx.stroke();
 cx.fillStyle=st.quarT&&st.quarT[sid]?'#c8a020':'#e8c830';cx.beginPath();cx.moveTo(x,y-6*k);cx.lineTo(x+14*k,y-1*k);cx.lineTo(x,y+4*k);cx.closePath();cx.fill();cx.lineWidth=.8*k;cx.stroke();cx.restore()}

/* ---------- great aims: what victory means for each nation ---------- */
const AIMS={
 us:{k:'take',ally:1,n:'A Continental Union',d:'With your Union partners, hold Washington, Richmond, Baltimore, Pittsburgh, Detroit and St. Louis. While the Confederacy fights on, Richmond counts only once it has been held for four seasons.',t:['washington','richmond','baltimore','pittsburgh','detroit','stlouis']},
 ny:{k:'take',n:'The Empire State',d:'Hold New York, Albany, Buffalo, Oswego and Sackets Harbor, and take Kingston across the lake.',t:['newyork','albany','buffalo','oswego','sackets','kingston']},
 pa:{k:'take',n:'Lake Erie and the Forks',d:'Hold Philadelphia, Pittsburgh and Presque Isle, and take Cleveland and Detroit.',t:['philadelphia','pittsburgh','presqueisle','cleveland','detroit']},
 ne:{k:'take',n:'New England Triumphant',d:'Hold Boston, Portland, Castine and Eastport, and take Saint John.',t:['boston','portland','castine','eastport','saintjohn']},
 car:{k:'take',n:'The Western Lands',d:'Hold Raleigh, Columbia and Athens, and take Huntsville and Chota.',t:['raleigh','columbia','athens','huntsville','chota']},
 oh:{k:'take',n:'The Old Northwest',d:'Hold Cincinnati and Vincennes, and take Detroit, Fort Wayne and Prophetstown.',t:['cincinnati','vincennes','detroit','ftwayne','prophetstown']},
 ky:{k:'take',n:'Masters of the Rivers',d:'Hold Louisville, Lexington and Nashville, and take St. Louis and Fort Pickering.',t:['louisville','lexington','nashville','stlouis','memphis']},
 mo:{k:'take',n:'Gateway of the West',d:'Hold St. Louis, and take Peoria, Saukenuk and Prairie du Chien.',t:['stlouis','peoria','saukenuk','prairie']},
 gb:{k:'take',ally:1,n:'Command of the Lakes',d:'With the Crown, hold York, Kingston, Detroit, Mackinac and Fort Niagara.',t:['york','kingston','detroit','mackinac','ftniagara']},
 lc:{k:'take',n:'The Champlain Gateway',d:'Hold Montreal and Quebec, and take Plattsburgh, Burlington and Ogdensburg.',t:['montreal','quebec','plattsburgh','burlingtonvt','ogdensburg']},
 mar:{k:'take',n:'The Atlantic Shore',d:'Hold Halifax and take Castine, Portland and Eastport in Maine.',t:['halifax','castine','portland','eastport']},
 conf:{k:'take',ally:1,n:'A Homeland North of the Ohio',d:'With your allies, hold Prophetstown, Fort Wayne, Vincennes, Greenville and Detroit.',t:['prophetstown','ftwayne','vincennes','greenville','detroit']},
 miami:{k:'take',n:'The Wabash and the Maumee',d:'Hold Kekionga, Fort Wayne, Prophetstown, Vincennes and Fort Harrison.',t:['kekionga','ftwayne','prophetstown','vincennes','ftharrison']},
 lenape:{k:'keep',n:'A Home That Lasts',d:'Still hold Moraviantown, Anderson\'s Town, Muncie Town, White River and Goshen in 1900.',t:['moraviantown','andersontown','muncietown','whiteriver','goshen']},
 wyandot:{k:'take',n:'The Council Fire Rekindled',d:'Hold Brownstown, Upper Sandusky, Lower Sandusky, Detroit and Frenchtown.',t:['brownstown','uppersandusky','ftstephenson','detroit','frenchtown']},
 odawa:{k:'take',n:'The Straits',d:'Hold L\'Arbre Croche, Grand Traverse, Manistee and Mackinac.',t:['arbrecroche','grandtraverse','manistee','mackinac']},
 ojibwe:{k:'keep',n:'The Upper Lakes',d:'Still hold Saginaw, La Pointe, L\'Anse and Michipicoten, and take Sault Ste. Marie, by 1900.',t:['saginaw','lapointe','lanse','michipicoten','sault']},
 miss:{k:'keep',n:'The North Shore',d:'Still hold the Credit, Saugeen, Rice Lake, Lake Simcoe and the Huron Tract in 1900.',t:['credit','saugeen','ricelake','simcoe','huron_tract']},
 pota:{k:'take',n:'Between the Lakes and the Prairie',d:'Hold Chicagou, St. Joseph, Milwaukee, the Kankakee and Peoria.',t:['fortdearborn','stjoseph','milwaukee','kankakee','peoria']},
 sauk:{k:'take',n:'The Rock River Forever',d:'Hold Saukenuk, the Rock River, Prairie du Chien and St. Louis.',t:['saukenuk','rockriver','prairie','stlouis']},
 six:{k:'keep',n:'The Longhouse Endures',d:'Still hold the Grand River, Onondaga, Oneida, Buffalo Creek, Allegany and Tyendinaga in 1900.',t:['grandriver','onondaga','oneida','buffalocreek','allegany','tyendinaga']},
 cherokee:{k:'keep',n:'The Cherokee Nation',d:'Still hold Chota, Oostanaula, Wills Town, Etowah and Qualla Town in 1900.',t:['chota','oostanaula','willstown','etowah','quallatown']},
 chickasaw:{k:'keep',n:'The Chickasaw Bluffs',d:'Still hold the Chickasaw towns, Colbert\'s, Fort Pickering, Tombigbee and the Hatchie in 1900.',t:['chickasaw','colbert','memphis','tombigbee','hatchie']},
 spain:{k:'keep',n:'Hold Louisiana',d:'Still hold St. Louis, New Madrid, Ste. Genevieve and Arkansas Post in 1900.',t:['stlouis','newmadrid','stegenevieve','arkpost']},
 csa:{k:'take',n:'Southern Independence',d:'Hold Richmond, Washington and Baltimore, or win recognition abroad by surviving four years of war with most of your towns.',t:['richmond','washington','baltimore'],recog:1},
 pat:{k:'take',n:'A Canadian Republic',d:'Hold Montreal, Quebec and Trois-Rivières.',t:['montreal','quebec','troisrivieres']},
 fen:{k:'any',n:'Canada Held Hostage',d:'Take and hold any one Canadian city: York, Kingston, Fort George, Prescott, Montreal or Quebec.',t:['york','kingston','ftgeorge','prescott','montreal','quebec']}};
const ordN=n=>{const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])};
const WAR12={
 us:{k:'take',ally:1,n:'Conquer Upper Canada',d:'With your Union partners, hold York, Kingston and Amherstburg.',t:['york','kingston','amherstburg']},
 ny:{k:'take',n:'Kingston and the St. Lawrence',d:'Take Kingston and Prescott and cut the Canadas in two.',t:['kingston','prescott']},
 pa:{k:'take',n:'Command of Lake Erie',d:'Take Amherstburg and Detroit.',t:['amherstburg','detroit']},
 ne:{k:'keep',n:'Keep New England Out of It',d:'Lose none of your towns before the peace.',t:'home'},
 car:{k:'keep',n:'Hold the South',d:'Lose none of your towns before the peace.',t:'home'},
 oh:{k:'take',n:'Retake Detroit',d:'Hold Detroit, Frenchtown and Amherstburg.',t:['detroit','frenchtown','amherstburg']},
 ky:{k:'take',n:'Remember the Raisin',d:'Take Amherstburg and Moraviantown on the Thames.',t:['amherstburg','moraviantown']},
 mo:{k:'take',n:'The Upper Mississippi',d:'Take Prairie du Chien and Saukenuk.',t:['prairie','saukenuk']},
 gb:{k:'keep',ally:1,n:'Keep Canada',d:'At the peace, the Crown still holds York, Kingston, Fort George, Montreal and Quebec.',t:['york','kingston','ftgeorge','montreal','quebec']},
 lc:{k:'keep',n:'Hold the St. Lawrence',d:'At the peace you still hold Montreal, Quebec and Châteauguay.',t:['montreal','quebec','chateauguay']},
 mar:{k:'take',n:'Occupy Maine',d:'Take Castine and Eastport, as the British did in 1814.',t:['castine','eastport']},
 conf:{k:'take',ally:1,n:'Push Back to the Ohio',d:'With your allies, hold Vincennes, Fort Wayne and Prophetstown.',t:['vincennes','ftwayne','prophetstown']}};
/* later starts: the old aims of these three are already in their hands in 1837, so they look across the border instead */
const AIMS_LATE={us:{k:'take',ally:1,n:'The Northern Question',d:'With your Union partners, hold Washington, Richmond, Baltimore and Detroit, and take Kingston and Montreal.',t:['washington','richmond','baltimore','detroit','kingston','montreal']},
 oh:{k:'take',n:'The Lakes Frontier',d:'Hold Cincinnati, Cleveland and Detroit, and take Amherstburg, Moraviantown and Oxford in Upper Canada.',t:['cincinnati','cleveland','detroit','amherstburg','moraviantown','oxford']},
 mo:{k:'take',n:'The Upper Mississippi',d:'Hold St. Louis and Prairie du Chien, and take Fort Dearborn, Milwaukee and La Pointe.',t:['stlouis','prairie','fortdearborn','milwaukee','lapointe']}};
/* the Union's old aim stays for 1861, where secession takes Richmond away and it must be won back; Ohio and Missouri hold theirs from 1837 on */
const aimLate=f=>!!st&&st.mode==='century'&&(f==='us'?st.skey!=='1861':+(st.skey||1800)>=1837);
const aimOf=f=>st&&st.mode!=='war'&&AIMS_LATE[f]&&aimLate(f)?AIMS_LATE[f]:st&&st.mode==='war'?(WAR12[f]||(F[f]&&F[f].troops==='ind'?{k:'keep',n:'Hold Your Homeland',d:'At the peace you still hold every town you held when the war began.',t:'home'}:null)):AIMS[f];
const MILES=[[1840,.4,'Well begun'],[1870,.6,'The aim within reach']];
const HOLD_FOR={richmond:4};/* a capital must be held this many turns before it counts, while its nation is still in the field */
const heldFor=id=>st.turn-((st.ht&&st.ht[id])??-99);
const capWait=(id,owner)=>HOLD_FOR[id]&&owner!=='csa'&&alive('csa')&&heldFor(id)<HOLD_FOR[id]?HOLD_FOR[id]-heldFor(id):0;
function aimProg(f){const A=aimOf(f);if(!A)return null;const ok0=id=>SI[id]&&(A.ally?allied(st.own[id],f):st.own[id]===f),ok=id=>ok0(id)&&!capWait(id,st.own[id]);const t=(A.t==='home'?Object.keys(st.home||{}).filter(id=>st.home[id]===f):A.t).filter(id=>SI[id]);const have=t.filter(ok);const wait=t.filter(id=>ok0(id)&&capWait(id,st.own[id]));return{A,t,have,wait,done:t.length>0&&(A.k==='any'?have.length>0:have.length===t.length)}}
function checkAims(){st.aims=st.aims||{};st.ms=st.ms||{};
 if(st.mode==='century'){/* the Confederacy: recognition by surviving */if(alive('csa')&&D.S.some(s=>st.own[s.id]==='csa')){const n=D.S.filter(s=>st.own[s.id]==='csa').length;if(!st.csa0)st.csa0={y:st.year,n};else if(!st.aims.csa&&st.year-st.csa0.y>=4&&n>=st.csa0.n*.8){st.aims.csa=st.year;say('Britain and France recognise the Confederate States.','csa');tpAdd('Britain and France recognise the Confederate States',true);if(st.player==='csa'&&!st.done&&!st.scn){st.done={win:true,msg:`Recognised abroad in ${st.year}: the Confederate States have won their independence.`};save();const dn=st.done;setTimeout(()=>showEnding(true,dn.msg,'Southern independence').then(()=>{dn.ack=1;save()}),400)}}}
  /* milestones along the way */for(const[yr,fr,nm]of MILES){if(st.year<yr||st.ms[yr])continue;if(yr<=((D.START[st.skey]||{}).year||1800)){st.ms[yr]={};continue}/* a milestone from before this campaign began is not counted */st.ms[yr]={};for(const f in F){if(!alive(f)||f==='free'||!AIMS[f])continue;const p=aimProg(f),ok=p.A.k==='keep'?p.done:p.A.k==='any'?p.done:p.have.length>=Math.ceil(p.t.length*fr);st.ms[yr][f]=ok?1:0;if(ok)st.fac[f].gold+=400;
    if(f===st.player)say(ok?`Milestone ${yr}, ${nm}: met. Your standing rises and the treasury gains 400 gold.`:`Milestone ${yr}, ${nm}: missed. ${p.have.length} of ${p.t.length} towns of your aim held.`,f)}}}
 if(!st.aim0){st.aim0={};for(const f in F){const p=alive(f)&&aimProg(f);if(p&&p.done)st.aim0[f]=1}}
 for(const f in F){if(!alive(f)||st.aims[f]||(st.mode==='century'&&st.year<1803))continue;const p=aimProg(f);if(p&&!p.done&&st.aim0[f])delete st.aim0[f];if(!p||!(p.A.k==='take'||p.A.k==='any')||!p.done||st.aim0[f])continue;st.aims[f]=st.year;
  say(`The ${F[f].short} achieve their great aim: ${p.A.n}.`,f);
  if(f===st.player||allied(f,st.player))tpAdd(`The ${F[f].short} achieve their great aim: ${p.A.n}`,true);
  if(f===st.player&&!st.done&&!st.scn){st.done={win:true,msg:`${p.A.n}, achieved in ${st.year}. A decisive victory for ${F[f].name}. You can carry on the century from here: the rest of the world goes on.`};save();const dn=st.done;setTimeout(()=>showEnding(true,dn.msg,p.A.n).then(()=>{dn.ack=1;save()}),400)}}}
const aimBonus=f=>{if(!aimOf(f))return 0;const ms=Object.values(st.ms||{}).reduce((t,m)=>t+(m[f]?25:0),0);if(st.aims&&st.aims[f])return 80+ms;const p=aimProg(f);return ms+(p.A.k==='keep'&&p.done?60:Math.round(30*p.have.length/Math.max(1,p.t.length)))};
function showNation(){st.guide=st.guide||{};st.guide.nation=1;tutMark('nat');const f=st.player,N=NAT[f],p=aimProg(f),rank=Object.keys(F).filter(x=>alive(x)&&x!=='free').map(x=>[x,score(x)]).sort((a,b)=>b[1]-a[1]).slice(0,10),me=rank.findIndex(r=>r[0]===f);
 ov.hidden=false;ov.innerHTML=`<div class="mbox" style="width:min(720px,100%);max-height:calc(100% - 20px);overflow:auto"><h2>${esc(F[f].name)}</h2>
 ${N?`<h3>${esc(N.n)}</h3><p>${esc(N.d)}</p>${(SG=>`<p><b>Signature troops: ${esc(SG.n)}.</b> ${esc(SG.d)} They replace your ${esc(U[SG.t]?U[SG.t].n.toLowerCase():SG.t)} and fight ${Math.round((SG.p-1)*100)}% better.</p>`)(sigOf(f)||N.sig)}`:''}
 ${politicsHTML(f)}
 ${typeof houseHTML==='function'?houseHTML(f)+infHTML(f):''}
 ${p?`<h3>Great aim: ${esc(p.A.n)}</h3><p>${esc(p.A.d)} ${p.A.k==='take'||p.A.k==='any'?'Hold them at the end of a season and the war is won outright.':st.mode==='war'?'Hold them all when peace is signed to win.':'Hold them all when the century ends to win, whatever your rank.'}</p>
  <div style="display:flex;flex-wrap:wrap;gap:6px">${p.t.length>12?`<span class="mut">${p.have.length} of ${p.t.length} held:</span>`:''}${p.t.slice(0,12).map(id=>`<span style="padding:3px 9px;border-radius:12px;border:1px solid #5a5040;background:${p.have.includes(id)?'#2f4a2a':'#3a2d24'}">${p.have.includes(id)?'✓':'○'} ${esc(SI[id].n)}${p.wait&&p.wait.includes(id)?` <span class="mut">(held ${heldFor(id)} of ${HOLD_FOR[id]} seasons)</span>`:''}${!p.have.includes(id)&&!(p.wait&&p.wait.includes(id))&&st.own[id]?` <span class="mut">(${esc(F[st.own[id]].short)})</span>`:''}</span>`).join('')}</div>
  ${st.aims&&st.aims[f]?`<p style="color:#9cc48a">Achieved in ${st.aims[f]}.</p>`:''}${st.mode==='century'?`<p class="mut" style="margin-top:8px">Milestones: ${MILES.map(([yr,fr,nm])=>`${yr}, ${nm.toLowerCase()} (${p.A.k==='take'?Math.ceil(p.t.length*fr)+' of '+p.t.length+' towns':'all towns held'})${st.ms&&st.ms[yr]?(st.ms[yr][f]?' ✓ met':' ✗ missed'):''}`).join('; ')}. Each one met brings 400 gold and raises your standing.</p>`:''}`:''}
 <h3>How the century is won</h3><p class="mut">Achieve your great aim for a decisive victory. Otherwise the century ends in 1900, and you win if you have met your aim or stand first in the standings. Standings count regions, research, treasury and armies, with a bonus for progress towards each nation's aim, so a small nation that holds its ground can rank above a large one that does not.</p>
 ${st.mode==='century'?`<h3>Standings</h3><ol style="margin:0;padding-left:20px">${rank.map(([x,s])=>`<li${x===f?' style="font-weight:700"':''}>${esc(F[x].name)} · ${s}${st.aims&&st.aims[x]?' · aim achieved':''}</li>`).join('')}</ol>${me<0?'':`<p class="mut">You stand ${ordN(me+1)}.</p>`}`:`<h3>This war</h3><p class="mut">The war ends with peace at Ghent in 1815: you win if your side holds more regions than when it began, or sooner by taking or holding the key cities.</p>`}
 <div class="pick" style="margin-top:12px">${(st.hist||[]).length>1?'<button data-k="hist">How it unfolded: replay the map so far</button>':''}<button data-k="close">Close</button></div></div>`;
 ov.querySelector('[data-k="close"]').onclick=()=>{ov.hidden=true;ov.innerHTML='';panel()};{const h=ov.querySelector('[data-k="hist"]');if(h)h.onclick=showHistory}}
/* ---------- the guide: a first-turns checklist, then an advisor who points at the next decision ---------- */
const GUIDE=[['res','Choose something to research','Research makes your troops, towns and ships better. Open Research and pick one.'],
 ['build','Build or upgrade in a town','Click one of your towns, then Buildings and taxes: queue buildings, set the tax rate, and see what makes the town grow.'],
 ['train','Train a unit','In the same town panel, train troops. They join an army there in a season or two.'],
 ['march','March an army','Click an army, then click a town or any open ground. The shaded area is how far it reaches this season. Keep it within reach of friendly towns, or it will go hungry.'],
 ['nation','Look at your great aim','The Nation button shows what victory means for you and how close you are.'],
 ['end','End the season','When you are ready, end the season. Everyone else moves, battles are fought, and the year turns.']];
const guideOff=()=>{try{return localStorage.getItem('gl_guide_off')==='1'}catch(e){return false}};
function guideDone(k){const pl=st.player,g=st.guide||{};if(g[k])return true;
 if(k==='res')return!!st.fac[pl].res||st.fac[pl].tech.length>(st.tech0||0);if(k==='build')return st.bq.some(q=>q.f===pl);if(k==='train')return st.train.some(q=>q.f===pl);if(k==='end')return st.turn>1;return false}
function advice(){fogUpdate();const prevV=AIV;AIV=fogOn()?fogVis:null;try{return advice0()}finally{AIV=prevV}}
function advice0(){const pl=st.player,g=st.fac[pl],out=[],mine=D.S.filter(s=>st.own[s.id]===pl),add=(p,t,act)=>out.push({p,t,act});
 if(!g.res&&D.TECH.some(t=>techOpen(pl,t)))add(9,'Nothing is being researched. Choose a technology.',()=>showResearch());
 for(const s of mine){if(st.siege[s.id])add(10,`${s.n} is under siege. Relieve it or it will starve.`,()=>selectS(s.id))}
 {const thr=[];for(const s of mine){const th=threatTo(pl,s.id);if(!th||st.siege[s.id])continue;const have=garPow(s.id)+st.armies.filter(b=>b.f===pl&&b.at===s.id).reduce((t,b)=>t+powerA(b),0);if(have<th*.8)thr.push(s)}thr.sort((a,b)=>(b.t||0)-(a.t||0));
  if(thr.length)add(8,thr.length===1?`An enemy army is close to ${thr[0].n}, and its defenders are outnumbered.`:`Enemy armies outnumber the defenders of ${thr.slice(0,3).map(s=>s.n).join(', ')}${thr.length>3?` and ${thr.length-3} more`:''}.`,()=>selectS(thr[0].id))}
 for(const a of st.armies.filter(a=>a.f===pl)){const sp=supplyOf(a);if(sp.k==='cut')add(st.season>=2?8:6,`${a.n}'s army is out of supply at ${SI[a.at].n}${st.season===2?' and winter is coming':''}. Pull it back toward a friendly town.`,()=>selectA(a));if(gen(a).w)continue}
 for(const s of mine){const u=unr(s.id);if(u>=65&&!st.armies.some(a=>a.f===pl&&a.at===s.id))add(7,`${s.n} is close to revolt (unrest ${u}). Station an army there.`,()=>selectS(s.id))}
 for(const s of mine){const b=blockBy(s.id);if(b){add(4,`The ${F[b.by].short} squadron is blockading your ports on ${theL(b.l)}. Warships would break it.`,()=>selectS(s.id));break}}
 /* new troops unlocked */st.seenU=st.seenU||{};
 const shown=new Set();for(const s of mine){for(const o of trainable(pl,s)){if(o.why)continue;if(st.seenU[o.t]==null)st.seenU[o.t]=st.turn<=1?1:st.turn+3;const v=st.seenU[o.t];if(v===1||st.turn>=v||shown.has(o.t))continue;shown.add(o.t);const sg=sigOf(pl),nm=sg&&sg.t===o.t?sg.n:U[o.t].n;add(6,`${s.n} can train ${nm} now.`,()=>{st.seenU[o.t]=1;selectS(s.id)})}}
 /* money in the bank and nothing building */
 if(g.gold>=350&&!st.bq.some(q=>q.f===pl)){let best=null,bv=0;for(const s of mine)for(const b of['mkt','farm','bar','wks','church','road']){if(canBuild(pl,s.id,b))continue;const v=(b==='mkt'?3:b==='farm'?2.2:b==='bar'?1.6:b==='church'&&unr(s.id)>=15?3:1.4)*(1+(s.t||0)*.4);if(v>bv){bv=v;best=[s,b]}}
  if(best)add(5,`You have ${g.gold} gold. ${bName(pl,best[1],qLv(best[0].id,best[1])+1,best[0].id)} at ${best[0].n} would pay for itself.`,()=>selectS(best[0].id))}
 if(g.gold>=500&&!st.train.some(q=>q.f===pl)&&atWar(pl)){const s=mine.find(s=>trainable(pl,s).some(o=>!o.why));if(s)add(5,`At war with ${g.gold} gold and no one in training. ${s.n} can raise troops.`,()=>selectS(s.id))}
 if(ww(pl)>=60&&atWar(pl))add(6,`Your people are weary of war (${ww(pl)}): income is down and the towns are restless. Peace would let them recover.`,()=>showNation());
 if(!worksOf(pl).length){const cn=CANALS.find(c=>!whyNoCanal(pl,c)&&g.gold>=c.c+150);if(cn)add(4,`You hold the whole route of the ${cn.n}. Digging it would bring trade to ${cn.p.length} towns.`,()=>selectS(cn.p.find(id=>st.own[id]===pl)));
  else if(has(pl,'railways')){let best=null,bv=0;for(let r=0;r<D.R.length;r++){const R=D.R[r];if(st.own[R.a]!==pl||st.own[R.b]!==pl||whyNoRail(pl,r)||g.gold<railCost(r)+200)continue;const v=SI[R.a].t+SI[R.b].t-R.mi/200;if(v>bv){bv=v;best=r}}if(best!=null)add(4,`A railway from ${SI[D.R[best].a].n} to ${SI[D.R[best].b].n} would speed your armies and bring trade (${railCost(best)} gold).`,()=>selectS(D.R[best].a))}}
 for(const s of mine){if(bmax(s,'hall')&&!canBuild(pl,s.id,'hall')){const ty=STYPE(s);add(4,`${s.n} has people enough to become a ${LVN[ty][lvOf(s.id)].toLowerCase()}: build its ${bName(pl,'hall',qLv(s.id,'hall')+1,s.id).toLowerCase()}.`,()=>openSettle(s.id));break}}
 const ap=aimProg(pl);if(ap&&ap.A.k!=='keep'&&!ap.done&&st.mode==='century'){const miss=ap.t.filter(id=>!ap.have.includes(id));if(miss.length)add(2,`Great aim, ${ap.A.n}: ${ap.have.length} of ${ap.t.length} held. Still needed: ${miss.slice(0,3).map(id=>SI[id].n).join(', ')}${miss.length>3?'…':''}.`,()=>showNation())}
 agAdvice(add);
 /* the newer systems: sickness, trade goods, equipment, mercenaries, reputation */
 for(const s of mine)if(sickT(s.id)&&!(st.quarT&&st.quarT[s.id])){add(7,`Cholera at ${s.n}. Close the roads into it to stop it spreading, at the cost of its trade.`,()=>selectS(s.id));break}
 {const a=st.armies.find(b=>b.f===pl&&b.sick&&!hasF(b,'surgeon'));if(a)add(6,`Sickness is thinning ${a.n}'s army. Keep it out of sick towns; a surgeon on the staff would halve the deaths.`,()=>selectA(a))}
 {const idle=agOf(pl).find(g=>g.t==='trd'&&!g.fld&&st.own[g.at]===pl&&!goodOf(g.at)&&!(g.path&&g.path.length));if(idle){const gs=mine.filter(s=>goodOf(s.id)&&!agHere(s.id).some(x=>x.t==='trd'&&x.f===pl)).sort((a,b)=>goodV(goodOf(b.id))-goodV(goodOf(a.id)));if(gs[0])add(4,`${agTitle(idle)} is idle. The ${GOODS[goodOf(gs[0].id)].n.toLowerCase()} at ${gs[0].n} would bring in about ${Math.round(goodV(goodOf(gs[0].id))*.7)} gold a season.`,()=>focusAg(idle))}}
 {const shop=mine.find(s=>bl(s.id,'wks')>=2&&!st.siege[s.id]);if(shop){const a=st.armies.find(b=>b.f===pl&&b.at!==shop.id&&b.u.some(u=>eqKind(u.t)==='foot'&&!(u.eq||[]).includes('musk'))&&!st.armies.some(x=>hostile(x.f,pl)&&ADJ[b.at].some(e=>e.to===x.at)));if(a)add(3,`The ironworks at ${shop.n} can issue better muskets. Rest ${a.n}'s infantry there for a season.`,()=>selectS(shop.id))}}
 if(atWar(pl)&&g.gold>500){const a=st.armies.find(b=>b.f===pl&&b.u.length<11&&mercsAt(b).some(o=>o.left>0&&o.c<g.gold-200));if(a){const o=mercsAt(a).find(o=>o.left>0);add(3,`${o.n} can be hired at ${SI[a.at].n} for ${o.c} gold, and would join ${a.n}'s army at once.`,()=>selectA(a))}}
 if(infOf(pl)>=4)add(5,`Your name is ${infName(pl).toLowerCase()} after the towns your armies have sacked. Enemies are slower to make peace until it fades.`,()=>showNation());
 return out.sort((a,b)=>b.p-a.p).slice(0,5)}
let advActs=[];
/* the advisor who speaks in the corner, as in Medieval II: a secretary of state, a governor's secretary, or an elder of the council */
const advisorTitle=f=>F[f].troops==='ind'?'An elder of the council':BLOC(f)==='crown'||['gb','lc','mar'].includes(f)?"The governor's secretary":'Your secretary of state';
const advisorName=f=>'advisor|'+f;
let advTexts=[];
function advisorHTML(){if(!st)return'';const pl=st.player;advActs=[];let h='';
 if(!tutOn()&&!guideOff()&&!(st.guide&&st.guide.off)){const steps=GUIDE.map(([k,t,d])=>({k,t,d,ok:guideDone(k)}));if(steps.some(s=>!s.ok)){const nx=steps.find(s=>!s.ok);
  h+=`<div class="guide"><div style="display:flex;justify-content:space-between;align-items:center"><b>Getting started</b><button class="lk" data-gd="off">Hide</button></div>${steps.map(s=>`<div class="gstep${s.ok?' ok':''}${s===nx?' nx':''}">${s.ok?'✓':'○'} ${esc(s.t)}</div>`).join('')}<p class="mut" style="font-size:12px;margin:4px 0 0">${esc(nx.d)}</p></div>`}}
 if(typeof misHTML==='function')h+=misHTML()+ctaHTML();
 const adv=advice();advTexts=adv.map(a=>a.t);if(adv.length){const items=adv.map((a,i)=>{advActs[i]=a.act;return`<button class="adv" data-adv="${i}">${esc(a.t)}</button>`}).join('');
  h+=window.TW?`<div class="advbox"><div class="advp">${portrait(advisorName(pl),pl,74,st.year)}<span>${esc(advisorTitle(pl))}</span><button class="advhear" data-advhear title="Hear your advisor read this aloud">Hear</button></div><div class="advs">${items}</div></div>`:`<h3 style="margin-top:6px">Advisor</h3>${items}`}
 return h}
function wireAdvisor(RP){{const hb=RP.querySelector('[data-advhear]');if(hb)hb.onclick=e=>{e.stopPropagation();if(window.TW)TW.say((F[st.player].troops==='ind'?'Hear me. ':'If I may advise you. ')+advTexts.slice(0,4).join(' '),'buttery')}}RP.querySelectorAll('[data-adv]').forEach(b=>b.onclick=()=>{const f=advActs[+b.dataset.adv];if(f)f();panel()});const off=RP.querySelector('[data-gd="off"]');if(off)off.onclick=()=>{st.guide=st.guide||{};st.guide.off=1;save();panel()}}
const selectS=id=>{selS=id;sel=null;cam.x=POS[id][0];cam.y=POS[id][1];need=true;panel()},selectA=a=>{sel=a;selS=null;cam.x=POS[a.at][0];cam.y=POS[a.at][1];need=true;panel()};
/* ---------- playtest notes: what a tester did, so balance can be judged from real play ---------- */
function ptLog(k,o){if(!st)return;const p=st.pt=st.pt||{ev:[],t0:Date.now(),play:0,last:Date.now()};p.ev.push({turn:st.turn,y:st.year,k,...o});if(p.ev.length>500)p.ev.splice(0,p.ev.length-500)}
function ptTick(){if(!st)return;const p=st.pt=st.pt||{ev:[],t0:Date.now(),play:0,last:Date.now()},now=Date.now();p.play+=Math.min(600000,now-(p.last||now));p.last=now}
addEventListener('error',e=>{try{if(st)ptLog('error',{m:String(e.message||e).slice(0,200),src:String(e.filename||'').split('/').pop()+':'+e.lineno})}catch(_){}});
function ptReport(){const p=st.pt||{ev:[]},E=p.ev,pl=st.player,cnt=k=>E.filter(e=>e.k===k);const bat=cnt('battle'),res=cnt('result');
 const by=ch=>bat.filter(b=>b.choice===ch).length,rw=f=>{const r=res.filter(f);return r.length?`${r.filter(x=>x.win).length} of ${r.length} won`:'none'};
 const ap=aimProg(pl),c=countProv();const lines=[`GREAT LAKES 1800-1900: PLAYTEST NOTES`,`Saved ${new Date().toLocaleString()}`,``,
  `Faction: ${F[pl].name} (${pl}) · ${st.mode==='war'?'War of 1812':'Century campaign'} · difficulty ${['easy','normal','hard'][dif()]}`,
  `Reached: ${st.mode==='war'?SEAS[st.season]+' ':''}${st.year}, turn ${st.turn} · about ${Math.round((p.play||0)/60000)} minutes of play`,
  `Regions: ${c[pl]||0} now, ${st.start[pl]||0} at the start · treasury ${st.fac[pl].gold} · ${st.fac[pl].tech.length} technologies`,
  ap?`Aim: ${ap.A.n}, ${ap.have.length} of ${ap.t.length}${st.aims&&st.aims[pl]?', achieved in '+st.aims[pl]:''}`:'',
  ``,`BATTLES`,`Choices: fought in 3D ${by('field')}, auto-resolved ${by('auto')}, called off ${by('withdraw')}, fell back ${by('fallback')}`,
  `Results: fought ${rw(r=>r.how==='field')}; auto-resolved ${rw(r=>r.how==='auto')}; attacking ${rw(r=>r.att)}; defending ${rw(r=>!r.att)}`,
  `Odds taken when attacking (your strength ÷ theirs): ${bat.filter(b=>b.att).map(b=>b.odds).join(', ')||'none'}`,
  `Naval: ${cnt('naval').map(n=>n.choice).join(', ')||'none'}`,
  ``,`ERRORS`,...(cnt('error').length?cnt('error').map(e=>`turn ${e.turn}: ${e.m} (${e.src})`):['none recorded']),
  ``,`TIMELINE (last 60 events)`,...E.slice(-60).map(e=>`t${e.turn} ${e.y} ${e.k} ${Object.entries(e).filter(([k])=>!['turn','y','k'].includes(k)).map(([k,v])=>k+'='+v).join(' ')}`)];
 return lines.filter(x=>x!==undefined).join('\n')}
function ptDownload(){const blob=new Blob([ptReport()],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`playtest-${st.player}-${st.year}.txt`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
/* ---------- saved games: named slots in the browser, and save files to keep anywhere ---------- */
const NSLOT=10,slotKey=i=>'gl_slot_'+i;
function slotInfo(i){try{const s=JSON.parse(localStorage.getItem(slotKey(i))||'null');return s&&s.st?s:null}catch(e){return null}}
const GONE={queenston:'ftgeorge',lewiston:'ftniagara'};/* towns folded into a neighbour when the Niagara regions were enlarged */
function regone(o){if(typeof o==='string')return GONE[o]||o;if(Array.isArray(o))return o.map(regone);if(o&&typeof o==='object'){for(const k of Object.keys(o)){if(GONE[k]){delete o[k];continue}o[k]=regone(o[k])}}return o}
function migrate(s){/* bring an older save up to date */s=regone(s);st=s;if(!st.skey||!D.START[st.skey])st.skey=st.mode==='century'?'1800':'1812';refresh();seedRails();if(!st.hist){st.hist=[];histRec()}if(!st.fog){st.fog={exp:{},mem:{}}}fogKey='';if(!st.ships)initShips();if(!st.home){st.home={...st.own};st.unrest={};st.hy={}}settleMigrate();markSig();return st}
function sumOf(s){const f=s.player;return`${(s.fn&&s.fn[f]&&s.fn[f].name)||(F[f]&&F[f].name0)||f} · ${s.mode==='war'?SEAS[s.season]+' '+s.year:s.year} · turn ${s.turn}`}
function loadState(s,from){if(!s||s.v!==3||!s.own||!s.fac){alert0('That file is not a saved game from this campaign.');return false}migrate(JSON.parse(JSON.stringify(s)));save();ov.hidden=true;ov.innerHTML='';dirtyOver=true;sel=null;selS=null;focusStart();panel();say(`Game loaded${from?' from '+from:''}.`,st.player);return true}
function dlJSON(name,obj){/* inside Claude the download goes through the page's downloads permission; elsewhere a plain link */const txt=JSON.stringify(obj);(async()=>{try{const d=window.claude&&claude.use?await claude.use('downloads'):null;if(d){await d.save({filename:name,data:txt});return}}catch(e){if(/declin|cancel|denied|abort/i.test(String(e&&(e.code||e.message))))return}dlJSON0(name,obj)})()}
function dlJSON0(name,obj){const blob=new Blob([JSON.stringify(obj)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
const BK_KEYS=()=>[...Array.from({length:NSLOT},(_,i)=>slotKey(i+1)),'gl1812_grand','gl1812_campaign2','gl1812_save'];
function backupAll(){const keys={};for(const k of BK_KEYS()){const v=localStorage.getItem(k);if(v!=null)keys[k]=v}const n=Object.keys(keys).length;if(!n)return 0;const d=new Date();dlJSON(`great-lakes-all-saves-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`,{game:'great-lakes-backup',saved:d.toISOString(),keys});try{localStorage.setItem('gl_bk_when',String(Date.now()))}catch(e){}if(st)st.bkY=st.year;return n}
function restoreAll(o){let n=0;for(const[k,v]of Object.entries(o.keys||{})){if(!BK_KEYS().includes(k)||typeof v!=='string')continue;try{localStorage.setItem(k,v);n++}catch(e){return-1}}return n}
/* ask the browser not to clear the saves when space runs short */
function keepSaves(){try{if(navigator.storage&&navigator.storage.persist&&!keepSaves.done){keepSaves.done=1;navigator.storage.persisted().then(p=>{if(!p)navigator.storage.persist()}).catch(()=>{})}}catch(e){}}
/* every few years of the game, suggest keeping a copy outside the browser */
async function backupNudge(){if(window.CAMP_AUTO||st.mode!=='century'||st.done&&!st.done.ack)return;if(localStorage.getItem('gl_nobk')==='1')return;
 if(st.bkY==null){st.bkY=st.year;return}if(st.year-st.bkY<5)return;st.bkY=st.year;
 const k=await ask('Keep a copy of your campaign',`<p>Your saves live in this browser. Clearing its history or site data would wipe them. A save file on your computer keeps the campaign safe, and you can load it here or on another computer.</p>`,[['dl','Download a save file now',''],['all','Download all my saves','Every slot, in one file.'],['later','Not now','I will ask again in five years of the game.'],['never','Stop asking','']]);
 if(k==='dl'){dlJSON(`great-lakes-${st.player}-${st.year}.json`,{game:'great-lakes',saved:new Date().toISOString(),st});say('Save file downloaded.',st.player)}else if(k==='all'){backupAll();say('All your saves were downloaded in one file.',st.player)}else if(k==='never'){try{localStorage.setItem('gl_nobk','1')}catch(e){}}}
function confirmRestore(o,fromStart){const ks=Object.keys(o.keys||{}).filter(k=>BK_KEYS().includes(k)),n=ks.filter(k=>k.startsWith('gl_slot_')).length,when=o.saved?new Date(o.saved).toLocaleDateString():'an earlier date';
 ov.innerHTML=`<div class="mbox" style="width:min(520px,100%)"><h2>Restore all saves?</h2><p>This file was made on ${esc(when)} and holds ${n} saved campaign${n===1?'':'s'}${ks.includes('gl1812_grand')?', the latest autosave':''}${ks.includes('gl1812_campaign2')?', a War of 1812 battle campaign':''}${ks.includes('gl1812_save')?' and a saved battle':''}.</p><p class="mut">Restoring replaces whatever is in those slots in this browser now. Slots the file does not hold are left alone.</p><div class="pick"><button data-k="yes">Restore these saves</button><button data-k="no">Cancel</button></div></div>`;
 ov.querySelector('[data-k="no"]').onclick=()=>showSaves(fromStart);ov.querySelector('[data-k="yes"]').onclick=()=>{const r=restoreAll(o);showSaves(fromStart);const m=ov.querySelector('#svmsg');if(m)m.textContent=r<0?'The browser ran out of room partway through. Some saves were restored.':`Restored ${r} save${r===1?'':'s'}.`}}
function alert0(t){const p=ov.querySelector('#svmsg');if(p){p.textContent=t;p.style.color='#e08a6a'}}
function showSaves(fromStart){ov.hidden=false;const rows=[];for(let i=1;i<=NSLOT;i++){const s=slotInfo(i);rows.push(`<div class="slot"><div><b>${s?esc(s.name):'Empty slot '+i}</b><div class="mut" style="font-size:12px">${s?esc(sumOf(s.st))+' · saved '+esc(new Date(s.when).toLocaleString()):''}</div></div><div class="sb">
  ${st&&!fromStart?`<button class="ab" data-sv="${i}">Save here</button>`:''}${s?`<button class="ab" data-ld="${i}">Load</button><button class="ab" data-del="${i}">Delete</button>`:''}</div></div>`)}
 ov.innerHTML=`<div class="mbox ppr" style="width:min(720px,100%)"><h2>Saved games</h2>
 <p class="mut">The game also saves itself at the end of every season. Slots are kept in this browser; a save file keeps your campaign safe anywhere, and lets you carry it to another computer.</p>
 ${st&&!fromStart?`<label style="display:block;margin:8px 0 4px;font-size:13px">Name for a new save <input id="svname" maxlength="40" style="width:100%;padding:7px 8px" value="${esc(sumOf(st))}"></label>`:''}
 ${rows.join('')}
 ${cloudSection(fromStart)}
 <div class="grid2" style="margin-top:10px">${st&&!fromStart?'<button class="ab" data-k="dl">Download a save file</button>':''}<button class="ab" data-k="all">Download all saves</button><button class="ab" data-k="ul">Load a save file…</button>${st&&!fromStart?'<button class="ab" data-k="pt">Download playtest notes</button>':''}</div>
 <p class="mut" style="font-size:12px;margin:8px 0 0">${(()=>{const w=+localStorage.getItem('gl_bk_when')||0;return w?`You last downloaded all your saves on ${esc(new Date(w).toLocaleDateString())}.`:'Clearing this browser\'s history or site data would wipe these saves. Download all saves now and then to keep a copy.'})()} A file of all saves can be loaded here with Load a save file.</p><input type="file" id="svfile" accept=".json,application/json" hidden>
 <p id="svmsg" class="mut" style="min-height:1.2em"></p><div class="pick"><button data-k="close">Close</button></div></div>`;
 const msg=t=>{const p=ov.querySelector('#svmsg');p.textContent=t;p.style.color=''};
 ov.querySelectorAll('[data-sv]').forEach(b=>b.onclick=()=>{const i=+b.dataset.sv,nm=(ov.querySelector('#svname').value||sumOf(st)).slice(0,40);try{localStorage.setItem(slotKey(i),JSON.stringify({name:nm,when:Date.now(),st}));showSaves(fromStart);msg(`Saved to slot ${i}.`)}catch(e){msg('The browser has no room for another save. Download a save file instead.')}});
 ov.querySelectorAll('[data-ld]').forEach(b=>b.onclick=()=>{const s=slotInfo(+b.dataset.ld);if(s)loadState(s.st,s.name)});
 ov.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(b.dataset.ok){localStorage.removeItem(slotKey(+b.dataset.del));showSaves(fromStart)}else{b.dataset.ok=1;b.textContent='Click again to delete'}});
 const dl=ov.querySelector('[data-k="dl"]');if(dl)dl.onclick=()=>{dlJSON(`great-lakes-${st.player}-${st.year}.json`,{game:'great-lakes',saved:new Date().toISOString(),st});if(st)st.bkY=st.year;msg('Save file downloaded.')};
 ov.querySelector('[data-k="all"]').onclick=()=>{const n=backupAll();if(!n){msg('There are no saves in this browser yet.');return}showSaves(fromStart);msg(`Downloaded ${n} save${n>1?'s':''} in one file.`)};
 const ptb=ov.querySelector('[data-k="pt"]');if(ptb)ptb.onclick=()=>{ptDownload();msg('Playtest notes downloaded: a short text file of your battles, choices and any errors, to send to the game\'s maker.')};
 const fi=ov.querySelector('#svfile');ov.querySelector('[data-k="ul"]').onclick=()=>fi.click();fi.onchange=()=>{const f=fi.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{let o;try{o=JSON.parse(r.result)}catch(e){alert0('That file could not be read as a saved game.');return}if(o&&o.game==='great-lakes-backup'){confirmRestore(o,fromStart);return}loadState(o.st||o,f.name)};r.readAsText(f)};
 ov.querySelector('[data-k="close"]').onclick=()=>{if(fromStart){startScreen();return}ov.hidden=true;ov.innerHTML='';panel()};cloudFill(fromStart)}/* ---------------- saves on your Claude account ----------------
When the game runs as a Claude artifact, it can keep saves on the player's own Claude account, private to them,
so a campaign started on the computer carries on from the phone. Each save is one document, gzipped: the latest
season's autosave and three named slots. Outside Claude (a plain web page, the test harness) none of this shows. */
let CLOUD=null,cloudBusy=false,cloudLast=0;
async function cloudInit(){if(CLOUD)return CLOUD.ok?CLOUD:null;CLOUD={ok:false};
 try{if(!window.claude||!window.claude.use)return null;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return null;
  const id=await user.id();if(!id)return null;CLOUD={ok:true,db,col:db.collection('data/users/'+id)};return CLOUD}catch(e){return null}}
const gz=async s=>{if(typeof CompressionStream!=='function')return{raw:s};const b=await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();let t='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return{gz:btoa(t)}};
const ungz=async d=>{if(d.raw)return d.raw;const bin=atob(d.gz),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text()};
const within=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
async function cloudPut(slot,name){const c=await cloudInit();if(!c||!st)return false;const body=await gz(JSON.stringify(st));const doc={name:String(name||sumOf(st)).slice(0,60),when:Date.now(),year:st.year,player:st.player,sum:sumOf(st),...body};
 if(JSON.stringify(doc).length>250000)return false;await within(c.col.doc(slot).set(doc),15000);return true}
async function cloudList(){const c=await cloudInit();if(!c)return null;const s=await within(c.col.get(),10000);const o={};for(const d of s.docs){const v=d.data();if(v&&(v.gz||v.raw))o[d.id]=v}return o}
async function cloudLoad(slot){const c=await cloudInit();if(!c)return null;const s=await within(c.col.doc(slot).get(),10000);if(!s.exists)return null;const v=s.data();return{name:v.name,st:JSON.parse(await ungz(v))}}
/* the season's autosave, sent quietly after the local one; one write at a time, never more than once a turn */
function cloudAutoSoon(){if(window.CAMP_AUTO||!st||cloudBusy||st.turn===cloudLast)return;try{if(localStorage.getItem('gl_cloud')==='0')return}catch(e){}cloudBusy=true;const t=st.turn;
 setTimeout(async()=>{try{if(await cloudPut('auto','Autosave: '+sumOf(st)))cloudLast=t}catch(e){}finally{cloudBusy=false}},1200)}
/* the account section of the Saves panel, filled in once the account answers */
function cloudSection(fromStart){return`<div id="svcloud" class="svcloud" hidden><h3 style="margin:12px 0 4px">On your Claude account</h3><p class="mut" style="font-size:13px;margin:0 0 6px">Private to you, and the same on every device where you open this game in Claude.</p><div id="svcl" class="mut">Looking…</div></div>`}
async function cloudFill(fromStart){const box=ov&&ov.querySelector('#svcloud');if(!box)return;const c=await cloudInit();if(!c)return;box.hidden=false;const list=ov.querySelector('#svcl');let o;
 try{o=await cloudList()}catch(e){list.textContent='Your account could not be reached just now. Your saves in this browser still work.';return}if(!ov.contains(box))return;
 const when=t=>new Date(t).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}),row=(k,lab)=>{const v=o[k];return`<div class="slot"><div><b>${v?esc(v.name):esc(lab)}</b><div class="mut" style="font-size:12px">${v?esc(v.sum||'')+' · saved '+esc(when(v.when)):'Empty'}</div></div><div style="display:flex;gap:6px">${v?`<button class="ab" data-cl="${k}">Load</button>`:''}${k!=='auto'&&st&&!fromStart?`<button class="ab" data-cs="${k}">Save here</button>`:''}</div></div>`};
 list.className='';list.innerHTML=row('auto','Latest autosave')+row('slot1','Account slot 1')+row('slot2','Account slot 2')+row('slot3','Account slot 3')+`<label class="mut" style="display:flex;gap:6px;align-items:center;font-size:13px;margin-top:6px"><input type="checkbox" id="clauto" ${(()=>{try{return localStorage.getItem('gl_cloud')!=='0'}catch(e){return true}})()?'checked':''}> Send the autosave to my account at the end of every season</label>`;
 list.querySelectorAll('[data-cl]').forEach(b=>b.onclick=async()=>{b.disabled=true;b.textContent='Loading…';try{const s=await cloudLoad(b.dataset.cl);if(s)loadState(s.st,s.name)}catch(e){b.textContent='Could not load';b.disabled=false}});
 list.querySelectorAll('[data-cs]').forEach(b=>b.onclick=async()=>{b.disabled=true;b.textContent='Saving…';const nm=(ov.querySelector('#svname')&&ov.querySelector('#svname').value)||sumOf(st);try{const ok=await cloudPut(b.dataset.cs,nm);if(ok)cloudFill(fromStart);else b.textContent='Too large to save'}catch(e){b.textContent='Could not save';b.disabled=false}});
 const cb=list.querySelector('#clauto');cb.onchange=()=>{try{localStorage.setItem('gl_cloud',cb.checked?'1':'0')}catch(e){}}}

/* ---------------- panels ---------------- */
function ask(title,html,btns,cls){if(!ov||window.CAMP_AUTO){const ks=btns.map(b=>b[0]);return Promise.resolve(ks.includes('auto')?'auto':ks.includes('siege')?'siege':ks[0])}if(QA&&st&&!(st.hot&&st.hot.length>1))return queueAsk(title,html,btns,cls);return new Promise(res=>{ov.hidden=false;ov.innerHTML=`<div class="mbox${cls?' '+cls:''}"><h2>${esc(title)}</h2>${cls&&/ppr/.test(cls)&&!/car/.test(cls)&&typeof evPic==='function'?evPic('world',title+' '+String(html).replace(/<[^>]+>/g,' ').slice(0,300)):''}${html}<div class="pick">${btns.map(([k,l,s])=>`<button data-k="${k}">${esc(l)}${s?`<small>${esc(s)}</small>`:''}</button>`).join('')}</div></div>`;
 ov.querySelectorAll('button').forEach(b=>b.onclick=()=>{ov.hidden=true;ov.innerHTML='';recordAsk(title,html,btns,b.dataset.k);res(b.dataset.k)})})}
function header(){if(st&&st.finG0==null&&st.fac[st.player])st.finG0=st.fac[st.player].gold;if(typeof conSel==='function')setTimeout(conSel,0);if(typeof campSkin==='function')campSkin();const pl=st.player,g=st.fac[pl],T=tf();root.querySelector('#gct').textContent=T>1?`${st.year}`:`${SEAS[st.season]} ${st.year}`;
 const foes=st.war.filter(p=>p.split('|').includes(pl)).map(p=>p.split('|').find(x=>x!==pl)),enemies=[];for(const b of['union','crown'])if(members(b).length>1&&members(b).every(m=>foes.includes(m)))enemies.push('the '+BN[b]);for(const f of foes)if(!enemies.includes('the '+BN[BLOC(f)]))enemies.push(F[f].short);if(enemies.length>4)enemies.splice(3,enemies.length,`${enemies.length-3} others`);
 root.querySelector('#gcs').textContent=`Turn ${st.turn} · ${st.hot&&st.hot.length>1?`Player ${st.hot.indexOf(pl)+1}: `:''}${F[pl].name} · ${enemies.length?'at war with '+enemies.join(', '):'at peace, a year each turn'}${st.scn?' · '+scenarioGoalLine():st.mode==='war'?' · peace talks expected by spring 1815':''}`;
 root.querySelector('#gcend').textContent=myPend().length?'Decision waiting':T>1?'End year':'End season';
 const c=countProv(),mine=Object.entries(c).filter(([f])=>allied(f,pl)).reduce((t,[,n])=>t+n,0),inc=income(pl);
 root.querySelector('#gcr').innerHTML=`<div><span>Treasury</span><b>${g.gold}</b></div><div><span>Each ${T>1?'year':'season'}</span><b style="color:${inc>=0?'#8fd07a':'#e07a6a'}">${inc>=0?'+':''}${inc*(T>1&&inc>0?2:T)}</b></div><div><span>Men</span><b>${Math.round(g.mp||0)}<span class="mut" style="font-weight:400"> +${mpGrowth(pl)*(T>1?2:1)}</span></b></div><div><span>Research</span><b>${g.res?esc(TECHI[g.res].n.split(' ')[0])+' '+Math.min(99,Math.round(g.rp/techCost(TECHI[g.res])*100))+'%':'<span style="color:#e9c98a">choose</span>'}</b></div><div><span>Armies</span><b>${st.armies.filter(a=>a.f===pl).length}</b></div><div><span>Regions (with allies)</span><b>${mine} of ${D.P.length}</b></div>`;
 root.querySelector('#gclog').innerHTML=st.log.slice(0,3).map(l=>`<div><span class="tag" style="background:${F[l.f]?F[l.f].col:'#888'}"></span>${esc(l.t)}</div>`).join('')}
function panel(){need=true;if(!root||!st)return;agEnsure();if(selG&&!st.ag.includes(selG))selG=null;if(sel&&!st.armies.includes(sel))sel=null;drawQ();if(tutOn()&&!tutCard)tutStart();else if(!tutOn()&&tutCard)tutClose();header();viewBar();if(mapView!=='nations'&&!busy){prepView();dirtyOver=true}const L=root.querySelector('#gcl');
 if(selG&&!(sel&&st.armies.includes(sel))){L.hidden=false;L.innerHTML=agPanelHTML(selG);wireAg(L,selG)}
 else if(sel&&st.armies.includes(sel)){const a=sel,mine=a.f===st.player,P=a.f===st.player?null:null;
  const sg=Object.entries(st.siege).find(([,v])=>v.by===a.id);
  L.hidden=false;L.innerHTML=`<div style="display:flex;gap:10px;align-items:center"><button data-x="career" title="${esc(a.n)}'s career" style="padding:0;border:0;background:none;cursor:pointer;border-bottom:3px solid ${F[a.f].col};border-radius:50%">${portrait(a.n,a.f,46,st.year)}</button><div><h2>${esc(a.n)}'s army</h2><div class="mut">${esc(rankN(a))} ${esc(a.n)} · ${esc(F[a.f].short)} · ${inField(a)?`in ${countryName(gridInit().cellOf(a.x,a.y))} near ${esc(SI[a.at].n)}`:`at ${esc(SI[a.at].n)}`}</div><div class="mut" style="font-size:12px">${careerLine(gen(a))} · <a href="#" data-x="career" style="color:inherit">career</a>${mine?` · <a href="#" data-x="repl" style="color:inherit" title="Retire him and choose another (60 gold)">replace</a>`:''}</div></div></div>${stackOf(a).length>1?`<div class="mut" style="font-size:12px;margin-top:4px">${stackOf(a).length} armies stand together here, drawn as one piece. <a href="#" data-x="stk" style="color:inherit">Next army here</a></div>`:''}
  ${(()=>{const g=gen(a),nx=XPR[g.rk+1];return`<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px;align-items:center">${g.tr.map(t=>`<span title="${esc(TRAITS[t].d)}" style="font-size:12px;padding:1px 7px;border-radius:9px;background:${BADTR.has(t)?'#4a3328':'#2f3b2a'};border:1px solid #5a5040;cursor:help">${esc(TRAITS[t].n)}</span>`).join('')||'<span class="mut" style="font-size:12px">No reputation yet</span>'}${folChips(a,mine)}
   ${g.w?`<span style="font-size:12px;color:#e08a6a">Wounded · a deputy commands (−10%)</span>`:''}</div>${nx?`<div class="mut" style="font-size:12px;margin-top:3px">Experience ${g.xp} of ${nx} for ${esc((RANKS[F[a.f].troops]||RANKS.us)[g.rk+1])}</div>`:'<div class="mut" style="font-size:12px;margin-top:3px">Highest rank</div>'}`})()}
  ${window.TW?`<div class="acards">${a.u.map((u,ui)=>{const m=Math.round(MEN(u.t)*u.s),c=F[a.f].col,mg=canManage(a),on=mg&&uSelOf(a).has(ui);return`<span class="card${u.s<.4?' hurt':''}${on?' on':''}${mg?' pick':''}" ${mg?`role="button" tabindex="0" aria-pressed="${on}" data-ucard="${ui}"`:'role="img"'} aria-label="${esc(u.n)}, ${m} men" title="${esc(u.n)} · ${m} men${u.v?' · '+'★'.repeat(u.v):''}${u.h&&u.h.length?' · battle honours: '+esc(u.h.join(', ')):''}${u.sig?' · signature troops':''}${u.merc?' · hired band: never reinforced':''}${u.eq&&u.eq.length?' · '+esc(u.eq.map(k=>EQ[k][0].toLowerCase()).join(', ')):''}"><span class="pt">${TW.unit(u.t,(F[a.f].coats||{})[u.t],c,46,66)}</span>${TW.chevrons(u.v)}<span class="tab" style="background:${c}"></span>${campUps(a.f,u)}${eqMarks(u)}<span class="cnum">${m}</span></span>`}).join('')}</div>`:''}${umgrHTML(a)}
  ${window.TW?'':`<div style="margin-top:8px">${a.u.map((u,ui)=>`<div class="grow${canManage(a)&&uSelOf(a).has(ui)?' on':''}" ${canManage(a)?`data-ucard="${ui}" role="button" tabindex="0" style="cursor:pointer"`:''}><span title="${u.h&&u.h.length?'Battle honours: '+esc(u.h.join(', ')):'No battle honours yet'}${u.sig?' · signature troops':''}">${esc(u.n)}${u.v?` <span style="color:#e9c98a">${'★'.repeat(u.v)}</span>`:''}${u.h&&u.h.length?` <span class="mut" style="font-size:11px">⚑${u.h.length}</span>`:''}</span><span class="mut" style="text-align:right">${Math.round(MEN(u.t)*u.s)}</span><span class="gbar"><i style="width:${Math.round(u.s*100)}%;background:${u.s>.7?'#6fae5a':u.s>.4?'#d1a52c':'#c0583f'}"></i></span></div>`).join('')}</div>`}
  <div class="mut" style="display:flex;justify-content:space-between;margin-top:4px"><span>${menA(a)} men</span><span>${mine?`March left: ${Math.max(0,Math.round(a.mp))} of ${Math.round(mpOf(a))} miles`:''}</span></div>
  ${(()=>{const sp=supplyOf(a),r=attrition(a,sp,1);return`<p style="margin-top:8px;color:${sp.k==='cut'?'#e08a6a':r?'#d9b56a':'#9cc48a'}">${supTxt(sp)}${r?` · loses about ${Math.round(r*100)}% a season${st.season===3?' in winter':''}`:''}</p>`})()}
  ${a.sick?`<p style="margin-top:6px;color:#e9d27a">Sickness in the ranks: the army loses men every season until it passes${hasF(a,'surgeon')?' (the surgeon halves the deaths)':''}, and may carry it to the next town.</p>`:''}${a.fm===st.turn?`<p style="margin-top:8px;color:#e9c98a">Forcing the march this season: half again as far, but it will not attack, and it fights tired if caught.</p>`:''}${a.ent!=null?`<p style="margin-top:8px;color:#9cc0d8">${a.ent<st.turn?`Entrenched at ${esc(SI[a.at].n)}: much stronger in defence until it moves.`:`Digging in at ${esc(SI[a.at].n)}. The works will be ready next season.`}</p>`:''}
  ${a.amb!=null?`<p style="margin-top:8px;color:#e9c98a">Lying in ambush near ${esc(SI[a.at].n)}. Hidden from the enemy. The next enemy army to march into this region or a neighbouring one by land may be caught on the march. Marching ends the ambush.</p>`:''}
  ${sg?`<p class="mut" style="margin-top:8px">Besieging ${esc(SI[sg[0]].n)}: stores for ${Math.max(0,Math.ceil(storesOf(sg[0])-(sg[1].e||0)))} more season${Math.ceil(storesOf(sg[0])-(sg[1].e||0))===1?'':'s'}. ${swList(sg[1].w).length?'Works: '+swList(sg[1].w).map(x=>`<span title="${esc(x[2])}" style="cursor:help;border-bottom:1px dotted">${esc(x[1].toLowerCase())}</span>`).join(', ')+'.':'No works dug yet.'}</p>`:''}
  ${mine?`<p class="mut" style="margin-top:8px">${a.path&&a.path.length?`Marching on to ${esc(SI[a.path[a.path.length-1].to].n)}.${(()=>{const s=a.path.find(x=>x.lake&&crossRisk(x.lake,a.f)>0);return s?` <b style="color:#e9c98a">Enemy warships on ${esc(theL(s.lake))}: about ${Math.round(crossRisk(s.lake,a.f)*100)}% chance the transports are caught.</b>`:''})()}`:`Click anywhere on land to march there, a town to go to it, or an enemy army to attack it. Roads are fastest; forest, wetland and hills are slow going. The shaded area is how far it can go this season.${waterInfo(a)?' '+waterInfo(a):''}`}</p>
  <div class="grid2">${sg?'<button class="ab" data-x="storm">Storm the walls</button><button class="ab" data-x="lift">Lift the siege</button>':''}${undoOK()===a?`<button class="ab" data-undo="1" title="Take back this march (U)">Undo march</button>`:''}<button class="ab" data-x="stop" ${a.path&&a.path.length?'':'disabled'}>Cancel march</button><button class="ab" data-x="town" ${inField(a)?'disabled title="Recruits join an army in a town"':''}>Recruit here</button><button class="ab" data-x="fm" ${a.fm===st.turn||(a.ent==null&&a.mp>0)?'':'disabled'} title="Half again as far this season, but the army cannot attack and fights tired if caught">${a.fm===st.turn?'Normal march':'Forced march'}</button><button class="ab" data-x="ent" ${a.ent!=null||!hostile(a.f,st.own[a.at])&&a.fm!==st.turn?'':'disabled'} title="Dig in here: much stronger in defence from next season, until the army moves">${a.ent!=null?'Leave the works':'Entrench'}</button><button class="ab" data-x="amb" ${a.amb!=null||canAmbush(a)?'':'disabled'} title="Hide here and fall on the next enemy army that marches into this region or a neighbouring one">${a.amb!=null?'Leave the ambush':'Lie in ambush'}</button><button class="ab" data-x="scout" ${a.scT===st.turn||st.fac[a.f].gold<SCOUT_C?'disabled':''} title="See twice as far until next turn">${a.scT===st.turn?'Scouts are out':`Send out scouts (${SCOUT_C} gold)`}</button></div>`:''}${mine?mercHTML(a):''}`;
  umgrWire(L,a);L.querySelectorAll('[data-undo]').forEach(b=>b.onclick=e=>{e.preventDefault();undoMove()});L.querySelectorAll('[data-merc]').forEach(b=>b.onclick=e=>{e.preventDefault();if(hireMerc(a,b.dataset.merc)){sfx('recruit');panel();save()}});
  L.querySelectorAll('[data-fdis]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();const g=gen(a);g.fo=(g.fo||[]).filter(k=>k!==b.dataset.fdis);say(`${FOLLOW[b.dataset.fdis].n} leaves ${a.n}'s staff.`,a.f);panel();save()});
  L.querySelectorAll('[data-x]').forEach(b=>b.onclick=async e=>{if(e&&e.preventDefault)e.preventDefault();const x=b.dataset.x;if(x==='stk'){const S=stackOf(a);sel=S[(S.indexOf(a)+1)%S.length];panel();return}if(x==='career'){await showCareer(a)}else if(x==='repl'){busy=true;try{await replaceGeneral(a)}finally{busy=false}}else if(x==='stop')a.path=[];else if(x==='amb')setAmbush(a,a.amb==null);else if(x==='fm')setForced(a,a.fm!==st.turn);else if(x==='ent')setEntrench(a,a.ent==null);else if(x==='scout')sendScouts(a);else if(x==='town'){selS=a.at;sel=null}else if(x==='lift'){delete st.siege[sg[0]];dirtyOver=true;say(`${a.n} lifts the siege of ${SI[sg[0]].n}.`,a.f)}
   else if(x==='storm'){busy=true;stormPrep(sg[0]);await battle(a,armyAt(sg[0]).filter(b=>hostile(a.f,b.f)),sg[0],true);busy=false}panel();save()})}
 else if(selS&&fogSt(selS)!=='v'&&!(st.own[selS]===st.player)){const fs=fogSt(selS),m=(st.fog&&st.fog.mem[selS])||{};L.hidden=false;L.innerHTML=fs==='u'?`<h2>Unexplored country</h2><p class="mut">No one in your service has seen this land. March an army near it to find out who holds it.</p>`:`<h2>${esc(m.n||SI[selS].n)}</h2><div class="mut">${esc(KN[m.k||SI[selS].k])}${m.o?' · '+esc(F[m.o].name):''}</div><p class="mut" style="margin-top:8px">Last seen in ${m.y||st.year}. Nothing is known of it since: its garrison, buildings and any armies there are out of sight. Bring an army within reach to see it again.</p>${spyHTML(selS,st.player)}`;wireSpy(L,st.player,selS)}
 else if(selS){const s=SI[selS],o=st.own[selS],mine=o===st.player,pv=D.P[PROV_OF[selS]],lakes=(LAKE_OF[selS]||[]),pl=st.player;
  const pips=(lv,mx)=>`<span style="letter-spacing:2px;color:#e9c98a">${'●'.repeat(lv)}<span style="color:#6a6256">${'○'.repeat(Math.max(0,mx-lv))}</span></span>`;
  const bq=st.bq.find(q=>q.sid===selS),tq=st.train.filter(q=>q.sid===selS);
  const bRow=b=>{const lv=bl(selS,b),mx=bmax(s,b);if(!mx)return'';const why=mine?canBuild(pl,selS,b):'x',nx=lv+1;
   return`<div class="bld"><div><b>${esc(lv?bName(o,b,lv):b==='bar'?'No military buildings':'No '+bName(o,b,1).toLowerCase())}</b> ${pips(lv,mx)}<div class="mut" style="font-size:12px">${esc(BLD[b].d)}</div></div>
    ${mine&&lv<mx?`<button class="ab" data-b="${b}" ${why?'disabled':''} title="${esc(why)}">${esc(lv?'Upgrade':'Build')}: ${esc(bName(o,b,nx))}<br><span class="mut">${buildCost(selS,b)} gold · ${nx>=3?2:1} season${nx>=3?'s':''}${why&&why!=='Not enough gold'?' · '+esc(why):''}</span></button>`:''}</div>`};
  L.hidden=false;L.innerHTML=`<div style="display:flex;gap:10px;align-items:center"><span style="width:10px;height:40px;background:${F[o].col};border-radius:3px"></span><div><h2>${esc(s.n)}</h2><div class="mut">${esc(lvName(selS))} · ${popOf(selS).toLocaleString('en-US')} people · ${esc(F[o].name)}</div></div>${brigHTML(selS)}</div>
  <p class="mut" style="margin-top:6px">${esc(s.note||'')}${s.note?'. ':''}${landF(selS)>1.3?'Wide lands around it.':landF(selS)<.7?'Little land of its own.':'A middling share of land.'}</p>
  <div class="grow"><span>Garrison</span><span style="text-align:right">${st.gar[selS]||0}</span><span></span></div>${mine?(()=>{const x=freeUp(o).by[selS];return`<div class="grow"><span>Free upkeep</span><span style="text-align:right">${x?x.used:0} of ${freeSlots(selS)}</span><span class="mut">${x&&x.saved?`saves ${x.saved} gold`:'companies of foot'}</span></div>`})():''}
  <div class="grow"><span>Income</span><span style="text-align:right">${Math.round(townIncome(s)*unrF(selS)*blockF(selS))}</span><span class="mut">gold a season</span></div>
  <div class="grow"><span>Men</span><span style="text-align:right">${Math.round(mpTown(s))}</span><span class="mut">recruits a season</span></div>
  ${(()=>{const g=growthParts(selS).r,ty=STYPE(s),nx=POPT[ty]&&POPT[ty][lvOf(selS)];return`<div class="grow"><span>Growth</span><span style="text-align:right">${pct(g,1)}</span><span class="mut">a season${nx&&popOf(selS)>=nx?' · ready to grow':''}</span></div>`})()}
  ${mine?`<div class="grow"><span>Taxes</span><span style="text-align:right">${TAXN[taxOf(selS)]}</span><span></span></div>`:''}
  ${(()=>{const u=unr(selS);if(!u)return'';const h=homeOf(selS);return`<div class="grow"><span>Unrest</span><span style="text-align:right;color:${u>=60?'#e08a6a':u>=30?'#d9b56a':'#9cc48a'}">${u}</span><span class="gbar"><i style="width:${u}%;background:${u>=60?'#c0583f':u>=30?'#d1a52c':'#6fae5a'}"></i></span></div><p class="mut" style="font-size:12px;margin:2px 0 6px">${h!==o&&!kin(selS,o)?`The people still look to the ${esc(F[h].short)}. `:''}Income and recruits ${u>=60?'are down by':'down by'} ${Math.round(70*u/100)}%.${!kin(selS,o)&&overreach(o)>0?' Your realm is so large that conquered towns settle more slowly.':''}${u>=60?' No troops can be raised here.':''}${u>=70?' <b style="color:#e08a6a">Likely to revolt unless an army holds it.</b>':' An army in the town and a full garrison calm it.'}</p>`})()}
  ${pressHTML(selS)}
  ${(()=>{const b=blockBy(selS);return b?`<p style="color:#e9c98a;font-size:13px;margin:4px 0">Blockaded: the ${esc(F[b.by].short)} squadron commands ${esc(theL(b.l))}. Trade income down ${Math.round((1-blockF(selS))*100)}%.</p>`:''})()}
  ${st.siege[selS]?`<p style="color:#e9c98a">Under siege.</p>${swHtml(selS)}${mine?(()=>{const w=canSally(selS);return`<button class="ab" data-sally="1" ${w?'disabled':''} title="${esc(w||'The garrison marches out of the gates to fight the besiegers in the open. Win and the siege is broken; lose and the survivors fall back inside.')}">Sally out<br><span class="mut">${w?esc(w):`about ${Math.round((st.gar[selS]||0)/10)*10} men against ${esc((st.armies.find(b=>b.id===st.siege[selS].by)||{}).n||'the besiegers')}`}</span></button>`})():''}`:''}
  ${sickHTML(selS)}${goodHTML(selS)}<h3>Buildings</h3><p style="font-size:13px;margin:0 0 6px">${CHAINS.filter(b=>bl(selS,b)).map(b=>esc(bName(o,b,bl(selS,b),selS))).join(', ')||'<span class="mut">None</span>'}</p>${bq?`<p class="mut" style="font-size:13px">Building ${esc(bName(o,bq.b,bq.lv,selS).toLowerCase())}: ${bq.left} season${bq.left>1?'s':''} left${qOf(selS).length>1?`, then ${qOf(selS).length-1} more`:''}.</p>`:''}${mine?`<button class="ab" data-set="1" style="width:100%">Buildings and taxes<br><span class="mut">Build, queue, set taxes, see what drives growth and order</span></button>`:''}
  ${mine?(()=>{const w=canAppoint(pl,selS);return`<h3>Generals</h3><button class="ab" data-appoint="1" ${w?'disabled':''} title="${esc(w||'Choose from three officers; a new army forms here')}">Appoint a general<br><span class="mut">${w?esc(w):`from ${GEN_COST[0]} gold · ${st.armies.filter(x=>x.f===pl).length} of ${armyCap(pl)} armies`}</span></button>`})():''}
  ${mine?`<h3>Train troops</h3><div class="grid2">${trainable(pl,s).map(({t,why})=>`<button class="ab${window.TW?' rcard':''}" data-r="${t}" ${why?'disabled':''} title="${esc(why)}">${window.TW?`<span class="rpt">${TW.unit(t,(F[pl].coats||{})[t],F[pl].col,40,58)}</span>`:''}<span class="rtx">${esc(sigOf(pl)&&sigOf(pl).t===t?sigOf(pl).n+' ★':t==='cav'&&F[o].troops==='ind'?'Mounted warriors':U[t].n)}<br><span class="mut">${why&&!/gold|men/.test(why)?esc(why):`${costOf(pl,t)} gold · ${MEN(t)} men · ${TT[t]} season${TT[t]>1?'s':''}`}</span></span></button>`).join('')}</div>
   ${tq.length&&window.TW?`<div class="tqc" aria-label="In training">${tq.map(q=>`<span class="card" title="${esc(q.n)}: ${Math.max(1,q.left)} season${q.left>1?'s':''} to go"><span class="pt">${TW.unit(q.t,(F[pl].coats||{})[q.t],F[pl].col,46,66)}</span><span class="tql">${Math.max(1,q.left)}</span></span>`).join('')}</div>`:''}${tq.length?`<p class="mut" style="margin-top:6px">In training: ${tq.map(q=>`${esc(q.n)} (${Math.max(1,q.left)} season${q.left>1?'s':''})`).join(', ')}.</p>`:`<p class="mut" style="margin-top:6px">Recruits join an army here when trained. Better military buildings unlock better troops, more places in training, and stronger recruits${F[o].troops==='ind'?'; a war lodge trains seasoned warriors':''}.</p>`}`:''}
  ${o==='free'&&ADJ[selS].some(e=>st.own[e.to]===pl)?`<h3>${F[pl].troops==='ind'?'Diplomacy':'Treaty'}</h3><button class="ab" data-buy="1" ${st.fac[pl].gold<landPrice(s)||(st.buyT&&st.buyT[selS]||0)>st.turn||atWar(pl)&&false?'disabled':''}>${F[pl].troops==='ind'?`Invite ${esc(s.n)} to join you`:`Buy ${esc(s.n)} by treaty`}<br><span class="mut">${landPrice(s)} gold in ${F[pl].troops==='ind'?'gifts':'payment'}${(st.buyT&&st.buyT[selS]||0)>st.turn?' · they refused recently':' · they may refuse'}</span></button>`:''}
  ${(()=>{if(!mine)return'';const ok=lakes.filter(l=>canYard(selS,pl,l)),riv=lakes.filter(l=>D.L[l].river&&!ok.includes(l));if(!ok.length&&!riv.length)return'';return`<h3>Shipyard</h3>${ok.map(l=>`<button class="ab" data-ship="${l}" ${st.fac[o].gold<shipCost(l,pl)?'disabled':''}>Build a ${D.L[l].river?'river gunboat':KN_[nextKind(pl,l)]} for ${esc(theL(l))}<br><span class="mut">${shipCost(l,pl)} gold, launched in 2 seasons</span></button>`).join('')}${riv.length?`<p class="mut" style="font-size:12px">${has(pl,'steamboats')?'Gunboats are built at a town or fort on the river.':'Research steamboats to build gunboats for the '+esc(D.L[riv[0]].n)+'.'}</p>`:''}`})()}${transportHTML(selS,pl)}${agTownHTML(selS,pl)}`;
  wireTransport(L,pl);wireAgTown(L,selS,pl);
  L.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{if(startTrain(pl,selS,b.dataset.r)){panel();save()}});
  L.querySelectorAll('[data-sally]').forEach(b=>b.onclick=async()=>{if(busy)return;busy=true;try{await sallyOut(selS)}finally{busy=false}panel();save()});
  L.querySelectorAll('[data-appoint]').forEach(b=>b.onclick=async()=>{busy=true;try{await appointGeneral(pl,selS)}finally{busy=false}panel();save()});
  L.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const pr=landPrice(s),g=st.fac[pl];if(g.gold<pr)return;st.buyT=st.buyT||{};if(Math.random()<.65){g.gold-=pr;giveTo([selS],pl);say(F[pl].troops==='ind'?`The people of ${s.n} join you.`:`${s.n} is yours by treaty.`,pl)}else{st.buyT[selS]=st.turn+4;say(`The people of ${s.n} turn down your offer.`,pl)}panel();save()});
  L.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>openSettle(selS));L.querySelectorAll('[data-quar]').forEach(b=>b.onclick=e=>{e.preventDefault();if(quarantine(selS)){panel();save()}});
  L.querySelectorAll('[data-ship]').forEach(b=>b.onclick=()=>{const g=st.fac[pl],l=b.dataset.ship,cost=shipCost(l,pl);if(g.gold<cost)return;g.gold-=cost;st.build.push({lake:l,f:pl,t:Math.max(1,2-fx(pl,'ship',0))||2,k:nextKind(pl,l)});say(`Keel laid at ${s.n}.`,pl);panel();save()})}
 else L.hidden=true;
 if(st.ships)admEnsure();const RP=root.querySelector('#gcrp');RP.innerHTML=`${advisorHTML()}<h2>Control of the lakes</h2>${Object.entries(D.L).map(([k,l])=>{const fl=st.fleet[k],fs=Object.keys(fl).filter(f=>fl[f]>0),t=fs.reduce((s,f)=>s+fleetPow(k,f),0)||1,b=st.build.filter(x=>x.lake===k);
  return`<div class="lake"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(l.n)}</b><span class="mut">${fs.length?fs.map(f=>`${fl[f]} ${esc(F[f].short)}`).join(' · '):'no warships'}</span></div><div class="gbar">${fs.map(f=>`<i style="width:${fleetPow(k,f)/t*100}%;background:${F[f].col}"></i>`).join('')}</div>${(()=>{const n=l.ports.filter(p=>{const b=blockBy(p);return b&&b.l===k}).length;return n?`<div class="mut" style="font-size:12px">${n} port${n>1?'s':''} blockaded</div>`:''})()}${(()=>{const mine=st.ships?shipsOf(k,st.player):[];return mine.length?admHTML(k)+`<div style="font-size:12px;margin-top:3px;line-height:1.5">${mine.map(s=>`<span title="${esc(KN_[s.k])}${s.prize?', taken from the '+esc(F[s.prize].short):''} · hull ${Math.round(s.hp*100)}%${s.v?' · veteran crew':''}" style="white-space:nowrap;margin-right:8px;cursor:help"><b style="color:${s.hp>.7?'#9cc48a':s.hp>.4?'#d9b56a':'#e08a6a'}">●</b> ${esc(s.n)}${s.v?` <span style="color:#e9c98a">${'★'.repeat(s.v)}</span>`:''}</span>`).join('')}</div>`:''})()}${b.length?`<span class="mut">${b.map(x=>F[x.f].short).join(', ')} keel${b.length>1?'s':''} on the slip</span>`:''}</div>`}).join('')}
  <p class="mut">Whoever has the stronger squadron on a lake controls it, and their armies can cross it between any two ports. With steamboats, transports can also cross water that no enemy squadron commands. In winter the Great Lakes freeze and nobody crosses. Squadrons on the same lake fight at the end of each season. Damaged ships mend in a friendly port; crews who win become veterans; ships that strike may be taken as prizes.</p>
  <h3>Dispatches</h3><ol style="margin:0;padding-left:18px;font-size:13px">${st.log.slice(0,7).map(l=>`<li>${esc(l.t)}</li>`).join('')}</ol>`;wireAdvisor(RP);try{ptSync()}catch(e){}}
/* ---------------- the settlement screen ----------------
Everything about one settlement in one place, as in Medieval II's settlement details: its people and how fast they grow, public
order and what makes it, income, the tax rate, every building chain with what can be built next, and the building queue. */
const pct=(v,d=1)=>(v>=0?'+':'−')+Math.abs(v*100).toFixed(d)+'%';
const sgn=(v,d=1)=>(v>=0?'+':'−')+Math.abs(v).toFixed(d);
function settleRows(sid){const s=SI[sid],o=st.own[sid],pl=st.player,mine=o===pl,ty=STYPE(s);
 return CHAINS.filter(b=>bmax(s,b)).map(b=>{const lv=bl(sid,b),ql=qLv(sid,b),mx=bmax(s,b),cap=Math.max(lv,bcap(sid,b,true)),why=mine?canBuild(pl,sid,b):'x',nx=ql+1;
  const pips=Array.from({length:mx},(_,i)=>`<i class="${i<lv?'on':i<ql?'q':i<cap?'':'lk'}" title="${esc(bName(o,b,i+1,sid))}"></i>`).join('');
  const desc=b==='def'&&ty==='fort'?BLD.def.df:BLD[b].d;
  const act=!mine||ql>=mx?'':`<button class="ab" data-b="${b}" ${why?'disabled':''} title="${esc(why||desc)}">${esc(bName(o,b,nx,sid))}<br><span class="mut">${why&&why!=='Not enough gold'?esc(why):`${buildCost(sid,b)} gold · ${buildTime(b,nx)} season${buildTime(b,nx)>1?'s':''}`}</span></button>`;
  if(window.TW)return`<div class="sch btile${lv?'':' none'}" title="${esc(desc)}"><div class="bpic">${TW.building(b,lv||1,200,105)}${ql>lv?`<span class="bqd">Queued: ${esc(bName(o,b,ql,sid))}</span>`:''}</div><div class="btx"><b>${esc(BLD[b].n)}</b><span class="pp">${pips}</span><div class="bcur">${lv?esc(bName(o,b,lv,sid)):'<span class="mut">Not yet built</span>'}</div></div>${act}</div>`;
  return`<div class="sch"><div><b>${esc(BLD[b].n)}</b><span class="pp">${pips}</span><div>${lv?esc(bName(o,b,lv,sid)):'<span class="mut">None</span>'}${ql>lv?` <span class="mut">→ ${esc(bName(o,b,ql,sid))} queued</span>`:''}</div><div class="mut" style="font-size:12px">${esc(desc)}</div></div>${act}</div>`}).join('')}
function brk(rows,tot,unit){return`<table class="brk">${rows.map(([n,v])=>`<tr><td>${esc(n)}</td><td>${v}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td>${tot}${unit||''}</td></tr></table>`}
function settleHTML(sid){const s=SI[sid],o=st.own[sid],pl=st.player,mine=o===pl,ty=STYPE(s),g=growthParts(sid),op=orderParts(sid),u=unr(sid),pop=popOf(sid),nx=POPT[ty]&&POPT[ty][lvOf(sid)];
 const inc0=INC[s.k]*(s.t>=2?1.2:1)+3.5*landF(sid)+transInc(sid),incT=townIncome(s)*unrF(sid)*blockF(sid);
 const q=qOf(sid),tax=taxOf(sid);
 return `<div class="mbox stl" style="width:min(1060px,100%)">${brigHTML(sid)}
 <div style="display:flex;gap:12px;align-items:center"><span style="width:10px;height:44px;background:${F[o]?F[o].col:'#888'};border-radius:3px"></span><div style="flex:1"><h2 style="margin:0">${esc(s.n)}</h2><div class="mut">${esc(lvName(sid))} · ${esc(F[o]?F[o].name:'Free')}${st.siege[sid]?' · <b style="color:#9a3a22">under siege</b>':''}</div></div>
  <div class="kv"><span>People</span><b>${pop.toLocaleString('en-US')}</b><span class="mut">${nx?`${nx.toLocaleString('en-US')} for a ${LVN[ty][lvOf(sid)].toLowerCase()}`:''}</span></div>
  <div class="kv"><span>Growth</span><b>${pct(g.r,2)}</b><span class="mut">a season</span></div>
  <div class="kv"><span>Unrest</span><b style="color:${u>=60?'#9a3a22':u>=30?'#8a6a1a':'#3d6b2f'}">${u}</b><span class="mut">${op.d>0.05?'rising '+sgn(op.d):op.d<-0.05&&u?'falling '+sgn(op.d):'steady'}</span></div>
  <div class="kv"><span>Income</span><b>${Math.round(incT)}</b><span class="mut">gold a season</span></div></div>
 ${mine?`<div class="taxr"><span>Taxes</span>${TAXN.map((n,i)=>`<button class="ab${i===tax?' on':''}" data-tax="${i}" title="Income ${pct(TAXI[i]-1,0)}, growth ${pct(TAXG[i],1)} a season, unrest ${sgn(TAXO[i])} a season">${n}</button>`).join('')}<span class="mut">Income ${pct(TAXI[tax]-1,0)} · growth ${pct(TAXG[tax],1)} · unrest ${sgn(TAXO[tax])} a season</span></div>`:''}
 <div class="stg"><div><h3>Buildings</h3>${settleRows(sid)}</div>
 <div><h3>Building queue <span class="mut" style="font:13px "EB Garamond",Georgia,serif">${q.length} of ${QMAX}</span></h3>${q.length&&window.TW?`<div class="bqc">${q.map((x,i)=>`<div class="bqi${i?'':' now'}"><div class="bpic">${TW.building(x.b,x.lv,120,63)}<span class="bql">${x.left}</span></div><span>${esc(bName(x.f,x.b,x.lv,sid))}</span></div>`).join('')}</div>`:''}${q.length?`<ol class="bq">${q.map((x,i)=>`<li><b>${esc(bName(x.f,x.b,x.lv,sid))}</b> <span class="mut">${i?`${x.left} season${x.left>1?'s':''} once begun`:`${x.left} season${x.left>1?'s':''} left`}</span>${mine?` <button class="xq" data-q="${st.bq.indexOf(x)}" title="Cancel: ${i||x.left>=buildTime(x.b,x.lv)?'full refund':'half refunded, work has begun'}">×</button>`:''}</li>`).join('')}</ol>`:'<p class="mut">Nothing building. Buildings are built one after another, and paid for when queued.</p>'}
 <h3>Population growth</h3>${brk(g.P.map(([n,v])=>[n,pct(v,2)]).concat(g.mul.map(([n,m])=>[n,'×'+m.toFixed(2)])),pct(g.r,2),' a season')}
 <h3>Unrest each season</h3>${brk(op.P.map(([n,v])=>[n,sgn(v)]),sgn(op.d))}<p class="mut" style="font-size:12px;margin:4px 0">Unrest cuts income and recruits, stops growth, and at 70 a town without troops may revolt.</p>
 <h3>Income</h3>${brk([['Trade and land',Math.round(inc0)],['People',`×${popF(s).toFixed(2)}`],['Buildings',`×${(1+INCB(sid)).toFixed(2)}`],[`${TAXN[tax]} taxes`,`×${TAXI[tax].toFixed(2)}`],...(u?[['Unrest',`×${unrF(sid).toFixed(2)}`]]:[]),...(blockF(sid)<1?[['Blockade',`×${blockF(sid).toFixed(2)}`]]:[])],Math.round(incT),' gold')}
 ${mine?`<h3>Ready to raise</h3><p style="font-size:13px;margin:0">${POOLK.filter(k=>poolCap(sid)[k]).map(k=>`${POOLN[k]} <b>${Math.floor(poolOf(sid)[k])}</b> of ${poolCap(sid)[k]}`).join(' · ')||'<span class="mut">Nothing: build military buildings to raise troops here.</span>'}</p><p class="mut" style="font-size:12px;margin:2px 0 0">Companies refill a little each season; militia and volunteers need none.</p>`:''}
 ${mine?(()=>{const x=freeUp(o).by[sid],c=freeSlots(sid);return`<h3>Free upkeep</h3><p style="font-size:13px;margin:0">${x?`<b>${x.used}</b> of ${c} companies kept free, saving ${x.saved} gold a season.`:`Room for ${c} compan${c>1?'ies':'y'} of foot, free of pay, while ${c>1?'they stand':'it stands'} in ${esc(s.n)}.`}</p><p class="mut" style="font-size:12px;margin:2px 0 0">Bigger towns and forts keep more. Horsemen, guns and armies in the field always cost their pay.</p>`})():''}
 <p class="mut" style="font-size:12px;margin:6px 0 0">Recruits ${Math.round(mpTown(s))} a season · research ${rpTown(s).toFixed(1)} · garrison ${st.gar[sid]||0} of ${garBase(s)}${holdOf(sid)?` · holds out ${holdOf(sid)} season${holdOf(sid)>1?'s':''} under siege`:''}</p></div></div>
 <div class="pick"><button data-k="close">Close</button></div></div>`}
function openSettle(sid){if(!sid||!st.own[sid])return;selS=sid;sel=null;ov.hidden=false;ov.innerHTML=settleHTML(sid);if(typeof ovDecorate==='function')ovDecorate();
 const re=()=>{save();openSettle(sid);panel()};
 ov.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{if(startBuild(st.player,sid,b.dataset.b))re()});
 ov.querySelectorAll('[data-tax]').forEach(b=>b.onclick=()=>{st.tax=st.tax||{};st.tax[sid]=+b.dataset.tax;re()});
 ov.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{cancelBuild(st.player,st.bq[+b.dataset.q]);re()});
 ov.querySelector('[data-k="close"]').onclick=()=>{ov.hidden=true;ov.innerHTML='';panel()}}
/* ---------- the console along the bottom of the campaign map, after Medieval II: the overview map on the left, whatever is selected in
   the middle as a row of unit cards, the panels as round buttons, and the hourglass that ends the season. Phones keep their own slim layout. */
let conHome=null;
function conLayout(){if(!root||!window.TW)return;const ft=root.querySelector('footer'),mm=root.querySelector('#gcmm'),hb=root.querySelector('.hbs'),mapw=root.querySelector('.mapw'),hd=root.querySelector('header');
 if(!conHome){conHome={mmNext:mm.nextSibling,hbNext:hb.nextSibling};
  const sl=document.createElement('div');sl.id='gcsel';sl.className='consel';ft.insertBefore(sl,ft.querySelector('#gcrep'));
  const IC={gcnat:'nation',gcrlm:'realm',gcres:'research',gcdip:'diplo',gcagt:'agents',gcsave:'save',gcsnd:'sound',gcenc:'book',gcfs:'fs',gcopt:'cog',gcmenu:'menu',gcrep:'report',gcnext:'next'};
  sl.addEventListener('keydown',e=>{const c=e.target.closest&&e.target.closest('[data-ucard]');if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();c.click()}});  conHome.ic=IC;sl.addEventListener('click',e=>{const uc=e.target.closest('[data-ucard]');if(uc&&sel&&canManage(sel)){const S=uSelOf(sel),i=+uc.dataset.ucard;S.has(i)?S.delete(i):S.add(i);panel();return}const c=e.target.closest('[data-con]');if(!c)return;const k=c.dataset.con;
   if(k==='army'&&sel){const a=sel;cam.x=armyPos(a)[0];cam.y=armyPos(a)[1];clampCam();need=true}else if(k==='town'&&selS){const b=root.querySelector('#gcl [data-set]');if(b)b.click()}})}
 const desk=!isMob();root.classList.toggle('con',desk);
 if(desk){if(mm.parentNode!==ft)ft.insertBefore(mm,ft.firstChild);if(hb.parentNode!==ft)ft.insertBefore(hb,ft.querySelector('#gcrep'));
  for(const b of root.querySelectorAll('.hbs .hb:not(.mobb),#gcrep,#gcnext')){if(!b.classList.contains('twr'))TW.roundBtn(b,conHome.ic[b.id]||'menu')}root.querySelector('#gcend').classList.add('conend')}
 else{if(mm.parentNode!==mapw)mapw.insertBefore(mm,root.querySelector('#gcm'));if(hb.parentNode!==hd)hd.insertBefore(hb,root.querySelector('#gcmore'));
  for(const b of root.querySelectorAll('.hb.twr')){b.classList.remove('twr')}root.querySelector('#gcend').classList.remove('conend')}
 conSel()}
function conSel(){const el=root&&root.querySelector('#gcsel');if(!el||!st||!root.classList.contains('con'))return;let h='';
 const cards=(f,us,a)=>us.map((u,ui)=>{const m=Math.round(MEN(u.t)*u.s),c=F[f].col,mg=a&&canManage(a),on=mg&&uSelOf(a).has(ui);return`<span class="card${u.s<.4?' hurt':''}${on?' on':''}${mg?' pick':''}" ${mg?`role="button" tabindex="0" aria-pressed="${on}" data-ucard="${ui}"`:'role="img"'} aria-label="${esc(u.n)}, ${m} men" title="${esc(u.n)} · ${m} men${u.v?' · '+'★'.repeat(u.v):''}"><span class="pt">${TW.unit(u.t,(F[f].coats||{})[u.t],c,52,76)}</span>${TW.chevrons(u.v)}<span class="tab" style="background:${c}"></span><span class="cnum">${m}</span></span>`}).join('');
 if(sel&&st.armies.includes(sel)){const a=sel;h=`<button class="conp" data-con="army" title="Find ${esc(a.n)}'s army on the map">${portrait(a.n,a.f,58,st.year)}</button><div class="conn"><b>${esc(a.n)}</b><span>${esc(F[a.f].short)} · ${menA(a)} men${a.f===st.player?` · ${Math.max(0,Math.round(a.mp))} of ${Math.round(mpOf(a))} miles left`:''}</span></div><div class="concards">${cards(a.f,a.u,a)}</div>`}
 else if(selS){const s=SI[selS],o=st.own[selS],f=F[o]||null;h=`<button class="conp town" data-con="town" title="Open the town">${TW.icon('town',34)}</button><div class="conn"><b>${esc(s.n)}</b><span>${f?esc(f.short):'Unheld'} · garrison ${st.gar[selS]||0}${st.siege[selS]?' · under siege':''}</span></div>`+
  (()=>{const here=st.armies.filter(a=>a.at===selS&&!inField(a));return here.length?`<div class="concards">${here.flatMap(a=>a.u.map(u=>[a.f,u])).slice(0,14).map(([ff,u])=>cards(ff,[u])).join('')}</div>`:`<p class="conh">No army in the town. Its garrison holds the walls.</p>`})()}
 else h=`<p class="conh">Select an army or a town to see its troops here.</p>`;
 if(el._h!==h){el._h=h;el.innerHTML=h}}
/* ---------------- the season's newspaper ----------------
When a season ends, its news opens as a front page printed by the player's own side: a Buffalo or Albany sheet for
the American states, a Gazette for the Crown's colonies, a Courrier in Lower Canada, and for the Native nations the
words carried by runners to the council fire. The headline is the biggest thing that happened to the player; the
columns carry the war elsewhere, the standing of the powers, the treasury, the government's orders and the
foreign news. Every line that names a place jumps there. It can be switched off in Settings. */
const gazOn=()=>{try{return localStorage.getItem('gl_gaz')!=='0'}catch(e){return true}};
const gzHash=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
function gazCapital(f){let best=null,bp=-1;for(const s of D.S)if(st.own[s.id]===f){const p=popOf(s.id);if(p>bp){bp=p;best=s}}return best}
function gazPaper(f){const cap=gazCapital(f),town=cap?cap.n:F[f].name,b=BLOC(f),tr=F[f].troops,h=gzHash(f+town);
 if(tr==='ind')return{name:'The Council Fire',kind:'ind',town,sub:'Words carried by runners to the councils of the nations',price:'Told freely, to all who will listen',cap};
 if(f==='lc')return{name:`Le Courrier de ${town}`,kind:'fr',town,sub:'Publié chaque saison · Published every season',price:'Prix : quatre sous',cap};
 if(b==='crown'||F[f].bside==='gb'&&tr==='gb')return{name:`The ${town} ${['Gazette','Chronicle','Observer'][h%3]}`,kind:'gb',town,sub:'Published every season, by authority',price:'Price four pence',cap};
 return{name:`The ${town} ${['Sentinel','Courier','Herald','Intelligencer'][h%4]}`,kind:'us',town,sub:'Published every season',price:'Price six cents',cap}}
/* how big a piece of news is, for choosing the headline */
function gzWeight(t){return/\bfalls to\b|is taken|surrender|captured|storm/i.test(t)?10:/defeats|beats off|battle|Battle|destroyed|routed/i.test(t)?9:/declares war|war on|makes peace|peace with|treaty|Treaty/i.test(t)?8:/squadron|warship|fleet|blockad/i.test(t)?7:/rises|revolt|declares itself free|riot/i.test(t)?6:/killed|wounded|takes command|promoted|stands for/i.test(t)?5:/completed|launched|mastered|railway|canal/i.test(t)?3:1}
function gzScene(t){return/siege|besieg|storm|surrender/i.test(t)?'siege':/squadron|warship|fleet|ship|blockad|Lake .* (won|lost)/i.test(t)?'naval':/defeats|beats|battle|Battle|routed|falls to|is taken/i.test(t)?'battle':/winter|snow|ice/i.test(t)?'winter':/nation|council|warriors|treaty/i.test(t)?'native':'town'}
/* a line of news as a headline: no full stop, the first letters raised */
const gzHead=t=>String(t).replace(/\s*\([^)]*\)/g,'').replace(/\.$/,'').replace(/(^|\s)([a-z])/g,(m,a,c)=>a+c.toUpperCase()).replace(/\b(Of|The|And|At|To|In|On|By|For|A|An|From|With)\b/g,(m,w,i)=>i?w.toLowerCase():w);
const gzQuiet=k=>({ind:'The Seasons Turn in Peace',fr:'Une saison tranquille · A Quiet Season',gb:'A Quiet Season in the Colonies',us:'A Quiet Season on the Lakes'})[k];
const GZADS={us:['Wanted: five hundred able-bodied men for the Lake squadron. Apply at the Navy Yard.','To be sold: a fine schooner, well found, lying at the wharf.','Wanted: teamsters and wagons for the army, at a dollar a day.','Land for settlers: good farms on the Western Reserve, on easy terms.'],
 gb:['Wanted: volunteers for the Incorporated Militia. Bounty paid on enlistment.','For sale: flour, pork and rum for the garrison, by contract.','Lost: a bay horse, strayed from the King\'s Wharf. A reward is offered.','Notice: all persons holding Army Bills may present them for payment.'],
 fr:['On demande : des voltigeurs pour le service du pays. Volunteers wanted.','À vendre : farine et lard pour la garnison. Flour and pork for sale.','Avis : la milice sédentaire se rassemblera dimanche après la messe.'],
 ind:['The young men are gathering for the war road.','The fall hunt has been good; there is meat enough for the winter.','Presents have come from the Great Father across the water.']};
function showGazette(){if(!st||!st.rep||!ov)return;const pl=st.player,P=gazPaper(pl),R=st.rep,acts=[],yr=st.year;
 const link=(x,html)=>{if(!x.sid)return html;const i=acts.push(x.sid)-1;return`<a href="#" class="gzg" data-gz="${i}">${html}</a>`};
 const mine=[...R.mine].sort((a,b)=>gzWeight(b.t)-gzWeight(a.t)),near=[...R.near].sort((a,b)=>gzWeight(b.t)-gzWeight(a.t));
 const top=mine[0]||near[0],rest=(mine[0]?mine.slice(1):near.slice(1));
 const head=top&&gzWeight(top.t)>=3?gzHead(top.t):gzQuiet(P.kind);
 const deck=rest.slice(0,2).map(x=>x.t.replace(/\.?$/,'.')).join(' ')||(top&&gzWeight(top.t)<3?top.t:'All is quiet along the frontier this season.');
 const scene=top?gzScene(top.t):'town',pk=TW&&TW.paintFor?TW.paintFor(scene,gzHash(head),yr)||TW.paintFor('town',gzHash(head),yr):null,art=pk&&TW.ART[pk];
 const lead=rest.slice(2,5).concat(rest.length<3?near.filter(x=>x!==top).slice(4,6):[]).map(x=>link(x,esc(x.t))).join(' ')||(top&&gzWeight(top.t)>=3?({battle:'Our correspondent with the army writes that the field was hotly contested, and that the men behaved with great steadiness under fire. The wounded are being carried to the nearest town.',siege:'The guns were heard for many miles. The garrison and the townspeople have suffered much, and the roads are full of carts and refugees.',naval:'The squadrons were seen from the shore, and the firing lasted until dark. The lake is the road of the whole war, and whoever holds it holds the country.',town:'The news was received with great interest in this office, and will be much talked of in the taverns and at the church door.',native:'The chiefs have sat long at the council fire, and their words will be weighed in every village along the lakes.',winter:'The snow lies deep on the roads, and the armies keep to their huts.'}[scene]||''):'')||'Nothing of note has reached our office this season. The farms are worked, the roads are mended, and the garrisons keep their watch.';
 const war=near.filter(x=>x!==top).slice(0,4).concat(near.length<2?R.far.slice(0,3-near.length):[]);
 const S=statsNow(),stand=Object.entries(S).sort((a,b)=>b[1][0]-a[1][0]).slice(0,5),mx=Math.max(1,...stand.map(([,v])=>v[0]));
 const me=S[pl]||[0,Math.round(st.fac[pl].gold),0,0],prev=st.gzPrev&&st.gzPrev.turn===st.turn-1?st.gzPrev:null,dg=prev?me[1]-prev.gold:null;st.gzPrev={turn:st.turn,gold:me[1]};
 const m=st.mis,ads=GZADS[P.kind]||GZADS.us,ad=ads[gzHash(st.turn+pl)%ads.length];
 const foreign=R.far.filter(x=>/war|peace|treaty|alliance|ally|envoy|trade/i.test(x.t)).slice(0,3);
 const wars=Object.keys(F).filter(o=>o!==pl&&alive(o)&&o!=='free'&&atWar&&hostile(o,pl)).map(o=>F[o].name);
 const vol=Math.floor((st.turn-1)/4)+1,dateline=`${(P.town||'').toUpperCase()}${P.cap&&D.P[PROV_OF[P.cap.id]]?', '+esc(D.P[PROV_OF[P.cap.id]].n||'').toUpperCase():''}`;
 const sec=t=>`<h3>${t}</h3>`,fr=P.kind==='fr';
 ov.hidden=false;ov.innerHTML=`<div class="mbox gzw" role="dialog" aria-label="${esc(P.name)}"><div class="gz${P.kind==='ind'?' ind':''}">
  <div class="gzs"><span>Vol. ${vol}, No. ${st.turn}</span><span>${esc(P.sub)}</span><span>${esc(P.price)}</span></div><div class="gzr2"></div>
  <h1 class="gzm">${esc(P.name)}</h1><div class="gzr2"></div>
  <div class="gzs gzd"><span>${dateline}</span><span><i>${st.mode==='war'?esc(SEAS[st.season])+', ':''}${yr}</i></span><span>${fr?'TOUR':'TURN'} ${st.turn}</span></div><div class="gzr1"></div>
  <h2>${top&&top.sid?link(top,esc(head)):esc(head)}</h2><p class="gzk">${esc(deck)}</p><div class="gzr1"></div>
  <div class="gzc">
   <div class="gzl">${art?`<figure><img src="${art.src}" alt="${esc(art.cap)}" style="object-position:${art.pos||'50% 50%'}"><figcaption>${esc(art.cap)}</figcaption></figure>`:''}<p class="gzlead">${lead}</p></div>
   <div class="gzl">${sec(fr?'Du théâtre de la guerre':P.kind==='ind'?'From the war road':'From the Seat of War')}${war.length?war.map(x=>`<p>${link(x,esc(x.t))}</p>`).join(''):'<p>No word of fighting has come in this season.</p>'}
    ${sec('Standing of the Powers')}<table class="gzt">${stand.map(([f,v])=>`<tr><td>${f===pl?'<b>':''}${esc(F[f].name)}${f===pl?'</b>':''}</td><td class="n">${v[0]}</td><td class="b"><span style="width:${Math.round(v[0]/mx*70)}px"></span></td></tr>`).join('')}</table><p class="gzn">Regions held this season.</p></div>
   <div class="gzl">${m?`<div class="gzo"><b>By order of ${esc(MISFROM(pl))}</b><p>${esc(m.t)}. ${esc(m.d)}</p><p class="gzn">Reward ${m.gold} gold · ${Math.max(0,m.by-st.turn)} season${m.by-st.turn===1?'':'s'} left</p></div>`:''}
    ${sec(fr?'Le Trésor · The Treasury':'The Treasury')}<table class="gzt"><tr><td>In hand</td><td class="n" colspan="2">${me[1]}</td></tr>${dg!=null?`<tr><td>Since last season</td><td class="n" colspan="2">${dg>=0?'+':''}${dg}</td></tr>`:''}<tr><td>Men under arms</td><td class="n" colspan="2">${me[2].toLocaleString()}</td></tr><tr><td>Warships</td><td class="n" colspan="2">${me[3]}</td></tr></table>
    <div class="gzad"><b>${P.kind==='ind'?'Heard at the fire':fr?'Avis':'Notice'}</b>${esc(ad)}</div>
    ${sec(fr?'Nouvelles étrangères':'Foreign Intelligence')}${foreign.length?foreign.map(x=>`<p>${link(x,esc(x.t))}</p>`).join(''):`<p>${wars.length?`We remain at war with ${esc(wars.slice(0,3).join(', '))}${wars.length>3?' and others':''}.`:'We are at peace with all our neighbours.'}</p>`}</div>
  </div></div>
  <div class="gzb"><button class="hb" data-gzk="hear" title="Read the headline and the season's news aloud">Hear it</button><button class="hb" data-gzk="rep">Read the full report</button><button class="hb gold" data-x="close">Back to the map</button><label class="mut"><input type="checkbox" data-gzk="auto" ${gazOn()?'checked':''}> Print the paper every season</label></div></div>`;
 const shut=()=>{if(window.TW)TW.hush();ov.hidden=true;ov.innerHTML='';panel();setTimeout(()=>{if(ov.hidden)qAfterTurn()},50)};
 ov.querySelectorAll('[data-gz]').forEach(a=>a.onclick=e=>{e.preventDefault();const sid=acts[+a.dataset.gz];ov.hidden=true;ov.innerHTML='';selS=sid;sel=null;cam.x=POS[sid][0];cam.y=POS[sid][1];cam.z=Math.max(cam.z,1.4);clampCam();panel()});
 const spoken=`${P.name}. ${head}. ${deck} ${war.slice(0,2).map(x=>x.t).join(' ')}`;ov.querySelector('[data-gzk="hear"]').onclick=()=>{if(window.TW)TW.say(spoken,'buttery')};if(window.TW&&TW.readOn())TW.say(spoken,'buttery');
 ov.querySelector('[data-x="close"]').onclick=shut;ov.querySelector('[data-gzk="rep"]').onclick=()=>showReport();
 ov.querySelector('[data-gzk="auto"]').onchange=e=>{try{localStorage.setItem('gl_gaz',e.target.checked?'1':'0')}catch(x){}};
}
/* ---------------- dispatches: the column of messages down the left of the map ----------------
As in Medieval II, each turn's news arrives as a column of icons on the left of the map, one icon for each kind of news:
battles, diplomacy, unrest, generals, research, building, the lakes, news from abroad, world events, and decisions still
to make. Click one to read it, dismiss it when done (or right-click it). Decisions brought by the world's events wait
in the column for an answer, and the season cannot end until they are answered. Messages you have read clear when the
turn ends; unread ones stay. */
let pendQ=[],QA=false,dqN=0;/* decisions waiting (kept in memory, not saved), and the switch that files asks here */
const MK={/* kind: label, icon (24 x 24, drawn in ink) */
 mis:['Orders from home','<path d="M6 3h10l3 3v15H6zM9 8h7M9 11h7M9 14h4"/><circle cx="16" cy="17" r="3"/>'],
 dec:['Decision to make','<path d="M20 3C11 5 7 10 5 20M5 20l2-1M20 3c-1 5-4 9-9 11M9 9l3 3"/>'],
 world:['World event','<path d="M7 4h11a2 2 0 0 1 0 4h-2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1h10M7 4a2 2 0 0 0-2 2v11M7 4a2 2 0 0 1 2 2v2h9M9 11h5M9 14h5"/>'],
 report:['Season report','<path d="M5 3h12l2 2v16H5zM8 8h8M8 12h8M8 16h5"/>'],
 battle:['Battles and sieges','<path d="M4 20 17 7M17 7l2-3 1 1-3 2M20 20 7 7M7 7 5 4 4 5l3 2M3 17l4 4M21 17l-4 4"/>'],
 dip:['Diplomacy','<path d="M3 6h18v13H3zM3 7l9 7 9-7"/><circle cx="12" cy="16" r="1.6"/>'],
 unrest:['Unrest','<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 1 3 3 4 1-3 0-5 0-8z"/>'],
 gen:['Generals','<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.3 6L12 16.5 6.6 19.4l1.3-6L3.4 9.3l6-.7z"/>'],
 res:['Research','<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>'],
 build:['Building and growth','<path d="M13 3l7 7-3 3-7-7zM11 8l-8 8 3 3 8-8"/>'],
 naval:['On the water','<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 10h8M5 14a7 7 0 0 0 14 0M5 14l-1 2M19 14l1 2"/>'],
 other:['News','<path d="M4 4h13v16H6a2 2 0 0 1-2-2zM17 8h3v10a2 2 0 0 1-2 2M7 8h7M7 12h7M7 16h4"/>'],
 abroad:['News from abroad','<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'],
 agent:['Agents','<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'],
 done:['Decision made','<path d="M12 3 20 7v6c0 4-3 7-8 8-5-1-8-4-8-8V7zM8 12l3 3 5-6"/>']};
const REPK={'Agents':'agent','Generals':'gen','Battles and sieges':'battle','Unrest':'unrest','Diplomacy':'dip','Research':'res','Building and growth':'build','On the water':'naval','Other news':'other'};
const dqIcon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${(MK[k]||MK.other)[1]}</svg>`;
/* a painted plate at the head of a scroll, chosen by what the news is about */
function evScene(k,t){t=String(t||'').toLowerCase();if(k==='dip')return'dip';if(k==='unrest')return'unrest';if(k==='res')return'res';if(k==='build')return'build';if(k==='naval')return'naval';if(k==='agent')return'agent';if(k==='gen')return'gen';
 if(/siege|besieg|storm|garrison|walls|fort\b/.test(t))return'siege';if(/fleet|ship|squadron|lake|gunboat|naval/.test(t))return'naval';if(/battle|army|defeat|victory|march|invad|attack|war\b/.test(t))return'battle';
 if(/treaty|peace|alliance|trade|envoy|offer|truce|join/.test(t))return'dip';if(/riot|revolt|fire|plague|sick|fever|unrest|rebel/.test(t))return'unrest';if(/winter|snow|ice|frost/.test(t))return'winter';if(/spy|agent|secret/.test(t))return'agent';
 if(/research|invent|study|discover|college/.test(t))return'res';return k==='battle'?'battle':'town'}
const evPic=(k,t,slim)=>{if(!window.TW||isMob())return'';const sc=evScene(k,t),n=String(t||'').length,yr=st&&st.year,nia=/niagara|queenston|chippawa|fort erie|fort george|lundy|black rock/i.test(String(t||''))&&n%2,nat=/\b(ojibwe|odawa|ottawa|potawatomi|shawnee|miami|wyandot|lenape|sauk|six nations|mohawk|haudenosaunee|cherokee|chickasaw|confederacy of tecumseh|tecumseh|the nations|council fire|warriors)\b/i.test(String(t||''))&&(sc==='dip'||sc==='town'||sc==='agent'||sc==='unrest'),pk=!TW.paintFor?null:nat?TW.paintFor('native',n,yr):/thames|moraviantown|river raisin/i.test(String(t||''))&&(sc==='battle')?'thames_raisin':nia&&(sc==='battle'||sc==='siege'||sc==='town')?'niagara_view':TW.paintFor(sc,n>>1,yr);
 /* a painting of the war for some battles and every few naval reports; the drawn scenes for the rest */
 return`<div class="evpic${slim?' slim':''}${pk?' art':''}">${pk?TW.painting(pk):TW.scene(sc,520,slim?110:170,n)}</div>`};
const whenNow=()=>tf()>1?`${st.year}`:`${SEAS[st.season]} ${st.year}`;
function msgAdd(m){if(!st)return null;st.msgs=st.msgs||[];m.id=st.mid=(st.mid||0)+1;m.turn=st.turn;m.f=m.f||st.player;m.when=m.when||whenNow();m.read=!!m.read;st.msgs.push(m);
 if(st.msgs.length>28)st.msgs.splice(0,st.msgs.length-28);drawQ();return m}
function msgClearTurn(){/* the turn ends: last turn's news goes, read or not; a world event stays until it has been read */
 if(st&&st.msgs)st.msgs=st.msgs.filter(m=>m.k==='world'&&!m.read)}
const myPend=()=>pendQ.filter(d=>d.g===st&&d.f===st.player);
function myMsgs(){return(st&&st.msgs||[]).filter(m=>m.f===st.player)}
function drawQ(){if(!root||!st)return;const Q=root.querySelector('#gcdq');if(!Q)return;const ds=myPend(),ms=myMsgs(),sig=ds.map(d=>d.id).join()+'|'+ms.map(m=>m.id+(m.read?'r':'')).join();if(Q._sig===sig)return;Q._sig=sig;
 const order=k=>k==='world'?0:k==='report'?1:2,list=ms.slice().sort((a,b)=>order(a.k)-order(b.k)||a.id-b.id);
 const item=(id,k,t,cls)=>`<li><button class="dqi k-${k}${cls}" data-m="${id}" aria-label="${esc((MK[k]||MK.other)[0]+': '+t)}">${dqIcon(k)}<span class="dql"><b>${esc((MK[k]||MK.other)[0])}</b>${esc(t)}</span></button></li>`;
 Q.innerHTML=ds.map(d=>item(d.id,'dec',d.t,' new pend')).join('')+list.map(m=>item(m.id,m.k,m.t,m.read?'':' new')).join('')+
  (ms.length>1?`<li><button class="dqc" data-m="clear" title="Dismiss every message except decisions">Dismiss all</button></li>`:'');
 Q.hidden=!Q.children.length;root.querySelector('.mapw').classList.toggle('hasq',!Q.hidden)}
function wireQ(){const Q=root.querySelector('#gcdq');if(!Q||Q._w)return;Q._w=1;
 Q.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b||busy)return;const id=b.dataset.m;
  if(id==='clear'){st.msgs=(st.msgs||[]).filter(m=>m.f!==st.player);drawQ();save();return}
  const d=pendQ.find(x=>x.id===id);if(d)return openDec(d);const m=myMsgs().find(x=>String(x.id)===id);if(m)msgOpen(m)});
 Q.addEventListener('contextmenu',e=>{const b=e.target.closest('[data-m]');if(!b)return;e.preventDefault();const id=b.dataset.m;if(pendQ.some(x=>x.id===id))return;st.msgs=(st.msgs||[]).filter(m=>String(m.id)!==id);drawQ();save()})}
function jumpTo(sid){if(!sid||!POS[sid])return;selS=sid;sel=null;selG=null;cam.x=POS[sid][0];cam.y=POS[sid][1];cam.z=Math.max(cam.z,1.4);clampCam();panel()}
function msgOpen(m){if(m.k==='report'){m.read=true;drawQ();return showReport()}m.read=true;drawQ();const go=[];
 const L=m.lines||[],two=L.some(x=>x.g==='mine')&&L.some(x=>x.g==='near');let gp=null;const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
 const body=m.html||`<div class="dqb">${L.map(x=>{const i=x.sid?go.push(x.sid)-1:-1,hd=two&&x.g!==gp?`<h3>${x.g==='mine'?'Your realm':'Friends and enemies'}</h3>`:'';gp=x.g;return`${hd}<p class="rl${i>=0?' go':''}" ${i>=0?`data-go="${i}"`:''}><span>${esc(cap(x.t))}</span>${i>=0?'<span class="mut">Show</span>':''}</p>`}).join('')}</div>`;
 ov.hidden=false;ov.innerHTML=`<div class="mbox msg"><p class="gk">${esc((MK[m.k]||MK.other)[0])}, ${esc(m.when)}</p><h2>${esc(m.h||m.t)}</h2>${evPic(m.k,(m.h||m.t)+' '+(m.lines||[]).slice(0,3).map(x=>x.t).join(' '),m.lines&&m.lines.length>6)}${body}
  <div class="pick"><button data-mq="drop">Dismiss</button><button data-mq="keep">Close</button></div></div>`;
 const shut=()=>{ov.hidden=true;ov.innerHTML='';panel()};
 ov.querySelectorAll('[data-go]').forEach(e=>e.onclick=()=>{shut();jumpTo(go[+e.dataset.go])});
 ov.querySelector('[data-mq="drop"]').onclick=()=>{st.msgs=st.msgs.filter(x=>x!==m);shut();save()};ov.querySelector('[data-mq="keep"]').onclick=shut}
function openDec(d){/* a decision from the column: answer it now, or leave it for later */ov.hidden=false;
 ov.innerHTML=`<div class="mbox${d.cls?' '+d.cls:''}"><p class="gk">Decision to make, ${esc(d.when)}</p><h2>${esc(d.t)}</h2>${evPic('dec',d.t+' '+d.html.slice(0,300))}${d.html}<div class="pick">${d.btns.map(([k,l,s])=>`<button data-k="${k}">${esc(l)}${s?`<small>${esc(s)}</small>`:''}</button>`).join('')}</div>
  <p class="mut later"><button class="lnk" data-mq="keep">Decide later</button> The season cannot end until you decide.</p></div>`;
 ov.querySelectorAll('.pick button').forEach(b=>b.onclick=()=>{ov.hidden=true;ov.innerHTML='';pendQ=pendQ.filter(x=>x!==d);
  const l=(d.btns.find(x=>x[0]===b.dataset.k)||[])[1]||'';msgAdd({k:'done',t:d.t,html:`${d.html}<p class="chose">You chose: ${esc(l)}.</p>`,read:true,when:d.when});d.res(b.dataset.k);panel()});
 ov.querySelector('[data-mq="keep"]').onclick=()=>{ov.hidden=true;ov.innerHTML='';panel()}}
function queueAsk(title,html,btns,cls){/* called by ask() while the world's events are being told */
 if(btns.length===1){msgAdd({k:'world',t:title,html});return Promise.resolve(btns[0][0])}
 return new Promise(res=>{pendQ.push({id:'d'+(++dqN),g:st,f:st.player,t:title,html,btns,cls,res,when:whenNow()});drawQ()})}
function recordAsk(title,html,btns,k){/* a decision answered in a pop-up while the turn was played out goes in the column too */
 if(!busy||btns.length<2||btns.some(b=>/^(auto|fight|siege|attack|storm|raid|land|retreat|withdraw)$/.test(b[0])))return;
 const l=(btns.find(x=>x[0]===k)||[])[1]||'';msgAdd({k:'done',t:title,html:`${html}<p class="chose">You chose: ${esc(l)}.</p>`,read:true})}
function repToQ(R){/* the season's report, filed as one message for each kind of news */
 msgAdd({k:'report',t:R.label,read:false});const by={};for(const[g,L]of[['mine',R.mine],['near',R.near]])for(const x of L){const k=REPK[repKind(x.t)[1]]||'other';(by[k]=by[k]||[]).push({t:x.t,sid:x.sid,g})}
 for(const k of['battle','dip','agent','unrest','gen','naval','res','build','other'])if(by[k])msgAdd({k,t:(t=>t.charAt(0).toUpperCase()+t.slice(1))(by[k][0].t.replace(/\.$/,'').slice(0,70))+(by[k].length>1?`, and ${by[k].length-1} more`:''),h:by[k].length>1?MK[k][0]:(t=>t.charAt(0).toUpperCase()+t.slice(1))(by[k][0].t.replace(/\.$/,'')),lines:by[k],when:R.label});
 if(R.far.length)msgAdd({k:'abroad',t:`${R.nFar} report${R.nFar>1?'s':''} from abroad`,h:'News from abroad',lines:R.far.map(x=>({t:x.t,sid:x.sid})),when:R.label})}
function qAfterTurn(){/* the turn is over: open the first decision waiting, or else the first world event */
 if(window.CAMP_AUTO||!ov||!ov.hidden||st.done)return;const d=myPend()[0];if(d)return openDec(d);
 const w=myMsgs().find(m=>m.k==='world'&&!m.read&&m.turn===st.turn);if(w)msgOpen(w)}
function ovDismissBtn(){/* the button that closes whatever is open, if it can simply be closed */if(!ov||ov.hidden)return null;const box=ov.querySelector('.mbox');if(!box)return null;
 let b=box.querySelector('[data-mq="keep"],[data-rp="close"],[data-k="close"],[data-k="back"],[data-x="close"]');
 if(!b){const bs=[...box.querySelectorAll('.pick button')];if(bs.length===1)b=bs[0]}
 if(!b)b=[...box.querySelectorAll('button')].find(x=>/^(close|carry on|back|done|cancel|not now|keep playing|continue|back to the map)$/i.test(x.textContent.trim()));return b}
function ovDecorate(){/* a close cross in the corner of anything that can be closed */const box=ov&&ov.querySelector('.mbox');if(!box||box.querySelector('.mx'))return;if(!ovDismissBtn())return;
 const x=document.createElement('button');x.className='mx';x.type='button';x.setAttribute('aria-label','Close');x.title='Close (Esc)';x.textContent='×';x.onclick=()=>{const b=ovDismissBtn();if(b)b.click()};box.prepend(x)}
/* ---------------- settings: text size, colours that work for colour-blind players, spoken replies, keyboard control ----------------
Text size scales the panels, letters and buttons (not the map itself). The colour-blind setting swaps every nation's colour
for one from Paul Tol's palettes, chosen so that neighbours stay apart for the common kinds of colour blindness. */
const CBP=['#4477AA','#EE6677','#228833','#CCBB44','#66CCEE','#AA3377','#332288','#88CCEE','#44AA99','#117733','#999933','#DDCC77','#CC6677','#882255','#AA4499','#77AADD','#EE8866','#EEDD88','#FFAABB','#99DDFF','#44BB99','#BBCC33','#AAAA00','#BBBBBB','#EE7733','#0077BB','#33BBEE','#EE3377'];
const cbOn=()=>{try{return localStorage.getItem('gl_cb')==='1'}catch(e){return false}};
function applyCB(){const on=cbOn();let i=0;for(const f in F){if(F[f].col0==null)F[f].col0=F[f].col;F[f].col=on&&f!=='free'?CBP[i++%CBP.length]:F[f].col0}dirtyOver=true;need=true}
function showOptions(){if(!ov)return;const z=window.TW&&TW.uiz?TW.uiz():1,vox=(()=>{try{return localStorage.getItem('gl_vox')!=='0'}catch(e){return true}})();
 const row=(lab,k,opts,cur)=>`<div class="optr"><span>${lab}</span><div class="pick" role="group" aria-label="${lab}">${opts.map(([v,t])=>`<button class="ab${String(v)===String(cur)?' on':''}" aria-pressed="${String(v)===String(cur)}" data-o="${k}" data-v="${v}">${t}</button>`).join('')}</div></div>`;
 ov.hidden=false;ov.innerHTML=`<div class="mbox" style="width:min(620px,100%)"><h2>Settings</h2>
  ${row('Text size','z',[[1,'Normal'],[1.15,'Large'],[1.3,'Larger']],z)}
  ${row('Panels in your side\'s colours','skin',[['1','Yes'],['0','Navy for all']],window.TW&&TW.skinOn()?'1':'0')}
  ${row('Nation colours','cb',[['0','As painted'],['1','Colour-blind friendly']],cbOn()?'1':'0')}
  ${row('Follow enemy marches','fol',[['1','Camera follows them'],['0','Stay where I am']],followOn()?'1':'0')}
  ${row('Introduce my faction at the start of a campaign','intro',[['1','Yes'],['0','No']],introOn()?'1':'0')}
  ${row("The season's newspaper",'gaz',[['1','Every season'],['0','Off']],gazOn()?'1':'0')}
  ${row('Read aloud: the paper, speeches and advisor','read',[['0','Only when I press Hear'],['1','Always']],window.TW&&TW.readOn()?'1':'0')}
  ${row('Spoken replies in battle','vox',[['1','On'],['0','Off']],vox?'1':'0')}
  ${row('Sound','snd',[['0','Off'],['1','Sound'],['2','Sound and music']],window.AU&&AU.pref?AU.pref():0)}
  <h3>Keys on the campaign map</h3><p class="optk">T towns · F finances · N nation · R research · D diplomacy · A agents · H history · O settings · Tab next army · G next agent · U or Ctrl+Z undo the last march · [ and ] slide the side panels away · arrow keys move the map · + and − zoom · Shift+Enter end the season · Esc clear the selection · ? the full list</p>
  <div class="pick"><button data-o="close" class="ab">Close</button></div></div>`;
 ov.onclick=e=>{const b=e.target.closest('[data-o]');if(!b)return;const k=b.dataset.o,v=b.dataset.v;
  if(k==='close'){ov.onclick=null;ov.hidden=true;ov.innerHTML='';panel();return}
  if(k==='z'&&window.TW)TW.setUiz(+v);if(k==='cb'){try{localStorage.setItem('gl_cb',v)}catch(e){}applyCB()}if(k==='vox'){try{localStorage.setItem('gl_vox',v)}catch(e){}}if(k==='gaz'){try{localStorage.setItem('gl_gaz',v)}catch(e){}}if(k==='intro'){try{localStorage.setItem('gl_intro',v)}catch(e){}}if(k==='fol'){try{localStorage.setItem('gl_follow',v)}catch(e){}}if(k==='read'){try{localStorage.setItem('gl_read',v)}catch(e){}}if(k==='skin'){try{localStorage.setItem('gl_skin',v)}catch(e){}campSkin()}
  if(k==='snd'&&window.AU){AU.setPref(+v);const sb=root.querySelector('#gcsnd');if(sb)sb.textContent=sndLabel()}showOptions()}}
function campKeys(e){/* the campaign by keyboard */if(!root||root.hidden||busy||!ov.hidden||e.altKey)return;if(e.target.closest&&e.target.closest('input,textarea,select'))return;
 if(e.ctrlKey||e.metaKey){if((e.key==='z'||e.key==='Z')&&st){e.preventDefault();undoMove()}return}
 const k=e.key,click=id=>{const b=root.querySelector(id);if(b&&!b.disabled&&!b.hidden){e.preventDefault();b.click()}};
 if(k==='n'||k==='N')click('#gcnat');else if(k==='r'||k==='R')click('#gcres');else if(k==='d'||k==='D')click('#gcdip');else if(k==='a'||k==='A')click('#gcagt');else if(k==='o'||k==='O'){e.preventDefault();showOptions()}else if(k==='t'||k==='T'){e.preventDefault();showRealm('towns')}else if(k==='f'||k==='F'){e.preventDefault();showRealm('fin')}else if((k==='u'||k==='U')&&st){e.preventDefault();undoMove()}else if(k==='?'){e.preventDefault();showKeys()}else if(k==='['){e.preventDefault();ptToggle('l')}else if(k===']'){e.preventDefault();ptToggle('r')}
 else if((k==='h'||k==='H')&&typeof showHistory==='function'&&st&&st.hist&&st.hist.length){e.preventDefault();showHistory()}
 else if(k.startsWith('Arrow')){e.preventDefault();const s=90/cam.z;if(k==='ArrowLeft')cam.x-=s;if(k==='ArrowRight')cam.x+=s;if(k==='ArrowUp')cam.y-=s;if(k==='ArrowDown')cam.y+=s;clampCam();need=true}
 else if(k==='+'||k==='='){cam.z*=1.15;clampCam();need=true}else if(k==='-'||k==='_'){cam.z/=1.15;clampCam();need=true}}

/* gilt marks on a unit's card for what its nation's research has given it, and its battle honours */
const CUPN={acc:['aim','Better aim'],rg:['range','Longer range'],rl:['reload','Faster loading'],dm:['shot','Heavier shot'],mo:['drill','Steadier'],ml:['blade','Better in close fighting']};
function campUps(f,u){if(!window.TW||!TW.upIcon||!window.TH)return'';const s=TH.T[u.t];if(!s)return'';const k=s.gun?'art':s.horse?'cav':s.woods?'war':s.light?'light':s.inf?'inf':null,tm=k&&batMods(f)[k]||{};
 const m=Object.keys(tm).filter(q=>CUPN[q]&&(q==='mo'?tm[q]>0:q==='rl'?tm[q]<.999:tm[q]>1.001));if(u.h&&u.h.length)m.push('hon');if(!m.length)return'';
 const tip=m.map(q=>q==='hon'?'battle honours':CUPN[q][1]).join(', ');return`<span class="ups" title="${tip}">${m.slice(0,4).map(q=>TW.upIcon(q==='hon'?'hon':CUPN[q][0])).join('')}</span>`}
/* ---------------- turning points, the end of a campaign, and short campaigns ----------------
Turning points are noted as they happen: events, big battles, cities taken and lost, wars and peace. The ending screen
shows the standings, the map then and now, the generals' careers and those turning points.
Short campaigns are small, fixed stretches of history with their own goals and an end date. */
function tpAdd(t,f){if(!st||!t)return;st.tp=st.tp||[];const last=st.tp[st.tp.length-1];if(last&&last.t===t)return;st.tp.push({y:st.year,s:st.season,t,mine:f===true||f===st.player||!!f&&allied(f,st.player)?1:0});if(st.tp.length>120)st.tp.shift()}
function paintMap(cv,h){const P=histPixels(),g=cv.getContext('2d');if(baseImg&&baseImg.complete)g.drawImage(baseImg,0,0,cv.width,cv.height);if(!P||!h)return;
 const col=D.P.map(p=>{const f=FKEYS[h.o.charCodeAt(SIDX[p.cap])-48];return hexRGB(F[f]&&f!=='free'?F[f].col:'#7a7466')});const img=g.getImageData(0,0,P.W,P.H),o=img.data;
 for(let k=0;k<P.r.length;k++){const rg=P.r[k];if(rg<0)continue;const c=col[rg];if(!c)continue;const j=k*4;o[j]=o[j]*.45+c[0]*.55;o[j+1]=o[j+1]*.45+c[1]*.55;o[j+2]=o[j+2]*.45+c[2]*.55}g.putImageData(img,0,0)}
function showEnding(win,msg,title){if(!ov||window.CAMP_AUTO)return Promise.resolve('ok');histRec();const pl=st.player,H=st.hist||[],P=histPixels(),c=countProv(),sc=st.scn&&SCN[st.scn.id];
 const rank=Object.keys(F).filter(f=>alive(f)&&f!=='free').map(f=>[f,score(f)]).sort((a,b)=>b[1]-a[1]),me=rank.findIndex(r=>r[0]===pl),show=rank.slice(0,8);if(me>=8)show.push(rank[me]);
 const gens=[...st.armies.filter(a=>a.f===pl).map(a=>({n:a.n,f:a.f,g:gen(a),now:1})),...(st.gone||[]).filter(x=>x.f===pl).map(x=>({n:x.n,f:x.f,g:{rk:x.rk,tr:x.tr,car:x.car},why:x.why}))]
  .sort((a,b)=>((b.g.car||[]).length-(a.g.car||[]).length)).slice(0,6);
 const tps=(st.tp||[]).filter(x=>x.mine).slice(-14);
 const rk=g=>(RANKS[F[pl].troops]||RANKS.us)[g.rk||0];
 ov.hidden=false;ov.innerHTML=`<div class="mbox ppr" style="width:min(980px,100%)">
  <p class="gk ${win?'won':'lost'}">${win?'Victory':'Defeat'}</p><h2 style="margin-top:2px">${esc(title||(sc?sc.n:win?'The century is yours':'The century ends'))}</h2><p>${esc(msg)}</p>${window.TW&&TW.painting&&!isMob()?`<div class="evpic art endpic">${TW.painting(st.year>=1850?(win?'mackinac':'sumter'):(win?'erie':'queenston'))}</div>`:''}
  ${P&&H.length?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:10px 0"><figure style="margin:0"><canvas id="endA" width="${P.W}" height="${P.H}" style="width:100%;border:1px solid #b9ab8c"></canvas><figcaption class="mut" style="font-size:12px">${st.mode==='war'?SEAS[H[0].s]+' ':''}${H[0].y}</figcaption></figure><figure style="margin:0"><canvas id="endB" width="${P.W}" height="${P.H}" style="width:100%;border:1px solid #b9ab8c"></canvas><figcaption class="mut" style="font-size:12px">${st.mode==='war'?SEAS[st.season]+' ':''}${st.year}</figcaption></figure></div>`:''}
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px">
   <div><h3>Standings</h3><table style="width:100%;font-size:13px;border-collapse:collapse">${show.map(([f,s])=>{const i=rank.findIndex(r=>r[0]===f);return`<tr style="${f===pl?'font-weight:600':''}"><td style="padding:2px 6px">${i+1}</td><td style="padding:2px 6px"><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${F[f].col};margin-right:6px"></span>${esc((st.fn[f]&&st.fn[f].name)||F[f].name)}</td><td style="padding:2px 6px;text-align:right" title="Regions at the start, and now">${st.start[f]||0} → ${c[f]||0}</td><td style="padding:2px 6px;text-align:right">${s}</td></tr>`}).join('')}</table></div>
   <div><h3>Your generals</h3>${gens.length?gens.map(x=>`<div style="display:flex;gap:10px;align-items:center;margin:6px 0">${portrait(x.n,x.f,40)}<div><b>${esc(rk(x.g))} ${esc(x.n)}</b>${x.why==='fallen'?' <span class="mut">(fell in battle)</span>':x.why==='replaced'?' <span class="mut">(retired)</span>':''}<div class="mut" style="font-size:12px">${careerLine(x.g)}${(x.g.tr||[]).length?' · '+x.g.tr.map(t=>TRAITS[t].n).join(', '):''}</div></div></div>`).join(''):'<p class="mut">No generals of note.</p>'}</div></div>
  ${tps.length?`<h3>Turning points</h3><ol style="font-size:14px;padding-left:1.2em;columns:2 300px">${tps.map(x=>`<li>${st.mode==='war'||st.scn?SEAS[x.s]+' ':''}${x.y}: ${esc(x.t)}</li>`).join('')}</ol>`:''}
  <div class="pick"><button data-k="hist">See how it unfolded<small>Replay the map, and chart towns, treasure, men and warships over the years</small></button>${sc?`<button data-k="menu">Back to the menu</button>`:''}<button data-k="ok">${sc?'Keep playing on this map':'Carry on'}</button></div></div>`;
 if(P&&H.length){paintMap(ov.querySelector('#endA'),H[0]);paintMap(ov.querySelector('#endB'),H[H.length-1])}
 return new Promise(res=>{ov.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;ov.hidden=true;ov.innerHTML='';
  if(k==='hist')setTimeout(showHistory,50);else if(k==='menu'){close();window.GL.menu()}else panel();res(k)})})}
/* ---------------- short campaigns ---------------- */
const SCN={
 niagara:{n:'The Niagara frontier',when:'Autumn 1812 to autumn 1814',sk:'1812',end:[1814,2],focus:'ftgeorge',
  d:'Forty miles of river between Lake Erie and Lake Ontario, fought over for two years: Queenston Heights, the burning of Newark and Buffalo, Chippawa and Lundy\'s Lane.',
  sides:{gb:{t:['ftgeorge','fterie','york','burlington','ftniagara'],need:5,g:'Hold Fort George, Fort Erie, York and Burlington Heights, and take Fort Niagara across the river.'},
   ny:{t:['ftgeorge','fterie','york','ftniagara','buffalo'],need:5,g:'Take Fort George, Fort Erie and York, and keep Fort Niagara and Buffalo.'}}},
 erie:{n:'Lake Erie and Detroit',when:'Autumn 1812 to summer 1814',sk:'1812',end:[1814,1],focus:'detroit',
  d:'Detroit has fallen to Brock. Harrison must take it back, and whoever holds Lake Erie holds the supply road. Frenchtown, Fort Meigs, Put-in-Bay and the Thames.',
  sides:{gb:{t:['detroit','amherstburg','frenchtown','delaware'],need:4,g:'Hold Detroit, Amherstburg, Frenchtown and the Thames valley at Delaware.'},
   oh:{t:['detroit','amherstburg','frenchtown'],need:3,g:'Take back Detroit and Frenchtown, and take Amherstburg.'}}},
 rebellions:{n:'The Rebellions of 1837',when:'Autumn 1837 to autumn 1839',sk:'1837',end:[1839,2],focus:'sorel',pre:'rebellion',season:2,
  d:'The Patriotes have risen along the Richelieu, and reformers in the London District. Can the rebels hold out long enough for the people to join them?',
  sides:{pat:{t:['sorel','chateauguay','chambly','stjohns'],need:4,g:'Hold Sorel and Châteauguay, and take the forts at Chambly and St. Johns.'},
   lc:{t:['sorel','chateauguay','chambly','stjohns','montreal'],need:5,g:'Take back Sorel and Châteauguay, and keep Chambly, St. Johns and Montreal.'}}},
 fenian:{n:'The Fenian raids',when:'Summer 1866 to summer 1867',sk:'1866',end:[1867,1],focus:'ftgeorge',pre:'fenians',season:1,
  d:'Irish veterans of the Civil War cross from Buffalo and Vermont to hold Canada hostage for Ireland. Ridgeway, Fort Erie and Pigeon Hill.',
  sides:{fen:{t:['ftgeorge','burlington','oxford','longpoint','stjohns','lacolle','sherbrooke'],need:2,g:'Hold any two Canadian towns when the year is out.'},
   gb:{t:['ftgeorge','burlington','oxford','longpoint'],need:4,g:'Keep Fort George, Hamilton, Oxford and Long Point, and drive the raiders out.'}}},
 northshore:{n:'1885: The North Shore',when:'Spring 1885 to summer 1886',sk:'1866',year:1885,end:[1886,1],focus:'michipicoten',season:0,setup:'north1885',
  d:'In the spring of 1885 the Métis and Cree rose on the Saskatchewan, and Canada rushed its militia west along the half-built railway on Lake Superior\'s north shore, marching across the gaps on the ice. This is a what-if: the Anishinaabe of the north shore did not take up arms, but here they do, with Métis buffalo hunters riding beside them.',
  sides:{gb:{nm:'the Dominion of Canada',t:['sault','ftwilliam','michipicoten','nipigon'],need:4,g:'Keep Sault Ste. Marie and Fort William, the ends of the north-shore line, and take Michipicoten and Nipigon.'},
   ojibwe:{nm:'the Anishinaabe of the north shore',t:['michipicoten','nipigon','lapointe','ftwilliam','sault'],need:4,g:'Keep Michipicoten, Nipigon and La Pointe, and take Fort William or Sault Ste. Marie.'}}}};
const SCNSET={north1885:()=>{/* the Dominion of 1885: its name, the century's technologies, the north-shore war and the columns sent west */
 st.fn=st.fn||{};st.fn.gb={name:'Canada',short:'Canadian'};refresh();eraTech(1885);
 st.ev=[...new Set([...st.ev,...EVENTS.map(e=>e.id)])];/* no other history happens in this short campaign */
 declare('ojibwe','gb',true,true);st.fac.ojibwe.gold+=500;st.fac.gb.gold+=400;
 spawn('gb','Otter','North-West Field Force','sault',[['qor',"Queen's Own Rifles",1],['qor','Royal Grenadiers',1],['gat','Gatling gun',1],['art','A Battery',1]]);
 spawn('gb','Middleton','Railway column','ftwilliam',[['line','65th Mount Royal',.9],['qor','90th Winnipeg Rifles',1],['nwmp','North-West Mounted Police',1]]);
 spawn('ojibwe','War chief of Michipicoten','Warriors of the north shore','michipicoten',[['hg','Home Guard',1],['ash','Sharpshooters',1],['ash','Sharpshooters',.9],['cno','Canoe brigade',1],['cno','Canoe brigade',1]]);
 spawn('ojibwe','Métis captain','Métis horsemen','nipigon',[['met','Buffalo hunters',1],['met','Buffalo hunters',.9],['mr','Mounted rifles',1],['rw','Rifle warriors',1]])}};
function startScenario(id,f){if(!SCN[id])return;openFor(()=>scnSetup(id,f))}
async function scnSetup(id,f){const S_=SCN[id];{st=null;const keepA=window.CAMP_AUTO;
 try{window.CAMP_AUTO=1;newGame(f==='pat'||f==='fen'?(S_.pre==='rebellion'?'lc':'gb'):f,S_.sk);st.diff=1;if(S_.season!=null)st.season=S_.season;
  if(S_.year){st.year=S_.year}if(S_.pre){const e=EVENTS.find(x=>x.id===S_.pre);if(e){st.ev.push(e.id);await e.run()}}if(S_.setup&&SCNSET[S_.setup])SCNSET[S_.setup]()}finally{window.CAMP_AUTO=keepA}
 {if(st.dead.includes(f))revive(f);st.player=f;st.finNow={};st.finLast=null;st.finG0=st.fac[f]?st.fac[f].gold:null;st.undo=null;st.scn={id,f,end:S_.end};st.start=countProv();st.home=st.home||{...st.own};st.hist=[];histRec();
  const s=SI[S_.focus];if(s){cam.x=POS[s.id][0];cam.y=POS[s.id][1];cam.z=Math.max(cam.z,1.6)}fogKey='';sel=null;save();
  if(!ov)return;ov.hidden=false;ov.innerHTML='';ask(S_.n,`<p>${esc(S_.d)}</p><p><b>Your goal:</b> ${esc(S_.sides[f].g)}</p><p class="mut">${esc(S_.when)}. The campaign ends then, and you win if the goal is met.</p>`,[['ok','Begin','']]).then(()=>{ov.hidden=true;dirtyOver=true;panel()})}}}
const scnGoal=(f,n)=>{/* in a short campaign each side goes after the towns in its goal */const sc=st&&st.scn;if(!sc)return false;const G=SCN[sc.id].sides[f];return!!(G&&G.t.includes(n))};
function scenarioCheck(){/* true if this short campaign is over and handled */const sc=st.scn;if(!sc)return false;const S_=SCN[sc.id],G=S_.sides[sc.f],pl=st.player;
 const have=G.t.filter(id=>allied(st.own[id],pl)),over=st.year>sc.end[0]||st.year===sc.end[0]&&st.season>=sc.end[1],gone=!alive(pl)||!st.armies.some(a=>a.f===pl)&&!D.S.some(s=>st.own[s.id]===pl);
 if(!over&&!gone)return true;const win=!gone&&have.length>=G.need;
 const msg=`${gone?'Your cause is lost. ':''}${G.g} ${have.length} of ${G.need===G.t.length?G.t.length:G.need+' needed'} held: ${have.map(id=>(st.sn&&st.sn[id])||SI[id].n).join(', ')||'none'}.`;
 st.done={win,msg};save();const dn=st.done;setTimeout(()=>showEnding(win,msg,`${S_.n}: ${win?'victory':'defeat'}`).then(()=>{dn.ack=1;save()}),400);return true}
function scenarioGoalLine(){const sc=st&&st.scn;if(!sc)return'';const G=SCN[sc.id].sides[sc.f],have=G.t.filter(id=>allied(st.own[id],st.player)).length;return`${have} of ${G.need} goal towns held · ends ${SEAS[sc.end[1]]} ${sc.end[0]}`}
/* ---------------- the season's report ----------------
Everything said while a turn is played out is collected, sorted into what touches you and what happens elsewhere, and
shown when the turn ends. Each line that names a place jumps there. The report can be switched off, and reopened from
the footer. */
let repBuf=null;
const repOn=()=>{try{return localStorage.getItem('gl_rep')==='1'}catch(e){return false}};/* off unless asked: the column of messages carries the news */
const quickOn=()=>{try{return localStorage.getItem('gl_fast')==='1'}catch(e){return false}};
let SNAMES=null;
function placeIn(t){/* the settlement a line is about: the longest name it contains */if(!SNAMES)SNAMES=D.S.map(s=>[s.n,s.id]).sort((a,b)=>b[0].length-a[0].length);for(const[n,id]of SNAMES)if(t.includes(n))return id;return null}
function repKind(t){return/\b(envoy|spy|spies|trader|speaker|presents)\b|unmask|buys over|sold to the|squeezed|squeezes/i.test(t)&&!/scouts ride/.test(t)?['•','Agents']:/wounded|captures enemy|promoted|earns a name|retires|takes command|is killed|recovered/.test(t)?['★','Generals']:/falls to|defeats|beats off|destroyed|killed|is taken|surrender|storm|battle|Battle/.test(t)?['⚔','Battles and sieges']:/siege|besieg/.test(t)?['⚔','Battles and sieges']:/rises|revolt|unrest|declares itself free|riot/.test(t)?['🔥','Unrest']:/peace|war on|declares war|alliance|ally|trade agreement|treaty|Treaty|joins/.test(t)?['🕊','Diplomacy']:/Research|research|mastered/.test(t)?['📜','Research']:/completed|launched|opens|grown|begins training|Work begins|railway|canal|Keel/.test(t)?['🔨','Building and growth']:/squadron|warship|ships?\b|Lake|blockad/.test(t)?['⚓','On the water']:['•','Other news']}
function repStart(){repBuf=[]}
function repEnd(label){const items=(repBuf||[]).filter(it=>!/ begins\.$|Peace holds, so a year passes each turn/.test(it.t));repBuf=null;if(!st)return;const pl=st.player;
 const mine=[],near=[],far=[];for(const it of items){const sid=placeIn(it.t),o=sid?st.own[sid]:null,x={...it,sid};
  if(it.f===pl||o===pl||sid&&(st.home&&st.home[sid]===pl))mine.push(x);else if(it.f&&(allied(it.f,pl)||hostile(it.f,pl))||o&&(allied(o,pl)||hostile(o,pl)))near.push(x);else far.push(x)}
 st.rep={label,turn:st.turn,mine,near,far:far.slice(0,14),nFar:far.length};repToQ(st.rep);
 const quietOK=!window.CAMP_AUTO&&ov&&ov.hidden&&!st.done&&!(tutOn&&tutOn());
 if(quietOK&&gazOn()&&alive(pl)){showGazette();return}
 if(repOn()&&(mine.length||near.length)&&!window.CAMP_AUTO&&ov&&ov.hidden&&!st.done&&!(tutOn&&tutOn()&&st.tut.i<12))showReport()}
function showReport(){const R=st&&st.rep;if(!R||!ov)return;const acts=[];
 const group=list=>{const by={};for(const x of list){const[ic,k]=repKind(x.t);(by[k]=by[k]||[]).push([ic,x])}return Object.entries(by).map(([k,xs])=>`<h3 style="margin:10px 0 4px;font-size:15px">${esc(k)}</h3>${xs.map(([ic,x])=>{const i=acts.push(x.sid)-1;return`<div class="rl${x.sid?' go':''}" ${x.sid?`data-go="${i}"`:''}><span>${ic}</span><span>${esc(x.t)}</span>${x.sid?'<span class="mut">›</span>':''}</div>`}).join('')}`).join('')};
 ov.hidden=false;ov.innerHTML=`<div class="mbox" style="width:min(640px,100%);max-height:calc(100% - 20px);overflow:auto"><h2>${esc(R.label)}</h2>
  <style>#gc .rl{display:grid;grid-template-columns:22px 1fr 12px;gap:6px;padding:4px 6px;border-radius:5px;font-size:14px;line-height:1.35}#gc .rl.go{cursor:pointer}#gc .rl.go:hover{background:rgba(255,255,255,.07)}</style>
  ${R.mine.length?`<h3 style="color:#e9c98a;margin-top:4px">Your realm</h3>${group(R.mine)}`:'<p class="mut">A quiet season for you.</p>'}
  ${R.near.length?`<h3 style="color:#e9c98a;margin-top:14px">Friends and enemies</h3>${group(R.near)}`:''}
  ${R.far.length?`<details style="margin-top:12px"><summary class="mut" style="cursor:pointer">Elsewhere (${R.nFar})</summary>${group(R.far)}</details>`:''}
  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px;flex-wrap:wrap">
   <label class="mut" style="font-size:13px"><input type="checkbox" data-rp="auto" ${repOn()?'checked':''}> Open this report after every turn</label>
   <label class="mut" style="font-size:13px" title="Other nations' armies move without being animated, so turns end sooner."><input type="checkbox" data-rp="fast" ${quickOn()?'checked':''}> Quick computer turns</label>
   <button class="hb gold" data-rp="close">Carry on</button></div></div>`;
 ov.querySelectorAll('[data-go]').forEach(e=>e.onclick=()=>{const sid=acts[+e.dataset.go];ov.hidden=true;ov.innerHTML='';selS=sid;sel=null;cam.x=POS[sid][0];cam.y=POS[sid][1];cam.z=Math.max(cam.z,1.4);clampCam();panel()});
 ov.querySelector('[data-rp="auto"]').onchange=e=>{try{localStorage.setItem('gl_rep',e.target.checked?'1':'0')}catch(x){}};
 ov.querySelector('[data-rp="fast"]').onchange=e=>{try{localStorage.setItem('gl_fast',e.target.checked?'1':'0')}catch(x){}};
 ov.querySelector('[data-rp="close"]').onclick=()=>{ov.hidden=true;ov.innerHTML='';panel()}}
/* ---------------- sound on the campaign map (the engine lives with the battles, in index.html) ---------------- */
const sfx=n=>{try{const A=window.AU;if(A&&A.on&&A.sfx&&!window.CAMP_AUTO)A.sfx(n)}catch(e){}};
function sndLabel(){const v=window.AU&&AU.pref?AU.pref():0;return v===2?'♪ Music':v===1?'Sound':'Silent'}
function sndCycle(){if(!window.AU||!AU.setPref)return;AU.setPref((AU.pref()+1)%3);const b=root&&root.querySelector('#gcsnd');if(b)b.textContent=sndLabel();sfx('click')}
let sndLast=0;function sndTick(t){if(!window.AU||!AU.campTick)return;const dt=sndLast?Math.min(.25,(t-sndLast)/1000):0;sndLast=t;try{AU.campTick(dt,st?st.season:0,!!(root&&!root.hidden&&st))}catch(e){}}
/* ---------------- the tutorial: Brock's first seasons on the Niagara ----------------
A short guided start. The player is Upper Canada in autumn 1812, on Easy. A coach card walks through the map, a town,
recruiting, building, research, marching, a siege, diplomacy and ending the season. Each step waits for the player to
do the thing it asks; steps that only explain have a Next button. For the first five seasons nobody attacks the player. */
const TUT_TRUCE=6;
function tutOn(){return!!(st&&st.tut&&!st.tut.done)}
function tutTruce(){return tutOn()&&st.turn<TUT_TRUCE}
function tutMark(k){if(st&&st.tut){st.tut.seen=st.tut.seen||{};st.tut.seen[k]=1}}
function tutBrock(){return st.armies.find(a=>a.f===st.player&&a.tutB)||null}
function tutSetup(){/* clear the far bank so the first siege is a fair test, and mark Brock's army */
 const b=st.armies.find(a=>a.f==='gb'&&a.at==='ftgeorge'&&/Brock/.test(a.n+' '+(a.g&&a.g.n||'')))||st.armies.find(a=>a.f==='gb'&&a.at==='ftgeorge');if(b)b.tutB=1;
 for(const a of st.armies)if(a.at==='ftniagara'&&hostile(a.f,'gb'))a.at='batavia';
 st.tut={i:0,t0:st.turn,seen:{}}}
const TUT=[
 {t:'Welcome to the Niagara',d:()=>`It is autumn 1812. You command ${esc(F[st.player].name0)}, and General Brock holds Fort George at the mouth of the Niagara River. Across the water the Americans hold Fort Niagara.<br><br>Drag the map to move it, and scroll or pinch to zoom. The small map in the corner jumps anywhere you click${isMob()?' (on a small screen, Menu shows it)':''}.`,next:1,at:{sid:'ftgeorge'}},
 {t:'Your town',d:()=>`Click <b>Fort George</b>, the town marked on the map.`,at:{sid:'ftgeorge'},ok:()=>selS==='ftgeorge'},
 {t:'Train a unit',d:()=>`The panel on the left shows what Fort George earns and holds. Gold pays for everything; recruits (men) come from the land around your towns.<br><br>Under <b>Train troops</b>, choose a unit. It will join your army here in a season or two.`,at:{el:'#gcl'},ok:()=>st.train.some(q=>q.f===st.player),keep:()=>{if(selS!=='ftgeorge'&&!sel){selS='ftgeorge'}}},
 {t:'Build',d:()=>`Every settlement has people, and they grow each season. When there are enough, a bigger town hall raises it a level (village, town, city) and lets every other building rise higher.<br><br>Click <b>Buildings and taxes</b> and queue one building in Fort George. Buildings are built one after another; the screen also shows what drives growth, unrest and income, and sets the tax rate.`,at:{el:'#gcl'},ok:()=>st.bq.some(q=>q.f===st.player),keep:()=>{if(selS!=='ftgeorge'&&!sel){selS='ftgeorge'}}},
 {t:'Research',d:()=>`Research makes troops, towns and ships better over time. Open <b>Research</b> at the top and choose something.`,at:{el:'#gcres'},ok:()=>!!st.fac[st.player].res},
 {t:'Your army',d:()=>`Now the army. Click <b>Brock's army</b>, the figure standing beside Fort George.`,at:{army:1},ok:()=>sel&&sel===tutBrock()},
 {t:'Reading an army',d:()=>`The panel lists each unit and its strength, the general and his traits, and how far the army can march this season.<br><br><b>Supply</b> matters: an army far from friendly towns goes hungry, and winter is harder still.`,at:{el:'#gcl'},next:1},
 {t:'Marching across country',d:()=>`The shaded ground around the army is how far it can march this season. Roads are quickest; woods, hills and marsh slow it down.<br><br>Click a town to march there, or click <b>open ground</b> to stop anywhere: an army can wait in the woods, hold a road or meet the enemy in the field. Move the pointer over the map to see the route first; the dashed part is next season.<br><br>Enemy armies and towns have a zone around them that halts a march when you enter it.`,at:{army:1},next:1},
 {t:'March on Fort Niagara',d:()=>`With the army selected, click <b>Fort Niagara</b> across the river. Your men cross at once.<br><br>When they arrive you will be asked whether to <b>lay siege</b> or <b>storm</b> the fort. Storming stone walls is costly, so lay siege.`,at:{sid:'ftniagara'},ok:()=>{const b=tutBrock();return st.own.ftniagara===st.player||(b&&st.siege.ftniagara&&st.siege.ftniagara.by===b.id)}},
 {t:'The siege',d:()=>st.own.ftniagara===st.player?`Fort Niagara is yours already. Taking a town gives you its income and recruits, but its people may resent you at first: watch its unrest.`:`Fort Niagara is besieged. Each season the defenders weaken, and a stone fort falls in ${storesOf('ftniagara')} seasons unless an army comes to relieve it.<br><br>The army panel now has <b>Storm the walls</b>: the longer the siege, the more breached the walls.`,next:1},
 {t:'Diplomacy',d:()=>`War is only half of it. Open <b>Diplomacy</b> at the top.`,at:{el:'#gcdip'},ok:()=>st.tut.seen.dip},
 {t:'Friends and enemies',d:()=>`Each row is another nation. From here you can sign <b>trade agreements</b> (more income for both sides), offer <b>peace on terms</b> (gold, a town, or peace as things stand), and propose <b>alliances</b>.<br><br>Close the window when you are done.`,next:1},
 {t:'Agents',d:()=>`You also have an <b>envoy</b>, a <b>spy</b> and a <b>trader</b>. Select one on the map, or open <b>Agents</b> at the top to see them all, then move them like armies.<br><br>Envoys improve relations and carry offers, spies watch and stir up trouble, and traders earn gold in foreign towns. Foreign agents show on the map only when they come near your own people.`,at:{el:'#gcagt'},next:1},
 {t:'End the season',d:()=>`When you have given your orders, click <b>End season</b>. Everyone else moves, battles are fought, and the year turns.`,at:{el:'#gcend'},ok:()=>st.turn>st.tut.t0},
 {t:'A new season',d:()=>`Each season's news lines up as round icons down the left of the map: battles, reports, world events, agents' news. Click one to read it. A gold <b>decision</b> icon waits for your answer, and the season will not end until you give it.<br><br>The <b>Report</b> button at the bottom sums up the season. The <b>advisor</b> on the right points at the next thing that needs you: click any of its notes to jump there.`,at:{el:'#gcrp'},next:1},
 {t:'Finish the siege',d:()=>st.own.ftniagara===st.player?`Fort Niagara has fallen. Well done.`:`Take Fort Niagara: keep ending seasons until it starves, or select Brock's army and <b>Storm the walls</b>.<br><br>When you storm, or whenever armies meet, you choose to fight the battle yourself in 3D or to let it be decided for you. A battle in open country is fought on the ground where the armies met: the woods, river or lakeshore you see on the map.`,at:{sid:'ftniagara'},ok:()=>st.own.ftniagara===st.player,skipOk:()=>st.turn>=st.tut.t0+4},
 {t:'Your great aim',d:()=>`Every nation has a goal. Open <b>Nation</b> to see yours, how the war is won, and how you stand.`,at:{el:'#gcnat'},ok:()=>st.tut.seen.nat},
 {t:'Over to you',d:()=>`That is the whole of it: towns, armies, sieges, diplomacy and seasons. For the next few seasons the enemy will hold back while you find your feet.<br><br><b>Encyclopedia</b> at the top has a section on playing the campaign, and articles on every unit, nation, agent and technology. Good luck, General.`,next:1,last:1}];
let tutCard=null,tutTimer=0,tutLast=-1;
function tutStep(){return tutOn()?TUT[st.tut.i]:null}
function tutAdvance(){if(!tutOn())return;st.tut.i++;if(st.tut.i>=TUT.length){st.tut.done=1;tutClose()}else tutFocus();save();tutRender()}
function tutFocus(){const s=tutStep();if(!s||!s.at)return;if(s.at.sid){const p=POS[s.at.sid];cam.x=p[0];cam.y=p[1];cam.z=Math.max(cam.z,1.6);clampCam();need=true}else if(s.at.army){const a=tutBrock();if(a){const p=POS[a.at];cam.x=p[0];cam.y=p[1];cam.z=Math.max(cam.z,1.6);clampCam();need=true}}}
function tutClose(){if(tutCard){tutCard.remove();tutCard=null}clearInterval(tutTimer);tutTimer=0;root&&root.querySelectorAll('.tutglow').forEach(e=>e.classList.remove('tutglow'))}
function tutStart(){if(!root||!tutOn())return;if(!document.getElementById('tutcss')){const c=document.createElement('style');c.id='tutcss';c.textContent=`
#tutc{position:absolute;left:12px;bottom:12px;width:min(380px,calc(100% - 24px));z-index:8;background:#1d2620;border:1px solid #e9c98a;border-radius:10px;padding:12px 14px;box-shadow:0 12px 34px rgba(0,0,0,.55);color:#f2eee2;font-size:14px;line-height:1.45}
#tutc h4{margin:0 0 6px;font:400 22px/1.1 "EB Garamond",Georgia,serif;color:#f2e3b8}#tutc .tn{font-size:12px;color:#b9ad92;margin-bottom:4px}
#tutc .tb{display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px}#tutc .tb button.go{min-height:36px;padding:0 16px;border-radius:6px;border:0;background:#e9c98a;color:#1a1a14;font-weight:700;cursor:pointer}
#tutc .wait{font-size:12px;color:#e9c98a}
.tutglow{box-shadow:0 0 0 3px #f2c94c,0 0 18px 4px rgba(242,201,76,.75)!important;animation:tutp 1.2s ease-in-out infinite;position:relative;z-index:6}
@keyframes tutp{50%{box-shadow:0 0 0 3px #f2c94c,0 0 6px 1px rgba(242,201,76,.35)}}
#tutc{left:12px;top:12px;bottom:auto;transition:left .18s,top .18s}#tutc .th{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
#tutc .mn{border:0;background:none;color:#b9ad92;font-size:13px;cursor:pointer;padding:2px 4px;text-decoration:underline}
#tutc.min{width:auto;max-width:min(320px,calc(100% - 24px));padding:7px 12px;cursor:pointer}#tutc.min h4{font-size:17px;margin:0}#tutc.min .tn{margin:0}
#tutc.dock{position:fixed;left:8px!important;top:auto!important;bottom:5px;max-width:min(460px,52vw);padding:5px 12px;border-radius:7px;display:flex;gap:10px;align-items:baseline;transition:none}#tutc.dock h4{font-size:15px}
#gc.mob #tutc{width:min(300px,46%);padding:9px 11px;font-size:12.5px;line-height:1.38}#gc.mob #tutc h4{font-size:17px;margin-bottom:4px}#gc.mob #tutc .tb{margin-top:6px}#gc.mob #tutc .tb button.go{min-height:30px;padding:0 12px}`;document.head.appendChild(c)}
 if(!tutCard){tutCard=document.createElement('div');tutCard.id='tutc';root.querySelector('.mapw').appendChild(tutCard)}
 if(!tutTimer)tutTimer=setInterval(tutTick,400);tutLast=-1;tutFocus();tutRender()}
function tutTick(){if(!tutOn()||!root||root.hidden){if(!tutOn())tutClose();return}const s=tutStep();if(!s)return;tutPlace();
 if(s.keep&&!busy)s.keep();
 if(s.ok&&!busy&&(s.ok()||(s.skipOk&&s.skipOk()))){tutAdvance();panel();return}
 if(s.at&&(s.at.sid||s.at.army))need=true;
 if(tutLast!==st.tut.i)tutRender()}
let tutMin=false,tutUser=null,tutFull=[380,220];/* tutUser: the player opened or folded the card by hand for this step */
function tutPlace(){/* put the card where it covers least of what this step needs: the button it points at, an open window, the panels, the spot on the map */
 if(!tutCard)return;const W=root.querySelector('.mapw'),R=W.getBoundingClientRect(),cw=tutCard.offsetWidth,ch=tutCard.offsetHeight,s=tutStep(),obs=[],m=10;
 const add=(e,w)=>{if(!e||e.hidden||!e.offsetParent&&e!==W)return;const r=e.getBoundingClientRect();if(r.width&&r.height)obs.push([r.left-R.left,r.top-R.top,r.right-R.left,r.bottom-R.top,w])};
 if(s&&s.at&&s.at.el)add(root.querySelector(s.at.el),12);const mb=!ov.hidden&&ov.querySelector('.mbox');if(mb)add(mb,7);
 add(root.querySelector('#gcl'),3);add(root.querySelector('#gcrp'),1);add(root.querySelector('#gcdq'),1.5);add(root.querySelector('#gcmm'),1);add(root.querySelector('#gcview'),.5);
 if(s&&s.at&&(s.at.sid||s.at.army)){let p=null;if(s.at.sid)p=POS[s.at.sid];else{const a=tutBrock();if(a)p=armyPos(a)}if(p){const q=toScr(p[0],p[1]);obs.push([q[0]-R.left-60,q[1]-R.top-60,q[0]-R.left+60,q[1]-R.top+60,6])}}
 const X=[m,(R.width-cw)/2,R.width-cw-m],Y=[m,(R.height-ch)/2,R.height-ch-m],L=root.querySelector('#gcl');if(L&&!L.hidden){const r=L.getBoundingClientRect();X.push(r.right-R.left+m)}
 const dq=root.querySelector('#gcdq');if(dq&&!dq.hidden){const r=dq.getBoundingClientRect();if(r.width)X.push(r.right-R.left+m)}
 const cost=(x,y,w0,h0)=>{let c=0;for(const[a,b,c2,d,w]of obs){const ox=Math.max(0,Math.min(x+w0,c2)-Math.max(x,a)),oy=Math.max(0,Math.min(y+h0,d)-Math.max(y,b));c+=ox*oy*w}return c};
 const bestFor=(w0,h0,cur)=>{const Xs=X.map(x=>x===R.width-cw-m?R.width-w0-m:x===(R.width-cw)/2?(R.width-w0)/2:x),Ys=[m,(R.height-h0)/2,R.height-h0-m];let best=cur,bc=cur?cost(cur[0],cur[1],w0,h0)*.92:1e18;/* stay put unless somewhere is clearly better */
  for(const x of Xs)for(const y of Ys){const xx=clamp(x,m,Math.max(m,R.width-w0-m)),yy=clamp(y,m,Math.max(m,R.height-h0-m)),c=cost(xx,yy,w0,h0);if(c<bc-1){bc=c;best=[xx,yy]}}return[best,bc]};
 if(mb&&root.classList.contains('con')&&tutUser!==true){/* with the console along the bottom, an open window leaves the corner over the overview map free: the card waits there, whole */tutCard.classList.add('cdock');tutCard.classList.remove('dock');tutCard.style.left='';tutCard.style.top='';if(tutMin){tutMin=false;tutRender(true)}return}
 tutCard.classList.remove('cdock');tutCard.classList.toggle('dock',tutMin&&!!mb);if(tutMin&&mb){const want=tutUser!=null?tutUser:true;if(want!==tutMin){tutMin=want;tutRender(true)}return}/* folded while a window is open: it waits in the corner of the footer, over the season's news */
 if(!tutMin)tutFull=[cw,ch];const[best]=bestFor(cw,ch,[parseFloat(tutCard.style.left)||m,parseFloat(tutCard.style.top)||m]);
 tutCard.style.left=best[0]+'px';tutCard.style.top=best[1]+'px';tutCard.style.bottom='auto';
 /* with a window open and no clear spot for the whole card, fold it down to its title until the player opens it */
 const want=tutUser!=null?tutUser:!!(mb&&bestFor(tutFull[0],tutFull[1],null)[1]>tutFull[0]*tutFull[1]*.25);if(want!==tutMin){tutMin=want;tutRender(true)}}
const toScr=(x,y)=>{const r=cv.getBoundingClientRect();return[(x-cam.x)*cam.z+r.left+r.width/2,(y-cam.y)*cam.z+r.top+r.height/2]};
function tutRender(inPlace){if(!tutCard)return;const s=tutStep();if(!s){tutClose();return}if(tutLast!==st.tut.i){tutUser=null;tutMin=false}tutLast=st.tut.i;tutCard.classList.toggle('min',tutMin);
 if(tutMin){tutCard.innerHTML=`<div class="tn">Tutorial · step ${st.tut.i+1} of ${TUT.length} · tap to read</div><h4>${esc(s.t)}</h4>`;tutCard.onclick=()=>{tutUser=false;tutMin=false;tutRender()};}else{tutCard.onclick=null;
 tutCard.innerHTML=`<div class="th"><div class="tn">Tutorial · step ${st.tut.i+1} of ${TUT.length}</div><button class="mn" data-t="min" title="Fold the card down to its title">Fold</button></div><h4>${esc(s.t)}</h4><div>${s.d()}</div><div class="tb"><button class="lk" data-t="skip">${s.last?'':'Leave the tutorial'}</button>${s.next?`<button class="go" data-t="next">${s.last?'Finish':'Next'}</button>`:`<span class="wait">Waiting for you…</span>`}</div>`;
 const n=tutCard.querySelector('[data-t="next"]');if(n)n.onclick=()=>tutAdvance();
 const k=tutCard.querySelector('[data-t="skip"]');if(k&&!s.last)k.onclick=()=>{st.tut.done=1;tutClose();save();panel()};const fm=tutCard.querySelector('[data-t="min"]');if(fm)fm.onclick=e=>{e.stopPropagation();tutUser=true;tutMin=true;tutRender()}}
 root.querySelectorAll('.tutglow').forEach(e=>e.classList.remove('tutglow'));if(s.at&&s.at.el){const e=root.querySelector(s.at.el);if(e)e.classList.add('tutglow')}if(!inPlace)requestAnimationFrame(tutPlace)}
function tutDraw(){/* a pulsing ring on the map target */const s=tutStep();if(!s||!s.at)return;let p=null;
 if(s.at.sid)p=POS[s.at.sid];else if(s.at.army){const a=tutBrock();if(a){const q=armyPos(a);p=[q[0],q[1]-18*ks()]}}if(!p)return;
 const k=ks(),ph=(performance.now()%1200)/1200,r=(22+10*Math.sin(ph*Math.PI*2))*k;cx.save();cx.lineWidth=4*k;cx.strokeStyle=`rgba(242,201,76,${.55+.4*Math.sin(ph*Math.PI*2)})`;cx.beginPath();cx.arc(p[0],p[1],r,0,Math.PI*2);cx.stroke();cx.lineWidth=2*k;cx.strokeStyle='rgba(29,26,22,.8)';cx.beginPath();cx.arc(p[0],p[1],r+3*k,0,Math.PI*2);cx.stroke();cx.restore()}
function tutHold(a){/* during the truce, enemy armies stop short of anything of the player's */if(!tutTruce()||a.f===st.player||!hostile(a.f,st.player)||!a.path)return;
 const i=a.path.findIndex(s=>st.own[s.to]===st.player||armyAt(s.to).some(b=>b.f===st.player)||(st.siege[s.to]&&st.armies.some(b=>b.id===st.siege[s.to].by&&b.f===st.player)));if(i>=0)a.path=a.path.slice(0,i)}
/* ---------------- the encyclopedia's history: what each event was, and the units in plain words ---------------- */
const EVLORE={
 louisiana:{n:'The Louisiana Purchase',y:1803,d:'France sold Louisiana to the United States for about fifteen million dollars, doubling the size of the country overnight. St. Louis and the whole Mississippi valley west of the river became American.'},
 dearborn:{n:'Fort Dearborn',y:1803,d:'Under the Treaty of Greenville the United States claimed a square of land where the Chicago River meets Lake Michigan, and built Fort Dearborn there. It was the seed of Chicago.'},
 prophet:{n:'The Prophet',y:1805,d:'Tenskwatawa, a Shawnee, began preaching that the nations should give up American goods and whisky and return to their own ways. Thousands came to hear him, and his brother Tecumseh turned the movement into a political alliance.'},
 cession1805:{n:'The Cherokee land cessions',y:1805,d:'Tennessee and the federal government pressed the Cherokee to sell hunting grounds on the Duck River and in the Tennessee valley. Each cession pushed settlement deeper into Cherokee country.'},
 boonslick:{n:"Boon's Lick",y:1806,d:"Daniel Boone's sons began making salt at a spring on the Missouri River. Settlers followed, and the Boonslick country became the first American farming district west of St. Louis."},
 confederacy:{n:"Tecumseh's Confederacy",y:1808,d:'Tenskwatawa and Tecumseh founded Prophetstown where the Tippecanoe meets the Wabash. Warriors from many nations gathered there, and Tecumseh argued that no single nation could sell land that belonged to all.'},
 ftwayne1809:{n:'The Treaty of Fort Wayne',y:1809,d:'Governor William Henry Harrison bought about three million acres in what is now Indiana and Illinois from leaders of several nations. Tecumseh rejected the treaty, and it hardened his resistance.'},
 stephenson:{n:'Lower Sandusky',y:1810,d:'Ohio sought the Wyandot land at Lower Sandusky, where the Americans would build Fort Stephenson. In 1813 its small garrison under George Croghan beat off a British and Indigenous attack.'},
 tippecanoe:{n:'Tippecanoe',y:1811,d:"With Tecumseh away recruiting in the south, Harrison marched on Prophetstown. The battle at dawn on 7 November was a costly American win; the town was burned, but the confederacy survived and soon sided with Britain."},
 war1812:{n:'The War of 1812',y:1812,d:'The United States declared war on Britain over the seizure of American sailors, trade restrictions and British support for the western nations. Many Americans expected Canada to fall easily. It did not.'},
 hartford:{n:'The Hartford Convention',y:1814,d:'New England Federalists, hurt by the war and the blockade, met at Hartford to demand changes to the Constitution. Peace arrived before their demands did, and the convention made the Federalists look disloyal.'},
 ghent:{n:'The Treaty of Ghent',y:1815,d:'Signed on Christmas Eve 1814, the treaty put the borders back where they had been before the war. Neither side gained land, but the war settled that Canada would stay British, and broke the western nations\' last great alliance.'},
 eriecanal:{n:'The Erie Canal',y:1825,d:'Opened from Albany to Buffalo in 1825, the canal cut the cost of moving goods from the Great Lakes to New York by about nine tenths. New York City became the gateway to the West.'},
 removal:{n:'The Indian Removal Act',y:1830,d:'Congress gave President Andrew Jackson the power to trade land west of the Mississippi for the homelands of nations in the east. The Cherokee fought it in the courts and won in the Supreme Court, but the government went ahead.'},
 removalwar:{n:'Removal by force',y:1832,d:'Where nations would not leave, states and the army forced them out. The Cherokee Trail of Tears in 1838 killed thousands. In the game a state may be pressed to use force against a nation that refuses to go.'},
 blackhawk:{n:'The Black Hawk War',y:1832,d:'Black Hawk led a band of Sauk and Meskwaki back across the Mississippi to their old lands at Saukenuk. Militia were called out, and the band was hunted down and largely destroyed at Bad Axe.'},
 cholera:{n:'Cholera',y:1832,d:'Cholera came up the St. Lawrence with immigrant ships in 1832 and spread along the lakes and rivers, killing thousands in Quebec, Montreal and the towns beyond. Quarantine stations such as Grosse Île were set up to hold the ships.'},
 panic1837:{n:'The Panic of 1837',y:1837,d:'A speculative boom in land and canals collapsed. Banks stopped paying out in gold, trade fell away and a long depression followed on both sides of the border.'},
 rebellion:{n:'The Rebellions of 1837 and 1838',y:1837,d:'In Lower Canada the Patriotes under Louis-Joseph Papineau, and in Upper Canada reformers under William Lyon Mackenzie, rose against rule by appointed governors and their friends. Both risings were put down, but they led to responsible government a decade later.'},
 caroline:{n:'The Caroline affair',y:1838,d:'Canadian militia crossed the Niagara by night, seized the American steamer Caroline, which was supplying the rebels on Navy Island, set it on fire and sent it over the falls. One American was killed, and war between Britain and the United States seemed close.'},
 aroostook:{n:'The Aroostook War',y:1839,d:'Lumbermen and militia from Maine and New Brunswick faced each other over the disputed timber country of the Aroostook valley. No battle was fought, and the Webster-Ashburton Treaty of 1842 drew the border.'},
 mexicanwar:{n:'The Mexican War',y:1846,d:'The United States went to war with Mexico over Texas and the lands to the west. Volunteers marched from every state, and the peace of 1848 gave the United States California and the Southwest.'},
 famine:{n:'The famine ships',y:1847,d:'The Great Famine drove hundreds of thousands from Ireland. Many crossed in crowded, fever-ridden ships; at Grosse Île and on the wharves of Montreal and Kingston thousands died of typhus, and many of the survivors settled in the lake country.'},
 goldrush:{n:'The California Gold Rush',y:1849,d:'Gold found in California in 1848 drew young men from every state and colony. Towns in the east lost workers and soldiers to the rush west.'},
 fugitive:{n:'The Fugitive Slave Act',y:1850,d:'The law forced Northern officials to help return people who had escaped slavery. Thousands more followed the Underground Railroad to Upper Canada, settling at St. Catharines, Chatham, Amherstburg and elsewhere.'},
 reciprocity:{n:'The Reciprocity Treaty',y:1854,d:"Lord Elgin's treaty gave free trade in timber, grain, fish and other natural products between British North America and the United States, and opened Canadian fisheries to Americans."},
 reciprocityend:{n:'The end of Reciprocity',y:1866,d:'Angry at British sympathy for the Confederacy, Congress ended the Reciprocity Treaty in 1866. The loss of the American market was one push toward Confederation.'},
 secession:{n:'Secession and the Civil War',y:1861,d:'After Abraham Lincoln was elected, eleven Southern states left the Union to defend slavery and formed the Confederate States. Four years of war followed, the bloodiest in American history.'},
 fenians:{n:'The Fenian raids',y:1866,d:'The Fenian Brotherhood, Irish veterans of the Civil War, crossed into Canada hoping to hold it hostage for Ireland\'s freedom. At Ridgeway they beat Canadian militia, then fell back across the Niagara.'},
 confederation:{n:'Confederation',y:1867,d:'The Province of Canada, Nova Scotia and New Brunswick united as the Dominion of Canada on 1 July 1867, partly for defence against the United States and partly to build a railway and a market of their own.'},
 redriver:{n:'The Red River resistance',y:1869,d:'When Canada bought Rupert\'s Land from the Hudson\'s Bay Company, the Métis at Red River, led by Louis Riel, set up a provisional government and would not be annexed without terms. The Manitoba Act of 1870 made Red River a province, and Colonel Wolseley\'s expedition went west anyway.'},
 fenians1870:{n:'The Fenian raid of 1870',y:1870,d:"John O'Neill led another Fenian raid from Vermont. Canadian militia stopped it at Eccles Hill, and a U.S. marshal arrested O'Neill on the American side of the border."},
 washington1871:{n:'The Treaty of Washington',y:1871,d:'Britain and the United States agreed to send the Alabama claims, for damage done by Confederate raiders built in British yards, to arbitration at Geneva. Britain paid $15.5 million, and the fisheries and the San Juan boundary were settled too.'},
 fires1871:{n:'The great fires of 1871',y:1871,d:'After a long drought, fire destroyed much of Chicago on 8 October 1871. On the same night the Peshtigo fire in Wisconsin killed well over a thousand people, and fires swept across Michigan.'},
 panic1873:{n:'The Panic of 1873',y:1873,d:'The failure of Jay Cooke\'s railway bank in New York, following a crash in Vienna, set off a long depression. Prices fell, mills closed and unemployment was high for years.'},
 strike1877:{n:'The Great Railroad Strike',y:1877,d:'After repeated wage cuts, railway workers walked off the job at Martinsburg in West Virginia, and the strike spread along the lines to Pittsburgh, Chicago and beyond. Militia and federal troops broke it, with many killed.'},
 nwrebellion:{n:'The North-West Rebellion',y:1885,d:'Louis Riel returned from exile, and the Métis at Batoche took up arms, joined by some Cree. Militia rushed west on the unfinished Canadian Pacific Railway put it down. Riel was tried and hanged at Regina, which divided Quebec and Ontario for a generation.'},
 klondike:{n:'The Klondike Gold Rush',y:1897,d:'Gold found on a creek of the Yukon drew tens of thousands north over the Chilkoot and White passes. The North-West Mounted Police held the passes and collected customs.'}};
/* what each kind of soldier was, and how to use him */
const UNLORE={
 line:'The backbone of the British army: regulars trained to stand in a two-deep line and deliver steady volleys. Strong in a firefight and with the bayonet; slow and vulnerable to fire from the flank.',
 reg:'American regulars, trained and drilled much like the British. By 1814 regiments under Winfield Scott could stand against the best. In later years they carry rifled muskets and then breech-loaders.',
 lt:'Light infantry fight in open order, using cover and picking targets. Good in woods and for screening the line; weaker in a stand-up fight or against cavalry in the open.',
 rif:'Riflemen carry the slower-loading but far more accurate rifle. Deadly from cover at long range, especially against officers and gunners; avoid close combat.',
 can:'Canadian and colonial militia: farmers called out for the campaign. Cheap and numerous, steady behind walls and fences, but quick to break in the open.',
 mil:'Volunteers and militia called up by the states. Cheap and plentiful; enthusiastic, but untrained troops waver under fire and are easily routed.',
 war:'Warriors of the Indigenous nations fight in loose order, moving quickly through woods and swamps and striking from cover. Superb in ambush and pursuit; they will not stand in a line to trade volleys.',
 cav:'Mounted riflemen ride to battle and fight on horseback or on foot, like the Kentucky riflemen at the Thames. Fast; their charge can break a line already shaken.',
 drg:'Dragoons are true cavalry, armed with sabre and carbine. Their charge breaks wavering infantry and runs down fugitives; they lose badly against a square or a steady line\'s fire.',
 art:'Field artillery: smoothbore guns firing round shot at long range and canister at close range, later rifled guns. Breaks up lines and batters walls; easy prey if left unguarded.',
 zou:'Zouaves wore the dash of the French African army and were among the best-drilled volunteers of the Civil War. Fast, hard-hitting and steady.',
 shp:'Sharpshooters armed with target rifles, such as Berdan\'s regiments. The longest-ranged infantry in the game; keep them far from the enemy.',
 mi:'Mounted infantry ride to the fight and dismount, carrying repeating rifles by the end of the Civil War. Fast to place, strong in a firefight.',
 gat:'The Gatling gun, a hand-cranked rapid-fire weapon adopted after the Civil War. Devastating against massed troops in the open at medium range.',
 sco:'Small parties of scouts who move fast through any country and see further than anyone else, even into woods. They find the enemy and screen your army; they cannot hold a line.',
 rw:'Warriors armed with good trade rifles. They outrange most muskets and fight from cover like any warriors, but load more slowly.',
 chf:'A war chief and the best fighters of his band. Fierce in close combat, and every warrior fighting near them in the woods takes heart.',
 gre:'The tallest and steadiest men of each British regiment, formed into their own battalion. The best line infantry in the game, and the most expensive.',
 uct:'Regiments of Black soldiers, many of them formerly enslaved, raised for the Union from 1863. Nearly 180,000 served; at Fort Wagner, Nashville and Petersburg they fought with a determination that silenced their doubters.',
 eng:'Sappers and pioneers. Weak in a fight, but they dig rifle pits in any era and twice as fast as other troops, and an army that brings them takes forts sooner.',
 rep:'Union cavalry armed with Spencer repeating carbines, which fire seven shots before reloading. Fast, and fearsome in a firefight; still horsemen, and vulnerable to steady infantry.',
 rkt:'The Royal Artillery\'s Congreve rockets. Inaccurate, about a third go astray, and they do little real damage, but their noise and fire break the nerve of militia and horses. Used at Bladensburg and Lundy\'s Lane.',
 hart:'Light guns drawn by horses, with mounted gunners, that keep up with cavalry. Quick to move and to come into action; a lighter shot than the field batteries.',
 how:'Heavy siege guns and howitzers. Very slow to move, but they hit harder than anything else and smash walls in half the time.',
 hg:'Indigenous companies drilled to fight in line with rifle-muskets, like the Six Nations militia and the Indian Home Guard regiments of the Civil War. They give a nation\'s army something that can hold open ground.',
 ash:'Marksmen of the hunt formed into their own companies, after Company K of the 1st Michigan Sharpshooters: Ojibwe, Odawa and Potawatomi soldiers who served at the Wilderness and Petersburg. Long range from cover.',
 mr:'Horsemen with carbines who ride to the fight and shoot mounted or on foot, like the Cherokee Mounted Rifles of the Civil War. Faster and harder-hitting than mounted warriors.',
 met:'Métis hunters of the buffalo plains, who could reload at the gallop. Superb horsemen and marksmen, as the North-West Rebellion showed at Duck Lake and Fish Creek.',
 cno:'Boatmen of the lakes and rivers. Weak in a fight, but an army with canoe brigades crosses any lake from shore to shore in its own boats, with no warships or steamers needed, and is hard to catch on the water. Kahnawake and Akwesasne boatmen were famous enough that the British hired them for the Nile in 1884.',
 qor:'The volunteer rifle regiments raised in the Canadas after the Militia Act of 1855, such as the Queen\'s Own Rifles who fought at Ridgeway. Better trained than the sedentary militia, in rifle green.',
 nwmp:'The North-West Mounted Police, raised in 1873 to keep order in the West. Few, steady, well armed and well mounted.',
 gen:'The general and his staff. His presence steadies the units near him; from him come the orders to Rally, to stand Steady and to Fire by volley. Lose him and the whole army is shaken.'};
/* ---------------- custom battles: pick an era, two armies on a budget, and a battlefield from the map ----------------
Built on the campaign's own battle generator. The campaign in memory is set aside while the field is laid out and put
back afterwards, so a custom battle never touches a saved campaign. */
const CERA={
 '1813':{n:'The War of 1812',sk:'1812',year:1813,season:1,f:['gb','lc','conf','us','ny','oh','ky'],sites:['ftgeorge','york','detroit','frenchtown','moraviantown','chateauguay','prescott','buffalo','kingston','burlingtonvt','montreal']},
 '1838':{n:'The rebellions of 1837 and 1838',sk:'1837',year:1838,season:3,f:['gb','lc','pat','us','ny','six','ojibwe'],sites:['sorel','chambly','chateauguay','montreal','prescott','york','delaware','kingston','burlington']},
 '1862':{n:'The Civil War',sk:'1861',year:1863,season:1,f:['us','ny','pa','oh','csa','gb','ojibwe'],sites:['richmond','petersburg','harrisburg','nashville','baltimore','washington','pittsburgh','cincinnati','wheeling','staunton']},
 '1885':{n:'The last campaigns',sk:'1866',year:1885,fn:{gb:{name:'Canada',short:'Canadian'}},season:1,f:['gb','us','ojibwe','odawa','six'],sites:['sault','ftwilliam','michipicoten','nipigon','lapointe','mackinac','saginaw','greenbay','manistee']},
 '1866':{n:'The Fenian raids',sk:'1866',year:1866,season:1,f:['fen','gb','lc','us','six'],sites:['ftgeorge','buffalo','burlingtonvt','oxford','montreal','stjohns','prescott','burlington']}};
let customLast=null;
const eraNames=(sk,yr)=>{/* names that changed after the start the era borrows */const E=Object.values(CERA).find(e=>e.sk===sk&&e.year===yr);if(E&&E.fn){Object.assign(st.fn,E.fn);refresh()}};
function withTemp(sk,fn,yr){const keep=st,keepPB=pendingBattle;try{newGame('gb',sk);if(yr){st.year=yr;eraTech(yr);eraNames(sk,yr)}return fn()}finally{st=keep;pendingBattle=keepPB}}
function customUnits(f){/* what this nation could field in this era, with its cost */const tr=F[f].troops,tk=st.fac[f]?st.fac[f].tech:[],techs=new Set(tr==='ind'?(st.fac.conf||{tech:[]}).tech.concat(tk):tk);
 return Object.entries(U).filter(([t,u])=>unitOK(f,t)&&(!u.tech||techs.has(u.tech))&&(!(tr==='ind'&&u.tech_ind)||techs.has(u.tech_ind))).map(([t,u])=>{const sg=sigOf(f);return{t,n:sg&&sg.t===t?sg.n+' ★':u.n,c:CPTS(t,f)}})}
/* custom-battle points: fighting value from the tests, with a nation's signature troops dearer */
/* Indigenous troops are worth most in the middle decades, with rifles and horses but before rifled muskets and breech-loaders */
const BV={war:95,rw:115,chf:110},INDY=y=>y<1830?1:y<1849?1.12:y<1866?.95:.9,CPTS=(t,f)=>{const sg=f&&sigOf(f),y=st?st.year:1813;return Math.round((BV[t]||U[t].p*12)*(f&&F[f].troops==='ind'?INDY(y):1)*(sg&&sg.t===t?sg.p:1)/5)*5};
function eraTech(year){/* every nation has what its kind could have by this year */for(const f in st.fac){const tr=F[f]&&F[f].troops;if(!tr)continue;const want=D.TECH.filter(x=>x.y<=year&&(tr==='ind'?x.for==='ind':x.for==='state')).map(x=>x.id);st.fac[f].tech=[...new Set([...(st.fac[f].tech||[]),...want])].filter(t=>TECHI[t])}}
function customInfo(era){const E=CERA[era];if(!E)return null;return withTemp(E.sk,()=>({n:E.n,year:E.year,
 f:E.f.filter(f=>F[f]).map(f=>({id:f,n:(st.fn[f]&&st.fn[f].name)||F[f].name,col:F[f].col,units:customUnits(f)})),
 sites:E.sites.filter(id=>SI[id]).map(id=>({id,n:SI[id].n,k:SI[id].k}))}),E.year)}
function customFill(era,f,budget){/* a sensible army for the money: mostly foot, some guns, a little horse, the rest light troops, with a few of the nation's best */return withTemp(CERA[era].sk,()=>{const us=customUnits(f),by=t=>us.find(u=>u.t===t),pick=a=>{const c=a.map(by).filter(Boolean);return c.length?c[Math.floor(Math.random()*c.length)]:null},out=[];let left=budget;
 const main=['line','reg','hg','war'].map(by).find(Boolean)||us[0],elite=pick(['gre','uct','zou','chf','hg','nwmp']),cheap=['can','mil','war'].map(by).find(Boolean),light=['ash','qor','shp','rif','lt','rw','sco'].map(by).filter(Boolean),gun=pick(['art','hart'])||pick(['rkt','how']),gun2=pick(['art','rkt','how','gat']),horse=pick(['cav','drg','rep','mi','mr','met','nwmp']);
 const sg_=sigOf(f),sgU=sg_&&by(sg_.t)&&!KGUN[sg_.t]?by(sg_.t):null;/* a nation fields plenty of its signature troops */
 const want=[main,main,gun,sgU||light[0],elite||main,horse,sgU||cheap,light[1]||main,gun2||gun,sgU||main,cheap,light[0]].filter(Boolean);
 for(const u of want){if(out.length>=14)break;if(u.c<=left){out.push(u.t);left-=u.c}}
 while(out.length<14&&cheap&&cheap.c<=left){out.push(cheap.t);left-=cheap.c}
 for(let k=0;k<out.length&&left>0;k++){const cur=by(out[k]);const up=[elite,main,light[0]].filter(x=>x&&x.c>cur.c&&x.c-cur.c<=left).sort((a,b)=>b.c-a.c)[0];if(cur===cheap&&up&&cur!==sgU){out[k]=up.t;left-=up.c-cur.c}}return out},CERA[era].year)}
const ORD=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
function customBattle(cfg){/* cfg: {era, site, a, b, ua, ub, role:'att'|'def'|'town', vet, diff} */const E=CERA[cfg.era];if(!E)return false;customLast=cfg;
 let sc,side;const keep=st,keepPB=pendingBattle;
 try{newGame(cfg.a==='gb'?'us':'gb',E.sk);st.year=E.year;st.season=E.season;st.mode='war';eraTech(E.year);eraNames(E.sk,E.year);
  for(const f of[cfg.a,cfg.b]){if(st.dead.includes(f))revive(f);if(F[f].troops==='ind'&&st.fac.conf)st.fac[f].tech=[...new Set([...(st.fac[f].tech||[]),...st.fac.conf.tech])]}
  const pool=E.sites.filter(id=>SI[id]),site=cfg.site&&SI[cfg.site]?cfg.site:pool[Math.floor(Math.random()*pool.length)];
  const mk=(f,list)=>{const cnt={};return{id:st.nid++,f,n:(GENS[f]||GENS[F[f].troops==='ind'?'conf':F[f].troops]||['Colonel'])[Math.floor(Math.random()*3)],title:'',at:site,from:site,mp:0,path:[],
   u:list.map(t=>{cnt[t]=(cnt[t]||0)+1;return{t,n:`${ORD(cnt[t])} ${U[t].n}`,s:1,v:cfg.vet||0}})}};
  const A=mk(cfg.a,cfg.ua),B=mk(cfg.b,cfg.ub);for(const x of[A,B])x.g={xp:XPR[1],rk:1,tr:[],w:0,y0:st.year,car:[]};/* equal commanders: no famous names' traits */if(B.n===A.n)B.n=(GENS[cfg.b]||['Colonel'])[3]||'Colonel';
  const iAtt=cfg.role==='att',att=iAtt?A:B,def=iAtt?B:A,atTown=cfg.role==='town';
  st.own[site]=def.f;
  sc=genScenario(att,[def],[],site,null,atTown,[],[]);const[aS,dS]=sides(att.f,def.f);side=iAtt?aS:dS;setSideNames(att.f,def.f);
  sc.name=`${SI[site].n}`;sc.date=`${SEAS[E.season]} ${E.year}`;sc.place=`${E.n}: a custom battle`;sc.hist='A custom battle. Nothing carries back to a campaign.';
  sc.blurb=`${A.n} commands the ${F[cfg.a].name}; ${B.n} the ${F[cfg.b].name}. ${iAtt?'You attack.':atTown?'You hold the town.':'You hold the field.'}`}
 finally{st=keep;pendingBattle=keepPB}
 if(root)root.hidden=true;window.GL.brief(sc,side,{mode:'custom',diff:cfg.diff!=null?cfg.diff:1});return true}
/* ---------------- two players at one computer ----------------
Each player gives orders in turn; between them a cover hides the map until the next player is ready. When the last player
ends the turn, the world moves: every computer nation acts, battles are fought, and the first player takes over again.
Each player keeps their own fog of war. Agreements between the two players are made in person and always accepted. */
const isHuman=f=>!!st&&(f===st.player||(st.hot||[]).includes(f));
let hotCover=null;
function hotSwitch(f){st.fogs=st.fogs||{};st.fogs[st.player]=st.fog;if(typeof finSwap==='function')finSwap(st.player,f);st.undo=null;st.player=f;st.fog=st.fogs[f]||{exp:{},mem:{}};fogKey='';sel=null;selS=null;preview=null;dirtyOver=true;
 const a=st.armies.find(x=>x.f===f),s=a?SI[a.at]:D.S.find(x=>st.own[x.id]===f);if(s){cam.x=POS[s.id][0];cam.y=POS[s.id][1]}fogUpdate(true)}
function hotHand(){/* hide the map until the next player is at the keyboard */if(!root||window.CAMP_AUTO)return;const f=st.player,i=st.hot.indexOf(f)+1;
 if(!hotCover){hotCover=document.createElement('div');hotCover.style.cssText='position:absolute;inset:0;z-index:30;background:#101712;display:grid;place-items:center;text-align:center;padding:20px';root.appendChild(hotCover)}
 hotCover.style.display='grid';hotCover.innerHTML=`<div><p class="mut" style="margin:0 0 6px">Player ${i} of ${st.hot.length}</p><h2 style="font:400 40px/1.1 "EB Garamond",Georgia,serif;margin:0 0 10px;color:${F[f].col}">${esc(F[f].name)}</h2><p class="mut" style="margin:0 0 18px">Pass the computer to the player of ${esc(F[f].name)}. ${SEAS[st.season]} ${st.year}.</p><button class="hb gold" data-hot="go" style="min-height:48px;padding:0 26px;font-size:16px">Show my turn</button></div>`;
 hotCover.querySelector('[data-hot="go"]').onclick=()=>{hotCover.style.display='none';panel();if(introDue(st.player)){factionIntro(st.player).then(()=>save());return}if(st.rep&&st.hot.indexOf(st.player)===0&&repOn()&&ov&&ov.hidden)showReport()}}
async function hotEnd(){/* returns true when the turn passes to the next player instead of the world moving */if(!st.hot||st.hot.length<2)return false;const i=st.hot.indexOf(st.player);if(i<0||i>=st.hot.length-1)return false;
 busy=true;for(const a of st.armies.filter(a=>a.f===st.player&&a.path&&a.path.length))await march(a);save();
 let nx=i+1;while(nx<st.hot.length&&!alive(st.hot[nx]))nx++;if(nx>=st.hot.length){busy=false;return false}
 hotSwitch(st.hot[nx]);busy=false;panel();save();hotHand();return true}
function hotAfterWorld(){if(!st.hot||st.hot.length<2)return;const first=st.hot.find(f=>alive(f));if(!first)return;if(first!==st.player)hotSwitch(first);hotHand()}
/* ---------------- the seasons on the campaign map ----------------
Winter whitens the land (more in the north) and freezes the lakes and rivers; autumn turns the woods to rust and gold;
spring greens a little. Built once per season from the region map, where the ocean is told apart from inland water by
filling outward from the open Atlantic. */
const seasonCv={};let oceanMask=null;
function buildOcean(){const W=provData.width,H=provData.height,d=provData.data,m=new Uint8Array(W*H),q=new Int32Array(W*H);let qh=0,qt=0;
 const water=i=>d[i*4]===255;const seed=i=>{if(water(i)&&!m[i]){m[i]=1;q[qt++]=i}};
 for(let x=W-1;x>=W*.7;x-=3)seed((H-1)*W+x);for(let y=H-1;y>=H*.5;y-=3)seed(y*W+W-1);
 while(qh<qt){const i=q[qh++],x=i%W,y=(i/W)|0;if(x>0&&!m[i-1]&&water(i-1)){m[i-1]=1;q[qt++]=i-1}if(x<W-1&&!m[i+1]&&water(i+1)){m[i+1]=1;q[qt++]=i+1}if(y>0&&!m[i-W]&&water(i-W)){m[i-W]=1;q[qt++]=i-W}if(y<H-1&&!m[i+W]&&water(i+W)){m[i+W]=1;q[qt++]=i+W}}
 oceanMask=m}
function seasonLayer(se){if(se===1||!provData)return null;if(seasonCv[se])return seasonCv[se];if(!oceanMask)buildOcean();
 const W=provData.width,H=provData.height,d=provData.data,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),img=g.createImageData(W,H),o=img.data;
 const nz=(x,y)=>.5+.25*Math.sin(x*.013+Math.sin(y*.011)*2)+.15*Math.sin(y*.031-x*.017)+.1*Math.sin(x*.07+y*.05);
 for(let y=0;y<H;y++){const north=1-y/H;for(let x=0;x<W;x++){const i=y*W+x,j=i*4,water=d[j]===255,n=nz(x,y);
  if(se===3){if(water){if(oceanMask[i])continue;o[j]=226;o[j+1]=238;o[j+2]=246;o[j+3]=Math.round(150*(.55+.45*north)*(.8+.4*n))}
   else{const a=clamp(.12+.62*north*north+.12*n,0,.66);o[j]=246;o[j+1]=248;o[j+2]=252;o[j+3]=Math.round(255*a)}}
  else if(se===2){if(water)continue;const a=clamp((.07+.1*north)*(.6+n),0,.2);o[j]=196+Math.round(40*n);o[j+1]=104+Math.round(50*n);o[j+2]=34;o[j+3]=Math.round(255*a)}
  else if(se===0){if(water)continue;o[j]=120;o[j+1]=170;o[j+2]=80;o[j+3]=Math.round(255*.05*(.6+n))}}}
 g.putImageData(img,0,0);seasonCv[se]=c;return c}
function drawSeason(){if(!st)return;const L=seasonLayer(st.season);if(L)cx.drawImage(L,0,0,D.W,D.H)}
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
/* ---------------- managing the regiments of an army (Total War's unit cards) ----------------
Click unit cards to select them, then split them off as a new army, send them to another of your armies standing in the
same place, or dismiss them (their men go home and swell the nation's manpower). Two armies in the same place can be
joined into one. Units keep their marching distance: a unit that has already marched this season does not gain any by
changing armies. */
let uSel={id:null,set:new Set()};
function uSelOf(a){/* the picks are by place in the line, so they lapse when the line changes */const sig=a?a.u.map(u=>u.n).join('|'):'';if(!a||uSel.id!==a.id||uSel.sig!==sig)uSel={id:a?a.id:null,sig,set:new Set()};return uSel.set}
const samePlace=(a,b)=>a!==b&&a.f===b.f&&a.at===b.at&&inField(a)===inField(b)&&(!inField(a)||Math.hypot(a.x-b.x,a.y-b.y)<40);
const matesOf=a=>st.armies.filter(b=>samePlace(a,b));
const canManage=a=>!!a&&a.f===st.player&&isHuman(a.f);
function newArmyLike(a,units){const f=a.f,names=GENS[f]||GENS[F[f].troops==='ind'?'conf':F[f].troops]||['Officer'],used=new Set(st.armies.map(x=>x.n));let n=names.find(x=>!used.has(x));if(!n)n=names[st.nid%names.length]+' '+['II','III','IV','V'][st.nid%4];
 const b={id:st.nid++,f,n,title:'Detached command',at:a.at,from:a.from||a.at,u:units,mp:a.mp,path:[]};if(inField(a)){b.x=a.x+14;b.y=a.y+10;b.fld=true;b._at=a.at}st.armies.push(b);return b}
function dropArmy(a,why){if(a.u.length)return;retireGen(a,why);st.armies=st.armies.filter(x=>x!==a);if(sel===a)sel=null}
function splitOff(a,idx){if(!idx.length||idx.length>=a.u.length)return null;const keep=[],go=[];a.u.forEach((u,i)=>(idx.includes(i)?go:keep).push(u));a.u=keep;const b=newArmyLike(a,go);uSel={id:null,set:new Set()};
 say(`${go.length} unit${go.length>1?'s':''} split off from ${a.n}'s army under ${b.n}.`,a.f);return b}
function moveUnits(a,b,idx){if(!samePlace(a,b))return 0;if(idx.length>=a.u.length&&gen(a).rk>gen(b).rk&&a.u.length+b.u.length<=12)return mergeArmy(a,b);const room=12-b.u.length;if(room<=0)return 0;const pick=idx.slice(0,room),go=[],keep=[];a.u.forEach((u,i)=>(pick.includes(i)?go:keep).push(u));
 a.u=keep;b.u.push(...go);b.mp=Math.min(b.mp,a.mp);uSel={id:null,set:new Set()};if(!a.u.length){say(`${a.n} hands his last units to ${b.n} and goes home.`,a.f);dropArmy(a,'retired');sel=b}else say(`${go.length} unit${go.length>1?'s':''} join ${b.n}'s army.`,a.f);return go.length}
function mergeArmy(a,b){/* the combined army goes to the senior of the two generals; the other hands over his command */
 const ga=gen(a),gb=gen(b);if(ga.rk>gb.rk&&b.u.length+a.u.length<=12+0&&samePlace(a,b)){const n=b.u.length;a.u.push(...b.u);b.u=[];a.mp=Math.min(a.mp,b.mp);say(`${b.n}'s army joins ${a.n}'s; ${a.n} is the senior and keeps command, and ${b.n} goes home.`,a.f);dropArmy(b,'retired');uSel={id:null,set:new Set()};sel=a;return n}
 return moveUnits(a,b,a.u.map((u,i)=>i))}
function dismissUnits(a,idx){const go=a.u.filter((u,i)=>idx.includes(i));if(!go.length)return 0;const men=go.reduce((t,u)=>t+MEN(u.t)*u.s,0);st.fac[a.f].mp=(st.fac[a.f].mp||0)+Math.round(men*.6);
 a.u=a.u.filter((u,i)=>!idx.includes(i));uSel={id:null,set:new Set()};say(`${go.length} unit${go.length>1?'s':''} of ${a.n}'s army ${go.length>1?'are':'is'} sent home; ${Math.round(men*.6)} men return to the farms and the towns.`,a.f);if(!a.u.length)dropArmy(a,'disbanded');return go.length}
function umgrHTML(a){if(!canManage(a))return'';const S=uSelOf(a),n=S.size,M=matesOf(a);
 return`<div class="umgr">${n?`<span class="mut">${n} of ${a.u.length} selected</span>
  ${n<a.u.length?`<button class="ab" data-um="split" title="Make these units a new army here, under a new commander">Split off</button>`:''}
  ${M.map(b=>`<button class="ab" data-um="to" data-b="${b.id}" ${b.u.length>=12?'disabled title="That army is full (12 units)"':`title="Send them to ${esc(b.n)}'s army (${b.u.length} units)"`}>To ${esc(b.n)}</button>`).join('')}
  <button class="ab" data-um="dis" title="Send them home: their men go back to your manpower">Dismiss</button><button class="ab" data-um="clr">Clear</button>`
  :`<span class="mut">Click unit cards to select them${a.u.length>1?' (or <a href="#" data-um="all" style="color:inherit">select all</a>)':''}: split them off, send them to another army here, or dismiss them.</span>`}
  ${!n&&M.length?M.map(b=>`<button class="ab" data-um="merge" data-b="${b.id}" ${b.u.length>=12?'disabled':''} title="Put the two armies together (up to 12 units). The senior general commands; the other goes home.">Join with ${esc(b.n)}</button>`).join(''):''}</div>`}
function umgrWire(L,a){if(!canManage(a))return;const S=uSelOf(a),re=()=>{panel();dirtyOver=true};
 L.querySelectorAll('[data-ucard]').forEach(c=>{const t=()=>{const i=+c.dataset.ucard;S.has(i)?S.delete(i):S.add(i);re()};c.onclick=t;c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}}});
 L.querySelectorAll('[data-um]').forEach(b=>b.onclick=async e=>{e.preventDefault();const k=b.dataset.um,idx=[...S].sort((x,y)=>x-y),o=st.armies.find(x=>x.id===+b.dataset.b);
  if(k==='all'){a.u.forEach((u,i)=>S.add(i));return re()}if(k==='clr'){S.clear();return re()}
  if(k==='split'){const nb=splitOff(a,idx);if(nb){sfx('click');save();re()}return}
  if(k==='to'&&o){if(moveUnits(a,o,idx)){save();re()}return}
  if(k==='merge'&&o){if(mergeArmy(a,o)){save();re()}return}
  if(k==='dis'){const men=Math.round(a.u.filter((u,i)=>S.has(i)).reduce((t,u)=>t+MEN(u.t)*u.s,0));const r=await ask('Dismiss these units?',`<p>${idx.length} unit${idx.length>1?'s':''} (${men} men) will be sent home. About ${Math.round(men*.6)} of them go back to your manpower. This cannot be undone.${idx.length>=a.u.length?` The army will be disbanded and ${esc(a.n)} retires.`:''}</p>`,[['yes','Dismiss them'],['no','Keep them']]);if(r==='yes'){dismissUnits(a,idx);save();re()}}})}
/* ---------------- the realm: every town in one table, and where the money goes (Total War's faction overview) ----------------
Towns (T) lists every town you hold, sortable by any column; click a row to go there. Finances (F) breaks the season's
income into its parts, as it will stand at the end of this season, and shows what actually came in and went out last
season. Keys (?) lists the campaign's keyboard shortcuts. */
/* each human keeps his own account; in a hot-seat game the others' are kept in st.finB until their turn comes round */
const FINK=['finNow','finLast','finG0'];
function finBox(f){if(f===st.player)return st;st.finB=st.finB||{};return st.finB[f]=st.finB[f]||{finNow:{},finLast:null,finG0:st.fac[f]?st.fac[f].gold:null}}
function finAdd(f,k,v){if(!st||!f||!v||!(f===st.player||(typeof isHuman==='function'&&isHuman(f))))return;const b=finBox(f);b.finNow=b.finNow||{};b.finNow[k]=(b.finNow[k]||0)+Math.round(v)}
function finSwap(from,to){/* called when the keyboard passes from one human to another */if(!st||from===to)return;st.finB=st.finB||{};const o={};for(const k of FINK)o[k]=st[k];st.finB[from]=o;const n=st.finB[to]||{finNow:{},finLast:null,finG0:st.fac[to]?st.fac[to].gold:null};for(const k of FINK)st[k]=n[k];delete st.finB[to]}
function finRoll(){/* end of the season: keep what happened, start a new account, for every human at the table */const fs=[st.player].concat((st.hot||[]).filter(f=>f!==st.player&&alive(f)));
 for(const f of fs){if(!st.fac[f])continue;const b=finBox(f),L=Object.assign({},b.finNow||{});L.g0=b.finG0==null?null:b.finG0;L.g1=st.fac[f].gold;L.when=seasonName();b.finLast=L;b.finNow={};b.finG0=st.fac[f].gold}}
const seasonName=()=>{try{return root.querySelector('#gct').textContent}catch(e){return String(st.year)}};
function finParts(f){/* the pieces of income0(f), in the same order it adds them up */
 const sub=(D.SUB[f]||0)*(st.fn[f]&&st.fn[f].sub||1);let towns=0,nT=0;const tl=[];
 for(const s of D.S)if(st.own[s.id]===f){nT++;if(!st.siege[s.id]){const v=townIncome(s)*unrF(s.id)*blockF(s.id)*sickF(s.id);towns+=v;tl.push([s,v])}}
 const goods=goodsInc(f),base=sub+towns+goods,mult=fx(f,'inc',1)*nat(f,'inc',1)*tradeF(f)*wwInc(f)*govInc(f),gross=base/(1+Math.max(0,nT-20)*.015)*mult;
 let army=0,merc=0,units=0;for(const a of st.armies)if(a.f===f){const pm=payMul(a);for(const u of a.u){const c=U[u.t].up*pm*(u.merc?MERC_MUL:1);army+=c;units++;if(u.merc)merc+=c}}
 const free=freeUp(f).total;let train=0;for(const q of st.train||[])if(q.f===f)train+=U[q.t].up*.5;
 let routes=0;if(typeof tradeRoutes==='function'&&!st.scn)for(const rt of tradeRoutes()){if(routeShut(rt))continue;if(rt.fa!==f&&rt.fb!==f)continue;routes+=(8+(popOf(rt.a)+popOf(rt.b))/900)/(rt.fa===rt.fb?1:2)}
 let pay=0;for(const p of st.pay||[]){if(p.from===f)pay-=p.g;if(p.to===f)pay+=p.g}
 const net=income(f);return{sub,towns,tl:tl.sort((a,b)=>b[1]-a[1]),nT,goods,mods:gross-base,army,merc,units,free,train,routes,pay,dif:net-Math.round(gross-army+free-train),net}}
const finFmt=v=>`${v>=0?'+':'−'}${Math.abs(Math.round(v))}`;
function finHTML(f){const P=finParts(f),T=tf(),L=st.finLast,row=(l,v,sub,cls)=>`<tr class="${cls||''}"><td>${l}${sub?`<div class="mut" style="font-size:11px">${sub}</div>`:''}</td><td class="n" style="color:${v>=0?'#8fd07a':'#e07a6a'}">${finFmt(v)}</td></tr>`;
 const top=P.tl.slice(0,4).map(([s,v])=>`${esc(s.n)} ${Math.round(v)}`).join(', ')+(P.tl.length>4?`, and ${P.tl.length-4} more`:'');
 let h=`<h3>Each season</h3><table class="fin"><tbody>${row(`Towns (${P.nT})`,P.towns,top)}${P.goods?row('Trade goods',P.goods,'Furs, timber, grain and the rest, from places you hold'):''}${P.sub?row('Subsidies',P.sub):''}
  ${Math.round(P.mods)?row('Research, trade, war-weariness and government',P.mods,`What multiplies or cuts the sum above${P.nT>20?', and the cost of ruling many towns':''}`):''}
  ${row(`Army upkeep (${P.units} units)`,-P.army,P.merc?`of which hired bands ${Math.round(P.merc)}`:'')}${P.free?row('Garrisons kept by their towns',P.free,'Troops at rest in your towns cost less'):''}${P.train?row('Recruits in training',-P.train):''}
  ${P.dif?row('Difficulty',P.dif):''}${row('<b>Net each season</b>',P.net,T>1?`In years of peace a season stands for a year: about ${finFmt(P.net>0?P.net*2:P.net*T)} a year`:'',true)}</tbody></table>
  ${P.routes||P.pay?`<table class="fin" style="margin-top:6px"><tbody>${P.routes?row('Trade routes (paid on top)',P.routes,'Schooners between your ports and your partners\''):''}${P.pay?row('Treaty payments (on top)',P.pay):''}</tbody></table>`:''}`;
 if(L&&L.g0!=null){const known=['inc','route','trd','prize','pay','loot','brig','merc'].reduce((t,k)=>t+(L[k]||0),0),other=L.g1-L.g0-known;
  h+=`<h3>Last season (${esc(L.when||'')})</h3><table class="fin"><tbody><tr><td>Treasury at the start</td><td class="n">${L.g0}</td></tr>${L.inc?row('Income and upkeep',L.inc):''}${L.route?row('Trade routes',L.route):''}${L.trd?row('Traders',L.trd):''}${L.prize?row('Prizes taken and lost on the lakes',L.prize):''}${L.pay?row('Treaty payments',L.pay):''}${L.loot?row('Loot from towns taken',L.loot):''}${L.brig?row('Brigands',L.brig):''}${L.merc?row('Mercenaries hired',L.merc):''}${Math.round(other)?row('Buildings, recruits, ships, agents and events',other):''}<tr class="tot"><td><b>Treasury at the end</b></td><td class="n"><b>${L.g1}</b></td></tr></tbody></table>`}
 else h+=`<p class="mut">Last season's account appears here once a season has ended.</p>`;return h}
let townSort={k:'inc',d:-1};
function townRows(f){return D.S.filter(s=>st.own[s.id]===f).map(s=>{const id=s.id,q=qOf(id),tr=(st.train||[]).filter(x=>x.sid===id&&x.f===f);
 return{s,id,n:(st.sn&&st.sn[id])||s.n,k:KN[s.k],pop:popOf(id),inc:st.siege[id]?0:townIncome(s)*unrF(id)*blockF(id)*sickF(id),unr:Math.round(unr(id)),gar:Math.round(st.gar[id]||0),
  work:[...q.map(x=>bName(f,x.b,x.lv,id)),...tr.map(x=>x.n)].join(', '),note:[st.siege[id]?'Besieged':'',sickT(id)?'Cholera':'',goodOf(id)?GOODS[goodOf(id)].n:'',(st.brig||[]).some(b=>b.sid===id)?'Brigands':''].filter(Boolean).join(' · ')}})}
function townsHTML(f){const R=townRows(f),k=townSort.k,d=townSort.d;R.sort((a,b)=>{const x=a[k],y=b[k];return(typeof x==='string'?x.localeCompare(y):x-y)*d});
 const H=[['n','Town'],['pop','People'],['inc','Income'],['unr','Unrest'],['gar','Garrison'],['work','Building and training'],['note','Notes']];
 return`<div class="twrap"><table class="towns"><thead><tr>${H.map(([c,l])=>`<th><button data-ts="${c}" aria-sort="${k===c?(d>0?'ascending':'descending'):'none'}">${l}${k===c?(d>0?' ▲':' ▼'):''}</button></th>`).join('')}</tr></thead><tbody>
 ${R.map(r=>`<tr data-tgo="${r.id}" tabindex="0"><td><b>${esc(r.n)}</b><div class="mut" style="font-size:11px">${esc(r.k)}</div></td><td class="n">${Math.round(r.pop/10)*10}</td><td class="n">${Math.round(r.inc)}</td><td class="n" style="color:${r.unr>=60?'#e07a6a':r.unr>=35?'#e0c070':'inherit'}">${r.unr}</td><td class="n">${r.gar}</td><td>${esc(r.work)||'<span class="mut">—</span>'}</td><td>${esc(r.note)}</td></tr>`).join('')}</tbody></table></div>
 <p class="mut" style="font-size:12px">${R.length} towns. Click a column to sort, a row to go there.</p>`}
function showRealm(tab){if(!st||busy)return;const f=st.player;tab=tab||'towns';
 ov.hidden=false;ov.innerHTML=`<div class="mbox realm" style="width:min(860px,100%);max-height:calc(100% - 20px);overflow:auto"><h2>${esc(F[f].short)}: the realm</h2>
 <div class="rtabs" role="tablist"><button role="tab" data-rt="towns" aria-selected="${tab==='towns'}">Towns (T)</button><button role="tab" data-rt="fin" aria-selected="${tab==='fin'}">Finances (F)</button><button role="tab" data-rt="hon" aria-selected="${tab==='hon'}">Honours</button></div>
 <div class="rbody">${tab==='fin'?finHTML(f):tab==='hon'?honHTML():townsHTML(f)}</div><div class="pick" style="margin-top:12px">${st.mode!=='scenario'&&!st.scn?'<button data-k="intro">Your faction<small>The introduction from the start of the campaign</small></button>':''}<button data-k="close">Close</button></div></div>`;
 const close=()=>{ov.hidden=true;ov.innerHTML='';panel()};ov.querySelector('[data-k="close"]').onclick=close;{const ib=ov.querySelector('[data-k="intro"]');if(ib)ib.onclick=()=>factionIntro(f)}
 ov.querySelectorAll('[data-rt]').forEach(b=>b.onclick=()=>showRealm(b.dataset.rt));
 ov.querySelectorAll('[data-ts]').forEach(b=>b.onclick=()=>{const c=b.dataset.ts;townSort=townSort.k===c?{k:c,d:-townSort.d}:{k:c,d:c==='n'||c==='work'||c==='note'?1:-1};showRealm('towns')});
 ov.querySelectorAll('[data-tgo]').forEach(r=>{const go=()=>{close();selectS(r.dataset.tgo)};r.onclick=go;r.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}}})}
const CKEYS=[['Shift + Enter','End the season'],['Tab','Next army'],['G','Next agent'],['T','Towns'],['F','Finances'],['N','Nation'],['R','Research'],['D','Diplomacy'],['A','Agents'],['H','How it unfolded (the map so far)'],['O','Settings'],['U or Ctrl + Z','Undo the last march'],['[ and ]','Slide the left or right panel away, and back'],['Arrow keys','Move the map'],['+ and −','Zoom'],['Esc','Clear the selection, close a window'],['?','This list']];
function showKeys(){if(!st)return;ov.hidden=false;ov.innerHTML=`<div class="mbox" style="width:min(520px,100%)"><h2>Keys on the campaign map</h2><table class="fin keys"><tbody>${CKEYS.map(([k,d])=>`<tr><td>${k.split(' ').map(w=>/^(or|and|\+)$/.test(w)?`<span class="mut">${w}</span>`:`<kbd>${esc(w)}</kbd>`).join(' ')}</td><td>${esc(d)}</td></tr>`).join('')}</tbody></table>
 <p class="mut" style="font-size:12px">In battle, the keys are shown on the battle controls and under Help.</p><div class="pick" style="margin-top:12px"><button data-k="close">Close</button></div></div>`;ov.querySelector('[data-k="close"]').onclick=()=>{ov.hidden=true;ov.innerHTML='';panel()}}
/* ---------------- undo the last march (U or Ctrl+Z) ----------------
A march can be taken back in the same season if nothing came of it: no battle, no town taken or besieged, no enemy army
or agent newly seen, no new country explored. Only the last march can be undone, and only until the army does
something else. */
const UNDO_F=['at','x','y','fld','_at','mp','path','goal','from','ent','amb','fm','sup','_sk'];
function undoWorld(a){/* everything a march must leave unchanged to be taken back */const pl=st.player;
 return JSON.stringify([st.turn,st.own,Object.keys(st.siege).sort(),st.armies.filter(b=>b!==a).map(b=>b.id+':'+b.at+':'+b.u.length+':'+Math.round(b.u.reduce((t,u)=>t+u.s,0)*100)),
  a.u.length,Math.round(a.u.reduce((t,u)=>t+u.s,0)*100),Object.keys((st.fog&&st.fog.exp)||{}).length,st.armies.filter(b=>b.f!==pl&&armyShown(b)).map(b=>b.id).sort(),
  (st.ag||[]).filter(g=>g.f!==pl).length,postQ.length,(st.brig||[]).length])}
function undoSnap(a){const o={};for(const k of UNDO_F)o[k]=a[k]===undefined?undefined:JSON.parse(JSON.stringify(a[k]));return o}
function undoBegin(a){if(!a||a.f!==st.player||!isHuman(a.f))return null;if(typeof fogUpdate==='function')fogUpdate(true);return{pre:undoSnap(a),w0:undoWorld(a)}}
function undoEnd(a,U){if(!U)return;if(typeof fogUpdate==='function')fogUpdate(true);const pre=U.pre,still=st.armies.includes(a),moved=still&&(a.at!==pre.at||Math.round(a.x)!==Math.round(pre.x)||Math.round(a.y)!==Math.round(pre.y));
 st.undo=still&&moved&&undoWorld(a)===U.w0?{id:a.id,turn:st.turn,pre,post:JSON.stringify(undoSnap(a))}:null}
function undoOK(){const u=st&&st.undo;if(!u||u.turn!==st.turn)return null;const a=st.armies.find(x=>x.id===u.id);if(!a||a.f!==st.player||JSON.stringify(undoSnap(a))!==u.post)return null;return a}
function undoMove(){if(!st||busy)return false;const a=undoOK();if(!a){say('There is no march to take back: the last one met someone, took or saw something new, or the army has done something since.',st.player);st.undo=null;panel();return false}
 const p=st.undo.pre;for(const k of UNDO_F){if(p[k]===undefined)delete a[k];else a[k]=JSON.parse(JSON.stringify(p[k]))}st.undo=null;
 if(typeof fogUpdate==='function')fogUpdate(true);dirtyFog=true;dirtyOver=true;need=true;sel=a;selS=null;panel();save();sfx('click');say(`${a.n}'s march is taken back.`,a.f);return true}
/* ---------------- the opening of a campaign ----------------
As Medieval II introduces each faction before its campaign begins: a painting, who you are and where you stand, your
leader and your generals, your friends, your rivals and the danger to watch, and what you are playing for. It can be
read aloud. Shown once for each player at the start of a grand campaign (not in the tutorial or the scenarios), and
again at any time from the Realm screen. */
const FLORE={
 us:'Virginia and the federal district on the Potomac: the old heart of the republic, with the capital, the Chesapeake ports and the roads west over the mountains. It speaks for the Union, and expects the other states to follow.',
 ny:'New York, from the harbour at Manhattan up the Hudson to the Mohawk valley and the shores of Lake Ontario and Lake Erie. Rich, crowded and ambitious, it faces the British across the Niagara and the St. Lawrence.',
 pa:'Pennsylvania: Philadelphia, the farms of the east and the iron country round Pittsburgh, where the Ohio begins. Its forges and its river trade could feed an army or a nation.',
 ne:'New England: Boston, the Maine woods and the ports that live by the sea. Its merchants have little love for war with Britain, which closes their harbours and empties their ships.',
 car:'The Carolinas and Georgia: rice and cotton country on the coast, and settlers pushing into Cherokee lands in the hills. Proud, quick to take offence, and slow to forget it.',
 oh:'Ohio and the Indiana country, the newest states on the frontier. Its settlers want the land of the nations to the north and west, and its militia are used to fighting for it.',
 ky:'Kentucky and Tennessee, over the mountains. Riflemen and horsemen who have fought the nations for a generation, and who will march wherever there is land to be had.',
 mo:'Missouri and the Illinois country, where the great rivers meet. St. Louis is its gateway, and beyond it lies the whole of the West.',
 gb:'Upper Canada: a thin line of settlement along Lake Ontario, Lake Erie and the Detroit River, with a long and open border with the Americans. Its towns are few and far apart, and its soldiers fewer still.',
 lc:'Lower Canada: Quebec and Montreal on the St. Lawrence, the oldest towns in the north and the key to the whole of British America. Hold the river, and the Canadas cannot be taken.',
 mar:'The Maritimes: Halifax, Saint John and the fishing ports of the Atlantic coast. Home of the Royal Navy in America, and of loyal families who left the colonies when they rebelled.',
 spain:'Spanish Louisiana: New Orleans and the far west bank of the Mississippi, held by a king across the ocean who has little to send it. Others have their eye on it already.',
 csa:'The Confederate States, born of secession from the Union. It has the cotton, the courage and the officers; the North has the factories, the railways and the men.',
 pat:'The Republic of Canada, proclaimed by the Patriotes who rose against the Crown. It has the people of the countryside behind it, and the British army in front of it.',
 fen:'The Fenian Brotherhood: Irish veterans of the Civil War, armed and drilled, who mean to strike at Britain through Canada. They have courage and experience, and little else.',
 conf:'The Shawnee and the confederacy of Tecumseh and his brother the Prophet. Warriors of many nations gather at Prophetstown to stand together: no more land given up to the Americans without the consent of all.',
 miami:'The Miami Nation of the Wabash and the upper Maumee. Its war chief Little Turtle once destroyed an American army, and its people still hold the portage at Kekionga, the crossroads of the Northwest.',
 lenape:'The Lenape, the Delaware, pushed west from the Atlantic coast over a century of treaties. Now they live along the White River in Indiana, with the Americans close and closing.',
 wyandot:'The Wyandot of the Sandusky and the Detroit River, keepers of the council fire of the western nations. Their word carries weight with every nation round the lakes.',
 odawa:'The Odawa, traders of the upper lakes, from Michilimackinac to Lake Michigan. Their canoes carry the furs and the news of the whole north country.',
 ojibwe:'The Ojibwe, the Anishinaabe of Lake Superior and the north woods. A great people over a vast country, too far for most armies to reach.',
 miss:'The Mississauga of the north shore of Lake Ontario, whose lands the Crown has bought piece by piece. They live among the settlers now, and their friendship with the British is old.',
 pota:'The Potawatomi of the southern shore of Lake Michigan, round the portage at Chicago and the St. Joseph River. They watch which way the wind blows, and go with it.',
 sauk:'The Sauk, the Meskwaki and the Ho-Chunk of the upper Mississippi and the Rock River. Proud peoples, angry at a treaty signed in St. Louis that gave away their country.',
 six:'The Haudenosaunee, the Six Nations of the Iroquois, along the Grand River and in New York. Old allies of the Crown, and among the finest fighting men in America.',
 cherokee:'The Cherokee Nation of the southern mountains: farmers, traders and printers, with towns, roads and a written constitution of their own. They mean to keep their land by law if they can.',
 chickasaw:'The Chickasaw Nation of the bluffs above the Mississippi. Few in number but feared in war, they have kept their country by choosing their friends with care.'};
const ERA={
 '1800':{us:'The century begins. The republic is young, the West is open, and every state looks to its frontier.',gb:'The century begins. Britain is at war with France, and has little to spare for its American colonies.',ind:'The century begins. The Americans pour over the mountains, and every year they want more land.'},
 '1812':{us:'Autumn 1812. War has been declared on Britain, and it is going badly: Detroit and Mackinac have fallen.',gb:'Autumn 1812. The Americans have declared war. Brock has taken Detroit, but the Americans are many and the British few.',ind:'Autumn 1812. War between the Americans and the British. Tecumseh fights beside the Crown, and the nations must choose.'},
 '1837':{us:'1837. The frontier has moved west of the lakes, canals and the first railways tie the country together, and a panic has emptied the banks.',gb:'1837. In both Canadas, men who want a government of their own are talking of rebellion.',ind:'1837. Most of the nations east of the Mississippi have been sent west. Those who remain must hold on to what is left.'},
 '1861':{us:'1861. The Southern states have seceded. A civil war is coming, and every state must decide where it stands.',gb:'1861. Across the border, the Americans are tearing themselves apart. Whatever happens, the Canadas must be ready.',ind:'1861. The Americans are at war with one another. For the nations, it is a danger, and perhaps a chance.'},
 '1866':{us:'1866. The Civil War is over, and the Union is whole again. Veterans fill the towns, and some of them are looking north.',gb:'1866. The Americans have a million veterans, and the Fenians are raiding the border. The colonies talk of joining together.',ind:'1866. Railways reach across the West, and the Americans are on the move again.'}};
const INTRO_ART={gb:'ontario',lc:'niagara_view',mar:'ontario',spain:'detroit_siege',ny:'niagara_fort',pa:'dearborn',ne:'erie',us:'dearborn',car:'dearborn',oh:'thames_raisin',ky:'thames_raisin',mo:'dearborn',
 conf:'brock_tecumseh',miami:'huron_kane',lenape:'huron_kane',wyandot:'huron_kane',odawa:'huron_kane',ojibwe:'superior',miss:'ontario',pota:'huron_kane',sauk:'superior',six:'queenston',cherokee:null,chickasaw:null,csa:'sumter',pat:'niagara_view',fen:'niagara_view'};
function introArt(f){let k=f in INTRO_ART?INTRO_ART[f]:'ontario';if(!k)return null;if(f==='six'&&st.year>1820)k='ontario';if(st.year>=1850&&/^(us|ny|pa|ne|oh|mo|ky|car)$/.test(f))k=st.year>=1861?'sumter':'michigan_early';if(f==='conf'&&st.year>1815)k='huron_kane';if(k==='thames_raisin'&&st.year<1813)k='dearborn';return window.TW&&TW.ART&&TW.ART[k]?k:null}
function eraLine(f){const E=ERA[st.skey]||ERA['1800'],t=F[f].troops==='ind'?'ind':F[f].bside==='gb'?'gb':'us';return E[t]||''}
function introHTML(f){const g=st.fac[f],c=countProv(),mine=D.S.filter(s=>st.own[s.id]===f),chief=chiefTown(f),A=aimOf(f),S0=D.START[st.skey]||{},art=introArt(f),nm=(st.fn&&st.fn[f]&&st.fn[f].name)||F[f].name;
 const fr=Object.keys(F).filter(o=>o!==f&&o!=='free'&&alive(o)&&(allied(f,o)||(BLOC(f)&&BLOC(o)===BLOC(f)))),en=Object.keys(F).filter(o=>o!==f&&o!=='free'&&alive(o)&&hostile(f,o));
 const thr=(()=>{try{const t=threatOf(f);return t&&!en.includes(t)?t:null}catch(e){return null}})();
 const who=o=>`<span class="inf"><i style="background:${F[o].col}"></i>${esc(F[o].name)}${tempLine(o)}</span>`;
 const arms=st.armies.filter(a=>a.f===f).sort((a,b)=>powerA(b)-powerA(a)).slice(0,3),rk=a=>(RANKS[F[f].troops]||RANKS.us)[gen(a).rk||0];
 const inc=(()=>{try{return income(f)}catch(e){return null}})();
 return`<div class="mbox ppr intro" style="width:min(980px,100%)">
  <p class="gk">${esc(S0.n||'Grand campaign')}${S0.sub?` <span class="mut">· ${esc(S0.sub)}</span>`:''}</p><h2 style="margin-top:2px">${esc(nm)}</h2>
  ${art&&!isMob()?`<div class="evpic art intropic">${TW.painting(art)}</div>`:''}
  <p class="lede">${esc(FLORE[f]||'')}</p><p>${esc(eraLine(f))}</p>
  <div class="introg">
   <div><h3>Where you stand</h3><table class="introt">
     <tr><td>Towns</td><td>${mine.length}${chief?`, chief among them ${esc(SI[chief].n)}`:''}</td></tr>
     <tr><td>Treasury</td><td>${g.gold} gold${inc!=null?`, ${inc>=0?'+':''}${inc} a season`:''}</td></tr>
     <tr><td>Men to raise</td><td>${Math.round(g.mp||0)}</td></tr>
     <tr><td>Armies</td><td>${st.armies.filter(a=>a.f===f).length}</td></tr></table>
    ${fr.length?`<h3>Friends</h3><p class="inl">${fr.slice(0,8).map(who).join('')}</p>`:''}
    ${en.length?`<h3>At war with</h3><p class="inl">${en.slice(0,8).map(who).join('')}${en.length>8?` <span class="mut">and ${en.length-8} more</span>`:''}</p>`:''}
    ${thr?`<h3>Watch</h3><p class="inl">${who(thr)}</p><p class="mut" style="margin-top:2px">Stronger than you, and on your border.</p>`:''}</div>
   <div><h3>Your leader</h3>${headHTML(f)}
    ${arms.length?`<h3>Your generals</h3>${arms.map(a=>{const G=gen(a);return`<div class="introgen">${portrait(a.n,f,46,st.year)}<div><b>${esc(rk(a))} ${esc(a.n)}</b><span class="mut">${a.u.length} units at ${esc(SI[a.at]?SI[a.at].n:'')}${(G.tr||[]).length?' · '+G.tr.filter(t=>TRAITS[t]).map(t=>TRAITS[t].n).join(', '):''}</span></div></div>`}).join('')}`:''}
    ${A?`<h3>Your aim: ${esc(A.n)}</h3><p>${esc(A.d)}</p>`:''}</div></div>
  <div class="pick"><button data-k="hear">Hear it<small>Read the introduction aloud</small></button><button data-k="ok" class="gold">Begin<small>${esc(SEAS[st.season])} ${st.year}</small></button></div></div>`}
function introSpoken(f){const A=aimOf(f);return[FLORE[f]||'',eraLine(f),A?`Your aim: ${A.n}. ${A.d}`:''].filter(Boolean).join(' ')}
function factionIntro(f){f=f||st.player;st.introSeen=st.introSeen||{};st.introSeen[f]=1;if(!ov||window.CAMP_AUTO||!F[f])return Promise.resolve();
 return new Promise(res=>{ov.hidden=false;ov.innerHTML=introHTML(f);const voice=F[f].troops==='ind'?'rounded':F[f].bside==='gb'?'glassy':'buttery';
  const done=()=>{try{window.TW&&TW.hush&&TW.hush()}catch(e){}ov.hidden=true;ov.innerHTML='';dirtyOver=true;panel();res()};
  ov.querySelector('[data-k="hear"]').onclick=()=>{window.TW&&TW.say(introSpoken(f),voice)};ov.querySelector('[data-k="ok"]').onclick=done;
  if(window.TW&&TW.readOn&&TW.readOn())TW.say(introSpoken(f),voice)})}
const introOn=()=>{try{return localStorage.getItem('gl_intro')!=='0'}catch(e){return true}};
const introDue=f=>st&&introOn()&&!window.CAMP_AUTO&&st.mode!=='scenario'&&!st.scn&&!(st.tut&&!st.tut.done)&&F[f]&&!(st.introSeen&&st.introSeen[f]);
/* ---------------- side panels that slide away ----------------
The army panel on the left and the advisor and lakes panel on the right sit over the map. Each has a tab on its inner
edge: click it (or press [ or ]) to slide the panel off the map and give it the whole width; click again to bring it back.
The choice is remembered. Phones lay out their panels differently, so the tabs are not shown there. */
const PT={l:{a:'#gcl',cls:'lpc',key:'gl_lpc',tip:'army and town panel'},r:{a:'#gcrp',cls:'rpc',key:'gl_rpc',tip:'advisor and lakes panel'}};
const ptOff=s=>{try{return localStorage.getItem(PT[s].key)==='1'}catch(e){return false}};
function ptToggle(s,v){const P=PT[s];if(!root)return;const off=v==null?!root.classList.contains(P.cls):v;root.classList.toggle(P.cls,off);try{localStorage.setItem(P.key,off?'1':'0')}catch(e){}ptSync();need=true}
function ptSync(){if(!root)return;const W=root.querySelector('.mapw');if(!W)return;const mob=root.classList.contains('mob');
 for(const s of['l','r']){const P=PT[s];let t=root.querySelector('#gcpt'+s);if(!t){t=document.createElement('button');t.id='gcpt'+s;t.className='ptab '+s;t.onclick=e=>{e.stopPropagation();ptToggle(s)};W.appendChild(t);root.classList.toggle(P.cls,ptOff(s))}
  const A=root.querySelector(P.a),off=root.classList.contains(P.cls),show=!mob&&A&&!A.hidden&&A.innerHTML.trim()!=='';t.hidden=!show;if(!show)continue;
  const arrow=s==='l'?(off?'›':'‹'):(off?'‹':'›');t.textContent=arrow;const what=(off?'Show':'Hide')+' the '+P.tip+(s==='l'?' ([)':' (])');t.title=what;t.setAttribute('aria-label',what);
  /* the tab sits on the panel's inner edge when it is open, on the map's edge when it is away */
  const wr=W.getBoundingClientRect();if(off){t.style.left=s==='l'?'0px':'';t.style.right=s==='r'?'0px':''}
  else{const was=A.style.transform;A.style.transition='none';A.style.transform='none';const r=A.getBoundingClientRect();A.style.transform=was;A.offsetWidth;A.style.transition='';
   if(s==='l'){t.style.left=Math.round(r.right-wr.left)+'px';t.style.right=''}else{t.style.right=Math.round(wr.right-r.left)+'px';t.style.left=''}}}}
addEventListener('resize',()=>{try{ptSync()}catch(e){}});
{const iv=setInterval(()=>{if(root&&!root.hidden&&st)try{ptSync()}catch(e){}},900);if(iv&&iv.unref)iv.unref()}/* headless tests must be able to exit */
/* ---------------- honours and the record of campaigns ----------------
Honours are earned once and kept in this browser, across every campaign and battle: wins with each kind of power, feats in
battle, and the historical battles won. The record lists each grand campaign that has come to an end: who you played, from
when, how it ended and your best general. Both are shown on the Realm screen (Honours tab). */
const HON=[
 ['first','First blood','Win your first battle of a campaign.'],
 ['holdfast','Holdfast','Hold a town or fort against three times your numbers.'],
 ['giant','Against the odds','Win a battle in the open when outnumbered two to one.'],
 ['storm','Over the walls','Take a fort by storm.'],
 ['stone','The great fortress','Take a stone fort or a city by storm.'],
 ['lakes','Master of the Lakes','Hold the upper hand on every one of the Great Lakes at once.'],
 ['fleet','A squadron of the line','Have eight warships of your own on one lake.'],
 ['rank','A general of renown','See one of your generals reach the highest rank.'],
 ['gold','A full treasury','Have 2,500 gold in the treasury.'],
 ['rail','The iron road','Learn to build railways.'],
 ['friends','A web of friendships','Win three new allies outside your own bloc.'],
 ['union','For the Union','Win a grand campaign as one of the American states.'],
 ['crown','For the Crown','Win a grand campaign as a British power.'],
 ['nation','For the people','Win a grand campaign as one of the nations.'],
 ['late','A new flag','Win a grand campaign as the Confederacy, the Patriotes, the Fenians or Spanish Louisiana.'],
 ['all3','Every banner','Win grand campaigns as an American, a British and an Indigenous power.'],
 ['century','The long century','Carry a campaign begun in 1800 through to 1900.'],
 ['history','Rewrite history','Win a historical battle on the side that lost it in history.'],
 ['fields','Every field','Win all of the historical battles, on either side.']];
const HONK='gl_hon';
function honGet(){try{const v=JSON.parse(localStorage.getItem(HONK)||'{}');v.got=v.got||{};v.rec=v.rec||[];v.hist=v.hist||{};return v}catch(e){return{got:{},rec:[],hist:{}}}}
function honPut(v){try{localStorage.setItem(HONK,JSON.stringify(v))}catch(e){}}
function honEarn(id,quiet){if(window.CAMP_AUTO&&!window.HON_TEST)return false;const H=honGet();if(H.got[id])return false;const h=HON.find(x=>x[0]===id);if(!h)return false;
 H.got[id]={d:Date.now(),y:st?st.year:null,f:st?st.player:null};honPut(H);if(!quiet&&st)say(`Honour earned: ${h[1]}. ${h[2]}`,st.player);return true}
/* a historical battle won, from the battle screen: who won, as which side, and whether history went the other way */
function honHist(id,side,won,histWin){const H=honGet(),had=Object.keys(H.got);if(won){H.hist[id]=1;honPut(H);if(side!==histWin)honEarn('history',true);
 try{if(window.SCEN&&SCEN.list.every(s=>H.hist[s.id]))honEarn('fields',true)}catch(e){}}return Object.keys(honGet().got).filter(k=>!had.includes(k)).map(k=>(HON.find(h=>h[0]===k)||[])[1]).filter(Boolean)}
const HSIDE=f=>F[f].troops==='ind'?'nation':/^(csa|pat|fen|spain)$/.test(f)?'late':BLOC(f)==='crown'||F[f].bside==='gb'?'crown':'union';
/* after each campaign battle: feats of arms (finishBattle calls this before the losses are taken) */
function honBattle(a,foes,gar,sid,aWin,atTown,reA=[],reD=[]){const pl=st.player;if(!st||st.scn)return;const pa=a.f===pl,pd=!pa&&(foes.some(b=>b.f===pl)||atTown&&st.own[sid]===pl);if(!pa&&!pd)return;
 const men=us=>us.reduce((t,u)=>t+MEN(u.t)*(u.s||1),0),all=l=>l.reduce((t,b)=>t+men(b.u),0),mA=men(a.u)+all(reA),mD=all(foes)+all(reD)+gar.reduce((t,u)=>t+MEN(u.t)*(u.s||1),0),won=pa?aWin:!aWin;if(!won)return;
 honEarn('first');const mine=pa?mA:mD,theirs=pa?mD:mA;
 if(pd&&atTown&&theirs>=3*mine)honEarn('holdfast');if(!atTown&&theirs>=2*mine)honEarn('giant');
 if(pa&&atTown&&holdOf(sid)){honEarn('storm');const s=SI[sid];if(s.k==='fort_stone'||s.k==='city')honEarn('stone')}}
/* at the end of each season: the standing honours, and the record when a campaign ends */
function honSeason(){if(!st||st.scn)return;const pl=st.player,g=st.fac[pl];if(!g)return;
 if(g.gold>=2500)honEarn('gold');if(has(pl,'railways'))honEarn('rail');
 if(st.armies.some(a=>a.f===pl&&(gen(a).rk||0)>=3))honEarn('rank');
 const lakes=Object.keys(D.L).filter(l=>!D.L[l].river);if(lakes.length&&lakes.every(l=>lakeCtl(l)===pl))honEarn('lakes');if(Object.values(st.fleet||{}).some(fl=>(fl[pl]||0)>=8))honEarn('fleet');
 if(!st.ally0)st.ally0=st.ally.slice();if(st.ally.filter(p=>p.split('|').includes(pl)&&!st.ally0.includes(p)).map(p=>p.split('|').find(x=>x!==pl)).filter(o=>!BLOC(pl)||BLOC(o)!==BLOC(pl)).length>=3)honEarn('friends');
 if(st.skey==='1800'&&st.mode==='century'&&st.year>=1900)honEarn('century');
 if(st.done&&!st.recDone){st.recDone=1;honRecord()}}
function honRecord(done){done=done||st.done;const pl=st.player,H=honGet(),win=!!(done&&done.win),S0=D.START[st.skey]||{};
 const best=st.armies.filter(a=>a.f===pl).map(a=>({n:a.n,w:(gen(a).car||[]).filter(x=>x.w).length})).sort((x,y)=>y.w-x.w)[0];
 H.rec.unshift({f:pl,n:(st.fn&&st.fn[pl]&&st.fn[pl].name)||F[pl].name,col:F[pl].col,start:S0.n||st.skey,y0:(S0.year||null),y1:st.year,win,how:done&&done.msg?String(done.msg).slice(0,160):'',gen:best&&best.w?`${best.n} (${best.w} victor${best.w>1?'ies':'y'})`:'',d:Date.now()});H.rec=H.rec.slice(0,40);honPut(H);
 if(win){const k=HSIDE(pl);honEarn(k);const H2=honGet();H2.wins=H2.wins||{};H2.wins[k]=1;honPut(H2);if(H2.wins.union&&H2.wins.crown&&H2.wins.nation)honEarn('all3')}}
function honHTML(){const H=honGet(),n=Object.keys(H.got).filter(k=>HON.some(h=>h[0]===k)).length;
 const card=([id,t,d])=>{const g=H.got[id];return`<li class="hon${g?' got':''}"><i aria-hidden="true">${g?'★':'☆'}</i><div><b>${esc(t)}</b><span>${esc(d)}</span>${g?`<em>Earned ${new Date(g.d).toLocaleDateString()}${g.y?`, in ${g.y}`:''}</em>`:''}</div></li>`};
 const hist=window.SCEN?SCEN.list.length:0,hw=Object.keys(H.hist).length;
 return`<p class="mut">${n} of ${HON.length} honours earned. Historical battles won: ${hw} of ${hist}. Honours are kept in this browser.</p><ul class="honl">${HON.map(card).join('')}</ul>
  <h3 style="margin-top:16px">Campaigns played</h3>${H.rec.length?`<div class="twrap"><table class="towns hrec"><thead><tr><th>Power</th><th>Began</th><th>Ended</th><th>Outcome</th><th>Best general</th></tr></thead><tbody>${H.rec.map(r=>`<tr><td><i class="dot" style="background:${r.col}"></i>${esc(r.n)}</td><td>${esc(r.start)}</td><td>${r.y1||''}</td><td>${r.win?'Victory':'Defeat'}${r.how?`<div class="mut" style="font-size:12px">${esc(r.how)}</div>`:''}</td><td>${esc(r.gen||'')}</td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">None finished yet. A campaign is recorded here when it ends in victory or defeat.</p>'}`}

/* ---------------- drawing ---------------- */
/* the size of pieces on the map, in map units: past ordinary zoom they grow on screen more slowly than the map does, so zooming in spreads a crowded district apart */
const KZ0=.9,ks=()=>cam.z>KZ0?.66*Math.pow(KZ0/cam.z,.6):clamp(.66,.42/cam.z,1.5/cam.z),tk=()=>1/cam.z,spr=ks;
/* smoke rising from a besieged town: two drifting columns, redrawn a few times a second while any siege is on */
let smkT=0;const smkOn=()=>{try{return!matchMedia('(prefers-reduced-motion: reduce)').matches&&localStorage.getItem('gl_q')!=='low'}catch(e){return true}};
function siegeSmoke(px,py,k,id){const T=performance.now()/1000,h=[...String(id)].reduce((a,c)=>a+c.charCodeAt(0),0);cx.save();
 for(let c=0;c<2;c++){const ox=(c?14:-10)*k+(h%7-3)*k,oy=-6*k;for(let i=0;i<6;i++){const f=((T*.22+i/6+c*.37+h*.013)%1),r=(4+f*13)*k,a=.42*(1-f)*(f<.12?f/.12:1);
  cx.fillStyle=`rgba(${70+f*90|0},${66+f*86|0},${62+f*80|0},${a.toFixed(3)})`;cx.beginPath();cx.arc(px+ox+Math.sin(T*.7+i+c)*3*k+f*22*k,py+oy-f*58*k,r,0,7);cx.fill()}}
 /* a glow at the foot of the columns where something is burning */
 const g=cx.createRadialGradient(px,py-4*k,0,px,py-4*k,16*k);g.addColorStop(0,`rgba(255,${150+Math.sin(T*5+h)*30|0},60,.35)`);g.addColorStop(1,'rgba(255,120,40,0)');cx.fillStyle=g;cx.beginPath();cx.arc(px,py-4*k,16*k,0,7);cx.fill();cx.restore()}
function draw(t){raf=requestAnimationFrame(draw);sndTick(t);if(root.hidden)return;if(!need&&st&&st.siege&&t-smkT>110&&(Object.keys(st.siege).length||st.brig&&st.brig.length||!st.scn&&tradeRoutes().length)&&smkOn()){smkT=t;need=true}const r=cv.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);
 if(!need&&!anim.length&&cv.width===Math.round(r.width*dpr)&&cv.height===Math.round(r.height*dpr))return;need=false;
 if(cv.width!==Math.round(r.width*dpr)||cv.height!==Math.round(r.height*dpr)){cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);clampCam()}
 if(!st){cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#93adb4';cx.fillRect(0,0,cv.width,cv.height);const z0=cam.z*dpr;cx.setTransform(z0,0,0,z0,(r.width/2-cam.x*cam.z)*dpr,(r.height/2-cam.y*cam.z)*dpr);if(baseImg.complete)cx.drawImage(baseImg,0,0,D.W,D.H);return}
 if(dirtyOver)buildOverlay();
 cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#93adb4';cx.fillRect(0,0,cv.width,cv.height);
 const z=cam.z*dpr;cx.setTransform(z,0,0,z,(r.width/2-cam.x*cam.z)*dpr,(r.height/2-cam.y*cam.z)*dpr);
 if(baseImg.complete)cx.drawImage(baseImg,0,0,D.W,D.H);if(overCv.width)cx.drawImage(overCv,0,0,D.W,D.H);drawSeason();drawRegionNames();fogUpdate();if(dirtyFog)buildFog();if(fogCv&&fogCv.width&&fogOn())cx.drawImage(fogCv,0,0,D.W,D.H);
 const k=spr();
 drawWorks();{/* railways: lines laid by hand between friendly towns */cx.lineCap='butt';for(const i in st.rail||{}){const r=D.R[i];if(!railOn({r:+i}))continue;if(fogSt(r.a)==='u'&&fogSt(r.b)==='u')continue;cx.strokeStyle='#2a2420';cx.lineWidth=3.2/cam.z;cx.beginPath();r.p.forEach((p,j)=>j?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.stroke();cx.strokeStyle='#e8dcc0';cx.lineWidth=1.2/cam.z;cx.setLineDash([3/cam.z,3/cam.z]);cx.stroke();cx.setLineDash([])}}
 drawFieldRange();drawFieldMarks();
 /* path preview: solid as far as the army gets this season, then dashed, with a mark where each season ends */
 if(preview&&sel&&preview.steps&&preview.steps.length){const per=mpOf(sel);let left=sel.mp,turn=0,px=sel.x,py=sel.y;const segs=[[]];segs[0].push([px,py]);const ends=[];
  for(const s of preview.steps){left-=s.c;if(left<-.5){turn++;left+=per;ends.push([px,py,turn]);segs.push([[px,py]])}segs[segs.length-1].push([s.x,s.y,s.lake]);px=s.x;py=s.y}
  cx.lineCap='round';cx.lineJoin='round';segs.forEach((sg,t)=>{if(sg.length<2)return;cx.beginPath();sg.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.lineWidth=7/cam.z;cx.strokeStyle='rgba(20,16,12,.45)';cx.setLineDash([]);cx.stroke();cx.lineWidth=3.4/cam.z;cx.strokeStyle=t===0?'#f2c94c':'#e8dcc0';cx.setLineDash(t===0?[]:[6/cam.z,6/cam.z]);cx.stroke()});cx.setLineDash([]);
  for(const[x,y]of ends){cx.beginPath();cx.arc(x,y,5/cam.z*1.4,0,7);cx.fillStyle='#24201a';cx.fill();cx.lineWidth=1.5/cam.z;cx.strokeStyle='#f2c94c';cx.stroke()}
  const last=preview.steps[preview.steps.length-1],turns=Math.max(0,Math.ceil((preview.cost-sel.mp)/per)),g=preview.goal;
  label(last.x,last.y-40*k,`${turns?`${turns+1} seasons`:'This season'}${g&&g.k==='a'?': attack':g&&g.k==='t'&&hostile(sel.f,st.own[g.id])?': attack':''}`,tk(),'#1d1a16','#f2c94c')}
 /* settlements */
 const t1=tk(),items=[],LBL=labelPlan();for(const s of D.S){const fs=fogSt(s.id);if(fs==='u')continue;const mem=fs==='e'?st.fog.mem[s.id]||{}:null,o=mem?mem.o||st.own[s.id]:st.own[s.id],sk0=mem&&mem.k||s.k,key=`${sk0}_${o}`,im=IMG[key]||IMG[`${sk0}_any`],[px,py]=POS[s.id];items.push({y:py,f:()=>{const sk=k*lvScale(s,mem);if(mem)cx.globalAlpha=.75;if(!mem)drawWalls(s.id,px,py,sk,0);if(im&&im.complete)drawSpr(im,PC[key]||PC[`${sk0}_any`],px,py,sk);if(!mem){drawWalls(s.id,px,py,sk,1);if(o===st.player&&qOf(s.id).length)drawWorks(px,py,sk)}cx.globalAlpha=1;
  if(st.siege[s.id]&&!mem){const tn=IMG.tent;for(let i=0;i<7;i++){const q=Math.PI*(.1+i*.13);if(tn.complete)drawSpr(tn,PC.tent,px+Math.cos(q+Math.PI)*36*k,py+Math.sin(q)*15*k+8*k,k)}siegeSmoke(px,py,k,s.id)}if(!mem&&st.brig&&st.brig.length)drawBrig(px,py,k,s.id);drawGood(px,py,k,s.id);if(st.sick)drawSick(px,py,k,s.id);
  const cap=s.t>=2;if(LBL.has(s.id))plate(px,py+24*sk,s.n,F[o].col,t1*(cap?1:.88),selS===s.id,!mem&&(cam.z>1.8||selS===s.id)?st.gar[s.id]:null);
  if(o===st.player&&unr(s.id)>=40){const u=unr(s.id),fx_=px+20*sk,fy=py-26*sk;cx.fillStyle=u>=70?'#d8452c':'#e0a030';cx.beginPath();cx.moveTo(fx_,fy-9*k);cx.quadraticCurveTo(fx_+6*k,fy-2*k,fx_+4*k,fy+3*k);cx.quadraticCurveTo(fx_,fy+6*k,fx_-4*k,fy+3*k);cx.quadraticCurveTo(fx_-6*k,fy-2*k,fx_,fy-9*k);cx.fill();cx.strokeStyle='#2a1a10';cx.lineWidth=1/cam.z;cx.stroke()}}})}
 /* armies */
 for(const a of st.armies){if(!armyShown(a)||!anim.find(x=>x.a===a)&&stackHidden(a))continue;const an=anim.find(x=>x.a===a);const stN=an?1:stackOf(a).length;let x,y;if(an){const p=animPos(an,t);x=p[0];y=p[1]}else[x,y]=armyPos(a);
  items.push({y:y+1,f:()=>{const key=`army_${a.f}${sel===a?'_sel':''}`,im=IMG[key];armyBase(x,y,a,k*.95);if(im&&im.complete)drawSpr(im,PC[key],x,y,k*.95);armyFlag(x,y,a,k*.95);if(stN>1){const bx=x-17*k,by=y-50*k;cx.fillStyle='#1E150B';cx.strokeStyle='#D9B25A';cx.lineWidth=1.4/cam.z;cx.beginPath();cx.arc(bx,by,8.5*k,0,7);cx.fill();cx.stroke();cx.fillStyle='#F2E2B4';cx.font=`700 ${11*k}px Georgia,serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(stN,bx,by+.5*k)}if(sel===a||hoverA===a)banner(x,y-64*k*.95,a,t1);if(a.f===st.player){const kk=a.at+'|'+st.turn+'|'+st.season;if(a._sk!==kk){a._sk=kk;a.sup=supplyOf(a).k}}if(a.f===st.player&&a.sup&&a.sup!=='home'&&(a.sup==='cut'||st.season===3)){cx.fillStyle=a.sup==='cut'?'#c0583f':'#d1a52c';cx.strokeStyle='#1a1410';cx.lineWidth=1.5/cam.z;cx.beginPath();cx.arc(x+22*k,y-58*k,7*k,0,7);cx.fill();cx.stroke();cx.fillStyle='#fff';cx.font=`bold ${10*k}px sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(a.sup==='cut'?'!':'❄',x+22*k,y-57.5*k)}}})}
 /* fleets */
 for(const[l,lk]of Object.entries(D.L)){const fl=st.fleet[l];let i=0;for(const f of Object.keys(fl)){if(!fl[f])continue;if(fogOn()&&f!==st.player&&!D.L[l].ports.some(p=>fogSt(p)==='v'))continue;const sk=PC[`ship_${f}_r`]?f:(BLOC(f)==='crown'||F[f].troops==='gb'?'gb':'us'),im=IMG[`ship_${sk}_${i%2?'r':'l'}`];const nF=Object.keys(fl).filter(g=>fl[g]&&!(fogOn()&&g!==st.player&&!D.L[l].ports.some(p=>fogSt(p)==='v'))).length,x=lk.xy[0]+(i-(nF-1)/2)*84*k,y=lk.xy[1]+(i%2?14:0)*k;
  items.push({y,f:()=>{if(im.complete)drawSpr(im,PC[`ship_${sk}_r`],x,y,k*1.05);label(x,y-46*k,`${fl[f]} ship${fl[f]>1?'s':''}`,t1,F[f].col,'#fff')}});i++}}
 agDraw(items);
 drawTrade(k);
 items.sort((a,b)=>a.y-b.y);for(const it of items)it.f();drawNationNames();tutDraw();drawMini();
 /* finish animations */
 for(const an of anim.slice())if(t-an.t0>=an.dur){anim.splice(anim.indexOf(an),1);an.res()}
 /* toasts */
 cx.setTransform(dpr,0,0,dpr,0,0);let ty=r.height-16;for(const tt of toast.slice(0,4)){tt.l-=1/60;}toast=toast.filter(tt=>tt.l>0)}
function animPos(an,t){const q=clamp((t-an.t0)/an.dur,0,1),p=an.pts,L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const d=q*L[L.length-1];let i=1;while(i<p.length-1&&L[i]<d)i++;const u=(d-L[i-1])/((L[i]-L[i-1])||1);return[p[i-1][0]+(p[i][0]-p[i-1][0])*u,p[i-1][1]+(p[i][1]-p[i-1][1])*u]}
function drawSpr(im,m,x,y,k){cx.drawImage(im,x-m.ax*k,y-m.ay*k,m.w*k,m.h*k)}
function rr(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
function plate(x,y,txt,col,t,on,gar){const F1=`700 ${12*t}px "Libre Franklin",sans-serif`,F2=`600 ${10.5*t}px "Libre Franklin",sans-serif`;cx.font=F1;const tw=cx.measureText(txt).width,g=gar!=null?String(gar):'';cx.font=F2;const gw=g?cx.measureText(g).width+7*t:0;
 const w=tw+gw+17*t,h=20*t;rr(x-w/2,y,w,h,3*t);cx.fillStyle=on?'#fff6d8':'rgba(246,239,220,.95)';cx.fill();cx.lineWidth=1.1*t;cx.strokeStyle=on?'#c9a24a':'#3b2f22';cx.stroke();
 cx.fillStyle=col;cx.fillRect(x-w/2+1*t,y+1*t,4*t,h-2*t);cx.fillStyle='#1f1a14';cx.font=F1;cx.textBaseline='middle';cx.fillText(txt,x-w/2+9*t,y+h/2+.5*t);
 if(g){cx.font=F2;cx.fillStyle='#5a4a36';cx.fillText(g,x-w/2+9*t+tw+6*t,y+h/2+.5*t)}}
function label(x,y,txt,t,bg,fg){cx.font=`700 ${11*t}px "Libre Franklin",sans-serif`;const w=cx.measureText(txt).width+14*t,h=18*t;rr(x-w/2,y-h/2,w,h,h/2);cx.fillStyle=bg;cx.fill();cx.fillStyle=fg;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(txt,x,y+.5*t);cx.textAlign='left'}
function banner(x,y,a,t){const col=F[a.f].col;cx.font=`700 ${12*t}px "Libre Franklin",sans-serif`;const t1=a.n,t2=`${menA(a)} men`;const w1=cx.measureText(t1).width;cx.font=`${10*t}px "Libre Franklin",sans-serif`;const w=Math.max(w1,cx.measureText(t2).width)+16*t,h=33*t;
 cx.fillStyle='#1d1a16';cx.beginPath();cx.moveTo(x-4*t,y-.5);cx.lineTo(x,y+5*t);cx.lineTo(x+4*t,y-.5);cx.fill();
 rr(x-w/2,y-h,w,h,3*t);cx.fill();cx.lineWidth=(sel===a?2.2:1.2)*t;cx.strokeStyle=sel===a?'#f2c94c':col;cx.stroke();cx.fillStyle=col;cx.fillRect(x-w/2+2*t,y-h+2*t,w-4*t,3*t);
 cx.fillStyle='#f4ecd6';cx.textAlign='center';cx.textBaseline='alphabetic';cx.font=`700 ${12*t}px "Libre Franklin",sans-serif`;cx.fillText(t1,x,y-h+18*t);cx.font=`${10*t}px "Libre Franklin",sans-serif`;cx.fillStyle='#cfc6b0';cx.fillText(t2,x,y-h+30*t);cx.textAlign='left';
 if(a.path&&a.path.length&&a.f===st.player){cx.fillStyle='#f2c94c';cx.beginPath();cx.arc(x+w/2-1*t,y-h+1*t,4*t,0,7);cx.fill()}}

/* ---------------- open / close ---------------- */
function showResearch(){const f=st.player,g=st.fac[f],ind=F[f].troops==='ind',list=D.TECH.filter(t=>(t.for==='ind')===ind),cats=[...new Set(list.map(t=>t.cat))];
 ov.hidden=false;ov.innerHTML=`<div class="mbox" style="width:min(860px,100%);max-height:calc(100% - 20px);overflow:auto"><h2>Research</h2>
 <p class="mut">+${rpOf(f)} research a season${tf()>1?' (four times that in a peaceful year)':''}. Technologies are cheaper once the world has caught up with them, and dearer if you reach for them early.</p>
 <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px">${cats.map(cat=>`<div><h3>${esc(cat)}</h3>${list.filter(t=>t.cat===cat).map(t=>{const done=has(f,t.id),open=techOpen(f,t),cur=g.res===t.id,c=techCost(t);
  return`<button class="ab" data-t="${t.id}" ${done||!open?'disabled':''} style="display:block;width:100%;text-align:left;margin:5px 0;padding:8px 10px;min-height:0;${cur?'border-color:#c9a24a;background:#2a2618':''}${done?';opacity:.65':''}">
  <b>${esc(t.n)}</b> <span class="mut">${t.y}</span><br><span class="mut">${esc(t.d)}</span><br><span style="font-size:12px;color:${done?'#8fd07a':cur?'#e9c98a':'#c9c2b0'}">${done?'Known':cur?`Researching: ${Math.round(g.rp)} of ${c}`:open?`${c} research`:'Needs '+t.req.map(r=>TECHI[r].n).join(' and ')}</span></button>`}).join('')}</div>`).join('')}</div>
 <div class="pick"><button data-k="close">Close</button></div></div>`;
 ov.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{g.res=b.dataset.t;save();showResearch();panel()});ov.querySelector('[data-k="close"]').onclick=()=>{ov.hidden=true;ov.innerHTML='';panel()}}
/* ---------- diplomacy: peace on terms, trade agreements, alliances worth having ---------- */
const trades=f=>(st.trade||[]).filter(p=>p.split('|').includes(f)).length;
const traded=(a,b)=>(st.trade||[]).includes(pk(a,b));
function addTrade(a,b){st.trade=st.trade||[];const p=pk(a,b);if(!st.trade.includes(p)&&!hostile(a,b))st.trade.push(p)}
function endTrade(a,b){st.trade=(st.trade||[]).filter(p=>p!==pk(a,b))}
const tradeF=f=>1+.08*Math.min(4,trades(f));
function warScore(f,o){/* how the war between f and o is going for f, -1 badly .. +1 well */const p=pk(f,o),w=st.warStart&&st.warStart[p],now=countProv();
 const g=w?((now[f]||0)-(w[f]||0))-((now[o]||0)-(w[o]||0)):0,pw=powerF(f)/Math.max(1,powerF(f)+powerF(o));return clamp(g*.12+(pw-.5)*1.2,-1,1)}
const likely=p=>p>=.7?'very likely':p>=.5?'likely':p>=.3?'possible':p>=.12?'unlikely':'very unlikely';
function peaceTerms(o){/* what the player can offer or demand of o */const pl=st.player,ws=warScore(pl,o),base=peaceChance(o),out=[],gold=st.fac[pl].gold,theirs=st.fac[o].gold;
 out.push({k:'even',t:'Peace as things stand',d:'Each side keeps what it holds now.',p:base});
 const ind=Math.round(clamp(150+ws*400,100,600)/50)*50;if(ws>0&&theirs>=ind*.6)out.push({k:'theypay',g:Math.min(ind,Math.round(theirs*.8)),t:`They pay ${Math.min(ind,Math.round(theirs*.8))} gold`,d:'An indemnity for the war.',p:base*(.55+.4*ws)});
 const took=D.S.filter(s=>st.own[s.id]===pl&&st.home&&st.home[s.id]===o);if(took.length)out.push({k:'return',sid:took[0].id,t:`You give back ${SI[took[0].id].n}`,d:'A town you took from them goes home.',p:Math.min(.95,base+.35)});
 const want=D.S.filter(s=>st.own[s.id]===o&&ADJ[s.id].some(e=>st.own[e.to]===pl)).sort((a,b)=>(b.t||0)-(a.t||0)||townIncome(b)-townIncome(a));
 if(ws>.15&&want.length){const s=want[want.length-1];out.push({k:'cede',sid:s.id,t:`They cede ${s.n}`,d:'A border town comes to you by treaty.',p:base*clamp(.25+ws*.6,.1,.8)})}
 const buy=Math.round(clamp(200-ws*300,100,600)/50)*50;if(gold>=buy)out.push({k:'youpay',g:buy,t:`You pay ${buy} gold`,d:'Buy your way out of the war.',p:Math.min(.95,base+.3+buy/2000)});
 if(isHuman(o))for(const t of out)t.p=1;return out}
function applyTerms(o,tm){const pl=st.player;makePeace(pl,o);
 if(tm.k==='theypay'){st.fac[o].gold-=tm.g;st.fac[pl].gold+=tm.g;say(`Peace with the ${F[o].short}: they pay ${tm.g} gold.`,pl)}
 else if(tm.k==='youpay'){st.fac[pl].gold-=tm.g;st.fac[o].gold+=tm.g;say(`Peace with the ${F[o].short}: you pay ${tm.g} gold.`,pl)}
 else if(tm.k==='return'){giveTo([tm.sid],o);say(`Peace with the ${F[o].short}: ${SI[tm.sid].n} is returned to them.`,pl)}
 else if(tm.k==='cede'){giveTo([tm.sid],pl);addGrudge(o,pl,1);say(`Peace with the ${F[o].short}: they cede ${SI[tm.sid].n}.`,pl)}
 else say(`Peace with the ${F[o].short}, each side keeping what it holds.`,pl)}
function allyChance(f,sweet){if(isHuman(f))return 1;const pl=st.player,common=st.war.some(p=>{const[x,y]=p.split('|');const e=x===pl?y:y===pl?x:null;return e&&hostile(f,e)});
 const strong=powerF(pl)/Math.max(1,powerF(f));return clamp((tm(f,'ally')-1)*.3+.12+(common?.45:0)+Math.min(.2,(strong-1)*.1)+(traded(pl,f)?.12:0)-.15*grudge(f,pl)+(sweet?sweet/1000:0)+envBonus(pl,f),.02,.92)}
function tradeChance(f){if(isHuman(f))return 1;return Math.min(.95,tradeChance0(f)+(govIs(st.player,'merchant')?.15:0))}
function tradeChance0(f){const pl=st.player;return clamp((tm(f,'trade')-1)*.4+.55+envBonus(pl,f)-.18*grudge(f,pl)+(allied(pl,f)?.2:0)-(trades(f)>=4?.5:0)+((LAKE_OF[D.S.find(s=>st.own[s.id]===f)?.id]||[]).length?.05:0),.03,.95)}
function showPeace(o){const terms=peaceTerms(o),pl=st.player;ov.hidden=false;const tb=(t,i)=>`<button class="ab" style="display:block;width:100%;text-align:left;margin:6px 0" data-t="${i}"><b>${esc(t.t)}</b> <span class="mut">· ${likely(t.p)}</span><br><span class="mut" style="font-size:12px">${esc(t.d)}</span></button>`;
 const col=ks=>terms.map((t,i)=>ks.includes(t.k)?tb(t,i):'').join('');const ws=warScore(pl,o),mood=ws>.35?'They are beaten and know it.':ws>.1?'They are tired of the war.':ws>-.1?'They are wary, but listening.':ws>-.35?'They think the war is going their way.':'They are confident, and in no hurry.';
 ov.innerHTML=`<div class="mbox dipm" style="width:min(760px,100%)"><h2>Peace with ${esc(F[o].name)}</h2>
 ${window.TW?`<div class="f2f"><div class="f2s"><div class="f2p" style="--c:${F[pl].col}">${portrait('envoy|'+pl,pl,86,st.year)}</div><b>Your envoy</b><span class="mut">${esc(F[pl].name)}</span></div><div class="f2m">${TW.icon('diplo',28)}<p>${esc(mood)}</p></div><div class="f2s"><div class="f2p" style="--c:${F[o].col}">${portrait('envoy|'+o,o,86,st.year)}</div><b>Their envoy</b><span class="mut">${esc(F[o].name)}</span></div></div>`:''}
 <p class="mut">The war is going ${(w=>w>.35?'well for you':w>.1?'a little in your favour':w>-.1?'evenly':w>-.35?'a little against you':'badly for you')(ws)}. Choose the terms to offer; the less they like them, the more likely they are to refuse.</p>
 ${window.TW?`<div class="f2c"><section><h3>You offer</h3>${col(['return','youpay'])||'<p class="mut">Nothing to give.</p>'}</section><section><h3>As things stand</h3>${col(['even'])}</section><section><h3>You demand</h3>${col(['theypay','cede'])||'<p class="mut">They will give nothing yet.</p>'}</section></div>`:terms.map(tb).join('')}
 <div class="pick"><button data-k="back">Back</button></div></div>`;
 ov.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const t=terms[+b.dataset.t];if(Math.random()<t.p)applyTerms(o,t);else{say(`The ${F[o].short} reject your terms.`,o);st.peaceAsk=st.peaceAsk||{}}save();panel();showDiplomacy()});
 ov.querySelector('[data-k="back"]').onclick=()=>showDiplomacy()}
function showDiplomacy(){tutMark('dip');const pl=st.player,myB=BLOC(pl),fs=Object.keys(F).filter(f=>f!==pl&&alive(f)&&f!=='free');
 const rel=f=>hostile(pl,f)?'<b style="color:#e07a6a">At war</b>':myB&&BLOC(f)===myB?`<b style="color:#8fd07a">${BN[myB]}</b>`:allied(pl,f)?'<b style="color:#8fd07a">Allied</b>':'<span class="mut">At peace</span>';
 const grp=[['union','The Union'],['crown','The Crown'],[null,'Nations and others']];
 const row=f=>{const c=countProv()[f]||0,mate=myB&&BLOC(f)===myB,L=myB?leaderOf(myB):null,sep=hostile(pl,f)&&myB&&L!==pl&&L&&hostile(L,f);
  return`<div style="display:grid;grid-template-columns:${window.TW?'38px':'12px'} minmax(0,1fr) 90px auto;gap:10px;align-items:center;margin:8px 0">
  ${window.TW?`<span class="dipf" style="--c:${F[f].col}">${portrait('envoy|'+f,f,34,st.year)}</span>`:`<span style="width:12px;height:30px;background:${F[f].col};border-radius:3px"></span>`}<div><b>${esc(F[f].name)}</b>${tempLine(f)?' '+tempLine(f):''}${isLead(f)?' <span class="mut">(leads the '+BN[BLOC(f)]+')</span>':''}<br><span class="mut">${c} region${c===1?'':'s'} · ${st.armies.filter(a=>a.f===f).length} armies${traded(pl,f)?' · <span style="color:#e9c98a">trading with you</span>':''}${grudge(f,pl)?` · ${grudge(f,pl)>2?'bitter':'resentful'} toward you`:gw(f,pl)?` · ${gw(f,pl)>1?'warm':'friendly'} toward you`:''}${envoyNear(pl,f)?' · your envoy is there':''}</span></div><div>${rel(f)}</div>
  <div style="display:flex;gap:6px;flex-wrap:wrap">${mate?(traded(pl,f)?'':`<button class="ab" data-d="trade" data-f="${f}" title="Chance: ${likely(tradeChance(f))}">Trade agreement</button>`):hostile(pl,f)?`<button class="ab" data-d="peace" data-f="${f}">${sep?'Separate peace…':'Offer peace…'}</button>`:`<button class="ab" data-d="war" data-f="${f}">Declare war</button>${traded(pl,f)?'':`<button class="ab" data-d="trade" data-f="${f}" title="Chance: ${likely(tradeChance(f))}">Trade agreement</button>`}${allied(pl,f)?'':`<button class="ab" data-d="ally" data-f="${f}" title="Chance: ${likely(allyChance(f))}">Propose alliance</button>${st.fac[pl].gold>=250?`<button class="ab" data-d="allyg" data-f="${f}" title="Chance: ${likely(allyChance(f,250))}">Alliance, with 250 gold</button>`:''}`}`}</div></div>`};
 ov.hidden=false;ov.innerHTML=`<div class="mbox" style="width:min(760px,100%);max-height:calc(100% - 20px);overflow:auto"><h2>Diplomacy</h2>
 <p class="mut">Trade agreements add 8% to both sides' income (up to four each) and end if you go to war. Allies are asked to join your wars, and are likelier to agree if you share an enemy, trade, or are strong. ${myB?`You are part of the ${BN[myB]}. ${isLead(pl)?`When you declare war or make peace, every member follows you.`:`When ${esc(F[leaderOf(myB)].name)} declares war or makes peace, you follow. A separate peace takes you out of the ${BN[myB]}.`} If any member is attacked, all of them fight.`:'An enemy is more likely to accept peace when the war is going badly for it. Attacking a member of the Union or the Crown brings the whole bloc against you.'}</p>${nationsDipHTML(pl)}
 ${grp.map(([b,t])=>{const xs=fs.filter(f=>BLOC(f)===b);return xs.length?`<h3>${t}</h3>${xs.map(row).join('')}`:''}).join('')}
 ${myB&&!isLead(pl)?`<div class="pick"><button data-d="leave">Leave the ${BN[myB]}<small>Become independent. Your old partners stay at peace with you, but will no longer defend you.</small></button></div>`:''}
 <div class="pick"><button data-k="close">Close</button></div></div>`;
 ov.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const f=b.dataset.f,d=b.dataset.d;
  if(d==='leave'){leaveBloc(pl)}
  else if(d==='war'){declare(pl,f);for(const x of fs)if(allied(x,f)&&x!==pl&&!allied(x,pl)&&!BLOC(f))declare(pl,x,true)}
  else if(d==='peace'){showPeace(f);return}
  else if(d==='trade'){st.tradeAsk=st.tradeAsk||{};if((st.tradeAsk[f]||0)>st.turn){say(`The ${F[f].short} will not discuss trade again so soon.`,f)}else if(Math.random()<tradeChance(f)){addTrade(pl,f);say(`A trade agreement with the ${F[f].short}: both sides gain 8% income.`,pl)}else{st.tradeAsk[f]=st.turn+3;say(`The ${F[f].short} decline a trade agreement.`,f)}}
  else if(d==='ally'||d==='allyg'){const sw=d==='allyg'?250:0;if(Math.random()<allyChance(f,sw)){if(sw){st.fac[pl].gold-=sw;st.fac[f].gold+=sw}ally(pl,f);say(`The ${F[f].short} agree to an alliance.`,f)}else say(`The ${F[f].short} see no reason to join you${sw?', gold or no gold':''}.`,f)}
  save();panel();showDiplomacy()});ov.querySelector('[data-k="close"]').onclick=()=>{ov.hidden=true;ov.innerHTML='';panel()}}
function startScreen(){const sv=load();ov.hidden=false;let sk='1800',dif=1,two=false,p1=null;
 const draw_=()=>{const S0=D.START[sk];ov.innerHTML=`<div class="mbox" style="width:min(680px,100%);max-height:calc(100% - 20px);overflow:auto"><h2>Grand campaign</h2><p>Every settlement, road and lake from the head of Lake Superior to the Carolinas and Cape Breton. Move armies, take and hold towns, build fleets, research new weapons, and fight any battle yourself in 3D.</p>
 <div class="pick"><button data-p="tut" style="border-left:6px solid #e9c98a">New to the campaign? Play the tutorial<small>Command Brock on the Niagara in autumn 1812: a town, an army, a siege and a treaty, step by step. About fifteen minutes.</small></button></div>
 ${sv&&!(sv.done&&!sv.done.ack)?`<div class="pick"><button data-p="cont">Continue as ${esc((sv.fn&&sv.fn[sv.player]&&sv.fn[sv.player].name)||F[sv.player].name0)}<small>${sv.year}, turn ${sv.turn}</small></button></div><h3>Or start a new campaign</h3>`:''}
 <div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0">${Object.entries(D.START).sort().map(([k,s])=>`<button class="hb ${k===sk?'gold':''}" data-sk="${k}">${esc(s.n)}<br><span style="font-weight:400;font-size:12px">${esc(s.sub)}</span></button>`).join('')}</div>
 <p class="mut">${esc(S0.blurb)}</p>${two?`<p style="color:#e9c98a;font-weight:600">${p1?`Player 1 plays ${esc(F[p1].name0)}. Player 2: choose your nation.`:'Player 1: choose your nation.'}</p>`:''}
 <div style="display:flex;gap:6px;margin:4px 0 8px;align-items:center"><span class="mut" style="margin-right:4px">Difficulty</span>${[['Easy','AI earns less and fights timidly'],['Normal','A fair fight'],['Hard','AI earns more, fights boldly, and its troops are steadier']].map(([n,d],i)=>`<button class="hb ${i===dif?'gold':''}" data-dif="${i}" title="${d}">${n}</button>`).join('')}<span class="mut" style="margin:0 4px 0 14px">Players</span><button class="hb ${two?'':'gold'}" data-two="0">One</button><button class="hb ${two?'gold':''}" data-two="1" title="Two players take turns at this computer, each with their own fog of war">Two at this computer</button><span class="mut" style="margin:0 4px 0 14px">Fog of war</span><button class="hb ${window.GL_NOFOG?'':'gold'}" data-fog="1" title="You see only your own lands and what your armies are near. Explored country shows as you last saw it.">${window.GL_NOFOG?'Off':'On'}</button></div>
 ${[['union','The Union','States that go to war together when Washington does.'],['crown','The Crown','Colonies under one governor-general in Quebec.'],[null,'Indigenous nations and others','Each nation stands alone, and chooses its friends.']].map(([b,t,d])=>{const xs=Object.entries(F).filter(([k,f])=>f.play.includes(sk)&&(f.bloc||null)===b);return xs.length?`<h3>${t}</h3><p class="mut" style="margin:0 0 6px">${d}</p><div class="pick${window.TW?' natpick':''}">${xs.map(([k,f])=>{const n=D.S.filter(s=>(s.late&&s.late[sk]?s.late[sk].o:sk==='1800'?s.o1800:s.o)===k).length;return window.TW?`<button class="natc" data-p="${k}" ${k===p1?'disabled':''} style="${k===p1?'opacity:.45':''}"><span class="natb">${TW.pennant(f.col,b||(f.troops==='ind'?'ind':'other'),40,94)}</span><span class="natt"><b>${esc(sk==='1800'&&f.name1800?f.name1800:f.name0)}</b> <span class="mut" style="font-weight:400">· ${n} places</span><small>${esc(f.blurb)}</small>${NAT[k]?`<small class="natx"><b>${esc(NAT[k].n)}.</b> ${esc(NAT[k].d)}</small>`:''}</span>${NAT[k]&&NAT[k].sig?`<span class="natu" title="Signature troops: ${esc(NAT[k].sig.n)}. ${esc(NAT[k].sig.d)}"><span class="card"><span class="pt">${TW.unit(NAT[k].sig.t,(f.coats||{})[NAT[k].sig.t],f.col,50,72)}</span></span><span class="natun">${esc(NAT[k].sig.n)}</span></span>`:''}</button>`
   :`<button data-p="${k}" ${k===p1?'disabled':''} style="border-left:6px solid ${f.col}${k===p1?';opacity:.45':''}">${esc(sk==='1800'&&f.name1800?f.name1800:f.name0)} <span class="mut" style="font-weight:400">· ${n} places</span><small>${esc(f.blurb)}</small>${NAT[k]?`<small style="color:#b88a2e"><b>${esc(NAT[k].n)}.</b> ${esc(NAT[k].d)} Signature troops: ${esc(NAT[k].sig.n)}.</small>`:''}</button>`}).join('')}</div>`:''}).join('')}
 <p class="mut" style="margin-top:10px">Drag to move the map, scroll or pinch to zoom. Click an army, then click where it should march. Shift+Enter ends the turn.</p>
 <div class="pick"><button data-p="slots">Saved games and save files…</button><button data-p="back">Back to the main menu</button></div></div>`;
 ov.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{sk=b.dataset.sk;draw_()});ov.querySelectorAll('[data-dif]').forEach(b=>b.onclick=()=>{dif=+b.dataset.dif;draw_()});ov.querySelectorAll('[data-fog]').forEach(b=>b.onclick=()=>{window.GL_NOFOG=!window.GL_NOFOG;draw_()});ov.querySelectorAll('[data-two]').forEach(b=>b.onclick=()=>{two=b.dataset.two==='1';p1=null;draw_()});
 ov.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=b.dataset.p;if(p==='back'){close();window.GL.menu();return}if(p==='slots'){showSaves(true);return}if(p==='tut'){newGame('gb','1812');st.diff=0;tutSetup();save();ov.hidden=true;dirtyOver=true;focusStart();sel=null;panel();return}if(p==='cont'){st=sv;refresh();if(!st.fog)st.fog={exp:{},mem:{}};fogKey='';/* older saves */if(!st.ships)initShips();if(!st.home){st.home={...st.own};st.unrest={};st.hy={}}seedRails();if(!st.hist){st.hist=[];histRec()}}else{if(two&&!p1&&p!=='cont'){p1=p;draw_();return}if(two&&p1){newGame(p1,sk);st.hot=[p1,p];st.fogs={}}else newGame(p,sk);st.diff=dif;save()}ov.hidden=true;dirtyOver=true;focusStart();panel();{const go=()=>{if(p!=='cont'&&D.START[sk].year>1812)events().then(()=>{refresh();dirtyOver=true;panel();save()})};if(p!=='cont'&&introDue(st.player))factionIntro(st.player).then(()=>{save();go()});else go()}})};draw_()}
function focusStart(){selG=null;const a=st.armies.find(x=>x.f===st.player);const s=a?SI[a.at]:D.S.find(x=>st.own[x.id]===st.player);cam.x=s.x;cam.y=s.y;cam.z=1.5;sel=a||null;requestAnimationFrame(clampCam)}
function open(resumeOnly){if(!root)shell();if(pendingBattle&&!resumeOnly)autoPending();root.hidden=false;document.body.style.overflow='hidden';if(!raf)raf=requestAnimationFrame(draw);if(resumeOnly&&st){panel();return}st=null;startScreen()}
function close(){if(root)root.hidden=true;document.body.style.overflow=''}
/* entry points for the title page */
function openFor(fn){if(!root)shell();if(pendingBattle)autoPending();root.hidden=false;document.body.style.overflow='hidden';if(!raf)raf=requestAnimationFrame(draw);fn()}
function continueSaved(){const sv=load();if(!sv){open();return}openFor(()=>{migrate(sv);ov.hidden=true;ov.innerHTML='';dirtyOver=true;focusStart();panel();if(st.hot&&st.hot.length>1)hotHand()})}
function openSaves(){openFor(()=>{st=null;showSaves(true)})}
function slotCount(){let n=0;for(let i=1;i<=NSLOT;i++)if(slotInfo(i))n++;return n}
function startTutorial(){openFor(()=>{st=null;newGame('gb','1812');st.diff=0;tutSetup();save();ov.hidden=true;ov.innerHTML='';dirtyOver=true;focusStart();sel=null;panel()})}
function savedInfo(){const sv=load();if(!sv||!F[sv.player]||sv.done&&!sv.done.ack)return null;const nm=(sv.fn&&sv.fn[sv.player]&&sv.fn[sv.player].name)||F[sv.player].name0;return{name:nm,when:sv.mode==='war'?`${SEAS[sv.season].toLowerCase()} ${sv.year}`:String(sv.year),turn:sv.turn,two:!!(sv.hot&&sv.hot.length>1)}}
return{resetSides:()=>resetSideNames(),open,close,continueSaved,startTutorial,savedInfo,openSaves,slotCount,customInfo,customFill,customBattle,startScenario,scnSetup,SCN:()=>Object.fromEntries(Object.entries(SCN).map(([k,v])=>[k,{n:v.n,when:v.when,d:v.d,sides:Object.fromEntries(Object.entries(v.sides).map(([f,s])=>[f,{g:s.g,name:s.nm||F[f].name,col:F[f].col}]))}])),encData:()=>({AG:agEnc(),U,UNLORE,TRAITS,FOLLOW,EVLORE,TECH:D.TECH,F:Object.fromEntries(Object.entries(F).filter(([k])=>k!=='free').map(([k,f])=>[k,{n:f.name,short:f.short,col:f.col,troops:f.troops,blurb:f.blurb,bloc:f.bloc,play:f.play,aim:AIMS[k]?{n:AIMS[k].n,d:AIMS[k].d}:null,units:Object.keys(U).filter(t=>unitOK(k,t)),nat:NAT[k]?{n:NAT[k].n,d:NAT[k].d,sig:NAT[k].sig?{n:NAT[k].sig.n,d:NAT[k].sig.d,t:NAT[k].sig.t}:null}:null}])),SI:Object.fromEntries(D.S.map(s=>[s.id,s.n]))}),portrait:(n,f,sz,y)=>portrait(n,f,sz,y),get customLast(){return customLast},CERA:()=>Object.fromEntries(Object.entries(CERA).map(([k,v])=>[k,v.n])),resume,battleResult,autoPending,_events:()=>EVENTS,get active(){return!!pendingBattle},_st:()=>st,honHist:(i,s,w,h)=>honHist(i,s,w,h),honGet:()=>honGet(),_test:{honEarn,honBattle,honSeason,honRecord,honHTML,battleCtx,tempOf,tempKey,threatOf,aiPacts,showIntro:(f)=>factionIntro(f),aimProg,alive,orderField,undoMove,undoOK,finParts,goodsInc,sickSeed,diseaseTurn,camGet:()=>({x:cam.x,y:cam.y,z:cam.z}),mercsAt,hireMerc,sackDo,sackAsk,goodOf,showGazette,evPic,ask,sallyOut,canSally,hostile,F,CANALSX:()=>CANALS,busy:()=>busy,ftProj,ftBuild,fieldSiteAt,setFS:v=>{fieldSite=v},fieldNavalX:fieldNaval,freeUp,income0,fortKindOf,holdOf,meet:meetBattle,ftChoose,fbRecord,fbText,ftLoad,ftDecX:ftDec,anchorAt,fieldRoute,anchorAt,fieldRange:a=>{const r=fieldRange(a);let n=0;for(const d of r.S.dist)if(d<=a.mp)n++;return n},agOrder,selG:g=>{selG=g;sel=null;selS=null;panel()},camTo:(x,y)=>{cam.x=x;cam.y=y;clampCam();need=true},toScreen:(x,y)=>{const r=cv.getBoundingClientRect();return[(x-cam.x)*cam.z+r.left+r.width/2,(y-cam.y)*cam.z+r.top+r.height/2]},pend:()=>myPend().length,checkEnd:()=>checkEnd(),showEnding:(w,m,t)=>showEnding(w,m,t),setAmbush,springAmbush,ambushersOf,canAmbush,camX:z=>{cam.z=z;clampCam();need=true},seasonX:se=>{try{const L=seasonLayer(se);return L?[L.width,L.height,!!provData]:['none',!!provData,st&&st.season]}catch(e){return 'ERR '+e.message}},histRecX:()=>histRec(),sendScouts,spy,intelOn,politicsTurn,approval,ww:f=>ww(f),startRail,startCanal,whyNoRail,whyNoCanal,transInc,peaceTerms,applyTerms,warScore,trades,allyChance,tradeChance,townValX:s=>[Math.round(townIncome(s)*10)/10,s.id,s.k],mpGrowthX:f=>mpGrowth(f),adviceX:()=>advice(),animX:()=>anim.map(a=>({n:a.a.n,dur:a.dur,t0:a.t0,now:performance.now()})),loadStateX:s=>{migrate(JSON.parse(JSON.stringify(s)))},busyX:()=>busy,ptReport,autoResolveX:(A,B,m)=>autoResolve(A,B,m,false,false,1,1),route,paths,march,armyAt:id=>armyAt(id),hostile:(a,b)=>hostile(a,b),garPow,powerA,income,aimProg,checkAims,score,showNation,blockBy,genNaval,newShip,shipsOf,syncFleet,autoNaval,unrestTurn,unr,homeOf,gen,selectA:a=>{sel=a;selS=null;cam.x=POS[a.at][0];cam.y=POS[a.at][1];panel()},genMul,TRAITS,supplyOf,attrition,railOn,edgeCost,trainable,selectS:id=>{selS=id;sel=null;const s=SI[id];cam.x=POS[id][0];cam.y=POS[id][1];panel()},startBuild,startTrain,showDiplomacy,fieldNaval,genNaval,navalBattles,autoNaval,offerSwitch,declare,makePeace,research,newGame,endTurn,route,paths,genScenario,recruit,SI,battle,autoResolve,arrive,march}}})();
