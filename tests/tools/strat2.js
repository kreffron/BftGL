const G=process.env.GAME||require('path').join(__dirname,'..','..');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;window.AIX={};
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test,mode=process.argv[2];const UN=['us','ny','pa','ne','car','oh','ky','mo'];
(async()=>{const agg={cap:0,lost:0,battlesW:0,battlesL:0,armiesEnd:0,unitsEnd:0,goldEnd:0};for(let r=0;r<4;r++){T.newGame('free','1812');const st=CAMP._st();st.aiOld={};for(const f in st.fac)if(mode==='old'||!UN.includes(f))st.aiOld[f]=1;
 for(let t=0;t<11&&!st.done;t++)await T.endTurn();
 for(const l of st.log){const m=l.t.match(/falls to the (.+?)( \(taken from the (.+?)\))?\./);if(!m)continue;const by=Object.keys(st.fac).find(f=>CAMP._st().fac[f]&&(window.CAMP._st().fn[f]&&CAMP._st().fn[f].short===m[1]));}
 for(const l of st.log){if(/defeats/.test(l.t)){if(UN.includes(l.f))agg.battlesW++;else agg.battlesL++}}
 agg.armiesEnd+=st.armies.filter(a=>UN.includes(a.f)).length;agg.unitsEnd+=st.armies.filter(a=>UN.includes(a.f)).reduce((t,a)=>t+a.u.length,0);agg.goldEnd+=UN.reduce((t,f)=>t+(st.fac[f]?st.fac[f].gold:0),0)}
 console.log(mode,JSON.stringify(agg))})();
