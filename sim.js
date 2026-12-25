/* Great Lakes 1812-1814 battle engine v4. Land and lake battles. No drawing here. */
window.TH=(()=>{
const PI=Math.PI;let W=3200,H=2200;
let seed=11;const srnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const rr=(a,b)=>a+(b-a)*Math.random();
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const adiff=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
const opp=s=>s==='gb'?'us':'gb';

/* ---------------- unit types ---------------- */
const T={
 line:{lbl:'Line infantry',men:120,sp:22,rg:160,rl:14,acc:.08,ml:1,mo:72,close:1,inf:1,ranks:2,gap:3.3,ammo:30,coat:'#c8262f',trim:'#efe4cc'},
 reg:{lbl:'Regulars',men:120,sp:22,rg:160,rl:14,acc:.08,ml:1,mo:70,close:1,inf:1,ranks:2,gap:3.3,ammo:30,coat:'#2f4f86',trim:'#e6e2d6'},
 mil:{lbl:'Volunteers',men:150,sp:22,rg:150,rl:16,acc:.065,ml:.85,mo:56,close:1,inf:1,ranks:2,gap:3.3,ammo:26,coat:'#8a7548',trim:'#2e271d'},
 can:{lbl:'Canadian militia',men:110,sp:22,rg:150,rl:16,acc:.065,ml:.85,mo:58,close:1,inf:1,ranks:2,gap:3.3,ammo:26,coat:'#7a3b2e',trim:'#d8d0bc'},
 lt:{lbl:'Light infantry',men:90,sp:27,rg:190,rl:15,acc:.085,ml:.9,mo:68,close:0,light:1,ammo:34,coat:'#2d4a2f',trim:'#1a1a1a'},
 rif:{lbl:'Riflemen',men:100,sp:25,rg:220,rl:20,acc:.1,ml:.8,mo:62,close:0,light:1,ammo:30,coat:'#6e5a38',trim:'#2a2118'},
 war:{lbl:'Warriors',men:90,sp:30,rg:180,rl:15,acc:.068,ml:1.2,mo:64,close:0,woods:1,light:1,ammo:28,coat:'#d08a42',trim:'#3a2414'},
 cav:{lbl:'Mounted riflemen',men:80,sp:58,rg:120,rl:18,acc:.05,ml:1.2,mo:64,close:0,horse:1,chg:1.8,ammo:12,coat:'#4e5a36',trim:'#222',horseC:'#5a3d26'},
 drg:{lbl:'Light dragoons',men:80,sp:62,rg:0,rl:99,acc:0,ml:1.45,mo:68,close:0,horse:1,chg:2.2,ammo:0,coat:'#2b3f6e',trim:'#e6e2d6',horseC:'#3e2a1c'},
 art:{lbl:'Artillery',men:24,sp:10,rg:450,rl:16,acc:0,ml:.3,mo:55,close:1,gun:1,ammo:40,coat:'#22406e',trim:'#e6e2d6'},
 gen:{lbl:'General and staff',men:16,sp:56,rg:0,rl:99,acc:0,ml:1.1,mo:85,close:0,horse:1,gen:1,ammo:0,coat:'#1d1d1d',trim:'#e8c35a',horseC:'#3b2a1c'},
 ship:{lbl:'Ship',ship:1,men:150,sp:24,mo:80,masts:3,len:46,coat:'#3b2a1c'},
 brig:{lbl:'Brig',ship:1,men:120,sp:27,mo:80,masts:2,len:38,coat:'#2e2a26'},
 zou:{lbl:'Zouaves',men:120,sp:24,rg:160,rl:13,acc:.085,ml:1.35,mo:84,close:1,inf:1,ranks:2,gap:3.3,ammo:30,coat:'#2a3550',trim:'#c8262f'},
 shp:{lbl:'Sharpshooters',men:80,sp:24,rg:300,rl:18,acc:.16,ml:.7,mo:66,close:0,light:1,ammo:40,coat:'#2f4a2f',trim:'#1a1a1a'},
 mi:{lbl:'Mounted infantry',men:105,sp:36,rg:200,rl:15,acc:.09,ml:.9,mo:66,close:0,light:1,ammo:34,coat:'#3a4560',trim:'#d8c88a'},
 gat:{lbl:'Gatling gun',men:14,sp:15,rg:330,rl:4.5,acc:.1,ml:.4,mo:62,close:1,gun:1,gat:1,ammo:70,coat:'#2a3550',trim:'#e6e2d6'},
 sco:{lbl:'Scouts',men:60,sp:34,rg:180,rl:15,acc:.07,ml:1,mo:60,close:0,woods:1,light:1,see:1,ammo:28,coat:'#9a6a3a',trim:'#3a2414'},
 rw:{lbl:'Rifle warriors',men:90,sp:29,rg:225,rl:19,acc:.095,ml:1.05,mo:64,close:0,woods:1,light:1,ammo:34,coat:'#7a4a2a',trim:'#3a2414'},
 chf:{lbl:"War chief's band",men:90,sp:30,rg:160,rl:15,acc:.07,ml:1.5,mo:82,close:0,woods:1,light:1,aura:'war',ammo:24,coat:'#a8432e',trim:'#e8c35a'},
 gre:{lbl:'Grenadiers',men:120,sp:22,rg:160,rl:13,acc:.09,ml:1.45,mo:85,close:1,inf:1,ranks:2,gap:3.3,ammo:30,coat:'#c8262f',trim:'#efe4cc'},
 uct:{lbl:'U.S. Colored Troops',men:120,sp:22,rg:170,rl:14,acc:.08,ml:1.05,mo:80,close:1,inf:1,ranks:2,gap:3.3,ammo:30,coat:'#2a3550',trim:'#e6e2d6'},
 eng:{lbl:'Engineers',men:70,sp:22,rg:150,rl:16,acc:.06,ml:.9,mo:62,close:1,inf:1,ranks:2,gap:3.3,eng:1,ammo:24,coat:'#1d2a3a',trim:'#c8b070'},
 rep:{lbl:'Repeating cavalry',men:90,sp:56,rg:170,rl:7,acc:.08,ml:1.2,mo:70,close:0,horse:1,chg:1.8,ammo:40,coat:'#2a3550',trim:'#e8c35a',horseC:'#4a3020'},
 rkt:{lbl:'Congreve rockets',men:20,sp:14,rg:480,rl:22,acc:0,ml:.2,mo:52,close:1,gun:1,rkt:1,dmg:.45,shk:13,ammo:30,coat:'#22406e',trim:'#e6e2d6'},
 hart:{lbl:'Horse artillery',men:24,sp:24,rg:380,rl:14,acc:0,ml:.35,mo:60,close:1,gun:1,dmg:.85,ammo:36,coat:'#2b3f6e',trim:'#e8c35a'},
 how:{lbl:'Heavy guns',men:30,sp:7,rg:560,rl:26,acc:0,ml:.3,mo:56,close:1,gun:1,dmg:1.55,shk:7,wall:2.2,ammo:30,coat:'#22406e',trim:'#e6e2d6'},
 hg:{lbl:'Home Guard',men:115,sp:23,rg:175,rl:15,acc:.083,ml:1.05,mo:72,close:1,inf:1,ranks:2,gap:3.3,ammo:30,coat:'#4a4a3a',trim:'#c8b48a'},
 ash:{lbl:'Anishinaabe Sharpshooters',men:90,sp:26,rg:260,rl:16,acc:.15,ml:.9,mo:68,close:0,woods:1,light:1,ammo:40,coat:'#3a4a5a',trim:'#c8b48a'},
 mr:{lbl:'Mounted rifles',men:85,sp:54,rg:170,rl:15,acc:.065,ml:1.05,mo:68,close:0,horse:1,chg:1.8,ammo:30,coat:'#5a3a2a',trim:'#c8b48a',horseC:'#6a4a2a'},
 met:{lbl:'Métis buffalo hunters',men:80,sp:60,rg:200,rl:10,acc:.085,ml:1.1,mo:72,close:0,horse:1,chg:1.6,ammo:34,coat:'#3a4a6a',trim:'#c8402e',horseC:'#7a5a3a'},
 cno:{lbl:'Canoe brigade',men:70,sp:28,rg:170,rl:16,acc:.065,ml:1,mo:62,close:0,woods:1,light:1,ammo:24,coat:'#6a5a3a',trim:'#c8402e'},
 qor:{lbl:'Volunteer rifles',men:110,sp:24,rg:185,rl:14,acc:.088,ml:.9,mo:64,close:0,light:1,ammo:34,coat:'#1f3a24',trim:'#1a1a1a'},
 nwmp:{lbl:'Mounted Police',men:75,sp:56,rg:190,rl:12,acc:.1,ml:1.15,mo:80,close:0,horse:1,chg:1.6,ammo:30,coat:'#b5232b',trim:'#e8c35a',horseC:'#3e2a1c'},
 schr:{lbl:'Schooner',ship:1,men:40,sp:30,mo:80,masts:2,len:24,coat:'#4a3a2a'},
 bat:{lbl:'Shore battery',ship:1,fort:1,men:70,sp:0,mo:90,masts:0,len:34,coat:'#6a5a40'}
};
const SIDE={gb:{c:'#b5232b',n:'British & allies'},us:{c:'#2f5a96',n:'Americans'}};
const EDGE={n:[0,-1],s:[0,1],w:[-1,0],e:[1,0]};

/* ---------------- terrain grid ---------------- */
let SC=null;const GC=20;let GW=W/GC,GH=H/GC;let TG=new Uint8Array(GW*GH),HG=new Float32Array(GW*GH),RG=new Uint8Array(GW*GH);
function setSize(sc){const w=sc.W||3200,h=sc.H||2200;if(w===W&&h===H)return;W=w;H=h;GW=W/GC;GH=H/GC;TG=new Uint8Array(GW*GH);HG=new Float32Array(GW*GH);RG=new Uint8Array(GW*GH);PW=W/PC;PH=H/PC}
const TN=['open','forest','swamp','river','fence','ice','town','works','abatis','wall','stream','gate','ditch','rubble','stonewall','building'];
const gi=(x,y)=>clamp(y/GC|0,0,GH-1)*GW+clamp(x/GC|0,0,GW-1);
const code=(x,y)=>(x<0||y<0||x>=W||y>=H)?(SC&&SC.water(x,y)?3:0):TG[gi(x,y)];
const terr=(x,y)=>TN[code(x,y)];
const hgt=(x,y)=>(x<0||y<0||x>=W||y>=H)?(SC?SC.height(x,y):0):HG[gi(x,y)];
const water=(x,y)=>code(x,y)===3;
function segD(px,py,[a,b],[c,d]){const dx=c-a,dy=d-b,l=dx*dx+dy*dy||1,t=clamp(((px-a)*dx+(py-b)*dy)/l,0,1);return Math.hypot(px-a-dx*t,py-b-dy*t)}
const nearLine=(x,y,pl,r)=>{for(let i=0;i<pl.length-1;i++)if(segD(x,y,pl[i],pl[i+1])<r)return true;return false};
/* ---------------- fortifications: walls that can be breached, gates that can be forced ---------------- */
const WHP={wood:140,earth:320,stone:480},WGATE={wood:70,earth:110,stone:170},WCOV={wood:.4,earth:.35,stone:.25};
function initWalls(){S.wl=[];S.wlSC=SC;S.wlV=0;const k=SC.wallK||'wood',dmg0=SC.wallDmg||0,za=SC.zones&&SC.attacker&&SC.zones[SC.attacker],fc=SC.fortC,fa=za&&fc?Math.atan2((za[1]+za[3])/2-fc[1],(za[0]+za[2])/2-fc[0]):0;let dmg=dmg0;
 const add=(a,b,gate)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/(gate?1e9:48)));for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,mx=(gate?WGATE:WHP)[k];
  if(SC.sw&&SC.sw.battery&&fc){const mxp=(a[0]+b[0])/2-fc[0],myp=(a[1]+b[1])/2-fc[1];dmg=Math.min(.97,dmg0*(.3+1.5*Math.max(0,Math.cos(Math.atan2(myp,mxp)-fa))))}
  S.wl.push({x0:a[0]+(b[0]-a[0])*t0,y0:a[1]+(b[1]-a[1])*t0,x1:a[0]+(b[0]-a[0])*t1,y1:a[1]+(b[1]-a[1])*t1,k,gate:gate?1:0,max:mx,hp:mx*(1-dmg*(gate?.5:.85)*(.6+.8*srnd())),br:0})}};
 for(const[a,b]of SC.walls||[])add(a,b,0);for(const[a,b]of SC.gates||[])add(a,b,1);
 for(const w of S.wl)if(w.hp<=0){w.hp=0;w.br=1}initTowers()}
function wallCode(x,y){let c=0;for(const w of S.wl){if(segD(x,y,[w.x0,w.y0],[w.x1,w.y1])>=14)continue;if(w.br){if(!c)c=13;continue}return w.gate?11:w.k==='stone'?14:9}return c}
function segX(ax,ay,bx,by,cx,cy,dx,dy){const r=(bx-ax)*(dy-cy)-(by-ay)*(dx-cx);if(Math.abs(r)<1e-9)return -1;const t=((cx-ax)*(dy-cy)-(cy-ay)*(dx-cx))/r,u=((cx-ax)*(by-ay)-(cy-ay)*(bx-ax))/r;return t>=0&&t<=1&&u>=0&&u<=1?t:-1}
function wallsCrossed(u,t){/* intact walls on the line of fire, nearest the shooter first; a wall the shooter stands behind does not count */
 if(!S.wl||!S.wl.length)return[];const L=Math.hypot(t.x-u.x,t.y-u.y)||1,out=[];for(const w of S.wl){if(w.br)continue;const k=segX(u.x,u.y,t.x,t.y,w.x0,w.y0,w.x1,w.y1);if(k<0)continue;const ds=k*L;if(ds<40)continue;out.push({w,ds,dt:L-ds})}return out.sort((a,b)=>a.ds-b.ds)}
function damageWall(w,n,by){if(w.br)return;w.hp-=n;if(w.hp>0)return;w.hp=0;w.br=1;S.wlV++;
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=i*GC+GC/2,y=j*GC+GC/2,k=j*GW+i;if(TG[k]!==9&&TG[k]!==11&&TG[k]!==14)continue;if(segD(x,y,[w.x0,w.y0],[w.x1,w.y1])<16)TG[k]=wallCode(x,y)}
 buildPaths();const mx=(w.x0+w.x1)/2,my=(w.y0+w.y1)/2;say(w.gate?'The gate is forced!':'The wall is breached!',by);hk.float(mx,my,w.gate?'Gate forced!':'Breach!','#ffd27a');hk.event('breach',{x:mx,y:my})}
/* fire: a building set alight by guns or by a torch burns for a minute or two, drives out the men inside and can catch the
houses beside it, fastest in a crowded street and slowest in the rain, then falls in. */
function ignite(i,by,quiet){if(!SC.houses||i==null||i<0||ruined(i))return false;S.burn=S.burn||{};if(S.burn[i]!=null||Object.keys(S.burn).length>=40)return false;
 S.burn[i]=0;S.burnBy=S.burnBy||{};S.burnBy[i]=by;S.burnV=(S.burnV||0)+1;const h=SC.houses[i];hk.float(h[0],h[1],'On fire!','#ff9a40');if(!quiet)say('A building is set on fire!',by);return true}
function fireStep(dt){if(!S.burn)return;S.fiT=(S.fiT||0)+dt;if(S.fiT<.5)return;const st=S.fiT;S.fiT=0;const wet=S.wx==='rain'||SC.snow;
 for(const k of Object.keys(S.burn)){const i=+k,h=SC.houses[i];if(!h||ruined(i)){delete S.burn[i];S.burnV=(S.burnV||0)+1;continue}S.burn[i]+=st;const by=S.burnBy[i];
  const g=S.hs[i]!=null?S.units[S.hs[i]]:null;if(g&&!g.gone){S.why='fire';hit(g,g.men*.014*st,null,3,0);S.why=null;g.mo-=1.6*st;if(S.burn[i]>5){leaveHouse(g);const q=(h[2]||0)+PI/2,d=HSZ[hK(h)][1]+18;g.x=h[0]+Math.cos(q)*d;g.y=h[1]+Math.sin(q)*d;if(g.sol)snapSol(g);hk.float(g.x,g.y,'Driven out by the fire','#ffb070')}}
  damageHouse(i,(wet?1.6:2.6)*st,by,1);if(ruined(i))continue;
  if(S.burn[i]>4)for(const j of hNear(h[0],h[1])){if(j===i||ruined(j)||S.burn[j]!=null)continue;const h2=SC.houses[j],d=Math.hypot(h2[0]-h[0],h2[1]-h[1]);if(d<HSZ[hK(h)][0]+HSZ[hK(h2)][0]+12&&srnd()<(wet?.012:.045)*st)ignite(j,by,1)}}}
function torch(u){/* infantry set the nearest building alight that is not held by their own side */if(!live(u)||!u.s.inf||u.s.gun||u.s.horse||u.garIn||!SC.houses)return false;let b=-1,bd=80;
 for(const i of hNear(u.x,u.y)){if(ruined(i)||(S.burn&&S.burn[i]!=null))continue;const g=S.hs[i]!=null?S.units[S.hs[i]]:null;if(g&&g.side===u.side)continue;const h=SC.houses[i],d=Math.hypot(h[0]-u.x,h[1]-u.y)-HSZ[hK(h)][0];if(d<bd){bd=d;b=i}}
 if(b<0)return false;u.busy=Math.max(u.busy||0,3);hk.float(u.x,u.y,'Torching','#ff9a40');return ignite(b,u.side)}
function ordBurn(us){let ok=false;for(const u of us.filter(live))if(torch(u))ok=true;return ok}
function townAI(sd){/* in a fight for a town the computer burns out a building the enemy holds and it cannot take */if(!/^camp_/.test(SC.id||'')||!SC.houses||!SC.houses.length)return;
 for(const u of S.units){if(u.side!==sd||!live(u)||!u.s.inf||u.garIn||u.s.gun||u.state==='rout')continue;for(const i of hNear(u.x,u.y)){const g=S.hs[i]!=null?S.units[S.hs[i]]:null;if(!g||g.side===sd||!live(g)||(S.burn&&S.burn[i]!=null))continue;const h=SC.houses[i];
  if(Math.hypot(h[0]-u.x,h[1]-u.y)<HSZ[hK(h)][0]+45&&srnd()<.15){u.busy=Math.max(u.busy||0,3);hk.float(u.x,u.y,'Torching','#ff9a40');ignite(i,sd);return}}}}
/* towers on the walls: a blockhouse fires musketry and a bastion a gun at the nearest enemy in reach, so long as men of its own side are close by to man it.
Enemies standing at its foot with none of its own side near take it over and turn it on the town; a breach in the wall beside it brings it down. */
const TOWR={wood:[180,5,.4,0],earth:[300,9,.6,1],stone:[320,8,.7,1]};
function initTowers(){S.tw=(SC.towers||[]).map(([x,y,k])=>({x,y,k,own:SC.wallSide||null,cd:1+srnd()*3,dead:0}));S.twV=0}
function towerStep(dt){if(!S.tw||!S.tw.length)return;S.twT=(S.twT||0)+dt;if(S.twT<.5)return;const st=S.twT;S.twT=0;
 for(const T of S.tw){if(T.dead||!T.own)continue;
  if(S.wl.some(w=>w.br&&segD(T.x,T.y,[w.x0,w.y0],[w.x1,w.y1])<26)){T.dead=1;S.twV++;hk.float(T.x,T.y,'Tower down','#ffd27a');continue}
  let mine=0,theirs=0;for(const u of S.units){if(!live(u)||u.s.gen)continue;const d=Math.hypot(u.x-T.x,u.y-T.y);if(d>(u.side===T.own?110:70))continue;if(u.side===T.own)mine+=u.men;else if(SC.fortIn?inPoly(u.x,u.y,SC.fortIn)||code(u.x,u.y)===9||code(u.x,u.y)===14:true)theirs+=u.men}
  if(!mine&&theirs>=20){T.own=opp(T.own);S.twV++;T.cd=4;hk.float(T.x,T.y,'Tower taken!','#ffd27a');say('A tower on the walls is taken!',T.own);continue}
  T.cd-=st;if(T.cd>0)continue;
  if(!S.units.some(u=>u.side===T.own&&live(u)&&!u.s.gen&&Math.hypot(u.x-T.x,u.y-T.y)<380)){T.cd=1.5;continue}
  const[rg,cd,E,gun]=TOWR[T.k]||TOWR.wood;let t=null,bd=rg;for(const e of S.units){if(e.side===T.own||!live(e)||e.state==='rout'||e.garIn||e.s.gen)continue;if(!vis(e,T.own))continue;const d=dTo(T.x,T.y,e);if(d<bd){bd=d;t=e}}
  if(!t){T.cd=1;continue}T.cd=cd*(.85+srnd()*.3);
  const rf=clamp(1.25-.7*bd/rg,.4,1.2),ct=code(t.x,t.y),onW=LADDER(t)&&(ct===9||ct===14)?1.4:1,cov=(t.s.woods||t.s.light)?COVERW[ct]:COVER[ct];
  S.why='tower';hit(t,E*rf*onW*cov*(t.sk?.6:1)*(t.col&&gun?1.4:1),null,gun?4:1.5,gun);S.why=null;
  hk.fire({x:T.x,y:T.y,a:Math.atan2(t.y-T.y,t.x-T.x),hw:7,hd:7,sq:1,men:20,side:T.own,s:{},lastSide:1,C:0,L:0},t,gun?1:0)}}
/* houses and fences are solid: houses block everyone, fences stop horse and guns and slow the foot who climb them; cannon knock both down */
const HOUSE_HP=70,FENCE_HP=26;
/* kinds of building: cottage, town house, church, hall, warehouse, blockhouse, longhouse: their half-length and half-width, how much shot they take, how many men can fight from them */
const HSZ=[[16,11],[15,10],[33,14],[22,15],[28,12],[14,14],[30,10],[34,9]],HHP=[70,90,170,150,120,200,80,90],HCAP=[50,60,120,100,90,80,70,30],hK=h=>h&&h[3]||0;
const hMax=i=>HHP[hK(SC.houses[i])],hCap=i=>i==null||!SC.houses[i]?50:HCAP[hK(SC.houses[i])];
function inHouse(x,y,h,pad=0){const z=HSZ[hK(h)],c=Math.cos(-(h[2]||0)),s=Math.sin(-(h[2]||0)),dx=x-h[0],dy=y-h[1];return Math.abs(dx*c-dy*s)<z[0]+pad&&Math.abs(dx*s+dy*c)<z[1]+pad}
/* houses by 120-yard squares, so a crowded town is quick to look up */
let HB=null,HBsc=null;function hNear(x,y){if(HBsc!==SC||!HB){HB=new Map();HBsc=SC;(SC.houses||[]).forEach((h,i)=>{const k=((h[0]/120)|0)+','+((h[1]/120)|0);if(!HB.has(k))HB.set(k,[]);HB.get(k).push(i)})}
 const out=[],bx=(x/120)|0,by=(y/120)|0;for(let j=by-1;j<=by+1;j++)for(let i=bx-1;i<=bx+1;i++){const l=HB.get(i+','+j);if(l)for(const q of l)out.push(q)}return out}
function initProps(){S.prSC=SC;S.prV=0;S.hp=(SC.houses||[]).map(h=>HHP[hK(h)]);S.fs=[];
 for(const f of SC.fences||[]){const[a,b]=f,L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/44));for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n;
  const sec={x0:a[0]+(b[0]-a[0])*t0,y0:a[1]+(b[1]-a[1])*t0,x1:a[0]+(b[0]-a[0])*t1,y1:a[1]+(b[1]-a[1])*t1,hp:FENCE_HP,br:0,gap:0};
  /* a gateway every so often, and wherever a road crosses */const mx=(sec.x0+sec.x1)/2,my=(sec.y0+sec.y1)/2;if((n>=4&&i%5===2)||SC.roads.some(r=>nearLine(mx,my,r,26))){sec.gap=1;sec.br=1}S.fs.push(sec)}}}
const ruined=i=>S.hp&&S.hp[i]!=null&&S.hp[i]<=0;
function propCode(x,y){/* the solid things at a point, or -1 */if(SC.houses)for(const i of hNear(x,y)){const h=SC.houses[i];if(inHouse(x,y,h))return ruined(i)?13:15}
 for(const f of S.fs||[])if(!f.br&&segD(x,y,[f.x0,f.y0],[f.x1,f.y1])<14)return 4;return -1}
function regrid(x0,y0,x1,y1){/* redo the cells around something that changed, then the paths */const pad=40;for(let j=Math.max(0,(Math.min(y0,y1)-pad)/GC|0);j<Math.min(GH,(Math.max(y0,y1)+pad)/GC+1);j++)for(let i=Math.max(0,(Math.min(x0,x1)-pad)/GC|0);i<Math.min(GW,(Math.max(x0,x1)+pad)/GC+1);i++){const k=j*GW+i;if(TG[k]===4||TG[k]===15||TG[k]===6||TG[k]===13)TG[k]=cellCode(i*GC+GC/2,j*GC+GC/2)}buildPaths();S.prV=(S.prV||0)+1}
function damageHouse(i,n,by,fire){if(!S.hp||ruined(i))return;S.hp[i]-=n;if(S.hp[i]>0){const hm=hMax(i)*.5;if(S.hp[i]<hm&&S.hp[i]+n>=hm)S.prV++;return}S.hp[i]=0;const h=SC.houses[i];if(S.burn&&S.burn[i]!=null){delete S.burn[i];S.burnV=(S.burnV||0)+1}
 const g=S.hs[i]!=null?S.units[S.hs[i]]:null;if(g&&!g.gone){leaveHouse(g);const src=S.units.find(u=>u.side===by&&live(u))||g;S.why=fire?'fire':S.why;hit(g,Math.max(2,g.men*(fire?.1:.22)),src,9,1);if(fire)S.why=null;const q=(h[2]||0)+PI/2;g.x=h[0]+Math.cos(q)*(HSZ[hK(h)][1]+16);g.y=h[1]+Math.sin(q)*(HSZ[hK(h)][1]+16);hk.float(g.x,g.y,fire?'Burned out':'Buried in the ruins','#ffb070')}
 S.hs[i]=null;if(fire){if(srnd()<.35)say('A building burns to the ground.',by);hk.float(h[0],h[1],'Burned down','#ffb070')}else{say('A building collapses under the guns!',by);hk.float(h[0],h[1],'Collapsed!','#ffd27a')}hk.event('breach',{x:h[0],y:h[1]});regrid(h[0]-45,h[1]-45,h[0]+45,h[1]+45)}
function damageFence(f,n,by,quiet){if(f.br)return;f.hp-=n;if(f.hp>0)return;f.hp=0;f.br=1;if(!quiet)hk.float((f.x0+f.x1)/2,(f.y0+f.y1)/2,'Fence down','#fff6d8');regrid(f.x0,f.y0,f.x1,f.y1)}
function shotProps(x,y,n,by){/* a roundshot near a house or fence does it harm, and now and then sets it alight */if(SC.houses)for(const i of hNear(x,y)){const h=SC.houses[i];if(!ruined(i)&&Math.hypot(h[0]-x,h[1]-y)<45&&srnd()<.45){damageHouse(i,n,by);if(srnd()<.025&&townish())ignite(i,by)}}
 for(const f of S.fs||[])if(!f.br&&segD(x,y,[f.x0,f.y0],[f.x1,f.y1])<40&&srnd()<.5){damageFence(f,n*1.4,by);break}}
