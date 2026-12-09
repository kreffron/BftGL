
/* ---------------- buildings, manpower and training ---------------- */
const BLD={
 farm:{n:'Farms',ni:'Fields and hunting grounds',d:'Manpower +25% and income +10% here, per level.',c:[60,130,240]},
 mkt:{n:'Market',ni:'Trading post',d:'Income +35% here, per level.',c:[80,170,320]},
 wks:{n:'Mills and forges',ni:'Smithy',d:'+1 research per level. Guns need a forge.',c:[100,230]},
 bar:{n:'Military',lv:['Muster ground','Depot','Barracks'],lvi:['Council house','Horse herds','War lodge'],d:'Each level unlocks better troops and one more company in training at once.',c:[50,140,300]}};
const BMAX={village:{farm:3,mkt:1,wks:1,bar:2},town:{farm:3,mkt:2,wks:2,bar:3},city:{farm:3,mkt:3,wks:2,bar:3},native:{farm:2,mkt:1,wks:1,bar:3},naval:{farm:1,mkt:2,wks:2,bar:2},fort_wood:{farm:1,mkt:0,wks:1,bar:2},fort_earth:{farm:1,mkt:1,wks:1,bar:3},fort_stone:{farm:1,mkt:1,wks:2,bar:3}};
const bl=(sid,b)=>(st.bld&&st.bld[sid]&&st.bld[sid][b])||0,bmax=(s,b)=>(BMAX[s.k]||BMAX.village)[b]||0;
const catOf=t=>KGUN[t]?'gun':KHORSE[t]?'horse':KLIGHT[t]&&t!=='war'?'light':'line';
const NEED={hg:2,ash:2,mr:2,met:2,cno:1,qor:2,nwmp:2,sco:1,rw:2,chf:3,gre:3,uct:2,eng:2,rep:3,rkt:2,hart:3,how:3,can:1,mil:1,war:1,line:2,reg:2,cav:2,art:2,lt:3,rif:3,drg:3,gat:3,zou:3,shp:3,mi:2},TT={hg:2,ash:2,mr:2,met:2,cno:1,qor:2,nwmp:2,sco:1,rw:1,chf:2,gre:2,uct:2,eng:2,rep:2,rkt:2,hart:2,how:3,can:1,mil:1,war:1,line:2,reg:2,cav:2,art:2,lt:2,rif:2,drg:2,gat:2,zou:2,shp:2,mi:2};
const MPG={village:20,town:36,city:62,native:30,naval:22,fort_wood:10,fort_earth:12,fort_stone:12};
const mpTown=s=>((MPG[s.k]||20)+16*landF(s.id))*(1+.25*bl(s.id,'farm'));
const bName=(f,b,lv)=>b==='bar'?(F[f]&&F[f].troops==='ind'?BLD.bar.lvi:BLD.bar.lv)[lv-1]:(F[f]&&F[f].troops==='ind'?BLD[b].ni:BLD[b].n);
function mpGrowth(f){let g=0;for(const s of D.S)if(st.own[s.id]===f&&!st.siege[s.id])g+=mpTown(s)*(1-.8*unr(s.id)/100);return Math.round(g*(F[f].troops==='ind'?1.15:1)*nat(f,'mp',1)*fx(f,'pop',1))}
const mpCap=f=>mpGrowth(f)*6+400;
const mpG=f=>Math.round(mpGrowth(f)*aiMul(f));
function initBuildings(){st.bld={};for(const s of D.S){const k=s.k,b={farm:1,mkt:0,wks:0,bar:0};
 if(k==='native'){b.bar=1}else if(k==='village'){}else if(k==='town'){b.bar=1;b.mkt=1}else if(k==='city'){b.bar=2;b.mkt=2;b.farm=2;b.wks=1}else if(k==='naval'){b.bar=1;b.mkt=1;b.wks=1;b.farm=0}else{b.bar=k==='fort_wood'?1:2;b.farm=0}
 for(const x in b)b[x]=Math.min(b[x],bmax(s,x));st.bld[s.id]=b}}
function townIncome(s){return(INC[s.k]*(s.t>=2?1.2:1)+3.5*landF(s.id)+transInc(s.id))*(1+.1*bl(s.id,'farm')+.35*bl(s.id,'mkt'))}
function buildCost(sid,b){const lv=bl(sid,b)+1;return Math.round(BLD[b].c[lv-1]*nat(st.own[sid],'bldC',1))}
function canBuild(f,sid,b){const s=SI[sid];if(st.own[sid]!==f)return 'Not yours';if(st.siege[sid])return 'Under siege';const lv=bl(sid,b);if(lv>=bmax(s,b))return lv?'Fully built':`Not possible in a ${KN[s.k].toLowerCase()}`;
 if(st.bq.some(q=>q.sid===sid))return 'Already building here';if(st.fac[f].gold<buildCost(sid,b))return 'Not enough gold';return ''}
