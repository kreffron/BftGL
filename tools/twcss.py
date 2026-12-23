"""Builds v5/tw.css, the Total War look, from a template with a few shared mixins.
Run: python3 tools/twcss.py"""
import re, pathlib

NOISE = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E"
         "%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E"
         "%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .42 0'/%3E%3C/filter%3E"
         "%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")

M = {
 "LEATHER": "background-color:#17253B;background-image:var(--twn),radial-gradient(ellipse at 50% 0%,rgba(80,110,160,.28),transparent 70%),linear-gradient(#1C2D47,#121D30)",
 "LEATHERA": "background-color:rgba(20,32,52,.94);background-image:var(--twn),linear-gradient(rgba(28,45,71,.94),rgba(18,29,48,.94))",
 "PARCH": "background-color:#E6D2A4;background-image:var(--twn),radial-gradient(ellipse at 50% 40%,#F1E2BC 30%,#D9BF86 100%);background-blend-mode:soft-light,normal;color:#2A1D10",
 "GILT": "box-shadow:0 0 0 1px #1A1209,0 0 0 3px #B8913F,0 0 0 4px #F3DA90,0 0 0 6px #7A5A1E,0 0 0 7px #1A1209,0 14px 30px rgba(0,0,0,.6)",
 "GILTS": "0 0 0 1px #1A1209,0 0 0 3px #B8913F,0 0 0 4px #F3DA90,0 0 0 6px #7A5A1E,0 0 0 7px #1A1209",
 "THIN": "box-shadow:0 0 0 1px #1A1209,0 0 0 2px #C9A24B,0 0 0 3px #6E5019,0 6px 14px rgba(0,0,0,.5)",
 "THINS": "0 0 0 1px #1A1209,0 0 0 2px #C9A24B,0 0 0 3px #6E5019",
 "PLAQUE": "background:linear-gradient(#2A3E5E,#152239);border:1px solid #8C6E2E;border-radius:3px;color:#EAD8A8;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 2px 4px rgba(0,0,0,.35)",
 "PLAQUEH": "border-color:#E8C46A;color:#FFF1CF;background:linear-gradient(#34507A,#1A2B48)",
 "LPLAQUE": "background:linear-gradient(#F6E8C4,#E0C88E);border:1px solid #8C6E2E;border-radius:3px;color:#2A1D10;box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 1px 3px rgba(60,40,10,.35)",
 "LPLAQUEH": "background:linear-gradient(#FFF3D2,#ECD49A);border-color:#5E4416;color:#1A1006",
 "GOLDB": "background:linear-gradient(#F6DD94,#C9A24B 55%,#A77F2E);color:#2A1B08;border:1px solid #6E5019;border-radius:3px;box-shadow:inset 0 1px 0 #FFF3C8,0 2px 6px rgba(0,0,0,.4);font-family:Cinzel,Georgia,serif;font-weight:700;letter-spacing:.03em",
 "GOLDH": "background:linear-gradient(#FFE9A8,#D8B25A 55%,#B48A35);color:#1A1006",
 "CZ": "font-family:Cinzel,Georgia,serif;letter-spacing:.04em",
 "GOLDTXT": "background:linear-gradient(180deg,#FFF3C8 0%,#EFCB72 42%,#9C7424 54%,#E7C063 78%,#FFE7A6 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 #1A1006)",
 "GEDGEB": "box-shadow:0 1px 0 #1A1209,0 3px 0 #B8913F,0 4px 0 #F3DA90,0 6px 0 #6E5019,0 10px 18px rgba(0,0,0,.45)",
 "GEDGET": "box-shadow:0 -1px 0 #1A1209,0 -3px 0 #B8913F,0 -4px 0 #F3DA90,0 -6px 0 #6E5019,0 -10px 18px rgba(0,0,0,.45)",
 "ROUND": "border-radius:50%;background:radial-gradient(circle at 36% 30%,#40597F,#17253B 68%);border:0;box-shadow:0 0 0 1px #1A1209,0 0 0 3px #C9A24B,0 0 0 4px #F3DA90,0 0 0 5px #6E5019,inset 0 2px 3px rgba(255,255,255,.22),inset 0 -3px 6px rgba(0,0,0,.5),0 4px 9px rgba(0,0,0,.5);color:#EFDDB0",
}

