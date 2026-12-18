// dumaner.com.tr/patron/ : OTO SERVİS PRO "Patron" (işletme sahibi) telefon uygulaması (web/PWA).
//
// Tabletten FARKI: tablet anon anahtar + token'lı fonksiyonlarla kısıtlı çalışır ve maliyet/kâr GÖRMEZ.
// Patron ise kendi Supabase hesabıyla (PC programındaki bulut hesabının AYNISI) e-posta+parola ile
// giriş yapar; RLS sayesinde yalnız kendi owner_id satırlarına TAM erişir (kâr/maliyet dâhil her şey).
// Bu yüzden "herkese açık kod" yoktur; sadece hesabın sahibi girebilir → her program için tek patron.
//
// Bu dosya yalnız HTML kabuğunu ve stilini üretir. Uygulama mantığı ayrı gerçek bir modüldedir
// (/patron/app.js, kaynağı src/patron-app.js) — böylece şablon kaçış sorunları olmaz. Proje anahtarı
// (anon) window.OSP_PROJELER ile verilir; app.js bununla createClient yapar ve auth oturumunu saklar.
//
// FAZ 1 (bu sürüm): Giriş, Özet, Serviste Araçlar (kâr dâhil), Kasa, Rapor, Stok uyarısı — hepsi
// mevcut bulut tablolarından okunur, salt görüntüleme. Finans sekmesi bir merkez (hub): Stok çalışır,
// Banka / Çek-Senet / Cariler / Tekrarlı gider kalemleri yeni tablolar gerektirdiği için "yakında".

export function patronPage(projeler) {
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>Patron · OTO SERVİS PRO</title>
<meta name="theme-color" content="#f57c00">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Patron">
<link rel="icon" href="/assets/oto-servis-pro/icon.svg">
<link rel="apple-touch-icon" href="/assets/oto-servis-pro/icon.svg">
<style>
:root{
  --app-bg:#f4f5f7;--card:#fff;--ink:#161b22;--sub:#6a7382;--line:#eceef1;
  --brand:#f57c00;--brand-700:#d96400;--navy:#141c2e;--navy-soft:#26304a;
  --good:#138a4a;--good-bg:#e6f5ec;--warn:#b45309;--warn-bg:#fbf0e0;
  --info:#2563c9;--info-bg:#e7eefb;--purple:#6d28d9;--purple-bg:#efe9fc;--chip:#f1f3f6;
  --r:16px;--display:"Space Grotesk","Inter",system-ui,sans-serif;--font:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){
  --app-bg:#0d111a;--card:#161c28;--ink:#eef1f6;--sub:#9aa3b2;--line:#242b3a;
  --navy:#0b0f18;--navy-soft:#1b2436;--good-bg:#10311f;--warn-bg:#3a2a12;--info-bg:#13233f;--purple-bg:#241a3d;--chip:#1e2533;color-scheme:dark;
}}
:root[data-theme="dark"]{
  --app-bg:#0d111a;--card:#161c28;--ink:#eef1f6;--sub:#9aa3b2;--line:#242b3a;
  --navy:#0b0f18;--navy-soft:#1b2436;--good-bg:#10311f;--warn-bg:#3a2a12;--info-bg:#13233f;--purple-bg:#241a3d;--chip:#1e2533;color-scheme:dark;
}
*{box-sizing:border-box}
html,body{height:100%}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--app-bg);color:var(--ink);font:15px/1.45 var(--font);overscroll-behavior-y:none}
#app{min-height:100%;display:flex;flex-direction:column}
.yukleniyor{flex:1;display:grid;place-items:center;color:var(--sub);gap:14px}
.spin{width:30px;height:30px;border:3px solid var(--line);border-top-color:var(--brand);border-radius:50%;animation:don .8s linear infinite}
@keyframes don{to{transform:rotate(360deg)}}

