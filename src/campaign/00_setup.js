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
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const TECHI={};for(const t of D.TECH)TECHI[t.id]=t;
const pk=(a,b)=>a<b?a+'|'+b:b+'|'+a,hostile=(a,b)=>!!st&&a!==b&&st.war.includes(pk(a,b)),allied=(a,b)=>a===b||!!st&&(st.ally.includes(pk(a,b))||!!BLOC(a)&&BLOC(a)===BLOC(b));
const atWar=f=>st.war.some(p=>p.split('|').includes(f));
for(const f in F){F[f].name0=F[f].name;F[f].short0=F[f].short}
for(const s of D.S){s.n0=s.n;s.k0=s.k}
const MEN=t=>({zou:480,shp:320,mi:400,gat:60,line:480,reg:480,lt:360,rif:400,can:440,mil:600,war:300,cav:320,drg:280,art:100,gen:40})[t]||400;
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
let need=true,st=null,root=null,cv=null,cx=null,ov=null,cam={x:1500,y:800,z:.7},sel=null,selS=null,hoverN=null,preview=null,anim=[],raf=0,dirtyOver=true,overCv=null,provImg=null,provData=null,baseImg=null,busy=false,toast=[];
const IMG={};for(const[k,v]of Object.entries(PC)){const im=new Image();im.onload=()=>{need=true};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(v.svg);IMG[k]=im}
