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
