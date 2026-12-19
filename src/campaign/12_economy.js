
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
