/* ---------------- battlefields in open country ----------------
When armies meet away from any town, the battle is fought on the ground where they met. The geography comes from
fieldterrain.js (map/build_fieldterrain.py: Natural Earth land, lakes and rivers, and the ridges, hills, relief, wetlands and
open country of map/terrain.py), loaded in the background when the campaign opens. ftBuild makes the same terrain record
map/terrain.py makes for each town (water mask, rivers, streams, ridges, hills, roughness, forest, wetland, settlement year,
map north), for any point; fieldSite wraps it as a place genScenario can lay out, with no town on it, the roads that
really pass that way, and the attackers coming from the way they marched. */
let FTP=null,fieldSite=null;const FTD=new Map();
function ftLoad(){if(window.FTERR)return Promise.resolve(true);if(typeof document==='undefined'||!document.head||!document.head.appendChild||typeof Image==='undefined')return Promise.resolve(false);
 if(!FTP)FTP=new Promise(res=>{try{const sc=document.createElement('script');if(!('onload' in sc)&&!sc.setAttribute)return res(false);setTimeout(()=>res(!!window.FTERR),15000);sc.src='fieldterrain.js';sc.async=true;sc.onload=()=>res(!!window.FTERR);sc.onerror=()=>{FTP=null;res(false)};document.head.appendChild(sc)}catch(e){res(false)}});return FTP}
function ftDec(s){/* lon/lat pairs, 1e-4 degrees, delta-coded zigzag varints */if(FTD.has(s))return FTD.get(s);const b=atob(s),out=[];let x=0,y=0,i=0;
 const rd=()=>{let v=0,m=1,c;do{c=b.charCodeAt(i++);v+=(c&127)*m;m*=128}while(c&128);return v%2?-(v+1)/2:v/2};while(i<b.length){x+=rd();y+=rd();out.push([x/1e4,y/1e4])}FTD.set(s,out);return out}
let FTPJ=null;
function ftProj(){if(FTPJ)return FTPJ;const P=FTERR.proj,r=Math.PI/180,p1=P.p1*r,p2=P.p2*r,lat0=P.lat0*r,lon0=P.lon0*r,q=Math.PI/4;
 const n=Math.log(Math.cos(p1)/Math.cos(p2))/Math.log(Math.tan(q+p2/2)/Math.tan(q+p1/2)),Fk=Math.cos(p1)*Math.pow(Math.tan(q+p1/2),n)/n,R0=Fk/Math.pow(Math.tan(q+lat0/2),n),S=P.w/(P.xmax-P.xmin);
 const fwd=(lon,lat)=>{const la=clamp(lat,-89,89)*r,rr=Fk/Math.pow(Math.tan(q+la/2),n),t=n*(lon*r-lon0);return[(rr*Math.sin(t)-P.xmin)*S,(P.ymax-(R0-rr*Math.cos(t)))*S]};
 const inv=(x,y)=>{const X=x/S+P.xmin,Y=P.ymax-y/S,dy=R0-Y,rr=Math.sign(n)*Math.hypot(X,dy),th=Math.atan2(X,dy);return[(lon0+th/n)/r,(2*Math.atan(Math.pow(Fk/rr,1/n))-Math.PI/2)/r]};
 return FTPJ={fwd,inv}}
function ftGauss(lon,lat,lst,base){let v=base;for(const it of lst){const d=Math.hypot((lon-it[0])*81,(lat-it[1])*111),w=Math.exp(-((d/it[2])**2));if(w>.02)v=v*(1-w)+it[3]*w}return v}
function ftSettleYear(lat,lon){if(lon>-71.5||(lon>-74.5&&lat<42.8)||(lat>45.2&&lon>-74.6&&lat<47.2))return 1700;if(lon>-78.5&&lat<41.5)return 1745;if(lon>-77&&lat<44)return 1770;
 if(lat<39.3&&lon>-87)return 1790;if(lat<45&&lon>-80.5)return 1798;if(lat<41.2&&lon>-85)return 1805;if(lat<41.8&&lon>-88)return 1820;if(lat<43.5)return 1832;return 1865}
