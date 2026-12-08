/* ---------------- sound on the campaign map (the engine lives with the battles, in index.html) ---------------- */
const sfx=n=>{try{const A=window.AU;if(A&&A.on&&A.sfx&&!window.CAMP_AUTO)A.sfx(n)}catch(e){}};
function sndLabel(){const v=window.AU&&AU.pref?AU.pref():0;return v===2?'♪ Music':v===1?'Sound':'Silent'}
function sndCycle(){if(!window.AU||!AU.setPref)return;AU.setPref((AU.pref()+1)%3);const b=root&&root.querySelector('#gcsnd');if(b)b.textContent=sndLabel();sfx('click')}
let sndLast=0;function sndTick(t){if(!window.AU||!AU.campTick)return;const dt=sndLast?Math.min(.25,(t-sndLast)/1000):0;sndLast=t;try{AU.campTick(dt,st?st.season:0,!!(root&&!root.hidden&&st))}catch(e){}}
