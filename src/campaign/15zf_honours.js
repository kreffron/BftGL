/* ---------------- honours and the record of campaigns ----------------
Honours are earned once and kept in this browser, across every campaign and battle: wins with each kind of power, feats in
battle, and the historical battles won. The record lists each grand campaign that has come to an end: who you played, from
when, how it ended and your best general. Both are shown on the Realm screen (Honours tab). */
const HON=[
 ['first','First blood','Win your first battle of a campaign.'],
 ['holdfast','Holdfast','Hold a town or fort against three times your numbers.'],
 ['giant','Against the odds','Win a battle in the open when outnumbered two to one.'],
 ['storm','Over the walls','Take a fort by storm.'],
 ['stone','The great fortress','Take a stone fort or a city by storm.'],
 ['lakes','Master of the Lakes','Hold the upper hand on every one of the Great Lakes at once.'],
 ['fleet','A squadron of the line','Have eight warships of your own on one lake.'],
 ['rank','A general of renown','See one of your generals reach the highest rank.'],
 ['gold','A full treasury','Have 2,500 gold in the treasury.'],
 ['rail','The iron road','Learn to build railways.'],
 ['friends','A web of friendships','Win three new allies outside your own bloc.'],
 ['union','For the Union','Win a grand campaign as one of the American states.'],
 ['crown','For the Crown','Win a grand campaign as a British power.'],
 ['nation','For the people','Win a grand campaign as one of the nations.'],
 ['late','A new flag','Win a grand campaign as the Confederacy, the Patriotes, the Fenians or Spanish Louisiana.'],
 ['all3','Every banner','Win grand campaigns as an American, a British and an Indigenous power.'],
 ['century','The long century','Carry a campaign begun in 1800 through to 1900.'],
 ['history','Rewrite history','Win a historical battle on the side that lost it in history.'],
 ['fields','Every field','Win all of the historical battles, on either side.']];
const HONK='gl_hon';
function honGet(){try{const v=JSON.parse(localStorage.getItem(HONK)||'{}');v.got=v.got||{};v.rec=v.rec||[];v.hist=v.hist||{};return v}catch(e){return{got:{},rec:[],hist:{}}}}
function honPut(v){try{localStorage.setItem(HONK,JSON.stringify(v))}catch(e){}}
function honEarn(id,quiet){if(window.CAMP_AUTO&&!window.HON_TEST)return false;const H=honGet();if(H.got[id])return false;const h=HON.find(x=>x[0]===id);if(!h)return false;
 H.got[id]={d:Date.now(),y:st?st.year:null,f:st?st.player:null};honPut(H);if(!quiet&&st)say(`Honour earned: ${h[1]}. ${h[2]}`,st.player);return true}
/* a historical battle won, from the battle screen: who won, as which side, and whether history went the other way */
function honHist(id,side,won,histWin){const H=honGet(),had=Object.keys(H.got);if(won){H.hist[id]=1;honPut(H);if(side!==histWin)honEarn('history',true);
 try{if(window.SCEN&&SCEN.list.every(s=>H.hist[s.id]))honEarn('fields',true)}catch(e){}}return Object.keys(honGet().got).filter(k=>!had.includes(k)).map(k=>(HON.find(h=>h[0]===k)||[])[1]).filter(Boolean)}
const HSIDE=f=>F[f].troops==='ind'?'nation':/^(csa|pat|fen|spain)$/.test(f)?'late':BLOC(f)==='crown'||F[f].bside==='gb'?'crown':'union';
/* after each campaign battle: feats of arms (finishBattle calls this before the losses are taken) */
function honBattle(a,foes,gar,sid,aWin,atTown,reA=[],reD=[]){const pl=st.player;if(!st||st.scn)return;const pa=a.f===pl,pd=!pa&&(foes.some(b=>b.f===pl)||atTown&&st.own[sid]===pl);if(!pa&&!pd)return;
 const men=us=>us.reduce((t,u)=>t+MEN(u.t)*(u.s||1),0),all=l=>l.reduce((t,b)=>t+men(b.u),0),mA=men(a.u)+all(reA),mD=all(foes)+all(reD)+gar.reduce((t,u)=>t+MEN(u.t)*(u.s||1),0),won=pa?aWin:!aWin;if(!won)return;
 honEarn('first');const mine=pa?mA:mD,theirs=pa?mD:mA;
 if(pd&&atTown&&theirs>=3*mine)honEarn('holdfast');if(!atTown&&theirs>=2*mine)honEarn('giant');
 if(pa&&atTown&&holdOf(sid)){honEarn('storm');const s=SI[sid];if(s.k==='fort_stone'||s.k==='city')honEarn('stone')}}
