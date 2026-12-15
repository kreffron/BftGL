
/* ---------------- province overlay ---------------- */
function buildOverlay(){need=true;if(!provData)return;prepView();const w=provData.width,h=provData.height,src=provData.data,img=overCv.getContext('2d').createImageData(w,h),o=img.data;
 const hex=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)],col=D.P.map((p,i)=>hex(viewCol(i))),hideR=D.P.map(p=>fogSt(p.cap)==='u');
 const sieg=new Set(Object.keys(st.siege).map(s=>PROV_OF[s]));
 for(let i=0,j=0;i<src.length;i+=4,j+=4){const id=src[i];if(id===255){o[j+3]=0;continue}if(hideR[id]){o[j+3]=0;continue}const c=col[id],e=src[i+1]/255;o[j]=c[0];o[j+1]=c[1];o[j+2]=c[2];o[j+3]=(mapView==='nations'?.13+.55*e*e:.4+.4*e*e)*255+(sieg.has(id)?20:0)}
 overCv.getContext('2d').putImageData(img,0,0);dirtyOver=false}

/* ---------- map views: nations, blocs, wars, wealth, supply ---------- */
let mapView='nations';
const VIEWS=[['nations','Nations'],['blocs','Blocs'],['wars','Wars'],['wealth','Wealth'],['supply','Supply']];
function provVal(i){let v=0,b=0;for(const s of D.P[i].s.concat([D.P[i].cap])){const t=SI[s];if(!t)continue;v+=townIncome(t)*unrF(s)*blockF(s);b+=['farm','mkt','wks','bar'].reduce((x,k)=>x+bl(s,k),0)}return{v,b}}
let wealthMax=1,supCache=null;
function viewCol(i){const f=shownOwner(D.P[i].cap)||provOwner(i),pl=st.player;
 if(mapView==='blocs'){const B=BLOC(f);return B==='union'?'#3d6fb0':B==='crown'?'#b5302f':F[f]&&F[f].troops==='ind'&&f!=='free'?'#c08a3a':'#8a867c'}
 if(mapView==='wars'){if(f===pl)return'#e9c98a';if(allied(f,pl))return'#5f9b4b';if(hostile(f,pl))return'#c9462e';if(st.war.some(p=>p.split('|').includes(f)))return'#d98c3a';return'#8a867c'}
 if(mapView==='wealth'){const{v}=provVal(i),k=Math.min(1,v/wealthMax);const a=[78,84,104],m=[200,170,80],b=[255,226,90],q=k<.5?k*2:(k-.5)*2,A=k<.5?a:m,B=k<.5?m:b;return'#'+A.map((x,j)=>Math.round(x+(B[j]-x)*q).toString(16).padStart(2,'0')).join('')}
 if(mapView==='supply'){const k=supCache&&supCache[i];return k==='home'?'#4f9a4a':k==='line'?'#9cc48a':k==='lake'?'#6fa0c8':k==='enemy'?'#a8443a':'#77746c'}
 return F[f].col}
function prepView(){if(mapView==='wealth'){const vs=D.P.map((p,i)=>provVal(i).v).sort((a,b)=>a-b);wealthMax=Math.max(1,vs[Math.floor(vs.length*.85)])}
 if(mapView==='supply'){const pl=st.player;supCache=D.P.map((p,i)=>{const sid=p.cap,o=st.own[sid];if(hostile(o,pl))return'enemy';const sp=supplyOf({f:pl,at:sid,u:[]});return sp.k==='cut'?'cut':sp.k})}}
function viewLegend(){const L={nations:'Each colour is a nation.',blocs:'<i style="background:#3d6fb0"></i>Union <i style="background:#b5302f"></i>Crown <i style="background:#c08a3a"></i>Indigenous nations <i style="background:#8a867c"></i>Others',
 wars:'<i style="background:#e9c98a"></i>You <i style="background:#5f9b4b"></i>Allies <i style="background:#c9462e"></i>At war with you <i style="background:#d98c3a"></i>At war with others <i style="background:#8a867c"></i>At peace',
 wealth:'Brighter regions bring in more gold a season, after unrest and blockades.',supply:'<i style="background:#4f9a4a"></i>Your towns <i style="background:#9cc48a"></i>Within a supply line <i style="background:#6fa0c8"></i>Supplied by water <i style="background:#a8443a"></i>Enemy <i style="background:#77746c"></i>Out of supply'};return L[mapView]}
function viewBar(){const el=root.querySelector('#gcview');if(!el)return;el.innerHTML=`<div class="vb">${VIEWS.map(([k,n])=>`<button data-view="${k}" class="${mapView===k?'on':''}">${n}</button>`).join('')}</div><div class="vl">${viewLegend()}</div>`;
 el.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{mapView=b.dataset.view;prepView();dirtyOver=true;viewBar();need=true})}