function startBuild(f,sid,b){if(canBuild(f,sid,b))return false;const c=buildCost(sid,b),lv=bl(sid,b)+1;st.fac[f].gold-=c;st.bq.push({f,sid,b,lv,left:lv>=3?2:1});if(f===st.player)say(`Work begins on ${bName(f,b,lv).toLowerCase()} at ${SI[sid].n}.`,f);return true}
function trainable(f,s){/* every kind of troop this faction can ever raise here, with the reason it can't yet */
 if(!s||st.own[s.id]!==f)return[];const tr=F[f].troops;
 const kinds=tr==='ind'?['war','cav',...Object.keys(U).filter(k=>k!=='war'&&k!=='cav'&&unitOK(f,k))]:Object.entries(U).filter(([k,u])=>k!=='war'&&unitOK(f,k)).map(([k])=>k);
 return kinds.map(t=>{const u=U[t];let why='';const b=bl(s.id,'bar');
  if(tr==='ind'&&t==='cav'&&!has(f,'horse'))why='Research: Mounted warriors';else if(u.tech&&!has(f,u.tech))why=`Research: ${TECHI[u.tech]?TECHI[u.tech].n:u.tech}`;
  else if(unr(s.id)>=60)why='Too restless to raise troops';else if(b<NEED[t])why=`Needs a ${bName(f,'bar',NEED[t]).toLowerCase()}`;else if(KGUN[t]&&bl(s.id,'wks')<1)why=`Needs ${bName(f,'wks',1).toLowerCase()}`;
  else if(st.siege[s.id])why='Under siege';else if(st.train.filter(q=>q.sid===s.id).length>=Math.max(1,b))why='Training places full';
  else if(st.fac[f].gold<costOf(f,t))why='Not enough gold';else if((st.fac[f].mp||0)<MEN(t))why='Not enough men';return{t,why}})}
function startTrain(f,sid,t){const s=SI[sid],o=trainable(f,s).find(x=>x.t===t);if(!o||o.why)return false;st.fac[f].gold-=costOf(f,t);st.fac[f].mp-=MEN(t);
 const tr=F[f].troops,nm={line:'Regiment of Foot',reg:'Infantry regiment',lt:'Light company',rif:'Rifle company',can:'Militia',mil:'Volunteers',war:'Warriors',cav:tr==='ind'?'Mounted warriors':'Mounted riflemen',drg:'Dragoons',art:'Battery',gat:'Gatling battery',zou:'Zouaves',shp:'Sharpshooters',mi:'Mounted infantry',hg:'Home Guard',ash:'Sharpshooters',mr:'Mounted rifles',met:'Buffalo hunters',cno:'Canoe brigade',qor:'Volunteer rifles',nwmp:'Mounted Police',sco:'Scouts',rw:'Rifle warriors',chf:'War band',gre:'Grenadier companies',uct:'U.S. Colored Infantry',eng:'Engineers',rep:'Cavalry',rkt:'Rocket troop',hart:'Horse battery',how:'Siege train'}[t];
 const sg=sigOf(f);st.train.push({f,sid,t,n:sg&&sg.t===t?`${sg.n} (${s.n})`:`${s.n} ${nm}`,left:TT[t]});if(f===st.player)say(`${U[t].n} begin training at ${s.n}.`,f);return true}
function joinArmy(f,sid,unit){let a=armyAt(sid).find(x=>x.f===f&&x.u.length<12);
 if(!a){const names=GENS[f]||GENS[F[f].troops==='ind'?'conf':F[f].troops]||['Officer'],used=new Set(st.armies.map(x=>x.n));let nm0=names.find(x=>!used.has(x));if(!nm0)nm0=names[st.nid%names.length]+' '+['II','III','IV','V'][st.nid%4];
  a={id:st.nid++,f,n:nm0,title:'New command',at:sid,from:sid,u:[],mp:0,path:[]};st.armies.push(a)}a.u.push(unit);return a}
