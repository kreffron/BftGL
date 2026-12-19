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