function ftClip(P,lim){/* pieces of a polyline (metres) inside |x|,|y|<lim, resampled about every 90 m */const out=[];let cur=[];
 for(let k=0;k<P.length-1;k++){const a=P[k],b=P[k+1],n=Math.max(1,Math.floor(Math.hypot(b[0]-a[0],b[1]-a[1])/90));
  for(let t=0;t<n;t++){const x=a[0]+(b[0]-a[0])*t/n,y=a[1]+(b[1]-a[1])*t/n;if(Math.abs(x)<lim&&Math.abs(y)<lim)cur.push([Math.round(x),Math.round(y)]);else if(cur.length){if(cur.length>2)out.push(cur);cur=[]}}}
 if(cur.length>2)out.push(cur);return out}
function ftBuild(lon,lat,depth=0){/* the terrain record for a battlefield centred on lon/lat */const T=FTERR,OUTR=2600,OC=100,ON=52,kx=111320*Math.cos(lat*Math.PI/180),ky=110574;
 const L=pts=>pts.map(p=>[(p[0]-lon)*kx,-(p[1]-lat)*ky]),dlo=(OUTR+300)/kx,dla=(OUTR+300)/ky,hit=bb=>!(bb[2]<lon-dlo||bb[0]>lon+dlo||bb[3]<lat-dla||bb[1]>lat+dla);
 const m=new Uint8Array(ON*ON);/* 1 = land */
 const fill=(ring,val)=>{const P=ftDec(ring);for(let j=0;j<ON;j++){const la=lat-(-OUTR+(j+.5)*OC)/ky,xs=[];for(let k=0,n=P.length;k<n;k++){const a=P[k],b=P[(k+1)%n];if((a[1]>la)!==(b[1]>la))xs.push(a[0]+(la-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
  xs.sort((p,q)=>p-q);for(let k=0;k+1<xs.length;k+=2){const i0=Math.ceil(((xs[k]-lon)*kx+OUTR)/OC-.5),i1=Math.floor(((xs[k+1]-lon)*kx+OUTR)/OC-.5);for(let i=Math.max(0,i0);i<=Math.min(ON-1,i1);i++)m[j*ON+i]=val}}};
 for(const r of T.land)if(r[0]&&hit(r.slice(1,5)))fill(r[5],1);for(const r of T.land)if(!r[0]&&hit(r.slice(1,5)))fill(r[5],0);
 for(const r of T.lakes)if(r[0]&&hit(r.slice(1,5)))fill(r[5],0);for(const r of T.lakes)if(!r[0]&&hit(r.slice(1,5)))fill(r[5],1);
 const mids=[],streams=[],names=[];
 for(const v of T.riv){const[nm,cls,w]=v,bb=v.slice(3,7);if(!hit(bb))continue;const P=L(ftDec(v[7]));
  if(cls==='big'){let near=false;for(let j=0;j<ON;j++)for(let i=0;i<ON;i++){const x=-OUTR+(i+.5)*OC,y=-OUTR+(j+.5)*OC;if(segDist(x,y,P)[0]<Math.max(w/2,55)){m[j*ON+i]=0;near=true}}if(near||segDist(0,0,P)[0]<OUTR+w)names.push(nm);continue}
  if(!(bb[0]<lon+.05&&bb[2]>lon-.05&&bb[1]<lat+.04&&bb[3]>lat-.04))continue;if(cls==='brook'&&segDist(0,0,P)[0]>700)continue;
  const pcs=ftClip(P,OUTR+200);for(const pc of pcs){if(cls==='mid')mids.push({w,p:pc,n:nm});else streams.push(pc)}if(pcs.length&&nm)names.push(nm)}
 /* the armies stand on land: if the spot is water, step to the nearest dry ground */
 const c=(ON>>1)*ON+(ON>>1);if(!m[c]&&depth<2){let best=null,bd=1e9;for(let j=0;j<ON;j++)for(let i=0;i<ON;i++)if(m[j*ON+i]){const d=Math.hypot(i-ON/2,j-ON/2);if(d<bd){bd=d;best=[i,j]}}
  if(best){const x=(-OUTR+(best[0]+.5)*OC)*1.15,y=(-OUTR+(best[1]+.5)*OC)*1.15;return ftBuild(lon+x/kx,lat-y/ky,depth+1)}}
 let wN=0;const bits=new Uint8Array(Math.ceil(ON*ON/8));for(let k=0;k<ON*ON;k++)if(!m[k]){wN++;bits[k>>3]|=128>>(k&7)}
 let wb='';if(wN){let s='';for(const b of bits)s+=String.fromCharCode(b);wb=btoa(s)}
 const rd=[];for(const[nm,h,pts]of T.ridges){const P=L(pts);if(segDist(0,0,P)[0]<OUTR+1500)for(const pc of ftClip(P,OUTR+1500))rd.push({h,p:pc,n:nm})}
 const hl=[];for(const[lo,la,r,h,nm]of T.hills){const p=L([[lo,la]])[0];if(Math.hypot(p[0],p[1])<OUTR+r)hl.push([Math.round(p[0]),Math.round(p[1]),r,h,nm])}
 let wet=0,wn=null,dry=2000;for(const[lo,la,r,w,nm,yr]of T.wet){const d=Math.hypot((lon-lo)*81,(lat-la)*111),k=w*Math.exp(-((d/r)**2));if(k>wet){wet=k;wn=d<r?nm:null;dry=yr}}
 const pj=ftProj(),a0=pj.fwd(lon,lat),a1=pj.fwd(lon,lat+.1),tr={w:wb||null,wf:+(wN/(ON*ON)).toFixed(3),mid:mids,st:streams,rd,hl,rn:[...new Set(names.filter(Boolean))].slice(0,3),
  ro:+ftGauss(lon,lat,T.flat,ftGauss(lon,lat,T.relief,.3)).toFixed(2),wet:+wet.toFixed(2),wn,dry,fo:+ftGauss(lon,lat,T.open,.92).toFixed(2),y0:ftSettleYear(lat,lon),gm:+Math.atan2(a1[0]-a0[0],-(a1[1]-a0[1])).toFixed(4)};
 for(const k of Object.keys(tr))if(tr[k]==null||(Array.isArray(tr[k])&&!tr[k].length)||tr[k]===0)delete tr[k];tr.lon=lon;tr.lat=lat;return tr}
function fieldSiteAt(x,y,anchor,fromX,fromY){/* a place for genScenario: the ground at map point x,y */if(!window.FTERR)return null;
 const[lon,lat]=ftProj().inv(x,y),tr=ftBuild(lon,lat),gm=tr.gm||0,b=(px,py)=>Math.atan2(px-x,-(py-y))-gm;
 /* roads that pass within the field: each way along them is a road off the field */const roads=[];
 for(const r of D.R){if(!(r.k==='road'||r.k==='trail'||r.k==='portage'))continue;const p=r.p;let bi=-1,bd=1e9;for(let i=0;i<p.length;i++){const d=Math.hypot(p[i][0]-x,p[i][1]-y);if(d<bd){bd=d;bi=i}}
  if(bd>1.4)continue;const fw=p.slice(bi).find(q=>Math.hypot(q[0]-x,q[1]-y)>2.5),bw=p.slice(0,bi+1).reverse().find(q=>Math.hypot(q[0]-x,q[1]-y)>2.5);
  if(fw)roads.push({b:b(fw[0],fw[1]),n:SI[r.b].n});if(bw)roads.push({b:b(bw[0],bw[1]),n:SI[r.a].n})}
 let near=SI[anchor],nd=1e9;for(const q of D.S){const d=Math.hypot(q.x-x,q.y-y);if(d<nd){nd=d;near=q}}
 return{sid:anchor,id:anchor,n:near.n,x,y,k:'field',tr,beta:fromX!=null?b(fromX,fromY):null,roads:roads.slice(0,4)}}
