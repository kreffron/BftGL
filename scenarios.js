/* Great Lakes 1812-1866: battle scenarios. Each one defines its own ground, light and armies. */
window.SCEN=(()=>{
const PI=Math.PI,W=3200,H=2200;
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const roll=(x,y)=>8*Math.sin(x/520+1)*Math.cos(y/610)+4*Math.sin(x/230+.7)*Math.sin(y/190)+2.5*Math.sin((x-y)/410);
const swR=(s,q)=>1+.09*Math.sin(q*s.k+s.p)+.05*Math.sin(q*11+2+s.p);
const inSw=(s,x,y)=>{const dx=(x-s.x)/s.rx,dy=(y-s.y)/s.ry;return Math.hypot(dx,dy)<swR(s,Math.atan2(dy,dx))};
let seed=1;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const line=(f,a,b,st,vert)=>{const p=[];for(let t=a;t<=b;t+=st)p.push(vert?[f(t),t]:[t,f(t)]);return p};
const cluster=(n,x0,y0,x1,y1,s)=>{seed=s;const o=[];for(let i=0;i<n;i++)o.push([x0+R()*(x1-x0),y0+R()*(y1-y0),R()*.5-.25]);return o};

/* ---------------- The Thames, 5 October 1813 ---------------- */
const tRiver=y=>170+70*Math.sin(y/380)+28*Math.sin(y/131+1),tRoad=y=>tRiver(y)+130+14*Math.sin(y/170);
const tSw=[{x:2380,y:820,rx:430,ry:520,k:5,p:0},{x:1560,y:880,rx:150,ry:200,k:4,p:2}];
seed=7;const tHouses=[];for(let i=0;i<9;i++){const y=90+i*42+R()*14;tHouses.push([tRoad(y)+(i%2?60:-45)+R()*14,y,R()*.4-.2])}
const thames={id:'thames',name:'The Thames',date:'5 October 1813',place:'Upper Canada, near Moraviantown',
 blurb:"Procter's redcoats stand in open woods across the road to Moraviantown, with the river on their left. Tecumseh's warriors hold the great swamp on their right. Harrison's Kentuckians are coming up from the south, with mounted riflemen ready to charge.",
 hist:'Historically an American victory. Kentucky mounted riflemen broke the British line in minutes, and Tecumseh was killed in the fighting at the swamp.',
 win:'us',attacker:'us',defendUntil:420,works:{gb:2,us:0},edge:{gb:'n',us:'s'},face:{gb:PI/2,us:-PI/2},season:'autumn',light:'afternoon',
 water:(x,y)=>x<tRiver(y),
 height:(x,y)=>{const d=x-tRiver(y);if(d<0)return -10;let h=Math.max(.5,roll(x,y)+9);if(d<90)h=.5+(h-.5)*d/90;for(const s of tSw)if(inSw(s,x,y))h=Math.min(h,-1);return h},
 swamps:tSw,
 woods:[[520,700,190],[820,640,200],[1120,700,190],[680,930,150],[1000,980,140],[1320,560,150],[420,480,130],[1750,560,160],[2900,380,200],[2950,1500,200],[1900,1350,120],[1150,1450,110],[500,1650,150],[2600,1850,170],[1500,2080,100],[2100,250,170],[700,250,150]],
 fences:[],fields:[{x:1150,y:180,w:300,h:190,a:.08},{x:1850,y:1700,w:380,h:220,a:-.05},{x:1000,y:1750,w:300,h:200,a:.04}],
 roads:[line(tRoad,-20,H+20,40,true)],houses:tHouses,
 labels:[['River Thames',90,1250],['The great swamp',2400,1420],['Small swamp',1560,1110],['Moraviantown',tRoad(150)+230,150],["Harrison's approach",1500,2150]],
 zones:{gb:[0,0,W,1150],us:[0,1600,W,H]},
 units:[
 ['gb','line','41st Foot, left wing',700,800],['gb','line','41st Foot, right wing',1060,800],['gb','line','41st Foot, second line',880,610],
 ['gb','art','Royal Artillery 6-pounder',380,800],['gb','gen','Procter and staff',870,430,'all'],
 ['gb','war',"Tecumseh's band",2250,720,'war'],['gb','war','Warriors of the small swamp',1560,860],['gb','war','Confederacy warriors',2050,940],['gb','war','Confederacy warriors',2480,1000],
 ['us','reg','U.S. Regulars',600,1850],['us','mil','Kentucky Volunteers',950,1880],['us','mil','Kentucky Volunteers',1300,1880],['us','mil','Kentucky Volunteers',1700,1900],['us','mil','Kentucky Volunteers',2150,1900],
 ['us','cav',"Johnson's Mounted Riflemen",950,2060],['us','cav',"Johnson's Mounted Riflemen",1950,2060],['us','gen','Harrison and staff',1350,2090,'all']]};

/* ---------------- Queenston Heights, 13 October 1812 ---------------- */
const qRiver=y=>2860+40*Math.sin(y/300)+20*Math.sin(y/97),qEsc=x=>1000+70*Math.sin(x/420)+25*Math.sin(x/130);
const qEscWoods=[];for(let x=260;x<2650;x+=230)if(Math.abs(x-1750)>160)qEscWoods.push([x,qEsc(x)-20,85]);
const qPortage=[[2560,760],[2400,840],[2200,930],[2000,1030],[1850,1150],[1780,1300],[1740,1600],[1720,1900],[1700,2240]];
const queenston={id:'queenston',name:'Queenston Heights',date:'13 October 1812',place:'Upper Canada, on the Niagara River',
 blurb:'American regulars have crossed the Niagara and seized the heights above Queenston. General Brock has fallen leading a counterattack up the slope. Now General Sheaffe brings up regulars and militia from the west, with Haudenosaunee warriors under John Norton, to retake the heights.',
 hist:'Historically a British victory. Many New York militia refused to cross the river, and the Americans on the heights were pushed back to the cliffs and surrendered, Winfield Scott among them.',
 win:'gb',attacker:'gb',defendUntil:1e9,vet:{us:2},works:{us:2},quality:{us:.9},gmo:{us:-10},/* cut off on the heights, short of cartridges, the militia would not cross */edge:{gb:'w',us:'e'},face:{gb:0,us:PI},season:'autumn',light:'afternoon',
 water:(x,y)=>x>qRiver(y),
 height:(x,y)=>{const d=qRiver(y)-x;if(d<0)return -12;const p=sm(qEsc(x)-120,qEsc(x)+90,y);let h=6+roll(x,y)*.55+64*p;if(d<170)h=-3+(h+3)*sm(0,170,d);return h},
 swamps:[],
 woods:[[600,1420,200],[330,1820,180],[1000,1780,170],[1480,1980,160],[2150,2080,150],[820,1180,110],[500,430,180],[1300,330,170],[2000,240,150],...qEscWoods],
 fences:[],fields:[{x:1000,y:640,w:420,h:220,a:.05},{x:1650,y:560,w:380,h:200,a:-.08},{x:2150,y:380,w:300,h:220,a:0},{x:1330,y:1450,w:400,h:260,a:.1},{x:2080,y:1580,w:360,h:260,a:-.05}],
 roads:[qPortage,line(y=>qRiver(y)-150,-20,900,40,true)],houses:cluster(12,2440,470,2700,820,21),
 labels:[['Niagara River',3000,1300],['Queenston',2570,400],['Queenston Heights',1500,1300],['Road to Fort George',2650,70],['The escarpment',1100,930]],
 zones:{gb:[0,500,1150,W],us:[1650,1150,2780,2150]},
 units:[
 ['gb','line','49th Foot',700,1500],['gb','line','41st Foot, detachment',800,1780],['gb','can','Lincoln militia',560,1250],['gb','can','York militia',1000,780],
 ['gb','war',"Norton's warriors",950,1300,'war'],['gb','war','Haudenosaunee warriors',1050,2000],['gb','art','Royal Artillery 3-pounders',450,1650],['gb','gen','Sheaffe and staff',300,1550,'all'],
 ['us','reg','U.S. 13th Infantry',2000,1400],['us','reg','U.S. 6th and 23rd Infantry',2150,1700],['us','lt','U.S. light troops',1850,1250],['us','mil','New York militia',2400,1450],['us','reg',"Wool's regulars",1950,1650],
 ['us','art','Redan battery gun',2450,1220],['us','gen','Scott and staff',2350,1700,'all']]};

/* ---------------- Frenchtown (River Raisin), 22 January 1813 ---------------- */
const fRiver=x=>1900+50*Math.sin(x/350)+20*Math.sin(x/120+1);
const fFence=[[[1320,1440],[1880,1440]],[[1320,1440],[1300,1760]],[[1880,1440],[1900,1760]]];
const frenchtown={id:'frenchtown',name:'Frenchtown',date:'22 January 1813',place:'Michigan Territory, on the River Raisin',
 blurb:"At dawn in deep snow, Procter's regulars, Canadian militia and guns come down the road toward Frenchtown, with Roundhead's warriors sweeping round the flanks. Kentucky riflemen hold the town behind a stout picket fence. The 17th Infantry is camped in the open beside it.",
 hist:'Historically a British victory. The Kentuckians behind the fence held firm, but the regulars in the open were routed, and the whole American force surrendered.',
 win:'gb',attacker:'gb',defendUntil:1e9,vet:{us:1},works:{us:1},edge:{gb:'n',us:'s'},face:{gb:PI/2,us:-PI/2},season:'winter',light:'dawn',snow:1,
 water:()=>false,ice:(x,y)=>y>fRiver(x)&&y<fRiver(x)+150,
 height:(x,y)=>{const r=fRiver(x);if(y>r&&y<r+150)return -1.5;let h=6+roll(x,y)*.6;const d=Math.min(Math.abs(y-r),Math.abs(y-r-150));if(d<70)h=-1.5+(h+1.5)*d/70;return h},
 swamps:[],
 woods:[[600,450,220],[1500,250,200],[2500,500,230],[2900,1200,180],[300,1300,170],[2300,2150,150],[1000,2150,160]],
 fences:fFence,fields:[{x:1000,y:1100,w:500,h:260,a:0},{x:2250,y:1150,w:450,h:250,a:.05},{x:1650,y:1080,w:380,h:200,a:0},{x:700,y:1600,w:400,h:250,a:0}],
 roads:[line(x=>fRiver(x)-200,-20,W+20,40),[[1600,1440],[1600,1000],[1620,600],[1600,0]]],
 houses:[...cluster(11,1390,1500,1820,1760,31),...cluster(5,2000,1620,2250,1760,33)],
 labels:[['River Raisin (frozen)',1600,2060],['Frenchtown',1600,1880],['Road to Brownstown',1640,60]],
 zones:{gb:[0,0,W,950],us:[1000,1300,2600,1880]},
 units:[
 ['gb','line','41st Foot',1400,700],['gb','line','41st Foot',1800,700],['gb','can','Essex militia',1050,780],['gb','art','Royal Artillery 3-pounders',1600,560],
 ['gb','war',"Roundhead's band",2350,750,'war'],['gb','war','Confederacy warriors',2700,850],['gb','war','Confederacy warriors',750,800],['gb','gen','Procter and staff',1600,380,'all'],
 ['us','rif','Kentucky riflemen',1480,1458],['us','rif','Kentucky riflemen',1720,1458],['us','mil','Kentucky Volunteers',1600,1650],['us','mil','Kentucky Volunteers',1420,1650],['us','reg','U.S. 17th Infantry',2200,1520],['us','gen','Winchester and staff',1600,1800,'all']]};

/* ---------------- Lundy's Lane, 25 July 1814 ---------------- */
const lLane=x=>780+30*Math.sin(x/500),lPort=y=>2300+20*Math.sin(y/300);
const lundy={id:'lundy',name:"Lundy's Lane",date:'25 July 1814',place:'Upper Canada, near Niagara Falls',
 blurb:"Drummond's guns crown the hill where Lundy's Lane crosses the Portage Road, with redcoats and militia formed behind them. Scott's brigade attacked at sunset, and General Brown's army is now coming up as night falls. Somebody has to take those guns.",
 hist:'Historically one of the bloodiest battles of the war. The American 21st Infantry took the British guns in the dark, and both commanding generals were wounded. The Americans withdrew afterward, and both sides claimed the day.',
 win:'draw',attacker:'us',defendUntil:1e9,works:{gb:2},edge:{gb:'n',us:'s'},face:{gb:PI/2,us:-PI/2},season:'summer',light:'night',night:1,
 water:()=>false,
 height:(x,y)=>4+roll(x,y)*.5+42*Math.exp(-(((x-1600)/820)**2+((y-780)/430)**2)),
 swamps:[],
 woods:[[500,1450,200],[2750,1350,220],[2950,450,200],[350,550,180],[1950,1650,140],[1000,300,160],[2650,2050,160]],
 fences:[],fields:[{x:1100,y:1150,w:450,h:260,a:.05},{x:2000,y:1200,w:400,h:250,a:0},{x:900,y:520,w:400,h:250,a:0},{x:2650,y:800,w:380,h:240,a:.05}],
 roads:[line(lLane,-20,W+20,40),line(lPort,-20,H+20,40,true)],
 houses:[[1650,700,0],[1720,690,.1],...cluster(5,2240,690,2390,880,41)],
 labels:[["Lundy's Lane",900,740],['Portage Road',2380,1400],['Niagara Falls',3080,1000],['The hill',1600,560]],
 zones:{gb:[0,0,W,1050],us:[0,1500,W,H]},
 units:[
 ['gb','art','Royal Artillery battery',1520,760],['gb','art','Royal Artillery battery',1720,770],['gb','line','89th Foot',1620,640],['gb','line',"8th (King's) Foot",1250,800],
 ['gb','lt','Glengarry Light Infantry',2150,950],['gb','can','Incorporated Militia',2000,720],['gb','line','103rd Foot',1900,560],['gb','gen','Drummond and staff',1650,450,'all'],['gb','line',"Hercules Scott's column, Royal Scots and 104th",1300,120,null,null,{arr:420}],
 ['us','reg',"Scott's brigade, 9th and 22nd",1250,1700],['us','reg',"Scott's brigade, 11th and 25th",1600,1700],['us','reg','21st Infantry',1950,1750],['us','reg','1st and 23rd Infantry',2300,1750],
 ['us','mil',"Porter's volunteers",900,1800],['us','art','U.S. artillery',1650,1900],['us','gen','Brown and staff',1700,2020,'all']]};


/* ---------------- Detroit, 16 August 1812 ---------------- */
const dRiver=x=>1750+40*Math.sin(x/400)+15*Math.sin(x/130);
const detroit={id:'detroit',name:'Detroit',date:'16 August 1812',place:'Michigan Territory, on the Detroit River',
 blurb:"General Brock has crossed the Detroit River with regulars and militia, and Tecumseh's warriors are moving through the woods behind the town. General Hull holds Fort Detroit and the town beside it, while British guns at Sandwich fire across the river.",
 hist:"Historically, Hull surrendered Fort Detroit and his whole army without a real fight after Brock's guns opened fire and Tecumseh's warriors paraded past the fort. Here you can fight it out.",
 win:'gb',attacker:'gb',defendUntil:1e9,holdHouses:1,works:{us:2},edge:{gb:'w',us:'n'},face:{gb:0,us:PI},season:'summer',light:'afternoon',
 water:(x,y)=>y>dRiver(x)&&y<dRiver(x)+320,
 height:(x,y)=>{const r=dRiver(x);if(y>r&&y<r+320)return -10;let h=Math.max(.5,roll(x,y)*.6+8);const d=Math.min(Math.abs(y-r),Math.abs(y-r-320));if(d<80)h=.5+(h-.5)*d/80;return h},
 swamps:[],woods:[[500,700,220],[900,400,200],[1400,450,200],[2400,500,220],[2900,900,200],[300,1300,170],[2700,2150,160]],
 walls:[[[1610,1210],[1728,1210]],[[1772,1210],[1890,1210]],[[1890,1210],[1890,1490]],[[1610,1490],[1728,1490]],[[1772,1490],[1890,1490]],[[1610,1210],[1610,1490]]],
 fences:[],fields:[{x:1100,y:1100,w:400,h:250,a:.05},{x:2350,y:1080,w:380,h:220,a:0},{x:1250,y:1560,w:300,h:180,a:0}],
 roads:[line(x=>dRiver(x)-110,-20,W+20,40),[[1750,1210],[1760,800],[1740,400],[1750,0]]],
 houses:cluster(14,1960,1330,2520,1640,51),
 labels:[['Detroit River',1200,1900],['Fort Detroit',1750,1150],['Detroit',2250,1300],['Sandwich',1700,2160]],
 zones:{gb:[0,900,1150,1700],us:[1400,900,2700,1700]},
 units:[
 ['gb','line','41st Foot',700,1300],['gb','line','Royal Newfoundland Fencibles',800,1500,null,null,{men:90}],['gb','can','Essex militia',650,1100],['gb','can','Kent militia',950,1000],
 ['gb','war',"Tecumseh's warriors",900,950,'war'],['gb','war','Confederacy warriors',500,950],['gb','art','Royal Artillery 3-pounders',500,1350],['gb','art','Sandwich battery',1700,2120,null,-PI/2],['gb','gen','Brock and staff',380,1250,'all'],
 ['us','reg','4th U.S. Infantry',1750,1300],['us','art','Fort Detroit guns',1690,1270],['us','art','Fort Detroit guns',1810,1440,null,0],['us','mil','Ohio volunteers',1500,1150],['us','mil','Ohio volunteers',2050,1250],['us','mil','Michigan militia',2200,1480],['us','gen','Hull and staff',1760,1380,'all']]};

/* ---------------- Stoney Creek, 6 June 1813 ---------------- */
const sLake=x=>260+40*Math.sin(x/500)+15*Math.sin(x/140);
const stoney={id:'stoney',name:'Stoney Creek',date:'6 June 1813',place:'Upper Canada, at the head of Lake Ontario',
 blurb:"In the dark before dawn, Colonel Harvey leads about 700 British regulars, bayonets fixed, toward an American army more than twice their size, camped on Gage's farm beyond the creek. Surprise is everything. The Americans are asleep, but there are far more of them.",
 hist:'Historically a British success. In the confused night fighting both American generals, Chandler and Winder, were captured, and the Americans fell back toward the Niagara River.',
 win:'gb',attacker:'gb',defendUntil:1e9,vet:{gb:2},surprise:{us:110},quality:{us:.85},gmo:{us:-8},/* a sleeping camp, both generals taken in the dark */works:{},edge:{gb:'w',us:'e'},face:{gb:0,us:PI},season:'summer',light:'night',night:1,
 water:(x,y)=>y<sLake(x),
 height:(x,y)=>{const l=sLake(x);if(y<l)return -10;let h=Math.max(.5,roll(x,y)*.5+6+18*Math.exp(-(((x-1850)/520)**2+((y-1000)/380)**2)));const d=y-l;if(d<80)h=.5+(h-.5)*d/80;const sd=Math.abs(x-(1300+60*Math.sin(y/300)));if(sd<40)h-=4*(1-sd/40);return h},
 swamps:[],woods:[[600,1400,220],[1000,650,180],[2350,1500,220],[2750,750,200],[1400,1850,180],[300,800,170]],
 streams:[line(y=>1300+60*Math.sin(y/300),260,2220,40,true)],
 fences:[],fields:[{x:1950,y:1250,w:420,h:240,a:.05},{x:1650,y:700,w:360,h:220,a:0},{x:800,y:1050,w:300,h:220,a:0}],
 roads:[line(x=>900+20*Math.sin(x/400),-20,W+20,40)],houses:[[1800,960,0],[1860,930,.2],[2150,980,0]],
 labels:[['Lake Ontario',1600,150],['Stoney Creek',1240,1500],["Gage's farm",1830,880]],
 zones:{gb:[0,400,1100,1900],us:[1500,500,2800,1700]},
 units:[
 ['gb','line',"8th (King's) Foot",700,900,null,null,{men:240}],['gb','line','49th Foot',750,1150,null,null,{men:300}],['gb','lt','49th light company',900,780,null,null,{men:70}],['gb','gen','Harvey and staff',400,1000,'all'],
 ['us','reg','5th Infantry',1700,850],['us','reg','25th Infantry',1750,1050],['us','reg','23rd Infantry',1900,1250],
 ['us','art','U.S. artillery',1650,950],['us','drg','2nd Light Dragoons',2300,1100],['us','gen','Chandler and Winder',2100,1050,'all']]};

/* ---------------- Beaver Dams, 24 June 1813 ---------------- */
const bRoad=[[1600,2240],[1550,1900],[1650,1600],[1520,1300],[1600,1000],[1700,700],[1660,400],[1600,-40]];
const beaver={id:'beaver',name:'Beaver Dams',date:'24 June 1813',place:'Upper Canada, on the Niagara peninsula',
 blurb:"Colonel Boerstler's column is marching up the forest road to surprise FitzGibbon's outpost at DeCou's house. Warned by Laura Secord, FitzGibbon is ready, and Kahnawake and Grand River warriors are waiting unseen in the woods on both sides of the road.",
 hist:"Historically a British and Indigenous victory. The warriors fought the trapped column for about three hours, and Boerstler surrendered his whole force to FitzGibbon's handful of redcoats.",
 win:'gb',attacker:'us',defendUntil:240,ambush:'gb',ambushT:600,works:{},edge:{gb:'n',us:'s'},face:{gb:PI/2,us:-PI/2},season:'summer',light:'afternoon',
 water:()=>false,height:(x,y)=>Math.max(.5,roll(x,y)*.7+9),swamps:[],
 woods:[[1100,1820,300],[2100,1820,300],[1000,1220,320],[2200,1220,320],[1050,620,300],[2150,620,300],[600,300,250],[2700,300,250],[500,1550,260],[2800,1550,260],[300,2050,220],[2950,2050,220],[400,900,240],[2850,950,240]],
 fences:[],fields:[{x:1700,y:250,w:360,h:200,a:.05}],roads:[bRoad],houses:[[1720,330,0],[1790,300,.2]],
 labels:[["DeCou's house",1760,200],['Road to Beaver Dams',1500,1450]],
 zones:{gb:[0,0,W,1450],us:[1300,1500,1900,2160]},
 units:[
 ['gb','war',"Ducharme's Kahnawake warriors",1250,1150,'war',0],['gb','war','Kahnawake warriors',1950,1050,null,PI],['gb','war',"Kerr's Grand River warriors",1300,700,null,0],['gb','war','Grand River warriors',2000,650,null,PI],
 ['gb','line',"FitzGibbon's 49th",1680,330,null,null,{men:50}],['gb','gen','FitzGibbon',1740,260,'all'],
 ['us','reg','14th Infantry',1580,1660],['us','reg','14th Infantry',1610,1860],['us','art','U.S. guns',1600,2010,null,null,{men:20}],['us','drg','U.S. light dragoons',1640,1550,null,null,{men:40}],['us','gen','Boerstler and staff',1600,2090,'all']]};

/* ---------------- Lake Erie, 10 September 1813 ---------------- */
const isl=[[620,1700,190,120],[380,1930,120,90],[2900,320,150,100],[300,350,110,80]];
const inIsl=(x,y)=>isl.some(([cx,cy,rx,ry])=>((x-cx)/rx)**2+((y-cy)/ry)**2<1);
const lakeerie={id:'lakeerie',type:'naval',name:'Lake Erie',date:'10 September 1813',place:'Western Lake Erie, near Put-in-Bay',
 blurb:"Commander Perry's new-built squadron has sailed out of Put-in-Bay to meet Barclay's British squadron. The wind has backed to the southeast, giving the Americans the weather gauge. Perry's brigs carry short-range carronades. Barclay's ships carry more long guns and want to fight at a distance.",
 hist:"Historically a decisive American victory. Perry's flagship Lawrence was shattered, so he was rowed to the Niagara, broke the British line and took the whole squadron. He reported: 'We have met the enemy and they are ours.'",
 win:'us',attacker:'us',defendUntil:0,quality:{gb:.6},works:{},edge:{gb:'n',us:'s'},face:{gb:-.5,us:-2.4},season:'summer',light:'afternoon',wind:-3*PI/4,
 water:(x,y)=>!inIsl(x,y),height:(x,y)=>{let h=-20;for(const[cx,cy,rx,ry]of isl){const d=((x-cx)/rx)**2+((y-cy)/ry)**2;if(d<1.3)h=Math.max(h,-6+18*(1-d))}return h},
 swamps:[],woods:isl.map(([x,y,rx])=>[x,y,rx*.6]),fences:[],fields:[],roads:[],houses:[],
 labels:[['South Bass Island',620,1540],['Lake Erie',1600,1100]],
 zones:{gb:[400,250,1900,1050],us:[1700,1150,3100,2100]},
 units:[
 ['gb','ship','Detroit',1000,700,null,null,{L:17,C:2,hull:110,men:150,sp:.9}],['gb','ship','Queen Charlotte',1200,600,null,null,{L:3,C:14,hull:95,men:120}],
 ['gb','brig','Lady Prevost',1300,550,null,null,{L:1,C:12,hull:60,men:80,len:30}],['gb','brig','Hunter',1100,650,null,null,{L:6,C:4,hull:40,men:45,len:28}],
 ['gb','schr','Little Belt',1400,500,null,null,{L:3,piv:1,hull:22,men:20}],['gb','schr','Chippawa',900,750,null,null,{L:1,piv:1,hull:18,men:15}],
 ['us','brig','Lawrence',2470,1580,null,null,{L:2,C:18,hull:90,men:130}],['us','brig','Niagara',2650,1460,null,null,{L:2,C:18,hull:90,men:130}],
 ['us','schr','Caledonia',2560,1520,null,null,{L:3,piv:1,hull:45,men:50,len:30,sp:.85}],['us','schr','Ariel',2380,1640,null,null,{L:4,piv:1,hull:25,men:40}],['us','schr','Scorpion',2300,1700,null,null,{L:1,C:1,piv:1,hull:22,men:35}]]};

/* ---------------- Crysler's Farm, 11 November 1813 ---------------- */
const crRiver=x=>300+40*Math.sin(x/450)+15*Math.sin(x/120);
const crRav=[y=>1350+50*Math.sin(y/260),y=>2150+50*Math.sin(y/240+1)];
const crysler={id:'crysler',name:"Crysler's Farm",date:'11 November 1813',place:'Upper Canada, on the St. Lawrence',
 blurb:"An American army heading down the St. Lawrence toward Montreal has turned to deal with the British force dogging its rear. Colonel Morrison's outnumbered regulars, Voltigeurs and Mohawk warriors wait in the muddy, fenced fields of John Crysler's farm, cut by ravines. A cold rain has soaked everything.",
 hist:"Historically a British victory. Morrison's line held the fields, the 89th broke a charge by the American dragoons, and the American advance on Montreal was abandoned.",
 win:'gb',attacker:'us',defendUntil:1e9,vet:{gb:1},quality:{us:.85},weather:'rain',works:{gb:2},edge:{gb:'w',us:'e'},face:{gb:0,us:PI},season:'autumn',light:'dawn',
 water:(x,y)=>y<crRiver(x),
 height:(x,y)=>{const r=crRiver(x);if(y<r)return -10;let h=Math.max(.5,roll(x,y)*.5+7);const d=y-r;if(d<80)h=.5+(h-.5)*d/80;for(const f of crRav){const q=Math.abs(x-f(y));if(q<60)h-=9*(1-q/60)**1.5}return h},
 swamps:[],woods:[[600,1980,300],[1500,2030,300],[2400,1980,300],[3050,1750,250],[250,700,200]],
 streams:crRav.map(f=>line(f,330,2220,40,true)),
 fences:[[[950,500],[950,1150]],[[950,1250],[950,1700]],[[1650,600],[1650,1350]],[[400,1450],[900,1450]]],
 fields:[{x:700,y:900,w:450,h:500,a:0},{x:1700,y:900,w:500,h:500,a:.04},{x:2600,y:1000,w:500,h:550,a:-.03},{x:1700,y:1550,w:450,h:250,a:0}],
 roads:[line(x=>crRiver(x)+120,-20,W+20,40)],houses:[[800,480,0],[870,450,.2],[2800,500,0]],
 labels:[['St. Lawrence River',1600,180],["Crysler's farm",820,380],['Ravine',1350,1800],['Ravine',2150,1800]],
 zones:{gb:[0,400,1150,1800],us:[1900,400,3100,1800]},
 units:[
 ['gb','line','49th Foot',850,800],['gb','line','89th Foot',850,1200],['gb','lt','Canadian Voltigeurs',1050,1550],['gb','can','Canadian Fencibles',650,1000],
 ['gb','war','Mohawk warriors',1050,1750],['gb','art','Royal Artillery 6-pounders',750,620],['gb','gen','Morrison and staff',420,1000,'all'],
 ['us','reg','1st Brigade',2250,800],['us','reg','2nd Brigade',2300,1150],['us','reg','3rd Brigade',2350,1500],['us','drg','2nd Light Dragoons',2550,650],['us','art','U.S. artillery',2150,1000],['us','gen','Boyd and staff',2750,1100,'all']]};

/* ---------------- Chippawa, 5 July 1814 ---------------- */
const chRiver=y=>2900+40*Math.sin(y/320),chCreek=x=>330+30*Math.sin(x/380);
const chippawa={id:'chippawa',name:'Chippawa',date:'5 July 1814',place:'Upper Canada, above Niagara Falls',
 blurb:"General Riall has marched his regulars over the Chippawa bridge to attack. Across the plain stands Winfield Scott's brigade, dressed in grey because blue cloth ran short. Riall takes them for militia. In the woods to the west, Porter's volunteers and Seneca warriors are already skirmishing with the Grand River warriors.",
 hist:"Historically an American victory. Scott's regulars stood up to British regulars in the open and drove them back across the Chippawa. It was a turning point in the American army's confidence.",
 win:'us',attacker:'gb',defendUntil:300,vet:{us:2},works:{gb:1,us:2},edge:{gb:'n',us:'s'},face:{gb:PI/2,us:-PI/2},season:'summer',light:'afternoon',
 water:(x,y)=>x>chRiver(y)||(y<chCreek(x)&&y>chCreek(x)-140&&Math.abs(x-2600)>45),
 height:(x,y)=>{if(x>chRiver(y))return -10;const c=chCreek(x);if(y<c&&y>c-140&&Math.abs(x-2600)>45)return -9;return Math.max(.5,roll(x,y)*.4+6)},
 swamps:[],woods:[[500,1200,300],[700,700,260],[450,1750,260],[1000,1500,200],[300,300,200]],
 streams:[line(x=>1900+30*Math.sin(x/300),-20,2880,40)],
 fences:[],fields:[{x:1700,y:1250,w:500,h:350,a:0},{x:2300,y:1200,w:450,h:320,a:.04},{x:1600,y:650,w:420,h:250,a:0}],
 roads:[line(y=>chRiver(y)-170,-20,H+20,40,true)],houses:[[2650,250,0],[2720,230,.1],[2380,1960,0]],
 labels:[['Niagara River',3020,1200],['Chippawa Creek',1600,240],["Street's Creek",1500,1980]],
 zones:{gb:[600,420,2850,1000],us:[600,1400,2850,1850]},
 units:[
 ['gb','line','1st Foot (Royal Scots)',1500,800],['gb','line','100th Foot',1900,800],['gb','line',"8th (King's) Foot",2300,850],['gb','art','Royal Artillery',2100,650],['gb','art','Royal Artillery',1700,650],
 ['gb','war','Grand River warriors',900,900],['gb','can','Lincoln militia',800,700],['gb','gen','Riall and staff',1900,520,'all'],
 ['us','reg','9th Infantry',1500,1600,null,null,{coat:'#8b8a80'}],['us','reg','11th Infantry',1950,1600,null,null,{coat:'#8b8a80'}],['us','reg','22nd and 25th Infantry',2350,1650,null,null,{coat:'#8b8a80'}],
 ['us','art',"Towson's artillery",2550,1550],['us','mil',"Porter's volunteers",900,1550],['us','war','Seneca warriors',750,1650],['us','gen','Scott and staff',1900,1760,'all']]};

/* ---------------- Saint-Denis, 23 November 1837 ---------------- */
const sdRiver=y=>2720+60*Math.sin(y/400)+20*Math.sin(y/137),sdRoad=y=>sdRiver(y)-260+18*Math.sin(y/210);
seed=23;const sdHouses=[];for(let i=0;i<16;i++){const y=980+i*48+R()*20;sdHouses.push([sdRoad(y)+(i%2?75:-70)+R()*20,y,R()*.3-.15])}
sdHouses.push([sdRoad(1010)+95,1010,0],[sdRoad(1010)+150,985,.1],[sdRoad(1330)-150,1330,0]);
const stdenis={id:'stdenis',name:'Saint-Denis',date:'23 November 1837',place:'Lower Canada, on the Richelieu River',
 sides:{gb:{n:'British regulars',c:'#b5232b'},us:{n:'Patriotes',c:'#3a8a4a'}},
 blurb:"Colonel Gore's column has marched all night from Sorel through freezing rain and knee-deep mud to arrest the Patriote leaders. At Saint-Denis, Wolfred Nelson's men are waiting: a few hundred with muskets, the rest with pikes and pitchforks, holding the stone Saint-Germain house and the houses along the road. Across the river, more Patriotes are gathering at Saint-Antoine.",
 hist:"Historically a Patriote victory, the rebels' only one. After six hours Gore's exhausted regulars withdrew, leaving a howitzer stuck in the mud. Two days later the British won at Saint-Charles, and the rising in the Richelieu valley was over.",
 win:'us',attacker:'gb',defendUntil:360,works:{us:2},gmo:{gb:-16},quality:{gb:.75},holdHouses:1,/* a night march through freezing mud; the Patriotes fought from stone houses */edge:{gb:'n',us:'s'},face:{gb:PI/2,us:-PI/2},season:'autumn',light:'dawn',weather:'rain',
 water:(x,y)=>x>sdRiver(y),height:(x,y)=>x>sdRiver(y)?-10:Math.max(.5,roll(x,y)*.35+5),
 swamps:[{x:1200,y:700,rx:380,ry:260,k:5,p:1},{x:900,y:1500,rx:300,ry:240,k:4,p:3}],
 woods:[[400,500,220],[300,1300,200],[600,1900,200],[1400,2050,180],[2300,2100,150]],
 streams:[line(x=>620+40*Math.sin(x/300),-20,2600,40)],
 fences:[line(y=>sdRoad(y)-180,380,900,40,true),line(y=>sdRoad(y)-420,1150,1800,40,true),[[1500,880],[2300,880]]],
 fields:[{x:1700,y:420,w:500,h:300,a:0},{x:1500,y:1200,w:420,h:320,a:.04},{x:1700,y:1900,w:450,h:250,a:0}],
 roads:[line(y=>sdRoad(y),-20,H+20,40,true)],houses:sdHouses,
 labels:[['Richelieu River',2950,1100],['Saint-Germain house',sdRoad(1010)+130,930],['Church of Saint-Denis',sdRoad(1330)-150,1400],['Road from Sorel',sdRoad(150)-160,120],['Saint-Antoine, across the river',2980,1750]],
 zones:{gb:[1200,60,2620,620],us:[1300,900,2620,1900]},
 units:[
 ['gb','line','24th Foot',1850,330,null,null,{men:120}],['gb','line','32nd Foot',2120,300,null,null,{men:120}],['gb','line','66th Foot',2350,380,null,null,{men:90}],
 ['gb','art','Royal Artillery howitzer',2120,200,null,null,{men:20}],['gb','drg','Royal Montreal Cavalry',1700,250,null,null,{men:20}],['gb','gen','Gore and staff',2150,110,'all'],
 ['us','mil','Patriotes in the Saint-Germain house',sdRoad(1010)+110,1030,null,null,{men:70,coat:'#5e4e36'}],['us','mil','Patriotes of Saint-Denis',sdRoad(1100)-120,1120,null,null,{men:130,coat:'#5e4e36'}],
 ['us','mil','Patriotes along the road',sdRoad(1250)+60,1250,null,null,{men:110,coat:'#6b5a3e'}],['us','mil','Men with pikes and pitchforks',sdRoad(1450)-80,1450,null,null,{men:140,coat:'#7a6a4a',vet:-1}],
 ['us','mil','Volunteers from Saint-Antoine',sdRoad(1750)+120,1750,null,null,{men:120,coat:'#6b5a3e',arr:240}],['us','mil','Men from Saint-Ours',sdRoad(1850)+120,1850,null,null,{men:130,coat:'#6b5a3e',arr:400}],['us','gen','Nelson and staff',sdRoad(1350)-60,1380,'all']]};

/* ---------------- Ridgeway, 2 June 1866 ---------------- */
const rwRidge=x=>820+50*Math.sin(x/500),rwRoad=y=>1600+30*Math.sin(y/350);
const ridgeway={id:'ridgeway',name:'Ridgeway',date:'2 June 1866',place:'Canada West, near Fort Erie',
 sides:{gb:{n:'Canadian militia',c:'#b5232b'},us:{n:'Fenians',c:'#2f7a3a'}},
 blurb:"General O'Neill's Fenians, most of them Union and Confederate veterans, crossed the Niagara in the night and hold Limestone Ridge. Lieutenant-Colonel Booker has come up by train with the Queen's Own Rifles and the 13th Battalion of Hamilton: brave, keen, and most of them under fire for the first time.",
 hist:"Historically a Fenian victory. The militia drove in the Fenian skirmishers, but a false alarm of cavalry made Booker form square; the veterans charged, and the militia broke. O'Neill withdrew across the river the next day, and the raids helped push the colonies toward Confederation.",
 win:'us',attacker:'gb',defendUntil:300,vet:{us:2},works:{us:1},gmo:{gb:-14},quality:{gb:.85},/* green militia against veterans, and a false alarm of cavalry */edge:{gb:'s',us:'n'},face:{gb:-PI/2,us:PI/2},season:'summer',light:'dawn',
 tech:{gb:{inf:{rg:1.4,acc:1.35},light:{rg:1.25,acc:1.2}},us:{inf:{rg:1.4,acc:1.35},light:{rg:1.25,acc:1.2}}},
 water:()=>false,height:(x,y)=>Math.max(.5,roll(x,y)*.3+4+11*Math.exp(-(((y-rwRidge(x))/260)**2))),swamps:[],
 woods:[[600,700,260],[2600,650,280],[300,1300,200],[2900,1400,220],[1100,350,200],[2100,300,200],[800,1700,160]],
 fences:[line(x=>rwRidge(x)+120,300,2900,40),line(x=>1300+20*Math.sin(x/200),600,2600,40),line(y=>rwRoad(y)-200,1000,1900,40,true),line(y=>rwRoad(y)+220,1000,1900,40,true)],
 fields:[{x:1300,y:1100,w:450,h:300,a:0},{x:1950,y:1150,w:420,h:280,a:.03},{x:1250,y:1650,w:400,h:250,a:0},{x:2050,y:1700,w:380,h:240,a:0},{x:1600,y:450,w:380,h:220,a:0}],
 roads:[line(y=>rwRoad(y),-20,H+20,40,true),line(x=>2060+10*Math.sin(x/400),-20,W+20,40)],houses:[[rwRoad(1250)+80,1250,0],[rwRoad(600)-90,600,.1],[rwRoad(2000)+70,2000,0],[rwRoad(2000)+140,1980,.1]],
 labels:[['Limestone Ridge',2300,rwRidge(2300)-90],['Ridge Road',rwRoad(1450)+60,1450],['Railway to Ridgeway station',2500,2000],["Bertie farms",1300,1050]],
 zones:{us:[400,560,2800,1000],gb:[700,1650,2600,2150]},
 units:[
 ['us','reg','13th Fenian Regiment (Tennessee)',1200,820,null,null,{coat:'#2a3550',legs:'#6f86a8',men:220}],['us','reg','18th Fenian Regiment (Ohio)',1650,800,null,null,{coat:'#2a3550',legs:'#6f86a8',men:220}],
 ['us','reg','7th Fenian Regiment (Buffalo)',2100,830,null,null,{coat:'#2f4a2f',legs:'#6f86a8',men:200}],['us','rif','Fenian skirmishers',1650,1050,null,null,{coat:'#2a3550',men:120}],['us','gen',"O'Neill and staff",1650,640,'all'],
 ['gb','rif',"Queen's Own Rifles",1350,1800,null,null,{coat:'#1f3a26',legs:'#1f2a20',men:240}],['gb','rif',"Queen's Own Rifles",1850,1800,null,null,{coat:'#1f3a26',legs:'#1f2a20',men:220}],
 ['gb','line','13th Battalion (Hamilton)',1600,1980,null,null,{men:260}],['gb','can','York and Caledonia rifle companies',2200,1950,null,null,{men:110}],['gb','gen','Booker and staff',1600,2110,'all']]};


/* ---------------- Châteauguay, 26 October 1813 ---------------- */
const cgRiver=y=>2250+70*Math.sin(y/420)+25*Math.sin(y/150+2),cgRoad=y=>cgRiver(y)-170+15*Math.sin(y/230);
const cgRav=[x=>760+40*Math.sin(x/260),x=>1180+35*Math.sin(x/300+1)];
const chateauguay={id:'chateauguay',name:'Châteauguay',date:'26 October 1813',place:'Lower Canada, on the Châteauguay River',
 blurb:"General Hampton's army is marching on Montreal by the Châteauguay road. Lieutenant-Colonel de Salaberry has felled trees across the road and the woods, behind a line of ravines. His Voltigeurs, Fencibles, militia and Kahnawake warriors are hidden in the forest. An American column under Colonel Purdy has crossed the river at night to turn the position from the far bank.",
 hist:"Historically a Canadian victory. Bugles sounding all through the woods convinced Hampton he faced a much larger force. Purdy's column was lost in the swamps of the far bank and driven back at the ford, and Hampton turned for home. Montreal was safe.",
 win:'gb',attacker:'us',defendUntil:1e9,vet:{gb:2},quality:{us:.82},gmo:{us:-5},works:{gb:3},edge:{gb:'n',us:'s'},face:{gb:PI/2,us:-PI/2},season:'autumn',light:'afternoon',
 water:(x,y)=>Math.abs(x-cgRiver(y))<55&&!(Math.abs(y-1500)<40),
 height:(x,y)=>{const d=Math.abs(x-cgRiver(y));if(d<55&&!(Math.abs(y-1500)<40))return -9;let h=Math.max(.5,roll(x,y)*.6+8);if(d<140)h=.5+(h-.5)*Math.max(0,d-55)/85;for(const f of cgRav){const q=Math.abs(y-f(x));if(q<55&&x<cgRiver(y)-60)h-=8*(1-q/55)**1.5}return h},
 swamps:[{x:2800,y:1150,rx:300,ry:420,k:5,p:1}],
 woods:[[500,500,330],[1100,450,300],[1700,500,280],[450,1050,300],[1000,1000,260],[1500,980,240],[2750,500,300],[2950,1700,280],[600,1700,280],[1200,1800,260],[1750,1650,220],[2700,2050,220]],
 streams:cgRav.map(f=>line(f,-20,2150,40)),
 fences:[[[300,700],[2140,700]],[[400,1130],[2120,1130]]],
 fields:[{x:1500,y:2050,w:420,h:200,a:0}],
 roads:[line(cgRoad,-20,H+20,40,true)],houses:[[cgRoad(2060)-80,2060,0],[cgRoad(2100)+60,2100,.1]],
 labels:[['Châteauguay River',cgRiver(300)+90,300],['The ford',cgRiver(1500)+80,1500],['Abatis',1200,660],['Ravine',800,cgRav[0](800)+40],["Hampton's road",cgRoad(2100)-140,2120]],
 zones:{gb:[200,200,3100,1050],us:[400,1450,3100,2150]},
 units:[
 ['gb','lt','Canadian Voltigeurs',1600,980,null,null,{coat:'#6b6f6a'}],['gb','can','Canadian Fencibles',1100,880],['gb','can','Select Embodied Militia',1900,850],
 ['gb','war','Kahnawake warriors',700,950],['gb','can','Militia at the ford',2700,1300],['gb','lt','Voltigeurs, second line',1500,560,null,null,{coat:'#6b6f6a'}],['gb','gen','de Salaberry and staff',1400,420,'all'],
 ['us','reg','4th Infantry',1500,1650],['us','reg','10th and 31st Infantry',1900,1700],['us','reg','33rd Infantry',1100,1700],['us','reg',"Purdy's column",2750,1850],
 ['us','drg','Light dragoons',1800,1950],['us','art','U.S. artillery',1600,1900],['us','gen','Hampton and staff',1700,2080,'all']]};

/* ---------------- Lake Champlain, 11 September 1814 ---------------- */
const lcHead=(x,y)=>y<620+0.35*(x-2200)&&x>2050,lcShore=y=>420+60*Math.sin(y/300);
const lcIsl=[[1100,1800,120,80]];
const champlain={id:'champlain',type:'naval',name:'Lake Champlain',date:'11 September 1814',place:'Plattsburgh Bay, New York',
 blurb:"Captain Downie's squadron rounds Cumberland Head to attack. Commodore Macdonough has anchored across Plattsburgh Bay, with springs on his cables so his ships can swing to bring fresh broadsides to bear. The British army waits ashore to storm Plattsburgh as soon as the lake is won. The wind is light and fitful from the north.",
 hist:"Historically a decisive American victory. Downie was killed early. When Saratoga's engaged side was wrecked, Macdonough wound her round on her anchors and fought on with a fresh broadside, and Confiance struck. Prevost called off the land attack and the British army withdrew to Canada.",
 win:'us',attacker:'gb',defendUntil:0,quality:{gb:.85},works:{},edge:{gb:'n',us:'s'},face:{gb:PI/2,us:-PI/2},season:'autumn',light:'afternoon',wind:3*PI/4,
 water:(x,y)=>x>lcShore(y)&&!lcHead(x,y)&&!lcIsl.some(([cx,cy,rx,ry])=>((x-cx)/rx)**2+((y-cy)/ry)**2<1),
 height:(x,y)=>{let h=-20;const sh=x-lcShore(y);if(sh<80)h=Math.max(h,4-sh*.15);if(lcHead(x,y))h=Math.max(h,6);for(const[cx,cy,rx,ry]of lcIsl){const d=((x-cx)/rx)**2+((y-cy)/ry)**2;if(d<1.3)h=Math.max(h,-6+16*(1-d))}return h},
 swamps:[],woods:[[200,900,180],[2700,250,220],[2900,500,160],...lcIsl.map(([x,y,rx])=>[x,y,rx*.6])],fences:[],fields:[],roads:[],houses:[[300,1500,0],[260,1560,.1],[330,1620,0],[250,1680,.2]],
 labels:[['Cumberland Head',2750,420],['Plattsburgh',200,1450],['Crab Island',1100,1930],['Plattsburgh Bay',2300,1000]],
 zones:{gb:[1000,150,2400,800],us:[900,1150,2700,1650]},
 units:[
 ['gb','ship','Confiance',1700,450,null,null,{L:27,C:6,hull:130,men:270}],['gb','brig','Linnet',1350,520,null,null,{L:16,hull:60,men:100}],
 ['gb','schr','Chubb',1950,560,null,null,{L:1,C:10,hull:30,men:40}],['gb','schr','Finch',2150,600,null,null,{L:4,C:7,hull:30,men:40}],
 ['gb','schr','Gunboats',1200,350,null,null,{L:1,piv:1,hull:14,men:35,len:16}],['gb','schr','Gunboats',2050,350,null,null,{L:1,piv:1,hull:14,men:35,len:16}],
 ['us','brig','Eagle',1300,1350,null,null,{L:8,C:12,hull:65,men:140}],['us','ship','Saratoga',1650,1380,null,null,{L:8,C:18,hull:100,men:210}],
 ['us','schr','Ticonderoga',2000,1400,null,null,{L:12,C:5,hull:55,men:110,len:30}],['us','schr','Preble',2300,1420,null,null,{L:7,hull:25,men:30}],
 ['us','schr','Gunboats',1500,1550,null,null,{L:1,piv:1,hull:14,men:35,len:16}],['us','schr','Gunboats',1900,1560,null,null,{L:1,piv:1,hull:14,men:35,len:16}],
 ['us','bat','Crab Island battery',1100,1720,null,null,{L:2,hull:60,men:40}]]};

/* ---------------- Tippecanoe, 7 November 1811 ---------------- */
const tpCreek=y=>560+60*Math.sin(y/330)+22*Math.sin(y/97+1);
const tpSw=[{x:2650,y:1150,rx:420,ry:620,k:5,p:1},{x:2250,y:1900,rx:260,ry:180,k:4,p:3}];
const tpKnoll=(x,y)=>Math.exp(-(((x-1500)/520)**2+((y-1150)/360)**2));
const tippecanoe={id:'tippecanoe',name:'Tippecanoe',date:'7 November 1811',place:'Indiana Territory, near Prophetstown',
 sides:{gb:{n:"The Prophet's warriors",c:'#9a4a26'},us:{n:"Harrison's army",c:'#2f4f8f'}},
 blurb:"Governor Harrison's army has camped for the night on a wooded knoll between Burnet's Creek and a wet prairie, a mile from Prophetstown. Tenskwatawa, the Prophet, has promised his warriors that the soldiers' bullets will not hurt them. In the cold dark before dawn they creep up on the camp from every side.",
 hist:"Historically an American victory, but a costly one. Harrison's men held the camp until daylight and drove the warriors off, and the next day burned the empty Prophetstown. Tecumseh, away in the south, came home to find his confederacy shaken but far from broken.",
 win:'us',attacker:'gb',defendUntil:1e9,quality:{gb:.85},gmo:{gb:-6},works:{},edge:{gb:'n',us:'s'},face:{gb:PI/2,us:-PI/2},season:'autumn',light:'night',night:1,
 water:(x,y)=>x<tpCreek(y)&&x>tpCreek(y)-60,
 height:(x,y)=>{const c=tpCreek(y);if(x<c&&x>c-60)return -4;let h=Math.max(.5,roll(x,y)*.5+5+16*tpKnoll(x,y));const d=Math.min(Math.abs(x-c),Math.abs(x-c+60));if(d<70)h=.5+(h-.5)*d/70;if(x<c-60)h=Math.max(.5,h*.8+6);for(const s of tpSw)if(inSw(s,x,y))h=Math.min(h,-1);return h},
 swamps:tpSw,
 woods:[[1500,1150,520],[900,600,260],[1100,1700,240],[2000,600,230],[300,900,260],[250,1700,230],[1800,1850,200],[2900,300,200]],
 streams:[line(tpCreek,-20,H+20,40,true)],
 fences:[],fields:[{x:2550,y:350,w:420,h:240,a:.1}],roads:[line(x=>1180+80*Math.sin(x/600),-20,W+20,40)],houses:[[2600,260,0],[2680,300,.3],[2540,330,-.2],[2720,240,.1]],
 labels:[["Burnet's Creek",470,1950],['Wet prairie',2650,1500],["Harrison's camp",1500,950],['Toward Prophetstown',2550,170]],
 zones:{gb:[0,0,W,650],us:[1050,850,1950,1450]},
 units:[
 ['gb','war',"Kickapoo warriors",900,450,'war',PI/2,{men:80}],['gb','war','Shawnee warriors',1400,420,null,null,{men:80}],['gb','war','Potawatomi warriors',1950,470,null,null,{men:80}],['gb','war','Winnebago warriors',2300,800,null,PI,{men:80}],
 ['gb','war','Ottawa and Ojibwe warriors',1500,1650,null,-PI/2,{arr:240,men:70}],['gb','sco','Scouts on the creek',650,850],['gb','gen','White Loon and Stone Eater',1450,250,'all'],
 ['us','reg','4th U.S. Infantry',1500,980,null,-PI/2,{men:350}],['us','mil','Indiana militia',1200,1100,null,PI,{men:170}],['us','mil','Indiana militia',1800,1100,null,0,{men:170}],['us','mil','Indiana militia',1500,1320,null,PI/2,{men:170}],
 ['us','rif','Kentucky volunteers',1350,1250,null,PI/2,{men:100}],['us','drg','Indiana dragoons',1650,1260,null,null,{men:90}],['us','gen','Harrison and staff',1500,1150,'all']]};

/* ---------------- York, 27 April 1813 ---------------- */
const yShore=x=>1700+50*Math.sin(x/420)+40*Math.sin(x/170+.4);
const york={id:'york',name:'York',date:'27 April 1813',place:'Upper Canada, the capital on Lake Ontario',
 blurb:"Chauncey's squadron has carried General Dearborn's army to York, the little capital of Upper Canada. Brigadier Pike's men are wading ashore west of the town under covering fire from the ships. General Sheaffe has a few hundred regulars, the town militia and some Mississauga and Ojibwe warriors to hold Fort York and the shore.",
 hist:"Historically an American victory. Sheaffe fell back, and as his men left they fired the fort's grand magazine: the blast killed or wounded more than two hundred Americans, Pike among them. The Americans burned the parliament buildings, and the next year the British burned Washington.",
 win:'us',attacker:'us',defendUntil:300,holdHouses:1,works:{gb:1},quality:{us:.88},edge:{gb:'e',us:'w'},face:{gb:PI,us:0},season:'spring',light:'afternoon',
 water:(x,y)=>y>yShore(x),
 height:(x,y)=>{const s=yShore(x);if(y>s)return -10;let h=Math.max(.5,roll(x,y)*.6+8);const d=s-y;if(d<120)h=.5+(h-.5)*d/120;return h},
 swamps:[],woods:[[300,1100,300],[700,700,280],[1100,1250,200],[400,400,230],[1300,500,220],[2900,400,200],[2500,700,180]],
 walls:[[[1590,1330],[1700,1330]],[[1740,1330],[1850,1330]],[[1850,1330],[1850,1560]],[[1590,1330],[1590,1560]]],
 fences:[],fields:[{x:2200,y:900,w:340,h:200,a:.05},{x:2700,y:1050,w:300,h:200,a:0}],
 roads:[line(x=>yShore(x)-260+30*Math.sin(x/500),-20,W+20,40),[[1720,1330],[1700,900],[1720,400],[1700,0]]],
 houses:cluster(16,2200,1180,2900,1500,61),
 labels:[['Lake Ontario',1400,2050],['Fort York',1720,1270],['York',2600,1120],['The western battery',1150,1580],['Landing place',450,1780]],
 zones:{gb:[1500,900,3000,1600],us:[150,1350,900,1720]},
 units:[
 ['us','rif',"Forsyth's riflemen",420,1580,null,0,{men:150}],['us','reg','15th Infantry',560,1480],['us','reg','16th Infantry',680,1620],['us','reg','6th Infantry',430,1420],['us','reg','21st Infantry',780,1500,null,null,{arr:120}],
 ['us','art','U.S. artillery',560,1680,null,0,{men:30}],['us','gen','Pike and staff',350,1500,'all'],
 ['gb','line',"8th (King's) Foot grenadiers",1100,1450,null,PI,{men:110}],['gb','line','Royal Newfoundland Fencibles',1350,1500,null,PI,{men:90}],['gb','lt','Glengarry Light Infantry',1250,1200,null,PI,{men:90}],
 ['gb','war','Mississauga and Ojibwe warriors',800,1100,'war',PI],['gb','can','York militia',1900,1200,null,PI],['gb','can','York militia',2050,1350,null,PI],
 ['gb','art','Western battery',1150,1560,null,PI],['gb','art','Fort York guns',1700,1500,null,PI],['gb','gen','Sheaffe and staff',2000,1050,'all']]};

/* ---------------- Fort Meigs, 5 May 1813 ---------------- */
const fmRiver=x=>1780+60*Math.sin(x/520)+20*Math.sin(x/160);
const fortmeigs={id:'fortmeigs',name:'Fort Meigs',date:'5 May 1813',place:'Ohio, on the Maumee River',
 blurb:"Procter's guns have pounded Fort Meigs across the Maumee for five days. Now Colonel Dudley's Kentuckians have come down the river in boats and landed on the north bank, to storm the British batteries and spike the guns. In the woods beyond, Tecumseh's warriors are waiting.",
 hist:"Historically a British and Indigenous victory on the north bank. Dudley's men took the batteries, then chased the warriors into the woods and were cut off; of some 800 Kentuckians, only about 150 got back to the fort. Across the river a sortie from the fort did better, but Procter's siege had failed by the end of the week.",
 win:'gb',attacker:'us',defendUntil:180,ambush:'gb',ambushT:420,works:{gb:1},edge:{gb:'n',us:'s'},face:{gb:PI/2,us:-PI/2},season:'spring',light:'afternoon',
 water:(x,y)=>y>fmRiver(x),
 height:(x,y)=>{const r=fmRiver(x);if(y>r)return -10;let h=Math.max(.5,roll(x,y)*.6+10+8*sm(1500,1100,y));const d=r-y;if(d<140)h=.5+(h-.5)*d/140;return h},
 swamps:[{x:500,y:600,rx:260,ry:200,k:4,p:2}],woods:[[600,900,330],[1100,500,300],[2000,450,320],[2700,800,300],[300,300,230],[1600,150,220],[2900,1350,220]],
 fences:[],fields:[],roads:[line(x=>fmRiver(x)-180+20*Math.sin(x/300),-20,W+20,40)],houses:[],
 labels:[['Maumee River',800,2050],['Toward Fort Meigs',2400,2050],['British batteries',1700,1430],['Old Fort Miami',2600,1250]],
 zones:{gb:[300,200,3000,1350],us:[600,1450,2400,1720]},
 units:[
 ['us','mil','Kentucky militia',900,1600],['us','mil','Kentucky militia',1200,1620],['us','mil','Kentucky militia',1500,1640],['us','mil','Kentucky militia',1800,1630],['us','rif','Kentucky riflemen',2100,1600,null,null,{men:120}],['us','gen','Dudley and staff',1300,1700,'all'],
 ['gb','art','Gun battery',1550,1460,null,PI/2],['gb','art','Gun battery',1850,1470,null,PI/2],['gb','can','Essex militia',1700,1330,null,PI/2],
 ['gb','war',"Tecumseh's warriors",900,950,'war',PI/2],['gb','war','Confederacy warriors',1300,880,null,PI/2],['gb','war','Confederacy warriors',2200,950,null,PI/2],
 ['gb','line','41st Foot',2600,1100,null,PI,{arr:260,men:240}],['gb','can','Kent militia',2700,1000,null,PI,{arr:280}],['gb','gen','Procter and staff',2500,800,'all']]};

/* ---------------- Sackets Harbor, 29 May 1813 ---------------- */
const shShore=x=>1500+100*Math.sin(x/700)+30*Math.sin(x/190);
const sackets={id:'sackets',name:'Sackets Harbor',date:'29 May 1813',place:'New York, at the eastern end of Lake Ontario',
 blurb:"With Chauncey's squadron away at Niagara, Sir George Prevost has brought the British fleet and some 800 men to Sackets Harbor, the American naval base. They have landed on Horse Island and are pushing inland toward the shipyard, where a new frigate stands on the stocks. General Jacob Brown has a few regulars, dragoons on foot, and a great many nervous militia.",
 hist:"Historically an American victory. The militia broke at the first volley, but the regulars held the log barracks and Fort Tompkins, and Brown rallied the militia on the British flank. Prevost called off the attack and re-embarked, though a too-hasty officer had already set fire to the naval stores.",
 win:'us',attacker:'gb',defendUntil:1e9,holdHouses:1,works:{us:1},edge:{gb:'w',us:'e'},face:{gb:0,us:PI},season:'spring',light:'dawn',
 water:(x,y)=>y>shShore(x)||(x>2300&&y>shShore(x)-380&&x<2900),
 height:(x,y)=>{const s=shShore(x),bay=x>2300&&x<2900;let top=bay?s-380:s;if(y>top)return -10;let h=Math.max(.5,roll(x,y)*.5+7);const d=top-y;if(d<90)h=.5+(h-.5)*d/90;return h},
 swamps:[],woods:[[500,600,260],[900,300,230],[1300,700,200],[300,1200,200],[1800,300,200]],
 walls:[[[2050,880],[2200,880]],[[2200,880],[2200,1020]],[[2050,1020],[2200,1020]]],
 fences:[[[1500,500],[1500,1200]],[[1700,520],[1700,1150]]],fields:[{x:1200,y:1000,w:280,h:200,a:0}],
 roads:[line(x=>900+40*Math.sin(x/400),-20,W+20,40)],houses:[...cluster(10,2300,700,2800,1050,71),[1950,800,0],[1950,1100,0],[2010,950,PI/2]],
 labels:[['Lake Ontario',800,1950],['Horse Island',280,1650],['Fort Tompkins',2120,830],['Log barracks',1960,1200],['Navy yard',2600,1150]],
 zones:{gb:[150,800,900,1500],us:[1400,500,2900,1250]},
 units:[
 ['gb','gre','100th Foot grenadiers',500,1150,null,0,{men:120}],['gb','line','104th (New Brunswick) Foot',650,1300,null,0,{men:180}],['gb','line','8th (King\'s) Foot',420,1350,null,0,{men:200}],
 ['gb','lt','Glengarry Light Infantry',700,1050,null,0,{men:100}],['gb','war','Mohawk warriors',600,800,'war',0,{men:40}],['gb','art','Royal Artillery',400,1450,null,0,{men:20}],['gb','gen','Prevost and Baynes',300,1250,'all'],
 ['us','mil','New York militia',1100,1150,null,PI],['us','mil','Albany volunteers',1200,950,null,PI,{men:120}],['us','reg','Regulars',1950,950,null,PI,{men:300}],['us','reg','Dragoons on foot',1850,1150,null,PI,{men:250}],['us','art','Navy yard guns',2450,1000,null,PI],
 ['us','art','Fort Tompkins guns',2130,950,null,PI],['us','mil','Militia reserve',2400,600,null,PI,{arr:120,men:200}],['us','gen','Brown and staff',2300,900,'all']]};

/* ---------------- Fort Erie, 15 August 1814 ---------------- */
const feShore=y=>2650+40*Math.sin(y/300);
const forterie={id:'forterie',name:'Fort Erie',date:'15 August 1814',place:'Upper Canada, where the Niagara leaves Lake Erie',
 blurb:"After Lundy's Lane the Americans fell back into Fort Erie and dug in: earthworks, batteries and an abatis run from the old fort to Snake Hill by the lake. Before dawn, in rain and darkness, General Drummond sends three columns at once against the works, with flints taken out of many muskets so that they will trust to the bayonet.",
 hist:"Historically an American victory. The column at Snake Hill was beaten off, and the main assault fought its way into the north-east bastion before a powder magazine under it blew up, killing and wounding hundreds. The British lost over 900 men in a night; the siege dragged on until September.",
 win:'us',attacker:'gb',defendUntil:1e9,works:{us:3},quality:{gb:.85},edge:{gb:'w',us:'e'},face:{gb:0,us:PI},season:'summer',light:'night',night:1,weather:'rain',
 water:(x,y)=>x>feShore(y)||y>2050,
 height:(x,y)=>{if(x>feShore(y)||y>2050)return -10;let h=Math.max(.5,roll(x,y)*.4+6);h+=10*Math.exp(-(((x-2350)/140)**2+((y-1850)/130)**2));const d=Math.min(feShore(y)-x,2050-y);if(d<80)h=.5+(h-.5)*d/80;return h},
 swamps:[],woods:[[600,600,300],[900,1300,260],[400,1700,240],[1300,300,220],[1100,1900,200]],
 walls:[[[2300,600],[2450,600]],[[2450,600],[2450,750]],[[2300,600],[2300,1000]],[[2300,1040],[2300,1500]],[[2300,1540],[2300,1800]],[[2300,1800],[2420,1900]]],
 fences:[],fields:[],roads:[line(y=>feShore(y)-200,-20,2050,40,true)],houses:[[2500,700,0],[2560,760,.2]],
 labels:[['Lake Erie',1500,2130],['Niagara River',2950,900],['Old Fort Erie',2420,540],['Snake Hill',2350,1750],['The abatis',2150,1250]],
 zones:{gb:[200,300,1300,1900],us:[2310,550,2700,1950]},
 units:[
 ['gb','line','De Watteville\'s Regiment',900,1750,null,0,{men:260}],['gb','lt','8th Foot light companies',800,1550,null,0,{men:120}],
 ['gb','line','103rd Foot',900,900,null,0,{men:280}],['gb','gre','Grenadiers and flank companies',800,650,null,0,{men:200}],['gb','line','41st and 104th flank companies',1000,500,null,0,{men:180}],
 ['gb','art','Royal Artillery',600,1100,null,0,{men:24}],['gb','gen','Drummond and staff',400,1100,'all'],
 ['us','reg','21st Infantry',2380,900,null,PI,{men:320}],['us','reg','9th and 11th Infantry',2380,1300,null,PI,{men:320}],['us','reg','23rd Infantry',2380,1700,null,PI,{men:300}],['us','art','Fanning\'s battery',2380,1100,null,PI],['us','rif','Riflemen',2420,1500,null,PI,{men:120}],
 ['us','art','Towson\'s battery',2370,1800,null,PI],['us','art','Douglass\'s battery',2400,700,null,PI],['us','mil','Volunteers',2550,1100,null,PI],['us','gen','Gaines and staff',2550,1300,'all']]};

/* ---------------- Mackinac Island, 4 August 1814 ---------------- */
const mkIsl=(x,y)=>((x-1700)/1350)**2+((y-1050)/880)**2<1;
const mackinac={id:'mackinac',name:'Mackinac Island',date:'4 August 1814',place:'The straits between Lake Huron and Lake Michigan',
 blurb:"The Americans have come to take back Fort Mackinac, lost in the first weeks of the war. Colonel Croghan has landed his regulars at Dousman's farm on the north side of the island and is marching south through the woods. Colonel McDouall has placed a breastwork across the clearing, with his few regulars, Michigan Fencibles, voyageurs and Menominee and Ojibwe warriors in the woods on either hand.",
 hist:"Historically a British and Indigenous victory. The Menominee warriors in the woods cut up the American flanks, Major Holmes was killed, and Croghan withdrew to his ships. Mackinac stayed British until the peace returned it.",
 win:'gb',attacker:'us',defendUntil:1e9,ambush:'gb',ambushT:300,works:{gb:2},quality:{us:.85},gmo:{us:-6},edge:{gb:'s',us:'n'},face:{gb:-PI/2,us:PI/2},season:'summer',light:'afternoon',
 water:(x,y)=>!mkIsl(x,y),
 height:(x,y)=>{if(!mkIsl(x,y))return -10;const r=Math.sqrt(((x-1700)/1350)**2+((y-1050)/880)**2);let h=Math.max(.5,roll(x,y)*.6+8+30*(1-r));if(r>.9)h=.5+(h-.5)*(1-r)/.1;return h},
 swamps:[],woods:[[1000,700,300],[2400,700,300],[1100,1200,260],[2300,1250,260],[1700,500,200],[800,1000,200],[2650,1000,200]],
 fences:[[[1450,1250],[1950,1250]]],fields:[{x:1700,y:950,w:420,h:260,a:0}],roads:[[[1700,300],[1700,700],[1710,1100],[1700,1600],[1720,1900]]],
 houses:[[1600,380,0],[1660,350,.3],[1720,1720,0],[1660,1760,.2],[1780,1760,0]],
 labels:[["Dousman's farm",1650,280],['Lake Huron',300,250],['Fort Mackinac',1700,1820],['The clearing',1700,820]],
 zones:{gb:[900,1150,2500,1750],us:[1200,250,2200,650]},
 units:[
 ['us','reg','17th and 19th Infantry',1600,450,null,PI/2,{men:210}],['us','reg','24th Infantry',1800,450,null,PI/2,{men:170}],['us','rif','Riflemen',1450,550,null,PI/2,{men:90}],['us','mil','Ohio militia',1950,560,null,PI/2,{men:200}],
 ['us','art','Light guns',1700,380,null,PI/2,{men:20}],['us','gen','Croghan and Holmes',1700,300,'all'],
 ['gb','line','Royal Newfoundland Fencibles',1650,1300,null,-PI/2,{men:140}],['gb','can','Michigan Fencibles and voyageurs',1800,1320,null,-PI/2,{men:100}],['gb','art','Field guns',1700,1350,null,-PI/2,{men:20}],
 ['gb','war','Menominee warriors',1150,1000,'war',0,{men:130}],['gb','war','Ojibwe and Odawa warriors',2250,1000,null,PI,{men:120}],['gb','war','Winnebago and Sauk warriors',1350,1150,null,0,{men:100}],['gb','can','Mackinac militia',1550,1330,null,-PI/2,{men:90}],['gb','gen','McDouall and staff',1700,1550,'all']]};

/* ---------------- The Windmill, 13 November 1838 ---------------- */
const wmRiver=y=>2500+60*Math.sin(y/400);
const windmill={id:'windmill',name:'The Windmill',date:'13 November 1838',place:'Upper Canada, on the St. Lawrence below Prescott',
 sides:{gb:{n:'British and Canadian militia',c:'#b5232b'},us:{n:"Hunters' Lodges",c:'#5a6b3a'}},
 blurb:"About 200 Hunters, American sympathizers with the failed rebellions, have crossed the St. Lawrence to 'liberate' Upper Canada. Under the Finnish-born Nils von Schoultz they have seized the stone windmill at Newport and the houses around it. Militia are gathering from across eastern Upper Canada, with a few companies of regulars and guns coming up from Kingston.",
 hist:"Historically a British victory after four days. The first attacks failed against the thick stone walls, but once heavy guns arrived the Hunters surrendered. Von Schoultz, defended at his trial by a young John A. Macdonald, was hanged at Fort Henry.",
 win:'gb',attacker:'gb',defendUntil:1e9,holdHouses:1,works:{us:2},edge:{gb:'w',us:'e'},face:{gb:0,us:PI},season:'winter',light:'afternoon',
 water:(x,y)=>x>wmRiver(y),
 height:(x,y)=>{const r=wmRiver(y);if(x>r)return -10;let h=Math.max(.5,roll(x,y)*.5+7);const d=r-x;if(d<100)h=.5+(h-.5)*d/100;return h},
 swamps:[],woods:[[500,500,280],[700,1600,260],[1200,300,220],[1100,1900,230],[1600,1500,180]],
 fences:[[[1500,700],[1500,1500]],[[1800,600],[2200,600]],[[1800,1600],[2200,1600]]],fields:[{x:1200,y:1100,w:400,h:280,a:0},{x:1900,y:1000,w:300,h:240,a:0}],
 roads:[line(y=>wmRiver(y)-300,-20,H+20,40,true)],houses:[[2300,1050,0],[2200,1150,PI/2],[2250,900,0],[2150,1000,.2],[2300,1250,0],[2100,1300,PI/2]],
 labels:[['St. Lawrence River',2850,600],['The windmill',2350,950],['Newport',2150,1350],['Toward Prescott',300,1100]],
 zones:{gb:[150,500,1300,1800],us:[2000,800,2450,1400]},
 units:[
 ['us','rif','Hunters',2250,1000,null,PI,{men:75,coat:'#6b5a3e'}],['us','rif','Hunters',2150,1150,null,PI,{men:65,coat:'#5e4e36'}],['us','mil','Hunters',2250,1250,null,PI,{men:75,coat:'#6b5a3e'}],['us','gen','Von Schoultz',2320,1100,'all'],
 ['gb','line','83rd Foot',900,1000,null,0,{men:180}],['gb','line','Royal Marines',900,1300,null,0,{men:90}],['gb','can','Glengarry militia',700,800,null,0],['gb','can','Dundas militia',700,1500,null,0],['gb','can','Grenville militia',500,1150,null,0],
 ['gb','art','Field guns',600,1100,null,0,{men:20}],['gb','hart','18-pounders from Kingston',300,1000,null,0,{arr:300}],['gb','hart','18-pounders from Kingston',300,1250,null,0,{arr:330}],['gb','gen','Young and Dundas',400,1000,'all']]};

const all=[tippecanoe,detroit,queenston,frenchtown,york,fortmeigs,sackets,stoney,beaver,lakeerie,thames,chateauguay,crysler,chippawa,lundy,mackinac,forterie,champlain,stdenis,windmill,ridgeway];
return{list:all,short:['queenston','frenchtown','lakeerie','thames','lundy'],W,H,inSw,swR,sm};
})();
