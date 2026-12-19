/* ---------------- the ruling house ----------------
The player's head of state has a family, and a rival. Sons come of age and can be sent to the army or into
politics; the heir can be matched with the family of an ally; the old man dies or retires and the heir succeeds,
or a rival family takes over if there is no grown heir. The rival's loyalty sinks when the war goes badly and the
people are unhappy; left alone, a disloyal rival can take a restless town with him and split the country. */
const FIRSTN={us:['John','William','James','George','Thomas','Henry','Samuel','Charles','Daniel','Robert','Edward','Benjamin'],gb:['John','William','George','Henry','Charles','Edward','Robert','Arthur','Frederick','Richard'],
 fr:['Jean','Louis','Pierre','Joseph','François','Antoine','Charles','Michel'],ind:['Blackbird','Swift Canoe','White Pine','Grey Eagle','Two Rivers','Long Hair','Walks-Far','Stands-Tall']};
const WIFEN={us:['Mary','Elizabeth','Sarah','Anne','Margaret','Catherine','Martha','Jane'],gb:['Mary','Elizabeth','Charlotte','Anne','Harriet','Caroline','Jane'],fr:['Marie','Marguerite','Angélique','Josephte','Geneviève'],ind:['Morning Star','Sweet Water','Little Bird','Moon Woman']};
const RIVALN={us:['Clay','Burr','Randolph','Calhoun','Webster','Pickering','Otis','Quincy','Hamlin','Wade'],gb:['Strachan','Robinson','Boulton','Jarvis','Macaulay','Hagerman','Allan','Merritt'],fr:['Papineau','Viger','Bédard','Panet','Neilson','Cartier'],ind:['Split Log','Black Partridge','Walk-in-the-Water','Shabbona','Big Foot']};
const hCult=f=>F[f].troops==='ind'?'ind':f==='lc'?'fr':BLOC(f)==='crown'||F[f].bside==='gb'&&F[f].troops==='gb'?'gb':'us';
const hPick=(L,i,used)=>{let j=Math.abs(i|0)%L.length;if(used)for(let n=0;n<L.length&&used.has(L[j]);n++)j=(j+1)%L.length;const v=L[j];if(used)used.add(v);return v};
function houseOf(f){if(!st||f!==st.player)return null;st.house=st.house||{};let H=st.house[f];const c=hCult(f),h=headOf(f);if(H&&H.headN!==h.n&&!H.split){H=null}/* a new head from outside the family: a new house */
 if(!H){const sur=String(h.n).split(' ').pop(),seed=gzHash?gzHash(f+sur):7,y=st.year,id=()=>(st.hid=(st.hid||0)+1),U=new Set();
  const m=[{id:id(),first:c==='ind'?sur:hPick(FIRSTN[c],seed,U),rel:'head',born:y-46-seed%9},
   ...(c==='ind'?[]:[{id:id(),first:hPick(WIFEN[c],seed>>2),rel:'spouse',born:y-41-seed%7}]),
   {id:id(),first:hPick(FIRSTN[c],seed>>3,U),rel:'heir',born:y-17-seed%6},{id:id(),first:hPick(FIRSTN[c],seed>>5,U),rel:'child',born:y-11-seed%5},
   {id:id(),first:hPick(FIRSTN[c],seed>>7,U),rel:'brother',born:y-42-seed%8},
   {id:id(),first:hPick(FIRSTN[c],seed>>9),sur:hPick(RIVALN[c],seed>>4),rel:'rival',born:y-44-seed%6,loyal:60}];
  H=st.house[f]={sur:c==='ind'?'':sur,headN:h.n,m,since:st.year,match:null,lastY:st.year};}
 return H}