function cellCode(x,y){let c=0;if(SC.water(x,y))c=3;else if(SC.ice&&SC.ice(x,y))c=5;else if(S.wl.length&&(c=wallCode(x,y)))c=c;else if((SC.ditch||[]).some(p=>nearLine(x,y,p,18)))c=12;
  else if(SC.swamps.some(s=>SCEN.inSw(s,x,y)))c=2;else if((SC.streams||[]).some(p=>nearLine(x,y,p,16)))c=10;
  else{const pc=propCode(x,y);if(pc>=0)c=pc;else if(hNear(x,y).some(i=>{const h=SC.houses[i];return inHouse(x,y,h,14)}))c=6;
  else if(SC.woods.some(([cx,cy,r])=>(x-cx)**2+(y-cy)**2<r*r))c=1}return c}
function buildGrid(){if(S.wlSC!==SC)initWalls();if(S.prSC!==SC)initProps();
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=i*GC+GC/2,y=j*GC+GC/2,k=j*GW+i;HG[k]=SC.height(x,y);
  const c=cellCode(x,y);TG[k]=c;RG[k]=SC.roads.some(r=>nearLine(x,y,r,16))?1:0}
 for(const w of S.works)markWork(w)}
function markWork(w){if(w.t==='bridge'){if(w.ready&&S.clock<w.ready)return;for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=i*GC+GC/2,y=j*GC+GC/2,k=j*GW+i;if(segD(x,y,[w.x0,w.y0],[w.x1,w.y1])<16&&(TG[k]===3||TG[k]===10||TG[k]===12||TG[k]===2)){TG[k]=0;RG[k]=1;const L2=(w.x1-w.x0)**2+(w.y1-w.y0)**2,t=((x-w.x0)*(w.x1-w.x0)+(y-w.y0)*(w.y1-w.y0))/L2;w.t0=Math.min(w.t0??1,t);w.t1=Math.max(w.t1??0,t)}}return}
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=i*GC+GC/2,y=j*GC+GC/2,k=j*GW+i;if(TG[k]===3||TG[k]===9)continue;if(segD(x,y,[w.x0,w.y0],[w.x1,w.y1])<(w.t==='earth'?14:16))TG[k]=w.t==='earth'?7:8}}
const COVER=[1,.62,.75,1,.4,1,.7,.4,.7,.3,1,.3,1.1,.6,.25,.7],COVERW=[1,.45,.45,1,.35,1,.6,.35,.6,.3,1,.3,1.1,.5,.25,.6];
const BEHIND=c=>c===4||c===7||c===8||c===9||c===14||c===13;

/* ---------------- pathfinding ---------------- */
const PC=40;let PW=W/PC,PH=H/PC;let PG=[];
const CLSX=0;const CLS=u=>u.s.gun?3:u.s.horse?2:(u.s.close&&!u.sk)?0:1;
const TCOST=[[1,1.6,2.6,0,1.5,1.35,1.2,1.6,3,14,1.7,6,2.2,1.8,30,0],[1,1.08,1.3,0,1.25,1.25,1.1,1.3,2,11,1.4,6,1.8,1.5,24,0],[1,1.8,4,0,0,1.9,1.3,2.5,5,0,1.8,0,3,2.5,0,0],[1,2.6,5,0,0,1.5,1.3,3,0,0,2.5,0,4,3,0,0]];
function buildPaths(){PG=[0,1,2,3].map(()=>new Float32Array(PW*PH));
 for(let j=0;j<PH;j++)for(let i=0;i<PW;i++){let wt=0,blk=[0,0,0,0],cs=[0,0,0,0],road=0;
  for(let a=0;a<2;a++)for(let b=0;b<2;b++){const k=(j*2+b)*GW+(i*2+a),c=TG[k];if(c===3)wt++;road+=RG[k];for(let q=0;q<4;q++){const v=TCOST[q][c];if(!v)blk[q]++;cs[q]+=v/4}}
  const x=i*PC+PC/2,y=j*PC+PC/2,sl=(Math.abs(hgt(x+20,y)-hgt(x-20,y))+Math.abs(hgt(x,y+20)-hgt(x,y-20)))/40;
  for(let q=0;q<4;q++)PG[q][j*PW+i]=wt>=2||blk[q]>=2?0:Math.max(.5,cs[q])*(road>=2?.8:1)+sl*(q===2?9:q===3?12:6)}}
function astar(q,x0,y0,x1,y1){
 const C=PG[q],N=PW*PH,ci=(x,y)=>clamp(y/PC|0,0,PH-1)*PW+clamp(x/PC|0,0,PW-1);let s=ci(x0,y0),e=ci(x1,y1);
 const nearOk=k0=>{const ex=k0%PW,ey=k0/PW|0;for(let r=1;r<10;r++){let best=-1,bd=1e9;for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const xx=ex+a,yy=ey+b;if(xx<0||yy<0||xx>=PW||yy>=PH)continue;const k=yy*PW+xx;if(C[k]&&a*a+b*b<bd){bd=a*a+b*b;best=k}}if(best>=0)return best}return -1};
 if(!C[e]){e=nearOk(e);if(e<0)return null}if(!C[s]){s=nearOk(s);if(s<0)return null}if(s===e)return[[x1,y1]];
 const g=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),done=new Uint8Array(N),hp=[],hv=[];
 const push=(k,f)=>{hp.push(k);hv.push(f);let i=hp.length-1;while(i>0){const p=(i-1)>>1;if(hv[p]<=hv[i])break;[hp[p],hp[i]]=[hp[i],hp[p]];[hv[p],hv[i]]=[hv[i],hv[p]];i=p}};
 const pop=()=>{const k=hp[0],lk=hp.pop(),lv=hv.pop();if(hp.length){hp[0]=lk;hv[0]=lv;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<hp.length&&hv[l]<hv[m])m=l;if(r<hp.length&&hv[r]<hv[m])m=r;if(m===i)break;[hp[m],hp[i]]=[hp[i],hp[m]];[hv[m],hv[i]]=[hv[i],hv[m]];i=m}}return k};
 const ex=e%PW,ey=e/PW|0,hh=k=>{const dx=Math.abs(k%PW-ex),dy=Math.abs((k/PW|0)-ey);return(Math.max(dx,dy)+.414*Math.min(dx,dy))*.5};
 g[s]=0;push(s,hh(s));let it=0;
 while(hp.length&&it++<N*2){const k=pop();if(done[k])continue;done[k]=1;if(k===e)break;const kx=k%PW,ky=k/PW|0;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const xx=kx+a,yy=ky+b;if(xx<0||yy<0||xx>=PW||yy>=PH)continue;const n=yy*PW+xx;if(!C[n]||done[n])continue;
   if(a&&b&&(!C[ky*PW+xx]||!C[yy*PW+kx]))continue;const ng=g[k]+(a&&b?1.414:1)*(C[k]+C[n])/2;if(ng<g[n]){g[n]=ng;from[n]=k;push(n,ng+hh(n))}}}
 if(from[e]<0)return null;const cells=[];for(let k=e;k!==s&&k>=0;k=from[k])cells.push(k);cells.reverse();
 const pts=[[x0,y0],...cells.map(k=>[(k%PW)*PC+PC/2,(k/PW|0)*PC+PC/2])];if(C[ci(x1,y1)])pts[pts.length-1]=[x1,y1];
 const clear=(p,r)=>{const lim=Math.max(C[ci(...p)]||1,C[ci(...r)]||1)*1.15+.05,d=Math.hypot(r[0]-p[0],r[1]-p[1]),n=Math.ceil(d/18);for(let i=1;i<n;i++){const c=C[ci(p[0]+(r[0]-p[0])*i/n,p[1]+(r[1]-p[1])*i/n)];if(!c||c>lim)return false}return true};
 const out=[];let i=0;while(i<pts.length-1){let j=pts.length-1;while(j>i+1&&!clear(pts[i],pts[j]))j--;out.push(pts[j]);i=j}return out}
function straightOk(u,x,y){const C=PG[CLS(u)],d=Math.hypot(x-u.x,y-u.y),n=Math.ceil(d/20);let base=C[clamp(u.y/PC|0,0,PH-1)*PW+clamp(u.x/PC|0,0,PW-1)]||1;
 for(let i=1;i<=n;i++){const px=u.x+(x-u.x)*i/n,py=u.y+(y-u.y)*i/n,c=C[clamp(py/PC|0,0,PH-1)*PW+clamp(px/PC|0,0,PW-1)];if(!c||c>Math.max(base,1)*1.6+.3)return false}return true}
function go(u,x,y,o={}){x=clamp(x,12,W-12);y=clamp(y,12,H-12);if(u.guard&&!o.keep)u.gp=[x,y,null];/* a guarded unit sent somewhere new guards that place instead */if(u.garIn)leaveHouse(u);if(u.s.horse&&u.state==='melee'&&u.cont&&u.cont.length){/* horsemen can break off a fight and ride clear */u.dis=3.5;u.state='move';o.run=1;u.chg=null;u.chgT=0;hk.float(u.x,u.y,'Breaking off','#fff6d8')}u.tx=x;u.ty=y;u.run=!!o.run;if(u.guard&&!o.keep)u.gp=[x,y,o.face!=null?o.face:null];
 if(o.keep&&u.path&&u.pg&&Math.hypot(u.pg[0]-x,u.pg[1]-y)<70)return;
 u.pg=[x,y];u.path=straightOk(u,x,y)?null:astar(CLS(u),u.x,u.y,x,y);
 if(u.path===null&&!straightOk(u,x,y)&&water(x,y))u.tx=null}

/* ---------------- state ---------------- */
const S={units:[],clock:0,loss:{gb:0,us:0},tot:{gb:0,us:0},phase:'menu',PS:'gb',AI:{gb:false,us:true},winner:null,aiT:0,visT:0,sc:null,opts:{},works:[],hs:[],wx:'clear',fog:true,diff:1,wind:0,tl:[],ev:[],rf:[],recT:0};
const scYear=()=>+((String((typeof SC!=='undefined'&&SC&&SC.date)||'').match(/1[789]\d\d/)||[1812])[0]);
const hk={msg(){},fire(){},float(){},decal(){},end(){},event(){}};
const say=(t,side)=>{S.ev.push({t:S.clock,txt:t,side});hk.msg(t,side)};
function techOf(side,t){const tc=SC.tech&&SC.tech[side];if(!tc)return null;const s=T[t],k=s.gun?'art':s.horse?'cav':s.woods?'war':s.light?'light':s.inf?'inf':null;return k?tc[k]||null:null}
function eqMix(a,e){if(!e)return a;const b=a||{};return Object.assign({},b,{rg:(b.rg||1)*(e.rg||1),acc:(b.acc||1)*(e.acc||1),rl:(b.rl||1)*(e.rl||1),ml:(b.ml||1)*(e.ml||1),mo:(b.mo||0)+(e.mo||0),dm:(b.dm||1)*(e.dm||1)})}
function mk(spec,id){const[side,t,n,x,y,aura0,face,ex={}]=spec;const aura=aura0||(T[t]&&T[t].aura)||null;
 const tm0=eqMix(techOf(side,t),ex.eq),sg=SC.sig&&SC.sig[side]&&SC.sig[side][t],tm=sg?Object.assign({},tm0||{},{rg:((tm0&&tm0.rg)||1)*(sg.rg||1),acc:((tm0&&tm0.acc)||1)*(sg.acc||1),rl:((tm0&&tm0.rl)||1)*(sg.rl||1),ml:((tm0&&tm0.ml)||1)*(sg.ml||1),mo:((tm0&&tm0.mo)||0)+(sg.mo||0),dm:((tm0&&tm0.dm)||1)*(sg.dm||1)}):tm0,s=tm?Object.assign({},T[t],{rg:T[t].rg*(tm.rg||1),acc:T[t].acc*(tm.acc||1),rl:T[t].rl*(tm.rl||1),ml:T[t].ml*(tm.ml||1)}):T[t],o=S.opts,vet=((o.vet&&o.vet[side])||0)+((SC.vet&&SC.vet[side])||0)+(ex.vet||0),str=(o.str&&o.str[side])||1,ai=S.AI[side];
 const men=Math.max(8,Math.round((ex.men||s.men)*(s.gen||s.ship?1:str))),dmo=ai?[-6,0,6][S.diff]:0;
 const u={amb:ex.amb?1:0,hat:ex.hat||null,legs:ex.legs||null,arr:ex.arr||0,pend:0,id,side,t,s,n,x,y,a:face!=null?face:SC.face[side],men,max:men,mo:s.mo+vet*5+dmo,mob:s.mo+vet*5+dmo,vet,rl:rr(0,3),tx:null,ty:null,ta:null,tgt:null,chg:null,chgD:0,chgT:0,
  state:'idle',hitT:9,cont:[],aura:aura||null,gone:0,fled:0,ral:0,off:[],offS:[],ba:0,sq:0,sqT:0,sk:0,busy:0,flT:0,fat:0,ammo:s.ammo||0,run:false,path:null,pg:null,
  ranks:s.ranks||2,res:0,ret:0,routT:0,lastFire:-9,gunHit:-99,surr:0,kills:0,q:[],seen:{gb:-99,us:-99},gar:null,garIn:0,dm:(ai?[.85,1,1.1][S.diff]:1)*((SC.quality&&SC.quality[side])||1)*(tm&&tm.dm||1),coat:ex.coat||null,up:tm?Object.keys(tm).filter(k=>k==='mo'?tm[k]>0:k==='rl'?tm[k]<.999:tm[k]>1.001):[],hon:ex.hon||0};if(tm&&tm.mo){u.mo+=tm.mo;u.mob+=tm.mo}if(SC.gmo&&SC.gmo[side]&&!s.gen&&!s.ship){u.mo+=SC.gmo[side];u.mob+=SC.gmo[side]}if(ex.hon){const b=2*Math.min(3,ex.hon);u.mo+=b;u.mob+=b}
 const R=Math.sqrt(s.men)*(s.gen?6:s.horse?5.6:s.light?5.2:4.4);u.R=R;
 if(!s.ship)for(let i=0;i<(ex.men||s.men);i++){const r=R*Math.sqrt(srnd()),q=srnd()*2*PI;u.off.push([Math.cos(q)*r*(s.horse?.75:1),Math.sin(q)*r])}
 if(s.inf){const Rs=Math.sqrt(s.men)*5.4;u.Rs=Rs;for(let i=0;i<(ex.men||s.men);i++){const r=Rs*Math.sqrt(srnd()),q=srnd()*2*PI;u.offS.push([Math.cos(q)*r*.7,Math.sin(q)*r])}}
 if(s.ship){Object.assign(u,{hull:ex.hull*(ex.hp!=null?clamp(ex.hp,.15,1):1),hmax:ex.hull,rig:100,sail:.55,vel:s.sp*.3,rlP:rr(2,6),rlS:rr(2,6),L:ex.L||0,C:ex.C||0,piv:!!ex.piv,spf:ex.sp||1,turnR:ex.turn||.22,struck:0,board:0,len:ex.len||s.len,masts:ex.masts||s.masts,steam:!!ex.steam,gboat:!!ex.gboat,iron:!!ex.iron});u.mo=80}
 shape(u);initSol(u);crewInit(u);return u}
const loose=u=>!u.s.close||u.sk||u.garIn;
const formed=u=>u.s.inf&&!u.sk&&!u.sq&&!u.garIn;
function shape(u){const s=u.s;
 if(s.ship){u.hw=6;u.hd=u.len/2}
 else if(u.garIn){u.hw=u.hd=18}
 else if(s.gun){u.hw=13;u.hd=11}
 else if(s.inf&&u.sq){const side=Math.max(4,Math.ceil(Math.ceil(u.men)/8))*s.gap;u.hw=u.hd=side/2+3}
 else if(s.inf&&u.sk){u.hw=u.Rs;u.hd=u.Rs*.7}
 else if(s.inf){const f=Math.ceil(Math.ceil(u.men)/u.ranks);u.hw=Math.max(8,f*s.gap/2);u.hd=u.ranks*s.gap*.75+2}
 else{u.hw=u.R;u.hd=u.R*(s.horse?.75:1)}}

/* ---------------- geometry ---------------- */
const loc=(u,x,y)=>{const dx=x-u.x,dy=y-u.y,c=Math.cos(u.a),s=Math.sin(u.a);return[dx*c+dy*s,-dx*s+dy*c]};
const toW=(u,f,l)=>{const c=Math.cos(u.a),s=Math.sin(u.a);return[u.x+f*c-l*s,u.y+f*s+l*c]};
const dTo=(x,y,u)=>{const[f,l]=loc(u,x,y);return Math.hypot(f-clamp(f,-u.hd,u.hd),l-clamp(l,-u.hw,u.hw))};
const rc=u=>loose(u)?Math.min(u.hw,u.hd)*.7:u.hd+3;
const touch=(u,e)=>{const[f,l]=loc(u,e.x,e.y),r=rc(e);return Math.abs(f)<u.hd+r&&Math.abs(l)<u.hw+r};
const edge=(u,e,m)=>{if(!formed(u)||u.hw<20)return false;for(const k of[-1,-.5,.5,1]){const[x,y]=toW(u,0,k*u.hw);if(dTo(x,y,e)<m)return true}return false};
const contact=(a,b)=>touch(a,b)||touch(b,a)||edge(a,b,3)||edge(b,a,3);
const live=e=>!e.gone&&e.state!=='rout';
const vis=(e,side)=>!S.fog||e.side===side||S.clock-e.seen[side]<2.5||(S.AI[side]&&S.diff===2&&S.PS);
const naval=()=>SC&&SC.type==='naval';
function tm(u){const c=code(u.x,u.y),s=u.s;let m=1;
 if(c===1)m=s.woods?.95:s.light?.88:s.horse?.65:s.gun?.45:u.sk?.85:.7;else if(c===2)m=s.woods?.85:s.light?.6:s.horse?.35:s.gun?.25:.45;
 else if(c===4)m=s.horse||s.gun?.4:s.light?.75:.65;else if(c===15)m=.5;else if(c===5)m=s.horse?.55:.75;else if(c===6)m=.85;else if(c===7)m=s.horse?.45:s.gun?.3:.6;else if(c===8)m=s.horse?.2:s.gun?.15:.35;
 else if(c===9)m=LADDER(u)?.13*(SC.sw&&SC.sw.ladders&&u.side!==SC.wallSide?1.6:1):.05;else if(c===10)m=s.horse?.65:s.gun?.4:.6;else if(c===11)m=u.side===SC.wallSide?.7:.05;else if(c===12)m=s.horse?.4:s.gun?.3:.5;else if(c===13)m=s.horse?.45:s.gun?.3:.6;else if(c===14)m=LADDER(u)?.07*(SC.sw&&SC.sw.ladders&&u.side!==SC.wallSide?1.6:1):.02;
 if(RG[gi(u.x,u.y)]&&c!==3)m=Math.max(m,s.horse?1.1:1.05);if(SC.snow)m*=.85;if(S.wx==='rain')m*=.9;return m*(u.col&&formed(u)?1.18:1)}
function flank(t,a){if(t.sq||t.garIn)return 1;const rel=Math.abs(adiff(Math.atan2(a.y-t.y,a.x-t.x),t.a));if(loose(t))return rel>2.3?1.3:1;if(t.col)return rel<1?1:rel<2.2?1.2:1.6;return rel<1?1:rel<2.2?1.5:2}
function turn(u,ang,rate,dt,tol=.03){const d=adiff(ang,u.a),m=rate*dt;u.a+=Math.abs(d)<m?d:Math.sign(d)*m;return Math.abs(adiff(ang,u.a))<tol}
function nearest(u,maxd){let b=null,bs=1e9;for(const e of S.units){if(e.gone||e.side===u.side||!vis(e,u.side))continue;const d=dTo(u.x,u.y,e);if(d>maxd)continue;const sc=d+(e.state==='rout'?80:0);if(sc<bs){bs=sc;b=e}}return b}
const arcOf=u=>u.sq||loose(u)?9:u.s.gun?1.2:.6;
const visMul=()=>(SC.night?.45:1)*(S.wx==='rain'?.7:S.wx==='fog'?.42:1);
const rngOf=u=>u.s.rg*(SC.night?.8:1)*(S.wx==='fog'?.85:1)*(u.sk?1.08:1);
function los(u,t){let f=0,blk=false;const h0=hgt(u.x,u.y)+5,h1=hgt(t.x,t.y)+5;
 for(let i=1;i<10;i++){const k=i/10,x=u.x+(t.x-u.x)*k,y=u.y+(t.y-u.y)*k;if(hgt(x,y)>h0+(h1-h0)*k+2.5)blk=true;
  if(Math.hypot(x-u.x,y-u.y)<45||Math.hypot(x-t.x,y-t.y)<45)continue;const c=code(x,y);if(c===1||c===6)f++}return blk?1:f/9}
function aura(u){for(const l of S.units){if(l===u||!l.aura||!live(l)||l.side!==u.side)continue;if(l.aura==='all'&&Math.hypot(l.x-u.x,l.y-u.y)<340)return true;if(l.aura==='war'&&u.s.woods&&Math.hypot(l.x-u.x,l.y-u.y)<300)return true}return false}
const pl=n=>/(s|men|staff|militia|volunteers|troops|brigade|party)$/i.test(n)&&!/(band|brigade)$/i.test(n);
const verb=(n,a,b)=>n+(pl(n)?a:b);
function inArc(u,e){return Math.abs(adiff(Math.atan2(e.y-u.y,e.x-u.x),u.a))<=arcOf(u)}
function nearestArc(u){let b=null,bs=1e9;const rg=rngOf(u);for(const e of S.units){if(e.gone||e.side===u.side||!vis(e,u.side))continue;const d=dTo(u.x,u.y,e);if(d>rg||!inArc(u,e))continue;const sc=d+(e.state==='rout'?80:0);if(sc<bs){bs=sc;b=e}}return b}

/* ---------------- fog of war ---------------- */
/* ---------------- powder smoke: banks drift on the wind and blind both sides ---------------- */
const SMC=100;function smkGrid(){const gw=Math.ceil(W/SMC),gh=Math.ceil(H/SMC);if(!S.smk||S.smk.length!==gw*gh){S.smk=new Float32Array(gw*gh);S.smkW=gw;S.smkH=gh}return S.smk}
function addSmoke(x,y,a){const g=smkGrid(),i=clamp(Math.floor(x/SMC),0,S.smkW-1),j=clamp(Math.floor(y/SMC),0,S.smkH-1);g[j*S.smkW+i]=Math.min(4,g[j*S.smkW+i]+a)}
function smokeAt(x,y){if(!S.smk||naval())return 0;const fx=x/SMC-.5,fy=y/SMC-.5,i=Math.floor(fx),j=Math.floor(fy),a=fx-i,b=fy-j,gw=S.smkW,gh=S.smkH,g=(p,q)=>S.smk[clamp(q,0,gh-1)*gw+clamp(p,0,gw-1)];return g(i,j)*(1-a)*(1-b)+g(i+1,j)*a*(1-b)+g(i,j+1)*(1-a)*b+g(i+1,j+1)*a*b}
const smokeLine=(u,t)=>Math.max(smokeAt((u.x+t.x)/2,(u.y+t.y)/2),.6*smokeAt(t.x,t.y),.5*smokeAt(u.x+(t.x-u.x)*.15,u.y+(t.y-u.y)*.15));
function smokeStep(dt){if(!S.smk||naval())return;const g=S.smk,gw=S.smkW,gh=S.smkH,k=Math.exp(-dt/(S.wx==='rain'?14:SC.snow?22:30)),ws=(S.wx==='rain'?7:4)*dt/SMC,wx=Math.cos(S.wind)*ws,wy=Math.sin(S.wind)*ws;const n=new Float32Array(g.length);
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const v=g[j*gw+i]*k;if(v<.004)continue;const di=wx>0?1:-1,dj=wy>0?1:-1,ax=Math.min(.5,Math.abs(wx)),ay=Math.min(.5,Math.abs(wy));
  const put=(p,q,w)=>{if(p<0||q<0||p>=gw||q>=gh)return;n[q*gw+p]+=v*w};put(i,j,(1-ax)*(1-ay));put(i+di,j,ax*(1-ay));put(i,j+dj,(1-ax)*ay);put(i+di,j+dj,ax*ay)}
 S.smk=n}
function spotted(f,e){const d=Math.hypot(f.x-e.x,f.y-e.y);let r=650*visMul()*(f.s.see?1.4:1);const c=code(e.x,e.y);
 if(e.garIn)r=Math.min(r,f.s.see?200:130);else if(c===1||c===2||c===6||BEHIND(c))r=Math.min(r,((e.s.light||e.s.woods)?75:e.s.gun?200:170)*(f.s.see?1.7:1));
 if(e.state==='move'||e.state==='melee')r*=1.7;if(S.clock-e.lastFire<5)r=Math.max(r,380*visMul()+80);if(e.s.horse&&e.state==='move')r=Math.max(r,260);
 {const sm=smokeLine(f,e);if(sm>.15)r=Math.max(90,r/(1+.9*sm))}
 if(e.amb)r*=.6;if(d>r)return false;if(d<(e.amb?60:110))return true;return los(f,e)<.75}
function updVis(){const lv=S.units.filter(u=>!u.gone);for(const e of lv)for(const sd of['gb','us']){if(e.side===sd)continue;if(lv.some(f=>f.side===sd&&f.state!=='rout'&&spotted(f,e)))e.seen[sd]=S.clock}}

/* ---------------- movement ---------------- */
function mv(u,x,y,sp,dt,free){
 const dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy);if(d<2)return true;
 const ang=Math.atan2(dy,dx);
 if(free)u.a=ang;
 else if(formed(u)||u.s.gun){if(d<70&&Math.abs(adiff(ang,u.a))>2.2)sp*=.5;else if(!turn(u,ang,u.s.gun?.6:u.col?1.5:.9,dt,.5))return false}
 else turn(u,ang,5,dt);
 const st=Math.min(d,sp*dt),nx=u.x+dx/d*st,ny=u.y+dy/d*st,dh=hgt(nx,ny)-hgt(u.x,u.y);
 const k=dh>0?clamp(1-dh/st*2.2,.45,1):1,st2=st*k,px=u.x+dx/d*st2,py=u.y+dy/d*st2;
 const solid=(x,y)=>{const c=code(x,y);return c===3||(c===15&&!u.garIn&&u.gar==null)||(c===4&&(u.s.horse||u.s.gun))},stuck=solid(u.x,u.y)&&!water(u.x,u.y),bad1=(x,y)=>stuck?water(x,y):solid(x,y),bad=(x,y)=>{const L=Math.hypot(x-u.x,y-u.y),n=Math.ceil(L/7);for(let i=1;i<=n;i++)if(bad1(u.x+(x-u.x)*i/n,u.y+(y-u.y)*i/n))return true;return false};
 if(!bad(px,py)){u.x=px;u.y=py}else if(!bad(px,u.y))u.x=px;else if(!bad(u.x,py))u.y=py;else return true;
 if(!free){u.x=clamp(u.x,10,W-10);u.y=clamp(u.y,10,H-10)}
 if(u.chg)u.chgD+=st2;
 const sw=code(u.x,u.y)===2?2:1;u.fat=Math.min(1,u.fat+dt*(u.chg?.03:u.run?(u.s.horse?.012:.02):.0025)*sw*(SC.snow?1.4:1));
 return d-st2<2}
