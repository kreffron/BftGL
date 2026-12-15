/* ---------------- a general's staff, and the names he earns on campaign (Medieval II's retinue and traits) ----------------
Followers join a general's staff through what he does: a victory brings an aide or a band, a long stay in a town a surgeon
or a quartermaster, hard country a guide or scouts, a siege an engineer officer. Each helps in its own way; a general keeps up
to four, and some stay with the army when he falls. Generals also earn more traits on campaign, good and bad: a hero's name
after a victory against the odds, a stubborn defender's after holding a town, idleness after long seasons in quarters at war,
timidity after defeats he should have won, a plunderer's name after raiding. */
const FOLLOW={
 aide:{n:'Aide-de-camp',d:'Carries his orders fast: +4% in battle, and the general gains experience half again as quickly.',att:.04,def:.04},
 band:{n:'Regimental band',d:'Drums and fifes lift the men: +3 morale and +2% in the attack.',mo:3,att:.02},
 chaplain:{n:'Chaplain',d:'Keeps the men steady: +3 morale, and a town of his own people where the army stands is calmer (unrest −1 a season).',mo:3},
 surgeon:{n:'Army surgeon',d:'Saves the wounded: the army regains 4% of its strength each season it rests in a friendly town, and the general recovers from wounds sooner.'},
 qm:{n:'Quartermaster',d:'Keeps the wagons rolling: the army costs 10% less pay, and loses half as many men out of supply.',eff:'forager'},
 sutler:{n:'Sutler',d:'Sells the men what the army does not issue: +2 morale, but the army costs 5% more pay.',mo:2},
 sapper:{n:'Engineer officer',d:'Knows his trade: sieges go faster and walls are breached sooner.',eff:'engineer'},
 guide:{n:'Local guide',d:'Knows the country: woods, hills and marsh slow the army a third less.'},
 surveyor:{n:'Surveyor',d:'Maps the roads ahead: the army marches 10% farther each season.'},
 scouts:{n:'Scouts',d:'Find the enemy first: the army sees half again as far, and is harder to catch in an ambush.'},
 interp:{n:'Interpreter',d:'Speaks the languages of the country: an Indigenous town where the army stands or which it holds is calmer (unrest −2 a season).'}};
const FOMAX=4,TRMAX=4,BADTR=new Set(['drink','cautious','timid','idle','plunder']);
Object.assign(TRAITS,{
 hero:{n:'Hero',d:'Won the battle no one thought could be won (+5 morale, +4% in battle).',att:.04,def:.04,mo:5},
 stubborn:{n:'Stubborn defender',d:'Will not give up a town (+10% defending inside a town or fort).',dtown:.1},
 scarred:{n:'Scarred',d:'Came back from his wounds and fears nothing now (+3% in battle).',att:.03,def:.03},
 timid:{n:'Timid',d:'Lost battles he should have won, and it shows (−6% attacking).',att:-.06},
 idle:{n:'Idle',d:'Grown comfortable in quarters while the war went on (−4% in battle, marches 10% less). A victory cures it.',att:-.04,def:-.04},
 plunder:{n:'Plunderer',d:'Takes what he can: raids bring a quarter more, but a town he stands in grows restless (unrest +1.5 a season).'}});
const folOf=a=>(a&&a.g&&a.g.fo)||[];
const hasF=(a,k)=>folOf(a).includes(k);
const folEff=(a,t)=>folOf(a).some(k=>FOLLOW[k].eff===t);
const folMo=a=>folOf(a).reduce((t,k)=>t+(FOLLOW[k].mo||0),0)+gen(a).tr.reduce((t,k)=>t+(TRAITS[k].mo&&k!=='beloved'?TRAITS[k].mo:0),0);
const payMul=a=>(hasF(a,'qm')?.9:1)*(hasF(a,'sutler')?1.05:1);
function addFollower(a,k,why){const g=gen(a);g.fo=g.fo||[];if(g.fo.length>=FOMAX||g.fo.includes(k)||!FOLLOW[k])return false;g.fo.push(k);
 say(`${why?why+' ':''}${/^[AEIOU]/.test(FOLLOW[k].n)?'An':'A'} ${FOLLOW[k].n.toLowerCase()} joins ${a.n}'s staff.`,a.f);return true}