CSS = r"""
/* ===== Battle for the Great Lakes: the Total War look =====
   navy leather and gilt for the frame of the game; parchment for letters and records; Cinzel for carved titles, EB Garamond for reading */
html.tw{--twn:url("@NOISE@");--bg:#0E1626;--ink:#EFE3C2;--mute:#B4A882;--card:#17253B;--line:#5A4A2A;--brass:#C9A24B;--gb:#A8281F;--us:#22386A;font-size-adjust:.47}
html.tw body{background:#0B1220;color:var(--ink)}
html.tw h1,html.tw h2,html.tw h3{{CZ};font-weight:600}
html.tw button:focus-visible,html.tw select:focus-visible,html.tw a:focus-visible{outline:2px solid #F3DA90;outline-offset:2px}
html.tw ::selection{background:#C9A24B;color:#1A1006}

/* text size: panels, letters and buttons grow; the battlefield and the map do not */
html.tw #title .tcol,html.tw .tools,html.tw .bar,html.tw .cards,html.tw .pan,html.tw #uinf,html.tw #keyref .kp,html.tw #enc .ep,html.tw #tutc,
html.tw #gc header,html.tw #gc aside,html.tw #gc .mbox,html.tw #gc #gcsel,html.tw #gc .hbs,html.tw #gc #gclog,html.tw #gc .views,html.tw #gc .dq{zoom:var(--uiz,1)}
/* the settings panel */
html.tw #gc .optr{display:grid;grid-template-columns:180px 1fr;gap:12px;align-items:center;margin:8px 0}html.tw #gc .optr .pick{display:flex;flex-wrap:wrap;gap:6px;margin:0}
html.tw #gc .optr .ab.on{{GOLDB}}html.tw #gc .optk{font-size:14.5px;line-height:1.6;color:#4A3826;margin:4px 0 14px}


html.tw #gc .advp .advhear{margin-top:4px;font:600 11.5px "EB Garamond",serif;padding:2px 9px;cursor:pointer;color:#2A1D08;background:linear-gradient(#F3DA90,#C9A24B);border:0;box-shadow:0 0 0 1px #6E5019}
html.tw #gc .brigw{margin:6px 0 8px;padding:7px 10px;font-size:13.5px;line-height:1.4;color:#F1E2B5;background:rgba(60,18,12,.55);box-shadow:inset 0 0 0 1px rgba(201,162,75,.45)}html.tw #gc .brigw b{color:#F3C98A}
/* the ruling house */
html.tw #gc .house{display:grid;grid-template-columns:1fr 190px;gap:14px;align-items:start;margin:6px 0 12px}
html.tw #gc .htree{display:flex;flex-direction:column;align-items:center}html.tw #gc .hrow{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
html.tw #gc .hline{width:2px;height:14px;background:#C9A24B;margin:2px 0}
html.tw #gc .hm{display:flex;flex-direction:column;align-items:center;text-align:center;width:118px;font-size:12.5px;line-height:1.25}html.tw #gc .hm b{font-family:Cinzel,serif;font-size:12.5px;margin-top:3px;color:#E8C46A}html.tw #gc .hm span{color:#B9AD8C;font-size:11.5px}
html.tw #gc .hm.dead{opacity:.5;filter:grayscale(1)}html.tw #gc .hm.head b{font-size:13.5px}
html.tw #gc .hriv{display:flex;flex-direction:column;align-items:center;padding:8px;box-shadow:inset 0 0 0 1px rgba(192,88,63,.6);background:rgba(60,18,12,.35)}
html.tw #gc .hloy{width:100%;font-size:11.5px;text-align:center;margin-top:4px}html.tw #gc .hloy i{display:block;height:6px;background:rgba(255,255,255,.12);margin:3px 0}html.tw #gc .hloy em{display:block;height:100%}
html.tw #gc .mbox .hm b{color:#5E1610}html.tw #gc .mbox .hm span{color:#5A4A36}html.tw #gc .mbox .hriv{background:rgba(150,40,30,.08)}html.tw #gc .mbox .hloy span{color:#4A3826}html.tw #gc .mbox .hloy i{background:rgba(60,40,20,.18)}
@media (max-width:640px){html.tw #gc .house{grid-template-columns:1fr}}
/* ---------- the season's newspaper ---------- */
html.tw #gc .mbox.gzw{width:min(1000px,100%);max-height:calc(100% - 12px);overflow:visible;padding:0;background:none;border:0;box-shadow:none;display:flex;flex-direction:column}html.tw #gc .gzw>.gz{flex:1 1 auto;min-height:0;overflow:auto}html.tw #gc .gzw{align-self:start;margin-top:0;max-height:calc(100vh - 110px)}html.tw #gc.con .gzw{max-height:calc(100vh - 280px)}html.tw #gc.mob .gzw{max-height:calc(100vh - 136px)}html.tw #gc.mob .gz .gzm{font-size:32px}html.tw #gc.mob .gz h2{font-size:21px}html.tw #gc.mob .gz .gzk{font-size:14px}html.tw #gc.mob .gz p{font-size:13px}html.tw #gc .gzw>.gzb{flex:none}
html.tw #gc .gzw::before,html.tw #gc .gzw::after{display:none}
html.tw #gc .gz{position:relative;padding:18px 28px 16px;color:#1E150B;font-family:"IM Fell English","EB Garamond",Georgia,serif;background-color:#E9DDBF;background-image:radial-gradient(ellipse at 50% 40%,#F2E8CF 35%,#D7C496 100%);box-shadow:0 0 0 1px #2a1d0e,0 18px 40px rgba(0,0,0,.65);transform:rotate(-.3deg)}
html.tw #gc .gz::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(60,40,10,.025) 0 1px,transparent 1px 3px)}
html.tw #gc .gzs{display:flex;justify-content:space-between;gap:10px;font-size:13px;font-style:italic;padding:2px 0}
html.tw #gc .gzs.gzd{font-style:normal;font-size:14px}
html.tw #gc .gzr2{border-top:3px double #1E150B;margin:4px 0}html.tw #gc .gzr1{border-top:1px solid #1E150B;margin:4px 0}
html.tw #gc .gz .gzm{font-family:"UnifrakturMaguntia","IM Fell English",serif;font-weight:400;font-size:clamp(34px,6vw,68px);line-height:1.05;text-align:center;margin:2px 0;color:#1E150B;letter-spacing:.01em;text-shadow:none}
html.tw #gc .gz.ind .gzm{font-family:"IM Fell English SC","IM Fell English",serif;letter-spacing:.08em}
html.tw #gc .gz h2{font-family:"IM Fell English SC","IM Fell English",serif;font-weight:400;font-size:clamp(24px,3.6vw,40px);line-height:1.05;text-align:center;margin:8px 0 4px;color:#1E150B;text-shadow:none}
html.tw #gc .gz .gzk{font-size:17px;font-style:italic;text-align:center;margin:0 0 4px;line-height:1.3}
html.tw #gc .gzc{display:grid;grid-template-columns:1.5fr 1fr 1fr}
html.tw #gc .gzl{padding:0 13px;border-left:1px solid #1E150B;min-width:0}html.tw #gc .gzl:first-child{padding-left:0;border-left:0}html.tw #gc .gzl:last-child{padding-right:0}
html.tw #gc .gz h3{font-family:"IM Fell English SC","IM Fell English",serif;font-weight:400;font-size:18px;text-align:center;margin:8px 0 4px;color:#1E150B;letter-spacing:.04em;border:0;background:none;padding:0}
html.tw #gc .gz p{font-size:14.5px;line-height:1.38;margin:0 0 7px;text-align:justify;hyphens:auto;color:#1E150B}
html.tw #gc .gz .gzlead::first-letter{float:left;font-size:48px;line-height:.8;padding:4px 6px 0 0}
html.tw #gc .gz figure{margin:6px 0 8px}html.tw #gc .gz figure img{display:block;width:100%;height:170px;object-fit:cover;filter:grayscale(1) sepia(.55) contrast(1.25) brightness(.95)}
html.tw #gc .gz figcaption{font-size:12.5px;font-style:italic;text-align:center;margin-top:3px}
html.tw #gc .gz a.gzg{color:inherit;text-decoration:none;border-bottom:1px dotted rgba(30,21,11,.5)}html.tw #gc .gz a.gzg:hover,html.tw #gc .gz a.gzg:focus-visible{background:rgba(94,22,16,.1);outline:none}
html.tw #gc .gzt{width:100%;border-collapse:collapse;font-size:14px}html.tw #gc .gzt td{padding:2px 0;border-bottom:1px dotted rgba(30,21,11,.45);color:#1E150B}
html.tw #gc .gzt td.n{text-align:right;font-variant-numeric:tabular-nums;width:34px}html.tw #gc .gzt td.b{width:78px;padding-left:8px}html.tw #gc .gzt td.b span{display:block;height:7px;background:#1E150B}
html.tw #gc .gz .gzn{font-size:12.5px;font-style:italic;text-align:left}
html.tw #gc .gzo{border:2px solid #5E1610;padding:6px 9px;margin:8px 0;background:rgba(94,22,16,.06)}html.tw #gc .gzo b{font-family:"IM Fell English SC",serif;font-weight:400;font-size:16px;color:#5E1610}html.tw #gc .gzo p{margin:3px 0 0}
html.tw #gc .gzad{border:1px solid #1E150B;padding:6px 9px;margin:8px 0;text-align:center;font-size:14px;line-height:1.35}html.tw #gc .gzad b{display:block;font-family:"IM Fell English SC",serif;font-weight:400;font-size:19px;letter-spacing:.06em}
html.tw #gc .gzb{display:flex;justify-content:center;align-items:center;gap:14px;flex-wrap:wrap;padding:8px 14px;margin-top:10px;background:rgba(8,12,20,.88);box-shadow:0 0 0 1px #6E5019}html.tw #gc.mob .gzs:first-child{display:none}html.tw #gc .gzb label{font-size:13px;color:#CDBB8E}
@media (max-width:760px){html.tw #gc .gzc{grid-template-columns:1fr}html.tw #gc .gzl{padding:0;border-left:0;border-top:1px solid #1E150B}html.tw #gc .gzl:first-child{border-top:0}html.tw #gc .gz{padding:12px 14px;transform:none}html.tw #gc .gzs span:nth-child(2){display:none}}
html.tw #gc.mob .gzc{grid-template-columns:1.4fr 1fr}html.tw #gc.mob .gzl:last-child{grid-column:1/-1;border-left:0;border-top:1px solid #1E150B;padding:0}html.tw #gc.mob .gz figure img{height:120px}
@media (max-width:600px){html.tw #gc.mob .gzc{grid-template-columns:1fr}html.tw #gc.mob .gzl,html.tw #gc.mob .gzl:last-child{border-left:0;padding:0;border-top:1px solid #1E150B}html.tw #gc.mob .gzl:first-child{border-top:0}html.tw #gc.mob .gz p{text-align:left;hyphens:auto}}
@media (max-width:480px){html.tw #gc.mob footer #gclog{display:none}html.tw #gc.mob footer{justify-content:flex-end}html.tw #gc.mob header h1{font-size:15px;flex:none}html.tw #gc.mob .res{gap:8px;min-width:0}html.tw #gc.mob .res>div:nth-child(n+4){display:none}html.tw #gc.mob .res span{font-size:9.5px;white-space:nowrap}html.tw #gc.mob .res b{font-size:13px}}

/* ---------- the title page ---------- */
html.tw #title{background:#0B1220;color:#EFE3C2}
/* the title page opens on a painting of the war, as the old campaign games did */
html.tw #title .tmap{background:#0B1220 var(--twtitle,url(art/erie.jpg)) 50% 42%/cover no-repeat;filter:saturate(.9) brightness(.62) contrast(1.05);transform-origin:50% 45%}
html.tw #title .tshade{background:radial-gradient(ellipse 70% 80% at 50% 45%,rgba(11,18,32,.45),rgba(6,10,18,.92))}
html.tw #title .tcol{max-width:none;align-items:center;text-align:center;margin:0 auto}
html.tw #title .tcol.wide{max-width:1180px;align-items:stretch;text-align:left}
html.tw #title .thead{position:relative;display:flex;align-items:center;justify-content:center;gap:4px;animation:tin 1.4s ease-out both}
html.tw #title .twlaurel{width:clamp(70px,9vw,150px);height:auto;flex:none}
html.tw #title h1{{CZ};font-weight:700;font-size:clamp(38px,min(6.4vw,9vh),78px);line-height:1;letter-spacing:.04em;animation:none;margin:0}
html.tw #title h1 span{display:block;{GOLDTXT}}
html.tw #title h1 .t1{font-size:.34em;letter-spacing:.24em;margin-bottom:.12em;font-weight:600}
html.tw #title .trule{display:none}
html.tw #title .tlede{font:italic 400 clamp(16px,1.5vw,19px)/1.45 "EB Garamond",Georgia,serif;color:#CDBB8E;margin:10px auto clamp(16px,3vh,28px);text-shadow:0 1px 3px #000}
html.tw #title .tmenu{width:min(540px,100%);{LEATHER};{GILT};padding:18px 30px;gap:0;position:relative}
html.tw #title .tmenu li+li{border-top:1px solid rgba(201,162,75,.25)}
html.tw #title .tmenu button{margin:0;border:0;border-radius:2px;padding:9px 12px;text-align:center}
html.tw #title .tmenu button .n{{CZ};font-weight:600;font-size:clamp(17px,1.6vw,20px);color:#EAD8A8;text-shadow:0 2px 2px #000}
html.tw #title .tmenu button .d{font:400 15px/1.35 "EB Garamond",Georgia,serif;letter-spacing:0;color:#A99C78;margin-top:1px}
html.tw #title .tmenu button:hover,html.tw #title .tmenu button:focus-visible,html.tw #title .tmenu button.first{{GOLDB};outline:none}
html.tw #title .tmenu button:hover .n,html.tw #title .tmenu button:focus-visible .n,html.tw #title .tmenu button.first .n{color:#2A1B08;text-shadow:none}
html.tw #title .tmenu button:hover .d,html.tw #title .tmenu button:focus-visible .d,html.tw #title .tmenu button.first .d{color:#4A3814}
html.tw #title .tmenu li:has(button.first)+li,html.tw #title .tmenu li:has(button:hover)+li{border-top-color:transparent}
html.tw #title .tfoot{justify-content:center;margin-top:22px}
html.tw #title .tfoot button,html.tw #title .tback,html.tw #title .lk{{CZ};font-size:13px;font-weight:600;color:#D9C38A;text-decoration:none;border-bottom:1px solid rgba(201,162,75,.4);padding:4px 0}
html.tw #title .tfoot button:hover,html.tw #title .tback:hover,html.tw #title .lk:hover{color:#FFF1CF;border-bottom-color:#E8C46A}
html.tw #title h2{{CZ};font-weight:700;font-size:clamp(26px,3vw,36px);{GOLDTXT};margin-bottom:14px}
html.tw #title .tcol:not(.wide) h2{align-self:center}
html.tw #title .tabout{text-align:left;{LEATHER};{GILT};padding:20px 26px;font-size:16px;color:#E3D2A8}
html.tw #title .cside{{LEATHER};border:0;border-radius:2px;{THIN}}
html.tw #title .chead h3{{CZ};font-size:19px;color:#F1E3BE}
html.tw #title .cpts b{color:#E8C46A}
html.tw #title select{{PLAQUE};padding:5px 8px;font-size:15px}
html.tw #title .cadd button,html.tw #title .cpick{{PLAQUE}}
html.tw #title .cadd button:hover:not(:disabled),html.tw #title .cpick:hover{{PLAQUEH}}
html.tw #title .cadd button span{color:#E8C46A}
html.tw #title .croster li{border-bottom-color:rgba(201,162,75,.18)}
html.tw #title .cbtn,html.tw #title .cgo .cbtn{{GOLDB};padding:10px 22px;font-size:17px;min-height:44px;cursor:pointer}
html.tw #title .cbtn:disabled{opacity:.45;cursor:default}
html.tw .twbn{position:absolute;top:max(14vh,96px);width:clamp(110px,11vw,160px);aspect-ratio:150/390;pointer-events:none;filter:drop-shadow(0 12px 18px rgba(0,0,0,.6))}
html.tw .twbn svg{width:100%;height:100%;display:block}
html.tw .twbl{left:calc(50% - 300px - clamp(140px,14vw,210px))}html.tw .twbr{right:calc(50% - 300px - clamp(140px,14vw,210px))}
@media (max-width:1100px),(max-height:640px){html.tw .twbn{display:none}}

/* ---------- the battle page: frame, tools and orders ---------- */
html.tw .tools,html.tw .bar{{LEATHER};border:0;border-radius:0}
html.tw .tools{{GEDGEB};position:relative;z-index:5}
html.tw .bar{{GEDGET};position:relative;z-index:5;padding:8px 12px;gap:10px}
html.tw .tools button,html.tw .setm summary{{PLAQUE};min-height:36px}
html.tw .tools button:hover,html.tw .setm summary:hover,html.tw .setm[open] summary{{PLAQUEH}}
html.tw .tools .grp{border:0;gap:4px;padding:0}
html.tw .tools .grp button{min-height:32px;padding:0 9px}
html.tw .tools .grp button.on{{GOLDB}}
html.tw #clk{{CZ};font-weight:700;color:#F1E3BE}
html.tw .bn{{CZ};font-weight:700;font-size:18px;{GOLDTXT}}
html.tw .str{color:#CDBB8E}html.tw .str span{{CZ};font-size:12px;font-weight:600}html.tw .str b{color:#F1E3BE;font-size:15px}
html.tw .str i{background:#0B1220;border-radius:0;box-shadow:@THINS@;height:7px}
html.tw #bgb{background:linear-gradient(#C8392D,#7C1C15)}html.tw #bus{background:linear-gradient(#3A5A96,#1D3566)}
html.tw #go{{GOLDB};padding:0 16px}
html.tw #go:hover{background:linear-gradient(#FFE9A8,#D8B25A 55%,#B48A35)!important;border-color:#6E5019!important}
html.tw .setp{{LEATHER};border:0;border-radius:2px;{THIN}}
html.tw .field{border:0;background:#0B1220}
html.tw #mm{border:0;width:190px;height:190px;border-radius:50%;box-shadow:@GILTS@,0 8px 18px rgba(0,0,0,.55);background:#0e1626}
html.tw.mob #mm{width:104px;height:104px}
html.tw #log div{{LEATHERA};border-radius:2px;color:#EFE3C2;box-shadow:@THINS@;border-left:4px solid var(--c)}
html.tw #tip{{LEATHERA};border-radius:2px;{THIN};color:#EFE3C2}html.tw #tip b{{CZ};color:#F1E3BE}
html.tw #tips{{PARCH};border-radius:2px;{THIN}}html.tw #tips b{{CZ};color:#5E1610}
html.tw #tips button{{LPLAQUE}}
html.tw #ros{{LEATHERA};border-radius:2px;{THIN};color:#EFE3C2}html.tw #rosh{{CZ};font-weight:700;color:#F1E3BE}
html.tw #alr button{{LEATHERA};border:0;border-left:4px solid var(--c);border-radius:2px;box-shadow:@THINS@;color:#EFE3C2;font-family:"EB Garamond",serif;font-size:14px}
html.tw #rp{{LEATHERA};border-radius:2px;{THIN}}html.tw #rp button{{PLAQUE}}
html.tw #sl{color:#F1E3BE;{CZ};font-weight:700;font-size:15px}html.tw #sl small{font-family:"EB Garamond",serif;letter-spacing:0;font-weight:400;color:#B4A882;font-size:14px}
html.tw #sl a{color:#E8C46A!important}

/* the unit scroll above the cards */
html.tw #uinf{position:absolute;left:10px;bottom:calc(var(--sh,110px) + 12px);z-index:4;display:flex;gap:12px;width:min(360px,60%);padding:10px 12px;{PARCH};border-radius:2px;{THIN};pointer-events:none}
html.tw #uinf[hidden]{display:none}html.tw #uinf .up.pl{background:#E9DCB8}html.tw #uinf .up .twplate{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 20%}
/* paintings: framed, captioned along the foot */
html.tw .twp{position:relative;margin:0;width:100%;height:100%;overflow:hidden;background:#1A140C}html.tw .twp img{display:block;width:100%;height:100%;object-fit:cover;filter:sepia(.12) contrast(1.04)}
html.tw .twp figcaption{position:absolute;right:0;bottom:0;padding:3px 10px;font-size:12px;font-style:italic;line-height:1.3;color:#E8DAB4;background:linear-gradient(90deg,rgba(10,8,4,0),rgba(10,8,4,.72) 22%)}
html.tw #gc .evpic.art{height:170px}html.tw #gc .evpic.art.endpic{height:210px}html.tw #gc .evpic.art.slim{height:110px}html.tw #gc .evpic.art .twp{line-height:1.3}
html.tw #gc .evpic.art.intropic{height:min(190px,22vh)}html.tw #gc .mbox.intro{max-height:calc(100% - 16px);overflow:auto}html.tw #gc .intro .mut,html.tw #gc .intro .gk .mut{color:#6B5532}
html.tw #gc .intro .lede{font-size:16.5px;line-height:1.5;margin:10px 0 4px}
html.tw #gc .introg{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:8px 26px;margin-top:6px}
html.tw #gc .introg h3{margin:14px 0 6px}
html.tw #gc .introt{width:100%;border-collapse:collapse;font-size:14px}html.tw #gc .introt td{padding:3px 0;border-bottom:1px solid rgba(110,80,25,.25);vertical-align:top}html.tw #gc .introt td:first-child{width:118px;color:#6B5532;font-weight:600}
html.tw #gc .intro .inl{display:flex;flex-wrap:wrap;gap:6px 14px;margin:0}
html.tw #gc .intro .inf{display:inline-flex;align-items:center;gap:6px;font-size:14px}html.tw #gc .intro .inf i{width:10px;height:10px;border-radius:2px;flex:none}
html.tw #gc .intro .temper{color:#5A4220;background:rgba(156,122,53,.16);box-shadow:inset 0 0 0 1px rgba(110,80,25,.5)}
html.tw #gc .introgen{display:flex;gap:10px;align-items:center;margin:6px 0}html.tw #gc .introgen b{display:block}html.tw #gc .introgen .mut{font-size:12.5px}
html.tw #uinf .up{flex:none;width:84px;height:122px;overflow:hidden;box-shadow:0 0 0 1px #1A1209,0 0 0 2px #9C7A35}html.tw #uinf .up svg{display:block}
html.tw #uinf .ux{flex:1;min-width:0}
html.tw #uinf .un{margin:0;{CZ};font-weight:700;font-size:15px;color:#5E1610;line-height:1.15}
html.tw #uinf .ut{margin:1px 0 6px;font-size:13.5px;font-style:italic;color:#5A4632}
html.tw #uinf .ub{display:grid;grid-template-columns:70px 1fr;gap:6px;align-items:center;font-size:13px;line-height:1.25;color:#3A2C20}
html.tw #uinf .ub i{display:block;height:6px;background:rgba(60,40,10,.18);box-shadow:inset 0 0 0 1px rgba(110,80,25,.4)}html.tw #uinf .ub b{display:block;height:100%;background:linear-gradient(#C9A24B,#8C6E2E)}
html.tw #uinf .ua{margin:6px 0 0;padding:0 0 0 14px;font-size:13px;line-height:1.3;color:#2A1D10}
html.tw #uinf .uc2{margin:6px 0 0;font-size:13px;color:#5E1610;border-top:1px solid rgba(110,80,25,.35);padding-top:4px}
html.tw .field.uinfOn #log{display:none}
html.tw.mob #uinf{display:none}
@media (max-height:700px){html.tw #uinf{display:none}}

/* round order buttons with their word on hover */
html.tw button.twr{position:relative;display:inline-grid;place-items:center;width:42px;height:42px;min-height:0;min-width:0;padding:0;font-size:0;flex:none;{ROUND}}
html.tw button.twr[hidden]{display:none}
html.tw button.twr::before{content:"";width:22px;height:22px;background:currentColor;-webkit-mask:no-repeat center/contain;mask:no-repeat center/contain}
html.tw button.twr:not(:disabled):hover,html.tw button.twr.on{background:radial-gradient(circle at 36% 30%,#F6DD94,#B48A35 70%);color:#2A1B08}
html.tw button.twr:disabled{opacity:.38;filter:grayscale(.6)}
html.tw button.twr::after{content:attr(data-l);position:absolute;left:50%;bottom:calc(100% + 10px);transform:translateX(-50%);white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .12s;{LEATHERA};box-shadow:@THINS@;color:#F1E3BE;padding:4px 9px;border-radius:2px;font:600 13px Cinzel,Georgia,serif;letter-spacing:.03em;z-index:9}
html.tw button.twr:hover::after,html.tw button.twr:focus-visible::after{opacity:1}
html.tw .gab{border-right:1px solid rgba(201,162,75,.4);gap:8px;padding-right:12px}
html.tw .gab button.twr{background:radial-gradient(circle at 36% 30%,#9A4A3A,#4E1714 70%)}
html.tw #bwd{{PLAQUE};background:linear-gradient(#7A2A20,#4E1714);border-color:#B8913F!important;color:#F6E0C8!important;min-height:40px;{CZ};font-weight:600}
html.tw #bwd:hover{background:linear-gradient(#94352A,#5E1A14)}

/* ---------- unit cards: painted portraits along the bottom of the field ---------- */
html.tw .card .pt{display:block;line-height:0}
html.tw .card .pt svg{display:block;width:100%;height:100%}
html.tw .card .cnum{display:none}
html.tw .cards.strip{{LEATHER};{GEDGET};padding:12px 10px 8px;gap:8px;justify-content:center;scrollbar-color:#8C6E2E #0B1220}
html.tw .cards.strip .card{position:relative;display:block;flex:0 0 62px;width:62px;height:90px;min-height:0;padding:0;margin-top:6px;border:0;border-radius:0;background:#222;overflow:visible;box-shadow:0 0 0 1px #0E0A05,0 0 0 2px #9C7A35,0 3px 8px rgba(0,0,0,.6);transition:transform .12s,box-shadow .12s}
html.tw .cards.strip .card .pt{position:absolute;inset:0;overflow:hidden}
html.tw .cards.strip .card .cn,html.tw .cards.strip .card .cm,html.tw .cards.strip .card .cs{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
html.tw .cards.strip .card .cnum{display:block;position:absolute;left:0;right:0;bottom:0;height:18px;background:linear-gradient(transparent,rgba(8,6,3,.92) 40%);font:600 14px/20px "EB Garamond",serif;text-align:center;color:#F3E6C4;font-variant-numeric:tabular-nums}
html.tw .cards.strip .card .mb{position:absolute;left:4px;right:4px;bottom:19px;height:3px;gap:2px}
html.tw .cards.strip .card .mb i,html.tw .cards.strip .card .mb s{border-radius:0;background:rgba(0,0,0,.65)}
html.tw .card svg.twch{position:absolute;left:3px;top:3px;z-index:1;width:10px;height:auto;grid-row:auto}
html.tw .card .tab{position:absolute;right:3px;top:3px;width:10px;height:14px;clip-path:polygon(0 0,100% 0,100% 100%,50% 76%,0 100%);z-index:1}
html.tw .cards.strip .card:hover{box-shadow:0 0 0 1px #0E0A05,0 0 0 2px #E8C46A,0 3px 8px rgba(0,0,0,.6)}
html.tw .cards.strip .card.sel{transform:translateY(-6px);box-shadow:0 0 0 1px #0E0A05,0 0 0 3px #F3DA90,0 0 14px 3px rgba(243,218,144,.6),0 3px 8px rgba(0,0,0,.6)}
html.tw .cards.strip .card.warn{box-shadow:0 0 0 1px #0E0A05,0 0 0 3px #E1B83A,0 3px 8px rgba(0,0,0,.6)}
html.tw .cards.strip .card.bad{box-shadow:0 0 0 1px #0E0A05,0 0 0 3px #C9462E,0 0 10px 2px rgba(201,70,46,.5)}
html.tw .cards.strip .card.sel.warn,html.tw .cards.strip .card.sel.bad{box-shadow:0 0 0 1px #0E0A05,0 0 0 3px #F3DA90,0 0 0 5px #C9462E}
html.tw .card .gnum{display:none}html.tw .cards.strip .card .gnum:not(:empty){{GOLDB};display:grid;place-items:center;position:absolute;left:-5px;bottom:12px;width:18px;height:18px;border-radius:50%;z-index:2;font-size:11px;padding:0;letter-spacing:0}
html.tw .cards.strip .card.drag{opacity:.55}html.tw .cards.strip .card.dropon{box-shadow:0 0 0 1px #0E0A05,0 0 0 3px #9FD07E,0 0 12px 3px rgba(159,208,126,.6)}
html.tw .card.rout .pt{filter:brightness(.6) saturate(.6)}html.tw .card.gone{opacity:1}html.tw .card.gone .pt{filter:grayscale(1) brightness(.4)}html.tw .card.gone .cnum{color:#8A8070}
html.tw .cards:not(.strip) .card{{LEATHER};border:0;border-radius:2px;{THIN};grid-template-columns:44px minmax(0,1fr);position:relative}
html.tw .cards:not(.strip) .card .pt{grid-row:span 4;width:44px;height:64px;overflow:hidden;box-shadow:0 0 0 1px #9C7A35}
html.tw .cards:not(.strip) .card.sel{box-shadow:0 0 0 1px #1A1209,0 0 0 3px #F3DA90}
html.tw .card .ups{position:absolute;left:3px;bottom:16px;display:flex;gap:1px;z-index:2;pointer-events:auto}html.tw .card .ups .upi{width:11px;height:11px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.6))}
html.tw #gc .card .ups{top:15px;bottom:auto;left:2px;flex-direction:column}html.tw #gc .card .ups .upi{width:9px;height:9px}
html.tw .cards:not(.strip) .card .ups,html.tw .cards:not(.strip) .card .twch,html.tw .cards:not(.strip) .card .tab{display:none}
html.tw .cn{{CZ};font-weight:700;color:#F1E3BE}
html.tw .field.hasStrip #mm,html.tw .field.hasStrip #log{bottom:calc(var(--sh,110px) + 10px)}

/* ---------- briefings, overlays, menus over the field ---------- */
html.tw .ov{background:rgba(5,9,16,.62)}
html.tw .pan{{LEATHER};border-radius:2px;{GILT};color:#EFE3C2}
html.tw .pan h2{{CZ};font-weight:700;{GOLDTXT};font-size:32px}
html.tw .pan .note,html.tw .pan .mut{color:#B4A882}
html.tw .pick button,html.tw .opt,html.tw .btn{{PLAQUE};border-radius:2px}
html.tw .pick button:hover,html.tw .opt:hover,html.tw .btn:hover{{PLAQUEH}}
html.tw .pick .gb,html.tw .btn.gb{background:linear-gradient(#B5362A,#7C1C15);color:#FFF1E0;border-color:#B8913F}
html.tw .pick .us,html.tw .btn.us{background:linear-gradient(#3A5A96,#1D3566);color:#F1EAD8;border-color:#B8913F}
html.tw .bat>div{border:0;border-radius:2px;{THIN};background:rgba(11,18,32,.5)}html.tw .bat h3{{CZ};color:#F1E3BE}
html.tw .optrow select,html.tw .ov select{{PLAQUE}}
html.tw .rk{{CZ};color:#E8C46A}
html.tw .ut th{color:#B4A882;border-bottom-color:rgba(201,162,75,.4)}html.tw .ut td{border-bottom-color:rgba(201,162,75,.12)}
html.tw .help summary{{CZ};color:#E8C46A}
html.tw #keyref{background:rgba(5,9,16,.62)}
html.tw #keyref .kp{{LEATHER};border:0;border-radius:2px;{GILT}}
html.tw #keyref h2{{CZ};{GOLDTXT}}html.tw #keyref h3{{CZ};color:#E8C46A;font-size:13px}
html.tw #keyref kbd{{PLAQUE};font-family:"EB Garamond",serif}
html.tw #keyref .kf button{{PLAQUE}}

/* the paper record of a battle becomes a gilt-framed board: before and after the fighting */
html.tw .gaz{--ink:#EFE3C2;--mut:#B4A882;--rule:rgba(201,162,75,.32);--acc:#F09A82;{LEATHER};border:0;border-radius:2px;{GILT};color:#EFE3C2}
html.tw .gaz .res{{CZ};font-weight:700;{GOLDTXT}}html.tw .gaz .res.lost{background:linear-gradient(#F4B8A8,#B5362A 60%,#E9967F);-webkit-background-clip:text;background-clip:text}
html.tw .gaz h3,html.tw .gaz .sumh,html.tw .gaz .abh,html.tw .gaz.bf h3,html.tw .gaz .army h3{{CZ};color:#F1E3BE}
html.tw .gaz .gd summary{{CZ};color:#E8C46A}
html.tw .gaz .uc{background:rgba(11,18,32,.55);border:0;box-shadow:0 0 0 1px #6E5019}
html.tw .gaz .uc .ub{background:rgba(0,0,0,.45)}html.tw .gaz .uc .ub i{background:#E8C46A}
html.tw .gaz .bb{border-color:rgba(201,162,75,.5)}
html.tw .gaz .bars i,html.tw .gaz .bars i b{background:#E8C46A}
html.tw .gaz .gbtn{{PLAQUE};font:600 14px Cinzel,Georgia,serif;letter-spacing:.03em}
html.tw .gaz .gbtn:hover{{PLAQUEH}}
html.tw .gaz .gbtn.pri{{GOLDB}}html.tw .gaz .gbtn.pri:hover{{GOLDH}}
html.tw .gaz select{{PLAQUE};font:15px "EB Garamond",serif}
html.tw .gaz input[type=checkbox],html.tw .gaz input[type=radio]{accent-color:#C9A24B}
html.tw .gaz .plate .grid line{stroke:rgba(239,227,194,.12)}html.tw .gaz .plate text{fill:#B4A882}
html.tw .gaz .abs li i{border-bottom-color:rgba(239,227,194,.3)}
html.tw .gaz a:hover{color:#FFF1CF}
html.tw .gaz .army h3{color:#F1E3BE!important}
html.tw .gaz .bop .bv{color:#F1E3BE!important}
html.tw .gaz .bcards{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px}
html.tw .gaz .bcards .card{position:relative;display:block;width:54px;height:78px;padding:0;min-height:0;border:0;border-radius:0;overflow:hidden;box-shadow:0 0 0 1px #0E0A05,0 0 0 2px #9C7A35,0 3px 8px rgba(0,0,0,.5)}
html.tw .gaz .bcards .card .pt{position:absolute;inset:0}
html.tw .gaz .bcards .card .cnum{display:block;position:absolute;left:0;right:0;bottom:0;height:17px;background:linear-gradient(transparent,rgba(8,6,3,.92) 40%);font:600 13px/19px "EB Garamond",serif;text-align:center;color:#F3E6C4}
html.tw .gaz .uc .pt{grid-area:ic;width:40px;height:58px;overflow:hidden;box-shadow:0 0 0 1px #9C7A35;align-self:start}
html.tw .gaz .uc.out .pt{filter:grayscale(1) brightness(.5)}
html.tw .pan.gzp{background:none;box-shadow:none}

/* the general's address in the briefing */
html.tw .gaz .spch{border-top:1px solid var(--rule);padding-top:12px;margin-top:4px}
html.tw .gaz .spch blockquote{margin:6px 0 0;padding:10px 16px;{PARCH};box-shadow:@THINS@;font-style:italic;font-size:16px;line-height:1.5}
html.tw .gaz .spch blockquote p{margin:0}
/* the loading plate */
html.tw #loadc{position:fixed;inset:0;z-index:80;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 40%,#1C2D47,#060A12);pointer-events:none;transition:opacity .6s}
html.tw #loadc[hidden]{display:none}html.tw #loadc.out{opacity:0;pointer-events:none}
html.tw #loadc .lp{width:min(960px,92vw);aspect-ratio:960/420;overflow:hidden;{GILT}}html.tw #loadc .lp svg{display:block;width:100%;height:100%}
html.tw #loadc .lt{width:min(860px,88vw);margin-top:-60px;position:relative;{LEATHER};{GILT};padding:18px 28px 16px;color:#EFE3C2}
html.tw #loadc .lk{margin:0;font-style:italic;color:#B4A882;font-size:15px}
html.tw #loadc h2{margin:0 0 8px;{CZ};font-weight:700;font-size:30px;{GOLDTXT}}
html.tw #loadc blockquote{margin:0;padding:0 0 0 14px;border-left:2px solid #C9A24B;font-style:italic;font-size:17px;line-height:1.5;color:#F1E3BE}html.tw #loadc blockquote p{margin:0}
html.tw #loadc blockquote footer{margin-top:4px;font-style:normal;font-size:14px;color:#B4A882}
html.tw #loadc .lq{margin:12px 0 0;font-size:15px;color:#D9C38A}html.tw #loadc .lq span{color:#8E8466;font-size:13.5px;margin-left:6px}
html.tw #loadc .ltip{margin:6px 0 0;font-size:14.5px;color:#CDBB8E}html.tw #loadc .ltip b{{CZ};font-size:12px;color:#E8C46A;margin-right:6px}
@media (max-height:560px){html.tw #loadc .lp{display:none}html.tw #loadc .lt{margin-top:0}html.tw #loadc blockquote{font-size:15px}}
/* the word that sweeps across at the end of a battle */
html.tw #vban{position:absolute;left:0;right:0;top:28%;z-index:6;display:flex;justify-content:center;pointer-events:none}
html.tw #vban[hidden]{display:none}
html.tw #spcard{position:absolute;left:50%;bottom:150px;transform:translateX(-50%);z-index:6;width:min(620px,calc(100% - 40px));pointer-events:none;transition:opacity .6s}html.tw #spcard[hidden]{display:none}html.tw #spcard.out{opacity:0}
html.tw #spcard .spc{position:relative;padding:16px 26px 14px;color:#2A1D0E;{PARCH};box-shadow:0 0 0 1px #6E5019,0 10px 30px rgba(0,0,0,.55);font-family:"EB Garamond",Georgia,serif}
html.tw #spcard .spw{font-family:Cinzel,serif;font-weight:700;font-size:14px;letter-spacing:.06em;color:#5E1610;margin-bottom:6px}
html.tw #spcard p{margin:0;font-size:17px;line-height:1.42;font-style:italic}html.tw #spcard p span{opacity:0;animation:spIn .9s ease forwards}
@keyframes spIn{to{opacity:1}}@media (prefers-reduced-motion:reduce){html.tw #spcard p span{animation:none;opacity:1}}
html.tw #spcard .spk{pointer-events:auto;position:absolute;right:10px;top:10px;font:600 12px "EB Garamond",serif;padding:3px 10px;cursor:pointer;color:#2A1D08;background:linear-gradient(#F3DA90,#C9A24B);border:0;box-shadow:0 0 0 1px #6E5019}
html.tw #gfall{position:absolute;left:0;right:0;top:20%;z-index:6;display:flex;justify-content:center;pointer-events:none}html.tw #gfall[hidden]{display:none}
html.tw #gfall .gf{display:flex;flex-direction:column;align-items:center;gap:2px;padding:14px 110px;background:linear-gradient(90deg,transparent,rgba(8,8,10,.9) 14%,rgba(14,12,12,.94) 50%,rgba(8,8,10,.9) 86%,transparent);box-shadow:0 1px 0 rgba(201,162,75,.6),0 -1px 0 rgba(201,162,75,.6);transform:scaleX(0);opacity:0;transition:transform .5s cubic-bezier(.2,.8,.2,1),opacity .4s}
html.tw #gfall.on .gf{transform:none;opacity:1}html.tw #gfall .gfs{font:italic 15px "EB Garamond",Georgia,serif;color:#CDBB8E}html.tw #gfall b{font-family:Cinzel,serif;font-weight:700;font-size:28px;color:#EFE3C2;letter-spacing:.04em}
html.tw #vban .vb{display:flex;align-items:center;gap:10px;padding:22px 120px;transform:scaleX(0);opacity:0;transition:transform .55s cubic-bezier(.2,.8,.2,1),opacity .4s;background:linear-gradient(90deg,transparent,rgba(94,22,16,.94) 12%,rgba(124,28,21,.96) 50%,rgba(94,22,16,.94) 88%,transparent);box-shadow:0 -2px 0 #C9A24B,0 2px 0 #C9A24B}
html.tw #vban.win .vb{background:linear-gradient(90deg,transparent,rgba(6,10,18,.97) 10%,rgba(14,22,38,1) 50%,rgba(6,10,18,.97) 90%,transparent)}
html.tw #vban.draw .vb{background:linear-gradient(90deg,transparent,rgba(40,40,40,.92) 12%,rgba(60,56,48,.95) 50%,rgba(40,40,40,.92) 88%,transparent)}
html.tw #vban.in .vb{transform:none;opacity:1}html.tw #vban.gone .vb{opacity:0;transform:scaleY(.2)}
html.tw #vban .vw{margin:0;text-align:center;{CZ};font-weight:700;font-size:clamp(40px,6vw,76px);line-height:1;{GOLDTXT}}
html.tw #vban .vs{margin:4px 0 0;text-align:center;font-style:italic;font-size:17px;color:#F1E3BE}
@media (prefers-reduced-motion:reduce){html.tw #vban .vb{transition:none}}

/* ---------- the encyclopedia ---------- */
html.tw #enc{background:rgba(5,9,16,.7)}
html.tw #enc .ep{{PARCH};border:0;border-radius:2px;{GILT}}
html.tw #enc header{{LEATHER};border-bottom:0;{GEDGEB};position:relative;z-index:1}
html.tw #enc header h2{{CZ};font-weight:700;{GOLDTXT}}
html.tw #enc header button{{PLAQUE};font-family:Cinzel,serif}
html.tw #enc input{background:#F6ECD2;border-color:#8C6E2E}
html.tw #enc nav,html.tw #enc .el{border-right-color:rgba(110,80,25,.35)}
html.tw #enc nav button{{CZ};font-size:14px;font-weight:600}
html.tw #enc nav button.on,html.tw #enc .el button.on{border-left-color:#8C2A1C;background:rgba(110,80,25,.12)}
html.tw #enc article h3{{CZ};font-weight:700;color:#5E1610}
html.tw #enc .ebtn{{GOLDB}}

/* ---------- the campaign ---------- */
html.tw #gc{background:#0B1220;color:#EFE3C2;font-family:"EB Garamond",Georgia,serif;font-size:15px}
html.tw #gc header{{LEATHER};border:0;{GEDGEB};position:relative;z-index:6}
html.tw #gc header h1{{CZ};font-weight:700;font-size:23px;{GOLDTXT}}
html.tw #gc header .s{color:#B4A882;font-size:13.5px;font-style:italic}
html.tw #gc .res span{{CZ};font-size:11px;font-weight:600;color:#C9B27A}html.tw #gc .res b{font-size:18px;color:#F1E3BE}
html.tw #gc .hb{{PLAQUE};min-height:36px;{CZ};font-size:13px;font-weight:600}
html.tw #gc .hb:hover{{PLAQUEH}}
html.tw #gc .gold,html.tw #gc .hb.gold{{GOLDB}}
html.tw #gc .gold:hover{{GOLDH}}
html.tw #gc #gcend{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px 0 12px;font-size:15px;border-radius:22px}
html.tw #gc #gcend::before{content:"";width:22px;height:22px;background:currentColor;-webkit-mask:var(--twhg) no-repeat center/contain;mask:var(--twhg) no-repeat center/contain}
html.tw #gc aside{{LEATHERA};border:0;border-radius:2px;{THIN}}
html.tw #gc aside.lp,html.tw #gc aside.rp{transition:transform .28s ease,opacity .28s ease}
html.tw #gc.lpc aside.lp{transform:translateX(calc(-100% - 30px));opacity:0;pointer-events:none}
html.tw #gc.rpc aside.rp{transform:translateX(calc(100% + 30px));opacity:0;pointer-events:none}
html.tw #gc .ptab{position:absolute;top:98px;z-index:6;width:20px;height:66px;min-height:0;padding:0;border:0;{LEATHERA};box-shadow:inset 0 0 0 1px #8C6E2E,0 3px 8px rgba(0,0,0,.45);color:#E8C46A;font:700 20px/1 Georgia,serif;cursor:pointer;transition:left .28s ease,right .28s ease,background .15s}
html.tw #gc .ptab.l{border-radius:0 4px 4px 0}html.tw #gc .ptab.r{border-radius:4px 0 0 4px}
html.tw #gc .ptab:hover{color:#F6DD94;box-shadow:inset 0 0 0 1px #D9B25A,0 3px 8px rgba(0,0,0,.45)}
html.tw #gc .ptab:focus-visible{outline:2px solid #F2C94C;outline-offset:2px}
@media (prefers-reduced-motion:reduce){html.tw #gc aside.lp,html.tw #gc aside.rp,html.tw #gc .ptab{transition:none}}
html.tw #gc aside h2{{CZ};font-weight:700;font-size:20px;color:#F1E3BE}
html.tw #gc aside h3{{CZ};font-weight:700;font-size:15px;color:#E8C46A}
html.tw #gc .mut{color:#B4A882}html.tw #gc .mbox .mut{color:var(--mut,#5A4632)}html.tw #gc .mbox .gzb .mut{color:#B4A882}
html.tw #gc .ab{{PLAQUE};min-height:36px;font-size:14px}
html.tw #gc .ab:hover:not(:disabled){{PLAQUEH}}
html.tw #gc .gbar{background:#0B1220;border-radius:0;box-shadow:0 0 0 1px #6E5019}
html.tw #gc #gcmm{border:0;border-radius:2px;{THIN}}
html.tw #gc .views{{LEATHERA};border:0;border-radius:2px;{THIN}}
html.tw #gc .views .vb button{border:1px solid transparent;border-radius:2px;color:#EAD8A8;{CZ};font-size:12px;font-weight:600}
html.tw #gc .views .vb button:hover{border-color:#8C6E2E}
html.tw #gc .views .vb button.on,html.tw #gc .views .vb button[aria-pressed=true]{{GOLDB}}
html.tw #gc footer{{LEATHER};border:0;{GEDGET};position:relative;z-index:6}
html.tw #gc #gclog{color:#CDBB8E;font-size:14.5px}
html.tw #gc .guide{background:rgba(11,18,32,.6);border:0;border-radius:2px;box-shadow:0 0 0 1px #6E5019}
html.tw #gc .gstep.nx{color:#F3DA90}html.tw #gc .gstep.ok{color:#8FAE7A}
html.tw #gc .adv{background:rgba(11,18,32,.6);border:0;border-left:3px solid #C9A24B;border-radius:2px;color:#EFE3C2;box-shadow:0 0 0 1px rgba(110,80,25,.6)}
html.tw #gc .adv:hover{background:rgba(40,60,96,.6)}
html.tw #gc .lk{color:#D9C38A}
html.tw #gc .agtr,html.tw #gc aside [style*="border-radius:9px"]{background:rgba(11,18,32,.7)!important;border-color:#8C6E2E!important;color:#EAD8A8}
/* messages down the left: round, gilt-ringed, coloured by kind */
html.tw #gc .dqi{width:46px;height:46px;padding:10px;color:#F6EAC8;{ROUND}}
html.tw #gc .dqi:hover,html.tw #gc .dqi:focus-visible{filter:brightness(1.18);background:radial-gradient(circle at 36% 30%,#5A77A6,#1E3050 70%)}
html.tw #gc .dqi.k-battle,html.tw #gc .dqi.k-unrest{background:radial-gradient(circle at 36% 30%,#C2483A,#5E1610 70%)}
html.tw #gc .dqi.k-dec,html.tw #gc .dqi.k-gen{background:radial-gradient(circle at 36% 30%,#D8B25A,#6E5019 70%)}
html.tw #gc .dqi.k-res{background:radial-gradient(circle at 36% 30%,#6E9A62,#1E3A1E 70%)}
html.tw #gc .dqi.k-build{background:radial-gradient(circle at 36% 30%,#9A8A6E,#3A3022 70%)}
html.tw #gc .dqi.k-naval{background:radial-gradient(circle at 36% 30%,#4E8A98,#173A44 70%)}
html.tw #gc .dqi.k-agent{background:radial-gradient(circle at 36% 30%,#7A5E8E,#2E1E3A 70%)}
html.tw #gc .dqi.k-world,html.tw #gc .dqi.k-abroad,html.tw #gc .dqi.k-other{background:radial-gradient(circle at 36% 30%,#5A6A80,#1A2230 70%)}
html.tw #gc .dqi.k-done,html.tw #gc .dqi.k-report{background:radial-gradient(circle at 36% 30%,#8A8470,#2E2A22 70%)}
html.tw #gc .dqi.new::after{background:#F3DA90;border:1px solid #1A1209;box-shadow:0 0 6px #F3DA90;right:-3px;top:-3px}
html.tw #gc .dqi.pend{box-shadow:0 0 0 1px #1A1209,0 0 0 3px #F3DA90,0 0 0 5px #8C2A1C,0 4px 9px rgba(0,0,0,.5)}
html.tw #gc .dql{{PARCH};border:0;border-radius:2px;{THIN};font-size:14px}
html.tw #gc .dql b{{CZ};color:#5E1610}
html.tw #gc .dqc{{LEATHERA};border:0;box-shadow:@THINS@;color:#EAD8A8}
html.tw #gc .acards{display:grid;grid-template-columns:repeat(auto-fill,46px);gap:7px;margin-top:10px}
#gc .realm .rtabs{display:flex;gap:6px;margin:6px 0 10px}#gc .realm .rtabs button{padding:6px 14px}#gc .realm .rtabs button[aria-selected="true"]{background:#5a3a1c;color:#f3e6c4;border-color:#c9a95a}
#gc .mbox table.fin{width:100%;border-collapse:collapse;font-size:14px}#gc .mbox table.fin td{padding:5px 6px;border-bottom:1px solid rgba(120,90,50,.25);vertical-align:top}#gc .mbox table.fin td.n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}#gc .mbox table.fin tr.tot td,#gc .mbox table.fin tr.true td{border-top:2px solid rgba(120,90,50,.5)}
#gc .mbox table.keys td:first-child{white-space:nowrap;width:40%}#gc .mbox kbd{display:inline-block;min-width:1.4em;padding:1px 6px;border:1px solid #8a6a3a;border-bottom-width:2px;border-radius:4px;background:rgba(255,248,230,.6);font:600 12px/1.4 inherit;text-align:center}
#gc .realm .twrap{overflow:auto;max-height:min(60vh,560px)}#gc .realm table.towns{width:100%;border-collapse:collapse;font-size:13px}#gc .realm table.towns th{position:sticky;top:0;background:#e8dcc0;z-index:1;text-align:left;padding:0}#gc .realm table.towns th button{all:unset;cursor:pointer;display:block;padding:6px;font-weight:700;font-size:12px;white-space:nowrap}#gc .realm table.towns th button:focus-visible{outline:2px solid #8a5a1c}
#gc .realm .honl{list-style:none;margin:8px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}#gc .realm .hon{display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border:1px solid rgba(120,90,50,.28);border-radius:3px;background:rgba(255,250,235,.35);opacity:.62}#gc .realm .hon.got{opacity:1;border-color:#a8843a;background:rgba(232,196,106,.18)}#gc .realm .hon i{font-style:normal;font-size:20px;line-height:1;color:#8a6a2a}#gc .realm .hon b{display:block;font-size:14px}#gc .realm .hon span{display:block;font-size:12.5px;color:#5A4632;line-height:1.35}#gc .realm .hon em{display:block;font-size:11.5px;color:#7a5a24;margin-top:2px}#gc .realm .hrec .dot{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:6px}
#gc .realm table.towns td{padding:5px 6px;border-bottom:1px solid rgba(120,90,50,.22);vertical-align:top}#gc .realm table.towns td.n{text-align:right;font-variant-numeric:tabular-nums}#gc .realm table.towns tbody tr{cursor:pointer}#gc .realm table.towns tbody tr:hover,#gc .realm table.towns tbody tr:focus-visible{background:rgba(201,169,90,.18);outline:none}
html.tw #gc .consel .card.pick{cursor:pointer}html.tw #gc .consel .card.on{box-shadow:0 0 0 1px #0E0A05,0 0 0 3px #F0D27A,0 0 12px rgba(240,210,122,.55);transform:translateY(-3px)}html.tw #gc .acards .card.pick{cursor:pointer}html.tw #gc .acards .card.pick:hover{transform:translateY(-2px)}html.tw #gc .acards .card.on{box-shadow:0 0 0 1px #0E0A05,0 0 0 3px #F0D27A,0 0 12px rgba(240,210,122,.55);transform:translateY(-3px)}html.tw #gc .acards .card.pick:focus-visible{outline:2px solid #F0D27A;outline-offset:2px}
html.tw #gc .umgr{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px;font-size:12px}html.tw #gc .umgr .ab{padding:4px 10px;font-size:12px}#gc .grow.on{background:rgba(240,210,122,.15);outline:1px solid #c9a95a}
html.tw #gc .acards .card{position:relative;display:block;width:46px;height:66px;padding:0;border:0;min-height:0;border-radius:0;overflow:hidden;box-shadow:0 0 0 1px #0E0A05,0 0 0 2px #9C7A35,0 2px 6px rgba(0,0,0,.5)}
html.tw #gc .acards .card .pt{position:absolute;inset:0}html.tw #gc .acards .card.hurt .pt{filter:brightness(.6) saturate(.7)}
html.tw #gc .acards .card .cnum{display:block;position:absolute;left:0;right:0;bottom:0;height:15px;background:linear-gradient(transparent,rgba(8,6,3,.92) 40%);font:600 12px/17px "EB Garamond",serif;text-align:center;color:#F3E6C4}
html.tw #gc .acards .card .tab{width:8px;height:11px;right:2px;top:2px}html.tw #gc .acards svg.twch{left:2px;top:2px}
/* the console along the bottom, after Medieval II */
html.tw #gc.con footer{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto auto;grid-template-rows:auto 1fr;grid-template-areas:"mm log btn rn end" "mm sel btn nx end";gap:6px 18px;align-items:center;padding:12px 20px 12px 16px;min-height:150px}
html.tw #gc.con #gcmm{grid-area:mm;position:static;width:236px;height:144px;border:0;border-radius:2px;box-shadow:@GILTS@,0 6px 14px rgba(0,0,0,.5)}
html.tw #gc.con .rp{max-height:calc(100% - 24px)!important}
html.tw #gc.con #gclog{grid-area:log;font-size:14px;line-height:1.35;max-height:40px;overflow:hidden;min-width:0;align-self:start}
html.tw #gc.con #gcsel{grid-area:sel;display:flex;align-items:center;gap:12px;min-width:0;align-self:stretch}
html.tw #gc.con .hbs{grid-area:btn;display:grid;grid-template-columns:repeat(5,40px);gap:14px 12px;align-content:center}
html.tw #gc.con .hbs .mobb{display:none}
html.tw #gc.con button.twr{width:40px;height:40px;min-height:0;padding:0;font-size:0;flex:none;{ROUND}}
html.tw #gc.con button.twr:hover{background:radial-gradient(circle at 36% 30%,#F6DD94,#B48A35 70%);color:#2A1B08}
html.tw #gc.con #gcrep{grid-area:rn;width:44px;height:44px}html.tw #gc.con #gcnext{grid-area:nx;width:44px;height:44px;align-self:start}
html.tw #gc.con #gcend.conend{grid-area:end;width:96px;height:96px;padding:0;border-radius:50%;font-size:0;display:grid;place-items:center;position:relative;
 background:radial-gradient(circle at 36% 30%,#FFE9A8,#C9A24B 55%,#7A5A1E);box-shadow:0 0 0 2px #1A1209,0 0 0 5px #B8913F,0 0 0 6px #F3DA90,0 0 0 8px #6E5019,0 0 0 9px #1A1209,0 8px 18px rgba(0,0,0,.6),inset 0 -6px 10px rgba(0,0,0,.35)}
html.tw #gc.con #gcend.conend::before{width:46px;height:46px;background:#2A1B08}
html.tw #gc.con #gcend.conend::after{content:"End season";position:absolute;top:calc(100% + 8px);left:50%;transform:translateX(-50%);white-space:nowrap;{CZ};font-size:12px;font-weight:700;color:#E8C46A}
html.tw #gc.con #gcend.conend:hover{filter:brightness(1.08)}
html.tw #gc.con #gcend.conend:disabled{filter:grayscale(.5) brightness(.8)}
html.tw #gc.con footer{padding-bottom:22px}
html.tw #gc .consel .conp{flex:none;width:62px;height:62px;padding:0;border:0;border-radius:50%;overflow:hidden;cursor:pointer;background:#1A2438;box-shadow:@THINS@;display:grid;place-items:center;color:#E8C46A}
html.tw #gc .consel .conp svg{display:block}
html.tw #gc .consel .conn{flex:none;display:flex;flex-direction:column;min-width:120px;max-width:200px}
html.tw #gc .consel .conn b{{CZ};font-weight:700;font-size:15px;color:#F1E3BE;line-height:1.15}html.tw #gc .consel .conn span{font-size:13.5px;color:#B4A882;line-height:1.3}
html.tw #gc .consel .concards{display:flex;gap:7px;overflow-x:auto;min-width:0;padding:4px 2px;scrollbar-width:thin;scrollbar-color:#8C6E2E #0B1220}
html.tw #gc .consel .card{position:relative;display:block;flex:none;width:52px;height:76px;padding:0;border:0;min-height:0;border-radius:0;overflow:hidden;background:#222;box-shadow:0 0 0 1px #0E0A05,0 0 0 2px #9C7A35,0 2px 6px rgba(0,0,0,.5)}
html.tw #gc .consel .card .pt{position:absolute;inset:0}html.tw #gc .consel .card.hurt .pt{filter:brightness(.6) saturate(.7)}
html.tw #gc .consel .card .cnum{display:block;position:absolute;left:0;right:0;bottom:0;height:16px;background:linear-gradient(transparent,rgba(8,6,3,.92) 40%);font:600 12.5px/18px "EB Garamond",serif;text-align:center;color:#F3E6C4}
html.tw #gc .consel .card .tab{width:8px;height:11px;right:2px;top:2px}html.tw #gc .consel svg.twch{left:2px;top:2px}
html.tw #gc .consel .conh{margin:0;font-style:italic;color:#B4A882;font-size:14.5px}
html.tw #gc.con #gcl .acards{display:none}
@media (max-width:1180px){html.tw #gc.con .hbs{grid-template-columns:repeat(5,36px);gap:12px 8px}html.tw #gc.con button.twr{width:36px;height:36px}html.tw #gc.con #gcmm{width:190px;height:116px}}
/* letters, panels and choices: parchment in a gilt frame */
html.tw #gc .modal{background:rgba(5,9,16,.55)}
html.tw #gc .mbox{--ink:#2A1D10;--mut:#5A4632;--rule:rgba(110,80,25,.35);--acc:#8C2A1C;{PARCH};border:0;border-radius:2px;{GILT}}
html.tw #gc .mbox h2{{CZ};font-weight:700;color:#5E1610;font-size:26px}
html.tw #gc .mbox.ppr h2{font-size:28px}
html.tw #gc .mbox h3{{CZ};font-weight:700;color:#5E1610;font-size:17px}
html.tw #gc .mbox button.ab,html.tw #gc .mbox .pick button,html.tw #gc .mbox .cpick,html.tw #gc .mbox button.opt{{LPLAQUE}}
html.tw #gc .mbox .ab{font:600 14px Cinzel,Georgia,serif;letter-spacing:.02em}
html.tw #gc .mbox button.ab:hover:not(:disabled),html.tw #gc .mbox .pick button:hover,html.tw #gc .mbox .cpick:hover{{LPLAQUEH}}
html.tw #gc .mbox .pick small{color:#5A4632}
html.tw #gc .mbox button.ab.on,html.tw #gc .mbox button[aria-pressed=true]{{GOLDB}}
html.tw #gc .mbox.ppr .pick button:last-child,html.tw #gc .mbox .gold{{GOLDB}}
html.tw #gc .mbox.ppr .pick button:last-child small{color:#4A3814}
html.tw #gc .mbox .stl .taxr .ab.on,html.tw #gc .stl .taxr .ab.on{{GOLDB}}
html.tw #gc .mbox input,html.tw #gc .mbox select,html.tw #gc .mbox textarea{background:#F6ECD2!important;border-color:#8C6E2E!important}
html.tw #gc .mbox .lnk{color:#1D3566;font-family:Cinzel,serif}
html.tw #gc .fbc{{PARCH};border:0;border-radius:2px;{THIN}}
html.tw #gc .mbox .mx{color:#5E1610}
/* the town screen: buildings as painted tiles, the queue as a row of pictures */
html.tw #gc .stl .stg{grid-template-columns:minmax(0,1.7fr) minmax(0,1fr)}
html.tw #gc .stl .stg>div:first-child{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px;align-content:start}
html.tw #gc .stl .stg>div:first-child>h3{grid-column:1/-1;margin-bottom:0}
html.tw #gc .stl .btile{display:flex;flex-direction:column;gap:0;padding:0;border:0;background:rgba(255,248,228,.45);box-shadow:0 0 0 1px #8C6E2E,0 2px 6px rgba(60,40,10,.25);align-items:stretch}
html.tw #gc .stl .btile.none .bpic svg{filter:grayscale(.85) brightness(1.1) opacity(.65)}
html.tw #gc .stl .bpic{position:relative;line-height:0;overflow:hidden;box-shadow:0 1px 0 #8C6E2E}html.tw #gc .stl .bpic svg{width:100%;height:auto;display:block}
html.tw #gc .stl .bqd{position:absolute;left:0;right:0;bottom:0;padding:2px 6px;background:rgba(18,29,48,.85);color:#F3DA90;font:600 11px/1.4 Cinzel,serif;letter-spacing:.02em}
html.tw #gc .stl .btx{padding:6px 9px 4px}html.tw #gc .stl .btx b{{CZ};font-weight:700;font-size:13.5px;color:#5E1610}html.tw #gc .stl .bcur{font-size:14px}
html.tw #gc .stl .btile .ab{margin:4px 8px 8px;width:auto!important;text-align:center;font-size:12.5px;line-height:1.3;padding:6px 8px}
html.tw #gc .stl .pp i{border-color:#8C6E2E}html.tw #gc .stl .pp i.on{background:#8C2A1C;border-color:#5E1A10}html.tw #gc .stl .pp i.q{background:#C9A24B}
html.tw #gc .stl .bqc{display:flex;flex-wrap:wrap;gap:10px;margin:4px 0 8px}
html.tw #gc .stl .bqi{width:120px;font-size:13px;line-height:1.25;text-align:center}html.tw #gc .stl .bqi .bpic{box-shadow:0 0 0 1px #8C6E2E;margin-bottom:3px}
html.tw #gc .stl .bqi.now .bpic{box-shadow:0 0 0 2px #C9A24B,0 0 8px rgba(201,162,75,.6)}
html.tw #gc .stl .bql{position:absolute;right:4px;top:4px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;{GOLDB};border-radius:50%;padding:0;font-size:12px;line-height:1}
html.tw #gc .stl .bq{display:none}
/* recruitment as unit cards, the training queue as cards with seasons to go */
html.tw #gc .ab.rcard{display:flex;align-items:center;gap:8px;text-align:left;padding:5px 7px;min-height:66px}
html.tw #gc .ab.rcard .rpt{flex:none;width:40px;height:58px;overflow:hidden;box-shadow:0 0 0 1px #0E0A05,0 0 0 2px #9C7A35;line-height:0}
html.tw #gc .ab.rcard:disabled .rpt{filter:grayscale(1) brightness(.6)}
html.tw #gc .ab.rcard .rtx{line-height:1.25;font-size:13.5px}
html.tw #gc .ab.rcard{min-width:0}html.tw #gc .ab.rcard .rtx{min-width:0;overflow-wrap:anywhere;white-space:normal}html.tw #gc.mob .ab.rcard .rtx{font-size:12.5px}
html.tw #gc .tqc{display:flex;flex-wrap:wrap;gap:7px;margin-top:8px}
html.tw #gc .tqc .card{position:relative;display:block;width:46px;height:66px;padding:0;border:0;min-height:0;border-radius:0;overflow:hidden;box-shadow:0 0 0 1px #0E0A05,0 0 0 2px #9C7A35}
html.tw #gc .tqc .card .pt{position:absolute;inset:0;filter:sepia(.4) brightness(.8)}
html.tw #gc .tqc .tql{position:absolute;right:3px;top:3px;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;{GOLDB};border-radius:50%;padding:0;font-size:11px}
/* the advisor, a portrait in the corner with his advice beside him */
html.tw #gc .advbox{display:flex;gap:10px;align-items:flex-start;margin-top:8px}
html.tw #gc .advp{flex:none;width:80px;text-align:center}html.tw #gc .advp svg{display:block;margin:0 auto;border-radius:50%;box-shadow:@GILTS@}
html.tw #gc .advp span{display:block;margin-top:9px;font-size:11.5px;line-height:1.2;font-style:italic;color:#CDBB8E}
html.tw #gc .advs{flex:1;min-width:0;position:relative;{PARCH};padding:6px 8px;border-radius:2px;box-shadow:@THINS@}
html.tw #gc .advs::before{content:"";position:absolute;left:-9px;top:22px;border:8px solid transparent;border-right-color:#E6D2A4;border-left:0}
html.tw #gc .advs .adv{background:none;border:0;border-bottom:1px solid rgba(110,80,25,.3);border-radius:0;box-shadow:none;color:#2A1D10;padding:5px 2px;margin:0;font-size:14px;line-height:1.35}
html.tw #gc .advs .adv:last-child{border-bottom:0}html.tw #gc .advs .adv:hover{background:rgba(201,162,75,.18)}
/* a painted plate at the head of a scroll */
html.tw #gc .evpic{margin:4px 0 12px;line-height:0;box-shadow:@THINS@,0 4px 10px rgba(60,40,10,.3)}html.tw #gc .evpic svg{width:100%;height:170px}html.tw #gc .evpic.slim svg{height:110px}
/* character scrolls for generals and agents */
html.tw #gc .chr{display:flex;gap:18px;align-items:flex-start}
html.tw #gc .chrp{flex:none;width:132px;text-align:center}html.tw #gc .chrp>svg{display:block;margin:0 auto;border-radius:50%;box-shadow:@GILTS@}
html.tw #gc .chrs{display:block;margin-top:12px;color:#8C2A1C;font-size:17px;letter-spacing:2px}html.tw #gc .chrs i{font-style:normal;color:rgba(110,80,25,.3)}
html.tw #gc .chrf{display:inline-block;margin-top:6px;padding:1px 10px;color:#FFF5DF;font:600 12px Cinzel,serif;letter-spacing:.03em;box-shadow:@THINS@}
html.tw #gc .chrx{flex:1;min-width:0}html.tw #gc .chrt{display:grid;gap:6px}
html.tw #gc .chrti{display:grid;grid-template-columns:130px 1fr;gap:10px;padding:6px 8px;background:rgba(255,248,228,.5);box-shadow:0 0 0 1px rgba(110,80,25,.45)}
html.tw #gc .chrti b{{CZ};font-size:13px;color:#1D3566}html.tw #gc .chrti.bad b{color:#8C2A1C}html.tw #gc .chrti span{font-size:14px;line-height:1.35}
html.tw #gc .chrfol span{background:rgba(255,248,228,.6)!important;color:#2A1D10!important}
html.tw #gc .chrh{display:flex;gap:10px;align-items:center}html.tw #gc .chrh>svg{flex:none;border-radius:50%;box-shadow:@THINS@}
/* face to face across the table */
html.tw #gc .f2f{display:grid;grid-template-columns:1fr auto 1fr;gap:16px;align-items:center;margin:8px 0 12px;padding:12px;background:rgba(255,248,228,.4);box-shadow:0 0 0 1px rgba(110,80,25,.45)}
html.tw #gc .f2s{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px}html.tw #gc .f2s b{{CZ};font-size:14px;color:#5E1610;margin-top:6px}
html.tw #gc .f2p{line-height:0;border-radius:50%;box-shadow:0 0 0 1px #1A1209,0 0 0 4px var(--c),0 0 0 5px #C9A24B,0 4px 10px rgba(0,0,0,.35)}html.tw #gc .f2p svg{border-radius:50%}
html.tw #gc .f2m{text-align:center;color:#8C6E2E;max-width:180px}html.tw #gc .f2m p{margin:4px 0 0;font-style:italic;font-size:15px;color:#3A2C20}
html.tw #gc .f2c{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}html.tw #gc .f2c h3{margin-top:0}
html.tw #gc .dipf{line-height:0;border-radius:50%;box-shadow:0 0 0 1px #1A1209,0 0 0 3px var(--c)}html.tw #gc .dipf svg{border-radius:50%}
html.tw #gc .temper{display:inline-block;margin-left:6px;padding:0 6px;font-size:11px;font-weight:600;line-height:17px;vertical-align:1px;color:#E9D7A8;background:rgba(110,80,25,.35);box-shadow:inset 0 0 0 1px #6E5019;border-radius:2px;cursor:help}html.tw #gc .mbox .temper{color:#5A4220;background:rgba(156,122,53,.16);box-shadow:inset 0 0 0 1px rgba(110,80,25,.5)}
/* choosing a nation: a pennant, what it is, and its signature troops */
html.tw #gc .natpick{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}
html.tw #gc .natpick .natc{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:12px;align-items:start;text-align:left;padding:8px 10px;min-height:110px}
html.tw #gc .natc .natb{line-height:0;margin-top:-4px}html.tw #gc .natc .natt b{{CZ};font-size:15px;color:#5E1610}
html.tw #gc .natc small{display:block;font-size:13px;line-height:1.35;margin-top:3px;color:#3A2C20}html.tw #gc .natc .natx{color:#6E5019}
html.tw #gc .natc .natu{display:flex;flex-direction:column;align-items:center;width:62px}
html.tw #gc .natc .natu .card{position:relative;display:block;width:50px;height:72px;padding:0;border:0;min-height:0;border-radius:0;overflow:hidden;box-shadow:0 0 0 1px #0E0A05,0 0 0 2px #9C7A35}
html.tw #gc .natc .natu .card .pt{position:absolute;inset:0}html.tw #gc .natc .natun{font-size:11px;line-height:1.15;text-align:center;margin-top:4px;color:#5A4632}
@media (max-width:760px){html.tw #gc .f2c{grid-template-columns:1fr}html.tw #gc .chr{flex-direction:column}}
/* orders from home, calls to arms, the head of state */
html.tw #gc .misbox{margin:8px 0;padding:8px 10px 6px;{PARCH};box-shadow:@THINS@;border-radius:2px;position:relative}
html.tw #gc .misbox h3{margin:0 0 4px;font-size:13px;color:#5E1610}html.tw #gc .misbox p{margin:0 0 4px;font-size:14px;line-height:1.35}
html.tw #gc .misbox::after{content:"";position:absolute;right:8px;top:8px;width:18px;height:18px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#B5362A,#5E1A10);box-shadow:0 1px 2px rgba(0,0,0,.4)}
html.tw #gc .misbox.cta::after{background:radial-gradient(circle at 40% 35%,#3A5A96,#14264B)}
html.tw #gc .dqi.k-mis{background:radial-gradient(circle at 36% 30%,#B5362A,#4E1714 70%)}
html.tw #gc .hos{display:flex;gap:10px;align-items:center;margin:4px 0 8px}html.tw #gc .hos>svg{flex:none;border-radius:50%;box-shadow:@THINS@}
html.tw #gc .hos b{display:block;{CZ};font-size:14px}html.tw #gc .hos .mut{font-size:13px}
html.tw #gc .hmet{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}html.tw #gc .hmet .ab{min-height:30px;padding:2px 10px;font-size:12.5px}
/* the tutorial card */
html.tw #tutc.cdock{position:fixed;left:10px!important;top:auto!important;bottom:10px!important;width:min(380px,32vw);max-height:calc(100vh - 80px);overflow:auto;z-index:70}
html.tw #tutc{{LEATHERA};border:0;border-radius:2px;{GILT};color:#EFE3C2}
html.tw #tutc h4{{CZ};font-weight:700;color:#F3DA90}
html.tw #tutc button{{PLAQUE}}
html.tw #tutc button:hover{{PLAQUEH}}
/* phones */
html.tw #gc.mob.mnu .hbs{{LEATHER};border:0;border-radius:2px;{THIN}}
html.tw #gc .lpx{{ROUND}}
/* phones: a tidier side panel, the portrait never squeezed under the name, a smaller close button, a slimmer map bar */
html.tw #gc aside button[data-x=career]{flex:none}
html.tw #gc.mob .lpx{width:28px;height:28px;min-height:0;font-size:16px;line-height:1;padding:0}
html.tw #gc.mob aside h2{font-size:17px;line-height:1.15;padding-right:30px}
html.tw #gc.mob aside{font-size:13.5px}
@media (max-width:520px) and (orientation:portrait){html.tw #gc.mob aside.lp{left:6px!important;right:6px!important;width:auto!important;top:auto!important;bottom:8px!important;max-height:47%!important;font-size:14px}html.tw #gc.mob aside.lp .grid2{grid-template-columns:1fr 1fr}html.tw #gc.mob aside.lp .acards{display:flex;flex-wrap:wrap;gap:6px}html.tw #gc.mob aside.lp h2{font-size:18px}html.tw #gc.mob aside.lp .mut{font-size:13px;line-height:1.4}html.tw #gc.mob #gcl:not([hidden]) ~ #gcview{display:none}}
html.tw #gc.mob .acards{gap:5px}html.tw #gc.mob .acards .card{width:38px;height:55px}html.tw #gc.mob .acards .card .cnum{font-size:11px}
html.tw #gc.mob .views{padding:3px}html.tw #gc.mob .views .vb button{font-size:11px;padding:3px 7px;min-height:24px}html.tw #gc.mob .views .vh,html.tw #gc.mob .views p{display:none}
html.tw #gc.mob .dqi{width:36px;height:36px;padding:7px}
html.tw.mob .bar button.twr{width:36px;height:36px}html.tw.mob .bar button.twr::before{width:18px;height:18px}
html.tw.mob .bar{padding:4px 6px;gap:8px}
html.tw.mob .tools button,html.tw.mob .setm summary{min-height:30px;padding:0 8px;font-size:13px}html.tw.mob .tools .grp button{min-height:28px;padding:0 7px}
html.tw.mob #sl{font-size:12px}html.tw.mob #sl small{font-size:11.5px}html.tw.mob .str b{font-size:12px}html.tw.mob .str span{font-size:10px}
html.tw.mob{font-size-adjust:.44}
html.tw.mob .cards.strip{padding:8px 6px 5px;gap:6px}
html.tw.mob .cards.strip .card{flex-basis:46px;width:46px;height:67px;margin-top:4px}
html.tw.mob .cards.strip .card .cnum{font-size:12px;height:15px;line-height:17px}
html.tw.mob .cards.strip .card .mb{bottom:15px}
@media (max-width:760px){html.tw #title .tmenu{padding:12px 16px}}
"""