function follow(u,sp,dt){
 if(u.path&&u.path.length){const p=u.path[0];if(mv(u,p[0],p[1],sp,dt,false)||Math.hypot(p[0]-u.x,p[1]-u.y)<10)u.path.shift();return false}
 return mv(u,u.tx,u.ty,sp,dt,false)}

/* ---------------- buildings ---------------- */
function enterHouse(u,hi){const h=SC.houses[hi];if(ruined(hi))return false;if(S.hs[hi]!=null&&S.hs[hi]!==u.id)return false;S.hs[hi]=u.id;u.garIn=1;u.gar=hi;u.x=h[0];u.y=h[1];u.tx=null;u.path=null;u.sq=0;u.sk=0;shape(u);hk.float(u.x,u.y,'Garrisoned','#fff6d8');return true}
function leaveHouse(u){if(u.gar!=null&&S.hs[u.gar]===u.id)S.hs[u.gar]=null;u.garIn=0;u.gar=null;shape(u)}

/* ---------------- soldiers: every man has his own place, his own shot and his own fight ---------------- */
const SOLON=u=>!u.s.ship&&!u.s.fort,SQA=[0,PI,PI/2,-PI/2],SOLC=6;
const SK={lane:3.4,laneP:.9,can:30,canP:.36,burst:10,burstP:.9,mel:1,chg:7,melH:3.5};/* tuning for shot, shell, canister and steel */
function slotL(u,i,n){const s=u.s;
 if(s.gun)return i<8?[-8-(i%2)*4,-6+(i>>1)*4]:[-19-((i-8)%3)*3.2,-5+((i-8)/3|0)*3.5];
 if(s.inf&&u.sq&&u.state!=='rout'){const L=u.hw*2-6,m=Math.ceil(n/4),g=s.gap,k=i%4,j=i/4|0,al=(j-(m-1)/2)*(L/m),r=(j%2)*g*1.2;return[k===0?L/2-r:k===1?-L/2+r:al,k<2?al:k===2?L/2-r:-L/2+r]}
 if(formed(u)&&u.state!=='rout'){const f=Math.ceil(n/u.ranks),g=s.gap,fi=i%f,rk=i/f|0;return[u.hd-3-rk*g*1.5,(fi-(f-1)/2)*g]}
 const off=u.sk?u.offS:u.off,o=off.length?off[i%off.length]:[0,0],k=u.state==='rout'?1.8:1;return[o[0]*k,o[1]*k]}
function slotW(u,i,n){const[f,l]=slotL(u,i,n),c=Math.cos(u.a),sn=Math.sin(u.a);return[u.x+f*c-l*sn,u.y+f*sn+l*c]}
function initSol(u){if(!SOLON(u)){u.sol=null;return}const n=Math.max(0,Math.round(u.men));u.men=n;u.sol=[];for(let i=0;i<n;i++)u.sol.push({x:u.x,y:u.y,a:u.a,u,foe:null,dead:0,mv:0});snapSol(u)}
function snapSol(u){if(!u.sol)return;const n=u.sol.length;for(let i=0;i<n;i++){const o=u.sol[i],[x,y]=slotW(u,i,n);o.x=x;o.y=y;o.a=u.a+(u.sq?SQA[i%4]:0);o.foe=null}}
const solR=u=>u.s.horse?2.3:u.s.gun?1.5:1.15,MASS=u=>u.s.horse?(u.chg||u.chgT>0?9:4):u.s.gun?2:(u.sq?2.5:1);
function solBlocked(u,x,y){const c=code(x,y);if(c===6||c===15){/* the walls of a house, exactly, not the square of ground it stands on */for(const i of hNear(x,y))if(!ruined(i)&&inHouse(x,y,SC.houses[i],1.5))return true;if(c===6)return false}
 return c===3||c===15||(c===11&&u.s.inf&&!u.s.horse&&!u.s.gun&&SC.wallSide&&u.side!==SC.wallSide&&S.phase==='battle')||((c===4||c===9||c===14||(c===11&&!u.s.inf))&&(u.s.horse||u.s.gun))}
/* in the streets a formed unit narrows to the width of the street, more ranks and fewer files, and opens out again where there is room */
function wallAt(x,y,walls){const c=code(x,y);if(c===3||(walls&&(c===9||c===14||c===11)))return true;if(c===6||c===15){for(const i of hNear(x,y))if(!ruined(i)&&inHouse(x,y,SC.houses[i],3))return true}return false}
const townish=()=>SC.houses&&SC.houses.length>=12;/* a built-up place, not a farmhouse or two on an open field */
function streetFit(u,dt){u.stT=(u.stT||0)-dt;if(u.stT>0)return;u.stT=.5;const s=u.s;if(!townish()&&!u.stz)return;
 if(!s.inf||s.gun||s.horse||u.garIn||u.sq||u.sk||u.state==='rout'||!SC.houses||!SC.houses.length){if(u.stz&&(u.sq||u.sk||u.garIn)){if(!u.sq)u.ranks=u.stz.r0;u.stz=null}return}
 const near=hNear(u.x,u.y).length>0;if(!near&&!u.stz)return;
 const c=Math.cos(u.a),sn=Math.sin(u.a),max=Math.min(130,Math.ceil(u.men/u.ranks)*s.gap/2+10);let hc=max;
 const mv=u.tx!=null||(u.path&&u.path.length);/* standing still, only the houses either side count: a company lining a parapet is not squeezed by the wall in front of it */
 for(const fw of mv?[0,22]:[0]){if(fw&&wallAt(u.x+c*fw,u.y+sn*fw,mv))continue;for(const sd of[-1,1]){for(let d=4;d<=hc;d+=4){const x=u.x+c*fw-sn*d*sd,y=u.y+sn*fw+c*d*sd;if(wallAt(x,y,mv)){hc=Math.min(hc,d-3);break}}}}
 const fa=Math.max(5,Math.floor(2*hc/s.gap)),base=u.stz?u.stz.r0:u.ranks,need=Math.max(base,Math.min(24,Math.ceil(u.men/fa)));
 if(need>u.ranks&&Math.ceil(u.men/u.ranks)>fa*1.08){if(!u.stz)u.stz={r0:u.ranks};u.ranks=need;shape(u);u.stT=1.5}
 else if(u.stz&&need<u.ranks){u.ranks=need;if(need<=u.stz.r0){u.ranks=u.stz.r0;u.stz=null}shape(u);u.stT=2}}
const LADDER=u=>!!(SC&&SC.wallSide&&u.side!==SC.wallSide&&u.s.inf&&!u.s.horse&&!u.s.gun);/* storming parties carry scaling ladders */
const SOLSLOW=[1,1,1,1,.65,1,1,.7,.4,.12,1,.2,.7,.7,.06,1];
function solStep(u,dt){const A=u.sol;if(!A||u.gone)return;let n=A.length;
 if(u.garIn){const h=SC.houses[u.gar];if(h)for(const o of A){o.x=h[0];o.y=h[1];o.foe=null}return}
 if(!u.s.gun&&!u.s.gen&&u.state!=='rout'&&u.mo<30&&n>8&&S.phase==='battle'){const p=(30-Math.max(0,u.mo))/30*.004*dt;for(let k=0;k<3;k++)if(srnd()<p*n/3){const j=srnd()*A.length|0,o=A[j];if(o.foe)continue;A[j]=A[A.length-1];A.pop();u.men=A.length;S.loss[u.side]+=1;{const K=S.kc||(S.kc={gb:{},us:{}});K[u.side].straggled=(K[u.side].straggled||0)+1;u.strag=(u.strag||0)+1}shape(u);const[ex,ey]=exitPt(u);hk.event('straggler',{x:o.x,y:o.y,a:o.a,u,tx:ex,ty:ey})}}
 n=A.length;
 const s=u.s,vb=s.sp*tm(u)*(u.state==='rout'?(s.horse?1.05:1.2):u.chg?(s.horse?1.4:1.25):u.run?(s.horse?1.35:1.5):1)*(1-.3*u.fat),c=Math.cos(u.a),sn=Math.sin(u.a);
 for(let i=0;i<n;i++){const o=A[i];if(o.down>S.clock){o.mv=0;continue}let tx,ty,fa=u.a;
  if(o.foe&&!o.foe.dead&&!o.foe.u.gone){const f=o.foe,dx=f.x-o.x,dy=f.y-o.y,d=Math.hypot(dx,dy)||1,rch=(solR(u)+solR(f.u))*1.05;tx=f.x-dx/d*rch;ty=f.y-dy/d*rch;fa=Math.atan2(dy,dx)}
  else{o.foe=null;const[f,l]=slotL(u,i,n);tx=u.x+f*c-l*sn;ty=u.y+f*sn+l*c;if(u.sq)fa+=SQA[i%4]}
  /* a man cut off behind a house or fence finds his own way round */
  if(o.path&&o.path.length){const gx=tx,gy=ty;if(Math.hypot(gx-o.x,gy-o.y)<20||S.clock>o.pT+8)o.path=null;else{const w=o.path[0];if(Math.hypot(w[0]-o.x,w[1]-o.y)<8)o.path.shift();if(o.path&&o.path.length){tx=o.path[0][0];ty=o.path[0][1]}}}
  else if(o.blk>1.2&&S.clock>(o.pT||-9)+4&&(S.pathB=(S.pathB||0)+1)<=8){o.pT=S.clock;o.blk=0;o.path=solPath(u,o.x,o.y,tx,ty);if(o.path&&o.path.length){tx=o.path[0][0];ty=o.path[0][1]}}
  const dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy);o.mv=0;const ox0=o.x,oy0=o.y;
  if(d>.25){let st=Math.min(d,Math.min(vb*2.3,vb*1.1+d*1.4)*dt);{const cc=code(o.x,o.y);st*=(SOLSLOW[cc]||1)*((cc===9||cc===14)&&LADDER(u)?1.3:1)}const ux=dx/d,uy=dy/d;
   let nx=o.x+ux*st,ny=o.y+uy*st;
   if(solBlocked(u,nx,ny)&&!solBlocked(u,o.x,o.y)){/* step round it */const tries=[[o.x+ux*st,o.y],[o.x,o.y+uy*st],[o.x-uy*st,o.y+ux*st],[o.x+uy*st,o.y-ux*st]];let ok=0;for(const[px,py]of tries)if(!solBlocked(u,px,py)){nx=px;ny=py;ok=1;break}if(!ok){nx=o.x;ny=o.y}}
   o.mv=st/dt>2?1:0;o.x=nx;o.y=ny;o.a=d>4&&!o.foe?Math.atan2(dy,dx):fa;if(d>15&&d-Math.hypot(tx-nx,ty-ny)<st*.3)o.blk=(o.blk||0)+dt;else if(o.blk)o.blk=Math.max(0,o.blk-dt)}
  else o.a=fa}}
function solPath(u,x0,y0,x1,y1){/* a fine-grained way round for one man, on the 20-unit grid */const bad=c=>c===3||c===15||((c===4||c===9||c===14||c===11)&&(u.s.horse||u.s.gun));
 const cx=x=>clamp(x/GC|0,0,GW-1),cy=y=>clamp(y/GC|0,0,GH-1);let sx=cx(x0),sy=cy(y0),ex=cx(x1),ey=cy(y1);const m=16,X0=Math.max(0,Math.min(sx,ex)-m),X1=Math.min(GW-1,Math.max(sx,ex)+m),Y0=Math.max(0,Math.min(sy,ey)-m),Y1=Math.min(GH-1,Math.max(sy,ey)+m),bw=X1-X0+1,bh=Y1-Y0+1,N=bw*bh;
 const id=(i,j)=>(j-Y0)*bw+(i-X0),g=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),done=new Uint8Array(N),hp=[],hv=[];
 const push=(k,f)=>{hp.push(k);hv.push(f);let i=hp.length-1;while(i>0){const q=(i-1)>>1;if(hv[q]<=hv[i])break;[hp[q],hp[i]]=[hp[i],hp[q]];[hv[q],hv[i]]=[hv[i],hv[q]];i=q}},pop=()=>{const k=hp[0],lk=hp.pop(),lv=hv.pop();if(hp.length){hp[0]=lk;hv[0]=lv;let i=0;for(;;){const l=2*i+1,r=l+1;let q=i;if(l<hp.length&&hv[l]<hv[q])q=l;if(r<hp.length&&hv[r]<hv[q])q=r;if(q===i)break;[hp[q],hp[i]]=[hp[i],hp[q]];[hv[q],hv[i]]=[hv[i],hv[q]];i=q}}return k};
 const ok=(i,j)=>!bad(TG[j*GW+i]);if(!ok(ex,ey)){let b=null,bd=1e9;for(let j=Math.max(Y0,ey-4);j<=Math.min(Y1,ey+4);j++)for(let i=Math.max(X0,ex-4);i<=Math.min(X1,ex+4);i++)if(ok(i,j)){const d=(i-ex)**2+(j-ey)**2;if(d<bd){bd=d;b=[i,j]}}if(!b)return null;[ex,ey]=b}
 const s0=id(sx,sy),e0=id(ex,ey);g[s0]=0;push(s0,0);let it=0;
 while(hp.length&&it++<N*2){const k=pop();if(done[k])continue;done[k]=1;if(k===e0)break;const ki=k%bw+X0,kj=(k/bw|0)+Y0;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const i=ki+a,j=kj+b;if(i<X0||i>X1||j<Y0||j>Y1||!ok(i,j))continue;if(a&&b&&(!ok(ki+a,kj)||!ok(ki,kj+b)))continue;const n=id(i,j);if(done[n])continue;const ng=g[k]+(a&&b?1.414:1);if(ng<g[n]){g[n]=ng;from[n]=k;push(n,ng+Math.hypot(i-ex,j-ey))}}}
 if(from[e0]<0&&e0!==s0)return null;const pts=[];for(let k=e0;k!==s0&&k>=0;k=from[k])pts.push([(k%bw+X0)*GC+GC/2,((k/bw|0)+Y0)*GC+GC/2]);pts.reverse();
 const clear=(p,q)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(d/5);for(let i=1;i<n;i++)if(bad(code(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n)))return false;return true};
 const out=[];let cur=[x0,y0],i=0;while(i<pts.length){let j=pts.length-1;while(j>i&&!clear(cur,pts[j]))j--;out.push(pts[j]);cur=pts[j];i=j+1}return out}
function solSep(lv){/* men shoulder each other aside; a flat grid of linked lists, kept for finding foes */
 const cw=Math.ceil(W/SOLC)+2,ch=Math.ceil(H/SOLC)+2,N=cw*ch;let G=S.sg;if(!G||G.cw!==cw||G.ch!==ch){G=S.sg={cw,ch,head:new Int32Array(N),next:new Int32Array(8192),all:[]}}
 G.head.fill(-1);const all=G.all;all.length=0;for(const u of lv)if(u.sol&&!u.garIn&&!u.gone)for(const o of u.sol)all.push(o);
 if(G.next.length<all.length)G.next=new Int32Array(all.length*2);const head=G.head,next=G.next,ci=(x,y)=>clamp(Math.floor(y/SOLC)+1,0,ch-1)*cw+clamp(Math.floor(x/SOLC)+1,0,cw-1);
 for(let i=0;i<all.length;i++){const k=ci(all[i].x,all[i].y);next[i]=head[k];head[k]=i}
 S.solN=(S.solN||0)+1;if(S.solN%2)return;/* shoulder room every other step */
 for(let i=0;i<all.length;i++){const o=all[i],cx=clamp(Math.floor(o.x/SOLC)+1,1,cw-2),cy=clamp(Math.floor(o.y/SOLC)+1,1,ch-2),r0=o.r||(o.r=solR(o.u));let px=0,py=0;
  for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){for(let q=head[(cy+j)*cw+cx+k];q>=0;q=next[q]){if(q===i)continue;const b=all[q],dx=o.x-b.x,dy=o.y-b.y,r=r0+(b.r||(b.r=solR(b.u))),d2=dx*dx+dy*dy;if(d2>=r*r)continue;const d=Math.sqrt(d2)||.01,mo=MASS(o.u),mb=MASS(b.u),push=(r-d)*(b.u===o.u?.35:mb/(mo+mb));px+=dx/d*push;py+=dy/d*push;if(b.u.s.horse&&!o.u.s.horse&&b.u.side!==o.u.side&&(b.u.chg||b.u.chgT>0)&&d<r*.85&&!(o.down>S.clock))o.down=S.clock+1.4+srnd()}}
  if(px||py){const nx=o.x+px,ny=o.y+py;if(!solBlocked(o.u,nx,ny)){o.x=nx;o.y=ny}}}}
function nearFoe(o,units,r){/* the nearest living man of these units within r */const G=S.sg;if(!G)return null;const cw=G.cw,ch=G.ch,cx=Math.floor(o.x/SOLC)+1,cy=Math.floor(o.y/SOLC)+1,k=Math.ceil(r/SOLC);let b=null,bd=r*r;
 for(let j=Math.max(0,cy-k);j<=Math.min(ch-1,cy+k);j++)for(let i=Math.max(0,cx-k);i<=Math.min(cw-1,cx+k);i++)for(let q=G.head[j*cw+i];q>=0;q=G.next[q]){const p=G.all[q];if(p.dead||p.u===o.u||!units.includes(p.u))continue;const d=(p.x-o.x)**2+(p.y-o.y)**2;if(d<bd){bd=d;b=p}}return b}
function pickVictim(t,x,y){/* the shooter's man: the nearest of a handful he could see */const A=t.sol;let b=null,bd=1e18;for(let k=0;k<9;k++){const q=A[srnd()*A.length|0];if(!q||q.dead)continue;const d=(q.x-x)**2+(q.y-y)**2;if(d<bd){bd=d;b=q}}if(!b)b=A.find(q=>!q.dead)||null;return b}
function killSol(t,list,src,shock,gun){/* these men fall where they stand, or limp to the rear; the last man steps into the gap */let n=0,ex=null;for(const o of list){if(o.dead===2)continue;o.dead=2;n++;if(!t.s.gun&&srnd()<.22){S.wnd=S.wnd||{gb:0,us:0};S.wnd[t.side]++;t.wnd=(t.wnd||0)+1;if(!ex)ex=exitPt(t);hk.event('wounded',{x:o.x,y:o.y,a:o.a,u:t,tx:ex[0],ty:ex[1]})}else hk.decal(o.x,o.y,t)}
 if(n&&t.sol){const A=t.sol;for(let i=0;i<A.length;i++)if(A[i].dead===2){A[i]=A[A.length-1];A.pop();i--}}
 hitN(t,n,src,shock,gun)}
function gunShot(u,t,mul,shock){/* roundshot ploughs a lane, a shell bursts, canister sprays a cone */const s=u.s,A=t.sol;
 const rg=rngOf(u),d0=dTo(u.x,u.y,t),vic=[],add=q=>{if(q&&!q.dead){q.dead=1;vic.push(q)}},dmg=(s.dmg||1)*u.dm*(1+.05*u.vet)*mul;
 if(!s.rkt&&d0<rg*.33){const a0=Math.atan2(t.y-u.y,t.x-u.x),balls=Math.round(SK.can*(s.dmg||1));
  for(let b=0;b<balls;b++){const q=a0+(srnd()-.5)*.3,cq=Math.cos(q),sq=Math.sin(q);let best=null,bd=1e9;for(const o of A){if(o.dead)continue;const ox=o.x-u.x,oy=o.y-u.y,al=ox*cq+oy*sq;if(al<=0||al>=bd)continue;if(Math.abs(-ox*sq+oy*cq)<solR(t)*1.2){bd=al;best=o}}if(best&&srnd()<SK.canP*dmg)add(best)}}
 else{const a=A[srnd()*A.length|0],err=10*d0/rg+3,ax=a.x+(srnd()-.5)*err*2,ay=a.y+(srnd()-.5)*err*2,dx=ax-u.x,dy=ay-u.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
  if(!(u.t==='how'||s.rkt)){const lane=[];for(const o of A){if(o.dead)continue;const ox=o.x-ax,oy=o.y-ay,al=ox*ux+oy*uy;if(al<-(L-30)||al>70)continue;if(Math.abs(-ox*uy+oy*ux)<SK.lane*(t.s.horse?1.4:1))lane.push([al,o])}
   lane.sort((p,q)=>p[0]-q[0]);let en=1;for(const[,o]of lane){if(srnd()<SK.laneP*en*dmg)add(o);en*=.9}}
  else{const r=SK.burst*(s.rkt?1.5:1);for(const o of A){if(o.dead)continue;const d=Math.hypot(o.x-ax,o.y-ay);if(d<r&&srnd()<SK.burstP*(1-d/r*.5)*dmg)add(o)}}}
 for(const o of vic)o.dead=0;killSol(t,vic,u,shock,1)}

/* ---------------- land combat ---------------- */
function hit(t,n,src,shock,gun){/* casualties as a number: men fall, nearest the source first */
 if(t.gone)return;if(t.guard&&!gun&&t.state==='melee'&&t.tx==null)n*=.9;if(t.sol){t.dacc=(t.dacc||0)+Math.max(0,n);let k=Math.floor(t.dacc);t.dacc-=k;k=Math.min(k,t.sol.length);const vic=[];
  for(let j=0;j<k;j++){const q=src&&src.sol?pickVictim(t,src.x,src.y):t.sol[srnd()*t.sol.length|0];if(q&&!q.dead){q.dead=1;vic.push(q)}}for(const q of vic)q.dead=0;killSol(t,vic,src,shock,gun);return}
 hitN(t,n,src,shock,gun,1)}
function hitN(t,n,src,shock,gun,old){
 if(t.gone)return;n=Math.max(0,Math.min(n,t.men));t.men-=n;if(t.sol)t.men=t.sol.length;S.loss[t.side]+=n;t.hitT=0;if(gun)t.gunHit=S.clock;if(src)src.kills+=n;
 if(n>0){/* what did the killing */const why=S.why||(gun?'cannon':src&&src.s.gat?'gatling':src&&src.cont&&src.cont.includes(t)?(src.chgT>0?'charge':'melee'):'musket');const K=S.kc||(S.kc={gb:{},us:{}});K[t.side][why]=(K[t.side][why]||0)+n;if(src){const b=src.kb||(src.kb={});b[why]=(b[why]||0)+n}}
 const fm=src?flank(t,src):1;t.mo-=(n/t.max*80+shock)*fm*(t.stT>S.clock?.6:1);
 if(fm>=1.5&&t.flT<=0&&n>.4){t.flT=5;hk.float(t.x,t.y,fm>=2?'Rear attack!':'Flanked!','#ffb3a0')}
 if(old){t.ba+=n;while(t.ba>=2){t.ba-=2;const[x,y]=toW(t,rr(-t.hd,t.hd),rr(-t.hw,t.hw));hk.decal(x,y,t)}}
 shape(t);
 if(t.men<1){t.gone=1;if(t.garIn)leaveHouse(t);if(t.s.gen&&S.phase==='battle'){say(`${t.n.replace(/ and staff$/,'')} has fallen!`,t.side);hk.event('gendown',t);let k=0;for(const f of S.units)if(f.side===t.side&&live(f)&&!f.s.gen&&Math.hypot(f.x-t.x,f.y-t.y)<520){f.mo-=8;if(k++<3)hk.float(f.x,f.y,'The general is down!','#ffb3a0')}}else say(verb(t.n,' are',' is')+' destroyed',t.side);routShock(t);return}
 if(t.mo<=0&&t.state!=='rout')rout(t)}
function rout(u){if(u.garIn)leaveHouse(u);u.state='rout';u.mo=0;u.tx=u.chg=u.tgt=u.ta=null;u.q=[];u.sq=0;u.sqT=0;u.sk=0;u.path=null;u.routT=0;shape(u);const sh=u.men<u.max*.25;if(sh)u.ral=2;
 say(u.aura==='war'?verb(u.n,' are',' is')+' breaking. The warriors waver!':u.aura==='all'?u.n+' flee the field! The whole army is shaken.':verb(u.n,' are',' is')+(sh?' shattered':' routing!'),u.side);
 hk.float(u.x,u.y,'Routing!','#ffd27a');hk.event('rout',u);routShock(u);
 const e=EDGE[SC.edge[u.side]];const ex=e[0]?(e[0]<0?-90:W+90):u.x,ey=e[1]?(e[1]<0?-90:H+90):u.y;u.rx=ex;u.ry=ey;
 u.path=astar(CLS(u),u.x,u.y,clamp(ex,15,W-15),clamp(ey,15,H-15))}
function routShock(u){for(const f of S.units){if(!live(f)||f===u||f.side!==u.side)continue;
 if(u.aura==='all')f.mo-=12;else if(u.aura==='war'&&f.s.woods)f.mo-=18;else if(Math.hypot(f.x-u.x,f.y-u.y)<260)f.mo-=aura(f)?3.5:7;
 if(f.mo<=0)rout(f)}}
function volley(u,t){if(S.wl&&S.wl.length){const X=wallsCrossed(u,t);if(X.length){const x=X[0];
  if(u.s.gun&&!u.s.gat&&Math.random()<(x.dt>70?.85:.55)){const d0=Math.hypot(t.x-u.x,t.y-u.y),rf=clamp(1.25-.7*d0/rngOf(u),.4,1.2);u.ammo=Math.max(0,u.ammo-1);u.lastFire=S.clock;damageWall(x.w,10*rf*u.dm*(u.s.wall||1),u.side);hk.fire(u,{x:(x.w.x0+x.w.x1)/2,y:(x.w.y0+x.w.y1)/2},1);return}
  if((!u.s.gun||u.s.gat)&&x.dt>70)return;t._wc=WCOV[x.w.k]}}
 volley0(u,t);t._wc=null}
