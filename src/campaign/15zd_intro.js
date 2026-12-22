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