function works(T){/* buildings finish, recruits finish training, manpower grows */transportWorks(T);payTick(T);
 for(const q of st.bq.slice()){q.left-=T;if(q.left>0)continue;st.bq.splice(st.bq.indexOf(q),1);if(st.own[q.sid]!==q.f)continue;st.bld[q.sid][q.b]=Math.max(st.bld[q.sid][q.b],q.lv);if(q.f===st.player){say(`${bName(q.f,q.b,q.lv)} completed at ${SI[q.sid].n}.`,q.f);sfx('build')}}
 for(const q of st.train.slice()){q.left-=T;if(q.left>0)continue;st.train.splice(st.train.indexOf(q),1);if(st.own[q.sid]!==q.f){st.fac[q.f].mp+=MEN(q.t)*.5;continue}
  const b=bl(q.sid,'bar');joinArmy(q.f,q.sid,{t:q.t,n:q.n,s:Math.min(1,.8+.07*b),v:q.t==='war'&&b>=3?1:0});if(q.f===st.player)say(`${q.n} have finished training.`,q.f)}
 for(const f in F){if(!alive(f)||f==='free')continue;const g=st.fac[f];g.mp=Math.min(mpCap(f),(g.mp||0)+mpG(f)*Math.min(T,2))}}
function aiBuild(f){const g=st.fac[f],atw=atWar(f),mine=D.S.filter(s=>st.own[s.id]===f&&!st.siege[s.id]);if(!mine.length)return;
 const reserve=atw?140:220;let n=0;
 const want=[];for(const s of mine){const w=(s.k==='city'?3:s.t>=2?2:1);
  if(!mine.some(x=>bl(x.id,'bar')>=2)&&bmax(s,'bar')>=2&&bl(s.id,'bar')<2)want.push([s.id,'bar',10*w]);
  if(bl(s.id,'bar')<1&&bmax(s,'bar')>=1)want.push([s.id,'bar',atw?6:3]);
  if(bl(s.id,'mkt')<bmax(s,'mkt'))want.push([s.id,'mkt',(atw?2:5)*w]);
  if(bl(s.id,'farm')<bmax(s,'farm'))want.push([s.id,'farm',(atw?2:4)*w]);
  if(bl(s.id,'wks')<bmax(s,'wks'))want.push([s.id,'wks',2*w]);
  if(atw&&bl(s.id,'bar')<bmax(s,'bar'))want.push([s.id,'bar',4*w])}
 want.sort((a,b)=>b[2]-a[2]+Math.random()*2-1);
 for(const[sid,b]of want){if(n>=2)break;if(g.gold-buildCost(sid,b)<reserve)continue;if(startBuild(f,sid,b))n++}}
const LATE_ELITE={ash:1,met:1,nwmp:1,qor:1};/* the computer should use the later specialists it has unlocked */
function aiTrain(f,atw){const g=st.fac[f],mine=D.S.filter(s=>st.own[s.id]===f&&!st.siege[s.id]);const units=st.armies.filter(a=>a.f===f).reduce((t,a)=>t+a.u.length,0)+st.train.filter(q=>q.f===f).length;
 const cap=(atw?Math.max(6,Math.round(mine.length*1.2)):Math.max(3,Math.round(mine.length/3)))+Math.floor(Math.max(0,g.gold-800)/500);let tries=0;
 while(units+tries<cap&&tries<5&&g.gold>(atw?120:300)){tries++;const hostT=D.S.filter(x=>hostile(f,st.own[x.id])),fr=x=>hostT.reduce((m,h)=>Math.min(m,Math.hypot(SI[h.id].x-x.x,SI[h.id].y-x.y)),1e9);const s=mine.filter(x=>bl(x.id,'bar')>=1).sort((x,y)=>(atw?fr(x)-fr(y):0)+(bl(y.id,'bar')-bl(x.id,'bar'))*40)[Math.floor(Math.random()*2)];if(!s)break;
  const opts=trainable(f,s).filter(o=>!o.why);if(!opts.length)continue;
  const have={},ht={};let nU=0;for(const x of st.armies)if(x.f===f)for(const u of x.u){const k=catOf(u.t);have[k]=(have[k]||0)+1;ht[u.t]=(ht[u.t]||0)+1;nU++}for(const q of st.train)if(q.f===f)ht[q.t]=(ht[q.t]||0)+1;
  const want={line:.6,light:.14,horse:.14,gun:.12},gap=t=>(want[catOf(t)]||0)-(have[catOf(t)]||0)/Math.max(1,nU);
  const sc=t=>gap(t)*12+U[t].p*.4-(ht[t]||0)/Math.max(1,nU)*(t==='gat'?40:18)-(t==='gat'&&(ht.gat||0)>=(ht.art||0)?3:0)-(t==='sco'?3:0)-((t==='rkt'||t==='eng')&&(ht[t]||0)>=1?3:0)-(t==='cno'?((ht.cno||0)>=2?6:2):0)+(LATE_ELITE[t]&&!(ht[t]>=2)?2:0)+Math.random()*1.5;const best=opts.map(o=>[o,sc(o.t)]).sort((a,b)=>b[1]-a[1])[0][0];if(g.gold-costOf(f,best.t)<60)break;startTrain(f,s.id,best.t)}}