function volley0(u,t){
 const s=u.s,rg=rngOf(u),d=dTo(u.x,u.y,t),rf=clamp(1.25-.7*d/rg,.4,1.2),ct=code(t.x,t.y),cs=code(u.x,u.y),lf=los(u,t),dh=hgt(u.x,u.y)-hgt(t.x,t.y);
 let cov=(t.s.woods||t.s.light)?COVERW[ct]:COVER[ct];if(t.garIn)cov=s.gun?.7:.3;if(t._wc!=null)cov=Math.min(cov,t._wc);
 const smf=1/(1+.3*smokeLine(u,t));
 const hi=1+clamp(dh/40,-.15,.2),nt=(SC.night?.85:1)*.7*(S.wx==='rain'?.65:1)*smf,fat=1-.15*u.fat,vet=(1+.05*u.vet)*u.dm;
 addSmoke(u.x+Math.cos(u.a)*25,u.y+Math.sin(u.a)*25,s.gun?(s.gat?.3:1.1):clamp(u.men/110,.15,1.1)*.85*(S.wx==='rain'?.6:1));
 const vx=u.vx>S.clock;u.vx=0;const amb=(S.fog&&S.clock-u.seen[t.side]>2.5)||!!u.amb,ambX=(u.amb?1.35:1)*(vx?1.4:1)*(u.stT>S.clock?1.1:1);if(u.amb){u.amb=0;for(const f of S.units)if(f.amb&&f.side===u.side&&live(f)&&Math.hypot(f.x-u.x,f.y-u.y)<420)f.ambSig=S.clock}u.ammo=Math.max(0,u.ammo-1);u.lastFire=S.clock;u.seen[t.side]=S.clock;
 if(S.wx==='rain'&&s.ammo&&!s.gun&&!s.ship&&srnd()<(scYear()>=1840?.07:.26)*(s.perc?.3:1)){hk.float(u.x,u.y,'Misfire: wet powder','#c9d6e8');return}/* flintlocks flash in the pan when the priming is wet; percussion caps far less often */
 if(s.gat){const E=(t.s.gun?.6:t.s.close&&!t.sk?3.4:t.sk?1:1.6)*rf*cov*(t.sq?1.5:1)*(1-.6*lf)*hi*nt*vet*rr(.7,1.3);if(t.sol&&t.sol.length&&!t.garIn){const vic=[];for(let r=0;r<24;r++)if(srnd()<E/24*1.35){const q=pickVictim(t,u.x,u.y);if(q&&!q.dead){q.dead=1;vic.push(q)}}for(const q of vic)q.dead=0;killSol(t,vic,u,3,0)}else hit(t,E,u,3,0);hk.fire(u,t,0);return}
 if(s.gun&&t.garIn&&t.gar!=null){damageHouse(t.gar,9*rf*u.dm*(s.wall||1),u.side);if(!s.gat&&townish()&&srnd()<(u.t==='how'?.22:.05))ignite(t.gar,u.side)}else if(s.gun&&!s.gat)shotProps(t.x+rr(-30,30),t.y+rr(-30,30),7*rf*u.dm*(s.wall||1),u.side);
 if(s.gun){if(s.rkt&&rr(0,1)<.35){hk.fire(u,t,1);return}/* rockets fly wild */const E=(t.s.gun?2:t.s.close&&!t.sk?7:t.sk?2:3)*(s.dmg||1)*rf*cov*(t.sq?1.8:1)*(t.col?1.4:1)*(1-.6*lf)*hi*nt*vet*rr(.6,1.4),shk=(s.shk||4.5)*(s.rkt&&t.s.horse?1.6:1)*(t.col?1.2:1);if(t.s.gun||!t.sol||t.garIn)hit(t,E,u,shk,1);else gunShot(u,t,cov*(1-.6*lf)*hi*nt*(t.col?1.4:1),shk);hk.fire(u,t,1);return}
 const acc=ambX*s.acc*(u.mo<30?.75:1)*((s.woods||s.light)&&(cs===1||cs===2||BEHIND(cs)||u.garIn)?1.2:1)*(u.sq?.4:1)*(u.sk?.8:1)*(u.garIn?Math.min(1,hCap(u.gar)/Math.max(1,u.men)):1)*(1-((s.woods||s.light)?.4:.7)*lf)*hi*nt*fat*vet;
 const pm=acc*cov*(t.sk?.55:loose(t)?.65:1)*(t.sq?1.25:1)*(t.col?1.1:1)*(LADDER(t)&&(code(t.x,t.y)===9||code(t.x,t.y)===14)?1.35:1)*(t.s.gun?.5:t.s.gen?.35:1)*rr(.75,1.25)*1.12*fireF(u);
 if(u.sol&&t.sol&&t.sol.length&&!t.garIn){const vic=[];const lz=loose(u),dU=dTo(u.x,u.y,t)+15;for(const o of u.sol){const d=lz?Math.min(dTo(o.x,o.y,t),dU):dTo(o.x,o.y,t);if(d>rg*1.08)continue;/* a skirmish cloud closes in as a whole */if(srnd()<pm*clamp(1.25-.7*d/rg,.4,1.2)){const q=pickVictim(t,o.x,o.y);if(q){q.dead=1;vic.push(q)}}}for(const q of vic)q.dead=0;killSol(t,vic,u,amb?11:vx?5:1.5,0)}
 else hit(t,Math.ceil(u.men)*pm*rf,u,amb?11:vx?5:1.5,0);
 if(amb){hk.float(t.x,t.y,'Ambush!','#ffb070');hk.event('ambush',t)}hk.fire(u,t,0)}
function charge(u,e){if(u.s.gun||u.s.ship)return;if(u.garIn)leaveHouse(u);if(u.sq||u.sqT>0){u.sq=0;u.sqT=0;shape(u)}u.chg=e;u.chgD=0;u.tgt=e;u.ta=null;u.tx=e.x;u.ty=e.y;u.path=null;u.cpT=0}
function approachPt(u,e,r){const dx=u.x-e.x,dy=u.y-e.y,d=Math.hypot(dx,dy)||1,k=r+Math.min(e.hw,e.hd);return[e.x+dx/d*k,e.y+dy/d*k]}
function approach(u,e,r,o){let[x,y]=approachPt(u,e,r);
 if(u.s.woods||u.s.light){let best=null;for(let i=0;i<10;i++){const q=i/10*2*PI,px=x+Math.cos(q)*90,py=y+Math.sin(q)*90,c=code(px,py);if((c===1||c===2&&u.s.woods||BEHIND(c)||c===6)&&dTo(px,py,e)<rngOf(u)*.92){best=[px,py];break}}if(best)[x,y]=best}
 go(u,x,y,{keep:1,...o})}
function setSq(u,on){if(!u.s.inf)return;if(u.stz){u.ranks=u.stz.r0;u.stz=null}if(on){if(u.garIn)leaveHouse(u);if(u.sk)setSk(u,false);if(u.col){u.col=0;u.ranks=u.r0||u.s.ranks||2}u.tx=null;u.path=null;u.chg=null;u.sqT=4;hk.float(u.x,u.y,'Forming square','#fff6d8')}else if(u.sq||u.sqT>0){u.sq=0;u.sqT=0;u.busy=1.5;shape(u)}}

/* ---------------- the key point ----------------
Every land battle has one place that matters most: the fort, the town, the bridge or ford, the hill. The defenders hold it at
the start. A side takes it by standing on it with no enemy there; the attackers win by holding it for two minutes. In a battle
with no attacker, either side wins by holding it for two and a half minutes. Routing or beaten units cannot take it. */
const OBJ_R=120,OBJ_CAP=40;
function objFind(){/* campaign and custom battles; a historical battle keeps the victory it had unless it names a key point */if(naval()||SC.obj===false||!SC.obj&&!/^camp_/.test(SC.id||''))return null;const att=SC.attacker||null,def=att?opp(att):null,z=def&&SC.zones?SC.zones[def]:null;
 const cz=z?[(z[0]+z[2])/2,(z[1]+z[3])/2]:[W/2,H/2],inZ=(x,y,m=260)=>!z||x>=z[0]-m&&x<=z[2]+m&&y>=z[1]-m&&y<=z[3]+m,dry=(x,y)=>!water(x,y)&&code(x,y)!==15;
 const mk_=(x,y,n,k)=>({x,y,n,k,own:def,start:def,p:0,cs:null,hold:0,need:att?180:210});
 if(SC.obj)return mk_(SC.obj.x,SC.obj.y,SC.obj.n,SC.obj.k||'pt');
 if(SC.fortC&&dry(SC.fortC[0],SC.fortC[1]))return SC.objK==='town'&&SC.objN?mk_(SC.fortC[0],SC.fortC[1],SC.objN,'town'):mk_(SC.fortC[0],SC.fortC[1],SC.objN&&/^Fort /.test(SC.objN)?SC.objN:'the fort','fort');
 if(S.wl&&S.wl.length){let x=0,y=0;for(const w of S.wl){x+=(w.x0+w.x1)/2;y+=(w.y0+w.y1)/2}x/=S.wl.length;y/=S.wl.length;if(dry(x,y))return mk_(x,y,'the fort','fort')}
 const hs=SC.objK==='field'?[]:SC.houses.filter(h=>inZ(h[0],h[1],120));if(hs.length>=5){let x=0,y=0;for(const h of hs){x+=h[0];y+=h[1]}x/=hs.length;y/=hs.length;
  let best=null,bd=1e9;for(let i=0;i<40;i++){const q=i*2.4,r=i*9,px=x+Math.cos(q)*r,py=y+Math.sin(q)*r;if(dry(px,py)&&code(px,py)!==6){const d=Math.hypot(px-x,py-y);if(d<bd){bd=d;best=[px,py]}}}if(best)return mk_(best[0],best[1],SC.objK==='town'&&SC.objN?SC.objN:'the town','town')}
 const L=(SC.labels||[]).filter(l=>/^(Bridge|Ford)$|Heights|Hill|Ridge|Mount/.test(l[0])&&!/Road|Lane|Creek|River/.test(l[0])&&inZ(l[1],l[2],500)).sort((a,b)=>Math.hypot(a[1]-cz[0],a[2]-cz[1])-Math.hypot(b[1]-cz[0],b[2]-cz[1]));
 for(const l of L){const cross=/^(Bridge|Ford)$/.test(l[0]);let best=null;for(let i=0;i<60&&!best;i++){const q=i*2.4,r=i*8,px=l[1]+Math.cos(q)*r,py=l[2]+Math.sin(q)*r;if(dry(px,py)&&(!cross||RG[gi(px,py)]))best=[px,py]}
  if(best)return mk_(best[0],best[1],cross?'the '+l[0].toLowerCase():l[0],cross?'cross':'hill')}
 const zz=z||[W*.3,H*.3,W*.7,H*.7];let hb=null,hv=-1e9,sum=0,n=0;for(let i=0;i<14;i++)for(let j=0;j<14;j++){const x=zz[0]+(zz[2]-zz[0])*(i+.5)/14,y=zz[1]+(zz[3]-zz[1])*(j+.5)/14;if(!dry(x,y))continue;const h=hgt(x,y);sum+=h;n++;
  const v=h-.004*Math.hypot(x-cz[0],y-cz[1]);if(v>hv){hv=v;hb=[x,y,h]}}
 if(hb&&n&&hb[2]-sum/n>5)return mk_(hb[0],hb[1],'the high ground','hill');
 let best=null,bd=1e9;for(let i=0;i<80;i++){const q=i*2.4,r=i*10,px=cz[0]+Math.cos(q)*r,py=cz[1]+Math.sin(q)*r;if(dry(px,py)){best=[px,py];break}}return best?mk_(best[0],best[1],'the crossroads','pt'):null}
function onObj(o,sd){let n=0;for(const u of S.units){if(u.side!==sd||!live(u)||u.s.gen||u.s.ship||u.busy>0&&u.state==='rout'||u.men<8)continue;if(Math.hypot(u.x-o.x,u.y-o.y)<OBJ_R+Math.min(u.hw,40))n+=u.men}return n}
function objStep(dt){const o=S.obj;if(!o||S.phase!=='battle')return;const g=onObj(o,'gb'),us=onObj(o,'us'),who=g&&!us?'gb':us&&!g?'us':null;o.cont=!!(g&&us);
 if(who&&who!==o.own){if(o.cs!==who){o.cs=who;o.p=0}o.p+=dt/OBJ_CAP*(1+Math.min(1,(who==='gb'?g:us)/400));if(o.p>=1){const was=o.own;o.own=who;o.p=0;o.cs=null;o.hold=0;
   say(`${SIDE[who]?SIDE[who].n:who} take ${o.n}!`,who);hk.float(o.x,o.y,`${o.n[0].toUpperCase()+o.n.slice(1)} taken`,'#ffe2a0');hk.event&&hk.event('objective',{x:o.x,y:o.y});if(was)for(const u of S.units)if(u.side===was&&live(u)&&Math.hypot(u.x-o.x,u.y-o.y)<700)u.mo-=6}}
 else if(!who||who===o.own){o.p=Math.max(0,o.p-dt/OBJ_CAP*.5);if(o.p===0)o.cs=null}
 /* holding it wins: the attackers, or in a meeting battle whoever holds it */
 const win=o.own&&(!SC.attacker||o.own===SC.attacker)&&o.own!==o.start;if(win&&!o.cont)o.hold+=dt;else if(!win)o.hold=0;
 if(win&&o.hold>=o.need){S.objWin=o.own;for(const u of S.units)if(u.side!==o.own&&live(u)&&!u.s.gen){u.mo=Math.min(u.mo,15)}say(`${SIDE[o.own]?SIDE[o.own].n:o.own} hold ${o.n}. The day is theirs.`,o.own)}}
function objAI(sd){/* the computer fights for the key point: defenders retake it, attackers go and stand on it */const o=S.obj;if(!o)return;const mine=S.units.filter(u=>u.side===sd&&live(u)&&!u.s.gen&&!u.s.gun&&!u.garIn&&u.state!=='melee'&&!u.chg&&!u.wd);
 const here=onObj(o,sd),foe=onObj(o,opp(sd)),attSide=SC.attacker||null,iDef=o.start===sd;
 const free=mine.filter(u=>{const e=nearest(u,5000);return!e||dTo(u.x,u.y,e)>rngOf(u)*1.3}).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y));
 if(iDef){/* one unit is kept on it; when the enemy reaches it, the nearest units turn to throw them off */
  let h=S.units.find(u=>u.objH===sd&&live(u));if(!h){h=mine.filter(u=>u.s.inf&&!u.res).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y))[0];if(h)h.objH=sd}
  if(h&&h.state!=='melee'&&Math.hypot(h.x-o.x,h.y-o.y)>OBJ_R*.6)go(h,o.x+rr(-30,30),o.y+rr(-30,30),{keep:1});
  if(foe||o.own!==sd){const e=S.units.filter(x=>x.side!==sd&&live(x)&&Math.hypot(x.x-o.x,x.y-o.y)<OBJ_R*1.8).sort((a,b)=>b.men-a.men)[0];
   const help=mine.filter(u=>u!==h&&Math.hypot(u.x-o.x,u.y-o.y)<1100).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y)).slice(0,foe>600?3:2);
   for(const u of help){if(e&&u.s.close&&!loose(u)&&dTo(u.x,u.y,e)<400)charge(u,e);else go(u,o.x+rr(-40,40),o.y+rr(-40,40),{keep:1})}}}
 else{/* attackers: when the point is empty or lightly held, send the nearest free units onto it */const near=free.filter(u=>Math.hypot(u.x-o.x,u.y-o.y)<900);if((!foe||here>foe*1.5)&&near.length)for(const u of near.slice(0,foe?2:1))go(u,o.x+rr(-50,50),o.y+rr(-50,50),{keep:1})}}
/* ---------------- column and line ----------------
A column is the unit folded into a deep block a few companies wide: it marches faster, wheels quicker and hits harder in a
charge, but only its front ranks can fire and a roundshot ploughs through the whole depth of it. A line is the usual two
ranks: every musket bears. Any formation deeper than three ranks fires only with its front three. */
const colRanks=u=>clamp(Math.round(Math.sqrt(Math.max(8,u.men)/2.2)),4,10);
const fireF=u=>u.s.inf&&formed(u)&&u.ranks>3?3/u.ranks*(u.col?2/3:1):1;
function setCol(u,on){if(!u.s.inf||u.garIn||!!u.col===on)return;if(u.stz){u.ranks=u.stz.r0;u.stz=null}if(u.sq||u.sqT>0){u.sq=0;u.sqT=0}if(u.sk)u.sk=0;
 if(on){u.r0=u.ranks<=3?u.ranks:(u.s.ranks||2);u.col=1;u.ranks=colRanks(u)}else{u.col=0;u.ranks=u.r0||u.s.ranks||2}
 if(S.phase!=='deploy'){u.busy=2;hk.float(u.x,u.y,on?'Forming column':'Forming line','#fff6d8')}shape(u)}
function setSk(u,on){if(!u.s.inf||!!u.sk===on||u.garIn)return;if(u.sq||u.sqT>0)setSq(u,false);if(on&&u.col){u.col=0;u.ranks=u.r0||u.s.ranks||2}u.sk=on?1:0;u.busy=2.5;shape(u);hk.float(u.x,u.y,on?'Skirmish order':'Forming line','#fff6d8')}

function upd(u,dt){if(u.amb&&(u.tx!=null||u.chg||u.state==='melee'||u.garIn))u.amb=0;
 const s=u.s;if(u.flT>0)u.flT-=dt;if(u.busy>0)u.busy-=dt;if(u.wd)retreatTick(u);if(u.gone)return;streetFit(u,dt);
 if(S.AI[u.side]&&s.inf&&!s.light&&S.phase==='battle'&&u.state!=='rout'&&u.state!=='melee'&&!u.sq&&!u.sk&&!u.garIn&&!naval()&&(u.colT=(u.colT||rr(0,2))-dt)<=0){u.colT=2;
  const e=nearest(u,5000),d=e?dTo(u.x,u.y,e):1e9,r=rngOf(u),gunsOn=S.units.some(g=>live(g)&&g.side!==u.side&&g.s.gun&&!g.s.gat&&Math.hypot(g.x-u.x,g.y-u.y)<g.s.rg*.9);
  if(!u.col&&(u.tx!=null||u.chg)&&(u.chg?d<r*.9:d>r*1.9)&&!(gunsOn&&!u.chg&&d<r*3))setCol(u,true);else if(u.col&&!u.chg&&(d<r*1.4||u.tx==null||gunsOn&&d<r*3))setCol(u,false)}
 if(u.dig){if(u.tx!=null||u.chg||u.state==='melee'||u.state==='rout'||u.garIn)u.dig=0;else if(S.clock>=u.dig){u.dig=0;finishDig(u)}}
 if(u.state==='rout'){
  u.routT+=dt;const sp=s.sp*(s.horse?1.05:1.2)*tm(u)*(1-.3*u.fat);
  if(u.path&&u.path.length){const p=u.path[0];mv(u,p[0],p[1],sp,dt,true);if(Math.hypot(p[0]-u.x,p[1]-u.y)<12)u.path.shift()}else mv(u,u.rx,u.ry,sp,dt,true);
  const near=S.units.some(e=>live(e)&&e.side!==u.side&&Math.hypot(e.x-u.x,e.y-u.y)<260);
  if(!near&&!u.cont.length)u.mo=Math.min(u.mob,u.mo+(aura(u)?5:3)*dt);
  if(u.mo>=40&&u.ral<2&&u.men>u.max*.3){u.state='idle';u.ral++;u.path=null;say(verb(u.n,' rally',' rallies'),u.side);hk.float(u.x,u.y,'Rallied','#c8f0b0')}
  if(u.x<-40||u.y<-40||u.x>W+40||u.y>H+40){u.gone=1;u.fled=1}
  else if(u.routT>150){u.gone=1;u.fled=1}
  else if(u.routT>70&&near){u.gone=1;u.surr=1;S.loss[u.side]+=u.men;say(verb(u.n,' surrender',' surrenders'),u.side)}
  return}
 if(u.sqT>0){u.sqT-=dt;if(u.sqT<=0){u.sq=1;shape(u);hk.float(u.x,u.y,'Square formed','#fff6d8')}}
 if(u.dis>0){u.dis-=dt;u.cont=[]}
 /* storming parties at a closed gate break it in with axes and shoulders */
 if(S.wl&&S.wl.length&&LADDER(u)&&u.state!=='rout'&&!u.cont.length&&S.phase==='battle'&&(u.gbT=(u.gbT||0)-dt)<=0){u.gbT=.5;const g=S.wl.find(w=>w.gate&&!w.br&&segD(u.x,u.y,[w.x0,w.y0],[w.x1,w.y1])<42);
  if(g){damageWall(g,u.men*.0015*(u.dm||1)*(g.k==='wood'?1:.6),u.side);if(!u.bat){u.bat=1;hk.float(u.x,u.y,'Battering the gate','#ffd27a')}}else u.bat=0}
 if(u.cont.length){
  if(u.state!=='melee'){u.state='melee';if(!u.garIn){u.tx=null;u.path=null}}
  const e0=u.cont[0],dh=hgt(u.x,u.y)-hgt(e0.x,e0.y),up=dh<-6?.75:dh>6?1.15:1,ce=code(e0.x,e0.y);
  if(u.chg){if(u.chgD>50&&u.fat<.75){const m=(u.col&&formed(u)?1.3:1)*(s.horse&&ce===1?.6:1)*(s.horse&&(e0.sq||e0.garIn)?.12:1)*(s.horse&&e0.sk?1.5:1)*(ce===4||ce===7?.6:ce===8?.25:ce===9?.3:1)*up;
    if(u.sol&&e0.sol&&!e0.garIn){const vic=[],p=.02*(s.chg||1.3)*m*u.dm*SK.chg,r2=s.horse?16:10;for(const o of u.sol){const q=nearFoe(o,[e0],r2);if(q&&!q.dead&&srnd()<p){q.dead=1;vic.push(q)}}for(const q of vic)q.dead=0;S.why='charge';killSol(e0,vic,u,(s.horse?12:6)*m,0);S.why=null}else hit(e0,u.men*.02*(s.chg||1.3)*m*u.dm,u,(s.horse?12:6)*m,0);u.chgT=4;hk.event('charged',e0);if(m>.5)hk.float(e0.x,e0.y,'Charge!','#ffd0a0');else hk.float(e0.x,e0.y,'The charge breaks','#fff6d8')}u.chg=null}
  u.fat=Math.min(1,u.fat+.015*dt);
  if(u.tx!=null&&!u.garIn){u.mo-=2*dt;if(follow(u,s.sp*.7*tm(u),dt))u.tx=null;return}
  if(!u.sq&&!u.garIn)turn(u,Math.atan2(e0.y-u.y,e0.x-u.x),2,dt);
  const onW=LADDER(u)&&(code(u.x,u.y)===9||code(u.x,u.y)===14);const mk_=e=>{const c2=code(e.x,e.y),f=(e.garIn?.45:BEHIND(c2)&&!(u.s.inf&&BEHIND(code(u.x,u.y)))?(c2===9?.45:.6):1)*(onW?.5:1);return s.ml*.006*(u.chgT>0?(s.chg||1.3)*(u.col?1.2:1):1)*(e.state==='rout'?1.6:1)*(s.horse&&e.sq?.3:1)*(s.horse&&e.sk?1.4:1)*(1-.4*u.fat)*f*up*(1+.05*u.vet)*u.dm};
  const wb=e=>S.wl&&S.wl.some(w=>!w.br&&segX(u.x,u.y,e.x,e.y,w.x0,w.y0,w.x1,w.y1)>=0),sm=u.sol&&!u.garIn?u.cont.filter(e=>!e.gone&&e.sol&&!e.garIn&&!wb(e)):[];/* across a wall the fight stays a press of the whole unit */
  for(const e of u.cont){if(e.gone||sm.includes(e))continue;hit(e,u.men*mk_(e)*dt,u,.55*dt,0)}
  if(sm.length){const rate=new Map(sm.map(e=>[e,mk_(e)*SK.mel*(s.horse?SK.melH:1)])),vic=new Map(sm.map(e=>[e,[]])),seek=s.horse?24:16,tk=(S.tick=(S.tick||0)+1);
   u.sol.forEach((o,i)=>{let f=o.foe;if(f&&(f.dead||!sm.includes(f.u)))f=o.foe=null;if(!f&&(i+tk)%5===0)f=o.foe=nearFoe(o,sm,seek);
    if(f&&!(o.down>S.clock)){const d=Math.hypot(f.x-o.x,f.y-o.y);if(d<(solR(u)+solR(f.u))*1.6&&srnd()<rate.get(f.u)*dt){f.dead=1;vic.get(f.u).push(f)}}});
   for(const e of sm){const l=vic.get(e);for(const q of l)q.dead=0;killSol(e,l,u,.55*dt,0)}}
  return}
 if(u.state==='melee')u.state='idle';
 if(u.chg){const e=u.chg;if(!live(e)){u.chg=null;u.tx=null;u.path=null}else{u.tx=e.x;u.ty=e.y;u.cpT=(u.cpT||0)-dt;if(u.cpT<=0){u.cpT=1;u.path=straightOk(u,e.x,e.y)?null:astar(CLS(u),u.x,u.y,e.x,e.y)}}}
 if(u.tx!=null&&(u.sq||u.sqT>0)){u.tx=null;u.path=null}
 if(u.gar!=null&&!u.garIn&&u.tx==null){const h=SC.houses[u.gar];if(Math.hypot(h[0]-u.x,h[1]-u.y)<40)enterHouse(u,u.gar);else u.gar=null}
 if(u.tx!=null&&u.busy<=0){
  const sp=s.sp*tm(u)*(u.mo<30?.85:1)*(1-.45*u.fat)*(u.chg?(s.horse?1.4:1.25):u.run?(s.horse?1.35:1.5):1)*(u.sk?1.05:1);
  if(follow(u,sp,dt)&&!u.chg){u.tx=null;u.path=null;u.run=false;if(u.q.length){const[qx,qy,qr]=u.q.shift();go(u,qx,qy,{run:qr})}}
  u.state=u.tx!=null?'move':'idle'}
 if(u.tx==null){u.state='idle';if(u.ta!=null&&!u.sq&&!u.garIn&&turn(u,u.ta,formed(u)?.9:u.s.gun?.5:4,dt))u.ta=null;
  if(u.guard&&!u.garIn&&!u.chg&&u.busy<=0){/* guard: keep to the post */if(!u.gp)u.gp=[u.x,u.y,u.a];else if(u.gp[2]==null&&u.ta==null)u.gp[2]=u.a;
   if((u.gT=(u.gT||0)-dt)<=0){u.gT=1.5;if(Math.hypot(u.x-u.gp[0],u.y-u.gp[1])>45&&!(u.cont&&u.cont.length)){go(u,u.gp[0],u.gp[1],{keep:1});if(u.gp[2]!=null)u.ta=u.gp[2]}}}}
 if(s.rg>0&&u.tx==null&&!u.chg&&u.sqT<=0&&u.busy<=0&&u.ammo>=1){
  if(u.tgt&&!live(u.tgt))u.tgt=null;const t=u.tgt&&vis(u.tgt,u.side)?u.tgt:null,rg=rngOf(u);let shoot=null;
  if(t){const dd=dTo(u.x,u.y,t);if((formed(u)||s.gun)&&u.ta==null&&dd<=rg+90)turn(u,Math.atan2(t.y-u.y,t.x-u.x),s.gun?.5:.9,dt);if(dd<=rg&&inArc(u,t))shoot=t}
  if(!shoot&&!u.hold)shoot=nearestArc(u);if(shoot&&u.amb&&!ambGo(u,shoot))shoot=null;if(shoot&&(u.propT||u.wallT!=null)&&!t&&dTo(u.x,u.y,shoot)>200)shoot=null;/* a bombard order holds unless the enemy come close */
  if(shoot){const ang=Math.atan2(shoot.y-u.y,shoot.x-u.x);
   if(loose(u)&&!u.garIn)u.a=ang;else if(s.gun&&!t)turn(u,ang,.4,dt);
   if(u.rl<=0&&los(u,shoot)<=(s.woods||s.light||u.garIn?.85:.6)&&(!s.gun||Math.abs(adiff(ang,u.a))<.2)){volley(u,shoot);u.rl=s.rl*(u.mo<30?1.4:1)*(1+.3*u.fat)*rr(.9,1.12)}}
   else if(s.gun&&u.propT&&(u.propT.h!=null?!ruined(u.propT.h):!S.fs[u.propT.f].br)){const P=u.propT,dd=Math.hypot(P.x-u.x,P.y-u.y),ang=Math.atan2(P.y-u.y,P.x-u.x);
    if(dd<=rngOf(u)*1.1){turn(u,ang,.4,dt);if(u.rl<=0&&Math.abs(adiff(ang,u.a))<.2){const rf=clamp(1.25-.7*dd/rngOf(u),.4,1.2);u.ammo=Math.max(0,u.ammo-1);u.lastFire=S.clock;const n=10*rf*u.dm*(s.wall||1);if(P.h!=null)damageHouse(P.h,n,u.side);else damageFence(S.fs[P.f],n*1.5,u.side);hk.fire(u,{x:P.x+rr(-6,6),y:P.y+rr(-6,6)},1);u.rl=s.rl*rr(.9,1.12)}}}
   else if(s.gun&&u.wallT!=null&&S.wl[u.wallT]&&!S.wl[u.wallT].br){const w=S.wl[u.wallT],mx=(w.x0+w.x1)/2,my=(w.y0+w.y1)/2,dd=Math.hypot(mx-u.x,my-u.y),ang=Math.atan2(my-u.y,mx-u.x);
    if(dd<=rg*1.1){turn(u,ang,.4,dt);if(u.rl<=0&&Math.abs(adiff(ang,u.a))<.2){const rf=clamp(1.25-.7*dd/rg,.4,1.2);u.ammo=Math.max(0,u.ammo-1);u.lastFire=S.clock;damageWall(w,10*rf*u.dm,u.side);hk.fire(u,{x:mx+rr(-8,8),y:my+rr(-8,8)},1);u.rl=s.rl*rr(.9,1.12)}}}}
  if(!s.horse&&!s.gun&&!u.garIn&&u.tx!=null&&S.fs&&S.fs.length&&code(u.x,u.y)===4)for(const f of S.fs)if(!f.br&&segD(u.x,u.y,[f.x0,f.y0],[f.x1,f.y1])<20){damageFence(f,u.men*.035*dt,u.side,true);break}
 if(s.inf&&!u.garIn&&S.wl&&S.wl.length&&SC.wallSide&&u.side!==SC.wallSide&&u.state!=='rout')for(const w of S.wl)if(w.gate&&!w.br&&segD(u.x,u.y,[w.x0,w.y0],[w.x1,w.y1])<u.hw+26){damageWall(w,u.men*.018*dt,u.side);break}
 if(u.hitT>6){const a=aura(u);u.mo=Math.min(u.mob,u.mo+(1+(a?1.2:0))*(1-.5*u.fat)*dt);if(u.tx==null&&!u.sq)u.fat=Math.max(0,u.fat-(a?.014:.01)*dt);else if(u.sq)u.fat=Math.max(0,u.fat-.005*dt)}
 if(u.hitT>15&&u.tx==null&&s.ammo&&u.ammo<s.ammo)u.ammo=Math.min(s.ammo,u.ammo+dt/(aura(u)?5:12))}

