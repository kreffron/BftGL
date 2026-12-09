// Play each short campaign with the computer in charge of everyone, to the end: errors, length, outcome.
const {T,TH}=require('../env.js');const CAMP=window.CAMP;
process.on('unhandledRejection',e=>{console.log('ERR',e&&e.stack);process.exit(1)});
(async()=>{const L=CAMP.SCN();for(const id of Object.keys(L))for(const f of Object.keys(L[id].sides)){CAMP.scnSetup(id,f);const st=CAMP._st();let n=0;const y0=st.year;
 try{while(n<80){await T.endTurn();n++;if(st.done)break}}catch(e){console.log(id,f,'ERROR',e.stack.split('\n').slice(0,3).join(' | '));continue}
 console.log(id.padEnd(11),f.padEnd(8),'turns',n,y0+'→'+st.year,'done',JSON.stringify(st.done||null).slice(0,120),'goal',T.checkEnd?'':'')}})();
