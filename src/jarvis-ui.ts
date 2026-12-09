// The Jarvis command center page. The client script uses no template literals so it can live in this string.
export const APP_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover,interactive-widget=resizes-content">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Jarvis"><meta name="theme-color" content="#060a11">
<title>Jarvis</title>
<link rel="manifest" href="/jarvis/manifest.webmanifest"><link rel="apple-touch-icon" href="/jarvis/apple-touch-icon.png"><link rel="icon" href="/jarvis/icon-192.png">
<style>
:root{color-scheme:dark;--bg:#060a11;--card:#0d1420;--card2:#111a29;--line:rgba(140,200,255,.10);--line2:rgba(90,216,255,.28);--c:#5ad8ff;--v:#8b7bff;--ink:#e9f4ff;--mut:#8796ab;--ok:#5cf2b8;--warn:#ffb547;--bad:#ff7a7a}
*{box-sizing:border-box;min-width:0}html,body{height:100%}
body{margin:0;background:radial-gradient(900px 500px at 50% -120px,rgba(90,216,255,.10),transparent 70%),radial-gradient(700px 400px at 100% 100%,rgba(139,123,255,.07),transparent 70%),var(--bg);color:var(--ink);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;display:flex;flex-direction:column;height:100dvh;overflow:hidden;-webkit-font-smoothing:antialiased}
::selection{background:rgba(90,216,255,.3);color:#fff}
*{scrollbar-width:none}*::-webkit-scrollbar{display:none}
button,input{font:inherit;color:inherit}
button{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:8px 12px;min-height:40px;cursor:pointer}
button:hover{border-color:var(--line2)}button:disabled{opacity:.5;cursor:default}
:focus-visible{outline:2px solid var(--c);outline-offset:2px}
input{background:#0a1220;border:1px solid var(--line);border-radius:12px;padding:10px 12px;min-height:44px;font-size:16px;caret-color:var(--c);width:100%}
input:focus{outline:none;border-color:var(--line2)}
.pri{background:var(--c);color:#04121f;border:0;font-weight:700}
.top{display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) max(2vw,14px) 6px;flex:none}
.top h1{font-size:19px;margin:0;font-weight:650}.top .sub{font-size:12px;color:var(--mut);margin:0}
.top .clock{margin-left:auto;color:var(--mut);font-size:13px;font-variant-numeric:tabular-nums}
.bell{display:inline-flex;align-items:center;gap:5px;background:none;border:1px solid var(--line);border-radius:999px;color:var(--mut);font-size:12px;min-height:30px;padding:3px 10px;cursor:pointer}.bell[aria-pressed=true]{color:#5cf2b8;border-color:rgba(92,242,184,.45)}
.sos{display:inline-flex;align-items:center;gap:6px;background:linear-gradient(135deg,#ff5a6e,#ff8a3d);border:0;border-radius:999px;color:#fff;font-weight:700;font-size:12px;letter-spacing:.06em;min-height:30px;padding:3px 12px;cursor:pointer;box-shadow:0 0 0 0 rgba(255,90,110,.5);animation:sosp 2.6s ease-out infinite}.sos:active{transform:scale(.96)}@keyframes sosp{0%{box-shadow:0 0 0 0 rgba(255,90,110,.45)}70%,100%{box-shadow:0 0 0 10px rgba(255,90,110,0)}}@media (prefers-reduced-motion:reduce){.sos{animation:none}}
.top form{margin:0}.top form button{background:none;border:0;color:var(--mut);font-size:12px;min-height:30px;padding:4px 6px}
.views{flex:1;min-height:0;position:relative}
.view{position:absolute;inset:0;overflow-y:auto;padding:6px 12px 20px;display:none}
body[data-tab=chat] .view[data-v=chat]{display:flex;flex-direction:column}
body[data-tab=money] .view[data-v=money],body[data-tab=work] .view[data-v=work],body[data-tab=food] .view[data-v=food],body[data-tab=tasks] .view[data-v=tasks]{display:block}
.side{display:contents}
.vh{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);margin:8px 2px 10px;font-weight:600}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px}
.grid{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px 16px;box-shadow:0 1px 0 rgba(255,255,255,.03) inset,0 10px 30px -18px rgba(0,0,0,.7)}
.card h2{margin:0 0 8px;font-size:11.5px;letter-spacing:.07em;text-transform:uppercase;color:var(--mut);display:flex;justify-content:space-between;gap:8px;font-weight:600}
.card h2 small{font-size:12px;letter-spacing:0;text-transform:none;font-weight:400}
.big{font-size:26px;font-weight:650;font-variant-numeric:tabular-nums;line-height:1.15}
.det{font-size:13px;color:var(--mut);margin-top:6px}
.kv{display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px solid var(--line);font-size:13.5px}.kv:last-child{border:0}
.kv span:last-child{font-variant-numeric:tabular-nums;white-space:nowrap}
.ok{color:var(--ok)}.warn{color:var(--warn)}.bad{color:var(--bad)}.mut{color:var(--mut)}
.bar{height:8px;background:rgba(90,216,255,.10);border-radius:4px;overflow:hidden;margin:4px 0 8px}.bar i{display:block;height:100%;border-radius:4px}
.row{display:flex;gap:8px;align-items:center}
.list .it{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line);font-size:14px}.list .it:last-child{border:0}
.it input[type=checkbox]{width:22px;height:22px;min-height:0;accent-color:#5ad8ff;flex:none}
.it .t{flex:1;overflow-wrap:anywhere}.it.done .t{opacity:.45;text-decoration:line-through}
.it small{color:var(--mut);white-space:nowrap}.it small.late{color:var(--warn)}
.x{min-height:30px;padding:2px 10px;font-size:12px;color:var(--mut)}
.form2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.form2 label{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--mut)}.form2 .pri{grid-column:1/-1;min-height:44px}
.msg{font-size:13.5px;min-height:1.2em;margin:6px 0 0}
.chips{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:6px;margin:8px 0}
.chips button{font-size:12.5px;text-align:left;display:flex;flex-direction:column;align-items:flex-start;gap:1px;padding:7px 10px;min-height:44px}
.chips button small{color:var(--mut);font-size:11px}
svg.ch{width:100%;height:auto;display:block}
.sh{display:grid;grid-template-columns:5.6em repeat(3,minmax(0,1fr)) auto;white-space:nowrap;gap:8px;padding:7px 0;border-bottom:1px solid var(--line);font-size:13.5px;font-variant-numeric:tabular-nums}.sh:last-child{border:0}
.sh.hd{font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.06em;padding-top:0}
.rings{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:6px}
.ring{text-align:center;font-size:11.5px;color:var(--mut)}.ring b{display:block;font-size:16px;color:var(--ink);font-variant-numeric:tabular-nums}
/* Jarvis core */
.jv{max-width:860px;width:100%;margin:0 auto;display:flex;flex-direction:column;flex:1;min-height:0}
.core{display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px 0 6px;flex:none}
.orb{--s:140px;width:var(--s);height:var(--s);border-radius:50%;position:relative;border:0;padding:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;flex:none;transition:width .35s,height .35s}
.orb span{position:absolute;border-radius:50%}
.glow{inset:-20%;background:radial-gradient(circle,rgba(90,216,255,.30),rgba(139,123,255,.1) 45%,transparent 70%);filter:blur(8px)}
.sph{inset:0;background:radial-gradient(circle at 35% 30%,#d9f6ff 0,#5ad8ff 18%,#2b6cff 48%,#3a1f8f 78%,#140a33 100%);box-shadow:inset -12px -16px 34px rgba(0,0,0,.45),inset 8px 10px 26px rgba(255,255,255,.18);transition:filter .3s}
.sw{inset:6%;background:conic-gradient(from 0deg,transparent,rgba(255,255,255,.35),transparent 30%,rgba(139,123,255,.4),transparent 60%,rgba(90,216,255,.45),transparent);mix-blend-mode:screen;opacity:.55}
.rp{inset:0;border:2px solid rgba(90,216,255,.5);opacity:0}
.orb[data-st=off] .sph{filter:saturate(.35) brightness(.7)}
.orb[data-st=listening] .sph{background:radial-gradient(circle at 35% 30%,#fff1f1 0,#ff7a8a 20%,#c2335a 52%,#3a0f2a 100%)}
.orb[data-st=listening] .glow{background:radial-gradient(circle,rgba(255,110,130,.38),transparent 70%)}
.orb[data-st=listening] .rp{border-color:rgba(255,120,140,.6)}
.orb[data-st=speaking] .glow{background:radial-gradient(circle,rgba(139,123,255,.5),transparent 70%)}
.orb[data-st=standby] .sph{filter:brightness(.82)}
@media(prefers-reduced-motion:no-preference){
.sw{animation:spin 9s linear infinite}
.orb[data-st=standby] .sph,.orb[data-st=off] .sph{animation:breathe 5s ease-in-out infinite}
.orb[data-st=listening] .rp{animation:ripple 1.6s ease-out infinite}.orb[data-st=listening] .rp.b{animation-delay:.8s}
.orb[data-st=thinking] .sw{animation:spin 1.2s linear infinite;opacity:.95}
.orb[data-st=speaking] .sph{animation:talk .42s ease-in-out infinite alternate}}
@keyframes spin{to{transform:rotate(360deg)}}@keyframes breathe{50%{transform:scale(1.035)}}
@keyframes talk{from{transform:scale(.97)}to{transform:scale(1.06);filter:brightness(1.18)}}
@keyframes ripple{from{transform:scale(1);opacity:.8}to{transform:scale(1.7);opacity:0}}
.st{font-size:12.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--c);font-weight:650;text-align:center}
.hint{font-size:13px;color:var(--mut);text-align:center;margin-top:-6px;min-height:1.3em}
.stage{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;align-items:center;gap:10px;padding:6px 6px 12px;text-align:center}
.you{color:var(--mut);font-style:italic;max-width:600px}
.say{font-size:clamp(17px,4.4vw,21px);line-height:1.5;max-width:640px}
.dock{flex:none;display:flex;gap:6px;background:rgba(13,20,32,.85);border:1px solid var(--line);border-radius:20px;padding:6px}
.dock input{border:0;background:transparent;min-height:44px}
.dock button{min-height:44px;border-radius:14px;font-size:13px;white-space:nowrap}
.dock #voice{display:inline-flex;align-items:center;gap:5px}.dock #voice[aria-pressed=true]{background:rgba(255,110,130,.14);border-color:rgba(255,120,140,.55);color:#ffd0d8}.sendB{display:inline-grid;place-items:center;min-width:44px}
body.textmode .say,body.textmode .you{display:block!important}
.dock button[aria-pressed=true]{border-color:var(--line2);color:var(--c)}
.nav{display:grid;grid-template-columns:repeat(5,1fr);border-top:1px solid var(--line);background:rgba(6,10,17,.96);padding:6px 4px calc(16px + env(safe-area-inset-bottom));flex:none}
.nav button{background:none;border:0;border-radius:12px;color:var(--mut);font-size:10.5px;font-weight:600;padding:6px 0;display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px}
.nav button svg{display:block}.nav button.on{color:var(--ink);background:rgba(90,216,255,.12)}
@media(min-width:900px){
.nav{display:none}
.views{display:grid;grid-template-columns:minmax(0,1fr) minmax(420px,1.25fr) minmax(0,1fr);gap:18px;padding:0 max(2vw,16px) 14px}
.view,.side{position:static;display:block!important;overflow-y:auto;min-height:0;padding:2px 2px 20px}
.side{display:flex!important;flex-direction:column}.side .view{overflow:visible;padding:0}
.side.L{order:1}.view[data-v=chat]{order:2;display:flex!important;flex-direction:column;overflow:hidden;padding:0 0 4px}.side.R{order:3}
.orb{--s:180px}.jv.active .orb{--s:84px}
.top{padding-top:14px}}
.jv.active .core{padding:6px 0 2px}.jv.active .orb{--s:72px}
.side>.view{flex:none}
.top form button,.top .clock{white-space:nowrap}
@media(max-width:899px){.top .clock{display:none}.top h1{font-size:17px}}
.kv span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cardRow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:7px 0;border-bottom:1px solid var(--line);font-size:13.5px}.cardRow:last-child{border:0}
.cardRow b{font-weight:600;font-variant-numeric:tabular-nums;text-align:right}.cardRow small{color:var(--mut);font-size:12px}.cardRow small:last-child{text-align:right}
.dock button{padding:6px 10px}
.upd{min-height:34px;padding:4px 14px;border-radius:999px;font-size:12.5px;background:rgba(255,255,255,.04)}.upd b{color:var(--c);margin-left:4px}
.sheet{position:fixed;inset:0;z-index:50;background:rgba(3,6,12,.6);backdrop-filter:blur(6px);display:flex;justify-content:center;align-items:flex-end}.sheet[hidden]{display:none}
.sheetIn{width:100%;max-width:760px;max-height:88dvh;overflow-y:auto;background:var(--bg);border:1px solid var(--line);border-radius:22px 22px 0 0;padding:12px 16px calc(20px + env(safe-area-inset-bottom))}
@media(min-width:900px){.sheet{align-items:center}.sheetIn{border-radius:22px}}
.sheetHd{display:flex;justify-content:space-between;align-items:center;position:sticky;top:-12px;background:var(--bg);padding:6px 0 10px}.sheetHd b{font-size:17px}
.vis .brief{position:relative}@media(min-width:900px){.vis .brief{max-height:min(62vh,600px);overflow-y:auto}}.vis .brief h3{padding-right:76px}.repX{position:absolute;top:10px;right:10px;background:transparent;border:1px solid var(--line);color:var(--mut);border-radius:999px;padding:4px 10px;font-size:12px;cursor:pointer}
.brief.rich{background:linear-gradient(160deg,rgba(90,216,255,.08),rgba(139,123,255,.06) 45%,rgba(10,15,24,.92));padding:14px}
.bHead{font-family:var(--hud);font-weight:600;font-size:21px;line-height:1.2;margin:2px 0 12px;background:linear-gradient(90deg,#bff3ff,#cfc6ff);-webkit-background-clip:text;background-clip:text;color:transparent}
.bStats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:12px}
.bStat{border:1px solid rgba(var(--h),.35);background:rgba(var(--h),.08);border-radius:14px;padding:9px 11px;display:flex;flex-direction:column;gap:1px;text-align:left}
.bStat small{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:rgba(var(--h),.95)}.bStat b{font-family:var(--hud);font-weight:600;font-size:20px;color:#fff;line-height:1.15}.bStat span{font-size:12px;color:var(--mut)}
.bSec{border-left:3px solid rgb(var(--h));background:rgba(var(--h),.05);border-radius:4px 12px 12px 4px;padding:8px 10px 6px 12px;margin-bottom:8px;text-align:left}
.bSecHd{display:flex;align-items:center;gap:8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:rgb(var(--h));margin-bottom:2px}.bSecHd i{font-style:normal;font-size:16px;letter-spacing:0}
.bItem{display:flex;align-items:flex-start;gap:10px;width:100%;background:none;border:0;color:var(--ink);text-align:left;font-size:15px;line-height:1.35;padding:6px 0;cursor:pointer;min-height:0}
.bItem em{flex:none;width:16px;height:16px;margin-top:2px;border-radius:50%;border:1.5px solid rgba(var(--h),.7)}.bItem.done span{text-decoration:line-through;color:var(--mut)}.bItem.done em{background:rgb(var(--h));border-color:rgb(var(--h))}
.ciInfo{display:flex;align-items:baseline;gap:10px;margin:2px 0 10px;text-align:left}.ciInfo b{font-family:var(--hud);font-size:20px;font-weight:600;color:#cfc6ff}.ciInfo span{color:var(--mut);font-size:13px}
.ciForm{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;text-align:left}.ciForm label{display:flex;flex-direction:column;gap:3px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#b7acff}.ciForm input{min-height:46px;font-size:17px}.ciForm .pri{grid-column:1/-1;min-height:46px;border-radius:12px;font-weight:700;background:#8b7bff;border-color:#8b7bff;color:#0b0f17}
.ciDone{color:#5cf2b8;font-weight:600;text-align:left;margin-top:4px}
.bPsalm{border-radius:16px;padding:12px 14px;margin:0 0 12px;text-align:left;background:linear-gradient(135deg,rgba(255,214,140,.14),rgba(255,181,71,.05));border:1px solid rgba(255,214,140,.35)}
.bPsalm small{display:block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#ffd68c;font-weight:700}.bPsalm .pv{margin:6px 0 4px;font-size:16px;line-height:1.45;font-style:italic;color:#fff5e1}.bPsalm .pr{font-size:12px;color:#d8c39b}
.bPsalm .pp{margin-top:10px;padding-top:9px;border-top:1px solid rgba(255,214,140,.22)}.bPsalm .pp b{font-size:12px;color:#ffd68c;letter-spacing:.04em}.bPsalm .pp p{margin:3px 0 0;font-size:14.5px;line-height:1.45;color:#f3e9d6}
.bOne{margin-top:4px;border-radius:14px;padding:11px 13px;background:linear-gradient(90deg,rgba(255,181,71,.18),rgba(255,122,122,.10));border:1px solid rgba(255,181,71,.45);text-align:left}.bOne small{display:block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#ffcf85;font-weight:700;margin-bottom:2px}.bOne b{font-size:16px;color:#fff;font-weight:600}
@media(max-width:899px){input,select,textarea{font-size:16px!important}}
@media(max-width:899px){body.typing .nav{display:none!important}body.typing .gauges{display:none}body.typing{position:fixed;left:0;right:0;top:var(--vvt,0px);height:var(--vvh,100%);overflow:hidden}}
.runRow{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 6px}.runRow span{font-size:12px;color:var(--mut);margin-right:2px}.runRow button{background:transparent;border:1px solid var(--line);color:var(--ink);border-radius:999px;padding:6px 12px;font-size:13px;cursor:pointer}.runRow button:disabled{opacity:.5}
.repAct{display:flex;gap:8px;margin-top:10px}.repAct button{border-radius:12px;padding:9px 16px;font-weight:600;cursor:pointer;border:1px solid var(--line);background:transparent;color:var(--ink)}.repAct button.pri{background:#5ad8ff;color:#06121c;border-color:#5ad8ff}.repAct .ok{color:#5cf2b8;font-size:14px;padding:8px 0}
.rep{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 14px;margin-bottom:10px}.rep.fresh{border-color:var(--c)}
.rep h3{margin:0 0 6px;font-size:15px;display:flex;justify-content:space-between;gap:8px}.rep h3 small{color:var(--mut);font-weight:400;font-size:12px}
.rep p{margin:4px 0;font-size:14px;color:#c9dcea}.rep ul{margin:4px 0;padding-left:18px;font-size:14px;color:#c9dcea}.rep li{margin:2px 0}.rep strong{color:#fff}.rep h4{margin:8px 0 2px;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--c)}
[hidden]{display:none!important}
.vis{width:100%;max-width:640px;display:flex;flex-direction:column;gap:10px;text-align:left}
.vis .card h2{margin-bottom:6px}.vstats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
.vstat{background:var(--card2);border:1px solid var(--line);border-radius:14px;padding:10px 12px}.vstat small{display:block;font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.05em}.vstat b{display:block;font-size:20px;font-variant-numeric:tabular-nums;margin-top:2px}.vstat span{font-size:12px;color:var(--mut)}
.vstat.good b{color:var(--ok)}.vstat.warn b{color:var(--warn)}.vstat.bad b{color:var(--bad)}
.hb{display:grid;grid-template-columns:minmax(0,8em) minmax(0,1fr) auto;gap:8px;align-items:center;font-size:13px;margin:5px 0}.hb .t{height:10px;background:rgba(90,216,255,.10);border-radius:5px;overflow:hidden}.hb .t i{display:block;height:100%;border-radius:5px;background:#5ad8ff}.hb span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hb b{font-weight:600;font-variant-numeric:tabular-nums}
body:not(.cc) .say,body:not(.cc) .you{display:none}

/* ===== HUD upgrade ===== */
@font-face{font-family:"Chakra Petch";src:url("/jarvis/font-500.woff2") format("woff2");font-weight:500;font-display:swap}
@font-face{font-family:"Chakra Petch";src:url("/jarvis/font-600.woff2") format("woff2");font-weight:600;font-display:swap}
:root{--hud:"Chakra Petch",system-ui,sans-serif}
body{background:radial-gradient(1100px 600px at 50% -10%,rgba(90,216,255,.13),transparent 65%),radial-gradient(900px 500px at 110% 110%,rgba(139,123,255,.12),transparent 60%),radial-gradient(700px 400px at -10% 90%,rgba(92,242,184,.06),transparent 60%),var(--bg)}
.top h1{font-family:var(--hud);font-weight:600;letter-spacing:.02em;font-size:21px}
.vh{font-family:var(--hud);font-size:14px;letter-spacing:.16em;color:var(--ink);display:flex;align-items:center;gap:8px}
.vh::before{content:"";width:7px;height:7px;border-radius:2px;background:var(--c);transform:rotate(45deg)}
.card{background:linear-gradient(180deg,rgba(17,26,41,.92),rgba(11,17,28,.92)) padding-box,linear-gradient(155deg,rgba(90,216,255,.40),rgba(139,123,255,.10) 38%,rgba(140,200,255,.06)) border-box;border:1px solid transparent;transition:transform .25s cubic-bezier(.2,.7,.2,1),box-shadow .25s}
@media(hover:hover){.card:hover{transform:translateY(-2px);box-shadow:0 18px 40px -22px rgba(0,0,0,.9)}}
.card h2{font-family:var(--hud);letter-spacing:.12em;font-size:11.5px;color:#9fb6cc}
.big{font-family:var(--hud);font-weight:600;font-size:30px;letter-spacing:.01em}
.tiles .card:nth-child(1) .big{color:#8ff0ff}
.st{font-family:var(--hud);font-size:14px;letter-spacing:.22em}
.sh b,.ring b,.vstat b,.cardRow b{font-family:var(--hud)}
/* orb HUD rings */
.core{position:relative}
.hudwrap{position:relative;display:grid;place-items:center}
.hudwrap .orb{position:relative;z-index:1}
.hudring{position:absolute;inset:-26%;pointer-events:none;opacity:.9}
.hudring svg{width:100%;height:100%;overflow:visible}
@media(prefers-reduced-motion:no-preference){.hr1{animation:spin 40s linear infinite;transform-origin:50% 50%}.hr2{animation:spin 18s linear infinite reverse;transform-origin:50% 50%}
.orb[data-st=listening]~.hudring .hr2,.orb[data-st=thinking]~.hudring .hr2{animation-duration:4s}}
.orb[data-st=off] .sph{filter:saturate(.6) brightness(.8)}
.jv.active .hudring{inset:-20%}
/* gauges */
.gauges{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;width:100%;max-width:640px;margin:6px auto 0}
.gauge{text-align:center;font-size:11px;color:var(--mut);letter-spacing:.06em;text-transform:uppercase}
.gauge svg{width:100%;max-width:110px;height:auto;display:block;margin:0 auto 4px}
.gauge .gv{font-family:var(--hud);font-size:15px;fill:#e9f4ff}.gauge .gs{font-size:8px;fill:#8796ab}
.stage.answering .gauges{display:none}
@media(max-width:899px){.gauges{grid-template-columns:repeat(2,minmax(0,1fr));max-width:340px}}
.dock{background:linear-gradient(rgba(13,20,32,.9),rgba(13,20,32,.9)) padding-box,linear-gradient(90deg,rgba(90,216,255,.35),rgba(139,123,255,.25)) border-box;border:1px solid transparent}
.nav button.on{background:linear-gradient(180deg,rgba(90,216,255,.18),rgba(90,216,255,.06));color:#bff3ff}
.hudwrap{margin:30px 0 26px}.jv.active .hudwrap{margin:14px 0}
@media(max-width:899px){.hudwrap{margin:16px 0 12px}.orb{--s:104px}.jv.active .orb,.jv:has(.stage.answering) .orb{--s:64px}.jv.active .hudwrap,.jv:has(.stage.answering) .hudwrap{margin:8px 0 6px}.jv:has(.stage.answering) .core{padding:2px 0 0}
.top .bell{margin-left:auto}.dock{flex-wrap:nowrap;padding:4px;border-radius:16px;gap:4px}.dock input{flex:1 1 auto;min-width:0;min-height:40px;font-size:15px}.dock button{flex:none;min-height:40px;padding:4px 9px;font-size:12px;border-radius:12px}}
.gauge svg{text-transform:none}
@media(min-width:900px){.dock button{flex:none}}

/* ===== cards v2: section tint, HUD corners, mini bars ===== */
.view[data-v=money]{--tint:90,216,255}.view[data-v=work]{--tint:139,123,255}.view[data-v=food]{--tint:92,242,184}.view[data-v=tasks]{--tint:255,181,71}
.view .card{position:relative;background:radial-gradient(120% 90% at 0% 0%,rgba(var(--tint),.11),transparent 55%) padding-box,linear-gradient(180deg,rgba(17,26,41,.94),rgba(10,15,25,.94)) padding-box,linear-gradient(155deg,rgba(var(--tint),.55),rgba(var(--tint),.10) 35%,rgba(140,200,255,.05) 70%,rgba(var(--tint),.25)) border-box}
.view .card::before,.view .card::after{content:"";position:absolute;width:12px;height:12px;pointer-events:none;border-color:rgba(var(--tint),.85);border-style:solid;border-width:0}
.view .card::before{top:7px;left:7px;border-top-width:1.5px;border-left-width:1.5px;border-top-left-radius:4px}
.view .card::after{bottom:7px;right:7px;border-bottom-width:1.5px;border-right-width:1.5px;border-bottom-right-radius:4px}
.vh::before{background:rgb(var(--tint))}
.view .tiles .card .big{color:rgb(var(--tint));text-shadow:none}
.view .tiles .card:nth-child(n+2) .big{color:var(--ink)}
.mb{position:relative;height:7px;border-radius:4px;background:rgba(140,200,255,.10);overflow:hidden;display:flex;margin:9px 0 2px}
.mb i{display:block;height:100%}
.mb .mk{position:absolute;top:-3px;bottom:-3px;width:2px;background:#e9f4ff;border-radius:1px;opacity:.85}
.mbl{display:flex;justify-content:space-between;font-size:11px;color:var(--mut);margin-bottom:4px}
.lg{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:11px;color:var(--mut);margin-top:6px}.lg span{display:inline-flex;align-items:center;gap:5px}.lg i{width:8px;height:8px;border-radius:2px;display:inline-block}
.card h2 svg{vertical-align:-2px;margin-right:6px;opacity:.85}
.work1 .w2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.work1 .w2>div+div{padding-left:16px;border-left:1px solid var(--line)}
.work1 .w2 .big{color:rgb(var(--tint))}.work1 .w2>div+div .big{color:var(--ink)}
.wsec{margin-top:14px;padding-top:12px;border-top:1px solid var(--line)}
.wlog{margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}
.wlog summary{cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;border-radius:12px;background:rgba(var(--tint),.16);border:1px solid rgba(var(--tint),.45);font-weight:650;color:#e3ddff}
.wlog summary::-webkit-details-marker{display:none}.wlog summary::before{content:"+";font-size:18px;line-height:1}.wlog[open] summary::before{content:"–"}
.wlog form{margin-top:10px}
@media(max-width:899px){.work1 .big{font-size:24px}.work1 .w2{gap:12px}.work1 .w2>div+div{padding-left:12px}.work1 .w2 h2 small{display:none}}
.tipsub{font-size:12.5px;color:#b9b0ff;margin-top:2px;font-variant-numeric:tabular-nums}
.card.wide{grid-column:1/-1}
.budget1 #budList{margin-top:12px;padding-top:10px;border-top:1px solid var(--line)}
.tapch .hit{cursor:pointer}.tapread{min-height:1.3em;color:#c9dcea}
.dayNav{display:flex;align-items:center;gap:8px;margin:-2px 0 10px}.dayNav button{min-width:36px;padding:6px 10px}.dayNav b{flex:1;text-align:center;font-family:var(--hud);font-weight:600;letter-spacing:.04em}.dayNav .today{font-size:12px}
.wtHint{margin:0 0 8px;font-size:14px;color:#5cf2b8;font-weight:600}
.wrBox{border:1px solid rgba(92,242,184,.35);border-radius:16px;padding:12px 12px 12px;background:rgba(255,255,255,.02)}
.wtBigRow{display:flex;align-items:baseline;justify-content:center;gap:8px}.wtBigRow b{font-family:var(--hud);font-size:46px;font-weight:600;font-variant-numeric:tabular-nums;line-height:1.05}.wtBigRow span{color:var(--mut);font-size:15px}.wtBigRow em{font-style:normal;color:var(--mut);font-size:15px;font-variant-numeric:tabular-nums}
.wrWrap{position:relative;margin:6px 0 0}
.wrul{overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;scroll-snap-type:x mandatory;height:70px;cursor:grab;touch-action:pan-x;outline:none}.wrul::-webkit-scrollbar{display:none}.wrul.drag{scroll-snap-type:none;cursor:grabbing}
.wrIn{display:flex;width:max-content;height:70px;padding:0 calc(50% - 5px)}
.tk{flex:none;width:10px;height:46px;position:relative;scroll-snap-align:center}.tk:before{content:"";position:absolute;left:50%;bottom:0;width:2px;margin-left:-1px;height:16px;border-radius:2px;background:rgba(255,255,255,.22)}.tk.h:before{height:26px}.tk.w:before{height:40px;background:#fff}
.tk i{position:absolute;top:50px;left:50%;transform:translateX(-50%);font-style:normal;font-size:15px;color:var(--mut);font-variant-numeric:tabular-nums}
.wrMid{position:absolute;left:50%;top:0;height:46px;width:3px;margin-left:-1.5px;border-radius:3px;background:#5cf2b8;pointer-events:none}
.wrSw{margin:2px 0 8px;text-align:center;font-size:13px;color:var(--mut)}
.wtLog{width:100%;min-height:50px;border-radius:14px;font-size:17px;font-weight:700}
#wtForm{margin-top:8px}#wtForm input{width:100%}
.wtStats{margin:10px 2px 4px;font-size:15px;line-height:1.55}
.seg{display:flex;align-items:center;gap:4px;margin-bottom:8px}.seg button{background:transparent;border:1px solid var(--line);color:var(--mut);border-radius:999px;padding:6px 14px;font-family:var(--hud);font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:600;cursor:pointer}
.seg button[aria-selected=true]{background:rgba(139,123,255,.18);border-color:rgba(139,123,255,.55);color:#e6e1ff}.seg small{margin-left:auto;color:var(--mut);font-size:12px}
.upRow{display:grid;grid-template-columns:auto 1fr auto;gap:4px 12px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line)}.upRow:last-child{border-bottom:0}
.upRow .d{font-family:var(--hud);font-weight:600;min-width:74px}.upRow .t{color:var(--ink)}.upRow .h{color:var(--mut);font-variant-numeric:tabular-nums}.upRow small{grid-column:2/4;color:var(--mut);font-size:12px;margin-top:-2px}
.upRow.next{background:linear-gradient(90deg,rgba(139,123,255,.16),transparent);margin:0 -10px;padding:9px 10px;border-radius:10px;border-bottom-color:transparent}.upRow.next .d{color:#b7acff}.upTag{font-size:10px;letter-spacing:.08em;text-transform:uppercase;background:#8b7bff;color:#0b0f17;border-radius:6px;padding:1px 6px;margin-left:6px;font-weight:700}
.upAlso{margin-top:8px;font-size:12.5px;color:var(--mut)}.upAlso b{color:var(--ink);font-weight:500}
.debt1 #cards{margin-top:12px;padding-top:10px;border-top:1px solid var(--line)}
.dRow{padding:9px 0;border-bottom:1px solid var(--line)}.dRow:last-child{border:0}
.dTop{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px}.dTop b{font-family:var(--hud);font-weight:600;font-variant-numeric:tabular-nums}
.dName{display:flex;align-items:center;gap:8px;min-width:0}.dNum{width:18px;height:18px;border-radius:5px;display:inline-grid;place-items:center;font-size:11px;font-style:normal;font-weight:700;color:#0b0f19;flex:none}
.dTag{font-style:normal;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:#0b0f19;background:#5ad8ff;border-radius:999px;padding:1px 7px}
.dRow .mb{margin:7px 0 4px;height:5px}.dMeta{display:flex;justify-content:space-between;gap:8px;font-size:11.5px;color:var(--mut)}
#thumb{width:38px;height:38px;border-radius:10px;object-fit:cover;align-self:center;margin-left:4px;border:1px solid var(--line2);cursor:pointer}#thumb[hidden]{display:none}.yimg{display:block;max-height:96px;max-width:70%;border-radius:12px;margin:8px auto 0}
</style></head><body data-tab="chat">
<header class="top">
 <div><h1 id="greet">Jarvis</h1><p class="sub" id="status">Connecting…</p></div>
 <div class="clock" id="clock"></div>
 <button type="button" class="bell" id="bell" aria-pressed="false" title="Phone notifications"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg><span id="bellTx">Notify</span></button>
 <button type="button" class="sos" id="sos" title="Stuck? Get one small next step"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2.5 20h19L12 3z"/><path d="M12 10v4M12 17.2v.1"/></svg><span>SOS</span></button>
 <form method="post" action="/jarvis/logout"><button title="Sign out">Sign out</button></form>
</header>
<div class="views">
<div class="side L">
 <section class="view" data-v="money" aria-label="Money"><div class="vh">Money</div>
  <div class="tiles">
   <div class="card"><h2>Safe to spend <small id="safeSub"></small></h2><div class="big" id="safeAmt">—</div><div class="det" id="safeInfo"></div></div>
   <div class="card"><h2>Cash</h2><div class="big" id="cashAmt">—</div><div class="det" id="cashList"></div></div>
  </div>
  <div class="grid">
   <div class="card debt1"><h2>Card debt <small>pay in this order</small></h2><div class="big" id="debtAmt">—</div><div class="det" id="debtInfo"></div><div id="cards" class="mut">Loading…</div></div>
   <div class="card budget1"><h2>Budget left <small id="budSub"></small></h2><div class="big" id="budLeft">—</div><div class="det" id="budInfo"></div><div id="budList" class="mut">Loading…</div></div>
   <div class="card"><h2>Daily spending <small>30 days</small></h2><div id="trend" class="mut">Loading…</div></div>
   <div class="card"><h2>Goals</h2><div id="goals" class="mut">Loading…</div></div>
  </div>
 </section>
 <section class="view" data-v="tasks" aria-label="Tasks"><div class="vh">Tasks</div>
  <div class="grid"><div class="card"><h2>To do <small id="taskSub"></small></h2>
   <form id="taskForm" class="row" style="margin-bottom:6px"><input id="taskIn" placeholder="Add a task…" autocomplete="off" aria-label="New task"><button class="pri">Add</button></form>
   <div id="tasks" class="list mut">Loading…</div></div></div>
 </section>
</div>
<section class="view" data-v="chat" aria-label="Jarvis">
 <div class="jv" id="jv">
  <div class="core">
   <div class="hudwrap"><button class="orb" id="orb" data-st="off" aria-label="Jarvis"><span class="glow"></span><span class="rp"></span><span class="rp b"></span><span class="sph"></span><span class="sw"></span></button><div class="hudring" aria-hidden="true"><svg viewBox="0 0 200 200"><g class="hr1"><circle cx="100" cy="100" r="96" fill="none" stroke="rgba(90,216,255,.28)" stroke-width=".6" stroke-dasharray="1 4.2"/><path d="M100 4 A96 96 0 0 1 183 52" fill="none" stroke="rgba(90,216,255,.7)" stroke-width="1.2"/><path d="M100 196 A96 96 0 0 1 17 148" fill="none" stroke="rgba(139,123,255,.6)" stroke-width="1.2"/></g><g class="hr2"><circle cx="100" cy="100" r="86" fill="none" stroke="rgba(90,216,255,.16)" stroke-width="3" stroke-dasharray="22 10 4 10"/></g></svg></div></div>
   <div class="st" id="st">Starting</div><div class="hint" id="hint">Waking up…</div>
  </div>
  <div class="stage" id="stage"><div class="gauges" id="gauges"></div><div class="you" id="you" aria-live="polite"></div><div class="say" id="say" aria-live="polite"></div><div class="vis" id="vis"></div></div>
  <div class="dock"><button id="pic" type="button" class="sendB" aria-label="Add photo" title="Add photo"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button><img id="thumb" alt="Attached photo" title="Tap to remove" hidden><input id="txt" placeholder="Ask Jarvis anything" autocomplete="off" enterkeyhint="send" aria-label="Message Jarvis"><input id="file" type="file" accept="image/*" hidden><button id="send" class="sendB" aria-label="Send" title="Send"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button><button id="wake" aria-pressed="false" title="Always on: answer everything without saying Jarvis first" hidden>Always on</button><button id="voice" hidden></button><button id="cc" hidden></button><button id="end" hidden></button></div>
 </div>
</section>
<div class="side R">
 <section class="view" data-v="work" aria-label="Work"><div class="vh">Work</div>
  <div class="card work1">
   <div class="w2">
    <div><h2>Take-home this week <small id="wkSub"></small></h2><div class="big" id="wkNet">—</div><div class="det" id="wkInfo"></div></div>
    <div><h2>Take-home pay period <small id="ppSub"></small></h2><div class="big" id="ppNet">—</div><div class="det" id="ppInfo"></div></div>
   </div>
   <div class="wsec"><div class="seg" role="tablist" aria-label="Shifts"><button type="button" role="tab" id="tabUp" aria-selected="true">Upcoming</button><button type="button" role="tab" id="tabRe" aria-selected="false">Recent</button><small id="upSub"></small></div>
    <div id="paneUp"><div id="upList" class="mut">Loading…</div></div>
    <div id="paneRe" hidden><div id="shList" class="mut">Loading…</div></div></div>
   <div class="wsec"><h2>Card vs cash tips <small>last 10 shifts</small></h2><div id="shChart" class="mut">Loading…</div></div>
   <details class="wlog"><summary>Log a shift</summary>
    <form id="shiftForm" class="form2"><label>Date<input id="sfDate" type="date"></label><label>Sales<input id="sfSales" type="number" step="0.01" inputmode="decimal" placeholder="0.00"></label><label>Card tips<input id="sfCard" type="number" step="0.01" inputmode="decimal" placeholder="0.00"></label><label>Cash tips<input id="sfCash" type="number" step="0.01" inputmode="decimal" placeholder="0.00"></label><button class="pri">Log shift</button></form>
    <p class="msg" id="sfMsg" aria-live="polite"></p></details>
  </div>
 </section>
 <section class="view" data-v="food" aria-label="Training"><div class="vh">Training</div>
  <div class="grid">
   <div class="card"><h2>Weight <small id="wtSub"></small></h2>
    <p class="wtHint" id="wtHint"></p>
    <div class="wrBox"><div class="wtBigRow"><b id="wtBig">--</b><span>lbs</span><em id="wtDelta"></em></div>
     <div class="wrWrap"><div class="wrul" id="wrul" tabindex="0" role="slider" aria-label="Swipe to set your weight"><div class="wrIn" id="wrIn"></div></div><div class="wrMid"></div></div>
     <p class="wrSw">&larr; swipe &rarr;</p>
     <button type="button" class="pri wtLog" id="wtLog">Log weight</button>
     <p class="msg" id="wtMsg" aria-live="polite"></p>
     <form id="wtForm"><input id="wtIn" type="number" step="0.1" inputmode="decimal" placeholder="Or type it" aria-label="Type your weight in pounds"></form></div>
    <div id="wtStats" class="wtStats"></div>
    <div id="wtChart" style="margin-top:8px"></div></div>
   <div class="card"><h2><span id="nutTitle">Fuel today</span> <small id="nutSub"></small></h2>
    <div class="dayNav"><button type="button" id="dPrev" aria-label="Previous day">‹</button><b id="dLbl">Today</b><button type="button" id="dNext" aria-label="Next day">›</button><button type="button" class="today" id="dToday" hidden>Today</button></div>
    <div class="rings" id="rings"></div>
    <form id="foodForm" class="row"><input id="foodIn" placeholder="What did you eat? e.g. 300g rice, 8oz beef" autocomplete="off" aria-label="Food"><button class="pri">Log</button></form>
    <p class="msg" id="foodMsg" aria-live="polite"></p>
    <div class="chips" id="saved"></div>
    <div id="meals" class="list"></div>
    <div id="weekKcal" style="margin-top:8px"></div></div>
  </div>
 </section>
</div>
</div>
<nav class="nav" aria-label="Sections">
 <button data-tab="chat" class="on"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><circle cx="12" cy="12" r="8.5" stroke-dasharray="2.2 3"/></svg>Jarvis</button>
 <button data-tab="money"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18"/><circle cx="16.5" cy="14.5" r="1.1"/></svg>Money</button>
 <button data-tab="work"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="7" width="17" height="12.5" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0110.5 4h3A1.5 1.5 0 0115 5.5V7M3.5 12.5h17"/></svg>Work</button>
 <button data-tab="food"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/></svg>Training</button>
 <button data-tab="tasks"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>Tasks</button>
</nav>
<script>
(function(){
var $=function(i){return document.getElementById(i)};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function kv(a,b,c){var r=el('div','kv');r.append(el('span',null,a),el('span',c||null,b));return r}
function money(n){n=Number(n)||0;return (n<0?'-':'')+'$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function money0(n){n=Number(n)||0;return (n<0?'-':'')+'$'+Math.round(Math.abs(n)).toLocaleString('en-US')}
function dShort(d){return new Date(d+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'numeric',day:'numeric'})}
function shortCard(n){n=String(n||'').replace(/®/g,'');var m=(n.match(/…\\s?(\\d{4})/)||[])[1]||'';var b=/american express|amex/i.test(n)?'Amex':/prime/i.test(n)?'Prime Visa':/simplicity/i.test(n)?'Citi Simplicity':/costco/i.test(n)?'Costco Citi':/ultimate|chase/i.test(n)?'Chase':n.split(' ')[0];return b+(m?' '+m:'')}
function clear(n){n.textContent='';n.classList.remove('mut');return n}
var NS='http://www.w3.org/2000/svg';
function svgEl(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
function api(path,opt){opt=opt||{};var h={'x-jarvis':'1'};if(opt.body){h['content-type']='application/json'}
  return fetch(path,{method:opt.body?'POST':'GET',headers:h,credentials:'same-origin',body:opt.body?JSON.stringify(opt.body):undefined}).then(function(r){if(r.status===401){location.reload();throw new Error('signed out')}return r.json()})}
function act(a,d){return api('/jarvis/api/do',{body:{action:a,data:d||{}}})}
// tabs
var navBtns=document.querySelectorAll('.nav button');navBtns.forEach(function(b){b.onclick=function(){document.body.dataset.tab=b.dataset.tab;navBtns.forEach(function(x){x.classList.toggle('on',x===b)})}});
// clock + greeting
function tick(){var d=new Date();$('clock').textContent=d.toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});var h=d.getHours();$('greet').textContent=(h<5?'Up late':h<12?'Good morning':h<18?'Good afternoon':'Good evening')+', Jack'}tick();setInterval(tick,15000);

// ---------- Money ----------
function bars(box,vals,labels,opts){opts=opts||{};var fmt=opts.fmt||money0,full=opts.full||opts.fmt||money;var W=320,H=110,n=vals.length,bw=W/n,mx=Math.max.apply(null,vals.concat([1]));var s=svgEl('svg',{viewBox:'0 0 '+W+' '+(H+16),'class':'ch tapch',role:'img','aria-label':opts.label||'chart'});
  var avg=vals.reduce(function(a,b){return a+b},0)/(n||1);var top=vals.map(function(v,i){return [v,i]}).filter(function(x){return x[0]>0}).sort(function(a,b){return b[0]-a[0]}).slice(0,opts.top||0).map(function(x){return x[1]});
  var rd=el('p','det tapread',opts.hint||'Tap a bar to see the exact number');var rects=[];
  if(opts.avgLine&&avg>0){var ay=H-(avg/mx)*(H-14);s.append(svgEl('line',{x1:0,x2:W,y1:ay,y2:ay,stroke:'rgba(255,255,255,.35)','stroke-dasharray':'3 3','stroke-width':1}));var at=svgEl('text',{x:2,y:ay-3,'text-anchor':'start','font-size':9,fill:'#c9dcea'});at.textContent='avg '+fmt(avg);s.append(at)}
  vals.forEach(function(v,i){var h=Math.max(v>0?2:0,(v/mx)*(H-14));var r=svgEl('rect',{x:i*bw+bw*.16,y:H-h,width:bw*.68,height:h,rx:3,fill:opts.color?opts.color(v,avg):'#5ad8ff'});var t=svgEl('title',{});t.textContent=labels[i]+': '+full(v);r.append(t);s.append(r);rects.push(r);
    if(opts.every&&i%opts.every===0||(!opts.every)){var l=svgEl('text',{x:i*bw+bw/2,y:H+12,'text-anchor':'middle','font-size':8.5,fill:'#8796ab'});l.textContent=labels[i];s.append(l)}
    if((opts.values||top.indexOf(i)>=0)&&v>0){var tv=svgEl('text',{x:i*bw+bw/2,y:Math.max(9,H-h-3),'text-anchor':'middle','font-size':8.5,fill:'#e6f2fb','font-weight':600});tv.textContent=fmt(v);s.append(tv)}
    var hit=svgEl('rect',{x:i*bw,y:0,width:bw,height:H+16,fill:'transparent','class':'hit'});hit.addEventListener('click',function(){rects.forEach(function(x){x.removeAttribute('stroke')});r.setAttribute('stroke','#fff');r.setAttribute('stroke-width','1.5');rd.textContent=(opts.long?opts.long(i):labels[i])+': '+full(v);if(opts.onTap)opts.onTap(i)});s.append(hit)});
  box.append(s);box.append(rd)}
var pal=['#ff7a7a','#ffb547','#8b7bff','#5ad8ff','#5cf2b8'];
function miniBar(parent,segs,total,opts){opts=opts||{};var b=el('div','mb');var sum=0;segs.forEach(function(sg){var w=total>0?Math.max(0,Math.min(100,sg.v/total*100)):0;sum+=w;if(sum>100)w-=sum-100;var i=el('i');i.style.width=Math.max(0,w)+'%';i.style.background=sg.c;if(sg.t){i.title=sg.t}b.append(i)});
  if(opts.mark!=null){var m=el('span','mk');m.style.left='calc('+Math.max(0,Math.min(100,opts.mark*100))+'% - 1px)';b.append(m)}parent.append(b);if(opts.l||opts.r){var l=el('div','mbl');l.append(el('span',null,opts.l||''),el('span',null,opts.r||''));parent.append(l)}}
function renderMoney(M){if(!M||M.error){$('status').textContent=M&&M.error?'Bank data: '+M.error:'Bank data unavailable';return}
  var s=M.safe;$('safeAmt').textContent=money(s.amount);$('safeAmt').className='big'+(s.amount<0?' bad':s.amount<100?' warn':'');
  $('safeSub').textContent='until '+dShort(s.next_payday);var si=clear($('safeInfo'));var ca=M.cash.checking_available;miniBar(si,[{v:Math.max(0,s.amount),c:'#5ad8ff',t:'Safe to spend'},{v:ca-Math.max(0,s.amount),c:'rgba(255,181,71,.75)',t:'Bills before payday'}],Math.max(ca,1),{l:'Free',r:'Bills due'});si.append(kv('Per day',money(s.per_day)));s.bills.forEach(function(b){si.append(kv(shortCard(b.card).replace(/ \\d{4}$/,'')+' '+dShort(b.due).split(', ')[1],'-'+money0(b.pay_now),'warn'))});
  var B=M.budget;$('budLeft').textContent=money(B.left);$('budLeft').className='big'+(B.left<0?' bad':'');$('budSub').textContent='day '+B.month_day+'/'+B.days_in_month;var bi=clear($('budInfo'));miniBar(bi,[{v:B.total_spent,c:B.total_spent>B.total_budget?'#ff7a7a':(B.total_spent/B.total_budget>B.month_day/B.days_in_month+.1?'#ffb547':'#5cf2b8')}],B.total_budget,{mark:B.month_day/B.days_in_month,l:money0(B.total_spent)+' spent',r:'of '+money0(B.total_budget)});bi.append(el('div','det','Line = where you should be today'));
  $('cashAmt').textContent=money(M.cash.checking_available+M.cash.savings);var cl=clear($('cashList'));miniBar(cl,[{v:M.cash.checking_available,c:'#5ad8ff',t:'Checking'},{v:M.cash.savings,c:'#5cf2b8',t:'Savings'}],M.cash.checking_available+M.cash.savings||1,{l:'Checking',r:'Savings'});M.cash.accounts.forEach(function(a){var low=a.subtype==='checking'&&a.available<100;cl.append(kv(a.name.replace(/\\s*…\\d+$/,'').replace(/CHASE COLLEGE/i,'Chase checking'),money0(a.available),low?'warn':null))});
  $('debtAmt').textContent=money(M.debt.total);var di=clear($('debtInfo'));var segs=M.debt.cards.map(function(c,i){return {v:(c.balance==null?c.statement:c.balance),c:pal[i%5],t:shortCard(c.card)}});miniBar(di,segs,M.debt.cards.reduce(function(a,c){return a+(c.balance==null?c.statement:c.balance)},0)||1);var lg=el('div','lg');M.debt.cards.forEach(function(c,i){var sp=el('span');var dot=el('i');dot.style.background=pal[i%5];sp.append(dot,document.createTextNode(shortCard(c.card).replace(/ \\d{4}$/,'')));lg.append(sp)});di.append(lg);
  var cb=clear($('cards'));var maxSt=Math.max.apply(null,M.debt.cards.map(function(c){return (c.balance==null?c.statement:c.balance)}).concat([1]));var today=new Date();today.setHours(0,0,0,0);M.debt.cards.forEach(function(c,i){var r=el('div','dRow');var top=el('div','dTop');var nm=el('span','dName');var badge=el('i','dNum',String(i+1));badge.style.background=pal[i%5];nm.append(badge,document.createTextNode(shortCard(c.card)));if(i===0)nm.append(el('em','dTag','Pay next'));top.append(nm,el('b',null,money((c.balance==null?c.statement:c.balance))));var bar=el('div','mb');var bi2=el('i');bi2.style.width=((c.balance==null?c.statement:c.balance)/maxSt*100)+'%';bi2.style.background=pal[i%5];bar.append(bi2);var meta=el('div','dMeta');meta.append(el('span',null,c.promo_apr===0?'0% promo until Nov 2027':c.apr+'% APR'));if(c.due){var dd=Math.round((new Date(c.due+'T12:00:00')-today)/864e5);meta.append(el('span',dd<=10?'warn':null,'due '+dShort(c.due)+(dd>=0&&dd<=10?' · '+dd+' day'+(dd===1?'':'s'):'')+(c.minimum?' · min '+money0(c.minimum):'')))}r.append(top,bar,meta);cb.append(r)});
  if(!M.debt.cards.length)cb.textContent='No card balances.';
  var bl=clear($('budList'));var pace=B.month_day/B.days_in_month;B.categories.forEach(function(c){if(!c.budget&&!c.spent)return;var p=c.budget?c.spent/c.budget:(c.spent>0?2:0);var col=p>1?'#ff7a7a':p>pace+.1?'#ffb547':'#5cf2b8';
    var top=el('div','kv');top.style.border='0';top.style.paddingBottom='0';top.append(el('span',null,c.category),el('span',p>1?'bad':null,money0(c.spent)+' / '+money0(c.budget)));var bar=el('div','bar');var i2=el('i');i2.style.width=Math.min(100,p*100)+'%';i2.style.background=col;bar.append(i2);bl.append(top,bar)});
  var tr=clear($('trend'));bars(tr,M.trend.map(function(t){return t.amount}),M.trend.map(function(t){return t.date.slice(5).replace('-','/')}),{every:5,top:3,avgLine:true,long:function(i){return dShort(M.trend[i].date)},label:'Daily spending, last 30 days',color:function(v,a){return v>a*1.5?'#ffb547':'rgba(90,216,255,.75)'}});
  var tot=M.trend.reduce(function(a,t){return a+t.amount},0);tr.append(el('p','det','30-day total '+money0(tot)+' · '+money0(tot/30)+'/day'));
  var g=clear($('goals'));var sf=M.goals.starter_fund;var p2=Math.min(1,sf.have/sf.target);g.append(kv('Starter emergency fund',money0(sf.have)+' / '+money0(sf.target)));var gb=el('div','bar');var gi=el('i');gi.style.width=(p2*100)+'%';gi.style.background='#5cf2b8';gb.append(gi);g.append(gb);
  g.append(kv('Cards to pay off in 2027',money0(M.goals.debt_free_2027.owed)));g.append(kv('Next','Asia trip fund, then Datejust'));
  if(M.errors&&M.errors.length)$('status').textContent='Some banks need attention: '+M.errors[0].slice(0,80);}
function loadMoney(fresh){api('/jarvis/api/money'+(fresh?'?fresh=1':'')).then(function(M){MNY=M;renderMoney(M);renderGauges();setStatus()}).catch(function(){$('status').textContent='Could not load bank data.'})}

// ---------- State: work, training, tasks ----------
var S=null;
function stacked(box,rows){var W=320,H=120,n=rows.length,bw=W/n,mx=Math.max.apply(null,rows.map(function(r){return r.card+r.cash}).concat([1]));var s=svgEl('svg',{viewBox:'0 0 '+W+' '+(H+16),'class':'ch',role:'img','aria-label':'Card tips and cash tips per shift'});
  rows.forEach(function(r,i){var x=i*bw+bw*.16,w=bw*.68,hc=(r.card/mx)*(H-16),hk=(r.cash/mx)*(H-16);
    var a=svgEl('rect',{x:x,y:H-hc,width:w,height:hc,rx:3,fill:'#8b7bff'});var t1=svgEl('title',{});t1.textContent=r.date+': card tips '+money(r.card);a.append(t1);s.append(a);
    var b=svgEl('rect',{x:x,y:H-hc-hk,width:w,height:hk,rx:3,fill:'#5cf2b8'});var t2=svgEl('title',{});t2.textContent=r.date+': cash tips '+money(r.cash);b.append(t2);s.append(b);
    if(hc>13){var cv=svgEl('text',{x:x+w/2,y:H-hc+10,'text-anchor':'middle','font-size':8,fill:'#0b0f19','font-weight':700});cv.textContent='$'+Math.round(r.card);s.append(cv)}
    if(hk>13){var kv2=svgEl('text',{x:x+w/2,y:H-hc-hk+10,'text-anchor':'middle','font-size':8,fill:'#04121f','font-weight':700});kv2.textContent='$'+Math.round(r.cash);s.append(kv2)}
    var tv=svgEl('text',{x:x+w/2,y:H-hc-hk-3,'text-anchor':'middle','font-size':8.5,fill:'#c9dcea'});tv.textContent='$'+Math.round(r.card+r.cash);s.append(tv);
    var l=svgEl('text',{x:x+w/2,y:H+12,'text-anchor':'middle','font-size':8.5,fill:'#8796ab'});l.textContent=r.date.slice(5).replace('-','/');s.append(l)});
  box.append(s)}
function renderWork(W){$('wkNet').textContent=money(W.week.net);$('wkSub').textContent=W.week.shifts+' shift'+(W.week.shifts===1?'':'s');
  var wi=clear($('wkInfo'));miniBar(wi,[{v:W.week.net,c:W.week.net>=1000?'#5cf2b8':'#8b7bff'}],1000,{l:Math.round(Math.min(1,W.week.net/1000)*100)+'% of $1,000',r:W.week.net>=1000?'Goal hit':money0(1000-W.week.net)+' to go'});wi.append(kv('Sales',money0(W.week.sales)),kv('Card tips',money0(W.week.card||0)),kv('Cash tips',money0(W.week.cash||0)),kv('Tip-out (6%)','-'+money0((W.week.tips||0)-W.week.net)),kv('Avg tip',W.week.tip_pct?W.week.tip_pct+'%':'—'),kv('Goal $1,000',W.week.net>=1000?'hit':money0(1000-W.week.net)+' to go',W.week.net>=1000?'ok':null));
  $('ppNet').textContent=money(W.pay_period.net);$('ppSub').textContent=dShort(W.pay_period.start).split(', ')[1]+'–'+dShort(W.pay_period.end).split(', ')[1];
  var pi=clear($('ppInfo'));var ps=new Date(W.pay_period.start+'T12:00:00'),pe=new Date(W.pay_period.end+'T12:00:00');var frac=Math.max(0,Math.min(1,(Date.now()-ps.getTime())/(pe.getTime()-ps.getTime()+864e5)));miniBar(pi,[{v:frac,c:'#8b7bff'}],1,{l:'Period '+Math.round(frac*100)+'% done',r:'Payday '+dShort(W.pay_period.payday).split(', ')[1]});pi.append(kv('Shifts',String(W.pay_period.shifts)),kv('Card tips',money0(W.pay_period.card||0)),kv('Cash tips',money0(W.pay_period.cash||0)));
  var rec=W.recent.slice(0,10).reverse();var ch=clear($('shChart'));if(rec.length){stacked(ch,rec);
    var avC=rec.reduce(function(a,r){return a+r.card},0)/rec.length;var avK=rec.reduce(function(a,r){return a+r.cash},0)/rec.length;var lg=el('div','lg');[['#8b7bff','Card tips'],['#5cf2b8','Cash tips']].forEach(function(x){var sp=el('span');var d=el('i');d.style.background=x[0];sp.append(d,document.createTextNode(x[1]));lg.append(sp)});ch.append(lg,el('p','det','Avg per shift: '+money0(avC)+' card, '+money0(avK)+' cash.'))}else ch.textContent='No shifts yet.';
  var sl=clear($('shList'));var hd=el('div','sh hd');['Date','Sales','Card','Cash','Take-home'].forEach(function(x){hd.append(el('span',null,x))});sl.append(hd);
  W.recent.slice(0,6).forEach(function(r){var row=el('div','sh');row.append(el('span','mut',dShort(r.date)),el('span',null,money0(r.sales)),el('span',null,money0(r.card)),el('span',null,money0(r.cash)),el('b',null,money(r.net)));sl.append(row)})}
var WT={minT:0,n:0,v:0,last:0,ready:false,init:165};
function wtUpd(){var wr=$('wrul');var tt=WT.minT+Math.round(wr.scrollLeft/10);WT.v=tt/10;$('wtBig').textContent=WT.v.toFixed(1);var d=WT.last?WT.v-WT.last:0;$('wtDelta').textContent=WT.last?((d>0.04?'+':'')+d.toFixed(1)):''}
function wtSet(v){var wr=$('wrul');var tt=Math.max(WT.minT,Math.min(WT.minT+WT.n-1,Math.round(v*10)));wr.scrollLeft=(tt-WT.minT)*10;wtUpd()}
function wtInit(last){WT.last=last>0?last:0;if(!WT.n){var c=Math.round(last),minT=(c-20)*10;WT.minT=minT;WT.n=401;var h='';for(var i=0;i<WT.n;i++){var tt=minT+i,w=tt%10===0,hf=tt%10===5;h+='<div class="tk'+(w?' w':(hf?' h':''))+'">'+(w?'<i>'+(tt/10)+'</i>':'')+'</div>'}$('wrIn').innerHTML=h;WT.init=last;var wr=$('wrul');wr.addEventListener('scroll',wtUpd);
    var dn=false,sx=0,sl=0;wr.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;dn=true;sx=e.clientX;sl=wr.scrollLeft;wr.classList.add('drag');try{wr.setPointerCapture(e.pointerId)}catch(x){}});wr.addEventListener('pointermove',function(e){if(dn)wr.scrollLeft=sl-(e.clientX-sx)});var up=function(){if(!dn)return;dn=false;wr.classList.remove('drag');wr.scrollLeft=Math.round(wr.scrollLeft/10)*10};wr.addEventListener('pointerup',up);wr.addEventListener('pointercancel',up);
    wr.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){e.preventDefault();wtSet(WT.v-0.1)}else if(e.key==='ArrowRight'){e.preventDefault();wtSet(WT.v+0.1)}});
    if('ResizeObserver' in window)new ResizeObserver(function(){if(!WT.ready&&wr.clientWidth>0){WT.ready=true;wtSet(WT.init)}}).observe(wr);
    $('wtLog').onclick=function(){var v=WT.v;if(!(v>50))return;var b=$('wtLog');b.disabled=true;var m=$('wtMsg');m.className='msg';m.textContent='Saving...';act('log_weight',{lbs:v}).then(function(r){var ok=r&&!r.error&&r.ok!==false;m.className='msg '+(ok?'ok':'bad');m.textContent=ok?'Logged '+v.toFixed(1)+' lbs \u2713':((r&&r.error)||'Could not save. Try again in a bit.');loadState()}).catch(function(){m.className='msg bad';m.textContent='Could not save. Try again in a bit.'}).finally(function(){b.disabled=false})}}
  if(!WT.ready&&$('wrul').clientWidth>0){WT.ready=true;wtSet(WT.init)}else wtUpd()}
function wtInfo(last,avL,today){var h=$('wtHint');h.textContent=!last||last.date!==today?'\u2696\uFE0F Weigh in this morning':'\u2713 Weighed in today';var s=clear($('wtStats'));if(last){s.append(el('div',null,'Last: '+last.lbs+' lbs on '+last.date.slice(5)),el('div',null,'7-day avg '+avL.toFixed(1)+' lbs'))}}
function renderTraining(st){var w=st.weights;var last=w[w.length-1];var av=w.map(function(x,i){var t=Date.parse(x.date+'T12:00:00Z'),s=0,n=0;for(var j=i;j>=0;j--){if(t-Date.parse(w[j].date+'T12:00:00Z')>6*864e5)break;s+=w[j].lbs;n++}return Math.round(s/n*10)/10});var avL=av.length?av[av.length-1]:0;$('wtSub').textContent=last?(last.lbs+' lbs'):'';wtInit(last?last.lbs:165);wtInfo(last,avL,st.today);
  var wc=clear($('wtChart'));if(w.length>1){var W=320,H=100,PL=34,PT=14,all=w.map(function(x){return x.lbs}).concat(av),lo=Math.min.apply(null,all),hi=Math.max.apply(null,all),mn=lo-1,mx=hi+1;var s=svgEl('svg',{viewBox:'0 0 '+W+' '+(H+16),'class':'ch tapch',role:'img','aria-label':'Weight, 7-day average trend'});
    var Y=function(v){return PT+(1-(v-mn)/(mx-mn))*(H-PT-6)},X=function(i){return PL+6+i*(W-PL-16)/(w.length-1)};[hi,lo].forEach(function(v){var y=Y(v);s.append(svgEl('line',{x1:PL,x2:W,y1:y,y2:y,stroke:'rgba(255,255,255,.12)','stroke-dasharray':'2 3'}));var t=svgEl('text',{x:PL-4,y:y+3,'text-anchor':'end','font-size':9,fill:'#8796ab'});t.textContent=v.toFixed(1);s.append(t)});
    w.forEach(function(x,i){s.append(svgEl('circle',{cx:X(i),cy:Y(x.lbs),r:2.2,fill:'rgba(255,255,255,.35)'}))});
    var pts=av.map(function(v,i){return [X(i),Y(v)]});s.append(svgEl('polyline',{points:pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' '),fill:'none',stroke:'#5cf2b8','stroke-width':2.5,'stroke-linejoin':'round','stroke-linecap':'round'}));
    var rd=el('p','det tapread','Slide along the chart to see each day');var dots=[];
    pts.forEach(function(p,i){var c=svgEl('circle',{cx:p[0],cy:p[1],r:i===w.length-1?4.5:3,fill:'#5cf2b8'});var t=svgEl('title',{});t.textContent=w[i].date+': '+w[i].lbs+' lbs, avg '+av[i].toFixed(1);c.append(t);s.append(c);dots.push(c);
      if(i===0||i===w.length-1){var tx=svgEl('text',{x:Math.min(W-2,Math.max(PL+2,p[0])),y:p[1]-9,'text-anchor':i===w.length-1?'end':'start','font-size':9.5,'font-weight':600,fill:i===w.length-1?'#5cf2b8':'#e6f2fb'});tx.textContent=av[i].toFixed(1);s.append(tx)}});
    var gl=svgEl('line',{x1:0,x2:0,y1:PT-6,y2:H-4,stroke:'rgba(255,255,255,.35)','stroke-width':1,visibility:'hidden'});s.append(gl);var sel=function(i){dots.forEach(function(d){d.removeAttribute('stroke')});dots[i].setAttribute('stroke','#fff');dots[i].setAttribute('stroke-width','2');gl.setAttribute('x1',pts[i][0]);gl.setAttribute('x2',pts[i][0]);gl.setAttribute('visibility','visible');rd.textContent=dShort(w[i].date)+': '+w[i].lbs+' lbs · 7-day avg '+av[i].toFixed(1)};var at=function(e){var r=s.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,k=Math.round((x-PL-6)/((W-PL-16)/(w.length-1)));sel(Math.max(0,Math.min(w.length-1,k)))};s.style.touchAction='pan-y';s.style.userSelect='none';s.style.webkitUserSelect='none';s.style.cursor='crosshair';var dn=false;s.addEventListener('pointerdown',function(e){dn=true;try{s.setPointerCapture(e.pointerId)}catch(x){}at(e)});s.addEventListener('pointermove',function(e){if(dn||e.pointerType==='mouse')at(e)});s.addEventListener('pointerup',function(){dn=false});s.addEventListener('pointercancel',function(){dn=false});
    var l1=svgEl('text',{x:PL+6,y:H+13,'font-size':9,fill:'#8796ab'});l1.textContent=w[0].date.slice(5).replace('-','/');var l2=svgEl('text',{x:W-10,y:H+13,'font-size':9,fill:'#8796ab','text-anchor':'end'});l2.textContent=w[w.length-1].date.slice(5).replace('-','/');s.append(l1,l2);wc.append(s);wc.append(rd);
    var ch=avL-av[0];wc.append(el('p','det','Avg '+(ch>=0?'+':'')+ch.toFixed(1)+' lbs since '+dShort(w[0].date)+' · latest '+last.lbs+' lbs · green line = 7-day avg, dots = daily'))}
  var N=st.nutrition,T=N.totals,G=N.goals;$('nutSub').textContent=T.kcal+' / '+G.kcal+' cal';var isT=N.date===st.today;$('nutTitle').textContent=isT?'Fuel today':'Fuel';$('dLbl').textContent=isT?'Today':dShort(N.date);$('dNext').disabled=isT;$('dToday').hidden=isT;$('foodIn').placeholder=isT?'What did you eat? e.g. 300g rice, 8oz beef':'Add food to '+dShort(N.date);
  var rg=clear($('rings'));[['Calories',T.kcal,G.kcal,''],['Protein',T.protein,G.protein,'g'],['Carbs',T.carbs,G.carbs,'g'],['Fat',T.fat,G.fat,'g']].forEach(function(x){var d=el('div','ring');var b=el('b',null,x[1]+x[3]);d.append(b,document.createTextNode(x[0]+' · '+Math.round(x[1]/(x[2]||1)*100)+'%'));var bar=el('div','bar');var i=el('i');i.style.width=Math.min(100,x[1]/(x[2]||1)*100)+'%';i.style.background=x[0]==='Protein'?'#5cf2b8':'#5ad8ff';bar.append(i);d.append(bar);rg.append(d)});
  var sv=clear($('saved'));st.saved.forEach(function(m){var b=el('button');b.type='button';b.append(el('span',null,m.name),el('small',null,m.kcal+' cal · '+m.protein+'g P'));b.onclick=function(){b.disabled=true;act('log_saved_meal',{id:m.id,date:NDAY||undefined}).then(function(r){$('foodMsg').className='msg '+(r.ok?'ok':'bad');$('foodMsg').textContent=r.ok?'Logged '+m.name+'.':(r.error||'Not saved.');loadState()}).finally(function(){b.disabled=false})};sv.append(b)});
  var ml=clear($('meals'));if(!N.meals.length)ml.append(el('p','det',isT?'Nothing logged today yet.':'Nothing logged this day.'));N.meals.slice().reverse().forEach(function(m){var it=el('div','it');it.append(el('span','t',m.name),el('small',null,m.kcal+' cal · '+m.protein+'g'));var x=el('button','x','Remove');x.type='button';x.onclick=function(){x.disabled=true;act('delete_meal',{id:m.id}).then(loadState)};it.append(x);ml.append(it)});
  var wk=clear($('weekKcal'));bars(wk,N.week.map(function(d){return d.kcal}),N.week.map(function(d){return dShort(d.date).split(',')[0]}),{fmt:function(v){return Math.round(v)+''},full:function(v){return Math.round(v)+' cal'},values:true,hint:'Tap a day to open it',long:function(i){return dShort(N.week[i].date)},onTap:function(i){var d=N.week[i].date;NDAY=d===st.today?null:d;loadState()},label:'Calories, last 7 days',color:function(v){return v>=G.kcal*.9?'#5cf2b8':'rgba(90,216,255,.45)'}});wk.append(el('p','det','Calories, 7 days ending '+(isT?'today':dShort(N.date))+'. Green = within 10% of '+G.kcal+'.'))}
function renderTasks(tasks){var open=tasks.filter(function(t){return !t.done});$('taskSub').textContent=open.length+' open';var box=clear($('tasks'));var today=S.today;
  tasks.slice(0,40).forEach(function(t){var it=el('div','it'+(t.done?' done':''));var cb=el('input');cb.type='checkbox';cb.checked=t.done;cb.setAttribute('aria-label','Done: '+t.title);cb.onchange=function(){act(cb.checked?'complete_task':'reopen_task',{id:t.id}).then(loadState)};
    it.append(cb,el('span','t',t.title));if(t.due){var sm=el('small',(!t.done&&t.due<today)?'late':null,dShort(t.due));it.append(sm)}var x=el('button','x','Delete');x.type='button';x.onclick=function(){act('delete_task',{id:t.id}).then(loadState)};it.append(x);box.append(it)});
  if(!tasks.length)box.append(el('p','det','No tasks. Tell Jarvis to add one.'))}
function t12(t){if(!t)return '';var h=+t.slice(0,2),m=t.slice(3,5);return ((h%12)||12)+(m==='00'?'':':'+m)+(h<12?'a':'p')}
function dayName(d){if(!S)return dShort(d);if(d===S.today)return 'Today';if(d===shiftDay(S.today,1))return 'Tomorrow';return dShort(d)}
function renderSchedule(C){var box=clear($('upList'));if(!C||!C.connected){box.classList.add('mut');box.textContent='Not connected yet. Add your Work calendar link to see upcoming shifts here.';$('upSub').textContent='';return}
  if(C.error){box.append(el('p','det',C.error+'. Check the calendar link.'))}
  var ev=C.events||[],sh=ev.filter(function(e){return e.shift}),lim=shiftDay(S.today,7);var wk=sh.filter(function(e){return e.date<=lim});var hrs=wk.reduce(function(a,e){return a+e.hours},0);
  $('upSub').textContent=wk.length+' shift'+(wk.length===1?'':'s')+' · '+(Math.round(hrs*10)/10)+'h';$('upSub').title='Next 7 days';
  if(!sh.length){box.append(el('p','det','No shifts on the schedule yet.'))}
  sh.slice(0,6).forEach(function(e,i){var r=el('div','upRow'+(i===0?' next':''));var d=el('span','d',dayName(e.date));if(i===0){d.append(el('span','upTag','Next'))}
    var st=(e.note||'').replace(/^Server\\s*\\|\\s*/i,'');r.append(d,el('span','t',t12(e.start)+'–'+t12(e.end)),el('span','h',e.hours?e.hours+'h':''));if(st)r.append(el('small',null,'Section '+st));box.append(r)});
  var other=ev.filter(function(e){return !e.shift&&e.date<=lim}).slice(0,3);if(other.length){var a=el('div','upAlso');a.append(document.createTextNode('Also coming up: '));other.forEach(function(e,i){if(i)a.append(document.createTextNode(' · '));a.append(el('b',null,e.title),document.createTextNode(' '+dayName(e.date)+(e.start?' '+t12(e.start):'')))});box.append(a)}}
var SHTAB='up';function setShTab(t){SHTAB=t;$('tabUp').setAttribute('aria-selected',t==='up');$('tabRe').setAttribute('aria-selected',t==='re');$('paneUp').hidden=t!=='up';$('paneRe').hidden=t!=='re';$('upSub').hidden=t!=='up'}
// ---------- Phone notifications ----------
var swReg=null;if('serviceWorker' in navigator){navigator.serviceWorker.register('/jarvis/sw.js',{scope:'/jarvis'}).then(function(r){swReg=r;return r.pushManager&&r.pushManager.getSubscription()}).then(function(sub){if(sub&&Notification.permission==='granted')bellOn(true)}).catch(function(){})}
function bellOn(on){$('bell').setAttribute('aria-pressed',on?'true':'false');$('bellTx').textContent=on?'On':'Notify'}
function b64ToBytes(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function bellMsg(t){hint.textContent=t}
$('bell').onclick=function(){var ios=/iphone|ipad|ipod/i.test(navigator.userAgent),standalone=window.navigator.standalone||matchMedia('(display-mode: standalone)').matches;
  if(!('PushManager' in window)||!swReg){bellMsg(ios&&!standalone?'On iPhone: tap Share, then Add to Home Screen. Open Jarvis from there and tap Notify.':'This browser can’t do notifications.');return}
  Notification.requestPermission().then(function(p){if(p!=='granted'){bellMsg('Notifications are blocked. Allow them in Settings for Jarvis.');throw 0}return api('/jarvis/api/push-key')})
  .then(function(k){if(!k||!k.key){bellMsg('Notifications aren’t set up on the server yet.');throw 0}return swReg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToBytes(k.key)})})
  .then(function(sub){return act('push_subscribe',{sub:sub.toJSON()})}).then(function(){bellOn(true);bellMsg('Notifications on. Sending a test…');return act('push_test',{})})
  .then(function(r){bellMsg(r&&r.ok?'Test sent. You should get a ping.':((r&&r.error)||'Couldn’t send a test.'));loadState()}).catch(function(e){if(e!==0)bellMsg('Couldn’t turn on notifications.')})};
(function(){var vv=window.visualViewport;if(!vv)return;var r=document.documentElement;function fit(){r.style.setProperty('--vvh',vv.height+'px');r.style.setProperty('--vvt',vv.offsetTop+'px');if(document.body.classList.contains('typing')&&window.scrollY)window.scrollTo(0,0)}vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit);fit()})();
document.addEventListener('focusin',function(e){if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))document.body.classList.add('typing')});document.addEventListener('focusout',function(){setTimeout(function(){var a=document.activeElement;if(!a||!/INPUT|TEXTAREA/.test(a.tagName))document.body.classList.remove('typing');window.scrollTo(0,0)},60)});
var NDAY=null;function shiftDay(d,n){var t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
function loadState(){return api('/jarvis/api/state'+(NDAY?'?day='+NDAY:'')).then(function(st){S=st;renderWork(st.work);renderSchedule(st.schedule);renderTraining(st);renderTasks(st.tasks);renderReports(st.reports);renderGauges();setStatus()}).catch(function(){})}
function setStatus(){$('status').textContent='All systems online'}
$('sfDate').value=new Date().toLocaleDateString('en-CA');
$('shiftForm').onsubmit=function(e){e.preventDefault();var m=$('sfMsg');var v=[$('sfSales').value,$('sfCard').value,$('sfCash').value].map(parseFloat);if(v.some(function(x){return !(x>=0)})){m.className='msg bad';m.textContent='Fill in sales, card tips and cash tips (0 if none).';return}
  m.className='msg';m.textContent='Saving…';act('log_shift',{date:$('sfDate').value,sales:v[0],card_tips:v[1],cash_tips:v[2]}).then(function(r){if(r.ok){m.className='msg ok';m.textContent='Logged '+dShort(r.date)+': '+money(r.net)+' take-home.';['sfSales','sfCard','sfCash'].forEach(function(i){$(i).value=''});loadState();setTimeout(function(){var d=document.querySelector('.wlog');if(d)d.open=false},2500)}else{m.className='msg bad';m.textContent=r.error||'Not saved.'}}).catch(function(){m.className='msg bad';m.textContent='Not saved. Check your connection.'})};
$('wtForm').onsubmit=function(e){e.preventDefault();var v=parseFloat($('wtIn').value);if(!(v>50))return;act('log_weight',{lbs:v}).then(function(r){var ok=r&&!r.error&&r.ok!==false;var m=$('wtMsg');m.className='msg '+(ok?'ok':'bad');m.textContent=ok?'Logged '+v.toFixed(1)+' lbs \u2713':((r&&r.error)||'Could not save. Try again in a bit.');if(ok)$('wtIn').value='';loadState()})};
$('foodForm').onsubmit=function(e){e.preventDefault();var t=$('foodIn').value.trim();if(!t)return;var m=$('foodMsg');m.className='msg';m.textContent='Estimating…';
  act('log_food_text',{text:t,date:NDAY||undefined}).then(function(r){if(r.ok){$('foodIn').value='';m.className='msg ok';m.textContent='Logged: '+r.added.map(function(a){return a.name+' ('+a.kcal+' cal)'}).join(', ');loadState()}else{m.className='msg bad';m.textContent=r.error||'Not logged.'}})};
$('tabUp').onclick=function(){setShTab('up')};$('tabRe').onclick=function(){setShTab('re')};
$('dPrev').onclick=function(){NDAY=shiftDay((S&&S.nutrition.date)||S.today,-1);loadState()};
$('dNext').onclick=function(){var n=shiftDay(S.nutrition.date,1);NDAY=n>=S.today?null:n;loadState()};
$('dToday').onclick=function(){NDAY=null;loadState()};
$('taskForm').onsubmit=function(e){e.preventDefault();var t=$('taskIn').value.trim();if(!t)return;act('add_task',{title:t}).then(function(){$('taskIn').value='';loadState()})};

// ---------- Updates (reports from the Chief of Staff) ----------
function mdInline(parent,text){var parts=String(text).split(/(\\*\\*[^*]+\\*\\*)/);parts.forEach(function(p){if(/^\\*\\*[^*]+\\*\\*$/.test(p))parent.append(el('strong',null,p.slice(2,-2)));else parent.append(document.createTextNode(p))})}
function mdRender(box,md){var ul=null;String(md||'').split('\\n').forEach(function(line){var t=line.trim();if(!t){ul=null;return}
  if(/^#{1,4}\\s/.test(t)){ul=null;var h=el('h4');mdInline(h,t.replace(/^#+\\s*/,''));box.append(h);return}
  if(/^[-*]\\s/.test(t)){if(!ul){ul=el('ul');box.append(ul)}var li=el('li');mdInline(li,t.replace(/^[-*]\\s*/,''));ul.append(li);return}
  ul=null;var p=el('p');mdInline(p,t);box.append(p)})}
var seenAt='';try{seenAt=localStorage.getItem('jv_seen')||''}catch(e){}
// Jarvis presents new reports himself, in the center, with a one-line heads-up.
var HUE={cyan:'90,216,255',violet:'139,123,255',green:'92,242,184',amber:'255,181,71',red:'255,122,122'},TONE={good:'92,242,184',warn:'255,181,71',bad:'255,122,122','':'90,216,255'};
function reportCard(r){var c=el('div','card rep brief'+(r.data?' rich':''));var h=el('h3',null,r.title);h.append(el('small',null,new Date(r.at).toLocaleString('en-US',{weekday:'short',hour:'numeric',minute:'2-digit'})));
  var x=el('button','repX','Dismiss');x.type='button';x.onclick=function(){window.__rep=false;clear($('vis'));$('stage').classList.remove('answering')};c.append(h);
  if(r.data){richBrief(c,r)}else{mdRender(c,r.body)}repActions(c,r);c.append(x);return c}
function richBrief(c,r){var d=r.data,key='jv_chk_'+r.id,done={};try{done=JSON.parse(localStorage.getItem(key)||'{}')}catch(e){}
  if(d.headline)c.append(el('div','bHead',d.headline));
  if(d.psalm){var ps=el('div','bPsalm');var q=el('p','pv','“'+d.psalm.text+'”');ps.append(el('small',null,'📖 Today’s Proverb'),q,el('span','pr',d.psalm.ref+' · '+(d.psalm.version||'WEB')));
    if(d.prayer){var pp=el('div','pp');pp.append(el('b',null,'🙏 Prayer'),el('p',null,d.prayer));ps.append(pp)}c.append(ps)}
  if(d.stats&&d.stats.length){var g=el('div','bStats');d.stats.forEach(function(st){var t=el('div','bStat');t.style.setProperty('--h',TONE[st.tone]||TONE['']);t.append(el('small',null,st.label),el('b',null,String(st.value).replace(/\\*\\*/g,'')));if(st.note)t.append(el('span',null,String(st.note).replace(/\\*\\*/g,'')));g.append(t)});c.append(g)}
  (d.sections||[]).forEach(function(sec,si){var b=el('div','bSec');b.style.setProperty('--h',HUE[sec.tone]||HUE.cyan);var hd=el('div','bSecHd');hd.append(el('i',null,sec.icon||'•'),el('span',null,sec.title));b.append(hd);
    (sec.items||[]).forEach(function(it,ii){var k=si+'.'+ii;var row=el('button','bItem'+(done[k]?' done':''));row.type='button';var sp=el('span');mdInline(sp,it);row.append(el('em'),sp);
      row.onclick=function(){done[k]=!done[k];row.classList.toggle('done',!!done[k]);try{localStorage.setItem(key,JSON.stringify(done))}catch(e){}};b.append(row)});c.append(b)});
  if(d.one_thing){var o=el('div','bOne');o.append(el('small',null,'⚡ The one thing'),el('b',null,d.one_thing));c.append(o)}}
function presentReport(r,talk){if(!r)return;window.__rep=true;clearTimeout(window.__gT);var st=$('stage');st.classList.add('answering');you.textContent='';say.textContent='';var v=clear($('vis'));v.append(reportCard(r));
  var line=r.say||'';if(r.data&&!VOICE){line=''}if(talk&&line&&!busy&&!muted()){stopRec();setState('speaking','Say "Jarvis" or tap to cut in.');saying=line;say.textContent=line;speak(line,function(){saying='';after()})}else if(line){say.textContent=line}}
function muted(){return !VOICE}
function renderReports(list){var top=(list||[])[0];if(!top)return;if(top.at>seenAt){seenAt=top.at;try{localStorage.setItem('jv_seen',top.at)}catch(e){}
  if(renderReports.booted||Date.now()-Date.parse(top.at)<6*3600e3){presentReport(top,true)}}renderReports.booted=true}
function findReport(kind){var L=(S&&S.reports)||[];for(var i=0;i<L.length;i++){if(!kind||L[i].kind===kind)return L[i]}return null}
function repActions(c,r){if(r.kind!=='checkin')return;var row=S&&S.work&&(S.work.recent||[]).filter(function(x){return x.date===r.date})[0];
  var sh=S&&S.schedule&&(S.schedule.events||[]).filter(function(e){return e.date===r.date&&e.shift})[0];
  if(sh){var info=el('div','ciInfo');info.append(el('b',null,t12(sh.start)+'–'+t12(sh.end)),el('span',null,(sh.hours?sh.hours+'h · ':'')+(sh.note||'').replace(/^Server\\s*\\|\\s*/i,'Section ')));c.append(info)}
  if(row){var g=el('div','bStats');[['Sales',money0(row.sales),''],['Card tips',money0(row.card||0),''],['Cash tips',money0(row.cash||0),(row.pct||0)+'% total'],['Take-home',money(row.net),'after 6% tip-out']].forEach(function(x){var t=el('div','bStat');t.style.setProperty('--h','92,242,184');t.append(el('small',null,x[0]),el('b',null,x[1]));if(x[2])t.append(el('span',null,x[2]));g.append(t)});c.append(g);c.append(el('div','ciDone','✓ Logged'));return}
  var f=el('form','ciForm');var mk=function(lbl,ph){var l=el('label');l.append(el('span',null,lbl));var i=el('input');i.type='number';i.step='0.01';i.inputMode='decimal';i.placeholder=ph;l.append(i);f.append(l);return i};
  var iS=mk('Sales','0.00'),iC=mk('Card tips','0.00'),iK=mk('Cash tips','0.00');var b=el('button','pri','Log shift');b.type='submit';f.append(b);var msg=el('p','msg');
  f.onsubmit=function(e){e.preventDefault();var v=[iS,iC,iK].map(function(i){return parseFloat(i.value)||0});if(!v[0]){msg.className='msg bad';msg.textContent='Add your sales.';return}b.disabled=true;msg.className='msg';msg.textContent='Saving…';
    act('log_shift',{date:r.date,sales:v[0],card_tips:v[1],cash_tips:v[2]}).then(function(x){if(x&&x.ok){msg.className='msg ok';msg.textContent='Logged: '+money(x.net)+' take-home.';loadState().then(function(){presentReport(r,false)})}else{b.disabled=false;msg.className='msg bad';msg.textContent=(x&&x.error)||'Not saved.'}})};
  c.append(f,msg)}
function openShiftLog(d){var nb=document.querySelector('.nav button[data-tab=work]');if(nb&&getComputedStyle(nb.parentNode).display!=='none')nb.click();var w=document.querySelector('details.wlog');if(w){w.open=true;$('sfDate').value=d;setTimeout(function(){w.scrollIntoView({block:'center'});$('sfSales').focus()},60)}}

// ---------- Visual answers (charts and stat tiles from Jarvis) ----------
function fmtU(v,u){u=u||'';if(u==='$')return money0(v);if(u==='%')return Math.round(v*10)/10+'%';return (Math.round(v*10)/10)+(u?' '+u:'')}
function renderVisuals(list){var box=clear($('vis'));(list||[]).forEach(function(v){if(v.type==='report'){var rr=findReport(v.kind);if(rr){window.__rep=true;box.append(reportCard(rr))}return}var c=el('div','card');if(v.title)c.append(el('h2',null,v.title));
  if(v.type==='stats'){var g=el('div','vstats');(v.stats||[]).forEach(function(st){var d=el('div','vstat'+(st.tone?' '+st.tone:''));d.append(el('small',null,st.label),el('b',null,st.value));if(st.note)d.append(el('span',null,st.note));g.append(d)});c.append(g)}
  else{var L=(v.labels||[]).map(String),V=(v.values||[]).map(Number);var u=v.unit||'';
    if(v.kind==='hbar'){var mx=Math.max.apply(null,V.concat([v.target||0,1]));L.forEach(function(l,i){var r=el('div','hb');var t=el('div','t');var ii=el('i');ii.style.width=Math.max(1,V[i]/mx*100)+'%';t.append(ii);r.append(el('span',null,l),t,el('b',null,fmtU(V[i],u)));c.append(r)})}
    else if(v.kind==='line'&&V.length>1){var W=320,H=110,mn=Math.min.apply(null,V),mx2=Math.max.apply(null,V);if(mx2===mn){mx2+=1;mn-=1}var s=svgEl('svg',{viewBox:'0 0 '+W+' '+(H+16),'class':'ch',role:'img','aria-label':v.title||'chart'});
      var pts=V.map(function(x,i){return [i*(W-20)/(V.length-1)+10,H-((x-mn)/(mx2-mn))*(H-12)-2]});s.append(svgEl('polyline',{points:pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' '),fill:'none',stroke:'#5ad8ff','stroke-width':2,'stroke-linejoin':'round'}));
      pts.forEach(function(p,i){var cc=svgEl('circle',{cx:p[0],cy:p[1],r:3,fill:'#5ad8ff'});var t=svgEl('title',{});t.textContent=L[i]+': '+fmtU(V[i],u);cc.append(t);s.append(cc)});
      var a=svgEl('text',{x:10,y:H+13,'font-size':9,fill:'#8796ab'});a.textContent=L[0];var b=svgEl('text',{x:W-10,y:H+13,'font-size':9,fill:'#8796ab','text-anchor':'end'});b.textContent=L[L.length-1];s.append(a,b);c.append(s)}
    else{bars(c,V,L.map(function(l){return l.length>6?l.slice(0,6):l}),{values:V.length<=12,every:V.length>12?Math.ceil(V.length/8):0,label:v.title,color:function(x,avg){return v.target?(x>v.target?'#ffb547':'#5ad8ff'):(x>=avg?'#5ad8ff':'rgba(90,216,255,.45)')}})}}
  box.append(c)})}

// captions toggle (off by default: visuals first)
(function(){var on=false;try{on=localStorage.getItem('jv_cc')==='1'}catch(e){}var b=$('cc');function set(v){document.body.classList.toggle('cc',v);b.setAttribute('aria-pressed',String(v))}set(on);
  b.onclick=function(){on=!on;set(on);try{localStorage.setItem('jv_cc',on?'1':'0')}catch(e){}}})();

// ---------- Today gauges around the core ----------
var MNY=null;
function gauge(label,val,goal,fmt,col){var p=goal>0?Math.max(0,Math.min(1,val/goal)):0;var d=el('div','gauge');var s=svgEl('svg',{viewBox:'0 0 100 100',role:'img','aria-label':label+' '+fmt(val)+' of '+fmt(goal)});
  var R=40,C=2*Math.PI*R;s.append(svgEl('circle',{cx:50,cy:50,r:R,fill:'none',stroke:'rgba(140,200,255,.10)','stroke-width':7}));
  s.append(svgEl('circle',{cx:50,cy:50,r:R,fill:'none',stroke:col,'stroke-width':7,'stroke-linecap':'round','stroke-dasharray':(C*p).toFixed(1)+' '+C.toFixed(1),transform:'rotate(-90 50 50)'}));
  var t=svgEl('text',{x:50,y:52,'text-anchor':'middle','class':'gv'});t.textContent=fmt(val);s.append(t);var t2=svgEl('text',{x:50,y:66,'text-anchor':'middle','class':'gs'});t2.textContent='of '+fmt(goal);s.append(t2);
  d.append(s,document.createTextNode(label));return d}
function renderGauges(){var g=$('gauges');if(!g)return;g.textContent='';if(!S)return;var T=S.fuel_today||S.nutrition.totals,G=S.nutrition.goals,W=S.work.week;
  g.append(gauge('Week tips',W.net,1000,function(v){return '$'+Math.round(v)},W.net>=1000?'#5cf2b8':'#5ad8ff'));
  g.append(gauge('Calories',T.kcal,G.kcal,function(v){return Math.round(v)},'#8b7bff'));
  g.append(gauge('Protein',T.protein,G.protein,function(v){return Math.round(v)+'g'},'#5cf2b8'));
  if(MNY&&MNY.budget){var B=MNY.budget;g.append(gauge('Budget used',B.total_spent,B.total_budget,function(v){return '$'+Math.round(v)},B.total_spent>B.total_budget?'#ff7a7a':'#ffb547'))}}

// ---------- Jarvis voice ----------
var orb=$('orb'),stEl=$('st'),hint=$('hint'),you=$('you'),say=$('say'),jv=$('jv');
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
var interrupted=false,saying='',pendingAudio=null,rec=null,active=false,paused=false,state='off',mode='chat',buf='',interim='',silT=0,idleT=0,busy=false,voice=null,wakeLock=null,history=[],voiceOk=false,pendingSay=null;
try{history=JSON.parse(sessionStorage.getItem('jv_hist')||'[]')}catch(e){history=[]}
function setState(s,h){state=s;orb.dataset.st=s;stEl.textContent={off:VOICE?'Muted':'Ready',listening:'Listening',thinking:'Thinking',speaking:'Speaking',standby:'Standby'}[s]||s;if(h!=null)hint.textContent=h}
function pickVoice(){var vs=speechSynthesis.getVoices();var pref=['Daniel','Google UK English Male','Arthur','Oliver','Serena','Kate','Google UK English Female'];
  for(var i=0;i<pref.length;i++){for(var j=0;j<vs.length;j++){if(vs[j].name.indexOf(pref[i])===0)return vs[j]}}
  for(var k=0;k<vs.length;k++){if(/en-GB/i.test(vs[k].lang))return vs[k]}for(var m=0;m<vs.length;m++){if(/^en/i.test(vs[m].lang))return vs[m]}return null}
if('speechSynthesis' in window){voice=pickVoice();speechSynthesis.onvoiceschanged=function(){voice=pickVoice()}}
function utter(t){if(!voice&&'speechSynthesis' in window)voice=pickVoice();var u=new SpeechSynthesisUtterance(t);u.lang='en-GB';if(voice)u.voice=voice;u.rate=1.04;u.pitch=0.95;return u}
var audio=null,elOk=true,ttsNoted=false;
function ttsNote(m){if(ttsNoted)return;ttsNoted=true;var n=$('status');if(n)n.textContent=m}
var VOICE=false;
function stopSpeak(){sq=[];try{speechSynthesis.cancel()}catch(e){}if(audio){try{audio.pause()}catch(e){}audio=null}}
function ttsFetch(text){if(!elOk)return Promise.resolve(null);
  return fetch('/jarvis/api/tts',{method:'POST',headers:{'x-jarvis':'1','content-type':'application/json'},credentials:'same-origin',body:JSON.stringify({text:text})})
  .then(function(r){if(r.status===404){elOk=false;ttsNote('ElevenLabs key not found on the server, using backup voice.');return null}if(!r.ok){return r.json().catch(function(){return {}}).then(function(j){ttsNote('Backup voice: '+((j&&j.error)||('error '+r.status)));return null})}return r.blob()}).catch(function(){return null})}
function playItem(it,done){var fin=false;var finish=function(){if(fin)return;fin=true;done&&done()};
  (it.blobP||Promise.resolve(null)).then(function(b){if(interrupted){finish();return}if(!b){speakLocal(it.text,finish);return}
    var url=URL.createObjectURL(b);audio=new Audio(url);audio.onended=function(){URL.revokeObjectURL(url);audio=null;finish()};audio.onerror=function(){finish()};
    audio.play().then(function(){voiceOk=true}).catch(function(){pendingSay=it.text;pendingAudio=audio;hint.textContent='Tap anywhere once to turn on my voice.';finish()})})}
var sq=[],sqBusy=false,sqDone=false,sqCb=null;
function sqReset(){sq=[];sqBusy=false;sqDone=false;sqCb=null}
function sqPush(text){text=text.trim();if(!text||!VOICE)return;sq.push({text:text,blobP:ttsFetch(text)});sqPump()}
function sqPump(){if(sqBusy)return;if(!sq.length){if(sqDone&&sqCb){var c=sqCb;sqCb=null;c()}return}sqBusy=true;var it=sq.shift();playItem(it,function(){sqBusy=false;if(interrupted){sq=[];return}sqPump()})}
function speak(text,done){sqReset();sqDone=true;sqCb=done;sqPush(text);if(!text.trim()){var c=sqCb;sqCb=null;c&&c()}}
function speakLocal(text,done){if(!('speechSynthesis' in window)){done&&done();return}
  speechSynthesis.cancel();var u=utter(text),fin=false,started=false;var finish=function(){if(fin)return;fin=true;done&&done()};
  u.onstart=function(){started=true;voiceOk=true};u.onend=finish;u.onerror=finish;speechSynthesis.speak(u);
  if(!voiceOk)setTimeout(function(){if(!started&&!fin){try{speechSynthesis.cancel()}catch(e){};pendingSay=text;hint.textContent='Tap anywhere once to turn on my voice.';finish()}},1500)}
document.addEventListener('pointerdown',function(e){if(state==='speaking'&&voiceOk&&!(e.target&&e.target.closest&&e.target.closest('input,button,a,form,.sheet'))){interrupted=true;stopSpeak();busy=false;saying='';setState('listening','Go ahead.');startRec();return}if(voiceOk)return;if(pendingAudio){var pa=pendingAudio;pendingAudio=null;pendingSay=null;stopRec();setState('speaking','');pa.onended=function(){if(active&&!busy){setState(mode==='standby'?'standby':'listening','Go ahead.');startRec()}};pa.play().then(function(){voiceOk=true}).catch(function(){});return}if(!('speechSynthesis' in window))return;var t=pendingSay||' ';pendingSay=null;var u=utter(t);
  u.onstart=function(){voiceOk=true;if(t.trim()){stopRec();setState('speaking','')}};u.onend=u.onerror=function(){if(active&&!busy){setState(mode==='standby'?'standby':'listening','Go ahead.');startRec()}};speechSynthesis.speak(u)},true);
function isEcho(h){if(!saying)return false;var said=' '+saying.toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\\s+/g,' ')+' ';var w=h.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\\s+/).filter(function(x){return x.length>1});var fresh=w.filter(function(x){return said.indexOf(' '+x+' ')<0});return fresh.length<2}
function stopRec(){paused=true;try{rec&&rec.abort()}catch(e){}}
function startRec(){if(!active||!rec)return;paused=false;try{rec.start()}catch(e){}}
function alwaysOn(){return $('wake').getAttribute('aria-pressed')==='true'}
function armIdle(){clearTimeout(idleT);if(mode==='chat')idleT=setTimeout(function(){if(active&&!busy&&state==='listening'){mode='standby';setState('standby','Say "Jarvis" when you need me.')}},alwaysOn()?60000:8000)}
function build(){rec=new SR();rec.continuous=true;rec.interimResults=true;rec.lang='en-US';
  rec.onstart=function(){if(!busy&&state!=='speaking')setState(mode==='standby'?'standby':'listening',mode==='standby'?'Say "Jarvis" when you need me.':'Go ahead, I\\'m listening.')};
  rec.onresult=function(ev){var fin2='',int2='';for(var i=ev.resultIndex;i<ev.results.length;i++){var r=ev.results[i];if(r.isFinal)fin2+=' '+r[0].transcript;else int2+=r[0].transcript}
    if(state==='speaking'||state==='thinking'){var heard=(fin2+' '+int2).trim();var named=/\\bjarvis\\b/i.test(heard)&&!/\\bjarvis\\b/i.test(saying||'');if(named&&state==='speaking'){interrupted=true;stopSpeak();busy=false;saying='';buf='';interim='';setState('listening','Yes?');return}if(!heard||isEcho(heard))return;if(state==='thinking'||heard.split(/\\s+/).length<2){if(state==='speaking')return;return}
      interrupted=true;stopSpeak();busy=false;setState('listening','Go ahead.')}
    buf+=fin2;interim=int2;
    var shown=(buf+' '+interim).trim();if(mode==='chat'&&shown){you.textContent='\\u201c'+shown+'\\u201d'}clearTimeout(silT);silT=setTimeout(flush,1250);armIdle()};
  rec.onerror=function(e){if(e.error==='not-allowed'||e.error==='service-not-allowed'){active=false;setState('off','I need the microphone. Allow mic access for this site, then tap the core.')}};
  rec.onend=function(){if(active&&!paused){setTimeout(startRec,250)}}}
function flush(){var t=(buf+' '+interim).trim();buf='';interim='';if(!t||busy)return;
  if(mode==='standby'){var m=t.match(/\\b(?:hey |ok |okay )?jarvis\\b[,.!?]?\\s*(.*)$/i);if(!m)return;mode='chat';t=m[1].trim();
    if(!t){stopRec();setState('speaking');speak('Yes?',function(){startRec();setState('listening','Go ahead.')});return}}
  t=t.replace(/^(hey |ok |okay )?jarvis[,.!?]?\\s*/i,'');if(!t){setState('listening','Yes?');return}
  if(/^(stop listening|goodbye|bye jarvis|that's all|thats all|go to sleep)\\.?$/i.test(t)){end('Talk soon.');return}
  if(/^(show |open |read )?(me )?(my )?(updates|briefing|morning briefing|reports?)\\.?$/i.test(t)){var rb=findReport(/brief/i.test(t)?'briefing':'');if(rb){presentReport(rb,true);return}}
  ask(t)}
var askId=0;
function ask(t,img){try{var ae=document.activeElement;if(ae&&ae.blur&&/INPUT|TEXTAREA/.test(ae.tagName))ae.blur()}catch(e){}var my=++askId;busy=true;interrupted=false;jv.classList.add('active');clearTimeout(idleT);you.textContent='“'+t+'”';if(img){var yi=document.createElement('img');yi.src=img.url;yi.className='yimg';you.appendChild(yi)}say.textContent='';window.__rep=false;clear($('vis'));$('stage').classList.add('answering');setState('thinking','');
  history.push({role:'user',content:t+(img?' [photo attached]':'')});history=history.slice(-20);
  var full='',pend='',vis=[],started=false,changed=false;sqReset();saying='';
  function flushSentences(final){var m;while((m=pend.match(/^([\\s\\S]*?[.!?])(\\s+|$)/))&&(m[1].length>=28||final||/[.!?]\\s*$/.test(pend)&&m[1].length>=8)){if(!final&&m[2]===''&&pend.length===m[0].length)break;var sent=m[1];pend=pend.slice(m[0].length);startSpeak();sqPush(sent)}if(final&&pend.trim()){startSpeak();sqPush(pend);pend=''}}
  function startSpeak(){if(started)return;started=true;if(!VOICE){setState('off','');return}setState('speaking','Say "Jarvis" or tap to cut in.');startRec()}
  function finish(){if(my!==askId)return;busy=false;var a=full.trim()||'Done.';history.push({role:'assistant',content:a});try{sessionStorage.setItem('jv_hist',JSON.stringify(history))}catch(e){}
    if(changed)loadState();if(!started&&!full.trim()){startSpeak();sqPush('Done.')}sqDone=true;sqCb=function(){saying='';if(interrupted){interrupted=false;return}after()};sqPump()}
  fetch('/jarvis/chat-stream',{method:'POST',headers:{'x-jarvis':'1','content-type':'application/json'},credentials:'same-origin',body:JSON.stringify({messages:history,image:img?{media_type:img.media_type,data:img.data}:undefined})})
  .then(function(r){if(r.status===401){location.reload();throw new Error('signed out')}if(!r.ok||!r.body)throw new Error('stream');var rd=r.body.getReader(),dec=new TextDecoder(),buf='';
    function pump(){return rd.read().then(function(x){if(my!==askId){try{rd.cancel()}catch(e){}return}if(x.done){flushSentences(true);finish();return}buf+=dec.decode(x.value,{stream:true});var i;
      while((i=buf.indexOf('\\n'))>=0){var line=buf.slice(0,i);buf=buf.slice(i+1);if(!line.trim())continue;var ev;try{ev=JSON.parse(line)}catch(e){continue}
        if(ev.t==='text'){if(interrupted)continue;full+=ev.d;pend+=ev.d;saying=full;say.textContent=full;flushSentences(false)}
        else if(ev.t==='visual'){vis.push(ev.v);renderVisuals(vis)}
        else if(ev.t==='done'){changed=!!ev.changed}}
      return pump()})}
    return pump()})
  .catch(function(){if(my!==askId)return;if(full){flushSentences(true);finish();return}busy=false;say.textContent='I lost the connection. Say that again?';speak('I lost the connection. Say that again?',after)})}
function after(){busy=false;if(!VOICE){setState('off','');return}clearTimeout(window.__gT);window.__gT=setTimeout(function(){if(!busy&&state!=='speaking'&&!window.__rep)$('stage').classList.remove('answering')},20000);if(!active){setState('off','Tap the core to wake me.');return}setState(mode==='standby'?'standby':'listening',mode==='standby'?'Say "Jarvis" when you need me.':'Go ahead.');startRec();armIdle()}

// ---------- Barge-in on speaker: echo-cancelled mic level ----------
var vad={ctx:null,an:null,buf:null,base:0,n:0,loud:0,t:0};
function vadStart(){if(vad.ctx||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return;
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:false}}).then(function(st){
    var C=window.AudioContext||window.webkitAudioContext;if(!C)return;vad.ctx=new C();var src=vad.ctx.createMediaStreamSource(st);vad.an=vad.ctx.createAnalyser();vad.an.fftSize=1024;src.connect(vad.an);vad.buf=new Float32Array(vad.an.fftSize);
    setInterval(vadTick,50)}).catch(function(){})}
function vadLevel(){vad.an.getFloatTimeDomainData(vad.buf);var s=0;for(var i=0;i<vad.buf.length;i++)s+=vad.buf[i]*vad.buf[i];return Math.sqrt(s/vad.buf.length)}
function vadTick(){if(!vad.an)return;if(vad.ctx.state==='suspended'){try{vad.ctx.resume()}catch(e){}}var l=vadLevel();
  if(state!=='speaking'){vad.n=0;vad.loud=0;vad.base=0;return}
  vad.n++;if(vad.n<=8){vad.base=Math.max(vad.base,l);return}
  var th=Math.max(vad.base*2.2,0.035);if(l>th){vad.loud++}else{vad.loud=Math.max(0,vad.loud-1)}
  if(vad.loud>=5){vad.loud=0;interrupted=true;stopSpeak();busy=false;saying='';setState('listening','Go ahead.')}}
function begin(){if(!SR){setState('off','Voice needs Safari on iPhone or Chrome on your Mac. You can still type below.');return}
  active=true;mode=alwaysOn()?'chat':'standby';if(!rec)build();
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(function(w){wakeLock=w}).catch(function(){})}catch(e){}
  startRec();armIdle();vadStart()}
function end(msg){if(!VOICE){active=false;clearTimeout(idleT);clearTimeout(silT);stopRec();stopSpeak();setState('off','Type below.');return}active=false;clearTimeout(idleT);clearTimeout(silT);stopRec();try{wakeLock&&wakeLock.release()}catch(e){}
  if(msg){setState('speaking','');speak(msg,function(){setState('off','Tap the core to wake me.')})}else{stopSpeak();setState('off','Tap the core to wake me.')}}
orb.addEventListener('click',function(){if(!VOICE){try{$('txt').focus()}catch(e){}return}if(!active){begin();return}if(state==='speaking'){stopSpeak();after();return}if(state==='standby'){mode='chat';setState('listening','Go ahead.');armIdle()}});
function setVoice(on){VOICE=on;try{localStorage.setItem('jv_voice',on?'1':'0')}catch(e){}$('voice').setAttribute('aria-pressed',String(on));$('wake').hidden=!on;document.body.classList.toggle('textmode',!on);
  if(on){begin()}else{end('')}}
$('voice').addEventListener('click',function(){setVoice(!VOICE)});
var PIC=null,thumb=$('thumb');
function clearPic(){PIC=null;thumb.hidden=true;thumb.removeAttribute('src');$('file').value=''}
function pickPhoto(f){if(!f)return;var rd=new FileReader();rd.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);var u=c.toDataURL('image/jpeg',0.8);PIC={media_type:'image/jpeg',data:u.split(',')[1],url:u};thumb.src=u;thumb.hidden=false;$('txt').focus()};im.onerror=function(){say.textContent='I could not read that photo. Try another.'};im.src=rd.result};rd.readAsDataURL(f)}
$('pic').addEventListener('click',function(){$('file').click()});
$('file').addEventListener('change',function(){pickPhoto(this.files&&this.files[0])});
thumb.addEventListener('click',clearPic);
$('sos').onclick=function(){if(busy)return;mode='chat';ask('SOS. I am stuck and do not know where to start. Give me one tiny next step.')};
function go(){var t=$('txt').value.trim();if(busy||(!t&&!PIC))return;$('txt').value='';var img=PIC;clearPic();mode='chat';ask(t||'What is this? If it is food or a label, log it.',img)}
$('send').addEventListener('click',go);
(function(){var on=false;try{on=localStorage.getItem('jv_always')==='1'}catch(e){}$('wake').setAttribute('aria-pressed',String(on))})();
$('wake').addEventListener('click',function(){var on=!alwaysOn();this.setAttribute('aria-pressed',String(on));try{localStorage.setItem('jv_always',on?'1':'0')}catch(e){}mode=on?'chat':'standby';if(active){setState(on?'listening':'standby',on?'Go ahead.':'Say "Jarvis" when you need me.');armIdle()}});
$('txt').addEventListener('keydown',function(e){if(e.key==='Enter'){go()}});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'){if(active&&!busy&&state!=='speaking')startRec();loadState()}});

loadState();loadMoney(false);setInterval(loadState,60000);setInterval(function(){loadMoney(false)},600000);
setTimeout(function(){setVoice(VOICE)},400);
})();
</script></body></html>`;
