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
