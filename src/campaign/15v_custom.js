/* ---------------- custom battles: pick an era, two armies on a budget, and a battlefield from the map ----------------
Built on the campaign's own battle generator. The campaign in memory is set aside while the field is laid out and put
back afterwards, so a custom battle never touches a saved campaign. */
const CERA={
 '1813':{n:'The War of 1812',sk:'1812',year:1813,season:1,f:['gb','lc','conf','us','ny','oh','ky'],sites:['ftgeorge','york','detroit','frenchtown','moraviantown','chateauguay','prescott','buffalo','kingston','burlingtonvt','montreal']},
 '1838':{n:'The rebellions of 1837 and 1838',sk:'1837',year:1838,season:3,f:['gb','lc','pat','us','ny'],sites:['sorel','chambly','chateauguay','montreal','prescott','york','delaware','kingston','burlington']},
 '1862':{n:'The Civil War',sk:'1861',year:1862,season:1,f:['us','ny','pa','oh','csa','gb'],sites:['richmond','petersburg','harrisburg','nashville','baltimore','washington','pittsburgh','cincinnati','wheeling','staunton']},
 '1866':{n:'The Fenian raids',sk:'1866',year:1866,season:1,f:['fen','gb','lc','us'],sites:['ftgeorge','buffalo','burlingtonvt','oxford','montreal','stjohns','prescott','burlington']}};
let customLast=null;
function withTemp(sk,fn){const keep=st,keepPB=pendingBattle;try{newGame('gb',sk);return fn()}finally{st=keep;pendingBattle=keepPB}}
function customUnits(f){/* what this nation could field in this era, with its cost */const tr=F[f].troops,tk=st.fac[f]?st.fac[f].tech:[],techs=new Set(tr==='ind'?(st.fac.conf||{tech:[]}).tech.concat(tk):tk);
 return Object.entries(U).filter(([t,u])=>u.troops.includes(tr)&&(!u.tech||techs.has(u.tech))&&(!(tr==='ind'&&u.tech_ind)||techs.has(u.tech_ind))).map(([t,u])=>({t,n:u.n,c:u.c}))}
function customInfo(era){const E=CERA[era];if(!E)return null;return withTemp(E.sk,()=>({n:E.n,year:E.year,
 f:E.f.filter(f=>F[f]).map(f=>({id:f,n:(st.fn[f]&&st.fn[f].name)||F[f].name,col:F[f].col,units:customUnits(f)})),
 sites:E.sites.filter(id=>SI[id]).map(id=>({id,n:SI[id].n,k:SI[id].k}))}))}
function customFill(era,f,budget){/* a sensible army for the money: mostly foot, some guns, a little horse, the rest light troops */return withTemp(CERA[era].sk,()=>{const us=customUnits(f),by=t=>us.find(u=>u.t===t),out=[];let left=budget;
 const main=['line','reg','war'].map(by).find(Boolean)||us[0],cheap=['can','mil','war'].map(by).find(Boolean),light=['lt','rif','shp','zou'].map(by).filter(Boolean),gun=by('art'),horse=['cav','drg','mi'].map(by).find(Boolean);
 const want=[main,main,gun,light[0],main,horse,cheap,light[1]||main,gun,main,cheap,light[0]].filter(Boolean);
 for(const u of want){if(out.length>=12)break;if(u.c<=left){out.push(u.t);left-=u.c}}
 while(out.length<12&&cheap&&cheap.c<=left){out.push(cheap.t);left-=cheap.c}return out})}
const ORD=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
function customBattle(cfg){/* cfg: {era, site, a, b, ua, ub, role:'att'|'def'|'town', vet, diff} */const E=CERA[cfg.era];if(!E)return false;customLast=cfg;
 let sc,side;const keep=st,keepPB=pendingBattle;
 try{newGame(cfg.a==='gb'?'us':'gb',E.sk);st.year=E.year;st.season=E.season;st.mode='war';
  for(const f of[cfg.a,cfg.b]){if(st.dead.includes(f))revive(f);if(F[f].troops==='ind'&&st.fac.conf)st.fac[f].tech=[...new Set([...(st.fac[f].tech||[]),...st.fac.conf.tech])]}
  const pool=E.sites.filter(id=>SI[id]),site=cfg.site&&SI[cfg.site]?cfg.site:pool[Math.floor(Math.random()*pool.length)];
  const mk=(f,list)=>{const cnt={};return{id:st.nid++,f,n:(GENS[f]||GENS[F[f].troops==='ind'?'conf':F[f].troops]||['Colonel'])[Math.floor(Math.random()*3)],title:'',at:site,from:site,mp:0,path:[],
   u:list.map(t=>{cnt[t]=(cnt[t]||0)+1;return{t,n:`${ORD(cnt[t])} ${U[t].n}`,s:1,v:cfg.vet||0}})}};
  const A=mk(cfg.a,cfg.ua),B=mk(cfg.b,cfg.ub);if(B.n===A.n)B.n=(GENS[cfg.b]||['Colonel'])[3]||'Colonel';
  const iAtt=cfg.role==='att',att=iAtt?A:B,def=iAtt?B:A,atTown=cfg.role==='town';
  st.own[site]=def.f;
  sc=genScenario(att,[def],[],site,null,atTown,[],[]);const[aS,dS]=sides(att.f,def.f);side=iAtt?aS:dS;setSideNames(att.f,def.f);
  sc.name=`${SI[site].n}`;sc.date=`${SEAS[E.season]} ${E.year}`;sc.place=`${E.n}: a custom battle`;sc.hist='A custom battle. Nothing carries back to a campaign.';
  sc.blurb=`${A.n} commands the ${F[cfg.a].name}; ${B.n} the ${F[cfg.b].name}. ${iAtt?'You attack.':atTown?'You hold the town.':'You hold the field.'}`}
 finally{st=keep;pendingBattle=keepPB}
 if(root)root.hidden=true;window.GL.brief(sc,side,{mode:'custom',diff:cfg.diff!=null?cfg.diff:1});return true}
