/* ---------------- the last third of the century: the West, raids, fires, hard times and strikes ----------------
Like the others, each asks the player when it touches them and settles itself for the computer's nations. */
const crownL=()=>leaderOf('crown'),unionL=()=>leaderOf('union');
const atPeaceCU=()=>{const C=crownL(),U=unionL();return!!C&&!!U&&alive(C)&&alive(U)&&!hostile(C,U)};
const ownedBy=(f,test)=>D.S.filter(s=>st.own[s.id]===f&&test(s)).map(s=>s.id);
const stir=(ids,n)=>{st.unrest=st.unrest||{};for(const id of ids)st.unrest[id]=clamp(unr(id)+n,0,100)};
const railTowns=f=>ownedBy(f,s=>ADJ[s.id].some(e=>railOn(e)));
EVENTS.push(
 {id:'redriver',when:()=>after(1869,3)&&st.ev.includes('confederation')&&alive('gb'),run:async()=>{const pl=st.player,C='gb',sault=st.own.sault,closed=!!sault&&sault!==C&&!allied(sault,C);let k='troops';
  if(pl===C)k=await ask('The Red River resistance',`<p>Canada has bought Rupert's Land from the Hudson's Bay Company. At Red River the Métis, led by Louis Riel, have set up a provisional government and will not be annexed without terms.</p>`,[['talk','Negotiate with Riel','Manitoba joins Canada as a province with French and Métis rights. Lower Canada is pleased; Upper Canada less so.'],['troops',"Send Wolseley's expedition",`Militia and regulars go west by the lakes: 150 gold and 300 men${closed?'. The Americans hold the Sault canal, so the boats must be hauled round it: another 100 gold':''}.`]]);
  else k=Math.random()<.5?'talk':'troops';
  if(k==='talk'){stir(ownedBy(C,s=>s.st==='LC'),-8);stir(ownedBy(C,s=>s.st==='UC'),6);say('The Manitoba Act: Red River joins Canada as a province, with French and Métis rights written in.',C)}
  else{st.fac[C].gold-=150+(closed?100:0);st.fac[C].mp=Math.max(0,(st.fac[C].mp||0)-300);if(closed){addGrudge(C,sault,1);say(`The ${F[sault].short} refuse Canadian troopships passage through the Sault canal.`,C)}say("Wolseley's expedition reaches Fort Garry. Riel has fled across the border.",C)}}},
 {id:'fenians1870',when:()=>after(1870,1)&&st.ev.includes('fenians')&&atPeaceCU()&&['burlingtonvt','rutland','montpelier'].some(id=>BLOC(st.own[id])==='union'),run:async()=>{const pl=st.player,C=crownL(),U=unionL(),from=['burlingtonvt','rutland','montpelier'].find(id=>BLOC(st.own[id])==='union');let k='arrest';
  if(BLOC(pl)==='union')k=await ask('The Fenians again',`<p>John O'Neill has gathered Fenian veterans at ${esc(SI[from].n)} for another raid on Canada. A federal marshal is in town.</p>`,[['arrest',"Arrest O'Neill",'The raid falls apart before it starts, and London is grateful.'],['blind','Look the other way','The raiders cross, and London will hold Washington to account.']]);
  else k=Math.random()<.7?'arrest':'blind';
  if(k==='arrest'){if(st.grudge&&st.grudge[C]&&st.grudge[C][U])st.grudge[C][U]--;say(`A U.S. marshal arrests John O'Neill near ${SI[from].n}, and the Fenian raid collapses at Eccles Hill.`,U);return}
  revive('fen');st.fac.fen.gold=50;declare('fen',C);spawn('fen',"O'Neill",'Fenian raiders',from,[['reg','Fenian veterans',.8],['mil','Fenian volunteers',.7]]);addGrudge(C,U,1);say(`Fenian raiders cross the border from ${SI[from].n}.`,'fen');
  if(BLOC(pl)==='crown')await ask('A Fenian raid',`<p>Fenians are over the border again from Vermont, and the Americans did nothing to stop them.</p>`,[['ok','Call out the militia','']])}},
 {id:'washington1871',when:()=>after(1871,1)&&atPeaceCU(),run:async()=>{const pl=st.player,C=crownL(),U=unionL();let k='arb';
  const html=`<p>Washington demands payment for the damage done by the Confederate raider <i>Alabama</i> and other ships built in British yards. A joint commission proposes arbitration at Geneva, with the fisheries and the San Juan boundary settled too.</p>`;
  if(pl===C)k=await ask('The Alabama claims',html,[['arb','Accept arbitration','Pay 250 gold to the Americans, and old quarrels with them are forgotten.'],['refuse','Refuse','Keep the gold. The Americans will not forget it.']]);
  else if(pl===U)k=await ask('The Alabama claims',html,[['arb','Accept arbitration','Receive 250 gold, and old quarrels with the British are forgotten.'],['press','Demand Canada instead','Some in Congress want the Dominion handed over in payment. London will refuse, and be angry.']]);
  if(k==='arb'){const g=Math.min(250,Math.max(0,st.fac[C].gold));st.fac[C].gold-=g;st.fac[U].gold+=g;if(st.grudge){if(st.grudge[C])delete st.grudge[C][U];if(st.grudge[U])delete st.grudge[U][C]}say('The Treaty of Washington: Britain pays for the Alabama, and the old border quarrels go to arbitration.',pl)}
  else if(k==='refuse'){addGrudge(U,C,2);if(Math.random()<.1)declare(U,C);say('London refuses to pay the Alabama claims.',pl)}
  else{addGrudge(C,U,2);say('Congress demands Canada in payment for the Alabama. London refuses outright.',pl)}}},
 {id:'fires1871',when:()=>after(1871,2),run:async()=>{const pl=st.player,ids=['fortdearborn','greenbay','menominee','manistee','saginaw'].filter(id=>SI[id]&&st.own[id]&&st.own[id]!=='free'&&F[st.own[id]].troops!=='ind');if(!ids.length)return;
  for(const id of ids){st.bld[id]=st.bld[id]||{};if(bl(id,'mkt'))st.bld[id].mkt--;st.gar[id]=Math.round((st.gar[id]||0)*.7)}
  say('After a long dry summer, Chicago burns, and fire sweeps the forests round Peshtigo and across Michigan.',pl);
  for(const f of new Set(ids.map(id=>st.own[id]))){const mine=ids.filter(id=>st.own[id]===f);let k=st.fac[f].gold>=300?'relief':'leave';
   if(f===pl)k=await ask('The great fires',`<p>Fire has burned through ${mine.map(id=>esc(SI[id].n)).join(', ')}. Markets are ashes, and thousands are homeless.</p>`,[['relief','Send relief','150 gold. The towns are calmer and rebuild faster.'],['leave','Leave it to the towns','Keep your gold. The burned towns will be restless.']]);
   if(k==='relief'){st.fac[f].gold-=150;stir(mine,-10);st.gp=st.gp||{};for(const id of mine)st.gp[id]=(st.gp[id]||0)+4}else stir(mine,20)}}},
 {id:'panic1873',when:()=>after(1873,2),run:async()=>{const pl=st.player;
  for(const f of states()){const g=st.fac[f];let k=g.gold>600?'cut':Math.random()<.5?'tariff':'borrow';
   if(f===pl)k=await ask('The Panic of 1873',`<p>A great railway bank has failed in New York and the Vienna exchange has crashed. Prices fall, mills close and the long depression begins.</p>`,[['cut','Cut spending','Lose a fifth of your gold now.'],['tariff','Raise tariffs','Keep your gold, but end every trade agreement with nations outside your bloc.'],['borrow','Borrow','Keep your gold and your trade, and repay 25 gold a season for eight years.']]);
   if(k==='cut')g.gold=Math.round(g.gold*.8);
   else if(k==='tariff'){for(const p of(st.trade||[]).slice()){const[a,b]=p.split('|');if(a!==f&&b!==f)continue;const o=a===f?b:a;if(!BLOC(f)||BLOC(o)!==BLOC(f))endTrade(a,b)}}
   else addPay(f,null,25,8,'Loan after the Panic of 1873')}
  say('Panic! Banks fail on both sides of the Atlantic, and a long depression sets in.',pl)}},
 {id:'strike1877',when:()=>after(1877,1),run:async()=>{const pl=st.player;let any=false;
  for(const f of states().filter(f=>F[f].troops==='us')){const ids=railTowns(f);if(ids.length<2)continue;any=true;let k='troops';
   if(f===pl)k=await ask('The Great Railroad Strike',`<p>The railways have cut wages for the third time. Firemen and brakemen walk off the job, crowds stop the trains, and the strike spreads along your lines through ${ids.length} towns.</p>`,[['troops','Send in the militia','The strike is broken. 150 men are drawn off, and the railway towns are angry.'],['talk','Lean on the railways','The wage cut is taken back: 120 gold, and the towns settle down.'],['wait','Wait it out','No cost now, but the strike drags on and the towns grow restless.']]);
   if(k==='troops'){st.fac[f].mp=Math.max(0,(st.fac[f].mp||0)-150);stir(ids,10)}else if(k==='talk'){st.fac[f].gold-=120;stir(ids,-5)}else stir(ids,25)}
  if(any)say('The Great Railroad Strike: from Martinsburg to Pittsburgh and beyond, railway workers stop the trains.',pl)}},
 {id:'nwrebellion',when:()=>after(1885,0)&&alive('gb')&&st.ev.includes('confederation'),run:async()=>{const pl=st.player,C='gb';let k='rail',r='hang';
  if(pl===C){k=await ask('The North-West Rebellion',`<p>Louis Riel has come back from exile. At Batoche the Métis have taken up arms, and some of the Cree have joined them.</p>`,[['rail','Send the militia west by railway','The unfinished Canadian Pacific carries 3,000 men west in days: 200 gold and 300 men.'],['police','Leave it to the Mounted Police','Cheaper, but the rising may spread: every Indigenous town you hold grows restless.']]);
   r=await ask("Riel's trial",`<p>Riel has surrendered and been found guilty of treason at Regina. The jury asked for mercy. Quebec sees a French Catholic hero; Ontario sees a traitor.</p>`,[['hang','Let the sentence stand','Upper Canada is satisfied; Lower Canada is outraged.'],['spare','Commute the sentence','Lower Canada is grateful; Upper Canada is furious.']])}
  if(k==='rail'){st.fac[C].gold-=200;st.fac[C].mp=Math.max(0,(st.fac[C].mp||0)-300)}else stir(ownedBy(C,s=>F[homeOf(s.id)]&&F[homeOf(s.id)].troops==='ind'),20);
  if(r==='hang'){stir(ownedBy(C,s=>s.st==='LC'),15);say('Louis Riel is hanged at Regina. Quebec is in mourning and in uproar.',C)}else{stir(ownedBy(C,s=>s.st==='UC'),12);say("Riel's sentence is commuted. Orange lodges in Ontario are furious.",C)}}},
 {id:'klondike',when:()=>after(1897,1),run:async()=>{const pl=st.player;
  for(const f of states())st.fac[f].mp=Math.round((st.fac[f].mp||0)*.9);
  if(alive('gb')&&st.ev.includes('confederation')){let k='police';
   if(pl==='gb')k=await ask('Gold in the Klondike',`<p>Gold has been found on a creek of the Yukon. Tens of thousands are heading north over the passes, most of them Americans.</p>`,[['police','Send the Mounted Police to the passes','100 gold now. Customs at the summits bring in 40 gold a season for six years, and the border holds.'],['open','Let the miners come','150 gold now from outfitting the rush.']]);
   if(k==='police'){st.fac.gb.gold-=100;addPay(null,'gb',40,6,'Customs at the Klondike passes')}else st.fac.gb.gold+=150}
  say('Gold in the Klondike! Young men from every town head north, and fewer are left to enlist.',pl)}}
);
