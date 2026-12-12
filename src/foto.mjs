// dumaner.com.tr/foto/ : OTO SERVİS PRO'da servis ekranındaki "Telefondan Ekle" karekodunun açtığı sayfa.
// Adres: https://dumaner.com.tr/foto/#<supabase proje kodu>.<tek kullanımlık anahtar>
// Usta fotoğraf çeker ya da galeriden seçer; sayfa küçültüp (en uzun kenar 1600 px, JPEG) Supabase Storage'da
// yukleme/<anahtar>/ klasörüne gönderir; program oradan alıp servise ekler.

export function fotoPage(projeler) {
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>Servise fotoğraf gönder</title>
<meta name="theme-color" content="#0b1628">
<link rel="icon" href="/assets/oto-servis-pro/icon.svg">
<style>
:root{--bg:#f3f5f8;--card:#fff;--ink:#0f1b2d;--mute:#5d6b7e;--line:#e3e8ef;--acc:#f57c00;--ok:#15803d;--err:#b91c1c}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.top{background:#0b1628;color:#fff;padding:18px 16px}
.top .in{max-width:560px;margin:0 auto}
.top small{color:#b8c3d4;display:block}
.top b{font-size:19px;display:block;margin-top:2px}
.wrap{max-width:560px;margin:0 auto;padding:16px}
.btns{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;height:110px;border-radius:16px;border:0;font:600 16px system-ui;cursor:pointer}
.btn svg{width:34px;height:34px}
.btn.a{background:var(--acc);color:#fff}
.btn.b{background:var(--card);color:var(--ink);border:2px solid var(--line)}
.btn:disabled{opacity:.5}
.durum{margin-top:14px;background:var(--card);border-radius:14px;padding:12px 14px;border:1px solid var(--line);font-weight:600}
.durum.ok{color:var(--ok);border-color:#bbf7d0;background:#f0fdf4}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}
.ph{position:relative;aspect-ratio:1;border-radius:10px;overflow:hidden;background:#dfe4ea}
.ph img{width:100%;height:100%;object-fit:cover}
.ph span{position:absolute;inset:auto 0 0 0;font:600 12px system-ui;color:#fff;background:rgba(0,0,0,.55);padding:3px 6px;text-align:center}
.ph.ok span{background:rgba(21,128,61,.85)}
.ph.err span{background:rgba(185,28,28,.9)}
.not{color:var(--mute);font-size:13px;margin-top:14px}
.hata{background:var(--card);border-radius:16px;padding:28px 20px;text-align:center;margin-top:30px;border:1px solid var(--line)}
.hata b{display:block;font-size:17px;margin-bottom:6px}
.hata p{color:var(--mute);margin:0}
input[type=file]{display:none}
</style>
</head>
<body>
<div id="app"><div class="wrap"><div class="hata"><b>Hazırlanıyor…</b></div></div></div>
<script>
(function () {
  var PROJELER = ${JSON.stringify(projeler)};
  var KOVA = 'servis-fotolari', EN_UZUN = 1600, EN_FAZLA = 30;
  var app = document.getElementById('app');
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hata(b, m) { app.innerHTML = '<div class="wrap"><div class="hata"><b>' + e(b) + '</b><p>' + e(m) + '</p></div></div>'; }
  var KAMERA = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M9 3 7.2 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3H9zm3 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>';
  var GALERI = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5z"/></svg>';

  var m = /^([a-z0-9]{10,40})\\.([0-9a-f]{32})$/i.exec(decodeURIComponent(location.hash.replace(/^#/, '')).trim());
  if (!m) return hata('Bağlantı okunamadı', 'Programdaki "Telefondan Ekle" karekodunu yeniden okutun.');
  var ref = m[1].toLowerCase(), token = m[2].toLowerCase(), key = PROJELER[ref];
  if (!key) return hata('Servis bulunamadı', 'Bu bağlantı tanımlı bir servise ait değil.');
  var URL0 = 'https://' + ref + '.supabase.co';
  var H = { apikey: key, Authorization: 'Bearer ' + key };
  var gonderilen = 0, sayac = 0;

  fetch(URL0 + '/rest/v1/rpc/foto_yukleme_bilgi', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, H), body: JSON.stringify({ p_token: token }) })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (b) {
      if (!b) return hata('Bağlantı geçersiz', 'Programdan yeni bir karekod açın.');
      if (!b.gecerli) return hata('Bağlantının süresi doldu', 'Programda "Telefondan Ekle" ile yeni karekod açın.');
      sayac = b.bekleyen || 0;
      ciz(b);
    })
    .catch(function () { hata('Bağlantı kurulamadı', 'İnternet bağlantınızı kontrol edip sayfayı yenileyin.'); });

  function ciz(b) {
    app.innerHTML = '<header class="top"><div class="in"><small>' + e(b.firma || 'Servis') + ' · ' + e(b.servis_no || '') + '</small><b>' + e(b.plaka || '') + ' fotoğrafları</b></div></header>' +
      '<div class="wrap"><div class="btns">' +
      '<button class="btn a" id="kam">' + KAMERA + 'Fotoğraf Çek</button>' +
      '<button class="btn b" id="gal">' + GALERI + 'Galeriden Seç</button></div>' +
      '<input type="file" id="f1" accept="image/*" capture="environment"><input type="file" id="f2" accept="image/*" multiple>' +
      '<div class="durum" id="durum">Fotoğraflar doğrudan servise gider.</div><div class="grid" id="grid"></div>' +
      '<p class="not">Gönderilenler birkaç saniye içinde bilgisayarda servis kaydına eklenir. Bu bağlantı 12 saat geçerlidir; en fazla ' + EN_FAZLA + ' fotoğraf.</p></div>';
    var f1 = document.getElementById('f1'), f2 = document.getElementById('f2');
    document.getElementById('kam').onclick = function () { f1.click(); };
    document.getElementById('gal').onclick = function () { f2.click(); };
    f1.onchange = f2.onchange = function (ev) { var l = Array.prototype.slice.call(ev.target.files || []); ev.target.value = ''; l.forEach(gonder); };
  }

  function durum() {
    var d = document.getElementById('durum');
    d.className = 'durum' + (gonderilen ? ' ok' : '');
    d.textContent = gonderilen ? gonderilen + ' fotoğraf gönderildi ✓' : 'Fotoğraflar doğrudan servise gider.';
  }

  function kucult(file) {
    return new Promise(function (res, rej) {
      var img = new Image(), u = URL.createObjectURL(file);
      img.onload = function () {
        var k = Math.min(1, EN_UZUN / Math.max(img.naturalWidth, img.naturalHeight));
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

  function gonder(file) {
    var kutu = document.createElement('div');
    kutu.className = 'ph';
    kutu.innerHTML = '<span>Hazırlanıyor…</span>';
    document.getElementById('grid').prepend(kutu);
    var etiket = kutu.querySelector('span');
    if (sayac >= EN_FAZLA) { kutu.className = 'ph err'; etiket.textContent = 'Sınır doldu'; return; }
    sayac++;
    kucult(file).then(function (blob) {
      var img = document.createElement('img');
      img.src = URL.createObjectURL(blob);
      kutu.prepend(img);
      etiket.textContent = 'Gönderiliyor…';
      var ad = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
      return fetch(URL0 + '/storage/v1/object/' + KOVA + '/yukleme/' + token + '/' + ad, { method: 'POST', headers: Object.assign({ 'Content-Type': 'image/jpeg', 'x-upsert': 'false' }, H), body: blob })
        .then(function (r) {
          if (!r.ok) throw 0;
          kutu.className = 'ph ok'; etiket.textContent = 'Gönderildi ✓'; gonderilen++; durum();
        });
    }).catch(function () {
      sayac--;
      kutu.className = 'ph err'; etiket.textContent = 'Gönderilemedi';
    });
  }
})();
</script>
</body>
</html>
`;
}
