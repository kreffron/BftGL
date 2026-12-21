/* ---------------- more of the century: hard times, border quarrels, newcomers and treaties ----------------
Each of these asks the player to choose when it touches them, and settles itself for the computer's nations. */
const portsOf=f=>D.S.filter(s=>st.own[s.id]===f&&LAKE_OF[s.id]).map(s=>s.id);
const states=()=>Object.keys(F).filter(f=>alive(f)&&f!=='free'&&F[f].troops!=='ind');
/* standing payments: loans repaid, annuities for land sold, presents from the Crown */
function payTick(T){st.pay=(st.pay||[]).filter(p=>p.until>st.year&&(!p.from||alive(p.from))&&(!p.to||alive(p.to)));for(const p of st.pay){const g=Math.round(p.g*T);if(p.from){st.fac[p.from].gold-=g;finAdd(p.from,'pay',-g)}if(p.to){st.fac[p.to].gold+=g;finAdd(p.to,'pay',g)}}}
function addPay(from,to,g,yrs,why){st.pay=st.pay||[];st.pay.push({from,to,g,until:st.year+yrs,why})}
function paysOf(f){return(st.pay||[]).filter(p=>p.from===f||p.to===f)}
EVENTS.push(
 {id:'cholera',when:()=>after(1832,2),run:async()=>{const pl=st.player;
  for(const f of states()){const ports=portsOf(f);if(!ports.length)continue;let k='open';
   if(f===pl)k=await ask('Cholera',`<p>Cholera has come up the St. Lawrence with the immigrant ships, and it is spreading along the lakes and rivers. ${ports.length} of your towns are ports.</p>`,[['quarantine','Quarantine the ports','Ships wait at the quarantine stations: trade suffers, but far fewer die.'],['open','Keep the ports open','Trade goes on, and the sickness with it.']]);
   else k=Math.random()<.5?'quarantine':'open';
   if(k==='quarantine'){st.fac[f].gold=Math.max(0,st.fac[f].gold-Math.round(income(f)*.7));st.quar=st.quar||{};st.quar[f]=st.turn+8}
   else for(const id of ports.slice(0,2))if(Math.random()<.5)sickSeed(id,2)}
  say('Cholera spreads along the lakes and rivers.',pl)}},
 {id:'panic1837',when:()=>after(1837,1),run:async()=>{const pl=st.player;
  for(const f of states()){const g=st.fac[f];let k='cut';
   if(f===pl)k=await ask('The Panic of 1837',`<p>The banks have stopped paying out in gold. Trade collapses and the treasury is short.</p>`,[['cut','Cut spending','Lose a quarter of your gold now, and halt all works under way.'],['borrow','Borrow','Keep your gold and your works, and repay 30 gold a season for ten years.']]);
   else k=g.gold>500?'cut':'borrow';
   if(k==='cut'){g.gold=Math.round(g.gold*.75);st.works=(st.works||[]).filter(w=>w.f!==f)}else addPay(f,null,30,10,'Loan after the Panic of 1837')}
  say('Panic! Banks fail across the continent and trade falls away.',pl)}},
 {id:'caroline',when:()=>after(1838,0)&&st.ev.includes('rebellion')&&alive(leaderOf('crown'))&&alive(leaderOf('union'))&&!hostile(leaderOf('crown'),leaderOf('union')),run:async()=>{const pl=st.player,C=leaderOf('crown'),U=leaderOf('union');
  say('Canadian militia cross the Niagara by night and burn the American steamer Caroline, which was carrying supplies to the rebels on Navy Island.',C);
  if(BLOC(pl)==='crown'){const k=await ask('The Caroline affair',`<p>The Caroline was burned in American waters, and an American was killed. Washington demands an apology.</p>`,[['sorry','Apologise and pay','150 gold to the Union; the quarrel ends.'],['firm','Stand by the militia','No apology. The Americans will not forget it.']]);
   if(k==='sorry'){st.fac[pl].gold-=150;st.fac[U].gold+=150}else{addGrudge(U,C,2);if(Math.random()<.25)declare(U,C)}}
  else if(BLOC(pl)==='union'){const k=await ask('The Caroline affair',`<p>British-led militia have burned an American steamer in American waters. The border is in uproar.</p>`,[['demand','Demand reparations','They may pay; if not, there will be bad blood.'],['war','Go to war','Settle it with the Crown by force.'],['pass','Let it pass','Keep the peace.']]);
   if(k==='war')declare(U,C);else if(k==='demand'){if(Math.random()<.6){st.fac[C].gold-=150;st.fac[pl].gold+=150;say('The British pay reparations for the Caroline.',pl)}else addGrudge(U,C,2)}}
  else addGrudge(U,C,1)}},
 {id:'aroostook',when:()=>after(1839,0)&&alive('ne')&&alive('mar')&&!hostile('ne','mar'),run:async()=>{const pl=st.player;
  say('Lumbermen from Maine and New Brunswick clash over the timber of the Aroostook valley. Both sides call out the militia.',pl);
  if(pl==='ne'||pl==='mar'){const o=pl==='ne'?'mar':'ne',k=await ask('The Aroostook War',`<p>Your militia and theirs face each other across the disputed forest. No shot has yet been fired.</p>`,[['talk','Leave it to the commissioners','Peace, and the border is settled by treaty. +10 research.'],['hold','Hold the forest','The timber is yours: +250 gold. They will resent it, and it may come to shooting.']]);
   if(k==='talk')st.fac[pl].rp=(st.fac[pl].rp||0)+10;else{st.fac[pl].gold+=250;addGrudge(o,pl,2);if(Math.random()<.3)declare(o,pl)}}}},
 {id:'mexicanwar',when:()=>after(1846,1)&&alive('us'),run:async()=>{const pl=st.player,U=leaderOf('union');
  say('The United States goes to war with Mexico. Volunteers march south from every state.',U);
  for(const f of members('union')){let k='send';
   if(f===pl)k=await ask('War with Mexico',`<p>Washington asks every state for volunteer regiments to fight in Mexico, far beyond this map.</p>`,[['send','Send volunteers','400 of your recruits go south. The new lands bring you 200 gold.'],['refuse','Refuse','Keep your men. Washington will remember.']]);
   else k=Math.random()<.8?'send':'refuse';
   if(k==='send'){st.fac[f].mp=Math.max(0,(st.fac[f].mp||0)-400);st.fac[f].gold+=200}else if(f!==U)addGrudge(U,f,1)}}},
 {id:'famine',when:()=>after(1847,1),run:async()=>{const pl=st.player;
  for(const f of states()){const cities=D.S.filter(s=>st.own[s.id]===f&&LAKE_OF[s.id]&&s.t>=2);if(!cities.length)continue;let k='open';
   if(f===pl)k=await ask('The famine ships',`<p>Famine in Ireland: tens of thousands are crossing the Atlantic, many of them sick. Ships are arriving at your ports.</p>`,[['open','Take them in','+600 recruits over time, but fever and crowding raise unrest in your port cities.'],['shut','Turn the ships away','No new hands, and no fever.']]);
   if(k==='open'){st.unrest=st.unrest||{};st.fac[f].mp=(st.fac[f].mp||0)+600;for(const s of cities)st.unrest[s.id]=Math.min(100,unr(s.id)+12)}}
  say('The famine ships arrive. Fever sheds go up at Grosse Île and on the wharves.',pl)}},
 {id:'goldrush',when:()=>after(1849,0)&&alive('us'),run:async()=>{const pl=st.player;
  say('Gold in California! Young men leave by the thousand for the far West.',pl);
  for(const f of states()){let k='go';
   if(f===pl)k=await ask('Gold in California',`<p>Your young men are leaving for the gold fields.</p>`,[['grant','Offer land grants to keep them','Pay 200 gold and keep your recruits.'],['go','Let them go','A fifth of your waiting recruits leave.']]);
   else k=st.fac[f].gold>600?'grant':'go';
   if(k==='grant')st.fac[f].gold-=200;else st.fac[f].mp=Math.round((st.fac[f].mp||0)*.8)}}},
 {id:'fugitive',when:()=>after(1850,3)&&D.S.some(s=>s.st==='UC'&&BLOC(st.own[s.id])==='crown'),run:async()=>{
  const ids=D.S.filter(s=>s.st==='UC'&&BLOC(st.own[s.id])==='crown').map(s=>s.id),f=st.own[ids[0]];
  st.fac[f].mp=(st.fac[f].mp||0)+400;st.gp=st.gp||{};for(const id of ids)st.gp[id]=(st.gp[id]||0)+3;
  say('Since the Fugitive Slave Act, thousands escaping slavery follow the Underground Railroad to freedom in Upper Canada. They settle at St. Catharines, Chatham and Amherstburg, and the towns grow.',f)}},
 {id:'reciprocity',when:()=>after(1854,2)&&alive(leaderOf('crown'))&&alive(leaderOf('union'))&&!hostile(leaderOf('crown'),leaderOf('union')),run:async()=>{const pl=st.player,C=leaderOf('crown'),U=leaderOf('union');let k='sign';
  if(pl===C||pl===U)k=await ask('The Reciprocity Treaty',`<p>Lord Elgin offers free trade in timber, grain and fish between British North America and the United States, and American fishing in Canadian waters.</p>`,[['sign','Sign it','A trade agreement between the two great powers, for twelve years.'],['no','Decline','']]);
  if(k==='sign'&&!traded(C,U)){addTrade(C,U);st.recip=st.year+12;say('The Reciprocity Treaty is signed: free trade across the border.',pl)}}},
 {id:'reciprocityend',when:()=>st.recip&&st.year>=st.recip,run:async()=>{const C=leaderOf('crown'),U=leaderOf('union');if(C&&U&&traded(C,U)){endTrade(C,U);say('Congress ends the Reciprocity Treaty. Free trade across the border is over.',st.player)}}});
