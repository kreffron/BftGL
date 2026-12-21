/* ---------------- undo the last march (U or Ctrl+Z) ----------------
A march can be taken back in the same season if nothing came of it: no battle, no town taken or besieged, no enemy army
or agent newly seen, no new country explored. Only the last march can be undone, and only until the army does
something else. */
const UNDO_F=['at','x','y','fld','_at','mp','path','goal','from','ent','amb','fm','sup','_sk'];
function undoWorld(a){/* everything a march must leave unchanged to be taken back */const pl=st.player;
 return JSON.stringify([st.turn,st.own,Object.keys(st.siege).sort(),st.armies.filter(b=>b!==a).map(b=>b.id+':'+b.at+':'+b.u.length+':'+Math.round(b.u.reduce((t,u)=>t+u.s,0)*100)),
  a.u.length,Math.round(a.u.reduce((t,u)=>t+u.s,0)*100),Object.keys((st.fog&&st.fog.exp)||{}).length,st.armies.filter(b=>b.f!==pl&&armyShown(b)).map(b=>b.id).sort(),
  (st.ag||[]).filter(g=>g.f!==pl).length,postQ.length,(st.brig||[]).length])}
function undoSnap(a){const o={};for(const k of UNDO_F)o[k]=a[k]===undefined?undefined:JSON.parse(JSON.stringify(a[k]));return o}
function undoBegin(a){if(!a||a.f!==st.player||!isHuman(a.f))return null;if(typeof fogUpdate==='function')fogUpdate(true);return{pre:undoSnap(a),w0:undoWorld(a)}}
function undoEnd(a,U){if(!U)return;if(typeof fogUpdate==='function')fogUpdate(true);const pre=U.pre,still=st.armies.includes(a),moved=still&&(a.at!==pre.at||Math.round(a.x)!==Math.round(pre.x)||Math.round(a.y)!==Math.round(pre.y));
 st.undo=still&&moved&&undoWorld(a)===U.w0?{id:a.id,turn:st.turn,pre,post:JSON.stringify(undoSnap(a))}:null}
function undoOK(){const u=st&&st.undo;if(!u||u.turn!==st.turn)return null;const a=st.armies.find(x=>x.id===u.id);if(!a||a.f!==st.player||JSON.stringify(undoSnap(a))!==u.post)return null;return a}
function undoMove(){if(!st||busy)return false;const a=undoOK();if(!a){say('There is no march to take back: the last one met someone, took or saw something new, or the army has done something since.',st.player);st.undo=null;panel();return false}
 const p=st.undo.pre;for(const k of UNDO_F){if(p[k]===undefined)delete a[k];else a[k]=JSON.parse(JSON.stringify(p[k]))}st.undo=null;
 if(typeof fogUpdate==='function')fogUpdate(true);dirtyFog=true;dirtyOver=true;need=true;sel=a;selS=null;panel();save();sfx('click');say(`${a.n}'s march is taken back.`,a.f);return true}
