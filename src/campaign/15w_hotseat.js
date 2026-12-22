/* ---------------- two players at one computer ----------------
Each player gives orders in turn; between them a cover hides the map until the next player is ready. When the last player
ends the turn, the world moves: every computer nation acts, battles are fought, and the first player takes over again.
Each player keeps their own fog of war. Agreements between the two players are made in person and always accepted. */
const isHuman=f=>!!st&&(f===st.player||(st.hot||[]).includes(f));
let hotCover=null;
function hotSwitch(f){st.fogs=st.fogs||{};st.fogs[st.player]=st.fog;if(typeof finSwap==='function')finSwap(st.player,f);st.undo=null;st.player=f;st.fog=st.fogs[f]||{exp:{},mem:{}};fogKey='';sel=null;selS=null;preview=null;dirtyOver=true;
 const a=st.armies.find(x=>x.f===f),s=a?SI[a.at]:D.S.find(x=>st.own[x.id]===f);if(s){cam.x=POS[s.id][0];cam.y=POS[s.id][1]}fogUpdate(true)}
function hotHand(){/* hide the map until the next player is at the keyboard */if(!root||window.CAMP_AUTO)return;const f=st.player,i=st.hot.indexOf(f)+1;
 if(!hotCover){hotCover=document.createElement('div');hotCover.style.cssText='position:absolute;inset:0;z-index:30;background:#101712;display:grid;place-items:center;text-align:center;padding:20px';root.appendChild(hotCover)}
 hotCover.style.display='grid';hotCover.innerHTML=`<div><p class="mut" style="margin:0 0 6px">Player ${i} of ${st.hot.length}</p><h2 style="font:400 40px/1.1 "EB Garamond",Georgia,serif;margin:0 0 10px;color:${F[f].col}">${esc(F[f].name)}</h2><p class="mut" style="margin:0 0 18px">Pass the computer to the player of ${esc(F[f].name)}. ${SEAS[st.season]} ${st.year}.</p><button class="hb gold" data-hot="go" style="min-height:48px;padding:0 26px;font-size:16px">Show my turn</button></div>`;
 hotCover.querySelector('[data-hot="go"]').onclick=()=>{hotCover.style.display='none';panel();if(introDue(st.player)){factionIntro(st.player).then(()=>save());return}if(st.rep&&st.hot.indexOf(st.player)===0&&repOn()&&ov&&ov.hidden)showReport()}}
async function hotEnd(){/* returns true when the turn passes to the next player instead of the world moving */if(!st.hot||st.hot.length<2)return false;const i=st.hot.indexOf(st.player);if(i<0||i>=st.hot.length-1)return false;
 busy=true;for(const a of st.armies.filter(a=>a.f===st.player&&a.path&&a.path.length))await march(a);save();
 let nx=i+1;while(nx<st.hot.length&&!alive(st.hot[nx]))nx++;if(nx>=st.hot.length){busy=false;return false}
 hotSwitch(st.hot[nx]);busy=false;panel();save();hotHand();return true}
function hotAfterWorld(){if(!st.hot||st.hot.length<2)return;const first=st.hot.find(f=>alive(f));if(!first)return;if(first!==st.player)hotSwitch(first);hotHand()}