/* ---------- fog of war: what the player can see, what they have seen, and what is still blank ---------- */
const SIGHT=250;let fogCv=null,dirtyFog=true,fogVis=new Set(),fogKey='';
const fogOn=()=>!!st&&!st.fogOff;
function fogUpdate(force){if(!st)return;const pl=st.player,F_=st.fog=st.fog||{exp:{},mem:{}};
 const key=st.turn+'|'+st.player+'|'+st.armies.filter(a=>a.f===pl).map(a=>Math.round(apos(a).x/20)+','+Math.round(a.y/20)).join(';')+'|'+D.S.filter(s=>st.own[s.id]===pl).length+'|'+(st.fogOff?1:0)+'|'+(st.scouts||[]).filter(e=>e.f===pl&&e.until>=st.turn).length+'|'+(st.ag||[]).filter(g=>g.f===pl).map(g=>g.at).join(',');if(!force&&key===fogKey)return;fogKey=key;
 const vis=new Set(),eyes=[];for(const s of D.S)if(st.own[s.id]===pl)vis.add(s.id);
 for(const a of st.armies)if(a.f===pl){const p=apos(a);eyes.push(hasF(a,'scouts')?{x:p.x,y:p.y,r:SIGHT*1.5}:p)}
 for(const e of st.scouts||[])if(e.f===pl&&e.until>=st.turn)eyes.push(e);
 for(const e of agEyes(pl))eyes.push(e);
 for(const s of D.S)if(st.own[s.id]===pl)eyes.push({x:s.x,y:s.y,town:1});
 for(const s of D.S){if(vis.has(s.id))continue;for(const e of eyes){if(Math.hypot(e.x-s.x,e.y-s.y)<(e.r||(e.town?SIGHT*.55:SIGHT))){vis.add(s.id);break}}}
 /* your warships watch the shores of their lake */for(const l in D.L)if(shipsOf(l,pl).length)for(const p of D.L[l].ports)vis.add(p);
 fogVis=vis;for(const id of vis){F_.exp[id]=1;const s=SI[id];F_.mem[id]={o:st.own[id],k:s.k,n:s.n,y:st.year}}
 if(!F_.init){F_.init=1;for(const id of vis)for(const e of ADJ[id])F_.exp[e.to]=F_.exp[e.to]||1}
 for(const id in F_.exp)if(!F_.mem[id]&&SI[id])F_.mem[id]={o:(st.home&&st.home[id])||st.own[id],k:SI[id].k,n:SI[id].n,y:st.year};
 dirtyFog=true;dirtyOver=true;need=true}
const fogSt=sid=>!fogOn()?'v':fogVis.has(sid)?'v':st.fog&&st.fog.exp[sid]?'e':'u';
const shownOwner=sid=>{const f=fogSt(sid);return f==='v'?st.own[sid]:f==='e'?(st.fog.mem[sid]||{}).o||st.own[sid]:null};
function armyShown(a){if(a.f===st.player)return true;if(intelOn(st.player,a.f))return true;if(a.amb!=null&&!allied(a.f,st.player)&&!ambSeen(a))return false;if(!fogOn())return visible(a)||allied(a.f,st.player);if(inField(a)&&!allied(a.f,st.player)){/* in the open: seen if any of your eyes reach the spot */const pl=st.player;return st.armies.some(b=>b.f===pl&&Math.hypot(apos(b).x-a.x,b.y-a.y)<SIGHT)||D.S.some(t=>st.own[t.id]===pl&&Math.hypot(t.x-a.x,t.y-a.y)<SIGHT*.55)||(st.scouts||[]).some(e=>e.f===pl&&e.until>=st.turn&&Math.hypot(e.x-a.x,e.y-a.y)<e.r)||agEyes(pl).some(e=>Math.hypot(e.x-a.x,e.y-a.y)<e.r)}const f=fogSt(a.at);return f==='v'||(f==='e'&&has(st.player,'telegraph'))}
function buildFog(){if(!provData)return;const w=provData.width,h=provData.height,src=provData.data;if(!fogCv){fogCv=document.createElement('canvas')}fogCv.width=w;fogCv.height=h;const g=fogCv.getContext('2d');
 if(!fogOn()){g.clearRect(0,0,w,h);dirtyFog=false;return}
 const img=g.createImageData(w,h),o=img.data,stv=D.P.map(p=>{const f=fogSt(p.cap);return f==='v'?0:f==='e'?1:2});
 for(let i=0;i<src.length;i+=4){let id=src[i];if(id===255)id=src[i+2];const k=id===255?2:stv[id];if(!k)continue;
  if(k===1){o[i]=58;o[i+1]=54;o[i+2]=48;o[i+3]=92}else{const n=((i*2654435761)>>>24)&15;o[i]=34+n;o[i+1]=37+n;o[i+2]=42+n;o[i+3]=244}}
 g.putImageData(img,0,0);/* soften the edge of the unknown */g.filter='blur(3px)';g.drawImage(fogCv,0,0);g.filter='none';dirtyFog=false}
/* ---------- minimap: the whole country at a glance, click to go there ---------- */
let mmCv=null,mmBg=null,mmT=0;
function drawMini(){if(!mmCv||!st)return;const now=performance.now();if(now-mmT<250)return;mmT=now;const g=mmCv.getContext('2d'),w=mmCv.width,h=mmCv.height,sx=w/D.W,sy=h/D.H;
 if(!mmBg&&baseImg.complete){mmBg=document.createElement('canvas');mmBg.width=w;mmBg.height=h;mmBg.getContext('2d').drawImage(baseImg,0,0,w,h)}
 g.clearRect(0,0,w,h);if(mmBg)g.drawImage(mmBg,0,0);if(overCv&&overCv.width)g.drawImage(overCv,0,0,w,h);if(fogCv&&fogCv.width)g.drawImage(fogCv,0,0,w,h);
 for(const a of st.armies){if(a.f!==st.player&&!armyShown(a))continue;const s=SI[a.at];g.fillStyle=a.f===st.player?'#fff2b0':hostile(a.f,st.player)?'#ff6a50':'#d8d8d8';g.fillRect(s.x*sx-2,s.y*sy-2,4,4)}
 const r=cv.getBoundingClientRect(),hw=r.width/2/cam.z,hh=r.height/2/cam.z;g.strokeStyle='#fff';g.lineWidth=1.5;g.strokeRect((cam.x-hw)*sx,(cam.y-hh)*sy,hw*2*sx,hh*2*sy)}