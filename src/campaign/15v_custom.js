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
