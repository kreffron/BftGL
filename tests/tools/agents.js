/* agents in a computer-only campaign: how many, where, what they earn and do. node agents.js TURNS [START] */
const G=process.env.GAME||require('path').join(__dirname,'..','..','v5');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};global.Image=class{set src(v){this.complete=true}};
global.document={getElementById:()=>null,createElement:()=>({getContext:()=>({}),style:{}}),head:{appendChild(){}},body:{appendChild(){},style:{}}};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};window.CAMP_AUTO=1;
require(G+'/campdata.js');global.CPIECES={};require(G+'/campaign.js');
const T=CAMP._test;T.newGame(process.env.PL||'free',process.argv[3]||'1812');const st=CAMP._st();
const lines=[];const say0=console.log;
(async()=>{const t0=Date.now();const start=JSON.stringify(st.ag?st.ag.length:0);
 for(let t=0;t<+process.argv[2];t++){await T.endTurn();for(const l of st.log)if(l.turn===st.turn-1||l.turn===st.turn)lines.push(l.t)}
 const ag=st.ag||[],by={};for(const g of ag){const k=g.t;by[k]=(by[k]||0)+1}
 const abroad=ag.filter(g=>st.own[g.at]&&st.own[g.at]!==g.f);
 console.log('year',st.year,'agents',ag.length,JSON.stringify(by),'abroad',abroad.length,'traders earning',ag.filter(g=>g.t==='trd'&&g.earn).map(g=>g.f+':'+g.earn).slice(0,12).join(' '));
 const u=[...new Set(lines)];const pick=re=>u.filter(l=>re.test(l));
 console.log('bribes',pick(/buys over|sold to/).length,'caught',pick(/caught|found out|unmasked/).length,'stir',pick(/stir/).length,'sabot',pick(/sabot|burn/).length,'well received',pick(/well received/).length);
 console.log(pick(/buys over|sold to|hanged|unmask/).slice(0,6).join('\n'));
 console.log(JSON.stringify(st.agN));console.log('ms/turn',Math.round((Date.now()-t0)/+process.argv[2]))})();
