// dumaner.com.tr/arac/ : OTO SERVİS PRO araç karekodunun açtığı sayfa.
// Karekod: https://dumaner.com.tr/arac/#<supabase proje kodu>.<araç kodu>
// Sayfa, proje kodunun anon (herkese açık) anahtarını src/content/arac-projeler.json'dan alır
// ve Supabase'teki public.arac_gecmisi(p_kod) fonksiyonunu çağırır. #ornek örnek veriyi gösterir.

export function aracPage(projeler, OSP_ICON) {
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>Araç servis geçmişi</title>
<meta name="theme-color" content="#0b1628">
<link rel="icon" href="/assets/oto-servis-pro/icon.svg">
<style>
:root{--bg:#f3f5f8;--card:#fff;--ink:#0f1b2d;--mute:#5d6b7e;--line:#e3e8ef;--acc:#f57c00;--acc-soft:#fff3e6;--ok:#15803d}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,Inter,sans-serif}
.wrap{max-width:560px;margin:0 auto;padding:16px 16px 40px}
.top{background:#0b1628;color:#fff;padding:18px 16px 54px}
.top .in{max-width:560px;margin:0 auto;display:flex;gap:12px;align-items:center}
.logo{width:52px;height:52px;border-radius:12px;background:#fff;display:grid;place-items:center;overflow:hidden;flex:none}
.logo img{max-width:100%;max-height:100%}
.logo svg{width:52px;height:52px}
.firma{min-width:0;flex:1}
.firma b{display:block;font-size:18px;line-height:1.25}
.firma small{display:block;color:#b8c3d4;font-size:13px;margin-top:2px}
.ara{flex:none;display:inline-flex;align-items:center;gap:6px;background:var(--acc);color:#fff;text-decoration:none;font-weight:600;padding:10px 14px;border-radius:999px}
.ara svg{width:18px;height:18px}
.arac{margin-top:-40px;background:var(--card);border-radius:16px;padding:16px;box-shadow:0 6px 24px rgba(15,27,45,.08)}
.arac h1{margin:0;font-size:20px}
.arac .alt{color:var(--mute);font-size:14px;margin-top:2px}
.plaka{display:inline-flex;align-items:stretch;border:2px solid #111;border-radius:6px;overflow:hidden;font:700 16px/1 ui-monospace,Menlo,Consolas,monospace;margin-bottom:10px}
.plaka i{background:#1d4ed8;color:#fff;font:700 9px/1 system-ui;font-style:normal;padding:0 4px;display:flex;align-items:flex-end;padding-bottom:3px}
.plaka span{padding:6px 10px;background:#fff}
.bakim{margin-top:14px;background:var(--acc-soft);border:1px solid #fcd9b0;border-radius:12px;padding:12px 14px}
.bakim b{display:block;color:#b45309;font-size:13px;text-transform:uppercase;letter-spacing:.04em}
.bakim div{font-size:17px;font-weight:700;margin-top:2px}
.ozet{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.ozet div{background:var(--bg);border-radius:10px;padding:10px 12px}
.ozet small{display:block;color:var(--mute);font-size:12px}
.ozet b{font-size:16px}
h2{font-size:16px;margin:26px 4px 10px}
details{background:var(--card);border-radius:14px;margin-bottom:10px;border:1px solid var(--line)}
summary{list-style:none;cursor:pointer;padding:14px 16px;display:flex;gap:12px;align-items:center}
summary::-webkit-details-marker{display:none}
summary .s{flex:1;min-width:0}
summary .s b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
summary .s small{color:var(--mute);font-size:13px}
summary .t{font-weight:700;white-space:nowrap}
summary .ok{width:10px;height:10px;border-right:2px solid var(--mute);border-bottom:2px solid var(--mute);transform:rotate(45deg);margin:-4px 2px 0;transition:transform .15s}
details[open] summary .ok{transform:rotate(-135deg);margin-top:4px}
.kal{border-top:1px solid var(--line);padding:6px 16px 14px}
.kal h3{font-size:12px;color:var(--mute);text-transform:uppercase;letter-spacing:.05em;margin:12px 0 4px}
.sat{display:flex;gap:10px;padding:7px 0;border-bottom:1px dashed var(--line);font-size:14px}
.sat:last-of-type{border-bottom:0}
.sat .a{flex:1;min-width:0}
.sat .a small{display:block;color:var(--mute);font-size:12px}
.sat .f{white-space:nowrap;font-variant-numeric:tabular-nums}
.top-sat{display:flex;justify-content:space-between;padding-top:10px;margin-top:6px;border-top:1px solid var(--line);font-size:14px}
.top-sat.g{font-weight:700;font-size:15px}
.not{color:var(--mute);font-size:12px;margin-top:8px}
.durum{background:var(--card);border-radius:16px;padding:28px 20px;text-align:center;margin-top:30px;border:1px solid var(--line)}
.durum b{display:block;font-size:17px;margin-bottom:6px}
.durum p{color:var(--mute);margin:0}
.yuk{width:28px;height:28px;border:3px solid var(--line);border-top-color:var(--acc);border-radius:50%;margin:0 auto 12px;animation:d 0.8s linear infinite}
@keyframes d{to{transform:rotate(360deg)}}
.bos{color:var(--mute);text-align:center;padding:16px}
footer{color:var(--mute);font-size:12px;text-align:center;margin-top:28px}
footer a{color:inherit}
.gizli{display:none}
.fotolar{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px}
.fotolar button{padding:0;border:0;border-radius:8px;overflow:hidden;aspect-ratio:1;background:#dfe4ea;cursor:zoom-in}
.fotolar img{width:100%;height:100%;object-fit:cover;display:block}
.buyuk{position:fixed;inset:0;background:rgba(0,0,0,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:9;padding:16px}
.buyuk img{max-width:100%;max-height:80vh;border-radius:8px}
.buyuk p{color:#fff;margin:10px 0 0;text-align:center}
.buyuk .kapat{position:absolute;top:12px;right:12px;background:#fff;border:0;border-radius:999px;width:40px;height:40px;font-size:22px;line-height:1}
.buyuk .ok-s,.buyuk .ok-o{position:absolute;top:50%;background:rgba(255,255,255,.85);border:0;border-radius:999px;width:42px;height:42px;font-size:24px}
.buyuk .ok-s{left:8px}.buyuk .ok-o{right:8px}
</style>
</head>
<body>
<div id="app"><div class="wrap"><div class="durum"><div class="yuk"></div><b>Servis geçmişi yükleniyor…</b></div></div></div>
<noscript><div class="wrap"><div class="durum"><b>JavaScript kapalı</b><p>Servis geçmişini görmek için tarayıcınızda JavaScript açık olmalı.</p></div></div></noscript>
<script>
(function () {
  var PROJELER = ${JSON.stringify(projeler)};
  var OSP_ICON = ${JSON.stringify(OSP_ICON)};
  var TEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>';
  var app = document.getElementById('app');
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var TL = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 });
  function para(k) { return TL.format((Number(k) || 0) / 100); }
  function sayi(n) { return new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(Number(n) || 0); }
  function tarih(s) {
    if (!s) return '';
    var d = new Date(String(s).length === 10 ? s + 'T12:00:00' : s);
    return isNaN(d) ? '' : d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }
  function durum(baslik, metin) {
    app.innerHTML = '<div class="wrap"><div class="durum"><b>' + e(baslik) + '</b><p>' + e(metin) + '</p></div>' + alt() + '</div>';
  }
  function alt() { return '<footer>Bu sayfa <a href="/oto-servis-pro/">OTO SERVİS PRO</a> ile hazırlandı.</footer>'; }

  function ciz(d) {
    var a = d.atolye || {}, v = d.arac || {}, sv = d.servisler || [];
    var ad = a.firma_unvani || 'Servis';
    document.title = ad + ' · Araç servis geçmişi';
    var logo = /^(data:image\\/|https:\\/\\/)/.test(a.firma_logo || '') ? '<img src="' + e(a.firma_logo) + '" alt="">' : OSP_ICON;
    var tel = (a.firma_telefon || '').replace(/[^0-9+]/g, '');
    var h = '<header class="top"><div class="in"><div class="logo">' + logo + '</div><div class="firma"><b>' + e(ad) + '</b>' +
      (a.firma_adres ? '<small>' + e(a.firma_adres) + '</small>' : '') + (a.firma_telefon ? '<small>' + e(a.firma_telefon) + '</small>' : '') + '</div>' +
      (tel.length >= 7 ? '<a class="ara" href="tel:' + e(tel) + '">' + TEL + 'Ara</a>' : '') + '</div></header>';
    h += '<div class="wrap"><section class="arac">';
    if (v.plaka) h += '<div class="plaka">' + (/^\\d{2}/.test(v.plaka) ? '<i>TR</i>' : '') + '<span>' + e(v.plaka) + '</span></div>';
    h += '<h1>' + e([v.marka, v.model].filter(Boolean).join(' ') || 'Aracınız') + '</h1>';
    var bilgi = [v.yil, v.yakit, v.renk].filter(Boolean).join(' · ');
    if (bilgi) h += '<div class="alt">' + e(bilgi) + '</div>';
    var son = sv[0];
    if (son && (son.sonraki_km || son.sonraki_tarih)) {
      var p = [];
      if (son.sonraki_km) p.push(sayi(son.sonraki_km) + ' km');
      if (son.sonraki_tarih) p.push(tarih(son.sonraki_tarih));
      h += '<div class="bakim"><b>Sonraki bakım</b><div>' + e(p.join(' veya ')) + '</div></div>';
    }
    var toplam = sv.reduce(function (t, s) { return t + (Number(s.toplam) || 0); }, 0);
    h += '<div class="ozet"><div><small>Servis kaydı</small><b>' + sv.length + '</b></div><div><small>Toplam harcama</small><b>' + para(toplam) + '</b></div>';
    if (son) h += '<div><small>Son servis</small><b>' + e(tarih(son.tarih)) + '</b></div><div><small>Son kilometre</small><b>' + (son.km ? e(sayi(son.km)) + ' km' : '—') + '</b></div>';
    h += '</div></section>';
    h += '<h2>Yapılan işlemler</h2>';
    if (!sv.length) h += '<div class="bos">Henüz tamamlanmış servis kaydı yok.</div>';
    sv.forEach(function (s, i) {
      var k = s.kalemler || [];
      var isc = k.filter(function (x) { return x.tur === 'iscilik'; }), par = k.filter(function (x) { return x.tur !== 'iscilik'; });
      var baslik = isc.map(function (x) { return x.ad; }).join(' + ') || 'Servis';
      h += '<details' + (i === 0 ? ' open' : '') + '><summary><div class="s"><b>' + e(baslik) + '</b><small>' + e(tarih(s.tarih)) +
        (s.km ? ' · ' + e(sayi(s.km)) + ' km' : '') + '</small></div><span class="t">' + para(s.toplam) + '</span><span class="ok"></span></summary><div class="kal">';
      function grup(adi, liste) {
        if (!liste.length) return;
        h += '<h3>' + adi + '</h3>';
        liste.forEach(function (x) {
          var m = Number(x.miktar) || 0;
          var adet = sayi(m) + ' ' + (x.birim || (x.tur === 'iscilik' ? '' : 'adet'));
          h += '<div class="sat"><div class="a">' + e(x.ad) + '<small>' + e(adet.trim()) + ' × ' + para(x.fiyat) + '</small></div><div class="f">' + para(Math.round(m * (Number(x.fiyat) || 0))) + '</div></div>';
        });
      }
      grup('Parçalar', par);
      grup('İşçilik', isc);
      var fl = s.fotograflar || [];
      if (fl.length) {
        h += '<h3>Fotoğraflar</h3><div class="fotolar">';
        fl.forEach(function (f, j) {
          FOTOLAR.push({ src: fotoAdres(f.yol), not: f.not || '' });
          h += '<button data-foto="' + (FOTOLAR.length - 1) + '"><img loading="lazy" src="' + e(fotoAdres(f.yol)) + '" alt="' + e(f.not || 'Servis fotoğrafı') + '"></button>';
        });
        h += '</div>';
      }
      if (Number(s.iskonto) > 0) h += '<div class="top-sat"><span>İskonto</span><span>%' + e(sayi(s.iskonto)) + '</span></div>';
      h += '<div class="top-sat g"><span>' + (s.kdvsiz ? 'Toplam' : 'Toplam (KDV dahil)') + '</span><span>' + para(s.toplam) + '</span></div>';
      if (!s.kdvsiz) h += '<div class="not">Kalem fiyatları KDV hariçtir.</div>';
      if (s.no) h += '<div class="not">Fiş no: ' + e(s.no) + '</div>';
      h += '</div></details>';
    });
    h += alt() + '</div>';
    app.innerHTML = h;
    app.querySelectorAll('[data-foto]').forEach(function (b) { b.onclick = function () { ac(Number(b.getAttribute('data-foto'))); }; });
  }

  var FOTOLAR = [], FOTO_KOK = '';
  function fotoAdres(yol) { return /^(data:|https:)/.test(yol) ? yol : FOTO_KOK + '/storage/v1/object/public/servis-fotolari/' + yol; }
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

  function ORNEK_FOTO(renk, not) {
    return { yol: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="' + renk + '"/><text x="200" y="210" font-family="sans-serif" font-size="28" fill="#fff" text-anchor="middle">Örnek fotoğraf</text></svg>'), not: not };
  }
  var ORNEK = {
    arac: { plaka: '34 ••• 23', marka: 'Volkswagen', model: 'Passat 2.0 TDI', yil: 2021, yakit: 'Dizel', renk: 'Gri' },
    atolye: { firma_unvani: 'Örnek Oto Servis', firma_telefon: '0212 555 88 99', firma_adres: 'Oto Sanayi Sitesi, İstanbul' },
    servisler: [
      { no: 'SRV-2026-0006', tarih: '2026-12-11T10:00:00Z', km: 142500, sonraki_km: 157500, sonraki_tarih: '2027-12-11', toplam: 288420, kdvsiz: 0, iskonto: 5,
        fotograflar: [ORNEK_FOTO('#9aa7b8', 'Eski yağ filtresi'), ORNEK_FOTO('#c7a27a', 'Yeni filtre takıldı'), ORNEK_FOTO('#7d93ab', 'Motor bölmesi')],
        kalemler: [{ tur: 'parca', ad: 'Castrol Edge 5W-30 (4 Lt)', miktar: 1, birim: 'Adet', fiyat: 145000 }, { tur: 'parca', ad: 'Mann Yağ Filtresi W 712/95', miktar: 1, birim: 'Adet', fiyat: 28000 }, { tur: 'iscilik', ad: 'Periyodik Bakım İşçiliği', miktar: 1, birim: 'saat', fiyat: 80000 }] },
      { no: 'SRV-2026-0003', tarih: '2026-06-03T10:00:00Z', km: 127800, toplam: 540000, kdvsiz: 0, iskonto: 0,
        kalemler: [{ tur: 'parca', ad: 'Ön Fren Balatası', miktar: 1, birim: 'Takım', fiyat: 210000 }, { tur: 'parca', ad: 'Ön Fren Diski', miktar: 2, birim: 'Adet', fiyat: 95000 }, { tur: 'iscilik', ad: 'Fren Bakımı', miktar: 1, birim: '', fiyat: 50000 }] }
    ]
  };

  var hash = decodeURIComponent(location.hash.replace(/^#/, '')).trim();
  if (hash === 'ornek') return ciz(ORNEK);
  var m = /^([a-z0-9]{10,40})\\.([0-9a-f]{16,64})$/i.exec(hash);
  if (!m) return durum('Karekod okunamadı', 'Bu bağlantı eksik ya da bozuk. Aracınızdaki karekodu telefonunuzun kamerasıyla yeniden okutun.');
  var ref = m[1].toLowerCase(), kod = m[2].toLowerCase(), anahtar = PROJELER[ref];
  if (!anahtar) return durum('Servis bulunamadı', 'Bu karekodun ait olduğu servis henüz tanımlı değil. Lütfen aracınızın servisini arayın.');
  FOTO_KOK = 'https://' + ref + '.supabase.co';
  fetch('https://' + ref + '.supabase.co/rest/v1/rpc/arac_gecmisi', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: anahtar, Authorization: 'Bearer ' + anahtar },
    body: JSON.stringify({ p_kod: kod })
  }).then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (d) {
    if (!d || !d.arac) return durum('Araç bulunamadı', 'Bu karekoda ait bir araç yok ya da karekod servis tarafından yenilenmiş. Güncel karekod için servisinizi arayın.');
    ciz(d);
  }).catch(function () {
    durum('Bağlantı kurulamadı', 'Servis geçmişi şu an alınamıyor. İnternet bağlantınızı kontrol edip biraz sonra yeniden deneyin.');
  });
})();
</script>
</body>
</html>
`;
}
