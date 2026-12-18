// BASKI DÜNYASI — Patron uygulaması (telefon / web): sayfa kabuğu + stil. İstemci mantığı src/baskidunyasi-app.js
// (→ /baskidunyasi/app.js). OTO SERVİS PRO'nun patron sayfasından AYRIDIR; yalnız aynı Supabase projesini Baskı Dünyası'nın
// kendi hesabıyla kullanır (tablolar bd_ önekli, RLS owner_id = auth.uid()).
//
// Giriş: Baskı Dünyası bilgisayar programındaki bulut hesabının e-posta + şifresi (Ayarlar → Bulut ve Telefon).
// Ekranlar: Özet, Kasa (hareketler + sil), Cariler (bakiye, ekstre), Siparişler, Daha (bankalar, kritik stok).
// Kayıt: kasaya giriş / çıkış, gider, cari tahsilat / ödeme (bd_patron_kaydet) — bilgisayara 2 dakika içinde iner.

export function baskiDunyasiPage(bulut) {
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>Patron · Baskı Dünyası</title>
<meta name="theme-color" content="#3B1F5C">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Baskı Patron">
<link rel="icon" href="/baskidunyasi/icon.svg">
<link rel="apple-touch-icon" href="/baskidunyasi/icon.svg">
<style>
:root{
  --bg:#F6F2EA;--card:#fff;--ink:#1C1C17;--sub:#6b6960;--line:#e6e1d6;--chip:#F4F0E8;
  --brand:#3B1F5C;--brand-2:#553977;--neon:#D9F52B;--neon-on:#191E00;--tint:#F9EDFF;
  --good:#006D30;--good-bg:#E3F8E6;--bad:#B91C1C;--bad-bg:#FFEDEA;--warn:#725B2B;--warn-bg:#FFEFD5;
  --r:16px;--font:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
}
@media (prefers-color-scheme:dark){:root{
  --bg:#120c19;--card:#1d1627;--ink:#f1edf6;--sub:#a59db2;--line:#2c2338;--chip:#251c31;--tint:#2a1f3a;
  --good:#4ade80;--good-bg:#12301d;--bad:#f87171;--bad-bg:#3a1717;--warn:#e9c27a;--warn-bg:#3a2d14;color-scheme:dark;
}}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{height:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 var(--font);overscroll-behavior-y:none}
button{font:inherit;color:inherit}
#app{min-height:100%;display:flex;flex-direction:column}
.yuk{flex:1;display:grid;place-items:center;color:var(--sub);gap:12px;padding:40px}
.spin{width:30px;height:30px;border:3px solid var(--line);border-top-color:var(--brand);border-radius:50%;animation:don .8s linear infinite}
@keyframes don{to{transform:rotate(360deg)}}

/* Giriş */
.giris{flex:1;display:flex;flex-direction:column}
.giris .ust{background:linear-gradient(140deg,var(--brand),var(--brand-2));color:#fff;padding:calc(env(safe-area-inset-top,0px) + 26px) 22px 26px}
.logo{display:flex;align-items:center;gap:10px;font-weight:800;font-size:15px}
.logo .lg{width:34px;height:34px;border-radius:10px;background:var(--neon);color:var(--neon-on);display:grid;place-items:center}
.logo .lg svg{width:20px;height:20px}
.giris h1{font-size:22px;margin:20px 0 4px}
.giris .ust p{margin:0;font-size:13px;opacity:.85}
.govde{padding:22px 20px calc(env(safe-area-inset-bottom,0px) + 24px);display:flex;flex-direction:column;gap:14px;max-width:460px;width:100%;margin:0 auto}
.alan{display:flex;flex-direction:column;gap:5px}
.alan>label{font-size:12px;font-weight:600;color:var(--sub)}
.alan input,.alan select,.alan textarea{border:1px solid var(--line);border-radius:12px;padding:12px 13px;font:16px var(--font);background:var(--card);color:var(--ink);width:100%}
.alan input:focus,.alan select:focus{outline:2px solid var(--brand);outline-offset:-1px}
.btn{background:var(--brand);color:#fff;border:0;border-radius:12px;padding:14px;font-weight:700;font-size:15px;cursor:pointer;width:100%}
.btn.neon{background:var(--neon);color:var(--neon-on)}
.btn.ghost{background:var(--chip);color:var(--ink)}
.btn[disabled]{opacity:.55}
.hata{background:var(--bad-bg);color:var(--bad);border-radius:11px;padding:10px 12px;font-size:13px}
.not{font-size:12px;color:var(--sub);text-align:center;line-height:1.55}

/* Kabuk */
.bar{flex:none;background:var(--brand);color:#fff;padding:calc(env(safe-area-inset-top,0px) + 12px) 16px 14px}
.bar .r1{display:flex;align-items:center;justify-content:space-between;gap:10px}
.bar .logo{font-size:13px}.bar .logo .lg{width:26px;height:26px;border-radius:8px}.bar .logo .lg svg{width:16px;height:16px}
.bar .yen{background:rgba(255,255,255,.14);border:0;color:#fff;border-radius:9px;padding:7px 10px;font-size:12px;font-weight:600;cursor:pointer}
.bar h2{margin:12px 0 0;font-size:20px}
.bar .alt{font-size:12px;opacity:.8;margin-top:2px}
#ekran{flex:1;overflow-y:auto;padding:13px 13px 90px;display:flex;flex-direction:column;gap:11px;max-width:640px;width:100%;margin:0 auto}
.hero{background:linear-gradient(140deg,var(--brand),var(--brand-2));color:#fff;border-radius:var(--r);padding:15px 16px}
.hero .l{font-size:12px;opacity:.8}
.hero .v{font-weight:800;font-size:28px;margin-top:2px;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.hero .d{display:inline-block;margin-top:8px;font-size:11.5px;font-weight:700;background:var(--neon);color:var(--neon-on);padding:3px 9px;border-radius:999px}
.hero .d.flat{background:rgba(255,255,255,.16);color:#fff}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.tile{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:11px 12px}
.tile .l{font-size:11.5px;color:var(--sub)}
.tile .v{font-weight:800;font-size:18px;margin-top:3px;font-variant-numeric:tabular-nums}
.good{color:var(--good)}.bad{color:var(--bad)}.warnc{color:var(--warn)}
.bl{font-size:11.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--sub);margin:6px 2px 0;display:flex;justify-content:space-between;align-items:center}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 13px}
.uyari{background:var(--warn-bg);color:var(--warn);border-radius:12px;padding:10px 12px;font-size:12.5px}
.list{display:flex;flex-direction:column;gap:7px}
.row{background:var(--card);border:1px solid var(--line);border-radius:13px;padding:10px 12px;display:flex;align-items:center;gap:11px;width:100%;text-align:left}
button.row{cursor:pointer}
.row .ic{width:32px;height:32px;border-radius:10px;flex:none;display:grid;place-items:center;font-weight:800;font-size:14px;background:var(--chip);color:var(--sub)}
.row .ic.in{background:var(--good-bg);color:var(--good)}.row .ic.out{background:var(--bad-bg);color:var(--bad)}
.row .mid{flex:1;min-width:0}
.row .mid b{font-size:13.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row .mid small{font-size:11.5px;color:var(--sub);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row .end{flex:none;text-align:right;font-weight:800;font-size:14px;font-variant-numeric:tabular-nums}
.row .end small{display:block;font-size:10.5px;font-weight:600;color:var(--sub)}
.sil{flex:none;border:0;background:var(--chip);color:var(--bad);width:32px;height:32px;border-radius:9px;cursor:pointer;display:grid;place-items:center}
.sil svg{width:16px;height:16px}
.bars{display:flex;align-items:flex-end;gap:6px;height:80px;margin-top:10px}
.bars .b{flex:1;display:flex;flex-direction:column;align-items:center;gap:5px}
.bars .b .bar2{width:100%;background:var(--chip);border-radius:5px;position:relative;height:60px}
.bars .b .bar2 i{position:absolute;bottom:0;left:0;right:0;background:var(--brand-2);border-radius:5px;opacity:.55}
.bars .b.on .bar2 i{background:var(--brand);opacity:1}
.bars .b small{font-size:10px;color:var(--sub)}
.ara{border:1px solid var(--line);border-radius:12px;padding:11px 13px;font:16px var(--font);background:var(--card);color:var(--ink);width:100%}
.seg{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}
.seg button{flex:none;border:1px solid var(--line);background:var(--card);border-radius:999px;padding:8px 13px;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap}
.seg button.on{background:var(--brand);color:#fff;border-color:var(--brand)}
.bos{text-align:center;color:var(--sub);font-size:13px;padding:28px 10px;line-height:1.6}
.rozet{display:inline-block;font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:999px;background:var(--tint);color:var(--brand)}
@media (prefers-color-scheme:dark){.rozet{color:#e5ccff}}

.fab{position:fixed;right:16px;bottom:calc(env(safe-area-inset-bottom,0px) + 76px);background:var(--neon);color:var(--neon-on);border:0;border-radius:999px;padding:14px 20px;font-weight:800;font-size:15px;box-shadow:0 10px 24px -8px rgba(59,31,92,.55);cursor:pointer;display:flex;align-items:center;gap:6px;z-index:5}
.tabbar{position:fixed;left:0;right:0;bottom:0;border-top:1px solid var(--line);background:var(--card);display:grid;grid-template-columns:repeat(5,1fr);padding:6px 2px calc(6px + env(safe-area-inset-bottom,0px));z-index:4}
.tab{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10px;color:var(--sub);font-weight:600;background:none;border:0;cursor:pointer;padding:3px 0}
.tab.on{color:var(--brand)}
@media (prefers-color-scheme:dark){.tab.on{color:var(--neon)}}
.tab svg{width:22px;height:22px}

.perde{position:fixed;inset:0;background:rgba(20,10,30,.45);z-index:10;display:flex;align-items:flex-end;justify-content:center}
.sayfa{background:var(--bg);width:100%;max-width:560px;max-height:92vh;overflow-y:auto;border-radius:20px 20px 0 0;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 18px);display:flex;flex-direction:column;gap:12px}
.sayfa h3{margin:0;font-size:18px;display:flex;justify-content:space-between;align-items:center}
.sayfa h3 button{border:0;background:var(--chip);border-radius:9px;padding:6px 10px;cursor:pointer;font-size:13px}
.tutar input{font-size:26px;font-weight:800;text-align:right;font-variant-numeric:tabular-nums}
.toast{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 140px);background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:12px;font-size:13.5px;font-weight:600;z-index:20;max-width:90%;text-align:center}
.toast.err{background:var(--bad);color:#fff}
</style>
</head>
<body>
<div id="app"><div class="yuk"><div class="spin"></div><div>Hazırlanıyor…</div></div></div>
<noscript><div style="padding:30px;text-align:center">Bu uygulama için tarayıcıda JavaScript açık olmalı.</div></noscript>
<script>window.BD_BULUT=${JSON.stringify(bulut)};</script>
<script type="module" src="/baskidunyasi/app.js"></script>
</body>
</html>`;
}

export const BD_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#3B1F5C"/><path fill="#D9F52B" d="M20 14h24v10H20z"/><path fill="#D9F52B" d="M14 26a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v16h-8v-6H22v6h-8z"/><path fill="#fff" d="M22 38h20v12H22z"/><circle cx="44" cy="30" r="2" fill="#3B1F5C"/></svg>`;