/* ---------------- lake combat ---------------- */
const windFrom=()=>S.wind+PI;
function sailF(h){const o=Math.abs(adiff(h,windFrom()));return o<.8?.08:o<1.25?.55:o<2.1?1:o<2.6?.92:.78}
function sailable(h){const wf=windFrom(),o=adiff(h,wf);if(Math.abs(o)>=.85)return h;return wf+(o>=0?.88:-.88)}
function strike(e,why){if(e.struck)return;e.struck=1;e.state='rout';e.tgt=null;e.tx=null;S.loss[e.side]+=e.men*.6;say(e.n+(e.s.fort?' is silenced!':why==='boarded'?' is boarded and taken!':' strikes her colours!'),e.side);hk.float(e.x,e.y,e.s.fort?'Silenced':why==='boarded'?'Boarded!':'Colours struck','#ffd27a');hk.event('rout',e)}
function broadside(u,e,d,side){const nL=u.piv?u.L:Math.ceil(u.L/2),nC=u.piv?u.C:Math.ceil(u.C/2);
 const hL=clamp(1.15-d/700,.15,1),hC=d<280?clamp(1.35-d/260,.2,1.2):0,crew=clamp(u.men/u.max*1.4,.3,1);
 let dmg=(nL*(u.s.fort?clamp(1.2-d/900,.3,1):hL)+nC*2.4*hC)*rr(.7,1.3)*crew*(SC.night?.8:1)*u.dm*.45*(e.s.fort?.6:1);if(dmg<=.05)return false;
 const rel=Math.abs(adiff(Math.atan2(u.y-e.y,u.x-e.x),e.a));if(!e.s.fort&&(rel<.4||rel>PI-.4)){dmg*=1.8;if(e.flT<=0){e.flT=4;hk.float(e.x,e.y,'Raking fire!','#ffb3a0')}}
 e.hull=Math.max(0,e.hull-dmg);const cas=Math.min(e.men,dmg*.55);e.men-=cas;S.loss[e.side]+=cas;u.kills+=cas;e.hitSide=Math.sign(adiff(Math.atan2(u.y-e.y,u.x-e.x),e.a))||1;{const K=S.kc||(S.kc={gb:{},us:{}});K[e.side].broadside=(K[e.side].broadside||0)+cas;const b=u.kb||(u.kb={});b.broadside=(b.broadside||0)+cas}e.rig=Math.max(0,e.rig-dmg*(nL>nC?.5:.25)*(100/e.hmax)*1.6);e.hitT=0;
 e.mo=e.hull/e.hmax*80;e.fat=1-e.rig/100;u.lastFire=S.clock;u.lastSide=side;hk.fire(u,e,2);
 if(e.hull<e.hmax*.12||e.men<e.max*.2)strike(e);return true}
/* ---------------- sailors: every hand on deck, and boarding fought man to man ---------------- */
function crewInit(u){if(!u.s.ship||u.s.fort){u.sal=null;return}const n=Math.round(u.men),L=u.len||40,B=(u.hw||5)*2;u.sal=[];let sd=u.id*97+13;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let i=0;i<n;i++){const gun=i<n*.55,lx=(R()-.5)*L*.8,ly=gun?(i%2?1:-1)*B*(.3+R()*.12):(R()-.5)*B*.5;u.sal.push({lx,ly,hx:lx,hy:ly,on:null,foe:null,dead:0})}}
function crewSync(u){/* the crew list follows the ship's losses; the men on the side that was hit fall first */if(!u.sal)return;const want=Math.max(0,Math.ceil(u.men-.001));
 while(u.sal.length>want){const side=u.hitSide||0;let k=0,best=-1e9;for(let i=0;i<u.sal.length;i++){const o=u.sal[i];if(o.on)continue;const sc=side*o.ly+Math.random()*4;if(sc>best){best=sc;k=i}}const o=u.sal[k];
  const w=shipW(u,o.lx,o.ly);hk.event('sailor',{x:w[0],y:w[1],a:u.a,u});u.sal[k]=u.sal[u.sal.length-1];u.sal.pop()}}
function shipW(u,lx,ly){const c=Math.cos(u.a),sn=Math.sin(u.a);return[u.x+lx*c-ly*sn,u.y+lx*sn+ly*c]}
function boardStep(dt){/* boarders cross to the enemy deck, pair off, and fight until one crew gives way */S.boards=S.boards||[];
 for(const B of S.boards.slice()){const a=B.a,b=B.b;if(a.gone||b.gone||b.struck||a.struck){end(B,null);continue}a.vel=0;b.vel=0;
  const bd=a.sal.filter(o=>o.on===b),df=b.sal.filter(o=>!o.on);
  for(const o of bd){/* each boarder finds a defender and closes on him */if(!o.foe||o.foe.dead||!b.sal.includes(o.foe))o.foe=df.length?df[Math.random()*df.length|0]:null;const f=o.foe;if(!f)continue;
   o.lx+=(f.lx-1.2-o.lx)*Math.min(1,dt*1.5);o.ly+=(f.ly-o.ly)*Math.min(1,dt*1.5);f.foe=o;
   const pa=.11*dt*(a.vet?1+.1*a.vet:1)*(a.s.marines||1),pd=.10*dt*(b.vet?1+.1*b.vet:1)*(b.s.marines||1);
   if(Math.random()<pa){f.dead=1;b.men=Math.max(0,b.men-1);S.loss[b.side]+=1;a.kills+=1;tally(b,a);b.hitSide=0}
   else if(Math.random()<pd){o.dead=1;a.men=Math.max(0,a.men-1);S.loss[a.side]+=1;b.kills+=1;tally(a,b)}}
  for(const sh of[a,b]){for(let i=sh.sal.length-1;i>=0;i--)if(sh.sal[i].dead){const o=sh.sal[i],w=shipW(o.on||sh,o.lx,o.ly);hk.event('sailor',{x:w[0],y:w[1],a:sh.a,u:sh});sh.sal.splice(i,1)}}
  const left=a.sal.filter(o=>o.on===b).length;b.mo-=dt*1.2;
  if(b.men<=Math.max(3,B.n0b*.15)||b.mo<15){strike(b,'boarded');end(B,'won')}else if(left<B.k*.25||a.men<B.n0a*.3){end(B,'repulsed')}}
 function end(B,how){S.boards=S.boards.filter(x=>x!==B);for(const o of(B.a.sal||[])){if(o.on===B.b){o.on=null;o.lx=o.hx;o.ly=o.hy}o.foe=null}for(const o of(B.b.sal||[]))o.foe=null;B.a.board=0;B.a.boardCD=S.clock+40;
  if(how==='repulsed'){say(`${B.b.n} beat off the boarders from ${B.a.n}!`,B.b.side);hk.float(B.b.x,B.b.y,'Boarders repulsed!','#ffd27a')}}}
function tally(t,src){const K=S.kc||(S.kc={gb:{},us:{}});K[t.side].boarding=(K[t.side].boarding||0)+1;const b=src.kb||(src.kb={});b.boarding=(b.boarding||0)+1}
function startBoard(a,b){/* grapples thrown: the boarding party crosses */if(!a.sal||!b.sal||S.boards&&S.boards.some(B=>B.a===a||B.b===b||B.a===b))return;const k=Math.max(4,Math.round(a.sal.length*.6));
 const L=b.len||40,Bm=(b.hw||5)*2,side=Math.sign(adiff(Math.atan2(a.y-b.y,a.x-b.x),b.a))||1;let n=0;for(const o of a.sal){if(n>=k)break;o.on=b;o.lx=(Math.random()-.5)*L*.7;o.ly=side*Bm*(.25+Math.random()*.2);n++}
 S.boards=S.boards||[];S.boards.push({a,b,k,n0a:a.men,n0b:b.men,t0:S.clock});say(`${a.n} grapple and board ${b.n}!`,a.side);hk.float(b.x,b.y,'Boarders away!','#ffd27a')}
function shipUpd(u,dt){
 if(u.flT>0)u.flT-=dt;
 if(u.struck){u.vel*=1-.3*dt;u.x+=Math.cos(S.wind)*4*dt;u.y+=Math.sin(S.wind)*4*dt;u.x=clamp(u.x,30,W-30);u.y=clamp(u.y,30,H-30);return}
 if(u.tgt&&!live(u.tgt))u.tgt=null;let des=u.a;
 if(u.s.fort){u.vel=0;u.state='idle';u.tgt=null;u.tx=null}else{
 if(u.tgt){const e=u.tgt,d=Math.hypot(e.x-u.x,e.y-u.y),b=Math.atan2(e.y-u.y,e.x-u.x),pr=u.board?0:u.C>u.L?190:430;
  if(u.board||d>pr*1.25)des=b;else{const p1=b+PI/2,p2=b-PI/2;des=Math.abs(adiff(p1,u.a))<Math.abs(adiff(p2,u.a))?p1:p2;if(d<pr*.6)des+=adiff(des,b)>0?.35:-.35}}
 else if(u.tx!=null){if(Math.hypot(u.tx-u.x,u.ty-u.y)<35)u.tx=null;else des=Math.atan2(u.ty-u.y,u.tx-u.x)}
 const sl=h=>u.steam?h:sailable(h);des=sl(des);
 for(let k=0;k<8;k++){const px=u.x+Math.cos(des)*110,py=u.y+Math.sin(des)*110;if(water(px,py)&&px>70&&py>70&&px<W-70&&py<H-70)break;des=sl(des+.45)}
 const vmax=u.s.sp*u.spf*(u.steam?.85:sailF(u.a))*u.sail*(.35+.65*u.rig/100);u.vel+=(vmax-u.vel)*Math.min(1,.22*dt);
 turn(u,des,u.turnR*(.3+.7*Math.min(1,u.vel/(u.s.sp*.4+1))),dt);
 const nx=u.x+Math.cos(u.a)*u.vel*dt,ny=u.y+Math.sin(u.a)*u.vel*dt;if(water(nx,ny)){u.x=nx;u.y=ny}else u.vel*=.4;
 u.x=clamp(u.x,30,W-30);u.y=clamp(u.y,30,H-30);u.state=u.vel>3?'move':'idle';}
 u.rlP-=dt;u.rlS-=dt;
 for(const side of u.piv?[1]:[1,-1]){if((side>0?u.rlS:u.rlP)>0)continue;let best=null,bd=1e9;
  for(const e of S.units){if(e.gone||e.side===u.side||e.struck)continue;const d=Math.hypot(e.x-u.x,e.y-u.y);if(d>(u.s.fort?820:700)||u.s.fort&&e.s.fort)continue;const rel=adiff(Math.atan2(e.y-u.y,e.x-u.x),u.a);
   if(!u.piv&&Math.abs(adiff(rel,side*PI/2))>.75)continue;const sc=d-(u.tgt===e?200:0);if(sc<bd){bd=sc;best=e}}
  if(best&&broadside(u,best,Math.hypot(best.x-u.x,best.y-u.y),side)){const r=15*rr(.9,1.1)*(1+.4*(1-u.men/u.max));if(side>0)u.rlS=r;else u.rlP=r}}
 if(!u.s.fort&&u.board&&!(u.boardCD>S.clock))for(const e of S.units)if(!e.gone&&!e.struck&&!e.s.fort&&e.side!==u.side&&Math.hypot(e.x-u.x,e.y-u.y)<34){startBoard(u,e);break}
 if(u.sal)crewSync(u)}
function navalAI(me){if(S.aiv&&S.aiv[me]==='old')return navalAIOld(me);return navalAINew(me)}
function navalAINew(me){/* concentrate on the weakest enemy, rake when we can, save a wrecked ship before she is taken */
 const foes=S.units.filter(e=>live(e)&&e.side!==me&&!e.struck&&!e.s.fort);if(!foes.length)return;
 const mine=S.units.filter(u=>u.side===me&&live(u)&&!u.struck&&!u.s.fort),cnt=new Map();for(const u of mine)if(u.tgt)cnt.set(u.tgt,(cnt.get(u.tgt)||0)+1);
 const pw=u=>(u.L+u.C*1.4)*(u.hull/u.hmax)*(u.men/u.max);const myP=mine.reduce((a,u)=>a+pw(u),0),foeP=foes.reduce((a,u)=>a+pw(u),0);
 for(const u of mine){
  /* a ship near striking runs downwind out of the fight if the battle is going badly */
  if(u.hull<u.hmax*.3&&myP<foeP*.9&&!u.board){const near=foes.reduce((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)<Math.hypot(b.x-u.x,b.y-u.y)?a:b);if(Math.hypot(near.x-u.x,near.y-u.y)<600){u.tgt=null;const aw=Math.atan2(u.y-near.y,u.x-near.x);u.tx=clamp(u.x+Math.cos(aw)*500,80,W-80);u.ty=clamp(u.y+Math.sin(aw)*500,80,H-80);u.sail=1;continue}}
  let b=null,bs=1e9;for(const e of foes){const d=Math.hypot(e.x-u.x,e.y-u.y);let sc=d-(1-e.hull/e.hmax)*500-(1-e.rig/100)*150;const n=cnt.get(e)||0;if(e!==u.tgt)sc+=n>=3?300:n>=1?-120:0;
   const rel=Math.abs(adiff(Math.atan2(u.y-e.y,u.x-e.x),e.a));if(rel<.6||rel>PI-.6)sc-=150;/* she shows us her bow or stern */
   if(u.C>u.L&&e.L>e.C*1.5)sc+=d>500?150:-80;sc-=e.s===T.ship?60:0;if(sc<bs){bs=sc;b=e}}
  if(b!==u.tgt){if(u.tgt)cnt.set(u.tgt,(cnt.get(u.tgt)||1)-1);cnt.set(b,(cnt.get(b)||0)+1);u.tgt=b}
  const d=Math.hypot(b.x-u.x,b.y-u.y);u.tx=null;
  u.sail=d>950?1:u.C>u.L?(d>300?.9:.6):(d<330?.75:.6);
  const crewEdge=u.men>b.men*1.9&&(b.hull<b.hmax*.55||b.rig<45);u.board=crewEdge?1:0}}
function navalAIOld(me){const foes=S.units.filter(e=>live(e)&&e.side!==me&&!e.s.fort);if(!foes.length)return;
 for(const u of S.units){if(u.side!==me||!live(u)||u.s.fort)continue;
  if(!u.tgt||!live(u.tgt)){let b=null,bs=1e9;for(const e of foes){const sc=Math.hypot(e.x-u.x,e.y-u.y)-(1-e.hull/e.hmax)*400;if(sc<bs){bs=sc;b=e}}u.tgt=b}
  u.sail=Math.hypot(u.tgt.x-u.x,u.tgt.y-u.y)>950?1:.55;u.board=u.men>u.tgt.men*2.2&&u.tgt.hull<u.tgt.hmax*.5?1:0}}

/* ---------------- step ---------------- */
function step(dt){
 S.clock+=dt;
 S.smT=(S.smT||0)+dt;if(S.smT>=1){smokeStep(S.smT);S.smT=0}
 for(const w of S.works)if(w.t==='bridge'&&w.ready&&S.clock>=w.ready){w.ready=0;markWork(w);buildPaths();S.wlV=(S.wlV||0)+1;say('The pontoon bridge is open.',w.side);hk.float((w.x0+w.x1)/2,(w.y0+w.y1)/2,'Bridge open','#c8f0b0')}
 for(const u of S.units)if(u.pend&&S.clock>=u.arr){u.pend=0;u.gone=0;u.mo=Math.min(u.mob,u.mo+5);say(verb(u.n,' arrive',' arrives')+' on the field!',u.side);hk.float(u.x,u.y,'Reinforcements!','#c8f0b0')}
 towerStep(dt);fireStep(dt);
 const lv=S.units.filter(u=>!u.gone);
 if(naval()){for(const u of lv)shipUpd(u,dt);boardStep(dt)}
 else{
  for(const u of lv){u.cont=[];u.hitT+=dt;u.rl=Math.max(0,u.rl-dt);u.chgT=Math.max(0,u.chgT-dt)}
  for(let i=0;i<lv.length;i++)for(let j=i+1;j<lv.length;j++){const a=lv[i],b=lv[j];if(Math.abs(a.x-b.x)>320||Math.abs(a.y-b.y)>320||!contact(a,b))continue;
   if(a.side!==b.side){a.cont.push(b);b.cont.push(a);a.seen[b.side]=b.seen[a.side]=S.clock}
   else if(a.state!=='rout'&&b.state!=='rout'&&!a.garIn&&!b.garIn){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,p=14*dt;if(!water(b.x+dx/d*p,b.y+dy/d*p)){b.x+=dx/d*p;b.y+=dy/d*p}if(!water(a.x-dx/d*p,a.y-dy/d*p)){a.x-=dx/d*p;a.y-=dy/d*p}}}
  for(const u of lv)if(!u.gone)upd(u,dt);
  for(const u of lv)if(!u.gone&&u.s.eng)sapMine(u,dt);
  S.pathB=0;for(const u of lv)if(!u.gone)solStep(u,dt);solSep(lv);
  S.visT-=dt;if(S.visT<=0){S.visT=.5;updVis()}}
 S.recT-=dt;if(S.recT<=0){S.recT=1;rec()}
 objStep(dt);
 if(S.phase==='battle'){const al=sd=>S.units.some(u=>u.side===sd&&!u.s.gen&&!u.s.fort&&(live(u)||u.pend));
  let end=!(al('gb')&&al('us')),w=al('gb')?'gb':al('us')?'us':null;if(!end&&S.objWin){end=true;w=S.objWin}
  if(!end&&S.clock>2700){end=true;const fg=S.loss.gb/S.tot.gb,fu=S.loss.us/S.tot.us;w=Math.abs(fg-fu)<.03&&SC.attacker?opp(SC.attacker):fg<fu?'gb':'us';say('Darkness ends a drawn-out fight. The side that lost fewer men holds the field.',w)}
  if(end){S.phase='over';S.winner=w;rec(true);hk.end(w)}}}
const STC={idle:0,move:1,melee:2,rout:3};
function recSol(){/* every man's place, packed small: per unit a count, then x, y and facing */let n=0;for(const u of S.units)n+=1+(u.sol&&!u.gone?u.sol.length*3:0);const a=new Int16Array(n);let k=0;
 for(const u of S.units){const A=u.sol&&!u.gone?u.sol:[];a[k++]=A.length;for(const o of A){a[k++]=clamp(Math.round(o.x*4),-32767,32767);a[k++]=clamp(Math.round(o.y*4),-32767,32767);a[k++]=Math.round(((o.a%(2*PI))+2*PI)%(2*PI)*1000)}}return a}
function rec(force){if(S.phase!=='battle'&&!force)return;S.recN=(S.recN||0)+1;const sp=(S.recN%2===0||force)&&!naval()?recSol():null;const f=new Float32Array(S.units.length*12);S.units.forEach((u,i)=>f.set([u.x,u.y,u.a,u.men,STC[u.state]||0,u.sq,u.sk,u.gone,u.garIn,u.mo,u.hw,u.hd],i*12));S.rf.push({t:S.clock,f,sp});
 if(S.rf.length%5===1||force){const m=sd=>S.units.filter(u=>u.side===sd&&live(u)).reduce((a,u)=>a+u.men,0);S.tl.push({t:S.clock,gb:m('gb'),us:m('us')})}}

/* ---------------- land AI ---------------- */
function aiSide(me){if(S.aiv&&S.aiv[me]==='old')return aiSideOld(me);return aiSideNew(me)}
function aiSideOld(me){
 const foes=S.units.filter(e=>live(e)&&e.side!==me&&vis(e,me));
 const mine=S.units.filter(u=>live(u)&&u.side===me),them=opp(me);
 const ml=S.loss[me]/S.tot[me],tl=S.loss[them]/S.tot[them];
 const att=SC.attacker===me||S.clock>SC.defendUntil||(tl>.35&&tl>ml+.12);
 const back=EDGE[SC.edge[me]];
 const inf=mine.filter(u=>u.s.inf);
 const gen=mine.find(u=>u.s.gen);
 if(!foes.length){if(att){const all=S.units.filter(e=>live(e)&&e.side!==me);if(!all.length)return;const cx=all.reduce((a,e)=>a+e.x,0)/all.length,cy=all.reduce((a,e)=>a+e.y,0)/all.length;
   for(const u of mine){if(u.s.gun||u.s.gen||u.garIn||u.tx!=null||u.res)continue;const d=Math.hypot(cx-u.x,cy-u.y);go(u,u.x+(cx-u.x)/d*Math.min(300,d),u.y+(cy-u.y)/d*Math.min(300,d),{keep:1})}}return}
 const prog=u=>{let m=1e9;for(const e of foes)m=Math.min(m,dTo(u.x,u.y,e));return m};
 const avgP=inf.length?inf.reduce((a,u)=>a+prog(u),0)/inf.length:0;
 const cavF=foes.filter(e=>e.s.horse&&!e.s.gen);
 const anyRout=S.units.some(f=>f.side===me&&!f.gone&&f.state==='rout');
 for(const u of mine){
  const s=u.s;if(u.state==='melee'||u.chg||u.busy>0)continue;
  if(u.ret>0){u.ret-=.8;if(u.tx!=null)continue}
  const near=prog(u);if(u.home==null)u.home=[u.x,u.y];const lo=!att&&near<480,lat=att||lo;
  if(u.garIn){if(near>600&&att&&!SC.holdHouses)leaveHouse(u);else continue}
  if(!att&&!lo&&!s.gen&&!s.gun&&Math.hypot(u.x-u.home[0],u.y-u.home[1])>320&&u.tx==null){go(u,u.home[0],u.home[1],{keep:1});continue}
  if(s.inf){const cn=c=>Math.hypot(c.x-u.x,c.y-u.y);
   const threat=cavF.some(c=>c.chg===u||(cn(c)<250&&c.state==='move'));
   if(threat&&!u.sq&&u.sqT<=0&&u.mo>25){setSq(u,true);continue}
   if((u.sq||u.sqT>0)&&!cavF.some(c=>cn(c)<420))setSq(u,false);
   if(u.sq||u.sqT>0)continue;
   const close=foes.some(e=>!e.s.gun&&dTo(u.x,u.y,e)<320);
   if(!u.sk&&!close&&S.clock-u.gunHit<6&&!cavF.some(c=>cn(c)<500)){setSk(u,true);continue}
   if(u.sk&&(foes.some(e=>!e.s.gun&&dTo(u.x,u.y,e)<230)||cavF.some(c=>cn(c)<380))){setSk(u,false);continue}}
  if(s.gun){if(att&&S.clock>60&&!foes.some(e=>dTo(u.x,u.y,e)<rngOf(u))){const e=foes.reduce((a,b)=>dTo(u.x,u.y,a)<dTo(u.x,u.y,b)?a:b);u.tgt=e;approach(u,e,rngOf(u)*.85)}continue}
  if(s.gen){if(foes.some(e=>Math.hypot(e.x-u.x,e.y-u.y)<250)){go(u,u.x+back[0]*300,u.y+back[1]*300,{run:1});continue}if(!inf.length)continue;
   const rt=S.units.find(f=>f.side===me&&!f.gone&&f.state==='rout'&&Math.hypot(f.x-u.x,f.y-u.y)<500&&!foes.some(e=>Math.hypot(e.x-f.x,e.y-f.y)<200));
   let tx,ty;if(rt){tx=rt.x;ty=rt.y}else{const cx=inf.reduce((a,v)=>a+v.x,0)/inf.length,cy=inf.reduce((a,v)=>a+v.y,0)/inf.length;tx=cx+back[0]*280;ty=cy+back[1]*280}
   if(foes.some(e=>Math.hypot(e.x-tx,e.y-ty)<220)){tx+=back[0]*200;ty+=back[1]*200}
   if(Math.hypot(u.x-tx,u.y-ty)>100)go(u,tx,ty,{keep:1});continue}
  if(u.mo<28&&u.men<u.max*.5&&near<260&&!s.horse){go(u,u.x+back[0]*260,u.y+back[1]*260,{run:1});u.ret=12;u.tgt=null;continue}
  let best=null,bd=1e9;
  for(const e of foes){let d=dTo(u.x,u.y,e);if(e.mo<35)d-=150;if(!s.horse)for(const o of mine)if(o!==u&&o.tgt===e&&o.s.inf)d+=110;
   if(s.horse){if(e.sq||e.sqT>0||e.garIn)d+=2000;if(e.s.gun||e.state==='melee')d-=250;if(loose(e)&&!e.s.horse&&code(e.x,e.y)===0)d-=120;if(BEHIND(code(e.x,e.y)))d+=600}
   if(d<bd){bd=d;best=e}}
  if(!best)continue;
  const d=dTo(u.x,u.y,best),weak=best.mo<40||best.state==='melee'||best.s.gun;
  if(u.ammo<1&&s.ammo){if(weak&&d<220&&u.fat<.7)charge(u,best);else if(gen&&Math.hypot(gen.x-u.x,gen.y-u.y)>200){go(u,gen.x,gen.y,{keep:1});u.ret=10}continue}
  if(u.res){if(!(anyRout||S.clock>300||foes.some(e=>e.mo<35&&Math.hypot(e.x-u.x,e.y-u.y)<600))){const a=Math.atan2(best.y-u.y,best.x-u.x);if(Math.abs(adiff(a,u.a))>.5&&formed(u))u.ta=a;continue}u.res=0;say(verb(u.n,' are',' is')+' committed from reserve',me)}
  if(s.horse){if(u.fat>.6){u.tx=null;continue}
   const g_=att?(S.clock>50&&(weak||S.clock>150)):(d<450&&weak);
   if(!g_||best.sq||best.sqT>0||best.garIn)continue;
   if(formed(best)&&best.state!=='melee'){const l=loc(best,u.x,u.y)[1],sd=l>=0?1:-1,[fx,fy]=toW(best,-best.hd-40,sd*(best.hw+110));
    if(Math.hypot(u.x-fx,u.y-fy)<80||Math.abs(adiff(Math.atan2(u.y-best.y,u.x-best.x),best.a))>1.3)charge(u,best);else go(u,fx,fy,{keep:1})}
   else charge(u,best);continue}
  u.tgt=best;
  if(SC.ambush===me&&!att&&S.clock<SC.ambushT&&d>rngOf(u)*.7&&(s.woods||s.light)){u.tx=null;continue}
  if(s.woods||s.light){if(s.woods&&weak&&d<300&&u.mo>45&&u.fat<.6){charge(u,best);continue}
   if(lat||d<rngOf(u)+300){if(d>rngOf(u)*.95)approach(u,best,rngOf(u)*.8);else u.tx=null}continue}
  if(best.mo<(S.wx==='rain'&&u.s.ammo?42:22)&&d<(S.wx==='rain'&&u.s.ammo?230:140)&&u.mo>50&&u.fat<.6){charge(u,best);continue}
  const ang=Math.atan2(best.y-u.y,best.x-u.x);
  if(d<=rngOf(u)*.95){u.tx=null;u.path=null;if(Math.abs(adiff(ang,u.a))>.45&&!u.sk)u.ta=ang;continue}
  if(att){if(prog(u)<avgP-140&&d>rngOf(u)*1.3){u.tx=null;continue}approach(u,best,rngOf(u)*.8)}
  else if(lo&&d<rngOf(u)+200&&!BEHIND(code(u.x,u.y)))approach(u,best,rngOf(u)*.8)
  else if(d<rngOf(u)+260&&Math.abs(adiff(ang,u.a))>.45&&!u.sk)u.ta=ang}}