/* ---- Giriş ---- */
.giris{flex:1;display:flex;flex-direction:column}
.giris .ust{background:linear-gradient(135deg,var(--brand),var(--brand-700));color:#fff;padding:calc(env(safe-area-inset-top,0px) + 20px) 20px 22px}
.giris .ust .mark{display:flex;align-items:center;gap:8px;font:800 12px var(--display);letter-spacing:.02em}
.giris .ust .mark .lg{width:22px;height:22px;border-radius:7px;background:#fff;display:grid;place-items:center;overflow:hidden;flex:none}
.giris .ust .mark .lg svg{width:22px;height:22px}
.giris .ust h1{font-family:var(--display);font-weight:700;font-size:22px;margin:16px 0 2px}
.giris .ust p{margin:0;font-size:12.5px;opacity:.9}
.giris .govde{flex:1;overflow-y:auto;padding:22px 20px calc(env(safe-area-inset-bottom,0px) + 24px);display:flex;flex-direction:column;gap:16px;max-width:460px;width:100%;margin:0 auto}
.foto-yeri{position:relative;width:84px;height:84px;margin:4px auto 0}
.foto-yeri .daire{width:84px;height:84px;border-radius:24px;background:linear-gradient(135deg,var(--brand),var(--brand-700));display:grid;place-items:center;color:#fff;font:700 28px var(--display);box-shadow:0 12px 26px -10px rgba(245,124,0,.6);overflow:hidden}
.foto-yeri .daire img{width:100%;height:100%;object-fit:cover}
.foto-yeri .roz{position:absolute;right:-6px;bottom:-6px;width:28px;height:28px;border-radius:50%;background:var(--card);border:1.5px solid var(--line);display:grid;place-items:center;color:var(--sub)}
.firma-kimlik{text-align:center}
.firma-kimlik b{font-family:var(--display);font-weight:700;font-size:20px;color:var(--ink);display:block}
.firma-kimlik span{font-size:11.5px;color:var(--sub);line-height:1.5;display:block;margin-top:4px}
.giris-not{font-size:11.5px;color:var(--sub);text-align:center;line-height:1.55;border-top:1px solid var(--line);padding-top:14px}
.giris-not b{color:var(--ink)}
.alan{display:flex;flex-direction:column;gap:5px}
.alan label{font-size:11.5px;font-weight:600;color:var(--sub)}
.alan input{border:1px solid var(--line);border-radius:12px;padding:12px 14px;font:16px var(--font);background:var(--card);color:var(--ink)}
.alan input:focus{outline:2px solid var(--brand);outline-offset:-1px}
.btn{background:linear-gradient(var(--brand),var(--brand-700));color:#fff;border:0;border-radius:12px;padding:14px;font:700 15px var(--display);cursor:pointer}
.btn:active{filter:brightness(.95)}
.btn[disabled]{opacity:.55}
.hata{background:var(--warn-bg);color:var(--warn);border-radius:11px;padding:10px 12px;font-size:12.5px;text-align:center}
.ipucu{font-size:11px;color:var(--sub);text-align:center}

/* ---- Uygulama kabuğu ---- */
.appbar{flex:none;background:var(--navy);color:#fff;padding:calc(env(safe-area-inset-top,0px) + 12px) 16px 13px}
.appbar.brand{background:linear-gradient(135deg,var(--brand),var(--brand-700))}
.appbar .r1{display:flex;align-items:center;justify-content:space-between;gap:10px}
.appbar .mark{display:flex;align-items:center;gap:8px;font:800 12px var(--display);min-width:0}
.appbar .mark .lg{width:20px;height:20px;border-radius:6px;background:#fff;color:var(--brand);display:grid;place-items:center;overflow:hidden;flex:none}
.appbar .mark .lg svg{width:20px;height:20px}
.appbar .mark span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.appbar .live{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;opacity:.95;flex:none}
.appbar .live i{width:7px;height:7px;border-radius:50%;background:#41e08a;box-shadow:0 0 0 3px rgba(65,224,138,.25)}
.appbar .cik{flex:none;background:rgba(255,255,255,.14);border:0;color:#fff;border-radius:9px;padding:7px 9px;cursor:pointer;display:inline-flex;align-items:center;gap:5px;font:600 12px var(--font)}
.appbar .cik svg{width:15px;height:15px}
.appbar h2{margin:11px 0 2px;font-family:var(--display);font-size:20px;font-weight:700}
.appbar .alt{font-size:12.5px;opacity:.85}
.appbar .geri{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;opacity:.9;background:none;border:0;color:#fff;cursor:pointer;padding:0}
.appbar .geri svg{width:16px;height:16px}

#ekran{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:13px 13px 15px;display:flex;flex-direction:column;gap:11px;max-width:620px;width:100%;margin:0 auto}
.yiv{display:grid;place-items:center;padding:40px 0;color:var(--sub)}

.hero{background:linear-gradient(140deg,var(--navy),var(--navy-soft));color:#fff;border-radius:var(--r);padding:15px 16px}
.hero.ok{background:linear-gradient(140deg,#0f6b3a,#138a4a)}
.hero.warn{background:linear-gradient(140deg,#9a4a06,#c96a10)}
.hero .l{font-size:12px;opacity:.82}
.hero .v{font-family:var(--display);font-weight:700;font-size:28px;letter-spacing:-.01em;margin-top:3px;font-variant-numeric:tabular-nums}
.hero .d{display:inline-flex;align-items:center;gap:5px;margin-top:8px;font-size:11.5px;font-weight:600;color:#7ff0ab;background:rgba(65,224,138,.14);padding:3px 9px;border-radius:999px}
.hero .d.flat{color:#cbd5e5;background:rgba(255,255,255,.12)}

.g2{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.tile{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:11px 12px}
.tile .l{font-size:11.5px;color:var(--sub)}
.tile .v{font-family:var(--display);font-weight:700;font-size:18px;margin-top:4px;color:var(--ink);font-variant-numeric:tabular-nums}
.tile .v.good{color:var(--good)}.tile .v.warn{color:var(--warn)}.tile .v.info{color:var(--info)}

.bl{font:700 11.5px var(--font);letter-spacing:.04em;text-transform:uppercase;color:var(--sub);margin:4px 2px -1px;display:flex;justify-content:space-between}

.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 13px}
.bars{display:flex;align-items:flex-end;gap:6px;height:76px;margin-top:11px}
.bars .b{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}
.bars .b .bar{width:100%;background:var(--chip);border-radius:5px 5px 3px 3px;position:relative;min-height:3px}
.bars .b .bar>i{position:absolute;bottom:0;left:0;right:0;background:color-mix(in srgb,var(--brand) 55%,#ffd9ad);border-radius:5px 5px 3px 3px}
.bars .b.on .bar>i{background:linear-gradient(var(--brand),var(--brand-700))}
.bars .b small{font-size:10px;color:var(--sub)}.bars .b.on small{color:var(--brand-700);font-weight:700}

.list{display:flex;flex-direction:column;gap:8px}
.item{background:var(--card);border:1px solid var(--line);border-radius:13px;padding:10px 12px;display:flex;align-items:center;gap:11px}
.plate{flex:none;display:inline-flex;align-items:stretch;border:2px solid var(--ink);border-radius:5px;overflow:hidden;font:800 11px/1 ui-monospace,Menlo,Consolas,monospace}
.plate i{background:#0b63c6;color:#fff;font:700 8px/1 system-ui;font-style:normal;padding:0 4px;display:flex;align-items:flex-end;padding-bottom:4px}
.plate span{padding:5px 6px 4px;background:var(--card);color:var(--ink);white-space:nowrap}
.item .mid{flex:1;min-width:0}
.item .mid b{font-size:13px;color:var(--ink);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.item .mid small{font-size:11.5px;color:var(--sub)}
.item .end{flex:none;text-align:right}
.item .end .amt{font-family:var(--display);font-weight:700;font-size:14px;color:var(--ink);font-variant-numeric:tabular-nums}
.item .end .k{font-size:10.5px;margin-top:3px}.k.good{color:var(--good)}.k.warn{color:var(--warn)}
.badge{display:inline-block;font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px;margin-top:4px}
.b-kabul{color:var(--info);background:var(--info-bg)}.b-islemde{color:var(--brand-700);background:var(--warn-bg)}
.b-parca_bekleniyor{color:var(--warn);background:var(--warn-bg)}.b-hazir{color:var(--good);background:var(--good-bg)}

.pay{display:flex;flex-direction:column;gap:11px}
.pay .pl{display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px}
.pay .pl b{color:var(--ink)}.pay .pl span{color:var(--sub);font-variant-numeric:tabular-nums;font-weight:600}
.track{height:9px;border-radius:6px;background:var(--chip);overflow:hidden}
.track>i{display:block;height:100%;border-radius:6px}
.track>i.nakit{background:#138a4a}.track>i.kart{background:#f57c00}.track>i.havale{background:#2563c9}

.flow{display:flex;align-items:center;gap:10px}
.flow .dk{width:30px;height:30px;border-radius:9px;flex:none;display:grid;place-items:center;background:var(--chip);color:var(--sub);font-weight:700;font-size:12px}
.flow .dk.in{background:var(--good-bg);color:var(--good)}.flow .dk.out{background:var(--warn-bg);color:var(--warn)}
.flow .t{flex:1;min-width:0}.flow .t b{font-size:12.5px;color:var(--ink);display:block}.flow .t small{font-size:11px;color:var(--sub)}
.flow .amt{font-family:var(--display);font-weight:700;font-size:13.5px;font-variant-numeric:tabular-nums}
.amt.in{color:var(--good)}.amt.out{color:var(--warn)}

.hub{display:flex;flex-direction:column;gap:8px}
.huli{background:var(--card);border:1px solid var(--line);border-radius:13px;padding:11px 12px;display:flex;align-items:center;gap:11px;width:100%;text-align:left;font:inherit;color:inherit;cursor:pointer}
.huli:disabled{cursor:default;opacity:.72}
.huli .hi{width:34px;height:34px;border-radius:10px;flex:none;display:grid;place-items:center}
.huli .hi svg{width:18px;height:18px}
.hi.a{background:var(--info-bg);color:var(--info)}.hi.b{background:var(--purple-bg);color:var(--purple)}.hi.c{background:var(--good-bg);color:var(--good)}.hi.d{background:var(--warn-bg);color:var(--warn)}
.huli .ht{flex:1;min-width:0}.huli .ht b{font-size:13px;color:var(--ink);display:block}.huli .ht small{font-size:11px;color:var(--sub)}
.huli .sag{font-size:11px;color:var(--sub);flex:none;display:flex;align-items:center;gap:6px}
.huli .yakinda{font-size:10px;font-weight:700;color:var(--sub);background:var(--chip);border-radius:999px;padding:2px 8px;white-space:nowrap}
.huli .uyari{font-size:10px;font-weight:700;color:#fff;background:var(--warn);border-radius:999px;padding:3px 9px;white-space:nowrap}

.bos{text-align:center;color:var(--sub);font-size:13px;padding:30px 10px;line-height:1.6}

/* segment, ilerleme, ekle butonu */
.seg{display:flex;background:var(--chip);border-radius:11px;padding:3px;gap:3px;margin:2px 0}
.seg button{flex:1;text-align:center;font:600 12.5px var(--font);color:var(--sub);padding:8px 0;border-radius:9px;border:0;background:none;cursor:pointer}
.seg button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 3px rgba(16,20,30,.12)}
.prog{height:7px;border-radius:5px;background:var(--chip);overflow:hidden;margin-top:7px}
.prog>i{display:block;height:100%;background:linear-gradient(var(--brand),var(--brand-700));border-radius:5px}
.ekle{display:flex;align-items:center;justify-content:center;gap:7px;width:100%;background:none;border:1.5px dashed var(--line);color:var(--brand-700);border-radius:12px;padding:12px;font:700 13px var(--font);cursor:pointer;margin-top:2px}
.ekle svg{width:17px;height:17px}
.dol{background:linear-gradient(var(--brand),var(--brand-700));color:#fff;border:0}
.cst{display:inline-block;font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px;margin-top:4px}
.cst-portfoyde{color:var(--info);background:var(--info-bg)}.cst-tahsil,.cst-odendi{color:var(--good);background:var(--good-bg)}
.cst-karsiliksiz,.cst-iade{color:var(--warn);background:var(--warn-bg)}.cst-ciro{color:var(--purple);background:var(--purple-bg)}
.uyari-kart{border-color:color-mix(in srgb,var(--warn) 35%,var(--line));background:var(--warn-bg)}

/* alt sayfa (sheet) + form */
.sheet-bg{position:fixed;inset:0;background:rgba(10,14,22,.5);z-index:20;display:flex;align-items:flex-end;opacity:0;transition:opacity .18s}
.sheet-bg.ac{opacity:1}
.sheet{background:var(--app-bg);width:100%;max-width:620px;margin:0 auto;border-radius:20px 20px 0 0;max-height:92%;overflow-y:auto;padding:8px 16px calc(18px + env(safe-area-inset-bottom,0px));transform:translateY(100%);transition:transform .22s cubic-bezier(.2,.8,.2,1)}
.sheet-bg.ac .sheet{transform:translateY(0)}
.sheet .tut{width:38px;height:4px;border-radius:3px;background:var(--line);margin:6px auto 10px}
.sheet h3{font-family:var(--display);font-size:17px;margin:2px 0 14px;display:flex;align-items:center;justify-content:space-between}
.sheet h3 .x{background:var(--chip);border:0;color:var(--sub);width:28px;height:28px;border-radius:50%;font-size:17px;cursor:pointer;line-height:1}
.f{display:flex;flex-direction:column;gap:12px}
.f label{font-size:11.5px;font-weight:600;color:var(--sub);display:block;margin-bottom:5px}
.f input,.f select{width:100%;border:1px solid var(--line);border-radius:11px;padding:11px 12px;font:16px var(--font);background:var(--card);color:var(--ink)}
.f input:focus,.f select:focus{outline:2px solid var(--brand);outline-offset:-1px}
.f .big{font-family:var(--display);font-weight:700;font-size:20px}
.f-iki{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.f .chips{display:flex;gap:7px;flex-wrap:wrap}
.f .chip{font:600 12.5px var(--font);color:var(--sub);background:var(--card);border:1px solid var(--line);border-radius:999px;padding:8px 13px;cursor:pointer}
.f .chip.on{background:var(--brand);color:#fff;border-color:var(--brand)}
.f .kaydet{background:linear-gradient(var(--brand),var(--brand-700));color:#fff;border:0;border-radius:12px;padding:14px;font:700 15px var(--display);cursor:pointer;margin-top:4px}
.f .kaydet[disabled]{opacity:.55}
.f .ipt{font-size:11px;color:var(--sub);text-align:center}
.f .hta{background:var(--warn-bg);color:var(--warn);border-radius:10px;padding:9px 11px;font-size:12px;text-align:center}
.tapcard{cursor:pointer}.tapcard:active{filter:brightness(.97)}

.tabbar{flex:none;border-top:1px solid var(--line);background:var(--card);display:grid;grid-template-columns:repeat(5,1fr);padding:7px 2px calc(7px + env(safe-area-inset-bottom,0px))}
.tab{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:9.5px;color:var(--sub);font-weight:600;background:none;border:0;cursor:pointer;padding:3px 0}
.tab.on{color:var(--brand-700)}.tab svg{width:21px;height:21px}
</style>
</head>
<body>
<div id="app"><div class="yukleniyor"><div class="spin"></div><div>Hazırlanıyor…</div></div></div>
<noscript><div style="padding:30px;text-align:center">Bu uygulama için tarayıcıda JavaScript açık olmalı.</div></noscript>
<script>window.OSP_PROJELER=${JSON.stringify(projeler)};</script>
<script type="module" src="/patron/app.js"></script>
</body>
</html>`;
}
