/* The look of the game, after the Total War series: navy leather and gilt, hanging banners,
   painted unit cards and round order buttons. Everything here is drawing; no rules live in this file. */
window.TW=(()=>{
const D=document;
/* ---------- colour helpers ---------- */
const hx=c=>{c=String(c||'#777').replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');const n=parseInt(c,16);return[n>>16&255,n>>8&255,n&255]};
const toH=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const shade=(c,f)=>toH(hx(c).map(v=>v*f));
const lum=c=>{const[r,g,b]=hx(c);return(.3*r+.59*g+.11*b)/255};

/* ---------- small round-button glyphs, 24 x 24, drawn in currentColor ---------- */
const IC={
 line:'<path d="M2 10h20v4H2z"/>',column:'<path d="M9 2h6v20H9z"/>',square:'<path fill-rule="evenodd" d="M4 4h16v16H4zM8 8v8h8V8z"/>',
 guard:'<path fill-rule="evenodd" d="M12 1.5l9 3.4v6.4c0 5.6-3.9 9.9-9 11.7-5.1-1.8-9-6.1-9-11.7V4.9zm0 3.2L6 7v4.3c0 3.8 2.5 6.9 6 8.4 3.5-1.5 6-4.6 6-8.4V7z"/>',holdf:'<path d="M2 15.5L15.5 2l2.2 2.2L4.2 17.7zM17 6l1.6 1.6-3 3L14 9z"/><path d="M3.4 1.9l18.7 18.7-1.5 1.5L1.9 3.4z"/>',skirmish:'<circle cx="4" cy="8" r="1.9"/><circle cx="10" cy="14" r="1.9"/><circle cx="15" cy="7" r="1.9"/><circle cx="20" cy="15" r="1.9"/><circle cx="7" cy="19.5" r="1.9"/><circle cx="17" cy="20.5" r="1.9"/>',
 charge:'<g stroke="currentColor" stroke-linecap="round" fill="none"><path d="M3.5 3.5L18 18M20.5 3.5L6 18" stroke-width="2.3"/><path d="M15 21l6-6M3 15l6 6" stroke-width="2.6"/></g><circle cx="21" cy="21" r="1.7"/><circle cx="3" cy="21" r="1.7"/>',
 run:'<path d="M3 4l8 8-8 8v-5l3-3-3-3zM12 4l8 8-8 8v-5l3-3-3-3z"/>',
 halt:'<path fill-rule="evenodd" d="M8 2h8l6 6v8l-6 6H8l-6-6V8zM7 11v2h10v-2z"/>',
 torch:'<path d="M12 2c3 4 5 6 5 9a5 5 0 0 1-10 0c0-2 1-3 2-5 0 2 1 3 2 3 0-3 0-5 1-7z"/><path d="M10 15h4l-1 7h-2z"/>',
 ambush:'<path fill-rule="evenodd" d="M1 12c4-6.5 18-6.5 22 0-4 6.5-18 6.5-22 0zm11-3.6a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2zm0 2a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2z"/>',
 face:'<path d="M12 2l7 9h-4v11H9V11H5z"/>',
 deselect:'<path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3" fill="none"/>',
 dig:'<path d="M4 20l9-9 2 2-9 9z"/><path d="M12 4l8 8-3 1-6-6z"/><path d="M2 21h20" stroke="currentColor" stroke-width="2"/>',
 earth:'<path d="M2 19c3-7 6-10 10-10s7 3 10 10z"/>',abatis:'<path d="M3 20L12 6l9 14M7 20l5-8 5 8M2 20h20" stroke="currentColor" stroke-width="2" fill="none"/>',
 bridge:'<path d="M2 13h20v3H2zM5 16v5M12 16v5M19 16v5" stroke="currentColor" stroke-width="2"/><path d="M2 13q10-8 20 0" stroke="currentColor" stroke-width="2" fill="none"/>',
 undo:'<path d="M9 5L3 10l6 5v-3h6a4 4 0 0 1 0 8h-3v3h3a7 7 0 0 0 0-14H9z"/>',
 rally:'<path d="M6 2v20" stroke="currentColor" stroke-width="2"/><path d="M7 3h13l-3 5 3 5H7z"/>',
 steady:'<path d="M12 2l9 3v7c0 5-4 9-9 10-5-1-9-5-9-10V5z"/>',
 volley:'<path d="M2 9l14-4 1 2-14 4zM2 15l14-4 1 2-14 4z"/><circle cx="20" cy="6" r="2"/><circle cx="20" cy="12" r="2"/>',
 sail:'<path d="M12 2v16" stroke="currentColor" stroke-width="2"/><path d="M13 3c6 3 7 9 6 13h-6zM11 5c-4 3-5 7-5 11h5z"/><path d="M3 19h18l-3 3H6z"/>',
 board:'<path d="M3 20l8-8M13 10l8-8" stroke="currentColor" stroke-width="2.4"/><path d="M8 4c4 0 6 2 6 6M16 20c-4 0-6-2-6-6" stroke="currentColor" stroke-width="2" fill="none"/>',
 pause:'<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>',play:'<path d="M7 4l13 8-13 8z"/>',
 realm:'<path d="M3 20h18v2H3zM5 10h2v8H5zm4 0h2v8H9zm4 0h2v8h-2zm4 0h2v8h-2zM12 2l10 6H2z"/>',nation:'<path fill-rule="evenodd" d="M12 2l9 3v7c0 5-4 9-9 10-5-1-9-5-9-10V5zm0 4l-1.6 3.4-3.7.3 2.8 2.4-.9 3.6 3.4-1.9 3.4 1.9-.9-3.6 2.8-2.4-3.7-.3z"/>',
 research:'<path fill-rule="evenodd" d="M5 3h11l3 3v15H5zm3 6v1.5h8V9zm0 3v1.5h8V12zm0 3v1.5h6V15z"/>',
 diplo:'<path fill-rule="evenodd" d="M3 5h18v13H3zm1.5 1.5L12 12l7.5-5.5v1.8L12 13.8 4.5 8.3z"/>',
 agents:'<path fill-rule="evenodd" d="M2 11c3-2 6-3 10-3s7 1 10 3c-1 3-3 5-6 5-2 0-3-2-4-2s-2 2-4 2c-3 0-5-2-6-5zm6-.9a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zm8 0a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2z"/>',
 book:'<path d="M3 4c3-1 6-1 8.5 1v15C9 18 6 18 3 19zM21 4c-3-1-6-1-8.5 1v15c2.5-2 5.5-2 8.5-1z"/>',
 save:'<path fill-rule="evenodd" d="M4 3h13l4 4v14H4zm3 2v5h9V5zm5 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>',
 menu:'<path d="M3 5h18v2.5H3zM3 11h18v2.5H3zM3 17h18v2.5H3z"/>',
 hourglass:'<path fill-rule="evenodd" d="M6 2h12v2c0 4-3 6-4.5 8C15 14 18 16 18 20v2H6v-2c0-4 3-6 4.5-8C9 10 6 8 6 4zm3 17h6c0-2-2-3-3-4-1 1-3 2-3 4z"/>',
 coin:'<path fill-rule="evenodd" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm1 3v1.6c1.7.3 3 1.3 3 2.4h-2c0-.5-.9-1-2-1s-2 .4-2 1 1 .9 2.2 1.2c2 .4 3.8 1 3.8 2.8 0 1.2-1.3 2.1-3 2.4V18h-2v-1.6c-1.8-.3-3-1.3-3-2.6h2c0 .6.9 1.2 2 1.2s2-.5 2-1.1-1-.9-2.3-1.2C10 12.3 8 11.8 8 10c0-1.1 1.3-2.1 3-2.4V6z"/>',
 swords:'<g stroke="currentColor" stroke-linecap="round" fill="none"><path d="M3.5 3.5L18 18M20.5 3.5L6 18" stroke-width="2.3"/><path d="M15 21l6-6M3 15l6 6" stroke-width="2.6"/></g>',
 cross:'<path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3" fill="none"/>',tick:'<path d="M4 12l5 5L20 6" stroke="currentColor" stroke-width="3" fill="none"/>',
 retreat:'<path d="M21 4l-8 8 8 8v-5l-3-3 3-3zM12 4l-8 8 8 8v-5l-3-3 3-3z"/>',
 garrison:'<path d="M3 21V10l9-7 9 7v11h-6v-6H9v6z"/>',
 cog:'<path fill-rule="evenodd" d="M10.3 2h3.4l.5 2.6 1.8.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.8 2.6.5v3.4l-2.6.5-.8 1.8 1.5 2.2-2.4 2.4-2.2-1.5-1.8.8-.5 2.6h-3.4l-.5-2.6-1.8-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.8L2 13.7v-3.4l2.6-.5.8-1.8-1.5-2.2 2.4-2.4 2.2 1.5 1.8-.8zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/>',
 sound:'<path d="M3 9h4l6-5v16l-6-5H3z"/><path d="M16 8c2 2 2 6 0 8M19 5c4 4 4 10 0 14" stroke="currentColor" stroke-width="2" fill="none"/>',
 fs:'<path d="M3 9V3h6v2.5H5.5V9zM21 9V3h-6v2.5h3.5V9zM3 15v6h6v-2.5H5.5V15zM21 15v6h-6v-2.5h3.5V15z"/>',
 report:'<path fill-rule="evenodd" d="M5 2h11l4 4v16H5zm3 6v1.6h9V8zm0 4v1.6h9V12zm0 4v1.6h6V16z"/>',
 next:'<path d="M5 4v16" stroke="currentColor" stroke-width="2"/><path d="M6 5h11l-3 4 3 4H6z"/><path d="M15 17l5 3-5 3z"/>',
 town:'<path d="M2 21V12l4-3 4 3v9zM10 21V8l5-5 5 5v13zM13 21v-4h4v4z"/>',
};
const icon=(n,s=24)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor" aria-hidden="true">${IC[n]||''}</svg>`;
const mask=n=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='black'>${(IC[n]||'').replace(/currentColor/g,'black')}</svg>`)}")`;

/* ---------- painted unit portraits ---------- */
let pid=0;const SKIN='#D6A27A',DARK='#18130E',WOOD='#5E3B1D',STEEL='#9AA0A6',BRASS='#D2AA50';
const eyes='<circle cx="39" cy="23.4" r=".55" fill="#2A1C12"/><circle cx="42.2" cy="23.4" r=".55" fill="#2A1C12"/>';
function infantry(c,musket=true){
 return(musket?`<path d="M31 63L45 25" stroke="${WOOD}" stroke-width="2.6"/><path d="M44 27.5L50.5 8" stroke="${STEEL}" stroke-width="1.5"/><path d="M50.5 8L52.6 2" stroke="${STEEL}" stroke-width="1"/>`:'')+
 `<path d="M34 8h11l-1 10H35z" fill="${DARK}"/><path d="M38 11h3.5l-.4 3.6h-2.8z" fill="${BRASS}"/><path d="M39.5 8V2.5" stroke="${c.plume}" stroke-width="2.2" stroke-linecap="round"/><path d="M34 18h12l2 2.4H34z" fill="${DARK}"/>`+
 `<circle cx="40.5" cy="24" r="4.3" fill="${SKIN}"/>${eyes}<path d="M33 29h14l3 22-4 8-4-6h-6l-4 6-2-8z" fill="${c.coat}"/><path d="M44 29h3l3 22-4 8-2-4z" fill="${c.coat2}"/>`+
 `<path d="M35.5 28h10v2.8h-10z" fill="${c.fac}"/><path d="M35 30.5l11 14M46 30.5L35 44.5" stroke="${c.belt}" stroke-width="1.7"/><circle cx="40.5" cy="37.5" r="1.4" fill="${BRASS}"/>`+
 `<path d="M45 31l-7 13 3 1.5 7-13z" fill="${c.coat2}"/><path d="M38.2 43.3l2.8 1.4-.8 1.6-2.8-1.4z" fill="${c.fac}"/>`+
 `<path d="M35 52h4l1 22h-5zM42 52h4l-1 22h-5z" fill="${c.trou}"/><path d="M42 52h4l-1 22h-2z" fill="#000" opacity=".12"/><path d="M33 74h8v2.5h-9zM40 74h8v2.5h-9z" fill="${DARK}"/>`}
function militia(c){
 return`<path d="M22 41L56 36.2" stroke="${WOOD}" stroke-width="2.6"/><path d="M55 36.4L64 35" stroke="${STEEL}" stroke-width="1.5"/>`+
 `<path d="M30 15h20v2.2H30z" fill="#3B2C1C"/><path d="M34 15q6-10 12 0z" fill="#4A3826"/><circle cx="40" cy="21.5" r="4.3" fill="${SKIN}"/>`+
 `<path d="M33 27h14l5 32H29z" fill="${c.coat}"/><path d="M44 27h3l5 32h-5z" fill="${c.coat2}"/><path d="M31 46h20" stroke="${c.fac}" stroke-width="1.2" stroke-dasharray="1.4 1.2"/>`+
 `<path d="M36 28l8 9" stroke="#D8CBA8" stroke-width="1.4"/><path d="M46 29l6 9-2 2-7-8zM35 30l-3 10 3 1 3-9z" fill="${c.coat2}"/>`+
 `<path d="M34 59h4.5l1 15h-5zM42 59h4.5l-.5 15h-5z" fill="#7A6A4E"/><path d="M33 74h8v2.5h-9zM41 74h8v2.5h-9z" fill="${DARK}"/>`}
function rifleman(c){
 return`<path d="M30 37L66 33" stroke="${WOOD}" stroke-width="2.4"/><path d="M65 33.1L74 32" stroke="${STEEL}" stroke-width="1.4"/>`+
 `<path d="M26 27h17v2.2H26z" fill="${DARK}"/><path d="M30 27q4.5-7 9 0z" fill="${DARK}"/><path d="M30 24l-1-5 2 4z" fill="${c.coat}"/><circle cx="34.5" cy="33" r="4.2" fill="${SKIN}"/>`+
 `<path d="M28 38h12l2 15H26z" fill="${c.coat}"/><path d="M27 41h14M27 45h14M27 49h14" stroke="${shade(c.coat,.55)}" stroke-width=".9"/>`+
 `<path d="M38 40l14-4 1 3-14 5z" fill="${c.coat2}"/><path d="M28 52h17v4H30z" fill="${shade(c.coat,.7)}"/><path d="M41 53h4.5v15H41z" fill="${shade(c.coat,.7)}"/>`+
 `<path d="M27 53l4 1-6 14-4-1z" fill="${shade(c.coat,.7)}"/><path d="M18 67h8v2.5h-9zM40 68h9v2.5h-9z" fill="${DARK}"/>`}
function horse(col,col2){
 return`<path d="M26 52L18 66M30 53l3 17M46 53l8 14M50 51l11 9" stroke="${col2}" stroke-width="3.4" stroke-linecap="round"/>`+
 `<path d="M22 44q-9 3-7 16 3-8 8-12z" fill="#1E140C"/><ellipse cx="38" cy="47" rx="17" ry="8" fill="${col}"/><ellipse cx="40" cy="51" rx="13" ry="3.5" fill="${col2}" opacity=".6"/>`+
 `<path d="M49 42L57 29l6 1-6 16z" fill="${col}"/><path d="M57 29l10 4-1.5 4.5-9.5-3z" fill="${col}"/><path d="M57 29l1-4 2 4z" fill="${col2}"/>`+
 `<path d="M51 40l6-11" stroke="#1E140C" stroke-width="1.6"/><circle cx="62" cy="31.5" r=".8" fill="#000"/><path d="M32 41h10v9H32z" fill="${shade(BRASS,.5)}" opacity=".9"/>`}
function dragoon(c){
 return horse(c.horse,shade(c.horse,.7))+`<path d="M36 24h7l2 15H34z" fill="${c.coat}"/><path d="M41 24h2l2 15h-3z" fill="${c.coat2}"/><circle cx="40" cy="19.5" r="3.6" fill="${SKIN}"/>`+
 `<path d="M35.5 18q4.5-9 9 0z" fill="${BRASS}"/><path d="M35.5 18.2h9v1.3h-9z" fill="${DARK}"/><path d="M40 11q5 1 6 6" stroke="${DARK}" stroke-width="1.6" fill="none"/>`+
 `<path d="M42 26l5-3 1 2-5 4z" fill="${c.coat2}"/><path d="M47 23L62 6" stroke="#D9DDE0" stroke-width="1.5"/><path d="M37 38l3 12h3l-2-12z" fill="${c.trou}"/><path d="M39 49h5v3h-5z" fill="${DARK}"/>`}
function general(c){
 return horse('#8A8478','#5E5A50')+`<path d="M35 25h8l2 16H34z" fill="${c.coat}"/><path d="M41 25h2l2 16h-3z" fill="${c.coat2}"/>`+
 `<path d="M33.5 26h4v3h-4zM41 26h4v3h-4z" fill="${BRASS}"/><path d="M35 33l8 5" stroke="#E6D6A0" stroke-width="1.6"/><circle cx="39.5" cy="21" r="3.6" fill="${SKIN}"/>`+
 `<path d="M31 17q8-7 17 0l1 2H31z" fill="${DARK}"/><circle cx="43" cy="16" r="1.3" fill="${c.flag}"/>`+
 `<path d="M43 28L58 25l.4 2.4L43 31z" fill="${c.coat2}"/><path d="M37 40l3 12h3l-2-12z" fill="#EFE8D6"/><path d="M39 50h5v3.5h-5z" fill="${DARK}"/>`}
function gun(c,how){
 const bronze='#A9782F',wood=shade(c.coat,.85);
 const barrel=how?`<path d="M30 50L46 31l8 6.5-16 19z" fill="${bronze}"/><path d="M44 29l10 8-2 2.4-10-8z" fill="#7A5420"/>`
  :`<path d="M31 46L68 37l1.2 4.6L32.5 51z" fill="${bronze}"/><path d="M33 47l34-8" stroke="#E2B865" stroke-width=".8"/><path d="M66 36.5h3.5v6H66z" fill="#7A5420"/>`;
 return`<g transform="translate(26 -8) scale(.82)">${infantry(c,false)}</g>`+barrel+`<path d="M31 54L8 68l2 3 23-13z" fill="${wood}"/>`+
 `<circle cx="31" cy="55" r="13.5" fill="none" stroke="${wood}" stroke-width="3"/><circle cx="31" cy="55" r="13.5" fill="none" stroke="#2A2218" stroke-width=".6"/>`+
 `<path d="M31 42v26M18 55h26M22 46l18 18M40 46L22 64" stroke="${wood}" stroke-width="1.6"/><circle cx="31" cy="55" r="3.2" fill="#2A2218"/>`}
function engineer(c){
 return`<path d="M52 46h18v28H52z" fill="#8A7046"/><path d="M52 50h18M52 55h18M52 60h18M52 65h18M52 70h18" stroke="#5A4426" stroke-width="1.2"/>`+
 `<path d="M26 14L44 46" stroke="${WOOD}" stroke-width="2.2"/><path d="M19 15q7-5 14 0l-1 2q-6-3-12 0z" fill="${STEEL}"/>`+
 `<path d="M33 13h10v2H33z" fill="${DARK}"/><path d="M35 13q3-6 6 0z" fill="${DARK}"/><circle cx="38" cy="19.5" r="4" fill="${SKIN}"/>`+
 `<path d="M32 25h12l3 26H29z" fill="${c.coat}"/><path d="M41 25h3l3 26h-4z" fill="${c.coat2}"/><path d="M30 38h16v13H30z" fill="#C9B58A" opacity=".9"/>`+
 `<path d="M33 27l-5 10 3 1 5-9z" fill="${c.coat2}"/><path d="M32 51h4.5l1 21h-5zM40 51h4.5l-.5 21h-5z" fill="${c.trou}"/><path d="M31 72h8v2.5h-9zM39 72h8v2.5h-9z" fill="${DARK}"/>`}
function warrior(c){
 return`<path d="M50 8L50 46" stroke="${STEEL}" stroke-width="1.5"/><path d="M50 46L50 70" stroke="${WOOD}" stroke-width="2.6"/>`+
 `<path d="M36 8q2 4 1 10l-2-1q1-5-1-9z" fill="#EFE8D6"/><circle cx="38" cy="20" r="4.3" fill="#B07A52"/><path d="M34.5 19h7" stroke="${c.fac}" stroke-width="1.4"/>`+
 `<path d="M31 26h14l3 24H28z" fill="${c.coat}"/><path d="M29 30l20 4-1 3-20-3z" fill="${c.fac}"/><path d="M28 44h20" stroke="#E7D7A8" stroke-width="1.4" stroke-dasharray="1.4 1.4"/>`+
 `<path d="M44 30l6 4-1 2.5-6-4z" fill="#B07A52"/><path d="M32 50h5l.5 22h-5zM40 50h5l-.5 22h-5z" fill="${shade(c.coat,.85)}"/>`+
 `<path d="M33 52v18M44 52v18" stroke="#E7D7A8" stroke-width=".9" stroke-dasharray="1.2 1.4"/><path d="M31 72h8v2.5h-9zM40 72h8v2.5h-9z" fill="#5A3A22"/>`}
function ship(c){
 return`<path d="M6 54H70L75 49Q69 62 58 64H18Q9 62 6 54Z" fill="#2A1E14"/><path d="M10 55.5H69" stroke="#D2AA50" stroke-width="2"/>`+
 `<path d="M16 58h4M24 58h4M32 58h4M40 58h4M48 58h4M56 58h4" stroke="#0E0A06" stroke-width="2"/><path d="M24 54V10M40 54V4M56 54V14" stroke="#3A2A1A" stroke-width="1.8"/>`+
 `<g fill="#EFE6CF" stroke="#8A7A5E" stroke-width=".6"><path d="M15 20h18l1 12H14zM15 34h18l1 14H14zM31 14h18l1 12H30zM31 28h18l1 14H30zM48 22h16l1 11H47zM48 35h16l1 13H47z"/><path d="M58 40L78 50L60 30z"/></g>`+
 `<path d="M14 28q10 3 20 0M30 22q10 3 20 0M47 30q9 3 18 0" stroke="#BDB09A" stroke-width="1" fill="none"/><path d="M40 4l-10 3 10 3z" fill="${c.flag}"/>`}
function fort(c){
 return`<path d="M4 70V40h8v6h8v-6h8v6h8v-6h8v6h8v-6h8v6h8v-6h8v30z" fill="#8A7A62"/><path d="M4 48h72" stroke="#5A4A36" stroke-width="1"/><path d="M34 70v-12a6 6 0 0 1 12 0v12z" fill="#2A2018"/>`+
 `<path d="M40 40V14" stroke="#3A2A1A" stroke-width="1.6"/><path d="M41 15h16l-3 5 3 5H41z" fill="${c.flag}"/>`}
/* which figure a unit type is drawn as */
function kindOf(t,s){s=s||{};if(s.fort)return'fort';if(s.ship)return'ship';if(s.gun)return(s.wall||t==='how')?'how':'gun';if(s.gen)return'gen';if(s.horse)return'cav';
 if(s.eng)return'eng';if(s.woods)return'war';if(s.light)return'rifle';if(t==='mil'||t==='can'||t==='hg')return'militia';return'line'}
function colours(coat,trim,flag,horseC){coat=coat||'#5a5a5a';const light=lum(coat)>.55;
 const fac=trim&&Math.abs(lum(trim)-lum(coat))>.12?trim:shade(coat,.6);
 return{coat,coat2:shade(coat,.72),fac:lum(fac)>.8?shade(flag||'#8C2A1C',1):fac,belt:light?'#3A2A1A':'#F1ECDD',trou:light?'#5C5444':'#D9D3C2',plume:light?'#3A2A1A':'#EFE8D6',flag:flag||'#8C2A1C',horse:horseC||'#5A3820'}}
const BG={field:['#7E95AC','#D9C9A2','#7C7A44','#3F4022'],sea:['#8AA0B6','#E3D4AE','#4E6E82','#22394A']};
function portrait(o,w=62,h=90){const k=++pid,c=colours(o.coat,o.trim,o.flag,o.horse),kind=o.kind||'line',sea=kind==='ship',g=sea?BG.sea:BG.field;
 const fn={line:()=>infantry(c),militia:()=>militia(c),rifle:()=>rifleman(c),cav:()=>dragoon(c),gen:()=>general(c),gun:()=>gun(c),how:()=>gun(c,1),eng:()=>engineer(c),war:()=>warrior(c),ship:()=>ship(c),fort:()=>fort(c)}[kind]||(()=>infantry(c));
 const one=fn();let figs,extra='';
 if(['line','militia','rifle','war','eng'].includes(kind)){figs=`<g transform="translate(14 4) scale(.8)" opacity=".75" filter="url(#h${k})">${one}</g><g transform="translate(-16 8) scale(.86)" opacity=".85">${one}</g><g transform="translate(-4 14) scale(1.02)">${one}</g>`;
  extra=`<filter id="h${k}"><feColorMatrix values=".7 0 0 0 .18  0 .7 0 0 .18  0 0 .7 0 .2  0 0 0 1 0"/></filter>`}
 else if(kind==='cav'||kind==='gen')figs=`<g transform="translate(8 2) scale(.8)" opacity=".7">${one}</g><g transform="translate(-14 14) scale(1.05)">${one}</g>`;
 else if(kind==='ship')figs=`<g transform="translate(-6 14) scale(1.05)">${one}</g>`;
 else if(kind==='fort')figs=`<g transform="translate(-9 10)">${one}</g>`;
 else figs=`<g transform="translate(-8 16) scale(1.05)">${one}</g>`;
 const back=sea?`<path d="M0 66q10-2 20 0t20 0 20 0 20 0M0 74q10-2 20 0t20 0 20 0 20 0" stroke="#9DB6C2" stroke-width=".8" fill="none" opacity=".7"/>`
  :`<path d="M0 52q20-7 40-2t40-3v6H0z" fill="#5E6A48" opacity=".7"/><g fill="#EDE6D6" opacity=".55"><circle cx="12" cy="40" r="9"/><circle cx="22" cy="36" r="7"/><circle cx="66" cy="44" r="8"/></g>`;
 return`<svg class="twp" viewBox="0 0 62 90" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="s${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset="${sea?.6:.55}" stop-color="${g[1]}"/><stop offset="${sea?.61:.56}" stop-color="${g[2]}"/><stop offset="1" stop-color="${g[3]}"/></linearGradient>`+
 `<radialGradient id="v${k}" cx=".5" cy=".45" r=".7"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>${extra}</defs>`+
 `<g transform="scale(.9 .95)"><rect width="80" height="96" fill="url(#s${k})"/>${back}</g>${figs}<rect width="62" height="90" fill="url(#v${k})"/></svg>`}
/* a unit type by its code, in the colours a faction gives it */
function unit(t,coat,flag,w,h){const T=(window.TH&&TH.T)||{},s=T[t]||{};return portrait({kind:kindOf(t,s),coat:coat||s.coat,trim:s.trim,flag,horse:s.horseC},w,h)}
function chevrons(n){n=Math.min(3,n|0);if(!n)return'';let p='';for(let i=0;i<n;i++)p+=`<path d="M1 ${2+i*4}l4 3 4-3" stroke="#F3DA90" stroke-width="1.6" fill="none"/>`;return`<svg class="twch" width="10" height="${4+n*4}" viewBox="0 0 10 ${4+n*4}" aria-hidden="true">${p}</svg>`}


/* ---------- small painted scenes for loading screens and the pictures on event scrolls ---------- */
function rnd(seed){let x=(seed|0)||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return((x>>>0)%10000)/10000}}
function scene(kind,w=360,h=200,seed=7){const r=rnd(seed*7919+kind.length*31),k=++pid;
 const sky={dusk:['#5A6E8C','#E8C890'],day:['#7E9AB8','#E6D8B0'],night:['#1A2438','#4A4E62'],storm:['#4E5662','#A89C84']};
 const S0=kind==='agent'?sky.night:kind==='unrest'||kind==='siege'?sky.storm:kind==='battle'||kind==='naval'?sky.dusk:sky.day;
 let g=`<defs><linearGradient id="sk${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S0[0]}"/><stop offset="1" stop-color="${S0[1]}"/></linearGradient>
 <radialGradient id="vg${k}" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
 <filter id="bl${k}"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="pt${k}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="n"/><feColorMatrix in="n" values="0 0 0 0 .5 0 0 0 0 .4 0 0 0 0 .3 0 0 0 .16 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>
 <rect width="360" height="200" fill="url(#sk${k})"/>`;
 const hills=(y,c,a)=>{let d=`M0 ${y}`;for(let x=0;x<=360;x+=30)d+=` Q${x+15} ${y-8-r()*22} ${x+30} ${y-r()*8}`;return`<path d="${d} V200 H0z" fill="${c}" opacity="${a}"/>`};
 const smoke=(x,y,n,s=1)=>{let o='';for(let i=0;i<n;i++)o+=`<circle cx="${(x+(r()-.5)*40*s).toFixed(1)}" cy="${(y-r()*24*s).toFixed(1)}" r="${(6+r()*12*s).toFixed(1)}" fill="#EDE6D6" opacity="${(.35+r()*.35).toFixed(2)}"/>`;return`<g filter="url(#bl${k})">${o}</g>`};
 const flag=(x,y,c)=>`<path d="M${x} ${y}V${y-22}" stroke="#2A1C0C" stroke-width="1.4"/><path d="M${x} ${y-22}h12l-3 4 3 4H${x}z" fill="${c}"/>`;
 const line=(x,y,n,c,dx=4.2)=>{let o='';for(let i=0;i<n;i++){const X=x+i*dx;o+=`<rect x="${X.toFixed(1)}" y="${y-7}" width="2.6" height="7" fill="${c}"/><circle cx="${(X+1.3).toFixed(1)}" cy="${y-8}" r="1.3" fill="#2A1C0C"/>`}return o};
 const ship=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 0H40L34 9H-34z" fill="#2A1E14"/><path d="M-26 0V-44M0 0V-52M24 0V-40" stroke="#3A2A1A" stroke-width="2"/><g fill="#EFE6CF"><path d="M-36-38h20l1 14h-22zM-36-22h20l1 18h-22zM-10-46h20l1 16h-22zM-10-28h20l1 22h-22zM14-34h18l1 13h-20zM14-19h18l1 15h-20z"/></g><path d="M0-52l-10 3 10 3z" fill="${c}"/></g>`;
 const house=(x,y,w2,h2,c)=>`<path d="M${x} ${y}v-${h2}l${w2/2} -${h2*.5} ${w2/2} ${h2*.5}v${h2}z" fill="${c}"/><rect x="${x+w2*.35}" y="${y-h2*.55}" width="${w2*.3}" height="${h2*.55}" fill="#2A1C0C" opacity=".6"/>`;
 if(kind==='naval'){g+=hills(120,'#6E7E6A',.55)+`<rect y="122" width="360" height="78" fill="#3E5E70"/><path d="M0 140q30-4 60 0t60 0 60 0 60 0 60 0 60 0M0 162q30-4 60 0t60 0 60 0 60 0 60 0 60 0" stroke="#9DB6C2" stroke-width="1" fill="none" opacity=".6"/>`+
  ship(110,150,1.15,'#A8281F')+ship(260,142,.85,'#22386A')+smoke(180,130,10,1.3)+`<g fill="#F3C25A" opacity=".85"><circle cx="146" cy="146" r="2.5"/><circle cx="226" cy="138" r="2"/></g>`}
 else if(kind==='siege'){g+=hills(130,'#5E6A48',.7)+`<path d="M150 150l20-40h120l20 40z" fill="#8A7A62"/><path d="M170 110h120v-8H170z" fill="#6E5E48"/>`+[0,1,2,3,4,5].map(i=>`<rect x="${172+i*20}" y="96" width="10" height="8" fill="#6E5E48"/>`).join('')+
  flag(230,96,'#A8281F')+`<rect y="150" width="360" height="50" fill="#4A4A2C"/>`+line(40,172,14,'#22386A',5)+line(60,186,16,'#22386A',5)+`<path d="M180 150l14-38M196 150l14-38" stroke="#5E3B1D" stroke-width="2"/><path d="M182 145l14 0M185 136l14 0M188 127l14 0" stroke="#5E3B1D" stroke-width="1.4"/>`+smoke(240,110,12,1.4)+smoke(120,160,6)}
 else if(kind==='town'||kind==='build'){g+=hills(130,'#6E7E5A',.6)+`<rect y="150" width="360" height="50" fill="#5E6A3E"/>`;let x=40;while(x<320){const w2=22+r()*22,h2=14+r()*16;g+=house(x,152,w2,h2,['#8A6A4A','#7A5A3E','#9A8A6E','#6E4E38'][Math.floor(r()*4)]);x+=w2+4}
  g+=`<path d="M200 152V96l8-20 8 20v56z" fill="#9A8A6E"/><path d="M208 76V64" stroke="#2A1C0C"/>`+(kind==='build'?`<path d="M80 152V96M112 152V96M80 104h32M80 124h32M80 104l32 20" stroke="#C9A46A" stroke-width="2.2"/><path d="M60 152l24-60 2 0-24 60z" fill="#5E3B1D"/>`:'')+flag(300,140,'#22386A')}
 else if(kind==='dip'){g+=hills(140,'#6E7E5A',.55)+`<rect y="146" width="360" height="54" fill="#5A4A36"/><path d="M80 150h200l-14 34H94z" fill="#7A5A3A"/><path d="M80 150h200v6H80z" fill="#9A7A52"/>`+
  `<path d="M140 144l60-4 4 10-60 4z" fill="#F1E2BC"/><circle cx="190" cy="146" r="4.5" fill="#8C2A1C"/><path d="M220 146l26-24" stroke="#EFE8D6" stroke-width="1.5"/>`+
  `<path d="M110 146V76" stroke="#2A1C0C" stroke-width="2"/><path d="M110 76h30l-6 9 6 9h-30z" fill="#A8281F"/><path d="M250 146V76" stroke="#2A1C0C" stroke-width="2"/><path d="M250 76h30l-6 9 6 9h-30z" fill="#22386A"/>`}
 else if(kind==='res'){g+=`<rect y="120" width="360" height="80" fill="#5A4030"/><rect x="40" y="128" width="280" height="8" fill="#3A2818"/>`+`<path d="M90 160l70-10 70 10v12l-70-8-70 8z" fill="#EFE6CF"/><path d="M160 150v14" stroke="#8A7A5E"/>`+
  `<circle cx="270" cy="110" r="26" fill="none" stroke="#C9A24B" stroke-width="3"/><path d="M270 84v52M244 110h52" stroke="#C9A24B" stroke-width="1.5"/><path d="M110 150l40-50" stroke="#EFE8D6" stroke-width="2"/><path d="M150 100l8-14-2 16z" fill="#EFE8D6"/><rect x="60" y="96" width="30" height="40" fill="#7A2A20"/><rect x="62" y="98" width="26" height="36" fill="none" stroke="#C9A24B"/>`}
 else if(kind==='unrest'){g+=hills(130,'#4E5A40',.6)+`<rect y="150" width="360" height="50" fill="#3E4430"/>`;let x=60;while(x<300){const w2=26+r()*18,h2=16+r()*14;g+=house(x,152,w2,h2,'#5A4A3A');x+=w2+6}
  g+=`<g filter="url(#bl${k})"><path d="M150 152c-6-30 10-40 6-64 16 14 26 30 20 64z" fill="#E87A2A" opacity=".85"/><path d="M160 152c-2-18 6-24 4-38 8 8 12 18 10 38z" fill="#F6D06A"/></g>`+smoke(170,80,14,1.6)+line(60,190,20,'#2A2A22',5)}
 else if(kind==='agent'){g+=hills(140,'#1E2A3A',.9)+`<rect y="150" width="360" height="50" fill="#141C28"/>`+house(220,152,40,26,'#2A3242')+`<rect x="236" y="134" width="8" height="8" fill="#F3C25A"/>`+
  `<path d="M120 152l4-30h10l4 30z" fill="#0E1218"/><circle cx="129" cy="116" r="6" fill="#0E1218"/><path d="M118 112h22l-3-6h-16z" fill="#0E1218"/><circle cx="146" cy="134" r="5" fill="#F3C25A" opacity=".9"/><circle cx="146" cy="134" r="16" fill="#F3C25A" opacity=".15"/>`+
  `<circle cx="300" cy="40" r="12" fill="#E6E0C8" opacity=".85"/>`}
 else if(kind==='gen'){g+=hills(130,'#6E7E5A',.6)+`<rect y="150" width="360" height="50" fill="#5E6A3E"/>`+line(30,170,24,'#22386A',5)+`<g transform="translate(140 30) scale(2.2)">${general(colours('#22386A','#E8C35A','#22386A'))}</g>`}
 else if(kind==='winter'){g+=hills(130,'#C8D0D8',.9)+`<rect y="150" width="360" height="50" fill="#E6EAEE"/>`+[40,80,260,300,330].map(x=>`<path d="M${x} 152l12-40 12 40z" fill="#2E4A3A"/>`).join('')}
 else{/* a battle on open ground */g+=hills(118,'#5E6A48',.65)+`<rect y="140" width="360" height="60" fill="#5E6A3E"/>`+line(20,150,24,'#A8281F',4.2)+line(30,160,22,'#A8281F',4.2)+line(190,176,26,'#22386A',4.4)+line(200,188,24,'#22386A',4.4)+flag(70,144,'#A8281F')+flag(250,170,'#22386A')+smoke(120,150,10,1.2)+smoke(210,170,10,1.2)+`<g fill="#F3C25A" opacity=".8"><circle cx="100" cy="146" r="2"/><circle cx="230" cy="168" r="2"/></g>`}
 g+=`<rect width="360" height="200" fill="url(#vg${k})"/>`;
 return`<svg class="twscene" viewBox="0 0 360 200" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g}</svg>`}


/* ---------- a little painted picture for each building chain, growing with its level ---------- */
function building(b,lv=1,w=160,h=84){const k=++pid,L=Math.max(1,lv|0),stone=L>=3,wall=stone?'#A89A84':'#8A6A4A',roof=stone?'#5E5A62':'#5A3A26';
 const base=`<defs><linearGradient id="bs${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FA6BC"/><stop offset="1" stop-color="#E4D6B2"/></linearGradient><radialGradient id="bv${k}" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs><rect width="160" height="84" fill="url(#bs${k})"/><path d="M0 52q40-10 80-4t80-6v42H0z" fill="#6E7E5A" opacity=".5"/><rect y="62" width="160" height="22" fill="#6A7244"/>`;
 const hs=(x,y,ww,hh,c=wall,r=roof)=>`<path d="M${x} ${y}v-${hh}h${ww}v${hh}z" fill="${c}"/><path d="M${x-2} ${y-hh}l${ww/2+2} -${hh*.6} ${ww/2+2} ${hh*.6}z" fill="${r}"/><rect x="${x+ww*.4}" y="${y-hh*.5}" width="${ww*.2}" height="${hh*.5}" fill="#2A1C0C" opacity=".65"/>`;
 let g='';
 if(b==='hall'){g=hs(52,66,56,18+L*4)+`<rect x="74" y="${40-L*6}" width="12" height="${10+L*2}" fill="${wall}"/><path d="M72 ${40-L*6}l8-${8+L*2} 8 ${8+L*2}z" fill="${L>=4?'#C9A24B':roof}"/>`+(L>=3?`<g fill="#EDE6D6">${[58,66,90,98].map(x=>`<rect x="${x}" y="${66-18-L*4+6}" width="3" height="${12+L*4}"/>`).join('')}</g>`:'')}
 else if(b==='def'){g=L<=1?Array.from({length:22},(_,i)=>`<path d="M${30+i*4.6} 66v-20l2.3-4 2.3 4v20z" fill="#7A5A3A"/>`).join(''):L===2?`<path d="M50 66v-22h60v22z" fill="#7A5A3A"/><path d="M60 44v-12h40v12z" fill="#6A4A30"/><path d="M56 32h48l-6-8H62z" fill="#4A3020"/>`
  :`<path d="M18 66l14-24h96l14 24z" fill="${L>=4?'#A89A84':'#8A7A5A'}"/><path d="M32 42h96v-6H32z" fill="${L>=4?'#8A7E6A':'#6E5E44'}"/>${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${34+i*12}" y="30" width="6" height="6" fill="${L>=4?'#8A7E6A':'#6E5E44'}"/>`).join('')}<path d="M80 30V12" stroke="#2A1C0C"/><path d="M81 12h14l-3 4 3 4H81z" fill="#A8281F"/>`}
 else if(b==='farm'){g=`<g>${Array.from({length:3+L},(_,i)=>`<path d="M${i*36-10} 84l${30-i*2} -22h34l${-2+i*2} 22z" fill="${['#C8B060','#8A9A48','#B89A50','#7A8A40','#C8A85A','#9AAA58','#A89048'][i]}" opacity=".9"/>`).join('')}</g>`+hs(110,60,26,14,'#8A3A2A','#5A2A1A')+(L>=3?`<rect x="140" y="40" width="7" height="20" fill="#C8C0A8"/><path d="M140 40q3.5-6 7 0z" fill="#8A8070"/>`:'')}
 else if(b==='road'){g=`<path d="M70 62L40 84h80L90 62z" fill="${L>=4?'#6A6660':L>=3?'#8A7458':'#9A8460'}"/>${L>=2?`<path d="M80 62v22" stroke="#EDE6D6" stroke-dasharray="3 4" opacity=".6"/>`:''}${L>=3?Array.from({length:6},(_,i)=>`<path d="M${44+i*3} ${84-i*3.6}h${72-i*6}" stroke="#5E4A34" stroke-width=".8"/>`).join(''):''}<path d="M20 60h6v-12h-6zM134 60h6v-14h-6z" fill="#5E3B1D"/>`}
 else if(b==='mkt'){g=L>=4?`<path d="M44 66v-30h72v30z" fill="#D8CCB0"/><path d="M40 36l40-14 40 14z" fill="#C8BCA0"/>${[50,62,74,86,98,110].map(x=>`<rect x="${x-3}" y="38" width="5" height="28" fill="#EDE6D6"/>`).join('')}`
  :Array.from({length:Math.min(4,L+1)},(_,i)=>`<path d="M${24+i*30} 66v-14h24v14z" fill="#7A5A3A"/><path d="M${22+i*30} 52h28l-4-8H${26+i*30}z" fill="${['#A8281F','#EFE6CF','#22386A','#C9A24B'][i]}"/>`).join('')+`<g fill="#C9A24B">${Array.from({length:L*2},(_,i)=>`<circle cx="${30+i*13}" cy="72" r="2.4"/>`).join('')}</g>`}
 else if(b==='port'){g=`<rect y="58" width="160" height="26" fill="#4E6E82"/><path d="M0 58h70v4H0z" fill="#7A5A3A"/>${Array.from({length:4},(_,i)=>`<rect x="${6+i*18}" y="60" width="3" height="12" fill="#5E3B1D"/>`).join('')}<g transform="translate(110 64) scale(${.45+L*.12})"><path d="M-30 0H30L25 7H-25z" fill="#2A1E14"/><path d="M0 0V-34" stroke="#3A2A1A" stroke-width="2"/><path d="M-14-30h28l1 12h-30zM-14-16h28l1 13h-30z" fill="#EFE6CF"/></g>`+(L>=3?hs(16,58,30,14):'')}
 else if(b==='church'){g=hs(58,66,34,20,'#EDE6D6','#5A4A3A')+`<rect x="86" y="${36-L*4}" width="12" height="${30+L*4}" fill="#EDE6D6"/><path d="M84 ${36-L*4}l8-${14+L*3} 8 ${14+L*3}z" fill="#5A4A3A"/><path d="M92 ${20-L*7}v-6M89 ${17-L*7}h6" stroke="#2A1C0C"/>`+(L>=3?hs(108,66,30,16,'#A89A84','#5E5A62'):'')}
 else if(b==='inn'){g=hs(40,66,60,16+L*4)+`<path d="M108 66V34h3v32zM108 36h16v12h-16z" fill="#5E3B1D"/><rect x="110" y="38" width="12" height="8" fill="#C9A24B"/><rect x="${48}" y="${66-10-L*3}" width="6" height="5" fill="#F3C25A"/><rect x="${86}" y="${66-10-L*3}" width="6" height="5" fill="#F3C25A"/>`}
 else if(b==='bar'){g=(L<=2?Array.from({length:2+L},(_,i)=>`<path d="M${30+i*26} 66l11-20 11 20z" fill="#E6DCC4"/><path d="M${41+i*26} 46v20" stroke="#8A7A5E"/>`).join(''):hs(30,66,80,18,'#8A6A4A','#4A3020'))+`<path d="M130 66V26" stroke="#2A1C0C" stroke-width="1.4"/><path d="M131 26h18l-4 5 4 5h-18z" fill="#22386A"/>`+Array.from({length:L*3},(_,i)=>`<rect x="${20+i*6}" y="70" width="2.4" height="7" fill="#22386A"/>`).join('')}
 else if(b==='art'){g=Array.from({length:Math.min(3,L)},(_,i)=>`<g transform="translate(${36+i*40} 70)"><path d="M-6-4L22-11l1 4-27 7z" fill="#A9782F"/><circle cx="-4" cy="0" r="7" fill="none" stroke="#5D6A4C" stroke-width="2.4"/><path d="M-4 0l-14 8" stroke="#5D6A4C" stroke-width="2"/></g>`).join('')+(L>=2?`<g fill="#2A2018">${[0,1,2,3,4,5].map(i=>`<circle cx="${120+(i%3)*6}" cy="${74-Math.floor(i/3)*5}" r="2.6"/>`).join('')}</g>`:'')}
 else if(b==='stab'){g=hs(28,66,70,14+L*3,'#7A5A3A','#4A3020')+`<g transform="translate(118 58) scale(.9)"><ellipse cx="0" cy="0" rx="14" ry="6" fill="#5A3820"/><path d="M10-4l7-10 5 1-5 12z" fill="#5A3820"/><path d="M-8 4l-3 12M-4 5l1 12M6 5l2 12M10 4l4 11" stroke="#3E2614" stroke-width="2.4"/></g>`}
 else if(b==='wks'){g=L>=3?hs(40,66,70,22,'#8A5A44','#3A2A22')+`<rect x="96" y="18" width="8" height="30" fill="#6A4A3A"/><g fill="#8A8070" opacity=".7"><circle cx="100" cy="14" r="5"/><circle cx="106" cy="8" r="6"/><circle cx="114" cy="4" r="7"/></g>`
  :hs(50,66,46,20)+`<circle cx="110" cy="54" r="${12+L*2}" fill="none" stroke="#5E3B1D" stroke-width="2.4"/><path d="M110 ${40-L*2}v${28+L*4}M${96-L*2} 54h${28+L*4}" stroke="#5E3B1D" stroke-width="1.6"/>`}
 return`<svg class="twbld" viewBox="0 0 160 84" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${base}${g}<rect width="160" height="84" fill="url(#bv${k})"/></svg>`}

/* a small hanging pennant in a faction's colour, with the mark of its bloc: stars for the Union, a crown for the Crown, a feather for the nations */
function pennant(col,mark,w=46,h=110){const k=++pid,em=mark==='union'?Array.from({length:7},(_,i)=>{const a=-Math.PI/2+i*2*Math.PI/7;return`<circle cx="${(30+13*Math.cos(a)).toFixed(1)}" cy="${(44+13*Math.sin(a)).toFixed(1)}" r="2.6"/>`}).join('')
 :mark==='crown'?'<path d="M18 52h24l-2 7H20z"/><path d="M19 52l-3-14 7 6 7-11 7 11 7-6-3 14z"/>':'<path d="M30 26c8 8 9 24 0 38-9-14-8-30 0-38z"/><path d="M30 30v40" stroke="#1A1209" stroke-width="1"/>';
 return`<svg class="twpen" viewBox="0 0 60 140" width="${w}" height="${h}" aria-hidden="true"><defs><linearGradient id="pn${k}" x1="0" x2="1"><stop offset="0" stop-color="${shade(col,.7)}"/><stop offset=".35" stop-color="${col}"/><stop offset="1" stop-color="${shade(col,.65)}"/></linearGradient></defs>
 <path d="M6 10H54V128L30 114 6 128z" fill="url(#pn${k})" stroke="#1A1209"/><path d="M10 14H50V121L30 109 10 121z" fill="none" stroke="#C9A24B" stroke-width="1"/><g fill="#F3DA90" stroke="#6E5019" stroke-width=".5">${em}</g>
 <rect x="0" y="5" width="60" height="6" rx="3" fill="#C9A24B" stroke="#1A1209" stroke-width=".6"/></svg>`}

/* ---------- banners and laurels for the title page ---------- */
function laurel(flip,w=150,h=110){const P0=[86,56],P1=[34,62],P2=[10,14];let lv='';
 for(let i=0;i<11;i++){const t=.06+i*.086,x=(1-t)**2*P0[0]+2*(1-t)*t*P1[0]+t*t*P2[0],y=(1-t)**2*P0[1]+2*(1-t)*t*P1[1]+t*t*P2[1],
  dx=2*(1-t)*(P1[0]-P0[0])+2*t*(P2[0]-P1[0]),dy=2*(1-t)*(P1[1]-P0[1])+2*t*(P2[1]-P1[1]),a=Math.atan2(dy,dx)*180/Math.PI;
  for(const sd of[-1,1]){const r=a+sd*38,lx=x+4.2*Math.cos(r*Math.PI/180),ly=y+4.2*Math.sin(r*Math.PI/180);lv+=`<ellipse cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" rx="5.2" ry="2" transform="rotate(${r.toFixed(0)} ${lx.toFixed(1)} ${ly.toFixed(1)})"/>`}}
 lv+='<ellipse cx="9" cy="11" rx="4.6" ry="2" transform="rotate(-120 9 11)"/>';const g='lg'+(flip?1:0);
 return`<svg class="twlaurel" width="${w}" height="${h}" viewBox="-2 0 94 66" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFEBA8"/><stop offset=".5" stop-color="#C9A24B"/><stop offset="1" stop-color="#7A5A1E"/></linearGradient></defs><g${flip?' transform="translate(90 0) scale(-1 1)"':''}><path d="M86 56Q34 62 10 14" stroke="url(#${g})" stroke-width="1.6" fill="none"/><g fill="url(#${g})" stroke="#2A1A08" stroke-width=".4">${lv}</g></g></svg>`}
function union(w,h){return`<svg width="${w}" height="${h}" viewBox="0 0 60 30" aria-hidden="true"><clipPath id="uj${w}"><path d="M0 0h60v30H0z"/></clipPath><g clip-path="url(#uj${w})"><path d="M0 0h60v30H0z" fill="#1F3A6E"/><path d="M0 0L60 30M60 0L0 30" stroke="#F2EEE4" stroke-width="6"/><path d="M0 0L60 30M60 0L0 30" stroke="#B5261E" stroke-width="2"/><path d="M30 0v30M0 15h60" stroke="#F2EEE4" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#B5261E" stroke-width="6"/></g></svg>`}
function banner(side){const gid='bn'+side;let field,emb;
 if(side==='us'){let st='';for(let i=0;i<15;i++){const a=-Math.PI/2+i*2*Math.PI/15,x=75+30*Math.cos(a),y=92+30*Math.sin(a);let p=[];for(let j=0;j<10;j++){const r=j%2?1.8:4.4,b=-Math.PI/2+j*Math.PI/5;p.push((x+r*Math.cos(b)).toFixed(1)+','+(y+r*Math.sin(b)).toFixed(1))}st+=`<polygon points="${p.join(' ')}"/>`}
  field=['#1D3566','#14264B'];let sr='';for(let i=0;i<10;i++)sr+=`<rect x="10" y="${150+i*20}" width="130" height="10" fill="#B32B22"/><rect x="10" y="${160+i*20}" width="130" height="10" fill="#EFE8D6"/>`;
  emb=`<g clip-path="url(#${gid}c)">${sr}</g><circle cx="75" cy="92" r="44" fill="none" stroke="#C9A24B" stroke-width="1"/><g fill="#F3DA90" stroke="#7A5A1E" stroke-width=".4">${st}</g><path d="M18 150H132" stroke="#C9A24B" stroke-width="1.4"/>`}
 else{field=['#A8281F','#7C1C15'];emb=`<g transform="translate(20 34) scale(1.833 1.867)"><path d="M0 0h60v30H0z" fill="#1F3A6E"/><path d="M0 0L60 30M60 0L0 30" stroke="#F2EEE4" stroke-width="6"/><path d="M0 0L60 30M60 0L0 30" stroke="#B5261E" stroke-width="2"/><path d="M30 0v30M0 15h60" stroke="#F2EEE4" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#B5261E" stroke-width="6"/></g>`+
  `<g fill="#F3DA90" stroke="#7A5A1E" stroke-width=".6"><path d="M50 150h50l-4 18H54z"/><path d="M52 150l-6-24 14 12 15-22 15 22 14-12-6 24z"/><circle cx="46" cy="125" r="4"/><circle cx="75" cy="112" r="4"/><circle cx="104" cy="125" r="4"/></g><path d="M14 206h122M14 220h122" stroke="#F3DA90" stroke-width="2"/>`}
 const shape='M10 20H140V350L75 318 10 350z';
 return`<svg class="twban" viewBox="0 0 150 390" aria-hidden="true"><defs><clipPath id="${gid}c"><path d="${shape}"/></clipPath><linearGradient id="${gid}" x1="0" x2="1"><stop offset="0" stop-color="${field[1]}"/><stop offset=".25" stop-color="${field[0]}"/><stop offset=".6" stop-color="${field[0]}"/><stop offset="1" stop-color="${field[1]}"/></linearGradient>`+
 `<linearGradient id="${gid}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFEBA8"/><stop offset=".5" stop-color="#C9A24B"/><stop offset="1" stop-color="#6E5019"/></linearGradient></defs>`+
 `<path d="${shape}" fill="url(#${gid})" stroke="#1A1209"/><path d="M18 26H132V338L75 310 18 338z" fill="none" stroke="#C9A24B" stroke-width="1.4"/>${emb}`+
 `<rect x="0" y="12" width="150" height="10" rx="5" fill="url(#${gid}p)" stroke="#1A1209" stroke-width=".8"/><circle cx="4" cy="17" r="7" fill="url(#${gid}p)" stroke="#1A1209" stroke-width=".8"/><circle cx="146" cy="17" r="7" fill="url(#${gid}p)" stroke="#1A1209" stroke-width=".8"/>`+
 `<path d="M30 22V2M120 22V2" stroke="#C9A24B" stroke-width="1.2"/><g fill="url(#${gid}p)"><path d="M6 350v18l-4 14h8l-4-14z"/><path d="M144 350v18l-4 14h8l-4-14z"/></g></svg>`}

/* ---------- round order buttons: the icon follows the button's own words ---------- */
const WORD=[['Charge','charge'],['Board','board'],['Run','run'],['Full sail','sail'],['Battle sail','sail'],['Square','square'],['Skirmish','skirmish'],['Column','column'],['Line','line'],['Torch','torch'],
 ['Ambush','ambush'],['Face','face'],['Guard','guard'],['Leave guard','guard'],['Hold fire','holdf'],['Fire at will','volley'],['Halt','halt'],['Heave','halt'],['Deselect','deselect'],['Dig','dig'],['Earthwork','earth'],['Abatis','abatis'],['Pontoon','bridge'],['Remove','undo'],['Rally','rally'],['Steady','steady'],['Volley','volley']];
function marks(b){const t=(b.textContent||'').trim(),w=WORD.find(([k])=>t.startsWith(k));const ic=w?w[1]:'';
 if(b.dataset.ic!==ic)b.dataset.ic=ic;if(b.dataset.l!==t)b.dataset.l=t;if(!b.getAttribute('aria-label')||b._twl!==t){b.setAttribute('aria-label',t);b._twl=t}}
function roundBtn(b,ic){/* any button made round with a glyph; its words show on hover and stay its name */b.classList.add('twr');b.dataset.ic=ic;const f=()=>{const t=(b.textContent||'').trim();if(b.dataset.l!==t)b.dataset.l=t;if(b.getAttribute('aria-label')!==t)b.setAttribute('aria-label',t)};f();new MutationObserver(f).observe(b,{childList:true,characterData:true,subtree:true})}
function roundOrders(){const bar=D.querySelector('.bar');if(!bar)return;const bs=[...bar.querySelectorAll('button')].filter(b=>b.id!=='bwd');
 for(const b of bs){b.classList.add('twr');marks(b);new MutationObserver(()=>marks(b)).observe(b,{childList:true,characterData:true,subtree:true})}
 const css=Object.keys(IC).map(n=>`html.tw button.twr[data-ic="${n}"]::before{-webkit-mask-image:${mask(n)};mask-image:${mask(n)}}`).join('\n');
 const s=D.createElement('style');s.id='twic';s.textContent=css;D.head.appendChild(s)}

D.documentElement.classList.add('tw');
/* text size for the panels, letters and buttons; the battlefield and the map keep their own scale */
const uiz=()=>{try{return+(localStorage.getItem('gl_uiz')||1)||1}catch(e){return 1}};
const setUiz=v=>{try{localStorage.setItem('gl_uiz',String(v))}catch(e){}D.documentElement.style.setProperty('--uiz',v);dispatchEvent(new Event('resize'))};
D.documentElement.style.setProperty('--uiz',uiz());
/* the title page opens on one of the lakes, a different painting each visit */
{const T=['erie','ontario','superior'],k=T[Math.floor(Math.random()*T.length)];D.documentElement.style.setProperty('--twtitle',`url(art/${k}.jpg)`)}D.documentElement.style.setProperty('--twhg',mask('hourglass'));
function init(){roundOrders()}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',init);else init();
/* upgrade marks: a small gilt disc with a sign for each improvement */
const UPI={aim:'<circle cx="8" cy="8" r="3.6" fill="none" stroke="#2a1d08" stroke-width="1.3"/><path d="M8 2.6v2.6M8 10.8v2.6M2.6 8h2.6M10.8 8h2.6" stroke="#2a1d08" stroke-width="1.3"/>',
 range:'<path d="M3 11.5 13 4.5M10 4.2l3 .3-.8 2.9" fill="none" stroke="#2a1d08" stroke-width="1.4" stroke-linecap="round"/>',
 reload:'<path d="M12.2 6.2A4.4 4.4 0 1 0 12.4 10" fill="none" stroke="#2a1d08" stroke-width="1.4"/><path d="M12.6 3.4v3.2H9.4z" fill="#2a1d08"/>',
 shot:'<circle cx="8" cy="8.4" r="3.4" fill="#2a1d08"/><path d="M10.6 4.2l1.6-1.6" stroke="#2a1d08" stroke-width="1.3"/>',
 drill:'<path d="M5 13V3M5 3.4h6.4l-1.6 2.2 1.6 2.2H5" fill="#2a1d08" stroke="#2a1d08" stroke-width="1.1" stroke-linejoin="round"/>',
 blade:'<path d="M4 12 12 4M10 3.6l2.4 2.4M4.6 9.4l2 2" stroke="#2a1d08" stroke-width="1.4" stroke-linecap="round"/>',
 hon:'<path d="M8 2.8l1.5 3.2 3.4.4-2.5 2.3.7 3.4L8 10.4l-3.1 1.7.7-3.4-2.5-2.3 3.4-.4z" fill="#2a1d08"/>'};
const upIcon=k=>`<svg class="upi" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.4" fill="#d6b25e" stroke="#5a3d10" stroke-width=".8"/>${UPI[k]||''}</svg>`;
/* period pictures supplied by the player: two battle paintings, one of the Lake Erie fight, and uniform plates */
const ART={erie:{src:'art/erie.jpg',cap:'The Battle of Lake Erie, by Julian Oliver Davidson',pos:'50% 45%'},
 lundy:{src:'art/lundy.jpg',cap:"The Battle of Lundy's Lane, 1814",pos:'50% 40%'},
 queenston:{src:'art/queenston.jpg',cap:'The Battle of Queenston Heights, by John David Kelly, 1896',pos:'50% 55%'},
 us_inf:{src:'art/us_inf.jpg',cap:'United States infantry, War of 1812. Plate by H. A. Ogden'},
 us_off:{src:'art/us_off.jpg',cap:'A United States general and staff, War of 1812. Plate by H. A. Ogden'},
 us_navy:{src:'art/us_navy.jpg',cap:'A United States sailor, War of 1812. Plate by H. A. Ogden'},
 york:{src:'art/york.jpg',cap:'York Light Infantry Volunteers, 1813: a serjeant and a private. Aquatint by J. C. Stadler'},
 ra_drivers:{src:'art/ra_drivers.jpg',cap:'Royal Artillery Drivers. Aquatint by J. C. Stadler'},
 staff_corps:{src:'art/staff_corps.jpg',cap:'The Cavalry Staff Corps. Aquatint by J. C. Stadler'},
 mackinac:{src:'art/mackinac.jpg',cap:'Mackinac from the fort, an engraving of 1890',pos:'50% 60%'},
 niagara_fort:{src:'art/niagara_fort.jpg',cap:'Fort Niagara, a watercolour of 1824',pos:'50% 62%'},
 dearborn:{src:'art/dearborn.jpg',cap:'Old Fort Dearborn, built in 1803',pos:'50% 45%'},
 detroit_siege:{src:'art/detroit_siege.jpg',cap:'The siege of Fort Detroit, 1763',pos:'50% 55%'},
 sumter:{src:'art/sumter.jpg',cap:'The attack on Fort Sumter, 1861, an engraving',pos:'50% 60%'},
 perry_birch:{src:'art/perry_birch.jpg',cap:"Perry's Victory on Lake Erie, by Thomas Birch, about 1814",pos:'50% 62%'},
 ontario:{src:'art/ontario.jpg',cap:'Summer, Lake Ontario, by Jasper Francis Cropsey',pos:'50% 50%'},
 superior:{src:'art/superior.jpg',cap:'The Shores of Lake Superior, by Thomas Moran',pos:'50% 55%'},
 huron_kane:{src:'art/huron_kane.jpg',cap:'An encampment on Lake Huron, by Paul Kane',pos:'50% 55%'},
 michigan_ice:{src:'art/michigan_ice.jpg',cap:"La Salle's party crossing Lake Michigan on the ice, by George Catlin",pos:'50% 60%'},
 gb_line:{src:'art/gb_line.jpg',cap:'Battalion infantry of the 6th and 23rd Regiments, 1815. Aquatint by J. C. Stadler'},
 michigan:{src:'art/michigan.jpg',cap:'USS Michigan, the iron side-wheeler built for the Lakes in 1843, on a later postcard',pos:'50% 55%'},
 michigan_early:{src:'art/michigan_early.jpg',cap:'USS Michigan, an early photograph',pos:'50% 55%'},
 thames_raisin:{src:'art/thames_raisin.jpg',cap:'"Remember the River Raisin": the charge at the Thames, 1813. National Guard heritage painting',pos:'50% 40%'},
 brock_tecumseh:{src:'art/brock_tecumseh.jpg',cap:'The meeting of Brock and Tecumseh, 1812, by C. W. Jefferys',pos:'50% 18%'},
 powell_erie:{src:'art/powell_erie.jpg',cap:'The Battle of Lake Erie, by William Henry Powell',pos:'50% 50%'},
 champlain:{src:'art/champlain.jpg',cap:"Macdonough's Victory on Lake Champlain, engraved by Benjamin Tanner, 1816",pos:'50% 55%'},
 niagara_view:{src:'art/niagara_view.jpg',cap:"The Niagara River, from W. R. Callington's survey of 1837",pos:'50% 50%'}};
/* a painting for a kind of scene, or null to keep the drawn one */
/* which picture suits a kind of scene in a given year: the War of 1812 pictures early, the forts and harbours of their own years, the Civil War engraving late */
const paintFor=(kind,seed,yr)=>{seed=Math.abs(seed|0);yr=+yr||1812;
 if(kind==='naval')return yr>=1843?(seed%2?'michigan':'michigan_early'):['erie','perry_birch','powell_erie','champlain'][seed%4];
 if(kind==='winter')return'michigan_ice';
 if(kind==='native')return yr<1820&&seed%2?'brock_tecumseh':'huron_kane';
 if(kind==='battle')return yr<1850?['lundy','queenston','thames_raisin'][seed%3]:yr>=1861&&seed%2?'sumter':null;
 if(kind==='siege')return yr<1820?(seed%2?'detroit_siege':'queenston'):yr<1861?(seed%2?'detroit_siege':'niagara_fort'):'sumter';
 if(kind==='town')return yr<1815?(seed%2?'dearborn':'niagara_fort'):yr<1890?(seed%3?'niagara_fort':'dearborn'):'mackinac';
 return null};
const painting=(key,cls)=>{const a=ART[key];if(!a)return'';return`<figure class="twp${cls?' '+cls:''}"><img src="${a.src}" alt="${a.cap}" decoding="async" style="object-position:${a.pos||'50% 50%'}"><figcaption>${a.cap}</figcaption></figure>`};
const plate=key=>{const a=ART[key];return a?`<img class="twplate" src="${a.src}" alt="${a.cap}" title="${a.cap}" decoding="async">`:''};
/* reading aloud: in Claude, a Claude voice; elsewhere the browser's own, if it has one. Only when the player has asked
   for it, by a speaker button or the Settings choice; the words are always on screen too. */
const readOn=()=>{try{return localStorage.getItem('gl_read')==='1'}catch(e){return false}};
let TTS=null,ttsAsked=false,ttsOff=false;
async function say(text,voice){if(ttsOff||!text)return false;text=String(text).slice(0,1900);
 if(!ttsAsked){ttsAsked=true;try{TTS=window.claude&&claude.use?await claude.use('tts'):null}catch(e){TTS=null}}
 if(TTS){try{await TTS.speak(text,voice?{voice,language:'en'}:{language:'en'});return true}catch(e){if(e&&e.code==='not_granted'){ttsOff=true}return false}}
 try{if(!window.speechSynthesis)return false;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=.95;speechSynthesis.speak(u);return true}catch(e){return false}}
function hush(){try{TTS&&TTS.stop()}catch(e){}try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}}
/* side colours: crimson for the Crown, green for Lower Canada, brown for the Native nations, navy for the States */
const skinOn=()=>{try{return localStorage.getItem('gl_skin')!=='0'}catch(e){return true}};
let skinFrom=null;function skin(k,from){const c=D.documentElement.classList;for(const x of['fx-gb','fx-lc','fx-ind'])c.remove(x);skinFrom=k?from||null:null;if(k&&k!=='us'&&skinOn())c.add('fx-'+k)}
const skinBy=()=>skinFrom;
return{skin,skinBy,skinOn,readOn,say,hush,ART,paintFor,painting,plate,upIcon,uiz,setUiz,pennant,building,roundBtn,scene,portrait,unit,kindOf,chevrons,icon,IC,banner,laurel,union,shade,lum,colours,mask}})();