# Each side's own colours: the navy leather and plaques of the American states become crimson for the Crown,
# bottle green for Lower Canada and deep brown for the Native nations. Every rule that paints the navy is copied
# under html.tw.fx-<side> with the colours swapped; the gilt stays the same for all.
NAVY = ["#17253B", "rgba(80,110,160,.28)", "#1C2D47", "#121D30", "rgba(20,32,52,.94)", "rgba(28,45,71,.94)", "rgba(18,29,48,.94)", "#2A3E5E", "#152239", "#34507A", "#1A2B48"]
SKINS = {
 "gb": ["#3B1414", "rgba(170,70,60,.25)", "#4A1A18", "#2C0D0C", "rgba(52,18,16,.94)", "rgba(74,26,24,.94)", "rgba(44,13,12,.94)", "#5E2420", "#3A1210", "#7A3028", "#4A1714"],
 "lc": ["#142B22", "rgba(80,150,110,.22)", "#1A3A2C", "#0F2219", "rgba(18,40,30,.94)", "rgba(26,58,44,.94)", "rgba(15,34,25,.94)", "#24503E", "#13301F", "#2E6A50", "#183A2A"],
 "ind": ["#2B1C10", "rgba(170,120,70,.22)", "#3A2616", "#20140A", "rgba(40,26,14,.94)", "rgba(58,38,22,.94)", "rgba(32,20,10,.94)", "#4E3420", "#2C1C0E", "#664428", "#3A2614"],
}
def faction_skins(css):
    rules = re.findall(r"([^{}@]+)\{([^{}]*)\}", css)
    out = []
    for k, cols in SKINS.items():
        for sel, body in rules:
            decls = [d for d in body.split(";") if any(c in d for c in NAVY) and ("background" in d or "border" in d)]
            if not decls:
                continue
            nd = ";".join(decls)
            for a, b in zip(NAVY, cols):
                nd = nd.replace(a, b)
            sels = []
            for x in sel.split(","):
                x = x.strip()
                if not x:
                    continue
                sels.append(x.replace("html.tw", "html.tw.fx-" + k, 1) if x.startswith("html.tw") else "html.tw.fx-" + k + " " + x)
            if sels:
                out.append(",".join(sels) + "{" + nd + "}")
    return "\n/* side colours */\n" + "\n".join(out) + "\n"

def build():
    out = CSS
    for k, v in M.items():
        out = out.replace("{" + k + "}", v).replace("@" + k + "@", v)
    out = out.replace("@NOISE@", NOISE)
    left = re.findall(r"\{[A-Z]+\}|@[A-Z]+@", out)
    assert not left, left
    out += faction_skins(out)
    root = pathlib.Path(__file__).resolve().parent.parent
    p = (root / "v5" if (root / "v5").is_dir() else root) / "tw.css"
    p.write_text(out.strip() + "\n")
    print("wrote", p, len(out))

build()
