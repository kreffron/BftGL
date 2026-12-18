/* ---------------- saves on your Claude account ----------------
When the game runs as a Claude artifact, it can keep saves on the player's own Claude account, private to them,
so a campaign started on the computer carries on from the phone. Each save is one document, gzipped: the latest
season's autosave and three named slots. Outside Claude (a plain web page, the test harness) none of this shows. */
let CLOUD=null,cloudBusy=false,cloudLast=0;
async function cloudInit(){if(CLOUD)return CLOUD.ok?CLOUD:null;CLOUD={ok:false};
 try{if(!window.claude||!window.claude.use)return null;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return null;
  const id=await user.id();if(!id)return null;CLOUD={ok:true,db,col:db.collection('data/users/'+id)};return CLOUD}catch(e){return null}}
const gz=async s=>{if(typeof CompressionStream!=='function')return{raw:s};const b=await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();let t='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return{gz:btoa(t)}};
const ungz=async d=>{if(d.raw)return d.raw;const bin=atob(d.gz),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text()};
const within=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
async function cloudPut(slot,name){const c=await cloudInit();if(!c||!st)return false;const body=await gz(JSON.stringify(st));const doc={name:String(name||sumOf(st)).slice(0,60),when:Date.now(),year:st.year,player:st.player,sum:sumOf(st),...body};
 if(JSON.stringify(doc).length>250000)return false;await within(c.col.doc(slot).set(doc),15000);return true}
async function cloudList(){const c=await cloudInit();if(!c)return null;const s=await within(c.col.get(),10000);const o={};for(const d of s.docs){const v=d.data();if(v&&(v.gz||v.raw))o[d.id]=v}return o}
async function cloudLoad(slot){const c=await cloudInit();if(!c)return null;const s=await within(c.col.doc(slot).get(),10000);if(!s.exists)return null;const v=s.data();return{name:v.name,st:JSON.parse(await ungz(v))}}
/* the season's autosave, sent quietly after the local one; one write at a time, never more than once a turn */
function cloudAutoSoon(){if(window.CAMP_AUTO||!st||cloudBusy||st.turn===cloudLast)return;try{if(localStorage.getItem('gl_cloud')==='0')return}catch(e){}cloudBusy=true;const t=st.turn;
 setTimeout(async()=>{try{if(await cloudPut('auto','Autosave: '+sumOf(st)))cloudLast=t}catch(e){}finally{cloudBusy=false}},1200)}
/* the account section of the Saves panel, filled in once the account answers */
function cloudSection(fromStart){return`<div id="svcloud" class="svcloud" hidden><h3 style="margin:12px 0 4px">On your Claude account</h3><p class="mut" style="font-size:13px;margin:0 0 6px">Private to you, and the same on every device where you open this game in Claude.</p><div id="svcl" class="mut">Looking…</div></div>`}
async function cloudFill(fromStart){const box=ov&&ov.querySelector('#svcloud');if(!box)return;const c=await cloudInit();if(!c)return;box.hidden=false;const list=ov.querySelector('#svcl');let o;
 try{o=await cloudList()}catch(e){list.textContent='Your account could not be reached just now. Your saves in this browser still work.';return}if(!ov.contains(box))return;
 const when=t=>new Date(t).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}),row=(k,lab)=>{const v=o[k];return`<div class="slot"><div><b>${v?esc(v.name):esc(lab)}</b><div class="mut" style="font-size:12px">${v?esc(v.sum||'')+' · saved '+esc(when(v.when)):'Empty'}</div></div><div style="display:flex;gap:6px">${v?`<button class="ab" data-cl="${k}">Load</button>`:''}${k!=='auto'&&st&&!fromStart?`<button class="ab" data-cs="${k}">Save here</button>`:''}</div></div>`};
 list.className='';list.innerHTML=row('auto','Latest autosave')+row('slot1','Account slot 1')+row('slot2','Account slot 2')+row('slot3','Account slot 3')+`<label class="mut" style="display:flex;gap:6px;align-items:center;font-size:13px;margin-top:6px"><input type="checkbox" id="clauto" ${(()=>{try{return localStorage.getItem('gl_cloud')!=='0'}catch(e){return true}})()?'checked':''}> Send the autosave to my account at the end of every season</label>`;
 list.querySelectorAll('[data-cl]').forEach(b=>b.onclick=async()=>{b.disabled=true;b.textContent='Loading…';try{const s=await cloudLoad(b.dataset.cl);if(s)loadState(s.st,s.name)}catch(e){b.textContent='Could not load';b.disabled=false}});
 list.querySelectorAll('[data-cs]').forEach(b=>b.onclick=async()=>{b.disabled=true;b.textContent='Saving…';const nm=(ov.querySelector('#svname')&&ov.querySelector('#svname').value)||sumOf(st);try{const ok=await cloudPut(b.dataset.cs,nm);if(ok)cloudFill(fromStart);else b.textContent='Too large to save'}catch(e){b.textContent='Could not save';b.disabled=false}});
 const cb=list.querySelector('#clauto');cb.onchange=()=>{try{localStorage.setItem('gl_cloud',cb.checked?'1':'0')}catch(e){}}}
