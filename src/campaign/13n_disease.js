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