function addTrait(a,k,why){const g=gen(a);if(g.tr.includes(k)||g.tr.length>=TRMAX&&!BADTR.has(k))return false;if(g.tr.length>=TRMAX+1)return false;
 if(k==='timid'&&(g.tr.includes('aggr')||g.tr.includes('hero')))return false;g.tr.push(k);say(`${a.n} earns a name: ${TRAITS[k].n.toLowerCase()}${why?' '+why:''}.`,a.f);return true}
const pick=L=>L[Math.floor(Math.random()*L.length)];
function folAfterBattle(a,won,ctx){/* called for each general after a battle */const g=gen(a);g.idleT=0;
 if(won&&g.tr.includes('idle')){g.tr=g.tr.filter(t=>t!=='idle');say(`${a.n} has shaken off his idleness.`,a.f)}
 if(won&&ctx.odds!=null&&ctx.odds<.45&&Math.random()<.5)addTrait(a,'hero','after the victory at '+SI[ctx.sid].n);
 if(won&&ctx.att!==a&&ctx.atTown&&Math.random()<.25)addTrait(a,'stubborn');
 if(!won&&ctx.odds!=null&&ctx.odds>1.3&&Math.random()<.2)addTrait(a,'timid');
 if(won&&Math.random()<.22)addFollower(a,pick(['aide','band','chaplain','aide']),'After the victory,');
 if(won&&ctx.fort&&ctx.att===a&&Math.random()<.35)addFollower(a,'sapper');
 if(!won&&Math.random()<.12)addFollower(a,'surgeon')}
function folTurn(){/* each season: followers join on campaign; idleness grows in quarters at war; wounds heal sooner with a surgeon */
 for(const a of st.armies){if(!a.g||!F[a.f])continue;const g=a.g,f=a.f,s=SI[a.at],town=!inField(a)&&st.own[a.at]===f,ind=F[f].troops==='ind';
  if(g.w&&hasF(a,'surgeon')&&Math.random()<.5)g.w=Math.max(0,g.w-1);
  if(town&&atWar(f)){g.idleT=(g.idleT||0)+1;if(g.idleT>=8&&Math.random()<.18)addTrait(a,'idle','after long seasons in quarters')}else if(!atWar(f))g.idleT=0;
  if((g.fo||[]).length>=FOMAX)continue;const r=Math.random();
  if(town&&lvOf(a.at)>=2&&r<.035)addFollower(a,pick(['surgeon','qm','chaplain','sutler',...(lvOf(a.at)>=3?['band','aide']:[])]),`At ${s.n},`);
  else if(inField(a)&&r<.03)addFollower(a,pick(['guide','scouts','surveyor','guide']),'On the march,');
  else if(!ind&&r<.04&&(ppl(homeOf(a.at))==='ind'||a.u.some(u=>u.t==='war')))addFollower(a,'interp')}}
function folSuccession(a,old){/* when a general falls, some of his staff stay with the army */if(!old||!old.fo)return;const g=gen(a);g.fo=old.fo.filter(()=>Math.random()<.5).slice(0,FOMAX)}
function folChips(a,mine){const g=gen(a);return(g.fo||[]).map(k=>`<span title="${esc(FOLLOW[k].d)}" style="font-size:12px;padding:1px 7px;border-radius:9px;background:#2a3340;border:1px solid #4a5468;cursor:help">${esc(FOLLOW[k].n)}${mine?` <button data-fdis="${k}" title="Send him away" style="border:0;background:none;color:#b9b2a0;cursor:pointer;padding:0 0 0 2px">×</button>`:''}</span>`).join('')}