/* ---------------- land AI v2: a commander who picks ground, concentrates, flanks and keeps a reserve ---------------- */
const strU=u=>u.men*Math.max(.2,u.mo/100)*(u.s.gun?2.2:u.s.horse?1.2:1)*(u.dm||1);
function cmdUpdate(me,mine,known,allE){S.cmd=S.cmd||{};let c=S.cmd[me];if(!c)c=S.cmd[me]={t:-99,lineT:-99};if(S.clock-c.t<2.5&&c.cm)return c;c.t=S.clock;
 const them=opp(me),ml=S.loss[me]/S.tot[me],tl=S.loss[them]/S.tot[them];
 const ms=mine.reduce((a,u)=>a+strU(u),0),fs=known.reduce((a,u)=>a+strU(u),0);/* the general knows roughly what army he faces from before the battle: a lone company in sight does not make the enemy weak */const fa=allE?allE.filter(u=>!u.s.gen).reduce((a,u)=>a+strU(u),0):fs;c.ratio=ms/Math.max(1,Math.max(fs,fa*.85));
 const cen=a=>a.length?[a.reduce((s,u)=>s+u.x,0)/a.length,a.reduce((s,u)=>s+u.y,0)/a.length]:null;
 c.cm=cen(mine.filter(u=>u.s.inf&&!u.s.gen&&!u.res))||cen(mine.filter(u=>u.s.inf&&!u.s.gen))||cen(mine);/* the reserve stays back by design, so the line does not wait for it */c.cf=cen(known);if(!c.cm||!c.cf)return c;
 const vx=c.cf[0]-c.cm[0],vy=c.cf[1]-c.cm[1],vl=Math.hypot(vx,vy)||1;c.v=[vx/vl,vy/vl];c.p=[-c.v[1],c.v[0]];c.dist=vl;
 c.att=SC.attacker===me||S.clock>SC.defendUntil||(tl>.35&&tl>ml+.12)||(c.ratio>1.8&&S.clock>150);
 c.hold=SC.attacker===me&&c.ratio<.5&&ml>.3;if(c.hold)c.att=false;
 /* which part of the enemy line is weakest: that is where the main effort goes */
 const lat=e=>(e.x-c.cf[0])*c.p[0]+(e.y-c.cf[1])*c.p[1];const sec=[0,0,0];let lo=1e9,hi=-1e9;for(const e of known){const l=lat(e);lo=Math.min(lo,l);hi=Math.max(hi,l)}
 const span=Math.max(1,hi-lo),si=e=>clamp(Math.floor((lat(e)-lo)/span*3),0,2);for(const e of known)sec[si(e)]+=strU(e);
 let f=1;if(sec[0]<sec[1]*.8&&sec[0]<=sec[2])f=0;else if(sec[2]<sec[1]*.8&&sec[2]<sec[0])f=2;c.focus=f;c.si=si;c.lat=lat;c.lo=lo;c.hi=hi;
 return c}
function pickLine(me,c,line,guns,ctr){/* defending: choose the best ground for the line, facing where the enemy actually is */
 const hm=ctr||[line.reduce((a,u)=>a+(u.home?u.home[0]:u.x),0)/line.length,line.reduce((a,u)=>a+(u.home?u.home[1]:u.y),0)/line.length];
 const widths=line.map(u=>Math.max(60,u.hw*2+30)),tot=widths.reduce((a,b)=>a+b,0);let best=null,bs=-1e9;
 for(const fw of[-160,0,160,320])for(const sw of[-240,0,240]){const cx=hm[0]+c.v[0]*fw+c.p[0]*sw,cy=hm[1]+c.v[1]*fw+c.p[1]*sw;let sc=0,pos=-tot/2,ok=true;const slots=[];
  for(const w of widths){const o=pos+w/2;pos+=w;const x=cx+c.p[0]*o,y=cy+c.p[1]*o;if(x<40||y<40||x>W-40||y>H-40||water(x,y)){ok=false;break}const k=code(x,y);sc+=hgt(x,y)*1.2+(BEHIND(k)?14:k===6?10:k===1?4:k===2||k===10?-10:0);slots.push([x,y])}
  if(!ok)continue;const ahead=[cx+c.v[0]*160,cy+c.v[1]*160];if(!water(...ahead))sc+=Math.max(0,hgt(cx,cy)-hgt(...ahead))*2;sc-=Math.hypot(fw,sw)*.02*line.length;
  if(sc>bs){bs=sc;best={slots,cx,cy}}}
 if(!best)return;const order=line.slice().sort((a,b)=>c.lat(a)-c.lat(b));const sl=best.slots;const fa=Math.atan2(c.v[1],c.v[0]);
 order.forEach((u,i)=>{u.home=sl[i];u.homeA=fa});
 guns.forEach((g,i)=>{let gb=null,gs=-1e9;for(let k=-2;k<=2;k++){const x=best.cx-c.v[0]*70+c.p[0]*(k*90+i*60),y=best.cy-c.v[1]*70+c.p[1]*(k*90+i*60);if(water(x,y))continue;const s=hgt(x,y)-Math.abs(k)*1.5;if(s>gs){gs=s;gb=[x,y]}}if(gb){g.home=gb;g.homeA=fa}})}
function inPoly(x,y,P){let o=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)o=!o}return o}
function polyRad(P,cx,cy,a){/* how far the wall is from the middle, in a given direction */const dx=Math.cos(a),dy=Math.sin(a);let best=0;for(let i=0;i<P.length;i++){const A=P[i],B=P[(i+1)%P.length],ex=B[0]-A[0],ey=B[1]-A[1],den=dx*ey-dy*ex;if(Math.abs(den)<1e-9)continue;
 const t=((A[0]-cx)*ey-(A[1]-cy)*ex)/den,s=((A[0]-cx)*dy-(A[1]-cy)*dx)/den;if(t>0&&s>=0&&s<=1&&t>best)best=t}return best||SC.fortR||150}
function fortAI(me,mine,foes){/* storming a fort, or holding one */
 if(!S.wl||!S.wl.length||!SC.wallSide||!SC.fortC)return null;if(!S.units.some(e=>e.side===SC.wallSide&&live(e)&&!e.s.gen))return null;const done=new Set(),[cx,cy]=SC.fortC,R0=SC.fortR||150;
 const mid=w=>[(w.x0+w.x1)/2,(w.y0+w.y1)/2],br=S.wl.filter(w=>w.br),inside=(x,y)=>SC.fortIn?inPoly(x,y,SC.fortIn):Math.hypot(x-cx,y-cy)<R0*.85,rAt=(x,y)=>SC.fortIn?polyRad(SC.fortIn,cx,cy,Math.atan2(y-cy,x-cx)):R0;
 S.fortW=S.fortW||{};
 if(me!==SC.wallSide){for(const e of mine.filter(u=>u.s.eng&&live(u)&&!u.chg&&u.state!=='melee')){if(e.tx!=null||e.mineT>0)continue;let w=null,wd=1e9;for(const q of S.wl){if(q.br)continue;const d=segD(e.x,e.y,[q.x0,q.y0],[q.x1,q.y1]);if(d<wd){wd=d;w=q}}if(!w||wd<48)continue;
   const mx=(w.x0+w.x1)/2,my=(w.y0+w.y1)/2,a=Math.atan2(e.y-my,e.x-mx);go(e,mx+Math.cos(a)*30,my+Math.sin(a)*30,{})}
  if(S.wl.some(w=>w.br)&&!foes.some(e=>!e.s.gen&&live(e)&&inside(e.x,e.y)))return null;/* the garrison has left the fort: fight them in the open */
  const guns=mine.filter(u=>u.s.gun&&!u.s.gat),gc=guns.length?[guns.reduce((a,u)=>a+u.x,0)/guns.length,guns.reduce((a,u)=>a+u.y,0)/guns.length]:[cx,cy+R0*3];
  let wi=S.fortW[me];if(wi==null||S.wl[wi].br){let bd=1e9;S.wl.forEach((w,i)=>{if(w.br||w.gate)return;const[mx,my]=mid(w);let d=Math.hypot(mx-gc[0],my-gc[1]);if(br.some(b=>Math.hypot(mid(b)[0]-mx,mid(b)[1]-my)<70))d-=120;if(d<bd){bd=d;wi=i}});S.fortW[me]=wi}
  const tw=wi!=null?S.wl[wi]:null;
  for(const g of guns){if(!tw||foes.some(e=>!e.s.gun&&e.s.close&&dTo(g.x,g.y,e)<200))continue;g.wallT=wi;g.tgt=null;const[mx,my]=mid(tw),d=Math.hypot(mx-g.x,my-g.y);
   if(d>rngOf(g)*.85){const k=rngOf(g)*.75/d;let px=mx+(g.x-mx)*k,py=my+(g.y-my)*k;if(water(px,py)){px=g.x;py=g.y}go(g,px,py,{keep:1})}else g.tx=null;done.add(g)}
  const open=br.length>0||S.clock>(guns.length?720:200);
  const tgtP=br.length?br.map(mid):S.wl.filter(w=>w.gate&&!w.br).map(mid);
  S.fortA=S.fortA||{};let A=S.fortA[me];if(open&&!A)A=S.fortA[me]={ph:'form',t0:S.clock};
  const stormers=mine.filter(u=>!u.s.gun&&!u.s.gen&&!u.s.light&&!u.s.woods&&!(u.s.horse&&!br.length)&&!inside(u.x,u.y)&&u.state!=='melee'&&!u.chg&&!foes.some(e=>dTo(u.x,u.y,e)<70));
  if(A&&A.ph==='form'){/* everyone to his place on a line out of musket shot, facing the point of attack */
   const sc0=stormers.length?[stormers.reduce((a,u)=>a+u.x,0)/stormers.length,stormers.reduce((a,u)=>a+u.y,0)/stormers.length]:[cx,cy+R0*3];
   const pp=(tgtP.length?tgtP:S.wl.filter(w=>!w.br).map(mid)).reduce((a,b)=>Math.hypot(a[0]-sc0[0],a[1]-sc0[1])<Math.hypot(b[0]-sc0[0],b[1]-sc0[1])?a:b,[cx,cy]);A.p=pp;
   const ang=Math.atan2(pp[1]-cy,pp[0]-cx),tx=-Math.sin(ang),ty=Math.cos(ang),n=stormers.length;let ready=0;
   stormers.sort((a,b)=>((a.x-cx)*tx+(a.y-cy)*ty)-((b.x-cx)*tx+(b.y-cy)*ty)).forEach((u,k)=>{const r=Math.hypot(pp[0]-cx,pp[1]-cy)+rngOf(u)+80,off=(k-(n-1)/2)*Math.max(60,u.hw*2+20);
    let px=cx+Math.cos(ang)*r+tx*off,py=cy+Math.sin(ang)*r+ty*off;if(water(px,py)){px=u.x;py=u.y}if(Math.hypot(u.x-px,u.y-py)<70){ready++;u.tx=null;u.ta=ang+PI}else go(u,px,py,{keep:1});if(u.sk)setSk(u,false);done.add(u)});
   if(!n||ready>=n*.75||S.clock-A.t0>90){A.ph='go';say('The storming parties go in together',me)}}
  for(const u of mine){if(u.s.gun||u.s.gen||u.state==='melee'||u.chg)continue;if(done.has(u))continue;
   const fight=foes.some(e=>dTo(u.x,u.y,e)<70);if(fight)continue;
   if(!open){if(u.s.light||u.s.woods)continue;const d=Math.hypot(u.x-cx,u.y-cy),safe=rAt(u.x,u.y)+Math.max(rngOf(u)+90,S.tw&&S.tw.some(q=>!q.dead&&q.own!==me&&q.k!=='wood')?370:0);
    if(d<safe){const k=safe/d;go(u,cx+(u.x-cx)*k,cy+(u.y-cy)*k,{keep:1})}else{u.tx=null;const a=Math.atan2(cy-u.y,cx-u.x);if(formed(u)&&Math.abs(adiff(a,u.a))>.4)u.ta=a}done.add(u);continue}
   if(u.s.horse){if(!br.length){done.add(u);continue}}
   const pts=tgtP.length?tgtP:S.wl.filter(w=>!w.br).map(mid);if(!pts.length)continue;const p=A&&A.p&&pts.some(q=>Math.hypot(q[0]-A.p[0],q[1]-A.p[1])<5)?A.p:pts.reduce((a,b)=>Math.hypot(a[0]-u.x,a[1]-u.y)<Math.hypot(b[0]-u.x,b[1]-u.y)?a:b);
   if(inside(u.x,u.y))continue;/* once through, the normal fighting takes over */
   const tx=p[0]+(cx-p[0])*.35,ty=p[1]+(cy-p[1])*.35;if(Math.hypot(u.x-tx,u.y-ty)<70)continue;if(u.sk)setSk(u,false);go(u,tx,ty,{keep:1});done.add(u)}}
 else{/* hold the walls: guns cover the approaches, the reserve plugs any breach */
  const inf=mine.filter(u=>u.s.inf&&!u.garIn);
  for(const b of br){const[mx,my]=mid(b),px=mx+(cx-mx)*.25,py=my+(cy-my)*.25;const n=inf.filter(u=>!done.has(u)).sort((p,q)=>Math.hypot(p.x-px,p.y-py)-Math.hypot(q.x-px,q.y-py)).slice(0,br.length>2?1:2);
   for(const u of n){if(Math.hypot(u.x-px,u.y-py)>30)go(u,px,py,{keep:1});else{u.tx=null;u.ta=Math.atan2(my-cy,mx-cx)}done.add(u)}}
  const breachIn=foes.some(e=>inside(e.x,e.y)),CB=/^camp_/.test(SC.id||'');
  /* when the enemy is in strength inside the walls, the garrison gives up the walls and falls back on the citadel or the square,
  putting men into the strong buildings there, and fights on from street to street */
  S.fb=S.fb||{};let FB=S.fb[me];
  if(CB&&!FB&&SC.fortIn){const inN=foes.filter(e=>!e.s.gen&&inside(e.x,e.y)).reduce((t,e)=>t+e.men,0),myN=mine.filter(u=>!u.s.gen).reduce((t,u)=>t+u.men,0);
   if(inN>Math.max(260,myN*.8)||(br.length&&S.tot[me]&&S.loss[me]>S.tot[me]*.55)){FB=S.fb[me]={t:S.clock};say(SC.inner?'The garrison falls back on the citadel!':'The garrison falls back from the walls into the streets!',me)}}
  if(FB){const RP=(SC.rally||[[cx,cy]]),big=SC.houses?SC.houses.map((h,i)=>[h,i]).filter(([h,i])=>(hK(h)===2||hK(h)===3||hK(h)===5)&&!ruined(i)&&!(S.burn&&S.burn[i]!=null)&&(S.hs[i]==null||S.units[S.hs[i]].side===me)&&Math.hypot(h[0]-cx,h[1]-cy)<420).sort((p,q)=>Math.hypot(p[0][0]-cx,p[0][1]-cy)-Math.hypot(q[0][0]-cx,q[0][1]-cy)):[];
   let k=0,gk=0;for(const u of mine){if(u.s.gen||done.has(u))continue;if(u.s.gun){const e=foes.filter(e=>dTo(u.x,u.y,e)<rngOf(u)).sort((a,b)=>dTo(u.x,u.y,a)-dTo(u.x,u.y,b))[0];if(e)u.tgt=e;done.add(u);continue}
    if(u.garIn||u.state==='melee'||u.chg||foes.some(e=>dTo(u.x,u.y,e)<55))continue;
    if(u.fbI==null){if(u.s.inf&&gk<Math.min(2,big.length)&&big[gk]&&(u.s.light||u.men<=110)){const hi=big[gk++][1];if(ordGarrison([u],hi)){u.fbI=-1;done.add(u);continue}}u.fbI=k++%RP.length}
    if(u.fbI<0){done.add(u);continue}const p=RP[u.fbI],jx=((u.id*37)%60)-30,jy=((u.id*53)%60)-30;
    if(Math.hypot(u.x-p[0]-jx,u.y-p[1]-jy)>45)go(u,p[0]+jx,p[1]+jy,{keep:1});else{u.tx=null;const e=foes.filter(e=>!e.s.gen).sort((a,b)=>dTo(u.x,u.y,a)-dTo(u.x,u.y,b))[0];if(e)u.ta=Math.atan2(e.y-u.y,e.x-u.x)}done.add(u)}
   return done}
  /* a sally: a company goes out by a gate against guns battering the walls that have no infantry close to guard them, and comes back */
  if(CB&&!breachIn){S.sl=S.sl||{};const SL=S.sl[me];
   if(SL){const u=S.units[SL.id],g=S.units[SL.g],over=!u||!live(u)||u.mo<45||!g||!live(g)||g.state==='rout'||S.clock-SL.t>75||foes.some(e=>e!==g&&e.s.close&&!e.s.gun&&!e.s.gen&&dTo(u.x,u.y,e)<130);
    if(over){delete S.sl[me];S.slCd=S.clock+150;if(u&&live(u)&&u.home){go(u,u.home[0],u.home[1],{keep:1});done.add(u)}}else{if(u.state!=='melee'&&!u.chg&&u.tgt!==g)ordAttack([u],g);done.add(u)}}
   else if(S.clock>(S.slCd||150)&&(S.slN||0)<2&&mine.reduce((t,u)=>t+(u.s.gen?0:u.men),0)>=.8*foes.reduce((t,u)=>t+(u.s.gen?0:u.men),0)){for(const g of foes.filter(e=>e.s.gun&&!e.s.gat&&e.state!=='rout')){if(foes.some(e=>!e.s.gun&&!e.s.gen&&e.s.close&&Math.hypot(e.x-g.x,e.y-g.y)<230))continue;
     const gate=S.wl.filter(w=>w.gate&&!w.br).map(mid).sort((p,q)=>Math.hypot(p[0]-g.x,p[1]-g.y)-Math.hypot(q[0]-g.x,q[1]-g.y))[0];if(!gate||Math.hypot(gate[0]-g.x,gate[1]-g.y)>560)continue;
     const u=mine.filter(v=>v.s.inf&&!v.s.gun&&!v.garIn&&v.state!=='melee'&&v.mo>60&&!done.has(v)&&!v.s.gen).sort((p,q)=>Math.hypot(p.x-gate[0],p.y-gate[1])-Math.hypot(q.x-gate[0],q.y-gate[1]))[0];
     if(!u||Math.hypot(u.x-gate[0],u.y-gate[1])>380)continue;S.sl[me]={id:u.id,g:g.id,t:S.clock};S.slN=(S.slN||0)+1;if(u.home==null)u.home=[u.x,u.y];ordAttack([u],g);done.add(u);say('The garrison sallies out against the guns!',me);break}}}
  for(const u of mine){if(done.has(u)||u.s.gen)continue;if(u.s.gun){const e=foes.filter(e=>dTo(u.x,u.y,e)<rngOf(u)).sort((a,b)=>dTo(u.x,u.y,a)-dTo(u.x,u.y,b))[0];if(e)u.tgt=e;u.tx=null;done.add(u);continue}
   if(breachIn&&foes.some(e=>inside(e.x,e.y)&&dTo(u.x,u.y,e)<400))continue;
   if(u.s.horse&&!breachIn){done.add(u);continue}
   if(u.home&&inside(u.home[0],u.home[1])&&Math.hypot(u.x-u.home[0],u.y-u.home[1])>40&&!foes.some(e=>dTo(u.x,u.y,e)<rngOf(u))){go(u,u.home[0],u.home[1],{keep:1});done.add(u);continue}
   if(inside(u.x,u.y)){u.tx=null;done.add(u)}}}
 return done}
