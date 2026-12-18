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
 skirmish:'<circle cx="4" cy="8" r="1.9"/><circle cx="10" cy="14" r="1.9"/><circle cx="15" cy="7" r="1.9"/><circle cx="20" cy="15" r="1.9"/><circle cx="7" cy="19.5" r="1.9"/><circle cx="17" cy="20.5" r="1.9"/>',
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
 nation:'<path fill-rule="evenodd" d="M12 2l9 3v7c0 5-4 9-9 10-5-1-9-5-9-10V5zm0 4l-1.6 3.4-3.7.3 2.8 2.4-.9 3.6 3.4-1.9 3.4 1.9-.9-3.6 2.8-2.4-3.7-.3z"/>',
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
 ['Ambush','ambush'],['Face','face'],['Halt','halt'],['Heave','halt'],['Deselect','deselect'],['Dig','dig'],['Earthwork','earth'],['Abatis','abatis'],['Pontoon','bridge'],['Remove','undo'],['Rally','rally'],['Steady','steady'],['Volley','volley']];
function marks(b){const t=(b.textContent||'').trim(),w=WORD.find(([k])=>t.startsWith(k));const ic=w?w[1]:'';
 if(b.dataset.ic!==ic)b.dataset.ic=ic;if(b.dataset.l!==t)b.dataset.l=t;if(!b.getAttribute('aria-label')||b._twl!==t){b.setAttribute('aria-label',t);b._twl=t}}
function roundOrders(){const bar=D.querySelector('.bar');if(!bar)return;const bs=[...bar.querySelectorAll('button')].filter(b=>b.id!=='bwd');
 for(const b of bs){b.classList.add('twr');marks(b);new MutationObserver(()=>marks(b)).observe(b,{childList:true,characterData:true,subtree:true})}
 const css=Object.keys(IC).map(n=>`html.tw .bar button.twr[data-ic="${n}"]::before{-webkit-mask-image:${mask(n)};mask-image:${mask(n)}}`).join('\n');
 const s=D.createElement('style');s.id='twic';s.textContent=css;D.head.appendChild(s)}

D.documentElement.classList.add('tw');D.documentElement.style.setProperty('--twhg',mask('hourglass'));
function init(){roundOrders()}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',init);else init();
return{portrait,unit,kindOf,chevrons,icon,IC,banner,laurel,union,shade,lum,colours,mask}})();
