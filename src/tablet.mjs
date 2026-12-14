// dumaner.com.tr/tablet/ : OTO SERVİS PRO lift tabletlerinin servis ekranı (web).
// Eşleştirme: ana PC "Kod Üret" ile 8 haneli kod/karekod verir. Karekod adresi:
//   https://dumaner.com.tr/tablet/#<supabase proje kodu>.<8 haneli kod>
// Tablet kodu okutur -> tablet_baglan ile 30 gün geçerli token alır (localStorage'da saklanır).
// Sonraki açılışlarda token'la tablet_oturum doğrulanır. Veriler YALNIZ token fonksiyonlarından
// gelir (tablet_servisler / tablet_servis); tablete hiç doğrudan tablo erişimi yoktur, bu yüzden
// maliyet/kâr tablete asla ulaşmaz. Bu aşama (Faz 3) salt okunurdur: liste, arama, servis detayı.

export function tabletPage(projeler) {
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>Servis Tableti</title>
<meta name="theme-color" content="#0b1628">
<link rel="icon" href="/assets/oto-servis-pro/icon.svg">
<style>
:root{--bg:#f3f5f8;--card:#fff;--ink:#0f1b2d;--mute:#5d6b7e;--line:#e3e8ef;--acc:#f57c00;--acc-soft:#fff3e6;--ok:#15803d;--err:#b91c1c}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,Inter,sans-serif}
.wrap{max-width:820px;margin:0 auto;padding:16px 16px 48px}
.top{position:sticky;top:0;z-index:5;background:#0b1628;color:#fff;padding:12px 16px}
.top .in{max-width:820px;margin:0 auto;display:flex;gap:12px;align-items:center}
.top .logo{width:40px;height:40px;border-radius:10px;background:#fff;display:grid;place-items:center;overflow:hidden;flex:none}
.top .logo svg{width:40px;height:40px}
.top .t{flex:1;min-width:0}
.top .t b{display:block;font-size:17px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.top .t small{display:block;color:#b8c3d4;font-size:13px}
.top button{flex:none;background:#1b2a42;color:#fff;border:0;border-radius:10px;padding:10px 12px;font:600 15px system-ui;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.top button svg{width:18px;height:18px}
.ara{display:flex;gap:8px;margin:14px 0 6px}
.ara input{flex:1;min-width:0;border:1px solid var(--line);border-radius:12px;padding:12px 14px;font:16px system-ui;background:var(--card)}
.ara button{flex:none;background:var(--acc);color:#fff;border:0;border-radius:12px;padding:0 18px;font:600 16px system-ui;cursor:pointer}
.sekme{display:flex;gap:8px;margin:6px 0 10px;color:var(--mute);font-size:14px;font-weight:600}
.liste{display:grid;gap:10px}
.kart{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;cursor:pointer;display:flex;gap:12px;align-items:center;text-align:left;width:100%;font:inherit;color:inherit}
.kart:active{background:#eef1f5}
.kart .s{flex:1;min-width:0}
.kart .plaka{display:inline-flex;align-items:stretch;border:2px solid #111;border-radius:5px;overflow:hidden;font:700 14px/1 ui-monospace,Menlo,Consolas,monospace;margin-bottom:6px}
.kart .plaka i{background:#1d4ed8;color:#fff;font:700 8px/1 system-ui;font-style:normal;padding:0 4px;display:flex;align-items:flex-end;padding-bottom:3px}
.kart .plaka span{padding:5px 8px;background:#fff}
.kart .s b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kart .s small{color:var(--mute);font-size:13px}
.kart .r{text-align:right;white-space:nowrap}
.kart .r .tut{font-weight:700;font-variant-numeric:tabular-nums}
.kart .r .ok{color:var(--mute);font-size:20px;margin-left:6px}
.rozet{display:inline-block;font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;margin-bottom:6px}
.r-kabul{background:#dbeafe;color:#1d4ed8}
.r-islemde{background:var(--acc-soft);color:#b45309}
.r-parca_bekleniyor{background:#fee2e2;color:#b91c1c}
.r-hazir{background:#dcfce7;color:#15803d}
.r-teslim{background:#e5e7eb;color:#4b5563}
.bos{color:var(--mute);text-align:center;padding:30px 16px;background:var(--card);border-radius:14px;border:1px solid var(--line)}
/* detay */
.geri{display:inline-flex;align-items:center;gap:6px;background:none;border:0;color:var(--acc);font:600 15px system-ui;cursor:pointer;padding:6px 0;margin:4px 0 8px}
.geri svg{width:18px;height:18px}
.bas{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px}
.bas .plaka{display:inline-flex;align-items:stretch;border:2px solid #111;border-radius:6px;overflow:hidden;font:700 17px/1 ui-monospace,Menlo,Consolas,monospace;margin-bottom:8px}
.bas .plaka i{background:#1d4ed8;color:#fff;font:700 9px/1 system-ui;font-style:normal;padding:0 4px;display:flex;align-items:flex-end;padding-bottom:3px}
.bas .plaka span{padding:6px 10px;background:#fff}
.bas h1{margin:0;font-size:20px}
.bas .alt{color:var(--mute);font-size:14px;margin-top:2px}
.ozet{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.ozet div{background:var(--bg);border-radius:10px;padding:10px 12px}
.ozet small{display:block;color:var(--mute);font-size:12px}
.ozet b{font-size:15px}
.sik{margin-top:12px;background:var(--acc-soft);border:1px solid #fcd9b0;border-radius:10px;padding:10px 12px}
.sik small{display:block;color:#b45309;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.04em}
h2{font-size:16px;margin:22px 4px 10px}
h3{font-size:12px;color:var(--mute);text-transform:uppercase;letter-spacing:.05em;margin:14px 4px 6px}
.kalem{background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden}
.sat{display:flex;gap:10px;padding:11px 14px;border-bottom:1px dashed var(--line);font-size:15px;align-items:flex-start}
.sat:last-child{border-bottom:0}
.sat.pas{opacity:.5}
.sat .a{flex:1;min-width:0}
.sat .a small{display:block;color:var(--mute);font-size:13px}
.sat .f{white-space:nowrap;font-variant-numeric:tabular-nums;font-weight:600}
.topkutu{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-top:14px}
.topsat{display:flex;justify-content:space-between;padding:5px 0;font-size:15px}
.topsat.g{font-weight:700;font-size:18px;border-top:1px solid var(--line);margin-top:6px;padding-top:10px}
.topsat .mute{color:var(--mute)}
.not{color:var(--mute);font-size:12px;margin-top:8px}
.fotolar{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin-top:6px}
.fotolar button{padding:0;border:0;border-radius:10px;overflow:hidden;aspect-ratio:1;background:#dfe4ea;cursor:zoom-in;position:relative}
.fotolar img{width:100%;height:100%;object-fit:cover;display:block}
.fotolar .gizli-rozet{position:absolute;top:4px;left:4px;background:rgba(0,0,0,.6);color:#fff;font:600 10px system-ui;padding:2px 6px;border-radius:6px}
.buyuk{position:fixed;inset:0;background:rgba(0,0,0,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:20;padding:16px}
.buyuk img{max-width:100%;max-height:80vh;border-radius:8px}
.buyuk p{color:#fff;margin:10px 0 0;text-align:center}
.buyuk .kapat{position:absolute;top:12px;right:12px;background:#fff;border:0;border-radius:999px;width:42px;height:42px;font-size:24px;line-height:1;cursor:pointer}
.buyuk .ok-s,.buyuk .ok-o{position:absolute;top:50%;transform:translateY(-50%);background:rgba(255,255,255,.85);border:0;border-radius:999px;width:44px;height:44px;font-size:26px;cursor:pointer}
.buyuk .ok-s{left:8px}.buyuk .ok-o{right:8px}
/* eşleştirme / durum */
.orta{max-width:460px;margin:8vh auto 0;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:28px 22px;text-align:center}
.orta .logo{width:60px;height:60px;border-radius:14px;background:#0b1628;display:grid;place-items:center;margin:0 auto 14px;overflow:hidden}
.orta .logo svg{width:60px;height:60px}
.orta h1{font-size:21px;margin:0 0 6px}
.orta p{color:var(--mute);margin:0 0 18px}
.orta .kod{display:flex;gap:8px}
.orta .kod input{flex:1;min-width:0;text-align:center;letter-spacing:.3em;text-transform:uppercase;border:2px solid var(--line);border-radius:12px;padding:14px;font:700 24px ui-monospace,Menlo,Consolas,monospace}
.orta .kod button,.orta .btn{background:var(--acc);color:#fff;border:0;border-radius:12px;padding:14px 20px;font:700 17px system-ui;cursor:pointer}
.orta .btn{width:100%;margin-top:14px}
.orta .hata{color:var(--err);font-weight:600;margin-top:14px;min-height:20px}
.yuk{width:30px;height:30px;border:3px solid var(--line);border-top-color:var(--acc);border-radius:50%;margin:0 auto 14px;animation:d .8s linear infinite}
@keyframes d{to{transform:rotate(360deg)}}
footer{color:var(--mute);font-size:12px;text-align:center;margin-top:28px}
footer a{color:inherit}
</style>
</head>
<body>
<div id="app"><div class="wrap"><div class="orta"><div class="yuk"></div><h1>Hazırlanıyor…</h1></div></div></div>
<noscript><div class="wrap"><div class="orta"><h1>JavaScript kapalı</h1><p>Bu ekran için tarayıcıda JavaScript açık olmalı.</p></div></div></noscript>
<script>
(function () {
  var PROJELER = ${JSON.stringify(projeler)};
  var OSP_ICON = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#f57c00"/><path fill="#fff" d="M12.2 17.5l1.9-4.7c.4-1 1.3-1.6 2.4-1.6h7c1.1 0 2 .6 2.4 1.6l1.9 4.7c1.1.4 1.9 1.5 1.9 2.7v6.3c0 .6-.5 1.1-1.1 1.1h-1.4c-.6 0-1.1-.5-1.1-1.1v-1.3H13.7v1.3c0 .6-.5 1.1-1.1 1.1h-1.4c-.6 0-1.1-.5-1.1-1.1v-6.3c0-1.2.8-2.3 2.1-2.7zm2.4-.3h10.8l-1.5-3.6c-.1-.3-.4-.5-.7-.5h-6.4c-.3 0-.6.2-.7.5l-1.5 3.6zm-.6 5.7a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm12 0a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"/></svg>';
  var app = document.getElementById('app');
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var TL = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 });
  function para(k) { return TL.format((Number(k) || 0) / 100); }
  function sayi(n) { return new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(Number(n) || 0); }
  function tarih(s) { if (!s) return ''; var d = new Date(String(s).length === 10 ? s + 'T12:00:00' : s); return isNaN(d) ? '' : d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }); }
  function saat(s) { if (!s) return ''; var d = new Date(s); return isNaN(d) ? '' : d.toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); }
  var DURUM = { kabul: 'Kabul', islemde: 'İşlemde', parca_bekleniyor: 'Parça Bekleniyor', hazir: 'Hazır', teslim: 'Teslim Edildi' };
  function plakaHtml(p) { p = String(p || ''); var m = /^(\\d{2})([A-Za-z]{1,3})(\\d{1,5})$/.exec(p.replace(/\\s+/g, '')); var g = m ? m[1] + ' ' + m[2].toUpperCase() + ' ' + m[3] : p; return '<span class="plaka"><i>TR</i><span>' + e(g) + '</span></span>'; }

  // Masaüstü calcTotals ile BİREBİR aynı toplam hesabı (shared/calc.ts).
  function lineNet(i) { return Math.round((Number(i.miktar) || 0) * (Number(i.fiyat) || 0)); }
  function hesapla(kalemler, iskonto, kdvsiz) {
    var aktif = (kalemler || []).filter(function (i) { return i.isaretli; });
    var subtotal = aktif.reduce(function (s, i) { return s + lineNet(i); }, 0);
    var rate = Math.min(100, Math.max(0, Number(iskonto) || 0)) / 100;
    var discount = Math.round(subtotal * rate);
    var vat = 0;
    if (!kdvsiz) aktif.forEach(function (i) { vat += Math.round(lineNet(i) * (1 - rate) * ((Number(i.kdv) || 0) / 100)); });
    var net = subtotal - discount;
    return { subtotal: subtotal, discount: discount, net: net, vat: vat, total: net + vat };
  }

  // --- Bağlantı / oturum ---
  var hash = decodeURIComponent(location.hash.replace(/^#/, '')).trim();
  var m = /^([a-z0-9]{10,40})(?:\\.([0-9a-z]{4,40}))?$/i.exec(hash);
  var tekPro = Object.keys(PROJELER).length === 1 ? Object.keys(PROJELER)[0] : null;
  var REF = (m && m[1] ? m[1].toLowerCase() : null) || localStorage.getItem('osp_tablet_ref') || tekPro;
  var KODHASH = m && m[2] ? m[2] : null;
  var KEY = REF ? PROJELER[REF] : null;
  var URL0 = REF ? 'https://' + REF + '.supabase.co' : null;
  var TOKEN = null, FIRMA = '', LIFT = '';

  function H() { return { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY }; }
  function rpc(fn, body) {
    return fetch(URL0 + '/rest/v1/rpc/' + fn, { method: 'POST', headers: H(), body: JSON.stringify(body || {}) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }

  if (!KEY) return durum('Bağlantı tanımlı değil', 'Bu tablet bağlantısı tanımlı bir servise ait değil. Ana bilgisayardaki karekodu yeniden okutun.');

  TOKEN = localStorage.getItem('osp_tablet_token_' + REF);
  if (TOKEN) {
    rpc('tablet_oturum', { p_token: TOKEN }).then(function (b) {
      if (b && b.gecerli) { FIRMA = b.firma || ''; LIFT = localStorage.getItem('osp_tablet_ad_' + REF) || ''; liste(); }
      else { TOKEN = null; localStorage.removeItem('osp_tablet_token_' + REF); baglan(); }
    }).catch(function () { durum('Bağlantı kurulamadı', 'İnterneti kontrol edip sayfayı yenileyin.'); });
  } else {
    baglan();
  }

  // --- Eşleştirme ekranı ---
  function baglan(hataMsg) {
    app.innerHTML = '<div class="wrap"><div class="orta"><div class="logo">' + OSP_ICON + '</div>' +
      '<h1>Tableti Eşleştir</h1><p>Ana bilgisayarda <b>Ayarlar → Tabletler → Kod Üret</b> ile çıkan 8 haneli kodu girin.</p>' +
      '<div class="kod"><input id="kod" maxlength="8" autocomplete="off" autocapitalize="characters" placeholder="--------" value="' + e(KODHASH || '') + '"><button id="bgl">Bağlan</button></div>' +
      '<div class="hata" id="hata">' + e(hataMsg || '') + '</div></div></div>';
    var inp = document.getElementById('kod');
    function git() {
      var kod = (inp.value || '').trim().toUpperCase();
      if (kod.length < 6) { document.getElementById('hata').textContent = 'Kodu eksiksiz girin.'; return; }
      document.getElementById('bgl').disabled = true;
      document.getElementById('hata').textContent = 'Bağlanıyor…';
      rpc('tablet_baglan', { p_kod: kod }).then(function (b) {
        if (!b || !b.token) { document.getElementById('bgl').disabled = false; document.getElementById('hata').textContent = 'Kod geçersiz ya da süresi doldu. Ana bilgisayardan yeni kod üretin.'; return; }
        TOKEN = b.token; FIRMA = b.firma || ''; LIFT = b.ad || '';
        localStorage.setItem('osp_tablet_token_' + REF, TOKEN);
        localStorage.setItem('osp_tablet_ref', REF);
        localStorage.setItem('osp_tablet_ad_' + REF, LIFT);
        if (location.hash) { try { history.replaceState(null, '', location.pathname); } catch (x) {} }
        liste();
      }).catch(function () { document.getElementById('bgl').disabled = false; document.getElementById('hata').textContent = 'Bağlantı kurulamadı. İnterneti kontrol edin.'; });
    }
    document.getElementById('bgl').onclick = git;
    inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') git(); });
    inp.focus();
    if (KODHASH && KODHASH.length >= 6) git();
  }

  function durum(baslik, metin) {
    app.innerHTML = '<div class="wrap"><div class="orta"><h1>' + e(baslik) + '</h1><p>' + e(metin) + '</p>' +
      (TOKEN ? '<button class="btn" onclick="location.reload()">Yeniden Dene</button>' : '') + '</div></div>';
  }

  // --- Üst çubuk ---
  function ust(sagYenile) {
    return '<header class="top"><div class="in"><div class="logo">' + OSP_ICON + '</div>' +
      '<div class="t"><b>' + e(FIRMA || 'Servis') + '</b><small>' + e(LIFT || 'Tablet') + '</small></div>' +
      (sagYenile ? '<button id="yenile"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 6V3L8 7l4 4V8a4 4 0 1 1-4 4H6a6 6 0 1 0 6-6z"/></svg>Yenile</button>' : '') +
      '</div></header>';
  }

  // --- Liste ---
  var pollTimer = null;
  function liste(ara) {
    if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
    var yukleniyor = app.querySelector('.liste') == null;
    if (yukleniyor) app.innerHTML = ust(true) + '<div class="wrap"><div class="ara"><input id="q" placeholder="Plaka, müşteri ya da fiş no ara" value="' + e(ara || '') + '"><button id="arabtn">Ara</button></div><div class="sekme" id="sekme"></div><div class="liste" id="liste"><div class="bos"><div class="yuk"></div>Yükleniyor…</div></div></div>';
    baglaUst(ara);
    rpc('tablet_servisler', { p_token: TOKEN, p_ara: ara || null }).then(function (b) {
      if (b === null) { TOKEN = null; localStorage.removeItem('osp_tablet_token_' + REF); return baglan('Bu tabletin erişimi kapatıldı ya da süresi doldu. Yeni kodla eşleştirin.'); }
      FIRMA = b.firma || FIRMA;
      cizListe(b.servisler || [], ara);
      if (!ara) pollTimer = setTimeout(function () { liste(); }, 15000); // açık işleri 15 sn'de bir tazele
    }).catch(function () {
      var l = document.getElementById('liste'); if (l) l.innerHTML = '<div class="bos">Bağlantı kurulamadı. “Yenile” ile tekrar deneyin.</div>';
    });
  }

  function baglaUst(ara) {
    var q = document.getElementById('q'), ab = document.getElementById('arabtn'), yn = document.getElementById('yenile');
    if (yn) yn.onclick = function () { liste(ara || null); };
    function git() { var v = (q.value || '').trim(); liste(v || null); }
    if (ab) ab.onclick = git;
    if (q) q.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') git(); });
  }

  function cizListe(sv, ara) {
    document.getElementById('sekme').textContent = ara ? ('“' + ara + '” için ' + sv.length + ' sonuç') : (sv.length + ' açık iş');
    var l = document.getElementById('liste');
    if (!sv.length) { l.innerHTML = '<div class="bos">' + (ara ? 'Eşleşen servis bulunamadı.' : 'Şu an açık iş yok.') + '</div>'; return; }
    l.innerHTML = '';
    sv.forEach(function (s) {
      var arac = [s.marka, s.model].filter(Boolean).join(' ') || 'Araç';
      var b = document.createElement('button');
      b.className = 'kart';
      b.innerHTML = '<div class="s">' + plakaHtml(s.plaka) + '<span class="rozet r-' + e(s.durum) + '">' + e(DURUM[s.durum] || s.durum) + '</span>' +
        '<b>' + e(arac) + ' · ' + e(s.musteri || '') + '</b>' +
        '<small>' + e(s.no) + ' · ' + e(s.kalem) + ' kalem · ' + (s.kapanis ? 'Kapandı ' + e(tarih(s.kapanis)) : 'Açıldı ' + e(saat(s.acilis))) + '</small></div>' +
        '<div class="r"><div class="tut">' + para(s.toplam) + '</div><span class="ok">›</span></div>';
      b.onclick = function () { detay(s.id); };
      l.appendChild(b);
    });
  }

  // --- Detay ---
  var FOTOLAR = [];
  function detay(id) {
    if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
    app.innerHTML = ust(false) + '<div class="wrap"><button class="geri" id="geri"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M15 18l-6-6 6-6"/></svg>Listeye dön</button><div class="bos"><div class="yuk"></div>Yükleniyor…</div></div>';
    document.getElementById('geri').onclick = function () { liste(); };
    rpc('tablet_servis', { p_token: TOKEN, p_id: id }).then(function (d) {
      if (d === null) { TOKEN = null; localStorage.removeItem('osp_tablet_token_' + REF); return baglan('Bu tabletin erişimi kapatıldı. Yeni kodla eşleştirin.'); }
      if (!d || !d.id) return cizDetayHata();
      cizDetay(d);
    }).catch(function () { cizDetayHata(); });
  }
  function cizDetayHata() {
    var w = app.querySelector('.wrap');
    if (w) w.innerHTML = '<button class="geri" id="geri2"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M15 18l-6-6 6-6"/></svg>Listeye dön</button><div class="bos">Servis açılamadı. Listeye dönüp tekrar deneyin.</div>';
    var g = document.getElementById('geri2'); if (g) g.onclick = function () { liste(); };
  }

  function cizDetay(d) {
    FOTOLAR = [];
    var v = d.arac || {}, c = d.musteri || {}, k = d.kalemler || [];
    var arac = [v.marka, v.model].filter(Boolean).join(' ') || 'Araç';
    var kapali = !!d.kapanis;
    var t = kapali ? { total: d.toplam } : hesapla(k, d.iskonto, !!d.kdvsiz);
    var h = ust(false) + '<div class="wrap">';
    h += '<button class="geri" id="geri"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M15 18l-6-6 6-6"/></svg>Listeye dön</button>';
    h += '<section class="bas">' + plakaHtml(v.plaka) + '<span class="rozet r-' + e(d.durum) + '">' + e(DURUM[d.durum] || d.durum) + '</span>' +
      '<h1>' + e(arac) + (v.yil ? ' · ' + e(v.yil) : '') + '</h1>' +
      '<div class="alt">' + [c.ad, c.telefon].filter(Boolean).map(e).join(' · ') + '</div>';
    h += '<div class="ozet"><div><small>Fiş no</small><b>' + e(d.no) + '</b></div><div><small>' + (kapali ? 'Kapanış' : 'Açılış') + '</small><b>' + e(kapali ? tarih(d.kapanis) : saat(d.acilis)) + '</b></div>' +
      '<div><small>Kilometre</small><b>' + (d.km ? e(sayi(d.km)) + ' km' : '—') + '</b></div><div><small>Teknisyen</small><b>' + e(d.teknisyen || '—') + '</b></div></div>';
    if (d.sikayet) h += '<div class="sik"><small>Şikayet / Talep</small>' + e(d.sikayet) + '</div>';
    h += '</section>';

    var par = k.filter(function (x) { return x.tur === 'parca'; });
    var isc = k.filter(function (x) { return x.tur === 'iscilik'; });
    function grup(baslik, liste) {
      if (!liste.length) return;
      h += '<h3>' + baslik + '</h3><div class="kalem">';
      liste.forEach(function (x) {
        var adet = sayi(x.miktar) + ' ' + (x.birim || (x.tur === 'iscilik' ? '' : 'adet'));
        h += '<div class="sat' + (x.isaretli ? '' : ' pas') + '"><div class="a">' + e(x.ad) +
          '<small>' + e(adet.trim()) + ' × ' + para(x.fiyat) + (x.isaretli ? '' : ' · işaretsiz') + '</small></div>' +
          '<div class="f">' + para(lineNet(x)) + '</div></div>';
      });
      h += '</div>';
    }
    h += '<h2>Yapılan işlemler</h2>';
    if (!k.length) h += '<div class="bos">Bu servise henüz kalem eklenmemiş.</div>';
    grup('Parçalar', par);
    grup('İşçilik', isc);

    h += '<div class="topkutu">';
    if (!kapali) {
      h += '<div class="topsat"><span class="mute">Ara toplam</span><span>' + para(t.subtotal) + '</span></div>';
      if (t.discount > 0) h += '<div class="topsat"><span class="mute">İskonto (%' + e(sayi(d.iskonto)) + ')</span><span>-' + para(t.discount) + '</span></div>';
      if (!d.kdvsiz) h += '<div class="topsat"><span class="mute">KDV</span><span>' + para(t.vat) + '</span></div>';
    }
    h += '<div class="topsat g"><span>' + (d.kdvsiz ? 'Genel Toplam' : 'Genel Toplam (KDV dahil)') + '</span><span>' + para(t.total) + '</span></div></div>';
    if (!kapali) h += '<p class="not">Tutar, işaretli kalemlere göre anlık hesaplanır; fiş kapanınca kesinleşir.</p>';

    var fl = d.fotograflar || [];
    if (fl.length) {
      h += '<h2>Fotoğraflar</h2><div class="fotolar">';
      fl.forEach(function (f) {
        FOTOLAR.push({ src: fotoAdres(f.yol), not: f.not || '' });
        h += '<button data-foto="' + (FOTOLAR.length - 1) + '">' + (f.musteri ? '' : '<span class="gizli-rozet">iç</span>') + '<img loading="lazy" src="' + e(fotoAdres(f.yol)) + '" alt="' + e(f.not || 'Fotoğraf') + '"></button>';
      });
      h += '</div>';
    }
    h += '</div>';
    app.innerHTML = h;
    document.getElementById('geri').onclick = function () { liste(); };
    app.querySelectorAll('[data-foto]').forEach(function (b) { b.onclick = function () { ac(Number(b.getAttribute('data-foto'))); }; });
  }

  function fotoAdres(yol) { return /^(data:|https:)/.test(yol || '') ? yol : URL0 + '/storage/v1/object/public/servis-fotolari/' + yol; }
  function ac(i) {
    var f = FOTOLAR[i]; if (!f) return;
    var d = document.querySelector('.buyuk') || document.body.appendChild(document.createElement('div'));
    d.className = 'buyuk';
    d.innerHTML = '<button class="kapat" aria-label="Kapat">×</button>' + (i > 0 ? '<button class="ok-s" aria-label="Önceki">‹</button>' : '') +
      (i < FOTOLAR.length - 1 ? '<button class="ok-o" aria-label="Sonraki">›</button>' : '') + '<img src="' + e(f.src) + '" alt="">' + (f.not ? '<p>' + e(f.not) + '</p>' : '');
    d.querySelector('.kapat').onclick = function () { d.remove(); };
    d.onclick = function (ev) { if (ev.target === d) d.remove(); };
    var s1 = d.querySelector('.ok-s'), s2 = d.querySelector('.ok-o');
    if (s1) s1.onclick = function () { ac(i - 1); };
    if (s2) s2.onclick = function () { ac(i + 1); };
  }
})();
</script>
</body>
</html>
`;
}