function aiSideNew(me){
 const all=S.units.filter(e=>live(e)&&e.side!==me);const foes=all.filter(e=>vis(e,me));
 const mine=S.units.filter(u=>live(u)&&u.side===me),them=opp(me),back=EDGE[SC.edge[me]];
 const c=cmdUpdate(me,mine.filter(u=>!u.s.gen),foes.length?foes:all,all);
 const att=c.att,inf=mine.filter(u=>u.s.inf),gen=mine.find(u=>u.s.gen);
 const line=mine.filter(u=>u.s.inf&&u.s.close&&!u.s.light&&!u.garIn&&!u.res),guns=mine.filter(u=>u.s.gun);
 if(!att&&c.v&&line.length&&!(SC.wallSide===me)){/* re-form the line toward the threat as the enemy comes on */
  const thr=(foes.length?foes:[]).filter(e=>mine.some(u=>Math.hypot(e.x-u.x,e.y-u.y)<1000));let ctr=null;
  if(thr.length){const tx=thr.reduce((a,e)=>a+e.x,0)/thr.length,ty=thr.reduce((a,e)=>a+e.y,0)/thr.length,l=clamp((tx-c.cm[0])*c.p[0]+(ty-c.cm[1])*c.p[1],-500,500);ctr=[c.cm[0]+c.p[0]*l,c.cm[1]+c.p[1]*l]}
  const engaged=mine.some(u=>u.s.inf&&foes.some(e=>dTo(u.x,u.y,e)<rngOf(u)+40));
  if(!engaged&&(c.lineT<0||S.clock-c.lineT>(thr.length?14:40))){c.lineT=S.clock;pickLine(me,c,line,guns,ctr)}}
 const fortDone=fortAI(me,mine,foes);
 if(!foes.length){if(att&&c.cf){for(const u of mine){if(u.s.gun||u.s.gen||u.garIn||u.res||fortDone&&fortDone.has(u))continue;
   const tx=c.cf[0]+(c.focus-1)*c.p[0]*150,ty=c.cf[1]+(c.focus-1)*c.p[1]*150,d=Math.hypot(tx-u.x,ty-u.y);if(d<1)continue;
   /* march together: the line waits for its slowest units */
   const fwd=(u.x-c.cm[0])*c.v[0]+(u.y-c.cm[1])*c.v[1];if(!(S.X&&S.X.nomarch)&&u.s.inf&&!u.s.light&&fwd>120){u.tx=null;continue}
   go(u,u.x+(tx-u.x)/d*Math.min(300,d),u.y+(ty-u.y)/d*Math.min(300,d),{keep:1})}}
  else if(!att)for(const u of mine)if(u.home&&!u.garIn&&!u.s.gen&&Math.hypot(u.x-u.home[0],u.y-u.home[1])>40&&u.tx==null){go(u,u.home[0],u.home[1],{keep:1});if(u.homeA!=null)u.ta=u.homeA}
  return}
 const prog=u=>{let m=1e9;for(const e of foes)m=Math.min(m,dTo(u.x,u.y,e));return m};
 const avgP=inf.length?inf.reduce((a,u)=>a+prog(u),0)/inf.length:0;
 const cavF=foes.filter(e=>e.s.horse&&!e.s.gen);
 const anyRout=S.units.some(f=>f.side===me&&!f.gone&&f.state==='rout');
 const near=(x,y,r,side)=>S.units.filter(o=>live(o)&&(side?o.side===side:true)&&Math.hypot(o.x-x,o.y-y)<r).reduce((a,o)=>a+strU(o),0);
 const engagedAny=mine.some(o=>o.s.inf&&foes.some(e=>dTo(o.x,o.y,e)<rngOf(o)+30));
 const tgtN=new Map();for(const o of mine)if(o.tgt&&o.s.inf)tgtN.set(o.tgt,(tgtN.get(o.tgt)||0)+1);
 const guard=new Set();for(const g of(S.X&&S.X.noguard?[]:guns)){const th=foes.filter(e=>!e.s.gun&&(e.s.close||e.s.horse)&&dTo(g.x,g.y,e)<330&&e.state!=='rout').sort((a,b)=>dTo(g.x,g.y,a)-dTo(g.x,g.y,b))[0];if(!th)continue;
  if(mine.some(o=>o!==g&&o.s.inf&&!o.sk&&Math.hypot(o.x-g.x,o.y-g.y)<130))continue;
  const gd=inf.filter(o=>!guard.has(o)&&!o.garIn&&o.state!=='melee'&&!o.chg&&!(fortDone&&fortDone.has(o))&&!o.sk&&o.mo>40&&Math.hypot(o.x-g.x,o.y-g.y)<450&&!foes.some(e=>!e.s.gun&&e!==th&&dTo(o.x,o.y,e)<rngOf(o))).sort((a,b)=>Math.hypot(a.x-g.x,a.y-g.y)-Math.hypot(b.x-g.x,b.y-g.y))[0];
  if(!gd)continue;guard.add(gd);const a=Math.atan2(th.y-g.y,th.x-g.x);go(gd,g.x+Math.cos(a)*55,g.y+Math.sin(a)*55,{keep:1});gd.ta=a;gd.tgt=th;if(th.s.horse&&!gd.sq&&dTo(gd.x,gd.y,th)<220)setSq(gd,true)}
 for(const u of mine){
  if(fortDone&&fortDone.has(u))continue;if(guard.has(u))continue;
  const s=u.s;
  if(s.horse&&!s.gen&&!(S.X&&S.X.nocyc)&&(/^camp_/.test(SC.id||'')||S.PS)){if(u.state==='melee'&&u.cont.length){if(u.mlS==null){u.mlS=S.clock;u.mlM=u.men}const e0=u.cont[0],foot=!e0.s.horse&&!e0.s.gun&&e0.state!=='rout'&&e0.mo>=45,long_=S.clock-u.mlS>(e0.s.horse?14:6),bleeding=u.mlM-u.men>u.mlM*.08;
    /* break off from steady foot that is costing us men; stay in if they are giving way */
    if(foot&&long_&&bleeding&&e0.mo>u.mo-15||u.mo<40&&e0.state!=='rout'){const a=Math.atan2(u.y-e0.y,u.x-e0.x);go(u,u.x+Math.cos(a)*140+back[0]*170,u.y+Math.sin(a)*140+back[1]*170,{run:1});u.ret=10;u.mlS=null;u.cyc=(u.cyc||0)+1;continue}}else if(u.state!=='melee')u.mlS=null}
  if(u.state==='melee'||u.chg||u.busy>0)continue;
  if(u.ret>0){u.ret-=.8;if(u.tx!=null)continue}
  const nr=prog(u);if(u.home==null)u.home=[u.x,u.y];const lo=!att&&nr<600,lat=att||lo;
  const env=!att&&!s.gun&&!s.gen&&!u.res&&S.clock>60&&nr>rngOf(u)+150&&nr<900&&mine.some(o=>o!==u&&o.s.inf&&foes.some(e=>dTo(o.x,o.y,e)<rngOf(o)+30));
  if(u.garIn){if(nr>600&&att&&!SC.holdHouses)leaveHouse(u);else continue}
  if(!att&&!lo&&!env&&!s.gen&&!(s.horse&&engagedAny)&&!(s.gun&&engagedAny)&&Math.hypot(u.x-u.home[0],u.y-u.home[1])>(s.gun?30:60)&&u.tx==null&&!(u.sq||u.sqT>0)){go(u,u.home[0],u.home[1],{keep:1});if(u.homeA!=null)u.ta=u.homeA;continue}
  if(s.inf){const cn=o=>Math.hypot(o.x-u.x,o.y-u.y);
   const threat=cavF.some(o=>o.chg===u||(cn(o)<250&&o.state==='move'));
   if(threat&&!u.sq&&u.sqT<=0&&u.mo>25&&!u.garIn&&code(u.x,u.y)!==1){setSq(u,true);continue}
   if((u.sq||u.sqT>0)&&!cavF.some(o=>cn(o)<420))setSq(u,false);
   if(u.sq||u.sqT>0)continue;
   const close=foes.some(e=>!e.s.gun&&dTo(u.x,u.y,e)<320);
   if(!u.sk&&!close&&S.clock-u.gunHit<6&&!cavF.some(o=>cn(o)<500)){setSk(u,true);continue}
   if(u.sk&&!s.light&&(foes.some(e=>!e.s.gun&&dTo(u.x,u.y,e)<260)||cavF.some(o=>cn(o)<380))){setSk(u,false);continue}
   if(u.sk&&s.light&&cavF.some(o=>cn(o)<300)){setSk(u,false);continue}}
  if(s.gun){/* guns: keep out of reach of enemy foot, shoot the biggest formed target in range */
   const danger=foes.some(e=>!e.s.gun&&(e.s.close||e.s.horse)&&dTo(u.x,u.y,e)<170)&&!mine.some(o=>o!==u&&o.s.inf&&!o.sk&&Math.hypot(o.x-u.x,o.y-u.y)<150);
   if(danger&&!u.wd){go(u,u.x+back[0]*230,u.y+back[1]*230,{});u.wd=1;u.ret=8;continue}u.wd=0;
   const inR=foes.filter(e=>dTo(u.x,u.y,e)<rngOf(u)&&!(e.state==='melee'&&e.cont&&e.cont.length));
   if(inR.length){u.tgt=inR.reduce((a,b)=>((b.s.close&&!b.sk?b.men:b.men*.4)+(b.s.gun?60:0)>(a.s.close&&!a.sk?a.men:a.men*.4)+(a.s.gun?60:0)?b:a));continue}
   if((att||engagedAny)&&S.clock>45){const e=foes.reduce((a,b)=>dTo(u.x,u.y,a)<dTo(u.x,u.y,b)?a:b);let[x,y]=approachPt(u,e,rngOf(u)*.8),bh=hgt(x,y);
    for(let i=0;i<8;i++){const q=i/8*2*PI,px=x+Math.cos(q)*80,py=y+Math.sin(q)*80;if(!water(px,py)&&hgt(px,py)>bh+2&&dTo(px,py,e)<rngOf(u)*.92){bh=hgt(px,py);x=px;y=py}}go(u,x,y,{keep:1})}continue}
  if(s.gen){const lineU=inf.filter(o=>!o.sk);if(foes.some(e=>Math.hypot(e.x-u.x,e.y-u.y)<300)){go(u,u.x+back[0]*300,u.y+back[1]*300,{run:1});continue}if(!lineU.length)continue;
   const rt=S.units.find(f=>f.side===me&&!f.gone&&f.state==='rout'&&Math.hypot(f.x-u.x,f.y-u.y)<500&&!foes.some(e=>Math.hypot(e.x-f.x,e.y-f.y)<220));
   let tx,ty;if(rt){tx=rt.x;ty=rt.y}else{/* stand where the most regiments feel his presence */const w=lineU.map(o=>[o,o.mo<45?2:1]);const sw=w.reduce((a,[,k])=>a+k,0);tx=w.reduce((a,[o,k])=>a+o.x*k,0)/sw+back[0]*200;ty=w.reduce((a,[o,k])=>a+o.y*k,0)/sw+back[1]*200}
   if(foes.some(e=>Math.hypot(e.x-tx,e.y-ty)<240)){tx+=back[0]*200;ty+=back[1]*200}
   if(Math.hypot(u.x-tx,u.y-ty)>80)go(u,tx,ty,{keep:1});continue}
  if(u.mo<28&&u.men<u.max*.5&&nr<260&&!s.horse){go(u,u.x+back[0]*260,u.y+back[1]*260,{run:1});u.ret=12;u.tgt=null;continue}
  if(!(S.X&&S.X.norally)&&u.mo<36&&nr>260&&gen&&!aura(u)&&!s.horse){go(u,gen.x+(u.x-gen.x)*.3,gen.y+(u.y-gen.y)*.3,{keep:1});u.ret=8;continue}/* fall back on the general to steady them */
  /* choose a target: weakened, flanked, already under our fire, in the main effort */
  let best=null,bd=1e9;
  for(const e of foes){let d=dTo(u.x,u.y,e);if(e.mo<40)d-=130;if(e.state==='melee')d-=50;
   const rel=Math.abs(adiff(Math.atan2(u.y-e.y,u.x-e.x),e.a));if(!loose(e)&&rel>1)d-=110;
   if(!s.horse){const n=tgtN.get(e)||0;d+=n===0?0:n<=2?-45:120*(n-2);if(s.close&&!s.light&&e.sk&&!e.s.woods&&!e.s.gun)d+=70;if(e.s.gun&&d<rngOf(u)*1.4)d-=70}
   if(!(S.X&&S.X.nofocus)&&att&&c.si&&c.si(e)===c.focus)d-=70;
   if(s.horse){if(e.sq||e.sqT>0||e.garIn)d+=2000;if(e.s.gun||e.state==='melee')d-=250;if(loose(e)&&!e.s.horse&&code(e.x,e.y)===0)d-=140;if(BEHIND(code(e.x,e.y))||code(e.x,e.y)===1)d+=600;if(e.s.horse&&near(u.x,u.y,400,me)>near(e.x,e.y,300,them))d-=120}
   if(d<bd){bd=d;best=e}}
  if(!best)continue;
  const d=dTo(u.x,u.y,best),weak=best.mo<42||best.state==='melee'||best.s.gun;
  const odds=()=>near(best.x,best.y,320,me)/Math.max(1,near(best.x,best.y,320,them));
  if(u.ammo<1&&s.ammo){if(weak&&d<240&&u.fat<.7)charge(u,best);else if(gen&&Math.hypot(gen.x-u.x,gen.y-u.y)>200){go(u,gen.x,gen.y,{keep:1});u.ret=10}continue}
  if(u.res){if(!(anyRout||S.clock>300||foes.some(e=>e.mo<38&&Math.hypot(e.x-u.x,e.y-u.y)<650)||mine.some(o=>o.s.inf&&o.mo<30&&prog(o)<250))){const a=Math.atan2(best.y-u.y,best.x-u.x);if(Math.abs(adiff(a,u.a))>.5&&formed(u))u.ta=a;continue}
   u.res=0;say(verb(u.n,' are',' is')+' committed from reserve',me);
   const gap=mine.filter(o=>o.s.inf&&o!==u&&o.mo<35&&prog(o)<300).sort((a,b)=>a.mo-b.mo)[0];if(gap){go(u,gap.x+back[0]*60,gap.y+back[1]*60,{});u.ret=6;continue}}
  if(s.horse){const shooter=foes.filter(e=>e.s.inf&&!e.sk&&e.state!=='rout'&&e.state!=='melee'&&(e.ammo>0||!e.s.ammo)&&dTo(u.x,u.y,e)<rngOf(e)*1.08).sort((p,q)=>dTo(u.x,u.y,p)-dTo(u.x,u.y,q))[0],fire=!!shooter;
   const clear=()=>{/* ride out of musket shot, away from the nearest line and toward our own side */const a=Math.atan2(u.y-shooter.y,u.x-shooter.x),vx=Math.cos(a)+back[0]*.7,vy=Math.sin(a)+back[1]*.7,m=Math.hypot(vx,vy)||1;
    for(const k of[1,.6,-.6]){const c=Math.cos(k-1),sn=Math.sin(k-1),dx=(vx*c-vy*sn)/m,dy=(vx*sn+vy*c)/m;go(u,u.x+dx*260,u.y+dy*260,{});if(u.tx!=null){u.ret=4;return}}};
   if(u.fat>.6||u.mo<45){if(fire&&u.tx==null)clear();else if(!fire)u.tx=null;continue}
   const g_=att?(S.clock>50&&(weak||S.clock>150)):engagedAny?(d<900&&(weak||best.s.horse||best.state==='melee'||flank(best,u)>=1.5)):(d<500&&(weak||best.s.horse));
   /* defending horse rides down what comes close to its own ground, but is not drawn off after it toward the enemy's line */
   if(g_&&!att&&u.home&&Math.hypot(best.x-u.home[0],best.y-u.home[1])>(engagedAny?650:420)){if(fire&&u.tx==null)clear();else if(Math.hypot(u.x-u.home[0],u.y-u.home[1])>200&&u.tx==null)go(u,u.home[0],u.home[1],{keep:1});continue}
   if(!g_||best.sq||best.sqT>0||best.garIn){/* not charging: then out of musket shot */if(fire&&u.tx==null)clear();continue}
   if(formed(best)&&best.state!=='melee'){const l=loc(best,u.x,u.y)[1],sd=l>=0?1:-1,[fx,fy]=toW(best,-best.hd-40,sd*(best.hw+110));
    if(Math.hypot(u.x-fx,u.y-fy)<80||Math.abs(adiff(Math.atan2(u.y-best.y,u.x-best.x),best.a))>1.3)charge(u,best);else go(u,fx,fy,{keep:1})}
   else charge(u,best);continue}
  u.tgt=best;
  if(SC.ambush===me&&!att&&S.clock<SC.ambushT&&d>rngOf(u)*.7&&(s.woods||s.light)){u.tx=null;continue}
  if(s.woods||s.light){if(s.woods&&(weak||flank(best,u)>=1.5&&best.mo<60)&&d<320&&u.mo>45&&u.fat<.6&&odds()>1.1){charge(u,best);continue}
   if(lat||d<rngOf(u)+300){if(d>rngOf(u)*.95)approach(u,best,rngOf(u)*.8);else u.tx=null}continue}
  /* bayonets: go in when they waver, or when we have them in the flank and the numbers */
  if(d<190&&u.mo>50&&u.fat<.6&&(best.mo<34||(best.mo<50&&flank(best,u)>=1.5))&&odds()>1.2&&!best.sq){charge(u,best);continue}
  const ang=Math.atan2(best.y-u.y,best.x-u.x);
  if(d<=rngOf(u)*.95){const cc=code(u.x,u.y);if(!(S.X&&S.X.nocover)&&!BEHIND(cc)&&cc!==1&&S.clock-(u.covT||-99)>30&&!cavF.some(o=>Math.hypot(o.x-u.x,o.y-u.y)<400)){u.covT=S.clock;let cp=null,cb=1e9;
    for(let i=0;i<14;i++){const q=i/14*2*PI,r=35+(i%3)*25,px=u.x+Math.cos(q)*r,py=u.y+Math.sin(q)*r,c2=code(px,py);if(!(BEHIND(c2)||c2===1&&(s.light||s.woods)))continue;const dd=dTo(px,py,best);if(dd>rngOf(u)*.92||dd<dTo(u.x,u.y,best)-60)continue;if(r<cb){cb=r;cp=[px,py]}}
    if(cp){go(u,cp[0],cp[1],{keep:1});u.ta=ang;continue}}
   u.tx=null;u.path=null;if(Math.abs(adiff(ang,u.a))>.45&&!u.sk)u.ta=ang;continue}
  if(env&&formed(u)){/* the enemy is busy with our line: hit him in the flank */const sd=Math.sign(adiff(Math.atan2(u.y-best.y,u.x-best.x),best.a))||1,q=best.a+sd*1.3,r=rngOf(u)*.7+best.hw,fx=best.x+Math.cos(q)*r,fy=best.y+Math.sin(q)*r;if(!water(fx,fy)){go(u,fx,fy,{keep:1});continue}}
  if(att){if(prog(u)<avgP-140&&d>rngOf(u)*1.3){u.tx=null;continue}
   /* the outermost regiments swing round the enemy's flank */
   const wing=!(S.X&&S.X.nowing)&&c.lat&&line.length>=3&&(u===line.reduce((a,b)=>c.lat(a)<c.lat(b)?a:b)||u===line.reduce((a,b)=>c.lat(a)>c.lat(b)?a:b));
   if(wing&&formed(best)&&d<rngOf(u)*2.2){const sd=Math.sign(adiff(Math.atan2(u.y-best.y,u.x-best.x),best.a))||1,q=best.a+sd*1.25,r=rngOf(u)*.7+best.hw;
    const fx=best.x+Math.cos(q)*r,fy=best.y+Math.sin(q)*r;if(!water(fx,fy)&&!foes.some(e=>e!==best&&Math.hypot(e.x-fx,e.y-fy)<140)){go(u,fx,fy,{keep:1});continue}}
   approach(u,best,rngOf(u)*.72)}
  else if(lo&&d<rngOf(u)+200&&!BEHIND(code(u.x,u.y))&&(u.hitT<4||!formed(u)||S.clock-c.lineT>60&&best.state!=='move')&&!(u.home&&(best.sk||best.s.light||loose(best))&&Math.hypot(best.x-u.home[0],best.y-u.home[1])>rngOf(u)+120))approach(u,best,rngOf(u)*.8)/* a defender does not leave its ground to chase skirmishers sent to draw it out */
  else if(d<rngOf(u)+260&&Math.abs(adiff(ang,u.a))>.45&&!u.sk)u.ta=ang}}
function aiPrep(me){/* defending AI digs in and garrisons before the battle */
 const n=(SC.works&&SC.works[me])||0,inf=S.units.filter(u=>u.side===me&&(u.s.inf||u.s.gun));let k=0;
 if(SC.attacker!==me)for(const u of inf){if(k>=n)break;const[x0,y0]=toW(u,u.hd+18,-Math.min(48,u.hw+6)),[x1,y1]=toW(u,u.hd+18,Math.min(48,u.hw+6));if(addWork(me,u.s.gun?'abatis':'earth',x0,y0,x1,y1,true))k++}
 if(workLeft(me,'bridge')){/* engineers bridge the water that lies across the line of advance */
  const mine=S.units.filter(u=>u.side===me&&!u.s.gen&&!u.s.ship),foe=S.units.filter(u=>u.side!==me&&!u.s.ship);if(mine.length&&foe.length){const mx=mine.reduce((a,u)=>a+u.x,0)/mine.length,my=mine.reduce((a,u)=>a+u.y,0)/mine.length,fx=foe.reduce((a,u)=>a+u.x,0)/foe.length,fy=foe.reduce((a,u)=>a+u.y,0)/foe.length,L=Math.hypot(fx-mx,fy-my);
   for(const off of[0,-260,260,-520,520]){if(!workLeft(me,'bridge'))break;const px=-(fy-my)/L,py=(fx-mx)/L;let x0=mx+px*off,y0=my+py*off,inW=-1,done=false;
    for(let d=0;d<L&&!done;d+=10){const x=x0+(fx-mx)/L*d,y=y0+(fy-my)/L*d;const w=water(x,y);if(w&&inW<0)inW=d;else if(!w&&inW>=0){if(d-inW<400&&d-inW>30){const a=Math.max(0,inW-30),b=d+30;addWork(me,'bridge',x0+(fx-mx)/L*a,y0+(fy-my)/L*a,x0+(fx-mx)/L*b,y0+(fy-my)/L*b,true)}done=true}}}}}
 if(SC.attacker!==me)for(const u of S.units){if(u.side!==me||!(u.s.light||u.t==='mil'||u.t==='can'))continue;let b=-1,bd=260;SC.houses.forEach((h,i)=>{const d=Math.hypot(h[0]-u.x,h[1]-u.y);if(d<bd&&S.hs[i]==null&&!ruined(i)){bd=d;b=i}});if(b>=0)enterHouse(u,b)}}

/* ---------------- player orders ---------------- */
function inZone(u,x,y){const z=SC.zones[u.side];let px=clamp(x,z[0]+20,z[2]-20),py=clamp(y,z[1]+20,z[3]-20);if(water(px,py))return[u.x,u.y];return[px,py]}
function ordMove(us,x,y,o={}){us=us.filter(live);if(!us.length)return;
 if(naval()){for(const u of us){u.tgt=null;u.board=0;u.tx=x;u.ty=y}return}
 const cx=us.reduce((a,u)=>a+u.x,0)/us.length,cy=us.reduce((a,u)=>a+u.y,0)/us.length,m=us.length>1,g=Math.hypot(x-cx,y-cy)>20?Math.atan2(y-cy,x-cx):null;
 for(const u of us){const px=x+(m?u.x-cx:0),py=y+(m?u.y-cy:0);
  if(S.phase==='deploy'){if(u.garIn)leaveHouse(u);[u.x,u.y]=inZone(u,px,py);if(o.face!=null)u.a=o.face;if(u.guard)u.gp=[u.x,u.y,u.a];continue}
  if(o.queue&&(u.tx!=null||u.q.length)){u.q.push([px,py,!!o.run]);continue}
  setSq(u,false);u.chg=null;u.tgt=null;u.wallT=null;u.propT=null;u.ret=0;u.q=[];go(u,px,py,{run:o.run});u.ta=o.face!=null?o.face:(m&&formed(u)?g:null)}}
function ordLine(us,x0,y0,x1,y1){us=us.filter(live);if(!us.length||naval())return;
 const L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L;let f=Math.atan2(ux,-uy);
 const avg=us.reduce((a,u)=>a+Math.cos(u.a)*Math.cos(f)+Math.sin(u.a)*Math.sin(f),0);if(avg<0)f+=PI;
 us.sort((a,b)=>(a.x-x0)*ux+(a.y-y0)*uy-((b.x-x0)*ux+(b.y-y0)*uy));
 const gap=14,each=(L-gap*(us.length-1))/us.length;let pos=0;
 for(const u of us){const w=Math.max(20,each);if(u.s.inf){const files=clamp(Math.round(w/u.s.gap),Math.ceil(u.men/6),Math.ceil(u.men));u.ranks=clamp(Math.ceil(Math.ceil(u.men)/files),1,6)}
  const c=pos+w/2,px=x0+ux*c,py=y0+uy*c;pos+=w+gap;
  if(S.phase==='deploy'){if(u.garIn)leaveHouse(u);[u.x,u.y]=inZone(u,px,py);u.a=f;shape(u);continue}
  setSq(u,false);u.chg=null;u.tgt=null;u.q=[];go(u,px,py,{});u.ta=f;shape(u)}}
function ordPlace(items){for(const{u,x,y,a,ranks}of items){if(!live(u))continue;if(ranks&&u.s.inf){u.ranks=ranks;if(ranks<=3)u.col=0;shape(u)}if(S.phase==='deploy'){[u.x,u.y]=inZone(u,x,y);u.a=a;continue}setSq(u,false);u.chg=null;u.tgt=null;u.q=[];go(u,x,y,{});u.ta=a}}
function ordAttack(us,e,o={}){if(S.phase!=='battle')return;for(const u of us.filter(live)){u.ta=null;u.q=[];u.propT=null;u.wallT=null;
 if(naval()){u.tgt=e;u.board=0;u.tx=null;continue}
 if(!u.s.close&&!u.s.gun&&!u.s.light)charge(u,e);else{u.chg=null;u.tgt=e;if(u.garIn)continue;if(!u.sq&&!u.s.gun&&!u.guard&&dTo(u.x,u.y,e)>rngOf(u)*.95){go(u,...approachPt(u,e,rngOf(u)*.8),{run:o.run})}else{u.tx=null;u.path=null}}}}
function ordCharge(us){if(S.phase!=='battle')return;for(const u of us.filter(live)){if(naval()){const e=u.tgt&&live(u.tgt)?u.tgt:null;if(e){u.board=1}continue}if(u.s.gun)continue;const e=u.tgt&&live(u.tgt)&&vis(u.tgt,u.side)?u.tgt:nearest(u,900);if(e)charge(u,e)}}
/* ---------------- digging in: from the 1850s a halted line throws up rifle pits ---------------- */
const canDig=u=>(!!SC.dig||!!u.s.eng)&&u.s.inf&&!u.s.gen&&!u.s.ship&&live(u)&&u.state!=='melee'&&!u.garIn&&!u.sq&&S.phase==='battle'&&(u.dug||0)<2;
function ordDig(us){for(const u of us){if(u.dig){u.dig=0;continue}if(!canDig(u))continue;u.tx=u.chg=u.ta=null;u.path=null;u.q=[];u.run=false;u.dig=S.clock+(u.s.light?28:38)*(SC.dig===2?.8:1)*(u.s.eng?.5:1);hk.float(u.x,u.y,'Digging in','#e8d8b0')}}
function sapMine(u,dt){/* engineers: an approach trench as they close on enemy walls, and a mine under the wall once they reach it */
 if(!u.s.eng||!S.wl||!S.wl.length||u.side===SC.wallSide||u.garIn||u.state==='rout')return;let w=null,wd=1e9;for(const q of S.wl){if(q.br)continue;const d=segD(u.x,u.y,[q.x0,q.y0],[q.x1,q.y1]);if(d<wd){wd=d;w=q}}if(!w)return;
 if(u.tx!=null&&wd<380&&wd>60){const lx=u.sapX??u.x,ly=u.sapY??u.y,dd=Math.hypot(u.x-lx,u.y-ly);if(u.sapX==null){u.sapX=u.x;u.sapY=u.y}else if(dd>=45){/* a stretch of sap, facing the wall */const c=Math.cos(u.a),sn=Math.sin(u.a),cx=u.x+c*(u.hd+6),cy=u.y+sn*(u.hd+6),l=16;
   const wk={t:'earth',pit:1,side:u.side,x0:cx+sn*l,y0:cy-c*l,x1:cx-sn*l,y1:cy+c*l};S.works.push(wk);markWork(wk);u.sapX=u.x;u.sapY=u.y;u.sapN=(u.sapN||0)+1;if(u.sapN%4===1)hk.float(u.x,u.y,'Sapping forward','#e8d8b0');if(u.sapN%3===0)buildPaths()}}
 if(u.tx==null&&wd<48&&u.state!=='melee'){u.mineT=(u.mineT||0)+dt;if(u.mineT>=22&&!u.mineH){u.mineH=1;hk.float(u.x,u.y,'Mine half dug','#e8d8b0')}
  if(u.mineT>=45){u.mineT=0;u.mineH=0;const mx=(w.x0+w.x1)/2,my=(w.y0+w.y1)/2;damageWall(w,1e6,u.side);for(const q of S.wl)if(!q.br&&segD(mx,my,[q.x0,q.y0],[q.x1,q.y1])<30)damageWall(q,1e6,u.side);
   for(const e of S.units)if(!e.gone&&e.side!==u.side&&dTo(mx,my,e)<70){S.why='mine';hit(e,Math.max(1,e.men*.18),u,22,1);S.why=null}
   hk.event('mine',{x:mx,y:my});hk.float(mx,my,'The mine goes up!','#ffd27a');say(`${u.n} blow a mine under the wall!`,u.side)}}
 else if(u.mineT&&u.tx!=null)u.mineT=Math.max(0,u.mineT-dt*2)}
function finishDig(u){const c=Math.cos(u.a),sn=Math.sin(u.a),f=u.hd+12,l=u.hw+10,cx=u.x+c*f,cy=u.y+sn*f;const w={t:'earth',pit:1,side:u.side,x0:cx+sn*l,y0:cy-c*l,x1:cx-sn*l,y1:cy+c*l};
 S.works.push(w);markWork(w);buildPaths();u.dug=(u.dug||0)+1;u.fat=Math.min(1,u.fat+.15);hk.float(u.x,u.y,'Rifle pits dug','#e8d8b0');if(u.side===S.PS)say(u.n+' has dug in.',u.side)}
function aiDig(me){if(!SC.dig)return;const def=SC.attacker!==me;
 for(const u of S.units){if(u.side!==me||u.dig||!canDig(u)||u.tx!=null||u.chg||u.cont&&u.cont.length)continue;const c=code(u.x+Math.cos(u.a)*(u.hd+12),u.y+Math.sin(u.a)*(u.hd+12));if(c===7||BEHIND(c))continue;
  let nd=1e9;for(const e of S.units)if(live(e)&&e.side!==me&&vis(e,me)&&!e.s.gen)nd=Math.min(nd,Math.hypot(e.x-u.x,e.y-u.y));
  /* defenders dig whenever the enemy is in sight but not yet close; attackers dig only a line that has stopped under fire */
  if(def?nd>260&&nd<1400:nd>220&&nd<rngOf(u)*1.6&&u.hitT<6)ordDig([u])}}
/* ---------------- sounding the retreat: the whole side falls back off its own edge in order ---------------- */
function exitPt(u){const e=EDGE[SC.edge[u.side]]||[0,1];return[e[0]?(e[0]<0?14:W-14):u.x,e[1]?(e[1]<0?14:H-14):u.y]}
function ordRetreat(side){if(S.phase!=='battle'||naval()&&false)return false;S.wd=S.wd||{};if(S.wd[side])return false;S.wd[side]=S.clock;
 for(const u of S.units){if(u.side===side&&u.pend&&!u.gone){u.gone=1;u.fled=1;u.safe=1;continue}if(u.side!==side||!live(u))continue;u.wd=1;u.dig=0;u.chg=null;u.tgt=null;u.ta=null;u.q=[];if(u.garIn)leaveHouse(u);if(u.sq||u.sqT>0){u.sq=0;u.sqT=0;shape(u)}
  if(u.s.ship){const[x,y]=exitPt(u);u.tx=x;u.ty=y;u.sail=1;continue}const[x,y]=exitPt(u);go(u,x,y,{run:!u.s.gun})}
 say(side===S.PS?'You sound the retreat. Get your men off the field in good order.':`The ${SIDE[side].n} sound the retreat.`,side);hk.event('retreat',{side});return true}