/* at the end of each season: the standing honours, and the record when a campaign ends */
function honSeason(){if(!st||st.scn)return;const pl=st.player,g=st.fac[pl];if(!g)return;
 if(g.gold>=2500)honEarn('gold');if(has(pl,'railways'))honEarn('rail');
 if(st.armies.some(a=>a.f===pl&&(gen(a).rk||0)>=3))honEarn('rank');
 const lakes=Object.keys(D.L).filter(l=>!D.L[l].river);if(lakes.length&&lakes.every(l=>lakeCtl(l)===pl))honEarn('lakes');if(Object.values(st.fleet||{}).some(fl=>(fl[pl]||0)>=8))honEarn('fleet');
 if(!st.ally0)st.ally0=st.ally.slice();if(st.ally.filter(p=>p.split('|').includes(pl)&&!st.ally0.includes(p)).map(p=>p.split('|').find(x=>x!==pl)).filter(o=>!BLOC(pl)||BLOC(o)!==BLOC(pl)).length>=3)honEarn('friends');
 if(st.skey==='1800'&&st.mode==='century'&&st.year>=1900)honEarn('century');
 if(st.done&&!st.recDone){st.recDone=1;honRecord()}}
function honRecord(done){done=done||st.done;const pl=st.player,H=honGet(),win=!!(done&&done.win),S0=D.START[st.skey]||{};
 const best=st.armies.filter(a=>a.f===pl).map(a=>({n:a.n,w:(gen(a).car||[]).filter(x=>x.w).length})).sort((x,y)=>y.w-x.w)[0];
 H.rec.unshift({f:pl,n:(st.fn&&st.fn[pl]&&st.fn[pl].name)||F[pl].name,col:F[pl].col,start:S0.n||st.skey,y0:(S0.year||null),y1:st.year,win,how:done&&done.msg?String(done.msg).slice(0,160):'',gen:best&&best.w?`${best.n} (${best.w} victor${best.w>1?'ies':'y'})`:'',d:Date.now()});H.rec=H.rec.slice(0,40);honPut(H);
 if(win){const k=HSIDE(pl);honEarn(k);const H2=honGet();H2.wins=H2.wins||{};H2.wins[k]=1;honPut(H2);if(H2.wins.union&&H2.wins.crown&&H2.wins.nation)honEarn('all3')}}
function honHTML(){const H=honGet(),n=Object.keys(H.got).filter(k=>HON.some(h=>h[0]===k)).length;
 const card=([id,t,d])=>{const g=H.got[id];return`<li class="hon${g?' got':''}"><i aria-hidden="true">${g?'★':'☆'}</i><div><b>${esc(t)}</b><span>${esc(d)}</span>${g?`<em>Earned ${new Date(g.d).toLocaleDateString()}${g.y?`, in ${g.y}`:''}</em>`:''}</div></li>`};
 const hist=window.SCEN?SCEN.list.length:0,hw=Object.keys(H.hist).length;
 return`<p class="mut">${n} of ${HON.length} honours earned. Historical battles won: ${hw} of ${hist}. Honours are kept in this browser.</p><ul class="honl">${HON.map(card).join('')}</ul>
  <h3 style="margin-top:16px">Campaigns played</h3>${H.rec.length?`<div class="twrap"><table class="towns hrec"><thead><tr><th>Power</th><th>Began</th><th>Ended</th><th>Outcome</th><th>Best general</th></tr></thead><tbody>${H.rec.map(r=>`<tr><td><i class="dot" style="background:${r.col}"></i>${esc(r.n)}</td><td>${esc(r.start)}</td><td>${r.y1||''}</td><td>${r.win?'Victory':'Defeat'}${r.how?`<div class="mut" style="font-size:12px">${esc(r.how)}</div>`:''}</td><td>${esc(r.gen||'')}</td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">None finished yet. A campaign is recorded here when it ends in victory or defeat.</p>'}`}
