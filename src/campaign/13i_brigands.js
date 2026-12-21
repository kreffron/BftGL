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
