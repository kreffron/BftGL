// Play the 1866 start to 1900 and check that each late event fires without an error.
const G=process.env.GAME||require('path').join(__dirname,'..','..','v5');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test,NEW=['redriver','fenians1870','washington1871','fires1871','panic1873','strike1877','nwrebellion','klondike'];
process.on('unhandledRejection',e=>{console.log('ERROR',e&&e.stack);process.exit(1)});
(async()=>{for(const pl of (process.env.PL||'gb,ny,us').split(',')){T.newGame(pl,process.env.SK||'1866');const st=CAMP._st();
 while(st.year<1900&&!(st.done&&st.done.k==='end')){await T.endTurn();if(st.done&&!st.done.ack)st.done.ack=1;if(st.year>=1899)break}
 console.log(pl,'reached',st.year,'| fired:',NEW.map(id=>st.ev.includes(id)?id:'('+id+' no)').join(' '),'| gb gold',Math.round(st.fac.gb?st.fac.gb.gold:0),'pays',(st.pay||[]).length)}})();
