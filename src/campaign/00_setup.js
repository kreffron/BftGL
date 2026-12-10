/* Grand campaign: the strategic map. Seasons, armies on roads, lakes and fleets, sieges, money, AI, and battles fought in the 3D engine. */
window.CAMP=(()=>{
const D=window.CDATA,PC=window.CPIECES,SEAS=['Spring','Summer','Autumn','Winter'],SEASK=['summer','summer','autumn','winter'];
const SI={},ADJ={},PROV_OF={},LAKE_OF={};
D.S.forEach(s=>{SI[s.id]=s;ADJ[s.id]=[]});
D.R.forEach((r,i)=>{ADJ[r.a].push({to:r.b,r:i,mi:r.mi,k:r.k});ADJ[r.b].push({to:r.a,r:i,mi:r.mi,k:r.k})});
D.P.forEach((p,i)=>{for(const s of p.s)if(PROV_OF[s]==null)PROV_OF[s]=i;PROV_OF[p.cap]=i});
for(const s of D.S)if(PROV_OF[s.id]==null){let b=0,bd=1e9;D.P.forEach((p,i)=>{const c=SI[p.cap],d=Math.hypot(c.x-s.x,c.y-s.y);if(d<bd){bd=d;b=i}});PROV_OF[s.id]=b}
for(const[k,l]of Object.entries(D.L))for(const p of l.ports)(LAKE_OF[p]=LAKE_OF[p]||[]).push(k);
const POS={};D.S.forEach(s=>POS[s.id]=[s.x,s.y]);
for(let it=0;it<80;it++)for(let i=0;i<D.S.length;i++)for(let j=i+1;j<D.S.length;j++){const a=POS[D.S[i].id],b=POS[D.S[j].id],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.1;if(d<24){const m=(24-d)/2*.5;a[0]-=dx/d*m;a[1]-=dy/d*m;b[0]+=dx/d*m;b[1]+=dy/d*m}}
const F=D.F,U=D.U,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* the full roster: units added for the later armies and the Indigenous nations, with who may raise them */
Object.assign(U,{
 sco:{n:'Scouts',c:35,up:4,p:4.5,need:1,troops:['ind']},
 rw:{n:'Rifle warriors',c:60,up:7,p:8.5,need:2,troops:['ind'],tech:'indrifles'},
 chf:{n:"War chief's band",c:110,up:12,p:9,need:3,troops:['ind'],tech:'prophet'},
 gre:{n:'Grenadiers',c:120,up:16,p:11,need:3,troops:['gb'],nf:['pat']},
 rkt:{n:'Congreve rockets',c:110,up:14,p:6,need:2,troops:['gb'],nf:['pat'],from:1806},
 hart:{n:'Horse artillery',c:170,up:20,p:7.5,need:3,troops:['gb','us'],tech:'colleges',nf:['pat','fen']},
 how:{n:'Heavy guns',c:190,up:26,p:9,need:3,troops:['gb','us'],tech:'shrapnel',nf:['pat','fen']},
 eng:{n:'Engineers',c:80,up:10,p:5,need:2,troops:['gb','us'],tech:'pontoons',nf:['pat','fen']},
 rep:{n:'Repeating cavalry',c:170,up:20,p:11,need:3,troops:['us'],tech:'mountedinf',nf:['csa','fen']},
 hg:{n:'Home Guard',c:90,up:12,p:9.5,need:2,troops:['ind'],tech:'homeguard'},
 ash:{n:'Anishinaabe Sharpshooters',c:120,up:14,p:9.5,need:2,troops:['ind'],tech:'sharpind',only:['ojibwe','odawa','pota','miss']},
 mr:{n:'Mounted rifles',c:130,up:15,p:10,need:2,troops:['ind'],tech:'mountedrifles'},
 met:{n:'Métis buffalo hunters',c:140,up:16,p:10.5,need:2,troops:['ind'],tech:'mountedrifles',only:['ojibwe','odawa','pota','miss'],from:1869},
 cno:{n:'Canoe brigade',c:45,up:5,p:5.5,need:1,troops:['ind'],only:['odawa','ojibwe','miss','pota','wyandot','six','conf','three']},
 qor:{n:'Volunteer rifles',c:90,up:11,p:9,need:2,troops:['gb'],tech:'minie',only:['gb','lc','mar'],from:1855},
 nwmp:{n:'Mounted Police',c:150,up:18,p:10,need:2,troops:['gb'],only:['gb'],from:1873},
 uct:{n:'U.S. Colored Troops',c:100,up:14,p:11,need:2,troops:['us'],tech:'conscription',nf:['csa','fen'],from:1863}});
for(const[t,nf]of[['line',['pat']],['drg',['pat','fen']],['art',['pat','fen']],['zou',['pat']],['gat',['pat','fen']],['cav',['fen']]])U[t].nf=[...new Set([...(U[t].nf||[]),...nf])];
const KGUN={art:1,gat:1,rkt:1,hart:1,how:1},KMIL={mil:1,can:1,war:1,sco:1,rw:1,chf:1,cno:1},KHORSE={cav:1,drg:1,rep:1,mr:1,met:1,nwmp:1},KLIGHT={lt:1,rif:1,shp:1,mi:1,war:1,sco:1,rw:1,chf:1,ash:1,cno:1,qor:1},KLINE={line:1,reg:1,can:1,mil:1,zou:1,gre:1,uct:1,eng:1,hg:1};
const unitOK=(f,t)=>{const u=U[t];if(!u||!F[f])return false;if(!u.troops.includes(F[f].troops))return false;if(u.only&&!u.only.includes(f))return false;if(u.nf&&u.nf.includes(f))return false;if(u.from&&st&&st.year<u.from)return false;return true};
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* the later decades: technologies that keep the Indigenous nations' armies developing */
if(!D.TECH.some(t=>t.id==='indmuskets'))D.TECH.push(
 {id:'indmuskets',n:'Rifle-muskets',cat:'Warriors',y:1855,c:200,req:['indrifles'],for:'ind',fx:{bat:{war:{rg:1.15,acc:1.15},cav:{acc:1.15},inf:{rg:1.4,acc:1.3}}},d:'Enfields and Springfields bought or taken: warriors and horsemen shoot further and straighter.'},
 {id:'homeguard',n:'Home Guard companies',cat:'Warriors',y:1855,c:160,req:['indrifles'],for:'ind',fx:{bat:{inf:{mo:4}}},d:'Companies drilled to fight in line, like the Six Nations militia and the Indian Home Guard. Unlocks the Home Guard.'},
 {id:'mountedrifles',n:'Mounted rifles',cat:'Warriors',y:1855,c:170,req:['horsebreed'],for:'ind',fx:{bat:{cav:{mo:4,acc:1.2}}},d:'Horsemen with carbines who fight mounted or on foot. Unlocks mounted rifles, and for the Anishinaabe nations the Métis buffalo hunters.'},
 {id:'indbreech',n:'Breech-loaders',cat:'Warriors',y:1866,c:220,req:['indmuskets','homeguard'],for:'ind',fx:{bat:{inf:{rl:.6}}},d:'Converted Snider and Springfield breech-loaders for the Home Guard companies.'},
 {id:'sharpind',n:'Sharpshooters',cat:'Warriors',y:1858,c:190,req:['indmuskets'],for:'ind',fx:{},d:'Marksmen of the hunt in companies of their own, like Company K of the Michigan Sharpshooters. Unlocks Anishinaabe Sharpshooters.'});
{const r=D.TECH.find(t=>t.id==='indrepeat');if(r){r.y=1866;r.req=['indmuskets'];r.d='Henry and Winchester repeaters for the war parties and horsemen.'}}
const TECHI={};for(const t of D.TECH)TECHI[t.id]=t;
const pk=(a,b)=>a<b?a+'|'+b:b+'|'+a,hostile=(a,b)=>!!st&&a!==b&&st.war.includes(pk(a,b)),allied=(a,b)=>a===b||!!st&&(st.ally.includes(pk(a,b))||!!BLOC(a)&&BLOC(a)===BLOC(b));
const atWar=f=>st.war.some(p=>p.split('|').includes(f));
for(const f in F){F[f].name0=F[f].name;F[f].short0=F[f].short}
for(const s of D.S){s.n0=s.n;s.k0=s.k}
const MEN=t=>({hg:440,ash:320,mr:360,met:320,cno:280,qor:440,nwmp:240,sco:200,rw:300,chf:300,gre:480,uct:480,eng:280,rep:320,rkt:80,hart:100,how:120,zou:480,shp:320,mi:400,gat:60,line:480,reg:480,lt:360,rif:400,can:440,mil:600,war:300,cav:320,drg:280,art:100,gen:40})[t]||400;
const KN={village:'Village',town:'Town',city:'City',fort_wood:'Wooden fort',fort_earth:'Earthwork fort',fort_stone:'Stone fort',naval:'Naval yard',native:'Indigenous town'};
const HOLD={fort_wood:1,fort_earth:2,fort_stone:3,city:2,naval:1};
const INC0={village:5,town:15,city:36,fort_wood:4,fort_earth:4,fort_stone:5,naval:12,native:6};
/* regions are balanced: what a settlement is worth depends less on its size and more on the land around it */
const INC={village:6.5,town:12,city:20,fort_wood:5,fort_earth:5,fort_stone:6,naval:11,native:6.5};
const AREAMED=(()=>{const a=D.P.map(p=>p.a||0).sort((x,y)=>x-y);return Math.max(1,a[a.length>>1])})();
const LANDF={};D.P.forEach(p=>{LANDF[p.cap]=clamp(Math.sqrt((p.a||AREAMED)/AREAMED),.45,2.1)});
const landF=sid=>LANDF[sid]||1;
const GENS={gb:['Sheaffe','Rottenburg','de Salaberry','Drummond','Riall','Harvey','Bisshopp','Morrison','Fitzgibbon','Merritt'],us:['Winder','Chandler','Boyd','Brown','Scott','Ripley','Wilkinson','Hampton','Izard','Porter','McClure','Winchester'],
 conf:['Roundhead','Stayeta','Black Partridge','Shabbona','Kickapoo Chief'],three:['Naiwash','Ogemawahj','Blackbird'],six:['Brant','Karonghyontye','Kerr'],sen:['Red Jacket','Farmer\'s Brother'],sauk:['Keokuk','Wapello'],free:['Elder'],
 cherokee:['Major Ridge','John Ross','Sequoyah','Junaluska','Doublehead'],chickasaw:['Levi Colbert','Tishomingo','George Colbert'],spain:['Delassus','Trudeau'],ne:['Strong','Otis','Cabot'],
 csa:['Lee','Jackson','Longstreet','Johnston','Beauregard','Stuart','Early','Hill'],pat:['Nelson','Papineau','Mackenzie','Duncombe','Chénier'],fen:['O\'Neill','Spear','Sweeny'],ny:['Van Rensselaer','Porter','Tompkins','Brown','Wadsworth','Swift'],pa:['Tannehill','Mead','Cass','Irvine','Hand'],car:['Pinckney','Davie','Hampton','Moultrie','Floyd'],oh:['Harrison','Tupper','Meigs','Hull','Cass','Croghan'],ky:['Jackson','Shelby','Hopkins','Coffee','Carroll','Adair'],mo:['Howard','Dodge','Russell','Clark','Atkinson'],lc:['de Salaberry','de Rottenburg','Macdonell','Prevost','Sewell'],mar:['Sherbrooke','Smith','Coffin','Wentworth'],miami:['Pacanne','Little Turtle','Richardville','Francis Godfroy'],lenape:['Anderson','Buckongahelas','Killbuck','Netawatwees'],wyandot:['Roundhead','Splitlog','Walk-in-the-Water','Tarhe'],odawa:['Assiginack','Blackbird','Shingwauk','Egushawa'],ojibwe:['Kishkako','Keewaygooshkum','Waabojiig','Bugonaygeshig'],miss:['Quinipeno','Kahkewaquonaby','Golden Eagle'],pota:['Main Poc','Topinabee','Black Partridge','Shabbona','Metea']};
let hoverG=null,need=true,st=null,root=null,cv=null,cx=null,ov=null,cam={x:1500,y:800,z:.7},sel=null,selS=null,hoverN=null,preview=null,anim=[],raf=0,dirtyOver=true,overCv=null,provImg=null,provData=null,baseImg=null,busy=false,toast=[];
const IMG={};for(const[k,v]of Object.entries(PC)){const im=new Image();im.onload=()=>{need=true};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(v.svg);IMG[k]=im}
