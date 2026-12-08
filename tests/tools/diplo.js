/* Peace terms, trade and alliances: a quick functional check. */
const {T,st}=require('../env');
(async()=>{T.newGame('ny','1812');const s=st();for(let i=0;i<4;i++)await T.endTurn();
 console.log('war score ny vs gb',T.warScore('ny','gb').toFixed(2));const terms=T.peaceTerms('gb');console.log(terms.map(t=>`${t.t} (${(t.p*100|0)}%)`).join(' | '));
 const inc0=T.income('ny');T.applyTerms('gb',terms[0]);console.log('at war with gb after peace?',s.war.some(p=>p.includes('gb')&&p.includes('ny')));
 for(let i=0;i<20;i++)await T.endTurn();console.log('trade deals in the world',(s.trade||[]).length,'ny trades',T.trades('ny'));
 console.log('alliance chance with odawa',T.allyChance('odawa').toFixed(2),'trade chance',T.tradeChance('odawa').toFixed(2))})();
