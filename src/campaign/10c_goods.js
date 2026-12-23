/* ---------------- trade goods (Medieval II's resources) ----------------
Many places have something worth selling: furs from the posts of the upper lakes, timber from New Brunswick and the
Saginaw, grain from the Genesee and Ohio country, salt from Onondaga, iron from Pittsburgh and the Saint-Maurice forges,
lead from the Mississippi diggings, copper from Lake Superior, tobacco and cotton from the South. The owner of the place
earns from it every season, and a trader standing in the place earns more: in your own towns he works the trade himself,
in a foreign town at peace he takes a share. Values follow the century: furs fade after 1840, iron, timber and grain
grow with the canals and railways, copper only pays once the Superior mines open in 1843. */
const GOODS={fur:{n:'Furs',v:10,c:'#7a4a2a',p:'M12 3c3 0 4 2 4 4l3 2-2 2 1 6-3-1-1 4h-4l-1-4-3 1 1-6-2-2 3-2c0-2 1-4 4-4z'},
 timber:{n:'Timber',v:6,c:'#3f5f34',p:'M12 2l6 9h-3l4 6h-5v5h-4v-5H5l4-6H6z'},
 grain:{n:'Grain',v:6,c:'#b8902e',p:'M11 22V9h2v13zM12 9C9 8 8 5 8 3c3 1 4 3 4 6zm0 0c3-1 4-4 4-6-3 1-4 3-4 6zm0 6c-3-1-4-4-4-6 3 1 4 3 4 6zm0 0c3-1 4-4 4-6-3 1-4 3-4 6z'},
 fish:{n:'Fish',v:5,c:'#3f6688',p:'M2 12c3-4 8-5 12-3l6-4v14l-6-4c-4 2-9 1-12-3z'},
 iron:{n:'Iron',v:9,c:'#4a4a52',p:'M3 17l3-8h12l3 8zM7 9l1-3h8l1 3'},
 salt:{n:'Salt',v:8,c:'#9a9488',p:'M12 2l7 5v10l-7 5-7-5V7z'},
 lead:{n:'Lead',v:8,c:'#62627a',p:'M3 17l3-8h12l3 8z'},
 copper:{n:'Copper',v:10,c:'#a8582a',p:'M3 17l3-8h12l3 8zM9 9l1-3h4l1 3'},
 maple:{n:'Maple sugar',v:4,c:'#9a4a1e',p:'M12 2l2 4 3-1-1 4 3 1-3 3 1 3-4-1v5h-2v-5l-4 1 1-3-3-3 3-1-1-4 3 1z'},
 tob:{n:'Tobacco',v:8,c:'#6a5a22',p:'M12 2c5 4 6 10 0 20C6 12 7 6 12 2zM12 5v15'},
 cotton:{n:'Cotton',v:9,c:'#8a8478',p:'M12 4a4 4 0 0 1 4 4 4 4 0 0 1 0 8 4 4 0 0 1-8 0 4 4 0 0 1 0-8 4 4 0 0 1 4-4zM12 16v6'},
 horses:{n:'Horses',v:8,c:'#5a3a22',p:'M6 21l2-8-3-3 4-6 4 1 5-3-1 5 2 4-3 2v8h-2v-6h-4l-2 6z'}};
const GOODAT={/* places known for their trade */onondaga:'salt',abingdon:'salt',pittsburgh:'iron',bedford:'iron',troisrivieres:'iron',plattsburgh:'iron',
 stegenevieve:'lead',prairie:'lead',lanse:'copper',michipicoten:'copper',ftwilliam:'fur',sault:'fur',mackinac:'fur',greenbay:'fur',nipigon:'fur',montreal:'fur',stlouis:'fur',detroit:'fur',lapointe:'fur',nipissing:'fur',
 miramichi:'timber',fredericton:'timber',saintjohn:'timber',sherbrooke:'timber',newcastle:'timber',saginaw:'timber',williamsport:'timber',
 halifax:'fish',sydney:'fish',eastport:'fish',standrews:'fish',portland:'fish',longpoint:'fish',kamouraska:'fish',
 oxford:'grain',delaware:'grain',batavia:'grain',canandaigua:'grain',utica:'grain',chillicothe:'grain',urbana:'grain',zanesville:'grain',brookville:'grain',cincinnati:'grain',meadville:'grain',
 richmond:'tob',lynchburg:'tob',petersburg:'tob',danville:'tob',columbia:'cotton',athens:'cotton',huntsville:'cotton',memphis:'cotton',lexington:'horses'};
const GOODMAP=(()=>{const M={},north=new Set(['ojibwe','odawa','miss','sauk','pota','free']),east=new Set(['six','lenape','wyandot','miami','conf']);
 for(const s of D.S){if(GOODAT[s.id]){M[s.id]=GOODAT[s.id];continue}if(s.k==='native'){const r=hashN(s.id)%10;if(north.has(s.o1800)&&r<5)M[s.id]='fur';else if(east.has(s.o1800)&&r<4)M[s.id]='maple'}}return M})();
const goodOf=sid=>GOODMAP[sid]||null;
function goodV(k){const y=(st&&st.year)||1812,G=GOODS[k];if(!G)return 0;let v=G.v;
 if(k==='fur'&&y>=1840)v*=.5;if((k==='iron'&&y>=1845)||(k==='timber'&&y>=1840)||(k==='cotton'&&y>=1820))v*=1.4;if(k==='grain'&&y>=1830)v*=1.3;if(k==='copper')v*=y>=1843?1.5:.3;return Math.round(v)}
function goodsInc(f){let g=0;for(const sid in GOODMAP)if(st.own[sid]===f&&!st.siege[sid])g+=goodV(GOODMAP[sid])*(blockF?blockF(sid):1);return g}
function goodHTML(sid){const k=goodOf(sid);if(!k)return'';const G=GOODS[k],o=st.own[sid],tr=(st.ag||[]).filter(g=>g.t==='trd'&&g.at===sid&&!g.fld);
 return`<p style="display:flex;gap:8px;align-items:center;margin:8px 0 4px"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" style="flex:none"><circle cx="12" cy="12" r="11.3" fill="${G.c}" stroke="#e9c98a" stroke-width="1.2"/><g transform="translate(4.5 4.5) scale(.625)"><path d="${G.p}" fill="#f3ead2"/></g></svg><span><b>${esc(G.n)}</b> <span class="mut">· ${goodV(k)} gold a season to ${o?esc(F[o].short):'its owner'}${tr.length?` · traders here: ${tr.map(g=>esc(F[g.f].short)).join(', ')}`:' · a trader here earns more'}</span></span></p>`}
let goodPaint=null;
function drawGood(px,py,k,sid){const g=goodOf(sid);if(!g||cam.z<1.15&&mapView!=='wealth')return;const G=GOODS[g];goodPaint=goodPaint||{};const P=goodPaint[g]||(goodPaint[g]=new Path2D(G.p)),r=11*k,x=px+36*k,y=py-28*k;
 cx.save();cx.beginPath();cx.arc(x,y+1.5*k,r,0,7);cx.fillStyle='rgba(20,14,8,.35)';cx.fill();cx.beginPath();cx.arc(x,y,r,0,7);cx.fillStyle=G.c;cx.fill();cx.lineWidth=1.6*k;cx.strokeStyle='#e9c98a';cx.stroke();cx.translate(x-r*.66,y-r*.66);cx.scale(r*1.32/24,r*1.32/24);cx.fillStyle='#f3ead2';cx.fill(P);cx.restore()}
