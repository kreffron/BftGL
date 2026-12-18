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

/* ---------- the title page ---------- */
html.tw #title{background:#0B1220;color:#EFE3C2}
html.tw #title .tmap{filter:saturate(1) brightness(.6) contrast(1.05)}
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
html.tw #mm{border:0;border-radius:2px;{THIN}}
html.tw #log div{{LEATHERA};border-radius:2px;color:#EFE3C2;box-shadow:@THINS@;border-left:4px solid var(--c)}
html.tw #tip{{LEATHERA};border-radius:2px;{THIN};color:#EFE3C2}html.tw #tip b{{CZ};color:#F1E3BE}
html.tw #tips{{PARCH};border-radius:2px;{THIN}}html.tw #tips b{{CZ};color:#5E1610}
html.tw #tips button{{LPLAQUE}}
html.tw #ros{{LEATHERA};border-radius:2px;{THIN};color:#EFE3C2}html.tw #rosh{{CZ};font-weight:700;color:#F1E3BE}
html.tw #alr button{{LEATHERA};border:0;border-left:4px solid var(--c);border-radius:2px;box-shadow:@THINS@;color:#EFE3C2;font-family:"EB Garamond",serif;font-size:14px}
html.tw #rp{{LEATHERA};border-radius:2px;{THIN}}html.tw #rp button{{PLAQUE}}
html.tw #sl{color:#F1E3BE;{CZ};font-weight:700;font-size:15px}html.tw #sl small{font-family:"EB Garamond",serif;letter-spacing:0;font-weight:400;color:#B4A882;font-size:14px}
html.tw #sl a{color:#E8C46A!important}

/* round order buttons with their word on hover */
html.tw .bar button.twr{position:relative;display:inline-grid;place-items:center;width:42px;height:42px;min-height:0;min-width:0;padding:0;font-size:0;flex:none;{ROUND}}
html.tw .bar button.twr[hidden]{display:none}
html.tw .bar button.twr::before{content:"";width:22px;height:22px;background:currentColor;-webkit-mask:no-repeat center/contain;mask:no-repeat center/contain}
html.tw .bar button.twr:not(:disabled):hover,html.tw .bar button.twr.on{background:radial-gradient(circle at 36% 30%,#F6DD94,#B48A35 70%);color:#2A1B08}
html.tw .bar button.twr:disabled{opacity:.38;filter:grayscale(.6)}
html.tw .bar button.twr::after{content:attr(data-l);position:absolute;left:50%;bottom:calc(100% + 10px);transform:translateX(-50%);white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .12s;{LEATHERA};box-shadow:@THINS@;color:#F1E3BE;padding:4px 9px;border-radius:2px;font:600 13px Cinzel,Georgia,serif;letter-spacing:.03em;z-index:9}
html.tw .bar button.twr:hover::after,html.tw .bar button.twr:focus-visible::after{opacity:1}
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
html.tw .card.rout .pt{filter:brightness(.6) saturate(.6)}html.tw .card.gone{opacity:1}html.tw .card.gone .pt{filter:grayscale(1) brightness(.4)}html.tw .card.gone .cnum{color:#8A8070}
html.tw .cards:not(.strip) .card{{LEATHER};border:0;border-radius:2px;{THIN};grid-template-columns:44px minmax(0,1fr);position:relative}
html.tw .cards:not(.strip) .card .pt{grid-row:span 4;width:44px;height:64px;overflow:hidden;box-shadow:0 0 0 1px #9C7A35}
html.tw .cards:not(.strip) .card.sel{box-shadow:0 0 0 1px #1A1209,0 0 0 3px #F3DA90}
html.tw .cards:not(.strip) .card .twch,html.tw .cards:not(.strip) .card .tab{display:none}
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
html.tw #gc aside h2{{CZ};font-weight:700;font-size:20px;color:#F1E3BE}
html.tw #gc aside h3{{CZ};font-weight:700;font-size:15px;color:#E8C46A}
html.tw #gc .mut{color:#B4A882}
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
html.tw #gc .acards .card{position:relative;display:block;width:46px;height:66px;padding:0;border:0;min-height:0;border-radius:0;overflow:hidden;box-shadow:0 0 0 1px #0E0A05,0 0 0 2px #9C7A35,0 2px 6px rgba(0,0,0,.5)}
html.tw #gc .acards .card .pt{position:absolute;inset:0}html.tw #gc .acards .card.hurt .pt{filter:brightness(.6) saturate(.7)}
html.tw #gc .acards .card .cnum{display:block;position:absolute;left:0;right:0;bottom:0;height:15px;background:linear-gradient(transparent,rgba(8,6,3,.92) 40%);font:600 12px/17px "EB Garamond",serif;text-align:center;color:#F3E6C4}
html.tw #gc .acards .card .tab{width:8px;height:11px;right:2px;top:2px}html.tw #gc .acards svg.twch{left:2px;top:2px}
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
/* the tutorial card */
html.tw #tutc{{LEATHERA};border:0;border-radius:2px;{GILT};color:#EFE3C2}
html.tw #tutc h4{{CZ};font-weight:700;color:#F3DA90}
html.tw #tutc button{{PLAQUE}}
html.tw #tutc button:hover{{PLAQUEH}}
/* phones */
html.tw #gc.mob.mnu .hbs{{LEATHER};border:0;border-radius:2px;{THIN}}
html.tw #gc .lpx{{ROUND}}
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

def build():
    out = CSS
    for k, v in M.items():
        out = out.replace("{" + k + "}", v).replace("@" + k + "@", v)
    out = out.replace("@NOISE@", NOISE)
    left = re.findall(r"\{[A-Z]+\}|@[A-Z]+@", out)
    assert not left, left
    root = pathlib.Path(__file__).resolve().parent.parent
    p = (root / "v5" if (root / "v5").is_dir() else root) / "tw.css"
    p.write_text(out.strip() + "\n")
    print("wrote", p, len(out))

build()