const hAge=p=>st.year-p.born;
const hName=(H,p)=>p.rel==='rival'?`${p.first} ${p.sur}`:H.sur?`${p.first} ${H.sur}`:p.first;
const hRel=(p,ind)=>({head:ind?'Head of the council':'Head of state',spouse:'Wife',heir:ind?'Sister\'s son, the heir':'Eldest son, the heir',child:ind?'Nephew':'Younger son',brother:'Brother',rival:'Rival'})[p.rel]||p.rel;
async function houseTurn(){if(!st||st.scn||window.CAMP_AUTO||(tutOn&&tutOn())||govOf&&govOf(st.player))return;const f=st.player,H=houseOf(f);if(!H||H.split)return;const ind=hCult(f)==='ind';
 const yrs=st.year-H.lastY;H.lastY=st.year;
 /* the years pass */
 for(let y=0;y<yrs;y++)for(const p of H.m){if(p.dead||p.rel==='rival')continue;const a=hAge(p);if(a>58&&Math.random()<(a-55)*.012){p.dead=st.year;if(p.rel!=='head')say(`${hName(H,p)} has died, aged ${a}. The family is in mourning.`,f)}}
 const head=H.m.find(p=>p.rel==='head');
 if(head&&head.dead){const heir=H.m.find(p=>p.rel==='heir'&&!p.dead);
  if(heir&&hAge(heir)>=21){head.rel='late';heir.rel='head';st.head[f]={n:hName(H,heir),since:st.year};H.headN=st.head[f].n;const nx=H.m.find(p=>p.rel==='child'&&!p.dead);if(nx)nx.rel='heir';
   await ask(ind?'The council chooses':'The succession',`<p>${esc(hName(H,head))} has died. ${esc(hName(H,heir))} ${ind?'is chosen by the council':'succeeds him'}, at ${hAge(heir)}.</p>`,[['ok','Carry on']]);}
  else{const r=H.m.find(p=>p.rel==='rival');newHead(f,'');st.head[f].n=r?`${r.first} ${r.sur}`:st.head[f].n;st.house[f]=null;say(`${hName(H,head)} has died with no grown heir. ${st.head[f].n} takes his place, and a new family holds power.`,f);return}}
 /* sons come of age */
 for(const p of H.m){if((p.rel==='heir'||p.rel==='child')&&!p.dead&&!p.path&&hAge(p)>=17){
  const k=await ask(`${hName(H,p)} comes of age`,`<p>${esc(hName(H,p))}, ${hAge(p)}, is a grown man. What is his road?</p>`,[['army','The army','He joins the army as an officer. In time he may lead it, and the soldiers like to see the family share the danger.'],['pol','Politics','He takes a seat and learns the trade of government. The people warm to the family: approval rises.'],['trade','Trade','He goes into business on the lakes. The family grows richer: 120 gold now.']]);
  p.path=k;if(k==='pol'){st.ww=st.ww||{};st.ww[f]=Math.max(0,(st.ww[f]||0)-4)}else if(k==='trade')st.fac[f].gold+=120;else{const a=st.armies.find(x=>x.f===f&&x.u.length);if(a){const g=gen(a);g.tr=g.tr||[];say(`${hName(H,p)} joins ${a.n}'s staff as an aide.`,f)}}}}
 /* a match for the heir */
 const heir=H.m.find(p=>p.rel==='heir'&&!p.dead);if(heir&&!heir.wed&&hAge(heir)>=19&&Math.random()<.18){const pals=Object.keys(F).filter(o=>o!==f&&o!=='free'&&alive(o)&&!hostile(f,o)&&(allied(f,o)||!atWar(o)));if(pals.length){const o=pals[Math.floor(Math.random()*pals.length)],c=hCult(o),bride=hPick(WIFEN[c],st.turn*7);
  const k=await ask('A match for your heir',`<p>The family of ${esc(headOf(o).n)}, ${esc(headTitle(o).toLowerCase())} of ${esc(F[o].name)}, offers ${esc(bride)} in marriage to ${esc(hName(H,heir))}.</p>`,[['yes','Agree to the match',`A dowry of 150 gold, and ${F[o].name} will think of you as family: trade and friendship come easier.`],['no','Decline politely','No harm done, but no friends made.']]);
  heir.wed=k==='yes'?{o,n:bride}:{no:1};if(k==='yes'){st.fac[f].gold+=150;if(st.grudge&&st.grudge[o]&&st.grudge[o][f])st.grudge[o][f]=0;if(!(st.trade||[]).includes(pk(f,o))&&typeof addTrade==='function'){try{addTrade(f,o)}catch(e){}}say(`${hName(H,heir)} marries ${bride} of ${F[o].name}.`,f)}}}
 /* the rival */
 const r=H.m.find(p=>p.rel==='rival');if(!r)return;const ap=approval(f),w=ww(f),aim=58-(w>40?(w-40)/2:0)-(ap<40?12:0)+(r.bought?10:0);r.loyal=Math.round(r.loyal+(aim-r.loyal)*.25+(Math.random()*8-4));r.loyal=clamp(r.loyal,0,100);
 if(r.loyal<22&&!r.warned){r.warned=1;const k=await ask(`${hName(H,r)} is plotting`,`<p>Your rival ${esc(hName(H,r))} is meeting your opponents in back rooms, and men say he means to take the country from you.</p>`,
  [['buy','Buy him off','150 gold and a lucrative contract. His loyalty rises a good deal.'],['post','Give him a post','A seat in the cabinet. He is flattered, but the people see it as weakness: approval falls a little.'],['watch','Have him watched','Your agents follow him. If they catch him plotting he is disgraced; if not, he is angrier still.'],['none','Do nothing','Perhaps he will think better of it.']]);
  if(k==='buy'){st.fac[f].gold-=150;r.loyal+=35;r.bought=1}else if(k==='post'){r.loyal+=25;st.ww=st.ww||{};st.ww[f]=Math.min(100,(st.ww[f]||0)+3)}else if(k==='watch'){if(Math.random()<.5){say(`${hName(H,r)} is caught plotting and disgraced. A new man takes up his cause.`,f);r.first=hPick(FIRSTN[hCult(f)],st.turn);r.sur=hPick(RIVALN[hCult(f)],st.turn*3);r.loyal=55;r.warned=0;r.bought=0}else{r.loyal=Math.max(0,r.loyal-8)}}}
 else if(r.loyal>=35)r.warned=0;
 if(r.loyal<10){/* the split: the most restless town goes over to the rival and declares itself free */const t=D.S.filter(s=>st.own[s.id]===f&&chiefTown(f)!==s.id&&!armyAt(s.id).some(a=>a.f===f)).sort((a,b)=>unr(b.id)-unr(a.id))[0];
  if(t){st.own[t.id]='free';st.gar[t.id]=Math.round(garBase(t)*.5);st.unrest[t.id]=10;dirtyOver=true;refresh();r.loyal=45;r.warned=0;
   await ask('The country splits',`<p>${esc(hName(H,r))} has raised his standard at ${esc(t.n)}, which declares itself free of your government. Take it back by force, or let him have his little republic.</p>`,[['ok','So be it']]);}}}
