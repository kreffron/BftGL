/* ---------------- equipment from the towns (Medieval II's armour and weapon upgrades) ----------------
Research makes a whole nation's troops better. Buildings do it unit by unit: a regiment trained in a town with an
ironworks, or resting there for a season, draws better muskets; a factory adds better cartridges; an arsenal casts
heavier shot and a foundry longer guns; stables bring better horses and a remount depot finer sabres; a full garrison
drills the men until they are steadier. A unit keeps what it has drawn wherever it marches. */
const EQ={/* key: [label, effect, building, level, which troops] */
 musk:['Better muskets',{acc:1.08},'wks',2,'foot'],cart:['Better cartridges',{rl:.92},'wks',3,'foot'],
 shot:['Heavier shot',{dm:1.12},'art',2,'gun'],bore:['Longer guns',{rg:1.1},'art',3,'gun'],
 horse:['Better horses',{mo:2,ml:1.06},'stab',2,'horse'],sabre:['Finer sabres',{ml:1.1},'stab',3,'horse'],
 drill:['Garrison drill',{mo:3},'bar',3,'any']};
const EQI={musk:'aim',cart:'reload',shot:'shot',bore:'range',horse:'drill',sabre:'blade',drill:'drill'};
const eqKind=t=>KGUN[t]?'gun':KHORSE[t]?'horse':'foot';
function eqUp(f,sid,u){/* draw whatever this town's buildings can issue; returns the new keys */
 if(!u||u.gar||st.own[sid]!==f)return[];const kd=eqKind(u.t),got=[];u.eq=u.eq||[];
 for(const[k,[,,b,lv,who]]of Object.entries(EQ)){if(u.eq.includes(k))continue;if(who!=='any'&&who!==kd)continue;if(bl(sid,b)>=lv){u.eq.push(k);got.push(k)}}return got}
function eqFx(u){/* the combined effect, for the battle */if(!u||!u.eq||!u.eq.length)return null;const m={};for(const k of u.eq){const e=EQ[k]&&EQ[k][1];if(!e)continue;for(const[q,v]of Object.entries(e))m[q]=q==='mo'?(m[q]||0)+v:(m[q]||1)*v}return m}
function eqPow(u){const m=eqFx(u);if(!m)return 1;return(m.acc||1)*(m.dm||1)*Math.sqrt(m.ml||1)*(1/Math.sqrt(m.rl||1))*Math.sqrt(m.rg||1)*(1+(m.mo||0)*.01)}
function eqMarks(u){if(!window.TW||!TW.upIcon||!u.eq||!u.eq.length)return'';return`<span class="ups eqm" title="${esc(u.eq.map(k=>EQ[k][0]).join(', '))}">${u.eq.slice(0,3).map(k=>TW.upIcon(EQI[k])).join('')}</span>`}
function eqTurn(){/* armies resting in their own towns draw equipment */const pl=st.player;let n=0;
 for(const a of st.armies){if(st.own[a.at]!==a.f||st.siege[a.at])continue;for(const u of a.u){const g=eqUp(a.f,a.at,u);if(g.length&&a.f===pl)n++}
  if(n&&a.f===pl){say(`${a.n}'s army draws new equipment at ${SI[a.at].n}.`,pl);n=0}}}
