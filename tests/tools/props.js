// Solid houses and fences: horse go around fences, foot climb and pull them down, guns knock down houses and fences.
const {TH}=require('../env.js');const S=TH.S,O=TH.orders;
const sc=SCEN.list.find(s=>s.id===(process.env.SC||'crysler'));TH.start(sc,'gb',{diff:1});S.AI={gb:false,us:false};
const segD=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/l));return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t)};
console.log(sc.id,'houses',sc.houses.length,'fence sections',S.fs.length,'gaps',S.fs.filter(f=>f.gap).length);
const h=sc.houses[0];console.log('house centre code',TH.terr(h[0],h[1]),'beside it',TH.terr(h[0]+28,h[1]+28));
// keep only a few units; move the rest far away
const W=TH.W,H=TH.H,park=u=>{u.x=u.side==='gb'?20:W-20;u.y=u.side==='gb'?20:H-20;u.tx=null;u.path=null;u.parked=1};for(const u of S.units)park(u);
const pick=t=>{const u=S.units.find(v=>v.gone&&v.t===t&&v.x<-4000)||S.units.find(v=>v.gone&&v.s[t]);if(!u)return null;u.gone=0;u.state='idle';u.mo=100;return u};
TH.begin();
const run=(sec,f)=>{for(let t=0;t<sec;t+=.5){TH.update(.5);if(f&&f())return t}return sec};
// 1. horse across a fence section
const f=S.fs.find(x=>!x.gap&&Math.hypot(x.x1-x.x0,x.y1-x.y0)>30);const mx=(f.x0+f.x1)/2,my=(f.y0+f.y1)/2,nx=-(f.y1-f.y0),ny=f.x1-f.x0,nl=Math.hypot(nx,ny);
const cav=S.units.find(u=>u.s.horse&&!u.s.gen)||null;
if(cav){cav.men=Math.max(cav.men,40);cav.x=mx+nx/nl*80;cav.y=my+ny/nl*80;cav.path=null;cav.tx=null;O.move([cav],mx-nx/nl*80,my-ny/nl*80);
 let crossed=0,tr=[];console.log('fence mid code',TH.terr(mx,my),'path',JSON.stringify(cav.path&&cav.path.map(p=>p.map(Math.round))));const t=run(240,()=>{tr.push([Math.round(cav.x),Math.round(cav.y)]);for(const s of S.fs)if(!s.br&&segD(cav.x,cav.y,[s.x0,s.y0],[s.x1,s.y1])<8)crossed++;return cav.tx==null&&!cav.path});
 const side=Math.sign((cav.x-mx)*nx+(cav.y-my)*ny);console.log('track',JSON.stringify(tr.slice(0,12)),'fence',[f.x0,f.y0,f.x1,f.y1].map(Math.round));console.log('horse: arrived',cav.tx==null,'in',t,'s; on the far side',side<0,'; times on an intact fence',crossed);park(cav)}
// 2. foot across the same fence
const inf=S.units.find(u=>u.s.inf&&!u.s.horse&&!u.s.gun);inf.x=mx+nx/nl*70;inf.y=my+ny/nl*70;inf.path=null;O.move([inf],mx-nx/nl*70,my-ny/nl*70);
const hp0=f.hp;const t2=run(240,()=>inf.tx==null&&!inf.path);console.log('foot: arrived',inf.tx==null,'in',t2,'s; fence hp',Math.round(hp0),'->',Math.round(f.hp),'broken',!!f.br);
// 3. a garrison and guns on the house
inf.x=h[0]+60;inf.y=h[1]+60;O.garrison([inf],TH.houseAt(h[0],h[1]));run(60,()=>inf.garIn);console.log('garrisoned',!!inf.garIn,'men',Math.round(inf.men));
const gun=S.units.find(u=>u.s.gun&&!u.s.gat&&u.side!==inf.side)||S.units.find(u=>u.s.gun&&!u.s.gat);gun.x=h[0]+300;gun.y=h[1];gun.ammo=99;
const ok=O.bombard([gun],h[0],h[1]);const t3=run(600,()=>S.hp[0]<=0);console.log('bombard order',ok,'house down after',t3,'s; garrison in',!!inf.garIn,'men',Math.round(inf.men),'code',TH.terr(h[0],h[1]),'garrison again?',O.garrison([inf],0));
// 4. a gun firing on a fence
const f2=S.fs.find(x=>!x.br);if(f2){gun.x=(f2.x0+f2.x1)/2+250;gun.y=(f2.y0+f2.y1)/2;gun.propT=null;O.bombard([gun],(f2.x0+f2.x1)/2,(f2.y0+f2.y1)/2);console.log('fence bombard target',JSON.stringify(gun.propT),'gun at',Math.round(gun.x),Math.round(gun.y),'state',gun.state,'ammo',gun.ammo);let lg=[];const t4=run(300,()=>{if(lg.length<40)lg.push(Math.round(f2.hp)+'/'+(gun.tgt?'T':'')+(gun.propT?'P':'')+Math.round(gun.rl));return f2.br});console.log(lg.join(' '));console.log('fence knocked down after',t4,'s',!!f2.br)}
// 5. save and restore keep the damage
const sv=TH.save();TH.restore(sv);console.log('after restore: house hp',S.hp[0],'fence broken',!!S.fs[S.fs.indexOf(S.fs.find(x=>x.x0===f.x0&&x.y0===f.y0))].br);
