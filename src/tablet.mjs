// dumaner.com.tr/tablet/ : OTO SERVİS PRO lift tabletlerinin servis ekranı (web).
// Eşleştirme: ana PC "Kod Üret" ile 8 haneli kod/karekod verir. Karekod adresi:
//   https://dumaner.com.tr/tablet/#<supabase proje kodu>.<8 haneli kod>
// Tablet kodu okutur -> tablet_baglan ile 30 gün geçerli token alır (localStorage'da saklanır).
// Sonraki açılışlarda token'la tablet_oturum doğrulanır. Veriler YALNIZ token fonksiyonlarından
// gelir (tablet_servisler / tablet_servis); tablete hiç doğrudan tablo erişimi yoktur, bu yüzden
// maliyet/kâr tablete asla ulaşmaz. Tablet: açık işleri listeler, arar, detayını gösterir; kalem
// (parça/işçilik) ve fotoğraf ekler, fiş kapatır/tahsilat alır; yeni servis açar (plakayla kayıtlı
// araç bulur ya da yeni araç ekler — ruhsat fotoğrafından OCR ile, bkz. ./ocr.mjs). Satış fiyatları
// görünür; maliyet/kâr görünmez. Anlık güncelleme için Supabase Realtime (public broadcast) dinlenir.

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
.yeni-servis{width:100%;background:var(--acc);color:#fff;border:0;border-radius:12px;padding:13px;font:700 16px system-ui;cursor:pointer;margin:2px 0 12px;display:flex;align-items:center;justify-content:center;gap:8px}
.yeni-servis:active{filter:brightness(.94)}
.yeni-servis svg{width:20px;height:20px}
.ys-mini{display:flex;gap:10px;align-items:center;background:var(--bg);border-radius:10px;padding:10px 12px;margin:2px 0 6px}
.ys-mini .m{flex:1;min-width:0}
.ys-mini .m b{display:block;font-size:15px}
.ys-mini .m small{color:var(--mute);font-size:13px}
.ys-mini button{background:none;border:0;color:var(--acc);font-weight:600;cursor:pointer;white-space:nowrap}
.ys-oku{background:var(--acc-soft);border:1px solid #fcd9b0;color:#b45309;border-radius:10px;padding:10px 12px;font-size:14px;margin-top:8px;display:flex;align-items:center;gap:8px}
.ys-oku .yuk{width:18px;height:18px;border-width:2px;margin:0;flex:none}
.urunler .acik{color:var(--ok);font-weight:600}
.liste{display:grid;gap:10px}
.kart{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;cursor:pointer;display:flex;gap:12px;align-items:center;text-align:left;width:100%;font:inherit;color:inherit}
.kart:active{background:#eef1f5}
.kart.ara-arac{border:1px dashed var(--acc);background:transparent}
.kart.ara-arac b{color:var(--acc)}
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
/* yazma: ekle düğmeleri + alt sayfa (sheet) */
.ekleler{display:flex;gap:8px;margin:12px 0 4px}
.ekle-btn{flex:1;background:var(--card);border:1px dashed var(--acc);color:var(--acc);border-radius:12px;padding:12px;font:700 15px system-ui;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.ekle-btn svg{width:18px;height:18px}
.sat.tik{cursor:pointer}
.sat.tik:active{background:#eef1f5}
.sat .kalemf{display:flex;flex-direction:column;align-items:flex-end;gap:4px}
.sat .duz{color:var(--mute);font-size:19px}
.sheet-bg{position:fixed;inset:0;background:rgba(10,20,40,.5);z-index:30;display:flex;align-items:flex-end;justify-content:center}
.sheet{background:var(--card);width:100%;max-width:560px;border-radius:18px 18px 0 0;padding:18px 18px 24px;max-height:90vh;overflow:auto;animation:up .18s ease}
@keyframes up{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}
.sheet h3{margin:0 0 14px;font-size:18px;text-transform:none;letter-spacing:0;color:var(--ink)}
.sheet label{display:block;font-size:13px;color:var(--mute);font-weight:600;margin:12px 0 4px}
.sheet input,.sheet textarea{width:100%;border:1px solid var(--line);border-radius:10px;padding:12px;font:16px system-ui;background:#fff}
.sheet textarea{min-height:56px;resize:vertical}
.ikil{display:flex;gap:8px}
.ikil>div{flex:1}
.turgec{display:flex;gap:8px;margin-bottom:6px}
.turgec button{flex:1;border:1px solid var(--line);background:#fff;border-radius:10px;padding:10px;font:600 15px system-ui;cursor:pointer}
.turgec button.sec{background:var(--acc);color:#fff;border-color:var(--acc)}
.urunler{margin-top:8px;max-height:260px;overflow:auto;border:1px solid var(--line);border-radius:10px}
.urunler button{display:flex;width:100%;gap:8px;align-items:center;text-align:left;background:#fff;border:0;border-bottom:1px solid var(--line);padding:11px 12px;font:inherit;cursor:pointer}
.urunler button:last-child{border-bottom:0}
.urunler button:active{background:#eef1f5}
.urunler .u{flex:1;min-width:0}
.urunler .u b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.urunler .u small{color:var(--mute);font-size:12px}
.urunler .uf{white-space:nowrap;font-weight:600}
.sheet-btns{display:flex;gap:8px;margin-top:18px}
.sheet-btns button{flex:1;border:0;border-radius:12px;padding:14px;font:700 16px system-ui;cursor:pointer}
.sheet-btns .k{background:var(--bg);color:var(--ink)}
.sheet-btns .o{background:var(--acc);color:#fff}
.sheet-btns .sil{background:#fee2e2;color:var(--err);flex:none;width:52px}
.sheet .hata{color:var(--err);font-weight:600;margin-top:10px;min-height:18px}
.sec-urun{background:var(--acc-soft);border:1px solid #fcd9b0;border-radius:10px;padding:10px 12px;margin-top:8px;font-size:14px;display:flex;justify-content:space-between;align-items:center}
.sec-urun button{background:none;border:0;color:var(--err);font-weight:600;cursor:pointer}
.buyuk-btn{width:100%;border:0;border-radius:14px;padding:16px;font:700 17px system-ui;cursor:pointer;margin-top:14px;color:#fff}
.kapat-btn{background:var(--ok)}
.tahsil-btn{background:var(--acc)}
.yontem{display:flex;gap:8px;margin-top:4px}
.yontem button{flex:1;border:1px solid var(--line);background:#fff;border-radius:10px;padding:12px;font:600 15px system-ui;cursor:pointer}
.yontem button.sec{background:var(--acc);color:#fff;border-color:var(--acc)}
.ozet-sat{display:flex;justify-content:space-between;padding:6px 0;font-size:15px}
.ozet-sat.g{font-weight:700;font-size:17px;border-top:1px solid var(--line);margin-top:4px;padding-top:10px}
.sw{display:flex;align-items:center;gap:8px;margin-top:14px;font-weight:600;cursor:pointer}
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
  // TL metnini kuruşa çevir ("1.234,56" / "1234.56" / "150" -> tam sayı kuruş)
  function kurus(str) {
    var s = String(str == null ? '' : str).trim().replace(/[^0-9.,]/g, '');
    if (!s) return 0;
    if (s.indexOf(',') > -1) s = s.replace(/\\./g, '').replace(',', '.'); else if ((s.match(/\\./g) || []).length > 1) s = s.replace(/\\.(?=.*\\.)/g, '');
    var n = parseFloat(s); return isNaN(n) ? 0 : Math.round(n * 100);
  }
  // Fotoğrafı küçült (en uzun kenar 1600 px, JPEG) — foto sayfasıyla aynı
  function kucultFoto(file) {
    return new Promise(function (res, rej) {
      var img = new Image(), u = URL.createObjectURL(file);
      img.onload = function () {
        var k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
        var c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        c.toBlob(function (b) { b ? res(b) : rej(); }, 'image/jpeg', 0.8);
      };
      img.onerror = function () { URL.revokeObjectURL(u); rej(); };
      img.src = u;
    });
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
      .then(function (r) {
        if (r.ok) return r.json();
        // Hata gövdesini (PostgREST {message, code}) oku ki çağıran gerçek sebebi gösterebilsin
        return r.json().then(function (j) { return j; }, function () { return null; }).then(function (j) {
          var er = new Error((j && (j.message || j.code)) || ('http_' + r.status));
          er.mesaj = j && j.message; er.kod = j && j.code; throw er;
        });
      });
  }

  if (!KEY) return durum('Bağlantı tanımlı değil', 'Bu tablet bağlantısı tanımlı bir servise ait değil. Ana bilgisayardaki karekodu yeniden okutun.');

  // --- Anlık güncelleme (Supabase Realtime, public broadcast) ---
  // Sunucu bir değişiklikte hesaba özel kanala (hash) yayın yapar; burada o yayını dinleyip
  // açık ekranı sessizce tazeleriz. Yayın yalnız "değişti" sinyalidir; veri yine token'lı
  // fonksiyonlardan çekilir. Kütüphane yüklenemezse 15 sn'lik yoklama yürümeye devam eder.
  var VIEW = null, rtClient = null, rtCh = null, rtZaman = null, rtKanal = null;
  function rtKapat() { if (rtCh && rtClient) { try { rtClient.removeChannel(rtCh); } catch (x) {} } rtCh = null; }
  function rtYenile(servis) {
    if (document.querySelector('.sheet') || !VIEW) return;         // açık sheet (düzenleme) varken dokunma
    if (VIEW.tip === 'detay') { if (servis && servis !== VIEW.id) return; }
    else if (VIEW.ara) return;                                      // arama sonucunu kendiliğinden tazeleme
    if (rtZaman) return;                                            // kısa süre topla (debounce)
    rtZaman = setTimeout(function () {
      rtZaman = null;
      if (document.querySelector('.sheet') || !VIEW) return;
      if (VIEW.tip === 'detay') sessizDetay(VIEW.id); else if (!VIEW.ara) liste(VIEW.ara);
    }, 500);
  }
  function rtBagla(kanal) {
    if (rtClient || !kanal || !URL0) return;
    rtKanal = kanal;
    import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm').then(function (mod) {
      try {
        rtClient = mod.createClient(URL0, KEY, { realtime: { params: { eventsPerSecond: 3 } } });
        rtCh = rtClient.channel(kanal);
        rtCh.on('broadcast', { event: '*' }, function (msg) { rtYenile(msg && msg.payload && msg.payload.servis); }).subscribe();
      } catch (x) {}
    }).catch(function () {});
  }

  TOKEN = localStorage.getItem('osp_tablet_token_' + REF);
  if (TOKEN) {
    rpc('tablet_oturum', { p_token: TOKEN }).then(function (b) {
      if (b && b.gecerli) { FIRMA = b.firma || ''; LIFT = localStorage.getItem('osp_tablet_ad_' + REF) || ''; rtBagla(b.kanal); liste(); }
      else { TOKEN = null; localStorage.removeItem('osp_tablet_token_' + REF); rtKapat(); baglan(); }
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
        rtBagla(b.kanal);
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
    VIEW = { tip: 'liste', ara: ara || null };
    if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
    var yukleniyor = app.querySelector('.liste') == null;
    if (yukleniyor) app.innerHTML = ust(true) + '<div class="wrap"><div class="ara"><input id="q" placeholder="Plaka, müşteri ya da fiş no ara" value="' + e(ara || '') + '"><button id="arabtn">Ara</button></div>' +
      '<button class="yeni-servis" id="yeniServis"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/></svg>Yeni Servis Aç</button>' +
      '<div class="sekme" id="sekme"></div><div class="liste" id="liste"><div class="bos"><div class="yuk"></div>Yükleniyor…</div></div></div>';
    baglaUst(ara);
    rpc('tablet_servisler', { p_token: TOKEN, p_ara: ara || null }).then(function (b) {
      if (b === null) { TOKEN = null; localStorage.removeItem('osp_tablet_token_' + REF); rtKapat(); return baglan('Bu tabletin erişimi kapatıldı ya da süresi doldu. Yeni kodla eşleştirin.'); }
      FIRMA = b.firma || FIRMA;
      cizListe(b.servisler || [], ara);
      if (!ara) pollTimer = setTimeout(function () { liste(); }, 15000); // açık işleri 15 sn'de bir tazele
    }).catch(function () {
      var l = document.getElementById('liste'); if (l) l.innerHTML = '<div class="bos">Bağlantı kurulamadı. “Yenile” ile tekrar deneyin.</div>';
    });
  }

  function baglaUst(ara) {
    var q = document.getElementById('q'), ab = document.getElementById('arabtn'), yn = document.getElementById('yenile');
    var ys = document.getElementById('yeniServis'); if (ys) ys.onclick = function () { yeniServisAc(); };
    if (yn) yn.onclick = function () { liste(ara || null); };
    function git() { var v = (q.value || '').trim(); liste(v || null); }
    if (ab) ab.onclick = git;
    if (q) q.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') git(); });
  }

  function cizListe(sv, ara) {
    document.getElementById('sekme').textContent = ara ? ('“' + ara + '” için ' + sv.length + ' sonuç') : (sv.length + ' açık iş');
    var l = document.getElementById('liste');
    l.innerHTML = '';
    if (!sv.length) {
      l.innerHTML = '<div class="bos">' + (ara ? 'Bu aramayla eşleşen açık iş yok.' : 'Şu an açık iş yok.') + '</div>';
    } else sv.forEach(function (s) {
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
    // Ana arama yalnız AÇIK İŞLERİ gösterir. Aranan plaka henüz serviste değilse (ör. PC'de kayıtlı araç)
    // buradan kayıtlı araç aramasına / yeni servise geç.
    if (ara) {
      var cta = document.createElement('button');
      cta.className = 'kart ara-arac';
      cta.innerHTML = '<div class="s"><b>“' + e(ara) + '” ile kayıtlı araç ara / yeni servis aç</b>' +
        '<small>Ana bilgisayarda girdiğiniz aracı bulup servis açabilirsiniz</small></div>' +
        '<div class="r"><span class="ok">›</span></div>';
      cta.onclick = function () { yeniServisAc(ara); };
      l.appendChild(cta);
    }
  }

  // --- Yeni servis aç (tabletten) ---
  // Plakayla kayıtlı araç aranır: açık servisi varsa ona gidilir, yoksa o araca servis açılır.
  // "Yeni araç ekle" ile elle ya da ruhsat fotoğrafı (OCR) ile araç bilgileri girilip servis açılır.
  function yeniServisAc(ilkPlaka) {
    var bg = sheet('<div id="ys_ic"></div>');
    var ic = bg.querySelector('#ys_ic');
    var adim = 'ara';            // 'ara' | 'mevcut' | 'yeni'
    var secArac = null;          // 'mevcut' adımında seçili (açık servisi olmayan) araç
    var form = { plaka: (typeof ilkPlaka === 'string' ? ilkPlaka : ''), marka: '', model: '', yil: '', vin: '', motor: '', renk: '', yakit: '', musteri: '', telefon: '', km: '', sikayet: '' };
    var aramaZaman = null;
    var CAM = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M9 3 7.2 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3H9zm3 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"/></svg>';
    function kapat() { bg.remove(); }
    function val(id) { var el = ic.querySelector(id); return el ? el.value : ''; }

    // 1) Arama adımı: plakayla kayıtlı araçları bul
    function araCiz() {
      ic.innerHTML = '<h3>Yeni Servis</h3>' +
        '<label>Plaka ile ara</label>' +
        '<input id="ys_pl" autocomplete="off" autocapitalize="characters" placeholder="örn. 34 ABC 123" value="' + e(form.plaka) + '">' +
        '<div class="urunler" id="ys_sonuc" style="display:none;margin-top:10px"></div>' +
        '<button class="ekle-btn" id="ys_yeni" style="margin-top:10px">' +
        '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/></svg>Kayıtlı değil, yeni araç ekle</button>' +
        '<div class="hata" id="ys_hata"></div>' +
        '<div class="sheet-btns"><button class="k" id="ys_vaz">Vazgeç</button></div>';
      var pl = ic.querySelector('#ys_pl'), kutu = ic.querySelector('#ys_sonuc');
      ic.querySelector('#ys_vaz').onclick = kapat;
      ic.querySelector('#ys_yeni').onclick = function () { form.plaka = pl.value.trim(); adim = 'yeni'; ciz(); };
      pl.oninput = function () {
        clearTimeout(aramaZaman);
        aramaZaman = setTimeout(function () {
          var q = pl.value.trim();
          if (q.replace(/[^0-9A-Za-z]/g, '').length < 2) { kutu.style.display = 'none'; kutu.innerHTML = ''; return; }
          rpc('tablet_arac_ara', { p_token: TOKEN, p_plaka: q }).then(function (l) {
            if (l === null) { TOKEN = null; localStorage.removeItem('osp_tablet_token_' + REF); rtKapat(); kapat(); return baglan('Bu tabletin erişimi kapatıldı. Yeni kodla eşleştirin.'); }
            kutu.style.display = '';
            if (!l.length) { kutu.innerHTML = '<div class="bos" style="padding:14px">Kayıtlı araç yok. Aşağıdan yeni araç ekleyebilirsiniz.</div>'; return; }
            kutu.innerHTML = '';
            l.forEach(function (u) {
              var arac = [u.marka, u.model].filter(Boolean).join(' ') || 'Araç';
              var b = document.createElement('button');
              b.innerHTML = '<div class="u"><b>' + e(u.plaka) + '</b><small>' + e(arac) + (u.musteri ? ' · ' + e(u.musteri) : '') + '</small></div>' +
                (u.acik_servis ? '<div class="uf acik">açık servis ›</div>' : '<div class="uf">servis aç ›</div>');
              b.onclick = function () {
                if (u.acik_servis) { kapat(); detay(u.acik_servis); return; }
                secArac = u; adim = 'mevcut'; ciz();
              };
              kutu.appendChild(b);
            });
          }).catch(function () { kutu.style.display = ''; kutu.innerHTML = '<div class="bos" style="padding:14px">Arama yapılamadı. Tekrar deneyin.</div>'; });
        }, 300);
      };
      pl.focus();
      if (form.plaka) pl.dispatchEvent(new Event('input'));
    }

    // 2) Mevcut araca servis aç (km + şikayet isteğe bağlı)
    function mevcutCiz() {
      var arac = [secArac.marka, secArac.model].filter(Boolean).join(' ') || 'Araç';
      ic.innerHTML = '<h3>Servis Aç</h3>' +
        '<div class="ys-mini">' + plakaHtml(secArac.plaka) + '<div class="m"><b>' + e(arac) + '</b><small>' + e(secArac.musteri || 'Müşteri —') + '</small></div><button id="ys_geri">değiştir</button></div>' +
        '<label>Kilometre</label><input id="ys_km" inputmode="numeric" placeholder="örn. 125000">' +
        '<label>Şikayet / Talep</label><textarea id="ys_sik" placeholder="Müşteri ne için geldi?"></textarea>' +
        '<div class="hata" id="ys_hata"></div>' +
        '<div class="sheet-btns"><button class="k" id="ys_vaz">Vazgeç</button><button class="o" id="ys_ac">Servisi Aç</button></div>';
      ic.querySelector('#ys_geri').onclick = function () { adim = 'ara'; ciz(); };
      ic.querySelector('#ys_vaz').onclick = kapat;
      ic.querySelector('#ys_ac').onclick = function () {
        var km = parseInt(String(val('#ys_km')).replace(/[^0-9]/g, ''), 10) || 0;
        var sik = val('#ys_sik').trim();
        var btn = ic.querySelector('#ys_ac'); btn.disabled = true; ic.querySelector('#ys_hata').textContent = 'Açılıyor…';
        rpc('tablet_servis_ac', { p_token: TOKEN, p_arac: secArac.id, p_sikayet: sik || null, p_km: km })
          .then(function (r) {
            if (r === null) { TOKEN = null; localStorage.removeItem('osp_tablet_token_' + REF); rtKapat(); kapat(); return baglan('Bu tabletin erişimi kapatıldı. Yeni kodla eşleştirin.'); }
            if (!r.id) throw 0;
            kapat(); detay(r.id);
          })
          .catch(function (err) {
            btn.disabled = false;
            var m = err && err.mesaj;
            ic.querySelector('#ys_hata').textContent =
              m === 'arac_musterisiz' ? 'Bu aracın müşterisi yok. "Yeni araç ekle" ile müşteri girip açın ya da ana bilgisayardan bağlayın.' :
              'Servis açılamadı. Tekrar deneyin.' + (m ? ' (' + m + ')' : '');
          });
      };
    }

    // 3) Yeni araç formu (elle + ruhsat fotoğrafı OCR)
    function toplaYeni() {
      if (adim !== 'yeni') return;
      var g = { f_plaka: 'plaka', f_marka: 'marka', f_model: 'model', f_yil: 'yil', f_km: 'km', f_mus: 'musteri', f_tel: 'telefon', f_sik: 'sikayet' };
      Object.keys(g).forEach(function (id) { var el = ic.querySelector('#' + id); if (el) form[g[id]] = el.value; });
    }
    function yeniCiz() {
      ic.innerHTML = '<h3>Yeni Araç ile Servis</h3>' +
        '<button class="ekle-btn" id="ys_foto">' + CAM + 'Ruhsat Fotoğrafı ile Doldur</button>' +
        '<input type="file" id="ys_fin" accept="image/*" capture="environment" style="display:none">' +
        '<div id="ys_durum"></div>' +
        '<label>Plaka *</label><input id="f_plaka" autocapitalize="characters" value="' + e(form.plaka) + '">' +
        '<div class="ikil"><div><label>Marka</label><input id="f_marka" value="' + e(form.marka) + '"></div>' +
        '<div><label>Model</label><input id="f_model" value="' + e(form.model) + '"></div></div>' +
        '<div class="ikil"><div><label>Model yılı</label><input id="f_yil" inputmode="numeric" value="' + e(form.yil) + '"></div>' +
        '<div><label>Kilometre</label><input id="f_km" inputmode="numeric" value="' + e(form.km) + '"></div></div>' +
        '<label>Müşteri adı</label><input id="f_mus" value="' + e(form.musteri) + '">' +
        '<label>Telefon</label><input id="f_tel" inputmode="tel" value="' + e(form.telefon) + '">' +
        '<label>Şikayet / Talep</label><textarea id="f_sik" placeholder="Müşteri ne için geldi?">' + e(form.sikayet) + '</textarea>' +
        '<p class="not">Ruhsattan okunan bilgiler yanlış olabilir; kaydetmeden önce kontrol edin. Şase ve motor no okunduysa ana bilgisayarda da görünür.</p>' +
        '<div class="hata" id="ys_hata"></div>' +
        '<div class="sheet-btns"><button class="k" id="ys_geri">Geri</button><button class="o" id="ys_ac">Servisi Aç</button></div>';
      var fin = ic.querySelector('#ys_fin');
      ic.querySelector('#ys_foto').onclick = function () { fin.click(); };
      ic.querySelector('#ys_geri').onclick = function () { toplaYeni(); adim = 'ara'; ciz(); };
      ic.querySelector('#ys_vaz') && (ic.querySelector('#ys_vaz').onclick = kapat);
      fin.onchange = function (ev) { var file = (ev.target.files || [])[0]; ev.target.value = ''; if (file) ruhsatOku(file); };
      ic.querySelector('#ys_ac').onclick = function () {
        toplaYeni();
        var plOk = form.plaka.replace(/[^0-9A-Za-z]/g, '');
        if (plOk.length < 4) { ic.querySelector('#ys_hata').textContent = 'Geçerli bir plaka girin.'; return; }
        var btn = ic.querySelector('#ys_ac'); btn.disabled = true; ic.querySelector('#ys_hata').textContent = 'Açılıyor…';
        rpc('tablet_servis_ac_yeni', {
          p_token: TOKEN, p_plaka: form.plaka, p_marka: form.marka || null, p_model: form.model || null,
          p_yil: parseInt(String(form.yil).replace(/[^0-9]/g, ''), 10) || 0, p_vin: form.vin || null, p_motor: form.motor || null,
          p_renk: form.renk || null, p_yakit: form.yakit || null, p_musteri_ad: form.musteri || null,
          p_telefon: form.telefon || null, p_sikayet: form.sikayet || null, p_km: parseInt(String(form.km).replace(/[^0-9]/g, ''), 10) || 0
        }).then(function (r) {
          if (r === null) { TOKEN = null; localStorage.removeItem('osp_tablet_token_' + REF); rtKapat(); kapat(); return baglan('Bu tabletin erişimi kapatıldı. Yeni kodla eşleştirin.'); }
          if (!r.id) throw 0;
          kapat(); detay(r.id);
        }).catch(function (err) {
          btn.disabled = false;
          var m = err && err.mesaj;
          ic.querySelector('#ys_hata').textContent =
            m === 'plaka_gerekli' ? 'Geçerli bir plaka girin (en az 4 karakter).' :
            m === 'arac_musterisiz' ? 'Bu araç kayıtlı ama müşterisi yok. Müşteri adını yazıp tekrar deneyin.' :
            'Servis açılamadı. Tekrar deneyin.' + (m ? ' (' + m + ')' : '');
        });
      };
    }
    // Ruhsat fotoğrafını OCR ile oku, formu doldur (ocr.mjs tembel yüklenir)
    function ruhsatOku(file) {
      toplaYeni();
      var durum = ic.querySelector('#ys_durum');
      durum.innerHTML = '<div class="ys-oku"><span class="yuk"></span><span id="ys_oku_m">Hazırlanıyor…</span></div>';
      import('./ocr.mjs').then(function (mod) {
        return mod.ocrRuhsat(file, function (msg) { var mEl = ic.querySelector('#ys_oku_m'); if (mEl) mEl.textContent = msg; });
      }).then(function (f) {
        if (f.plate) form.plaka = f.plate;
        if (f.brand) form.marka = f.brand;
        if (f.model) form.model = f.model;
        if (f.model_year) form.yil = String(f.model_year);
        if (f.vin) form.vin = f.vin;
        if (f.engine_no) form.motor = f.engine_no;
        if (f.color) form.renk = f.color;
        if (f.fuel) form.yakit = f.fuel;
        if (f.owner_name) form.musteri = f.owner_name;
        var bulundu = ['plate', 'brand', 'model', 'model_year'].filter(function (k) { return f[k]; }).length;
        yeniCiz();
        var d2 = ic.querySelector('#ys_durum');
        if (d2) d2.innerHTML = bulundu
          ? '<div class="ys-oku" style="background:#dcfce7;border-color:#bbf7d0;color:#15803d">Ruhsattan dolduruldu ✓ — lütfen kontrol edin.</div>'
          : '<div class="ys-oku">Ruhsat net okunamadı. Bilgileri elle girin ya da daha net bir fotoğraf çekin.</div>';
      }).catch(function () {
        var d2 = ic.querySelector('#ys_durum');
        if (d2) d2.innerHTML = '<div class="ys-oku">Okunamadı. İnterneti kontrol edip tekrar deneyin ya da elle girin.</div>';
      });
    }

    function ciz() { if (adim === 'ara') araCiz(); else if (adim === 'mevcut') mevcutCiz(); else yeniCiz(); }
    ciz();
  }

  // --- Detay ---
  var FOTOLAR = [];
  function detay(id) {
    VIEW = { tip: 'detay', id: id };
    if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
    app.innerHTML = ust(false) + '<div class="wrap"><button class="geri" id="geri"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M15 18l-6-6 6-6"/></svg>Listeye dön</button><div class="bos"><div class="yuk"></div>Yükleniyor…</div></div>';
    document.getElementById('geri').onclick = function () { liste(); };
    rpc('tablet_servis', { p_token: TOKEN, p_id: id }).then(function (d) {
      if (d === null) { TOKEN = null; localStorage.removeItem('osp_tablet_token_' + REF); rtKapat(); return baglan('Bu tabletin erişimi kapatıldı. Yeni kodla eşleştirin.'); }
      if (!d || !d.id) return cizDetayHata();
      cizDetay(d);
    }).catch(function () { cizDetayHata(); });
  }
  // Realtime yayını geldiğinde detayı spinner göstermeden, kaydırma konumunu koruyarak tazele.
  function sessizDetay(id) {
    rpc('tablet_servis', { p_token: TOKEN, p_id: id }).then(function (d) {
      if (d === null) { TOKEN = null; localStorage.removeItem('osp_tablet_token_' + REF); rtKapat(); return baglan('Bu tabletin erişimi kapatıldı. Yeni kodla eşleştirin.'); }
      if (!d || !d.id) return;
      if (!VIEW || VIEW.tip !== 'detay' || VIEW.id !== id) return;   // kullanıcı başka ekrana geçmiş
      if (document.querySelector('.sheet')) return;                   // açık sheet varken dokunma
      var y = window.scrollY;
      cizDetay(d);
      try { window.scrollTo(0, y); } catch (x) {}
    }).catch(function () {});
  }
  function cizDetayHata() {
    var w = app.querySelector('.wrap');
    if (w) w.innerHTML = '<button class="geri" id="geri2"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M15 18l-6-6 6-6"/></svg>Listeye dön</button><div class="bos">Servis açılamadı. Listeye dönüp tekrar deneyin.</div>';
    var g = document.getElementById('geri2'); if (g) g.onclick = function () { liste(); };
  }

  var GECERLI = null;
  function cizDetay(d) {
    FOTOLAR = []; GECERLI = d;
    var v = d.arac || {}, c = d.musteri || {}, k = d.kalemler || [];
    var arac = [v.marka, v.model].filter(Boolean).join(' ') || 'Araç';
    var kapali = !!d.kapanis;
    var acik = !kapali && d.durum !== 'teslim';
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
        h += '<div class="sat' + (x.isaretli ? '' : ' pas') + (acik ? ' tik" data-kalem="' + e(x.id) : '') + '"><div class="a">' + e(x.ad) +
          '<small>' + e(adet.trim()) + ' × ' + para(x.fiyat) + (x.isaretli ? '' : ' · işaretsiz') + '</small></div>' +
          '<div class="kalemf"><div class="f">' + para(lineNet(x)) + '</div>' + (acik ? '<span class="duz">✎</span>' : '') + '</div></div>';
      });
      h += '</div>';
    }
    h += '<h2>Yapılan işlemler</h2>';
    if (!k.length) h += '<div class="bos">Bu servise henüz kalem eklenmemiş.</div>';
    grup('Parçalar', par);
    grup('İşçilik', isc);
    if (acik) h += '<div class="ekleler"><button class="ekle-btn" id="kalemEkle"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/></svg>Parça / İşçilik</button>' +
      '<button class="ekle-btn" id="fotoEkle"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M9 3 7.2 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3H9zm3 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"/></svg>Fotoğraf</button></div>';

    h += '<div class="topkutu">';
    if (!kapali) {
      h += '<div class="topsat"><span class="mute">Ara toplam</span><span>' + para(t.subtotal) + '</span></div>';
      if (t.discount > 0) h += '<div class="topsat"><span class="mute">İskonto (%' + e(sayi(d.iskonto)) + ')</span><span>-' + para(t.discount) + '</span></div>';
      if (!d.kdvsiz) h += '<div class="topsat"><span class="mute">KDV</span><span>' + para(t.vat) + '</span></div>';
    }
    h += '<div class="topsat g"><span>' + (d.kdvsiz ? 'Genel Toplam' : 'Genel Toplam (KDV dahil)') + '</span><span>' + para(t.total) + '</span></div>';
    var odenen = Number(d.odenen) || 0, kalan = (t.total || 0) - odenen;
    if (odenen > 0 || kapali) {
      h += '<div class="topsat"><span class="mute">Ödenen</span><span>' + para(odenen) + '</span></div>';
      h += '<div class="topsat"><span class="mute">Kalan</span><span style="font-weight:700;color:' + (kalan > 0 ? 'var(--err)' : 'var(--ok)') + '">' + para(kalan) + '</span></div>';
    }
    h += '</div>';
    if (!kapali) h += '<p class="not">Tutar, işaretli kalemlere göre anlık hesaplanır; fiş kapanınca kesinleşir.</p>';
    // İşlem düğmeleri: açıkta "Fişi Kapat", kapalıda (kalan varsa) "Tahsilat Ekle"
    if (acik) h += '<button class="buyuk-btn kapat-btn" id="fisKapat">Fişi Kapat · ' + para(t.total) + '</button>';
    else if (kalan > 0) h += '<button class="buyuk-btn tahsil-btn" id="tahsilEkle">Tahsilat Ekle · kalan ' + para(kalan) + '</button>';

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
    if (acik) {
      app.querySelectorAll('[data-kalem]').forEach(function (row) {
        var kid = row.getAttribute('data-kalem');
        row.onclick = function () { var it = (GECERLI.kalemler || []).filter(function (x) { return x.id === kid; })[0]; if (it) kalemDuzenle(it); };
      });
      var ke = document.getElementById('kalemEkle'); if (ke) ke.onclick = kalemEkleSheet;
      var fe = document.getElementById('fotoEkle'); if (fe) fe.onclick = fotoEkle;
      var fk = document.getElementById('fisKapat'); if (fk) fk.onclick = function () { fisKapatSheet(d, t.total); };
    }
    var te = document.getElementById('tahsilEkle');
    if (te) te.onclick = function () { tahsilatSheet(d, (t.total || 0) - (Number(d.odenen) || 0)); };
  }

  // Ödeme yöntemi seçici (ortak)
  function yontemHtml() {
    return '<label>Ödeme yöntemi</label><div class="yontem"><button type="button" class="sec" data-y="nakit">Nakit</button><button type="button" data-y="kart">Kart</button><button type="button" data-y="havale">Havale</button></div>';
  }
  function yontemBagla(bg) {
    bg.querySelectorAll('.yontem button').forEach(function (b) {
      b.onclick = function () { bg.querySelectorAll('.yontem button').forEach(function (x) { x.classList.remove('sec'); }); b.classList.add('sec'); };
    });
  }
  function secilenYontem(bg) { var s = bg.querySelector('.yontem button.sec'); return s ? s.getAttribute('data-y') : 'nakit'; }

  // Fiş kapatma (işaretli kalem şart; isteğe bağlı tahsilat)
  function fisKapatSheet(d, toplam) {
    var isaretli = (d.kalemler || []).filter(function (x) { return x.isaretli; }).length;
    if (!isaretli) { var u = sheet('<h3>Fiş kapatılamıyor</h3><p style="color:var(--mute)">Kapatmak için en az bir işaretli (toplama dahil) kalem olmalı.</p><div class="sheet-btns"><button class="o" id="u_tmm">Tamam</button></div>'); u.querySelector('#u_tmm').onclick = function () { u.remove(); }; return; }
    var bg = sheet('<h3>Fişi Kapat</h3>' +
      '<div class="ozet-sat g"><span>Genel Toplam</span><span>' + para(toplam) + '</span></div>' +
      '<label class="sw"><input type="checkbox" id="k_tah" checked> Şimdi tahsilat al</label>' +
      '<div id="k_odeme">' + yontemHtml() + '<label>Tutar (₺)</label><input id="k_tutar" inputmode="decimal" value="' + (toplam / 100).toFixed(2).replace('.', ',') + '"></div>' +
      '<p class="not">Kapatınca işaretli parçalar stoktan düşer ve tutar kesinleşir. Bu işlem tablette geri alınamaz; gerekirse ana bilgisayardan yeniden açılır.</p>' +
      '<div class="hata" id="k_hata"></div>' +
      '<div class="sheet-btns"><button class="k" id="k_vaz">Vazgeç</button><button class="o" id="k_onay" style="background:var(--ok)">Fişi Kapat</button></div>');
    yontemBagla(bg);
    var tah = bg.querySelector('#k_tah'), odeme = bg.querySelector('#k_odeme');
    tah.onchange = function () { odeme.style.display = tah.checked ? '' : 'none'; };
    bg.querySelector('#k_vaz').onclick = function () { bg.remove(); };
    bg.querySelector('#k_onay').onclick = function () {
      var tutar = tah.checked ? kurus(bg.querySelector('#k_tutar').value) : 0;
      var yontem = tah.checked ? secilenYontem(bg) : 'nakit';
      bg.querySelector('#k_onay').disabled = true; bg.querySelector('#k_hata').textContent = 'Kapatılıyor…';
      rpc('tablet_fis_kapat', { p_token: TOKEN, p_service: d.id, p_yontem: yontem, p_tutar: tutar })
        .then(function (r) { if (r === null || !r.ok) throw 0; bg.remove(); yenile(); })
        .catch(function () { bg.querySelector('#k_onay').disabled = false; bg.querySelector('#k_hata').textContent = 'Kapatılamadı. İşaretli kalem olduğundan emin olun ve tekrar deneyin.'; });
    };
  }

  // Kapalı fişe tahsilat ekle
  function tahsilatSheet(d, kalan) {
    var bg = sheet('<h3>Tahsilat Ekle</h3>' +
      '<div class="ozet-sat"><span class="mute">Kalan</span><span style="font-weight:700">' + para(Math.max(kalan, 0)) + '</span></div>' +
      yontemHtml() + '<label>Tutar (₺)</label><input id="t_tutar" inputmode="decimal" value="' + (Math.max(kalan, 0) / 100).toFixed(2).replace('.', ',') + '">' +
      '<div class="hata" id="t_hata"></div>' +
      '<div class="sheet-btns"><button class="k" id="t_vaz">Vazgeç</button><button class="o" id="t_onay">Tahsilatı Kaydet</button></div>');
    yontemBagla(bg);
    bg.querySelector('#t_vaz').onclick = function () { bg.remove(); };
    bg.querySelector('#t_onay').onclick = function () {
      var tutar = kurus(bg.querySelector('#t_tutar').value);
      if (tutar <= 0) { bg.querySelector('#t_hata').textContent = 'Tutar sıfırdan büyük olmalı.'; return; }
      bg.querySelector('#t_onay').disabled = true; bg.querySelector('#t_hata').textContent = 'Kaydediliyor…';
      rpc('tablet_tahsilat', { p_token: TOKEN, p_service: d.id, p_yontem: secilenYontem(bg), p_tutar: tutar })
        .then(function (r) { if (r === null) throw 0; bg.remove(); yenile(); })
        .catch(function () { bg.querySelector('#t_onay').disabled = false; bg.querySelector('#t_hata').textContent = 'Kaydedilemedi. Tekrar deneyin.'; });
    };
  }

  // --- Alt sayfa (sheet) altyapısı ---
  function sheet(inner) {
    var bg = document.createElement('div');
    bg.className = 'sheet-bg';
    bg.innerHTML = '<div class="sheet">' + inner + '</div>';
    bg.onclick = function (ev) { if (ev.target === bg) bg.remove(); };
    document.body.appendChild(bg);
    return bg;
  }
  function yenile() { if (GECERLI) detay(GECERLI.id); }

  // Kalem düzenle/sil
  function kalemDuzenle(it) {
    var bg = sheet('<h3>' + e(it.ad) + '</h3>' +
      '<label>Açıklama</label><textarea id="s_ad">' + e(it.ad) + '</textarea>' +
      '<div class="ikil"><div><label>' + (it.tur === 'iscilik' ? 'Saat / Miktar' : 'Miktar') + '</label><input id="s_mik" inputmode="decimal" value="' + e(sayi(it.miktar)) + '"></div>' +
      '<div><label>Birim fiyat (₺, KDV hariç)</label><input id="s_fiy" inputmode="decimal" value="' + e((Number(it.fiyat) / 100).toFixed(2).replace('.', ',')) + '"></div></div>' +
      '<label><input type="checkbox" id="s_tik" ' + (it.isaretli ? 'checked' : '') + '> Toplama dahil (işaretli)</label>' +
      '<div class="hata" id="s_hata"></div>' +
      '<div class="sheet-btns"><button class="sil" id="s_sil">Sil</button><button class="k" id="s_vaz">Vazgeç</button><button class="o" id="s_kaydet">Kaydet</button></div>');
    bg.querySelector('#s_vaz').onclick = function () { bg.remove(); };
    bg.querySelector('#s_sil').onclick = function () {
      bg.querySelector('#s_hata').textContent = 'Siliniyor…';
      rpc('tablet_kalem_sil', { p_token: TOKEN, p_id: it.id }).then(function (r) { if (r === null) throw 0; bg.remove(); yenile(); })
        .catch(function () { bg.querySelector('#s_hata').textContent = 'Silinemedi. Tekrar deneyin.'; });
    };
    bg.querySelector('#s_kaydet').onclick = function () {
      var ad = bg.querySelector('#s_ad').value.trim();
      if (!ad) { bg.querySelector('#s_hata').textContent = 'Açıklama boş olamaz.'; return; }
      bg.querySelector('#s_kaydet').disabled = true; bg.querySelector('#s_hata').textContent = 'Kaydediliyor…';
      rpc('tablet_kalem_guncelle', { p_token: TOKEN, p_id: it.id, p_isaretli: bg.querySelector('#s_tik').checked ? 1 : 0,
        p_qty: parseFloat(String(bg.querySelector('#s_mik').value).replace(',', '.')) || 0, p_fiyat: kurus(bg.querySelector('#s_fiy').value), p_desc: ad })
        .then(function (r) { if (r === null) throw 0; bg.remove(); yenile(); })
        .catch(function () { bg.querySelector('#s_kaydet').disabled = false; bg.querySelector('#s_hata').textContent = 'Kaydedilemedi. Tekrar deneyin.'; });
    };
  }

  // Kalem ekle (parça aramalı / işçilik)
  function kalemEkleSheet() {
    var secili = null, tur = 'parca';
    var bg = sheet('<h3>Kalem Ekle</h3>' +
      '<div class="turgec"><button id="t_par" class="sec">Parça</button><button id="t_isc">İşçilik</button></div>' +
      '<div id="govde"></div>' +
      '<div class="hata" id="e_hata"></div>' +
      '<div class="sheet-btns"><button class="k" id="e_vaz">Vazgeç</button><button class="o" id="e_ekle">Ekle</button></div>');
    var govde = bg.querySelector('#govde');
    function cizParca() {
      govde.innerHTML = secili
        ? '<div class="sec-urun"><span>' + e(secili.ad) + ' · ' + para(secili.fiyat) + '</span><button id="u_kaldir">değiştir</button></div>' +
          '<div class="ikil"><div><label>Miktar</label><input id="e_mik" inputmode="decimal" value="1"></div><div><label>Birim fiyat (₺)</label><input id="e_fiy" inputmode="decimal" value="' + (secili.fiyat / 100).toFixed(2).replace('.', ',') + '"></div></div>'
        : '<label>Ürün ara (ad / kod / barkod)</label><input id="e_ara" autocomplete="off" placeholder="örn. balata"><div class="urunler" id="e_urunler"></div>' +
          '<label>veya elle açıklama</label><input id="e_elad" placeholder="Parça adı"><div class="ikil"><div><label>Miktar</label><input id="e_mik" inputmode="decimal" value="1"></div><div><label>Birim fiyat (₺)</label><input id="e_fiy" inputmode="decimal" value="0,00"></div></div>';
      if (secili) { bg.querySelector('#u_kaldir').onclick = function () { secili = null; cizParca(); }; }
      else {
        var ara = bg.querySelector('#e_ara'), kutu = bg.querySelector('#e_urunler'), zaman;
        ara.oninput = function () { clearTimeout(zaman); zaman = setTimeout(function () {
          var q = ara.value.trim(); if (q.length < 2) { kutu.innerHTML = ''; return; }
          rpc('tablet_urun_ara', { p_token: TOKEN, p_ara: q }).then(function (l) {
            kutu.innerHTML = (l && l.length) ? '' : '<div class="bos" style="padding:14px">Ürün bulunamadı. Elle de girebilirsiniz.</div>';
            (l || []).forEach(function (u) {
              var b = document.createElement('button');
              b.innerHTML = '<div class="u"><b>' + e(u.ad) + '</b><small>' + e(u.kod || '') + ' · stok ' + e(sayi(u.stok)) + ' ' + e(u.birim || '') + '</small></div><div class="uf">' + para(u.fiyat) + '</div>';
              b.onclick = function () { secili = u; cizParca(); };
              kutu.appendChild(b);
            });
          }).catch(function () { kutu.innerHTML = '<div class="bos" style="padding:14px">Arama yapılamadı.</div>'; });
        }, 300); };
        ara.focus();
      }
    }
    function cizIscilik() {
      govde.innerHTML = '<label>Açıklama</label><input id="e_elad" placeholder="örn. Periyodik bakım işçiliği"><div class="ikil"><div><label>Saat / Miktar</label><input id="e_mik" inputmode="decimal" value="1"></div><div><label>Ücret (₺)</label><input id="e_fiy" inputmode="decimal" value="0,00"></div></div>';
    }
    bg.querySelector('#t_par').onclick = function () { tur = 'parca'; secili = null; this.classList.add('sec'); bg.querySelector('#t_isc').classList.remove('sec'); cizParca(); };
    bg.querySelector('#t_isc').onclick = function () { tur = 'iscilik'; this.classList.add('sec'); bg.querySelector('#t_par').classList.remove('sec'); cizIscilik(); };
    bg.querySelector('#e_vaz').onclick = function () { bg.remove(); };
    bg.querySelector('#e_ekle').onclick = function () {
      var mikEl = bg.querySelector('#e_mik'), fiyEl = bg.querySelector('#e_fiy');
      var mik = mikEl ? (parseFloat(String(mikEl.value).replace(',', '.')) || 0) : 1;
      var fiy = fiyEl ? kurus(fiyEl.value) : 0;
      var ad, prod = null, birim = null, kdv = 20;
      if (tur === 'parca' && secili) { ad = secili.ad; prod = secili.id; birim = secili.birim; kdv = secili.kdv; }
      else { var el = bg.querySelector('#e_elad'); ad = el ? el.value.trim() : ''; birim = tur === 'iscilik' ? 'saat' : 'Adet'; }
      if (!ad) { bg.querySelector('#e_hata').textContent = 'Açıklama / ürün seçin.'; return; }
      bg.querySelector('#e_ekle').disabled = true; bg.querySelector('#e_hata').textContent = 'Ekleniyor…';
      rpc('tablet_kalem_ekle', { p_token: TOKEN, p_service: GECERLI.id, p_kind: tur, p_product: prod, p_desc: ad, p_qty: mik, p_unit: birim, p_fiyat: fiy, p_kdv: kdv, p_pricing: tur === 'iscilik' ? 'saatlik' : null })
        .then(function (r) { if (r === null) throw 0; bg.remove(); yenile(); })
        .catch(function () { bg.querySelector('#e_ekle').disabled = false; bg.querySelector('#e_hata').textContent = 'Eklenemedi. Tekrar deneyin.'; });
    };
    cizParca();
  }

  // Fotoğraf ekle: jeton al, küçült, yukleme/<token>/ klasörüne yükle (masaüstü birkaç dk içinde servise ekler)
  function fotoEkle() {
    var bg = sheet('<h3>Fotoğraf Ekle</h3><p style="color:var(--mute);margin:0 0 8px">Çektiğiniz fotoğraflar birkaç dakika içinde servis kaydına eklenir.</p>' +
      '<div class="ekleler"><button class="ekle-btn" id="f_cek">Fotoğraf Çek</button><button class="ekle-btn" id="f_gal">Galeriden Seç</button></div>' +
      '<input type="file" id="f_in1" accept="image/*" capture="environment" style="display:none"><input type="file" id="f_in2" accept="image/*" multiple style="display:none">' +
      '<div class="grid" id="f_grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px"></div>' +
      '<div class="hata" id="f_hata"></div><div class="sheet-btns"><button class="k" id="f_kapat">Kapat</button></div>');
    var in1 = bg.querySelector('#f_in1'), in2 = bg.querySelector('#f_in2'), grid = bg.querySelector('#f_grid'), token = null, bekle = null;
    bg.querySelector('#f_cek').onclick = function () { in1.click(); };
    bg.querySelector('#f_gal').onclick = function () { in2.click(); };
    bg.querySelector('#f_kapat').onclick = function () { bg.remove(); if (grid.children.length) yenile(); };
    function jeton() {
      if (token) return Promise.resolve(token);
      if (!bekle) bekle = rpc('tablet_foto_jeton', { p_token: TOKEN, p_service: GECERLI.id }).then(function (r) { if (r === null || !r.token) throw 0; token = r.token; return token; });
      return bekle;
    }
    in1.onchange = in2.onchange = function (ev) { var l = Array.prototype.slice.call(ev.target.files || []); ev.target.value = ''; l.forEach(gonder); };
    function gonder(file) {
      var kutu = document.createElement('div'); kutu.style.cssText = 'position:relative;aspect-ratio:1;border-radius:10px;overflow:hidden;background:#dfe4ea';
      kutu.innerHTML = '<span style="position:absolute;inset:auto 0 0 0;font:600 11px system-ui;color:#fff;background:rgba(0,0,0,.55);padding:3px;text-align:center">Hazırlanıyor…</span>';
      grid.prepend(kutu); var et = kutu.querySelector('span');
      jeton().then(function (tk) {
        return kucultFoto(file).then(function (blob) {
          var img = document.createElement('img'); img.src = URL.createObjectURL(blob); img.style.cssText = 'width:100%;height:100%;object-fit:cover'; kutu.prepend(img);
          et.textContent = 'Gönderiliyor…';
          var ad = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
          return fetch(URL0 + '/storage/v1/object/servis-fotolari/yukleme/' + tk + '/' + ad, { method: 'POST', headers: { 'Content-Type': 'image/jpeg', 'x-upsert': 'false', apikey: KEY, Authorization: 'Bearer ' + KEY }, body: blob })
            .then(function (r) { if (!r.ok) throw 0; et.textContent = 'Gönderildi ✓'; et.style.background = 'rgba(21,128,61,.85)'; });
        });
      }).catch(function () { et.textContent = 'Gönderilemedi'; et.style.background = 'rgba(185,28,28,.9)'; });
    }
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