function houseHTML(f){const H=houseOf(f);if(!H)return'';const ind=hCult(f)==='ind',P=(p,big)=>`<div class="hm${p.dead?' dead':''}${p.rel==='head'?' head':''}">${portrait('fam|'+hName(H,p)+'|'+p.id,f,big?54:42,st.year)}<b>${esc(hName(H,p))}</b><span>${esc(hRel(p,ind))}${p.dead?` · died ${p.dead}`:` · ${hAge(p)}`}${p.path?` · ${({army:'officer',pol:'in politics',trade:'merchant'})[p.path]}`:''}${p.wed&&p.wed.n?` · married to ${esc(p.wed.n)}`:''}</span></div>`;
 const head=H.m.find(p=>p.rel==='head'),sp=H.m.find(p=>p.rel==='spouse'),kids=H.m.filter(p=>p.rel==='heir'||p.rel==='child'),bro=H.m.find(p=>p.rel==='brother'),r=H.m.find(p=>p.rel==='rival');
 const lc=r?r.loyal>=50?'#6fae5a':r.loyal>=25?'#d1a52c':'#c0583f':'#888';
 return`<h3>${ind?'The council family':`The House of ${esc(H.sur)}`}</h3><div class="house"><div class="htree"><div class="hrow">${head?P(head,1):''}${sp?P(sp):''}${bro?P(bro):''}</div><div class="hline"></div><div class="hrow">${kids.map(p=>P(p)).join('')}</div></div>
  ${r?`<div class="hriv">${P(r)}<div class="hloy"><span>Loyalty</span><i><em style="width:${r.loyal}%;background:${lc}"></em></i><span class="mut">${r.loyal<25?'Plotting against you':r.loyal<50?'Restless':'Content, for now'}</span></div></div>`:''}</div>`}

/* the player's side sets the colours of every panel */
function campSkin(){if(!window.TW||!TW.skin||!st)return;const f=st.player;if(!F[f])return;const k=F[f].troops==='ind'?'ind':f==='lc'?'lc':(BLOC(f)==='crown'||F[f].bside==='gb'&&F[f].troops==='gb')?'gb':'us';TW.skin(k,'camp')}