function retreatTick(u){if(!u.wd||u.gone)return;const[x,y]=exitPt(u);const d=Math.hypot(x-u.x,y-u.y);
 if(d<45||u.x<20||u.y<20||u.x>W-20||u.y>H-20){u.gone=1;u.fled=1;u.safe=1;hk.float(u.x,u.y,'Withdrawn','#c8f0b0');return}
 if(u.tx==null&&u.state!=='melee'&&u.state!=='rout')go(u,x,y,{run:!u.s.gun&&!u.s.ship})}
function aiRetreat(me){/* a beaten computer general saves what he can */if((S.X&&S.X.noret)||!S.AI[me]||S.wd&&S.wd[me]||S.clock<150)return;const them=opp(me);
 const pw=sd=>S.units.filter(u=>u.side===sd&&live(u)&&!u.s.gen&&!u.s.fort).reduce((t,u)=>t+u.men*(u.mo/80),0);const a=pw(me),b=pw(them);
 if(S.clock>240&&S.loss[me]/S.tot[me]>.55&&a<b*.3&&!(SC.wallSide===me))ordRetreat(me)}
function ordGuard(us){us=us.filter(u=>live(u)&&!u.s.gen&&!u.s.ship);if(!us.length)return;const on=!us.every(u=>u.guard);for(const u of us){u.guard=on?1:0;u.gp=on?[u.tx!=null?u.tx:u.x,u.tx!=null?u.ty:u.y,u.tx!=null?null:u.a]:null}hk.float(us[0].x,us[0].y,on?'Guard: holding this ground':'Guard released','#fff6d8')}
function ordHold(us){us=us.filter(u=>live(u)&&u.s.rg>0&&!u.s.ship);if(!us.length)return;const on=!us.every(u=>u.hold);for(const u of us)u.hold=on?1:0;hk.float(us[0].x,us[0].y,on?'Hold fire':'Fire at will','#fff6d8')}
function ordHalt(us){for(const u of us.filter(live)){if(naval()){u.sail=u.sail<.2?.55:.08;continue}u.tx=u.chg=u.ta=null;u.path=null;u.run=false;u.q=[]}}
function ordSquare(us){if(S.phase!=='battle')return;for(const u of us.filter(live))if(u.s.inf)setSq(u,!(u.sq||u.sqT>0))}
/* ---------------- ambush: lie still and hold fire until the enemy walks into range ---------------- */
const canAmb=u=>live(u)&&!u.s.gen&&!u.s.ship&&!(u.s.gun&&!u.s.gat)&&u.state!=='melee'&&!u.garIn;
function ambGo(u,t){return dTo(u.x,u.y,t)<=rngOf(u)*.5||S.clock-u.seen[opp(u.side)]<1.5||u.hitT<1.5||(u.ambSig&&S.clock-u.ambSig<3)}
function ordAmb(us){const on=!us.every(u=>u.amb);for(const u of us.filter(canAmb)){if(on){u.tx=u.chg=u.ta=null;u.path=null;u.q=[];u.run=false;u.amb=1;hk.float(u.x,u.y,'Lying in ambush','#e8d8b0')}else u.amb=0}}
/* ---------------- the general's orders: rally, steady, volley ----------------
Each needs the general alive on the field, reaches units within a radius that grows with his rank, and must recharge. */
const ABIL={rally:{n:'Rally',cd:75,d:'Fleeing and wavering units near the general turn and stand.'},steady:{n:'Steady, lads!',cd:110,dur:30,d:'For 30 seconds, units near the general lose less morale and shoot straighter.'},volley:{n:'Fire by volley',cd:90,d:'Every loaded unit near the general fires a heavy volley at once.'}};
const genOf=side=>S.units.find(u=>u.side===side&&u.s.gen&&live(u));
const abR=g=>300+45*(g.vet||0);
function abLeft(side,k){/* seconds until ready; -1 if no general to give the order */const g=genOf(side);if(!g||naval())return-1;const t=S.ab&&S.ab[side]&&S.ab[side][k];return t==null?0:Math.max(0,ABIL[k].cd*(1-.08*(g.vet||0))-(S.clock-t))}
function useAb(side,k){if(S.phase!=='battle'||abLeft(side,k)!==0)return false;const g=genOf(side),R=abR(g);S.ab=S.ab||{};S.ab[side]=S.ab[side]||{};S.ab[side][k]=S.clock;
 const near=S.units.filter(u=>u.side===side&&!u.gone&&!u.s.gen&&!u.s.ship&&Math.hypot(u.x-g.x,u.y-g.y)<R);
 if(k==='rally'){for(const u of near){if(u.state==='rout'){if(u.men>u.max*.2){u.state='idle';u.mo=Math.max(u.mo,45);u.routT=0;u.path=null;u.tx=null;u.ral=(u.ral||0)+1;hk.float(u.x,u.y,'Rallied','#c8f0b0')}}else u.mo=Math.min(u.mob+10,u.mo+18)}}
 else if(k==='steady'){for(const u of near){u.stT=S.clock+ABIL.steady.dur;hk.float(u.x,u.y,'Steady!','#fff0b0')}}
 else if(k==='volley'){for(const u of near)if(u.s.rg>0&&!(u.s.gun&&!u.s.gat)&&u.ammo>=1&&u.state!=='rout'){u.rl=Math.min(u.rl,.1);u.vx=S.clock+8;hk.float(u.x,u.y,'Make ready!','#ffd890')}}
 hk.float(g.x,g.y,ABIL[k].n,'#e9c98a');say(`${g.n.replace(/ and staff$/,'')}: “${ABIL[k].n}”`,side);return true}
function aiAbil(sd){const g=genOf(sd);if(!g)return;const R=abR(g),near=S.units.filter(u=>u.side===sd&&live(u)&&!u.s.gen&&Math.hypot(u.x-g.x,u.y-g.y)<R),routers=S.units.filter(u=>u.side===sd&&!u.gone&&u.state==='rout'&&Math.hypot(u.x-g.x,u.y-g.y)<R);
 if(abLeft(sd,'rally')===0&&(routers.length>=1||near.filter(u=>u.mo<35).length>=2))useAb(sd,'rally');
 else if(abLeft(sd,'steady')===0&&near.filter(u=>u.state==='melee'||u.hitT<2).length>=3)useAb(sd,'steady');
 else if(abLeft(sd,'volley')===0&&near.filter(u=>u.s.rg>0&&!u.s.gun&&u.ammo>=1&&nearestArc(u)).length>=3)useAb(sd,'volley')}
function ordCol(us){const ins=us.filter(u=>live(u)&&u.s.inf&&!u.garIn);const on=!ins.every(u=>u.col);for(const u of ins)setCol(u,on)}
function ordSkirm(us){for(const u of us.filter(live))if(u.s.inf){if(S.phase==='deploy'){u.sk=u.sk?0:1;shape(u)}else setSk(u,!u.sk)}}
function ordRun(us){for(const u of us.filter(live)){if(naval()){u.sail=u.sail>.9?.55:1;continue}if(u.tx!=null)u.run=!u.run}}
function ordFace(us){for(const u of us.filter(live)){const e=nearest(u,5000);if(!e)continue;const a=Math.atan2(e.y-u.y,e.x-u.x);if(S.phase==='deploy')u.a=a;else{u.ta=a;u.tgt=e}}}
function ordGarrison(us,hi){if(hi==null||hi<0||ruined(hi))return false;const u=us.find(v=>live(v)&&(v.s.inf||v.s.light)&&!v.s.horse);if(!u)return false;if(S.hs[hi]!=null&&S.hs[hi]!==u.id)return false;const h=SC.houses[hi];
 if(S.phase==='deploy'){const z=SC.zones[u.side];if(h[0]<z[0]||h[0]>z[2]||h[1]<z[1]||h[1]>z[3])return false;if(u.garIn)leaveHouse(u);return enterHouse(u,hi)}
 if(u.garIn)leaveHouse(u);setSq(u,false);u.sk=0;shape(u);go(u,h[0],h[1],{});u.gar=hi;return true}
function ordBombard(us,x,y){/* guns: batter the stretch of enemy wall nearest the click, or a house or fence */if(S.phase!=='battle')return false;if(!S.wl||!S.wl.length||!S.wl.some(w=>!w.br&&segD(x,y,[w.x0,w.y0],[w.x1,w.y1])<45))return ordBombProp(us,x,y);const gs=us.filter(u=>live(u)&&u.s.gun&&!u.s.gat&&u.side!==SC.wallSide);if(!gs.length)return false;
 let bi=-1,bd=45;S.wl.forEach((w,i)=>{if(w.br)return;const d=segD(x,y,[w.x0,w.y0],[w.x1,w.y1]);if(d<bd){bd=d;bi=i}});if(bi<0)return false;const w=S.wl[bi],mx=(w.x0+w.x1)/2,my=(w.y0+w.y1)/2;
 for(const u of gs){u.wallT=bi;u.propT=null;u.tgt=null;u.q=[];const d=Math.hypot(mx-u.x,my-u.y);if(d>rngOf(u)*.95){const k=rngOf(u)*.8/d;go(u,mx+(u.x-mx)*k,my+(u.y-my)*k,{})}else{u.tx=null;u.ta=Math.atan2(my-u.y,mx-u.x)}}hk.float(mx,my,'Bombard here','#fff6d8');return true}
function ordBombProp(us,x,y){/* only a selection of guns alone; a click right on the house or the rails */const lv=us.filter(live),gs=lv.filter(u=>u.s.gun&&!u.s.gat);if(!gs.length||gs.length<lv.length)return false;let tg=null,bd=30;
 SC.houses.forEach((h,i)=>{const d=Math.hypot(h[0]-x,h[1]-y);if(!ruined(i)&&d<bd){bd=d;tg={h:i,x:h[0],y:h[1]}}});
 if(!tg){bd=16;for(const f of S.fs||[]){if(f.br)continue;const d=segD(x,y,[f.x0,f.y0],[f.x1,f.y1]);if(d<bd){bd=d; tg={f:S.fs.indexOf(f),x:(f.x0+f.x1)/2,y:(f.y0+f.y1)/2}}}}
 if(!tg)return false;for(const u of gs){u.propT=tg;u.wallT=null;u.tgt=null;u.q=[];const d=Math.hypot(tg.x-u.x,tg.y-u.y);if(d>rngOf(u)*.95){const k=rngOf(u)*.8/d;go(u,tg.x+(u.x-tg.x)*k,tg.y+(u.y-tg.y)*k,{})}else{u.tx=null;u.ta=Math.atan2(tg.y-u.y,tg.x-u.x)}}
 hk.float(tg.x,tg.y,'Bombard here','#fff6d8');return true}
function houseAt(x,y){let b=-1,bd=26;SC.houses.forEach((h,i)=>{const d=Math.hypot(h[0]-x,h[1]-y);if(d<bd&&!ruined(i)){bd=d;b=i}});return b}
function workLeft(side,t){if(t==='bridge'){const n=(SC.pontoons&&SC.pontoons[side])||0;return Math.max(0,n-S.works.filter(w=>w.side===side&&w.t==='bridge').length)}const n=(SC.works&&SC.works[side])||0,used=S.works.filter(w=>w.side===side&&w.t!=='bridge').length;return Math.max(0,n-used)}
function addWork(side,t,x0,y0,x1,y1,ai){if(t==='bridge')return addBridge(side,x0,y0,x1,y1,ai);if(S.phase!=='deploy'||!workLeft(side,t))return false;let L=Math.hypot(x1-x0,y1-y0);if(L<20){const a=SC.face[side]+PI/2;x0-=Math.cos(a)*45;y0-=Math.sin(a)*45;x1=x0+Math.cos(a)*90;y1=y0+Math.sin(a)*90;L=90}
 if(L>110){x1=x0+(x1-x0)/L*110;y1=y0+(y1-y0)/L*110}const z=SC.zones[side],inZ=(x,y)=>x>=z[0]&&x<=z[2]&&y>=z[1]&&y<=z[3]&&!water(x,y);if(!ai&&(!inZ(x0,y0)||!inZ(x1,y1)))return false;
 const w={t,side,x0,y0,x1,y1};S.works.push(w);markWork(w);buildPaths();return true}
function addBridge(side,x0,y0,x1,y1,ai){/* a pontoon bridge: from dry land, across water, to dry land; it takes engineers a while to lay under fire */
 if(!workLeft(side,'bridge')||(S.phase!=='deploy'&&S.phase!=='battle'))return false;let L=Math.hypot(x1-x0,y1-y0);if(L<40)return false;if(L>420){x1=x0+(x1-x0)/L*420;y1=y0+(y1-y0)/L*420;L=420}
 let wet=0;for(let i=1;i<20;i++){if(water(x0+(x1-x0)*i/20,y0+(y1-y0)*i/20)||code(x0+(x1-x0)*i/20,y0+(y1-y0)*i/20)===10)wet++}if(!wet)return false;
 const near=(x,y)=>S.units.some(u=>u.side===side&&live(u)&&Math.hypot(u.x-x,u.y-y)<220);const z=SC.zones[side],inZ=(x,y)=>x>=z[0]&&x<=z[2]&&y>=z[1]&&y<=z[3];
 if(!ai&&!(S.phase==='deploy'?inZ(x0,y0)||inZ(x1,y1):near(x0,y0)||near(x1,y1)))return false;
 const w={t:'bridge',side,x0,y0,x1,y1,ready:S.phase==='deploy'?0:S.clock+Math.round(20+L/8)};S.works.push(w);
 if(!w.ready){markWork(w);buildPaths()}else say('Engineers begin laying a pontoon bridge.',side);return true}
function removeWork(side){const i=S.works.map(w=>w.side).lastIndexOf(side);if(i<0||S.phase!=='deploy')return;S.works.splice(i,1);buildGrid();buildPaths()}

function status(u){if(u.s.ship){if(u.struck)return'Colours struck';const sl=u.sail>.9?'full sail':u.sail<.2?'hove to':'battle sails';return(u.board?'Closing to board':u.tgt?'Engaging the '+u.tgt.n:u.tx!=null?'Under way':'Holding course')+', '+sl}
 if(u.gone)return u.surr?'Surrendered':u.fled?'Fled the field':'Destroyed';if(u.state==='rout')return'Routing';if(u.state==='melee')return u.sq?'Square under attack':u.garIn?'Defending the house':'In melee';
 if(u.wd&&!u.gone&&u.state!=='rout'&&u.state!=='melee')return'Withdrawing from the field';if(u.dig)return'Digging rifle pits ('+Math.max(1,Math.ceil(u.dig-S.clock))+' s)';if(u.chg)return'Charging';if(u.sqT>0)return'Forming square';if(S.phase==='deploy')return u.garIn?'Garrisoned':u.sk?'Deploying, skirmish order':u.col?'Deploying, in column':'Deploying';if(u.busy>0)return'Re-forming';
 let t=u.garIn?'Holding the house':u.tx!=null?(u.gar!=null?'Moving to the house':u.run?'Running':'Marching'):u.sq?'In square':u.s.gen?'Steadying nearby units':u.ammo<1&&u.s.ammo?'Out of ammunition':u.rl>0&&u.hitT<30?'Reloading':'Ready';
 if(u.sk&&!u.s.gen)t+=', skirmishing';if(u.col&&formed(u))t+=', in column';if(u.res)t='In reserve';if(u.q.length)t+=' (+'+u.q.length+' waypoints)';return u.mo<30?t+', wavering':t}
function why(u){const o=[];if(u.gone)return o;
 if(u.s.ship){o.push('Hull '+Math.round(u.hull/u.hmax*100)+'% · rigging '+Math.round(u.rig)+'% · crew '+Math.ceil(u.men));const f=sailF(u.a);o.push(f<.1?'In irons: head to wind':f<.6?'Close-hauled':f>.95?'Wind on the beam':'Running before the wind');
  o.push((u.L?u.L+' long guns':'')+(u.L&&u.C?', ':'')+(u.C?u.C+' carronades':''));if(u.flT>0)o.push('Being raked');return o}
 if(u.hitT<3)o.push(S.clock-u.gunHit<3?'Under artillery fire':'Under fire');if(u.flT>0)o.push('Hit in the flank');
 if(aura(u))o.push(u.s.woods?'Steadied by their leader':'Steadied by the general');const c=code(u.x,u.y);if(u.garIn)o.push('In a strong building');else if([1,2,4,6,7,8,9].includes(c))o.push('In cover ('+['','woods','swamp','','fence','','buildings','earthwork','abatis','fort'][c]+')');
 if(u.fat>.7)o.push('Exhausted');else if(u.fat>.4)o.push('Tired');if(u.s.ammo){if(u.ammo<1)o.push('Out of ammunition');else if(u.ammo<u.s.ammo*.25)o.push('Low on ammunition')}
 if(u.amb)o.push('In ambush: holding fire until the enemy is close');else if(S.fog&&S.PS&&u.side===S.PS&&S.clock-u.seen[opp(u.side)]>2.5)o.push('Hidden from the enemy');if(S.wx==='rain'&&u.s.ammo)o.push('Rain is fouling the muskets: some volleys misfire, so the bayonet counts for more');if(!u.s.ship&&smokeAt(u.x,u.y)>1.1)o.push('Half-blind in the smoke');
 if(u.vet)o.push('Veterans');return o}
function unitAt(x,y,tol,side){let b=null,bd=tol;for(const u of S.units){if(u.gone||(side&&!vis(u,side)))continue;const d=dTo(x,y,u);if(d<bd){bd=d;b=u}}return b}

/* ---------------- save / load ---------------- */
const SKIP=new Set(['s','cont','off','offS','sol','sal']);
function save(){return JSON.stringify({sp:naval()?null:Array.from(recSol()),wl:(S.wl||[]).map(w=>Math.round(w.hp)),hp:S.hp,fs:(S.fs||[]).map(f=>Math.round(f.hp)),v:4,sc:SC.id,PS:S.PS,opts:S.opts,clock:S.clock,loss:S.loss,tot:S.tot,phase:S.phase,works:S.works,hs:S.hs,wx:S.wx,fog:S.fog,diff:S.diff,wind:S.wind,tl:S.tl,ev:S.ev,obj:S.obj||null,objWin:S.objWin||null,tw:S.tw||null,burn:S.burn||null,burnBy:S.burnBy||null,fb:S.fb||null,
 units:S.units.map(u=>{const o={};for(const k in u){if(SKIP.has(k))continue;const v=u[k];o[k]=(k==='tgt'||k==='chg')?(v?v.id:null):v}return o})})}
function restore(str){const d=JSON.parse(str),sc=SCEN.list.find(s=>s.id===d.sc);if(!sc)return null;S.works=[];start(sc,d.PS,d.opts);
 Object.assign(S,{clock:d.clock,loss:d.loss,tot:d.tot,phase:d.phase==='over'?'battle':d.phase,works:d.works,hs:d.hs,wx:d.wx,fog:d.fog,diff:d.diff,wind:d.wind,tl:d.tl||[],ev:d.ev||[],rf:[],obj:d.obj||null,objWin:d.objWin||null});
 if(d.wl&&S.wl)d.wl.forEach((h,i)=>{const w=S.wl[i];if(w){w.hp=h;w.br=h<=0?1:0}});if(d.hp)S.hp=d.hp;if(d.tw&&S.tw&&d.tw.length===S.tw.length)S.tw=d.tw;if(d.burn){S.burn=d.burn;S.burnBy=d.burnBy||{};S.burnV=1}if(d.fb)S.fb=d.fb;if(d.fs&&S.fs)d.fs.forEach((h,i)=>{const f=S.fs[i];if(f&&!f.gap){f.hp=h;f.br=h<=0?1:0}});if(d.hp||d.fs){buildGrid();buildPaths();S.prV=(S.prV||0)+1}d.units.forEach((o,i)=>{const u=S.units[i];if(!u)return;Object.assign(u,o);u.s=T[u.t]});for(const u of S.units){u.tgt=u.tgt!=null?S.units[u.tgt]:null;u.chg=u.chg!=null?S.units[u.chg]:null;u.cont=[];shape(u);initSol(u);crewInit(u)}
 if(d.sp){let p=0;for(const u of S.units){const n=d.sp[p++];if(u.sol&&u.sol.length===n)for(const o of u.sol){o.x=d.sp[p++]/4;o.y=d.sp[p++]/4;o.a=d.sp[p++]/1000}else p+=n*3}}
 S.wlSC=SC;buildGrid();buildPaths();return sc}

function load(sc){setSize(sc);SC=sc;S.sc=sc;S.works=[];S.wlSC=null;buildGrid();buildPaths()}
function start(sc,side,opts={}){setSize(sc);SC=sc;S.sc=sc;S.works=(sc.preWorks||[]).map(w=>Object.assign({},w));S.wlSC=null;buildGrid();buildPaths();S.opts=opts;S.PS=side;S.AI={gb:side!=='gb',us:side!=='us'};S.diff=opts.diff!=null?opts.diff:1;
 S.wx=opts.wx&&opts.wx!=='hist'?opts.wx:(sc.weather||'clear');S.fog=opts.fog!==false&&sc.type!=='naval';S.wind=sc.wind!=null?sc.wind:sc.type==='naval'?0:(sc.units.length*1.7)%(2*PI);S.smk=null;
 seed=11;S.units=sc.units.map(mk);S.hs=sc.houses.map(()=>null);
 S.clock=0;S.cbatDone=0;S.honDone=0;S.honNew=null;S.bid=(S.bid||0)+1;S.cmd={};S.aiT=1.5;S.visT=0;S.recT=0;S.loss={gb:0,us:0};S.wd={};S.kc={gb:{},us:{}};S.wnd={gb:0,us:0};S.boards=[];S.why=null;S.tot={gb:0,us:0};S.winner=null;S.tl=[];S.ev=[];S.rf=[];S.fortA=null;S.fortW=null;S.burn=null;S.burnBy=null;S.burnV=0;S.fb=null;S.sl=null;S.slCd=0;S.slN=0;S.obj=null;S.objWin=null;S.objT=0;S.objP=null;for(const u of S.units)S.tot[u.side]+=u.max;S.phase='deploy';
 for(const sd of['gb','us'])if(S.AI[sd]&&!naval())aiPrep(sd);S.objP=objFind();updVis()}
function springMine(){/* a mine dug under the walls in the siege goes up as the assault begins */const za=SC.zones[SC.attacker],fc=SC.fortC;if(!za||!fc||!S.wl)return;const ax=(za[0]+za[2])/2,ay=(za[1]+za[3])/2;
 let bi=-1,bd=1e9;S.wl.forEach((w,i)=>{if(w.gate||w.br)return;const mx=(w.x0+w.x1)/2,my=(w.y0+w.y1)/2;if(SC.fortIn&&!inPoly(fc[0]+(mx-fc[0])*.9,fc[1]+(my-fc[1])*.9,SC.fortIn))return;const d=Math.hypot(mx-ax,my-ay);if(d<bd){bd=d;bi=i}});if(bi<0)return;
 for(const i of[bi-1,bi,bi+1]){const w=S.wl[i];if(!w||w.gate)continue;const mx=(w.x0+w.x1)/2,my=(w.y0+w.y1)/2;if(Math.hypot(mx-(S.wl[bi].x0+S.wl[bi].x1)/2,my-(S.wl[bi].y0+S.wl[bi].y1)/2)>70)continue;w.hp=0;w.br=1}
 const w=S.wl[bi],mx=(w.x0+w.x1)/2,my=(w.y0+w.y1)/2;S.wlV++;regrid(mx-80,my-80,mx+80,my+80);for(const t of S.tw||[])if(!t.dead&&Math.hypot(t.x-mx,t.y-my)<70){t.dead=1;S.twV=(S.twV||0)+1}
 S.why='mine';for(const u of S.units)if(u.side===SC.wallSide&&live(u)&&dTo(mx,my,u)<70){hit(u,u.men*.18,null,12,1);u.mo-=15}S.why=null;
 say('The mine goes up under the walls!',SC.attacker);hk.float(mx,my,'The mine goes up!','#ffd27a');hk.event('breach',{x:mx,y:my});hk.fire({x:mx,y:my,a:0,hw:7,hd:7,sq:1,men:30,side:SC.attacker,s:{},lastSide:1,C:0,L:0},{x:mx,y:my},1)}
function begin(){if(S.phase!=='deploy')return;S.phase='battle';for(const u of S.units)if(u.guard)u.gp=[u.x,u.y,u.a];if(SC.sw&&SC.sw.mine)springMine();S.obj=S.obj||S.objP||objFind();for(const u of S.units)if(u.sol){shape(u);snapSol(u)}if(S.fog&&!naval())for(const u of S.units){if(!S.AI[u.side]||u.side===SC.attacker||u.amb||!(u.s.light||u.s.woods)||!canAmb(u))continue;const c=code(u.x,u.y);if((c===1||c===2)&&rr(0,1)<.6)u.amb=1}for(const u of S.units)if(u.arr>0){u.gone=1;u.pend=1}
 if(!naval())for(const sd of['gb','us']){if(!S.AI[sd])continue;const inf=S.units.filter(u=>u.side===sd&&u.s.inf&&!u.garIn);if(inf.length<3)continue;const b=EDGE[SC.edge[sd]];
  inf.sort((a,c)=>(c.x*b[0]+c.y*b[1])-(a.x*b[0]+a.y*b[1]));inf[0].res=1}
 if(SC.landing)for(const u of S.units)if(u.side===SC.landing&&!u.s.gen){u.busy=rr(6,16);u.mo-=8;hk.float(u.x,u.y,'Coming ashore','#fff6d8')}
 if(SC.surprise)for(const sd in SC.surprise)for(const u of S.units)if(u.side===sd){u.busy=SC.surprise[sd]*rr(.6,1);u.mo-=25;u.seen[opp(sd)]=-99}
 say(SC.type==='naval'?'The squadrons close. Watch the wind.':S.PS?(SC.attacker===S.PS?'Advance. The enemy is waiting for you.':'The enemy is advancing. Hold your ground.'):'The battle begins.',S.PS||SC.attacker);rec(true)}
function update(dt){if(S.phase!=='battle'&&S.phase!=='over')return;const n=Math.ceil(dt/.04);for(let i=0;i<n;i++)step(dt/n);S.aiT-=dt;if(S.aiT<=0&&S.phase==='battle'){S.aiT=.8;S.objT=(S.objT||0)-.8;const oT=S.objT<=0;if(oT)S.objT=4;for(const sd of['gb','us'])if(S.AI[sd]){aiRetreat(sd);if(S.wd&&S.wd[sd])continue;if(naval())navalAI(sd);else{aiSide(sd);aiDig(sd);aiAbil(sd);if(oT){objAI(sd);townAI(sd)}}}}}

return{hNear,HSZ,ignite,objFind,OBJ_R,smokeAt,get W(){return W},get H(){return H},PI,S,T,SIDE,clamp,adiff,rr,loc,toW,dTo,live,loose,formed,vis,hk,terr,code,hgt,water,sailF,
 load,start,begin,update,unitAt,houseAt,status,why,rngOf,workLeft,addWork,removeWork,save,restore,get sc(){return SC},
 abil:{info:ABIL,left:abLeft,use:useAb,gen:genOf,radius:abR},orders:{guard:ordGuard,hold:ordHold,burn:ordBurn,move:ordMove,line:ordLine,place:ordPlace,attack:ordAttack,charge:ordCharge,halt:ordHalt,bombard:ordBombard,square:ordSquare,skirm:ordSkirm,column:ordCol,ambush:ordAmb,run:ordRun,face:ordFace,garrison:ordGarrison,dig:ordDig,retreat:ordRetreat},canDig};
})();
