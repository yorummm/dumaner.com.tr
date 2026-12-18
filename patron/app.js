// OTO SERVİS PRO — Patron uygulaması (istemci mantığı). Kaynak: src/patron-app.js → /patron/app.js
//
// Giriş: Supabase Auth (e-posta + parola) = PC programındaki bulut hesabının aynısı. Oturum
// localStorage'da saklanır; RLS owner_id=auth.uid() ile yalnız sahibin verisini (kâr/maliyet dâhil)
// açar. Test için window.__OSP_SB verilirse createClient yerine o kullanılır.
//
// FAZ 1: Özet, Serviste Araçlar, Kasa, Rapor, Stok uyarısı (mevcut tablolardan, salt okuma).
// Finans hub: Stok çalışır; Banka/Çek-Senet/Cariler/Tekrarlı gider yeni tablolarla sonraki fazda.

const SB_CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';

const PROJELER = window.OSP_PROJELER || {};
const REF = Object.keys(PROJELER)[0] || null;
const KEY = REF ? PROJELER[REF] : null;
const URL0 = REF ? 'https://' + REF + '.supabase.co' : null;

const app = document.getElementById('app');
let sb = null;
// Firma bilgisi RLS ile korunur, girişten önce çekilemez. Son girişten telefona önbelleklenip
// giriş ekranında gösterilir (sahibin kendi cihazında, profesyonel görünsün diye).
const FIRMA_CACHE = 'osp_patron_firma_' + REF;
let firma = okuFirmaCache();
let sekme = 'ozet';
function okuFirmaCache() { try { return JSON.parse(localStorage.getItem(FIRMA_CACHE) || '{}') || {}; } catch (x) { return {}; } }

/* ---------- yardımcılar ---------- */
const TL = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 });
const para = (k) => TL.format((Number(k) || 0) / 100);
const paraK = (k) => TL.format(Math.round((Number(k) || 0) / 100)).replace(/,00$/, '');
function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
const DURUM = { kabul: 'Kabul', islemde: 'İşlemde', parca_bekleniyor: 'Parça bekliyor', hazir: 'Hazır · teslim', teslim: 'Teslim' };
function plakaHtml(p) {
  p = String(p || '');
  const m = /^(\d{2})([A-Za-z]{1,3})(\d{1,5})$/.exec(p.replace(/\s+/g, ''));
  const g = m ? m[1] + ' ' + m[2].toUpperCase() + ' ' + m[3] : (p || '—');
  return '<span class="plate"><i>TR</i><span>' + e(g) + '</span></span>';
}
function yerelGun(iso) { // ISO -> 'YYYY-MM-DD' (yerel saat)
  const d = new Date(iso); if (isNaN(d)) return '';
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function bugunGun() { return yerelGun(new Date().toISOString()); }
function isoGunOnce(n) { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(0, 0, 0, 0); return d.toISOString(); }
const OSP_ICON = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#f57c00"/><path fill="#fff" d="M12.2 17.5l1.9-4.7c.4-1 1.3-1.6 2.4-1.6h7c1.1 0 2 .6 2.4 1.6l1.9 4.7c1.1.4 1.9 1.5 1.9 2.7v6.3c0 .6-.5 1.1-1.1 1.1h-1.4c-.6 0-1.1-.5-1.1-1.1v-1.3H13.7v1.3c0 .6-.5 1.1-1.1 1.1h-1.4c-.6 0-1.1-.5-1.1-1.1v-6.3c0-1.2.8-2.3 2.1-2.7zm2.4-.3h10.8l-1.5-3.6c-.1-.3-.4-.5-.7-.5h-6.4c-.3 0-.6.2-.7.5l-1.5 3.6zm-.6 5.7a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm12 0a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"/></svg>';

function ara(id, iç) { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + iç + '</svg>'; }
const IC = {
  ozet: '<path d="M3 12l9-8 9 8M5 10v10h14V10"/>',
  arac: '<path d="M3 13l2-5h14l2 5M5 17h14M7 17v2M17 17v2"/><circle cx="7.5" cy="13.5" r="1"/><circle cx="16.5" cy="13.5" r="1"/>',
  kasa: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
  finans: '<path d="M4 21V9l8-5 8 5v12M9 21v-6h6v6"/>',
  rapor: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  cikis: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  geri: '<path d="M15 6l-6 6 6 6"/>',
  cek: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M3 11h18"/>',
  cari: '<path d="M16 21v-2a4 4 0 0 0-8 0v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/>',
  tekrar: '<path d="M3 10h18M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/>',
  stok: '<path d="M20 7L12 3 4 7v10l8 4 8-4z"/><path d="M4 7l8 4 8-4M12 11v10"/>',
};

/* ---------- veri (PostgREST / supabase-js) ---------- */
async function sorgu(tablo, seç, kur) {
  let q = sb.from(tablo).select(seç);
  if (kur) q = kur(q);
  const { data, error } = await q;
  if (error) throw error;
  return data || [];
}

/* ---------- yazma (telefondan veri girişi) ---------- */
// owner_id bulutta auth.uid() ile otomatik dolar (RLS). synced_at YALNIZ yerel — buluta yazılmaz.
// created_at + updated_at'i telefon ISO olarak yazar ki PC programı pull ederken yeni kaydı alsın.
function uuid() {
  try { if (crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (x) {}
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16); });
}
async function yaz(tablo, obj) {
  const now = new Date().toISOString();
  const kayit = Object.assign({ id: uuid(), created_at: now, updated_at: now }, obj);
  const { error } = await sb.from(tablo).insert(kayit);
  if (error) throw error;
  return kayit;
}
async function guncelle(tablo, id, obj) {
  const { error } = await sb.from(tablo).update(Object.assign({}, obj, { updated_at: new Date().toISOString() })).eq('id', id);
  if (error) throw error;
}
// "1.234,56" / "1234.56" / "1234" -> kuruş (tam sayı). Son ayraç ondalık kabul edilir.
function kurusCozumle(s) {
  s = String(s == null ? '' : s).replace(/[^\d.,]/g, '');
  if (!s) return 0;
  const dec = Math.max(s.lastIndexOf(','), s.lastIndexOf('.'));
  let tam, kus;
  if (dec === -1) { tam = s; kus = ''; }
  else { tam = s.slice(0, dec).replace(/[.,]/g, ''); kus = s.slice(dec + 1).replace(/[.,]/g, ''); }
  kus = (kus + '00').slice(0, 2);
  return (parseInt(tam || '0', 10) * 100) + parseInt(kus || '0', 10);
}
function tarihStr(iso) { const d = iso ? new Date(iso) : null; return (d && !isNaN(d)) ? d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'; }
function tarihIlerle(gun, frekans) {
  const d = new Date(gun + 'T12:00:00'); if (isNaN(d)) return gun;
  if (frekans === 'haftalik') d.setDate(d.getDate() + 7);
  else if (frekans === 'yillik') d.setFullYear(d.getFullYear() + 1);
  else d.setMonth(d.getMonth() + 1);
  return yerelGun(d.toISOString());
}

/* ---------- alt sayfa (sheet) + form parçaları ---------- */
function sheet(baslik, govde, haz) {
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  bg.innerHTML = '<div class="sheet" role="dialog" aria-modal="true"><div class="tut"></div>' +
    '<h3>' + e(baslik) + '<button class="x" type="button" aria-label="Kapat">×</button></h3>' + govde + '</div>';
  document.body.appendChild(bg);
  requestAnimationFrame(() => bg.classList.add('ac'));
  const kapat = () => { bg.classList.remove('ac'); setTimeout(() => { if (bg.parentNode) bg.remove(); }, 220); };
  bg.addEventListener('click', (ev) => { if (ev.target === bg) kapat(); });
  bg.querySelector('.x').addEventListener('click', kapat);
  if (haz) haz(bg, kapat);
  return kapat;
}
function chipGrup(id, secenekler, secili) {
  return '<div class="chips" id="' + id + '">' + secenekler.map((o) =>
    '<button type="button" class="chip' + (o[0] === secili ? ' on' : '') + '" data-v="' + e(o[0]) + '">' + e(o[1]) + '</button>').join('') + '</div>';
}
function chipBagla(bg, id) {
  const grup = bg.querySelector('#' + id);
  if (grup) grup.addEventListener('click', (ev) => {
    const b = ev.target.closest('.chip'); if (!b) return;
    grup.querySelectorAll('.chip').forEach((x) => x.classList.remove('on'));
    b.classList.add('on');
  });
  return () => { const on = grup && grup.querySelector('.chip.on'); return on ? on.dataset.v : null; };
}
function alan(label, ic) { return '<div><label>' + e(label) + '</label>' + ic + '</div>'; }
async function kaydetAkisi(btn, kapat, islem, basari) {
  btn.disabled = true; const esk = btn.textContent; btn.textContent = 'Kaydediliyor…';
  try { await islem(); kapat(); if (basari) basari(); }
  catch (x) {
    btn.disabled = false; btn.textContent = esk;
    const h = btn.closest('.f').querySelector('.hta');
    const msg = (x && /JWT|token|expired|401/i.test(String(x.message || x))) ? 'Oturum süresi doldu, yeniden giriş yapın.' : 'Kaydedilemedi. İnterneti kontrol edip tekrar deneyin.';
    if (h) { h.textContent = msg; h.style.display = 'block'; } else alert(msg);
  }
}

/* ---------- başlangıç ---------- */
async function basla() {
  if (!KEY) { app.innerHTML = '<div class="yukleniyor">Bağlantı tanımlı değil.</div>'; return; }
  try {
    if (window.__OSP_SB) {
      sb = window.__OSP_SB;
    } else {
      const mod = await import(SB_CDN);
      sb = mod.createClient(URL0, KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'osp_patron_' + REF } });
    }
  } catch (x) { app.innerHTML = '<div class="yukleniyor">Bağlantı kurulamadı. İnterneti kontrol edip sayfayı yenileyin.</div>'; return; }

  const { data } = await sb.auth.getSession();
  if (data && data.session) { await uygulama(); } else { girisEkrani(); }
}

/* ---------- giriş ekranı ---------- */
function firmaLogoHtml() {
  if (firma.firma_logo && /^data:image\//.test(firma.firma_logo)) return '<img src="' + e(firma.firma_logo) + '" alt="">';
  const ad = (firma.firma_unvani || 'Oto Servis').trim();
  const bas = ad.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'OS';
  return e(bas);
}

function girisEkrani(hata) {
  const satir2 = [firma.firma_telefon && ('Tel ' + firma.firma_telefon), firma.firma_vergi_dairesi && (firma.firma_vergi_dairesi + ' V.D.'), firma.firma_vergi_no].filter(Boolean).join(' · ');
  const kimlik = firma.firma_unvani ? (
    '<div class="foto-yeri"><div class="daire">' + firmaLogoHtml() + '</div>' +
      '<div class="roz">' + ara('', '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="3.2"/>') + '</div></div>' +
    '<div class="firma-kimlik"><b>' + e(firma.firma_unvani) + '</b><span>' +
      (firma.firma_adres ? e(firma.firma_adres) + '<br>' : '') + e(satir2) + '</span></div>'
  ) : '';

  app.innerHTML =
    '<div class="giris">' +
      '<div class="ust"><div class="mark"><span class="lg">' + OSP_ICON + '</span>OTO SERVİS PRO</div>' +
        '<h1>Patron Girişi</h1><p>Yalnızca işletme sahibi</p></div>' +
      '<form class="govde" id="gf" autocomplete="on">' +
        kimlik +
        '<div class="giris-not">Bu bölüme <b>sadece patron</b> girer — PC programındaki <b>bulut hesabıyla</b>. Tablet gibi herkese açık kod yoktur.</div>' +
        (hata ? '<div class="hata">' + e(hata) + '</div>' : '') +
        '<div class="alan"><label for="eposta">E-posta</label><input id="eposta" type="email" inputmode="email" autocomplete="username" required></div>' +
        '<div class="alan"><label for="parola">Parola</label><input id="parola" type="password" autocomplete="current-password" required></div>' +
        '<button class="btn" id="gb" type="submit">Giriş yap</button>' +
        '<div class="ipucu">Kâr ve maliyet dâhil her şey yalnız giriş sonrası görünür.</div>' +
      '</form>' +
    '</div>';

  const f = document.getElementById('gf');
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const btn = document.getElementById('gb');
    const em = document.getElementById('eposta').value.trim();
    const pw = document.getElementById('parola').value;
    if (!em || !pw) return;
    btn.disabled = true; btn.textContent = 'Giriş yapılıyor…';
    const { error } = await sb.auth.signInWithPassword({ email: em, password: pw });
    if (error) {
      let msg = 'E-posta veya parola hatalı.';
      if (/Email not confirmed/i.test(error.message)) msg = 'E-posta adresi doğrulanmamış.';
      else if (/network|fetch/i.test(error.message)) msg = 'Bağlantı kurulamadı, interneti kontrol edin.';
      girisEkrani(msg);
      return;
    }
    await uygulama();
  });
}

/* ---------- uygulama kabuğu ---------- */
async function firmaYukle() {
  try {
    const rows = await sorgu('app_settings', 'key,value', (q) =>
      q.in('key', ['firma_unvani', 'firma_adres', 'firma_telefon', 'firma_vergi_dairesi', 'firma_vergi_no', 'firma_logo']));
    firma = {};
    rows.forEach((r) => { firma[r.key] = r.value; });
    try { localStorage.setItem(FIRMA_CACHE, JSON.stringify(firma)); } catch (x) {}
  } catch (x) { /* yoksay */ }
}

async function uygulama() {
  app.innerHTML = '<div class="yukleniyor"><div class="spin"></div><div>Yükleniyor…</div></div>';
  await firmaYukle();
  app.innerHTML =
    '<header class="appbar brand" id="bar"></header>' +
    '<main id="ekran"><div class="yiv"><div class="spin"></div></div></main>' +
    '<nav class="tabbar" id="tab"></nav>';
  tabCiz();
  goster('ozet');
}

function tabCiz() {
  const t = [['ozet', 'Özet', IC.ozet], ['araclar', 'Araçlar', IC.arac], ['kasa', 'Kasa', IC.kasa], ['finans', 'Finans', IC.finans], ['rapor', 'Rapor', IC.rapor]];
  document.getElementById('tab').innerHTML = t.map(([k, ad, ik]) =>
    '<button class="tab' + (sekme === k ? ' on' : '') + '" data-k="' + k + '">' + ara('ti', ik) + ad + '</button>').join('');
  document.querySelectorAll('#tab .tab').forEach((b) => b.addEventListener('click', () => goster(b.dataset.k)));
}

function barCiz(baslik, alt, geri) {
  const bar = document.getElementById('bar');
  if (geri) {
    const hedef = (typeof geri === 'string') ? geri : 'finans';
    const etiket = { finans: 'Finans', banka: 'Banka' }[hedef] || 'Geri';
    bar.className = 'appbar';
    bar.innerHTML = '<div class="r1"><button class="geri" id="gr">' + ara('', IC.geri) + e(etiket) + '</button></div>' +
      '<h2>' + e(baslik) + '</h2>' + (alt ? '<div class="alt">' + e(alt) + '</div>' : '');
    document.getElementById('gr').addEventListener('click', () => goster(hedef));
    return;
  }
  const marka = (sekme === 'ozet');
  bar.className = 'appbar' + (marka ? ' brand' : '');
  bar.innerHTML =
    '<div class="r1"><div class="mark"><span class="lg">' + OSP_ICON + '</span><span>' + e(firma.firma_unvani || 'OTO SERVİS PRO') + '</span></div>' +
      '<button class="cik" id="ck">' + ara('', IC.cikis) + 'Çıkış</button></div>' +
    '<h2>' + e(baslik) + '</h2>' + (alt ? '<div class="alt">' + e(alt) + '</div>' : '');
  document.getElementById('ck').addEventListener('click', cikis);
}

async function cikis() {
  try { await sb.auth.signOut(); } catch (x) {}
  firma = firma || {}; sekme = 'ozet';
  girisEkrani();
}

function ekranYiv() { document.getElementById('ekran').innerHTML = '<div class="yiv"><div class="spin"></div></div>'; }
function ekranHata(msg) { document.getElementById('ekran').innerHTML = '<div class="bos">' + e(msg || 'Veri alınamadı. Sayfayı yenileyin.') + '</div>'; }

const ANA_TABLAR = ['ozet', 'araclar', 'kasa', 'finans', 'rapor'];
const FINANS_ALT = ['stok', 'banka', 'banka-detay', 'cek', 'cariler', 'tekrarli'];
async function goster(k, arg) {
  sekme = ANA_TABLAR.indexOf(k) >= 0 ? k : (FINANS_ALT.indexOf(k) >= 0 ? 'finans' : sekme);
  tabCiz();
  ekranYiv();
  try {
    if (k === 'ozet') await ekranOzet();
    else if (k === 'araclar') await ekranAraclar();
    else if (k === 'kasa') await ekranKasa();
    else if (k === 'finans') ekranFinans();
    else if (k === 'rapor') await ekranRapor();
    else if (k === 'stok') await ekranStok();
    else if (k === 'banka') await ekranBanka();
    else if (k === 'banka-detay') await ekranBankaDetay(arg);
    else if (k === 'cek') await ekranCek();
    else if (k === 'cariler') await ekranCariler();
    else if (k === 'tekrarli') await ekranTekrarli();
  } catch (x) {
    if (x && /JWT|token|expired|401/i.test(String(x.message || x))) { await cikis(); return; }
    ekranHata((x && x.message) ? ('Hata: ' + x.message) : null);
  }
}

/* ---------- ortak hesaplar ---------- */
function gelirMi(t) { return t === 'tahsilat' || t === 'satis'; }

/* ---------- ÖZET ---------- */
async function ekranOzet() {
  const bugun = bugunGun();
  const [nakitler, acikServisler, teslimler] = await Promise.all([
    sorgu('cash_transactions', 'type,method,amount,occurred_at', (q) => q.is('deleted_at', null).gte('occurred_at', isoGunOnce(1))),
    sorgu('services', 'id,status', (q) => q.is('deleted_at', null).neq('status', 'teslim')),
    sorgu('services', 'id,closed_at', (q) => q.eq('status', 'teslim').gte('closed_at', isoGunOnce(1))),
  ]);
  const bugunNak = nakitler.filter((t) => yerelGun(t.occurred_at) === bugun);
  let ciro = 0, giderT = 0, nakitNet = 0;
  bugunNak.forEach((t) => {
    const a = Number(t.amount) || 0;
    if (gelirMi(t.type)) ciro += a; else giderT += a;
    if (t.method === 'nakit') nakitNet += gelirMi(t.type) ? a : -a;
  });
  const serviste = acikServisler.filter((s) => s.status && s.status !== 'teslim').length;
  const teslim = teslimler.filter((s) => yerelGun(s.closed_at) === bugun).length;

  barCiz('Günaydın, Patron', bugunYazi() + ' · ' + (firma.firma_unvani || 'İşletmeniz'));
  document.getElementById('ekran').innerHTML =
    '<div class="hero ok"><div class="l">Bugünkü tahsilat</div><div class="v">' + para(ciro) + '</div>' +
      '<div class="d' + (giderT ? '' : ' flat') + '">' + (giderT ? ('Gider ' + para(giderT) + ' · Net ' + para(ciro - giderT)) : 'Bugün gider yok') + '</div></div>' +
    '<div class="g2">' +
      tile('Serviste araç', serviste + ' araç') +
      tile('Bugün teslim', teslim + ' araç') +
      tile('Bugün nakit', para(nakitNet), nakitNet >= 0 ? 'good' : 'warn') +
      tile('Bugün gider', para(giderT), 'warn') +
    '</div>' +
    '<div class="bl"><span>Hızlı bakış</span></div>' +
    '<button class="huli" data-git="araclar"><div class="hi d">' + ara('', IC.arac) + '</div><div class="ht"><b>Serviste araçlar</b><small>açık işleri ve kârı gör</small></div><div class="sag">' + ara('', '<path d="M9 6l6 6-6 6"/>') + '</div></button>' +
    '<button class="huli" data-git="kasa"><div class="hi c">' + ara('', IC.kasa) + '</div><div class="ht"><b>Kasa &amp; ödemeler</b><small>bugünkü tahsilat dağılımı</small></div><div class="sag">' + ara('', '<path d="M9 6l6 6-6 6"/>') + '</div></button>' +
    '<button class="huli" data-git="rapor"><div class="hi a">' + ara('', IC.rapor) + '</div><div class="ht"><b>Raporlar</b><small>son 7 gün</small></div><div class="sag">' + ara('', '<path d="M9 6l6 6-6 6"/>') + '</div></button>';
  document.querySelectorAll('#ekran [data-git]').forEach((b) => b.addEventListener('click', () => goster(b.dataset.git)));
}
function tile(l, v, renk) { return '<div class="tile"><div class="l">' + e(l) + '</div><div class="v' + (renk ? ' ' + renk : '') + '">' + e(v) + '</div></div>'; }
function bugunYazi() { return new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' }); }

/* ---------- SERVİSTE ARAÇLAR ---------- */
async function ekranAraclar() {
  const servisler = await sorgu('services', 'id,no,status,total,opened_at,vehicle_id,customer_id,discount_rate', (q) =>
    q.is('deleted_at', null).neq('status', 'teslim').order('opened_at', { ascending: true }));
  if (!servisler.length) { barCiz('Serviste', 'açık iş yok'); document.getElementById('ekran').innerHTML = '<div class="bos">Şu an serviste açık araç yok.</div>'; return; }

  const sids = servisler.map((s) => s.id);
  const vids = [...new Set(servisler.map((s) => s.vehicle_id).filter(Boolean))];
  const cids = [...new Set(servisler.map((s) => s.customer_id).filter(Boolean))];
  const [araclar, musteriler, kalemler] = await Promise.all([
    vids.length ? sorgu('vehicles', 'id,plate,brand,model', (q) => q.in('id', vids)) : [],
    cids.length ? sorgu('customers', 'id,name', (q) => q.in('id', cids)) : [],
    sids.length ? sorgu('service_items', 'service_id,kind,product_id,qty,unit_price,checked', (q) => q.in('service_id', sids).is('deleted_at', null)) : [],
  ]);
  const vmap = {}; araclar.forEach((v) => { vmap[v.id] = v; });
  const cmap = {}; musteriler.forEach((c) => { cmap[c.id] = c; });
  const pids = [...new Set(kalemler.filter((i) => i.product_id).map((i) => i.product_id))];
  const urunler = pids.length ? await sorgu('products', 'id,purchase_price', (q) => q.in('id', pids)) : [];
  const pmap = {}; urunler.forEach((p) => { pmap[p.id] = p; });

  const kalemMap = {};
  kalemler.forEach((i) => { if (Number(i.checked) === 1 || i.checked == null) (kalemMap[i.service_id] = kalemMap[i.service_id] || []).push(i); });

  let acikToplam = 0;
  const kartlar = servisler.map((s) => {
    const v = vmap[s.vehicle_id] || {}, c = cmap[s.customer_id] || {};
    const its = kalemMap[s.id] || [];
    let satis = 0, maliyet = 0;
    its.forEach((i) => {
      const q = Number(i.qty) || 0, up = Number(i.unit_price) || 0;
      satis += q * up;
      if (i.product_id && pmap[i.product_id]) maliyet += q * (Number(pmap[i.product_id].purchase_price) || 0);
    });
    const disc = Math.min(100, Math.max(0, Number(s.discount_rate) || 0)) / 100;
    const kar = Math.round((satis - maliyet) * (1 - disc));
    const tutar = Number(s.total) || Math.round(satis * (1 - disc));
    acikToplam += tutar;
    const marka = [v.brand, v.model].filter(Boolean).join(' ') || 'Araç';
    return '<div class="item">' + plakaHtml(v.plate) +
      '<div class="mid"><b>' + e(marka) + '</b><small>' + e(c.name || '—') + '</small>' +
        '<span class="badge b-' + e(s.status) + '">' + e(DURUM[s.status] || s.status) + '</span></div>' +
      '<div class="end"><div class="amt">' + para(tutar) + '</div>' +
        (kar ? '<div class="k good">kâr ' + para(kar) + '</div>' : '') + '</div></div>';
  }).join('');

  barCiz('Serviste', servisler.length + ' araç · açık ' + para(acikToplam));
  document.getElementById('ekran').innerHTML = '<div class="list">' + kartlar + '</div>' +
    '<div class="bos" style="padding:14px 10px 4px">Kâr, satış fiyatı eksi parça alış maliyeti olarak hesaplanır (işçilik tam kâr).</div>';
}

/* ---------- KASA ---------- */
async function ekranKasa() {
  const bugun = bugunGun();
  const nakitler = await sorgu('cash_transactions', 'type,method,amount,occurred_at,expense_category,note', (q) => q.is('deleted_at', null).gte('occurred_at', isoGunOnce(1)));
  const g = nakitler.filter((t) => yerelGun(t.occurred_at) === bugun);
  const topl = { nakit: 0, kart: 0, havale: 0 };
  let gelir = 0, gider = 0;
  const giderler = [];
  g.forEach((t) => {
    const a = Number(t.amount) || 0;
    if (gelirMi(t.type)) { gelir += a; if (topl[t.method] != null) topl[t.method] += a; }
    else { gider += a; giderler.push(t); }
  });
  const enb = Math.max(topl.nakit, topl.kart, topl.havale, 1);
  const bar = (ad, k, key) => '<div><div class="pl"><b>' + ad + '</b><span>' + para(k) + '</span></div><div class="track"><i class="' + key + '" style="width:' + Math.round((k / enb) * 100) + '%"></i></div></div>';

  barCiz('Kasa & Ödemeler', 'Bugün · ' + new Date().toLocaleDateString('tr-TR'));
  let html =
    '<div class="hero ok"><div class="l">Bugünkü net</div><div class="v">' + para(gelir - gider) + '</div>' +
      '<div class="d flat">Tahsilat ' + para(gelir) + ' − Gider ' + para(gider) + '</div></div>' +
    '<div class="bl"><span>Bugünkü tahsilat</span></div>' +
    '<div class="card"><div class="pay">' + bar('Nakit', topl.nakit, 'nakit') + bar('Kredi kartı', topl.kart, 'kart') + bar('Havale / EFT', topl.havale, 'havale') + '</div></div>';
  if (giderler.length) {
    html += '<div class="bl"><span>Bugünkü gider · ' + para(gider) + '</span></div><div class="list">' +
      giderler.map((t) => '<div class="item" style="padding:9px 12px"><div class="flow" style="flex:1"><div class="dk out">−</div><div class="t"><b>' + e(t.expense_category || t.note || 'Gider') + '</b><small>' + e(t.note || '') + '</small></div><div class="amt out">' + para(t.amount) + '</div></div></div>').join('') + '</div>';
  }
  document.getElementById('ekran').innerHTML = html;
}

/* ---------- RAPOR ---------- */
async function ekranRapor() {
  const nakitler = await sorgu('cash_transactions', 'type,amount,occurred_at', (q) => q.is('deleted_at', null).gte('occurred_at', isoGunOnce(7)));
  const gunler = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    gunler.push({ gun: yerelGun(d.toISOString()), ad: d.toLocaleDateString('tr-TR', { weekday: 'short' }), ciro: 0 });
  }
  const gmap = {}; gunler.forEach((g) => { gmap[g.gun] = g; });
  let hafta = 0;
  nakitler.forEach((t) => { if (!gelirMi(t.type)) return; const g = gmap[yerelGun(t.occurred_at)]; if (g) { g.ciro += Number(t.amount) || 0; hafta += Number(t.amount) || 0; } });
  const enb = Math.max(...gunler.map((g) => g.ciro), 1);

  barCiz('Raporlar', 'Son 7 gün · tahsilat');
  document.getElementById('ekran').innerHTML =
    '<div class="g2">' + tile('Haftalık tahsilat', para(hafta)) + tile('Günlük ortalama', para(Math.round(hafta / 7))) + '</div>' +
    '<div class="card"><div class="bl" style="margin:0 0 2px"><span>Günlük tahsilat</span><span style="text-transform:none">en yüksek ' + para(enb) + '</span></div>' +
      '<div class="bars">' + gunler.map((g, i) => {
        const on = i === gunler.length - 1;
        return '<div class="b' + (on ? ' on' : '') + '"><div class="bar" style="height:' + Math.max(4, Math.round((g.ciro / enb) * 72)) + 'px"><i style="height:100%"></i></div><small>' + e(on ? 'Bugün' : g.ad) + '</small></div>';
      }).join('') + '</div></div>';
}

/* ---------- FİNANS (hub) ---------- */
function ekranFinans() {
  barCiz('Finans', 'telefondan yürüt ve veri gir');
  const sat = (ik, renk, bas, alt, sag, git) =>
    '<button class="huli"' + (git ? ' data-git="' + git + '"' : ' disabled') + '><div class="hi ' + renk + '">' + ara('', ik) + '</div>' +
      '<div class="ht"><b>' + bas + '</b><small>' + alt + '</small></div><div class="sag">' + sag + '</div></button>';
  const ok = ara('', '<path d="M9 6l6 6-6 6"/>');
  document.getElementById('ekran').innerHTML = '<div class="hub">' +
    sat(IC.cari, 'c', 'Cariler', 'alacak / borç, tahsilat & ödeme gir', ok, 'cariler') +
    sat(IC.kasa, 'a', 'Banka hesapları', 'bakiye ve hareket girişi', ok, 'banka') +
    sat(IC.cek, 'b', 'Çek & Senet', 'vade takvimi, portföy', '<span class="uyari" id="ceksay" style="display:none"></span>' + ok, 'cek') +
    sat(IC.tekrar, 'b', 'Tekrarlı gider & ödeme', 'kira, maaş, kredi taksidi', '<span class="uyari" id="tekrarsay" style="display:none"></span>' + ok, 'tekrarli') +
    sat(IC.stok, 'd', 'Stok uyarısı', 'kritik seviyedeki ürünler', '<span class="uyari" id="stoksay">•</span>' + ok, 'stok') +
    '</div>' +
    '<div class="bos" style="padding:16px 10px 4px">Telefondan girdiğiniz tahsilat, ödeme, banka hareketi ve tekrarlı gider bulut üzerinden PC programına da işlenir.</div>';
  document.querySelectorAll('#ekran [data-git]').forEach((b) => b.addEventListener('click', () => goster(b.dataset.git)));
  // rozetleri arka planda getir
  stokSayisi().then((n) => { const el = document.getElementById('stoksay'); if (el) { if (n > 0) el.textContent = n + ' ürün'; else { el.className = 'yakinda'; el.textContent = 'temiz'; } } }).catch(() => {});
  cekVadesiGelen().then((n) => { const el = document.getElementById('ceksay'); if (el && n > 0) { el.style.display = ''; el.textContent = n + ' vade'; } }).catch(() => {});
  tekrarVadesiGelen().then((n) => { const el = document.getElementById('tekrarsay'); if (el && n > 0) { el.style.display = ''; el.textContent = n + ' ödeme'; } }).catch(() => {});
}
async function cekVadesiGelen() {
  const b = bugunGun();
  const rows = await sorgu('cheques', 'due_date,status', (q) => q.is('deleted_at', null).eq('status', 'portfoyde'));
  return rows.filter((c) => c.due_date && c.due_date <= b).length;
}
async function tekrarVadesiGelen() {
  const b = bugunGun();
  const rows = await sorgu('recurring_payments', 'next_due,active', (q) => q.is('deleted_at', null).eq('active', 1));
  return rows.filter((p) => p.next_due && p.next_due <= b).length;
}

async function stokKritikListe() {
  const urunler = await sorgu('products', 'id,name,brand,min_stock', (q) => q.is('deleted_at', null).gt('min_stock', 0));
  if (!urunler.length) return [];
  const pids = urunler.map((p) => p.id);
  // çok ürün olabilir: parça parça hareket topla
  const hareket = {};
  for (let i = 0; i < pids.length; i += 150) {
    const dilim = pids.slice(i, i + 150);
    const hs = await sorgu('stock_movements', 'product_id,qty', (q) => q.in('product_id', dilim).is('deleted_at', null));
    hs.forEach((h) => { hareket[h.product_id] = (hareket[h.product_id] || 0) + (Number(h.qty) || 0); });
  }
  return urunler.map((p) => ({ ...p, mevcut: hareket[p.id] || 0 })).filter((p) => p.mevcut <= Number(p.min_stock)).sort((a, b) => (a.mevcut - a.min_stock) - (b.mevcut - b.min_stock));
}
async function stokSayisi() { try { return (await stokKritikListe()).length; } catch (x) { return 0; } }

/* ---------- STOK UYARISI ---------- */
async function ekranStok() {
  const liste = await stokKritikListe();
  barCiz('Stok Uyarısı', liste.length ? (liste.length + ' ürün kritik seviyede') : 'stok seviyeleri yeterli', true);
  if (!liste.length) { document.getElementById('ekran').innerHTML = '<div class="bos">Kritik seviyenin altında ürün yok. 👍</div>'; return; }
  const birim = (n) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(Number(n) || 0);
  document.getElementById('ekran').innerHTML = '<div class="list">' + liste.map((p) =>
    '<div class="item"><div class="flow" style="flex:1"><div class="dk out">!</div><div class="t"><b>' + e(p.name || 'Ürün') + '</b><small>' + e(p.brand || '') + (p.brand ? ' · ' : '') + 'min ' + birim(p.min_stock) + '</small></div>' +
      '<div class="amt out">' + birim(p.mevcut) + '</div></div></div>').join('') + '</div>';
}

/* ---------- CARİLER (alacak / borç + tahsilat/ödeme girişi) ---------- */
let cariSeg = 'alacak';
function segCiz(secenekler, secili, prefix) {
  return '<div class="seg" id="seg">' + secenekler.map((o) =>
    '<button type="button" data-k="' + e(o[0]) + '"' + (o[0] === secili ? ' class="on"' : '') + '>' + e(o[1]) + '</button>').join('') + '</div>';
}
async function ekranCariler() {
  const seg = cariSeg;
  let liste, baslik;
  if (seg === 'alacak') {
    const [musteriler, servisler, tahsilatlar] = await Promise.all([
      sorgu('customers', 'id,name', (q) => q.is('deleted_at', null)),
      sorgu('services', 'customer_id,total', (q) => q.is('deleted_at', null).not('closed_at', 'is', null)),
      sorgu('cash_transactions', 'customer_id,amount', (q) => q.is('deleted_at', null).eq('type', 'tahsilat')),
    ]);
    const bak = {}; musteriler.forEach((c) => { bak[c.id] = 0; });
    servisler.forEach((s) => { if (bak[s.customer_id] != null) bak[s.customer_id] += Number(s.total) || 0; });
    tahsilatlar.forEach((t) => { if (bak[t.customer_id] != null) bak[t.customer_id] -= Number(t.amount) || 0; });
    liste = musteriler.map((c) => ({ id: c.id, ad: c.name || '—', bakiye: bak[c.id] || 0 }));
    baslik = 'alacaklar · tahsilat gir';
  } else {
    const [tedarikciler, girisler, odemeler] = await Promise.all([
      sorgu('suppliers', 'id,name', (q) => q.is('deleted_at', null)),
      sorgu('stock_entries', 'supplier_id,total', (q) => q.is('deleted_at', null)),
      sorgu('cash_transactions', 'supplier_id,amount', (q) => q.is('deleted_at', null).eq('type', 'tedarikci_odeme')),
    ]);
    const bak = {}; tedarikciler.forEach((s) => { bak[s.id] = 0; });
    girisler.forEach((g) => { if (bak[g.supplier_id] != null) bak[g.supplier_id] += Number(g.total) || 0; });
    odemeler.forEach((o) => { if (bak[o.supplier_id] != null) bak[o.supplier_id] -= Number(o.amount) || 0; });
    liste = tedarikciler.map((s) => ({ id: s.id, ad: s.name || '—', bakiye: bak[s.id] || 0 }));
    baslik = 'borçlar · ödeme gir';
  }
  const bakiyeli = liste.filter((x) => Math.round(x.bakiye) !== 0).sort((a, b) => b.bakiye - a.bakiye);
  const toplam = bakiyeli.reduce((t, x) => t + (x.bakiye > 0 ? x.bakiye : 0), 0);

  barCiz('Cariler', baslik, true);
  const seg2 = segCiz([['alacak', 'Alacaklarım'], ['borc', 'Borçlarım']], seg === 'alacak' ? 'alacak' : 'borc');
  let html = seg2 + '<div class="hero ' + (seg === 'alacak' ? 'ok' : 'warn') + '"><div class="l">' + (seg === 'alacak' ? 'Toplam alacak' : 'Toplam borç') + '</div><div class="v">' + para(toplam) + '</div><div class="d flat">' + bakiyeli.length + ' cari hareket bekliyor</div></div>';
  if (!bakiyeli.length) html += '<div class="bos">' + (seg === 'alacak' ? 'Açık alacağı olan müşteri yok.' : 'Açık borcu olan tedarikçi yok.') + '</div>';
  else html += '<div class="list">' + bakiyeli.map((x) =>
    '<div class="item tapcard" data-id="' + e(x.id) + '" data-ad="' + e(x.ad) + '" data-bak="' + x.bakiye + '"><div class="mid" style="margin-left:2px"><b>' + e(x.ad) + '</b><small>' + (seg === 'alacak' ? 'tıkla → tahsilat al' : 'tıkla → ödeme yap') + '</small></div>' +
      '<div class="end"><div class="amt ' + (seg === 'alacak' ? 'good' : 'out') + '">' + para(Math.abs(x.bakiye)) + '</div><small style="color:var(--sub);font-size:10px">' + (x.bakiye >= 0 ? (seg === 'alacak' ? 'alacak' : 'borç') : 'fazla ödeme') + '</small></div></div>').join('') + '</div>';
  document.getElementById('ekran').innerHTML = html;
  document.querySelectorAll('#seg button').forEach((b) => b.addEventListener('click', () => { cariSeg = (b.dataset.k === 'alacak') ? 'alacak' : 'borc'; goster('cariler'); }));
  document.querySelectorAll('#ekran .item[data-id]').forEach((it) => it.addEventListener('click', () => cariHareketSheet(seg, it.dataset.id, it.dataset.ad, Number(it.dataset.bak))));
}
function cariHareketSheet(seg, id, ad, bakiye) {
  const tahsilat = (seg === 'alacak');
  const govde = '<div class="f">' +
    '<div class="ipt">' + e(ad) + ' · ' + (tahsilat ? 'alacak' : 'borç') + ' ' + para(Math.abs(bakiye)) + '</div>' +
    alan('Tutar', '<input id="tutar" type="text" inputmode="decimal" class="big" placeholder="0,00">') +
    alan('Ödeme yöntemi', chipGrup('yontem', [['nakit', 'Nakit'], ['kart', 'Kart'], ['havale', 'Havale']], 'nakit')) +
    alan('Not (opsiyonel)', '<input id="not" type="text" placeholder="açıklama">') +
    '<div class="hta" style="display:none"></div>' +
    '<button class="kaydet" type="button" id="kb">' + (tahsilat ? 'Tahsilatı kaydet' : 'Ödemeyi kaydet') + '</button></div>';
  sheet(tahsilat ? 'Tahsilat al' : 'Ödeme yap', govde, (bg, kapat) => {
    const yontemOku = chipBagla(bg, 'yontem');
    bg.querySelector('#kb').addEventListener('click', () => {
      const tutar = kurusCozumle(bg.querySelector('#tutar').value);
      if (tutar <= 0) { bg.querySelector('#tutar').focus(); return; }
      const obj = { type: tahsilat ? 'tahsilat' : 'tedarikci_odeme', method: yontemOku() || 'nakit', amount: tutar, note: bg.querySelector('#not').value.trim() || null, occurred_at: new Date().toISOString() };
      if (tahsilat) obj.customer_id = id; else obj.supplier_id = id;
      kaydetAkisi(bg.querySelector('#kb'), kapat, () => yaz('cash_transactions', obj), () => goster('cariler'));
    });
    setTimeout(() => { try { bg.querySelector('#tutar').focus(); } catch (x) {} }, 260);
  });
}

/* ---------- BANKA HESAPLARI ---------- */
async function ekranBanka() {
  const [hesaplar, hareketler] = await Promise.all([
    sorgu('bank_accounts', 'id,name,bank_name,iban_last,opening_balance,sort', (q) => q.is('deleted_at', null).order('sort', { ascending: true })),
    sorgu('bank_movements', 'account_id,direction,amount', (q) => q.is('deleted_at', null)),
  ]);
  const bak = {}; hesaplar.forEach((h) => { bak[h.id] = Number(h.opening_balance) || 0; });
  hareketler.forEach((m) => { if (bak[m.account_id] == null) return; const a = Number(m.amount) || 0; bak[m.account_id] += (m.direction === 'giris') ? a : -a; });
  const toplam = hesaplar.reduce((t, h) => t + (bak[h.id] || 0), 0);

  barCiz('Banka Hesapları', hesaplar.length ? (hesaplar.length + ' hesap · toplam ' + para(toplam)) : 'henüz hesap yok', true);
  let html = '';
  if (hesaplar.length) html += '<div class="hero ok"><div class="l">Toplam bakiye</div><div class="v">' + para(toplam) + '</div><div class="d flat">' + hesaplar.length + ' hesap</div></div>';
  html += '<div class="list">' + hesaplar.map((h) =>
    '<div class="item tapcard" data-id="' + e(h.id) + '"><div class="hi c" style="width:38px;height:38px;flex:none">' + ara('', IC.kasa) + '</div>' +
      '<div class="mid"><b>' + e(h.name || 'Hesap') + '</b><small>' + e(h.bank_name || '') + (h.iban_last ? ' ···' + e(h.iban_last) : '') + '</small></div>' +
      '<div class="end"><div class="amt">' + para(bak[h.id] || 0) + '</div></div></div>').join('') + '</div>';
  html += '<button class="ekle" id="hesapEkle" style="margin-top:12px">' + ara('', '<path d="M12 5v14M5 12h14"/>') + 'Hesap ekle</button>';
  document.getElementById('ekran').innerHTML = html;
  document.querySelectorAll('#ekran .item[data-id]').forEach((it) => it.addEventListener('click', () => goster('banka-detay', it.dataset.id)));
  document.getElementById('hesapEkle').addEventListener('click', hesapEkleSheet);
}
function hesapEkleSheet() {
  const govde = '<div class="f">' +
    alan('Hesap adı', '<input id="ad" type="text" placeholder="Örn. Ziraat TL">') +
    '<div class="f-iki">' + alan('Banka', '<input id="banka" type="text" placeholder="Ziraat">') + alan('IBAN son 4', '<input id="iban" type="text" inputmode="numeric" maxlength="4" placeholder="1234">') + '</div>' +
    alan('Açılış bakiyesi', '<input id="acilis" type="text" inputmode="decimal" placeholder="0,00">') +
    '<div class="hta" style="display:none"></div>' +
    '<button class="kaydet" type="button" id="kb">Hesabı ekle</button></div>';
  sheet('Yeni banka hesabı', govde, (bg, kapat) => {
    bg.querySelector('#kb').addEventListener('click', () => {
      const ad = bg.querySelector('#ad').value.trim();
      if (!ad) { bg.querySelector('#ad').focus(); return; }
      const obj = { name: ad, bank_name: bg.querySelector('#banka').value.trim() || null, iban_last: bg.querySelector('#iban').value.replace(/\D/g, '').slice(0, 4) || null, opening_balance: kurusCozumle(bg.querySelector('#acilis').value), sort: 999, note: null };
      kaydetAkisi(bg.querySelector('#kb'), kapat, () => yaz('bank_accounts', obj), () => goster('banka'));
    });
  });
}
async function ekranBankaDetay(id) {
  const hesaplar = await sorgu('bank_accounts', 'id,name,bank_name,iban_last,opening_balance', (q) => q.eq('id', id).is('deleted_at', null));
  const h = hesaplar[0];
  if (!h) { goster('banka'); return; }
  const hareketler = await sorgu('bank_movements', 'id,direction,amount,category,note,occurred_at', (q) => q.eq('account_id', id).is('deleted_at', null).order('occurred_at', { ascending: false }));
  let bak = Number(h.opening_balance) || 0;
  hareketler.forEach((m) => { bak += (m.direction === 'giris') ? (Number(m.amount) || 0) : -(Number(m.amount) || 0); });

  barCiz(h.name || 'Hesap', (h.bank_name || '') + (h.iban_last ? ' ···' + h.iban_last : ''), 'banka');
  let html = '<div class="hero ok"><div class="l">Güncel bakiye</div><div class="v">' + para(bak) + '</div><div class="d flat">Açılış ' + para(h.opening_balance) + ' · ' + hareketler.length + ' hareket</div></div>' +
    '<button class="ekle dol" id="harEkle">' + ara('', '<path d="M12 5v14M5 12h14"/>') + 'Hareket ekle</button>';
  if (hareketler.length) html += '<div class="bl"><span>Hareketler</span></div><div class="list">' + hareketler.map((m) => {
    const giris = (m.direction === 'giris');
    return '<div class="item" style="padding:9px 12px"><div class="flow" style="flex:1"><div class="dk ' + (giris ? 'in' : 'out') + '">' + (giris ? '+' : '−') + '</div><div class="t"><b>' + e(m.category || (giris ? 'Giriş' : 'Çıkış')) + '</b><small>' + e(m.note || tarihStr(m.occurred_at)) + '</small></div><div class="amt ' + (giris ? 'in' : 'out') + '">' + para(m.amount) + '</div></div></div>';
  }).join('') + '</div>';
  else html += '<div class="bos">Bu hesapta henüz hareket yok.</div>';
  document.getElementById('ekran').innerHTML = html;
  document.getElementById('harEkle').addEventListener('click', () => hareketEkleSheet(id));
}
function hareketEkleSheet(id) {
  const govde = '<div class="f">' +
    alan('Yön', chipGrup('yon', [['giris', 'Para girişi'], ['cikis', 'Para çıkışı']], 'cikis')) +
    alan('Tutar', '<input id="tutar" type="text" inputmode="decimal" class="big" placeholder="0,00">') +
    '<div class="f-iki">' + alan('Kategori', '<input id="kat" type="text" placeholder="Örn. havale">') + alan('Tarih', '<input id="tar" type="date" value="' + bugunGun() + '">') + '</div>' +
    alan('Not (opsiyonel)', '<input id="not" type="text" placeholder="açıklama">') +
    '<div class="hta" style="display:none"></div>' +
    '<button class="kaydet" type="button" id="kb">Hareketi kaydet</button></div>';
  sheet('Banka hareketi', govde, (bg, kapat) => {
    const yonOku = chipBagla(bg, 'yon');
    bg.querySelector('#kb').addEventListener('click', () => {
      const tutar = kurusCozumle(bg.querySelector('#tutar').value);
      if (tutar <= 0) { bg.querySelector('#tutar').focus(); return; }
      const g = bg.querySelector('#tar').value || bugunGun();
      const obj = { account_id: id, direction: yonOku() || 'cikis', amount: tutar, category: bg.querySelector('#kat').value.trim() || null, note: bg.querySelector('#not').value.trim() || null, occurred_at: new Date(g + 'T12:00:00').toISOString() };
      kaydetAkisi(bg.querySelector('#kb'), kapat, () => yaz('bank_movements', obj), () => goster('banka-detay', id));
    });
  });
}

/* ---------- ÇEK & SENET ---------- */
const CEK_DURUM = { portfoyde: 'Portföyde', tahsil: 'Tahsil edildi', odendi: 'Ödendi', ciro: 'Ciro edildi', karsiliksiz: 'Karşılıksız', iade: 'İade' };
let cekSeg = 'alinan';
async function ekranCek() {
  const seg = cekSeg;
  const rows = await sorgu('cheques', 'id,direction,kind,party,amount,due_date,bank_name,serial_no,status', (q) => q.is('deleted_at', null).eq('direction', seg).order('due_date', { ascending: true }));
  const bugun = bugunGun();
  const portfoy = rows.filter((c) => c.status === 'portfoyde').reduce((t, c) => t + (Number(c.amount) || 0), 0);

  barCiz('Çek & Senet', seg === 'alinan' ? 'alınan · alacak' : 'verilen · borç', true);
  let html = segCiz([['alinan', 'Alınan'], ['verilen', 'Verilen']], seg) +
    '<div class="hero ' + (seg === 'alinan' ? 'ok' : 'warn') + '"><div class="l">Portföydeki ' + (seg === 'alinan' ? 'alacak' : 'borç') + '</div><div class="v">' + para(portfoy) + '</div><div class="d flat">' + rows.filter((c) => c.status === 'portfoyde').length + ' adet bekliyor</div></div>' +
    '<button class="ekle" id="cekEkle">' + ara('', '<path d="M12 5v14M5 12h14"/>') + (seg === 'alinan' ? 'Alınan çek/senet ekle' : 'Verilen çek/senet ekle') + '</button>';
  if (!rows.length) html += '<div class="bos">Kayıt yok.</div>';
  else html += '<div class="list" style="margin-top:12px">' + rows.map((c) => {
    const vadeGecti = c.status === 'portfoyde' && c.due_date && c.due_date < bugun;
    const acik = c.status === 'portfoyde';
    return '<div class="item' + (vadeGecti ? ' uyari-kart' : '') + (acik ? ' tapcard' : '') + '"' + (acik ? ' data-id="' + e(c.id) + '"' : '') + '>' +
      '<div class="mid" style="margin-left:2px"><b>' + e(c.party || '—') + ' <span style="font-weight:600;color:var(--sub);font-size:11px">· ' + (c.kind === 'senet' ? 'Senet' : 'Çek') + '</span></b>' +
        '<small>Vade ' + tarihStr(c.due_date ? c.due_date + 'T12:00:00' : null) + (c.bank_name ? ' · ' + e(c.bank_name) : '') + '</small>' +
        '<span class="cst cst-' + e(c.status) + '">' + e(CEK_DURUM[c.status] || c.status) + (vadeGecti ? ' · vadesi geçti' : '') + '</span></div>' +
      '<div class="end"><div class="amt">' + para(c.amount) + '</div>' + (acik ? '<small style="color:var(--sub);font-size:10px">tıkla · güncelle</small>' : '') + '</div></div>';
  }).join('') + '</div>';
  document.getElementById('ekran').innerHTML = html;
  document.querySelectorAll('#seg button').forEach((b) => b.addEventListener('click', () => { cekSeg = b.dataset.k; goster('cek'); }));
  document.getElementById('cekEkle').addEventListener('click', () => cekEkleSheet(seg));
  document.querySelectorAll('#ekran .item[data-id]').forEach((it) => { const c = rows.find((r) => r.id === it.dataset.id); it.addEventListener('click', () => cekDurumSheet(c)); });
}
function cekEkleSheet(seg) {
  const govde = '<div class="f">' +
    alan('Tür', chipGrup('tur', [['cek', 'Çek'], ['senet', 'Senet']], 'cek')) +
    alan(seg === 'alinan' ? 'Keşideci / veren' : 'Lehtar / alan', '<input id="party" type="text" placeholder="isim / firma">') +
    alan('Tutar', '<input id="tutar" type="text" inputmode="decimal" class="big" placeholder="0,00">') +
    '<div class="f-iki">' + alan('Vade tarihi', '<input id="vade" type="date" value="' + bugunGun() + '">') + alan('Banka (opsiyonel)', '<input id="banka" type="text" placeholder="banka">') + '</div>' +
    alan('Seri no (opsiyonel)', '<input id="seri" type="text" placeholder="çek/senet no">') +
    '<div class="hta" style="display:none"></div>' +
    '<button class="kaydet" type="button" id="kb">Kaydet</button></div>';
  sheet(seg === 'alinan' ? 'Alınan çek / senet' : 'Verilen çek / senet', govde, (bg, kapat) => {
    const turOku = chipBagla(bg, 'tur');
    bg.querySelector('#kb').addEventListener('click', () => {
      const tutar = kurusCozumle(bg.querySelector('#tutar').value);
      const party = bg.querySelector('#party').value.trim();
      if (!party) { bg.querySelector('#party').focus(); return; }
      if (tutar <= 0) { bg.querySelector('#tutar').focus(); return; }
      const obj = { direction: seg, kind: turOku() || 'cek', party: party, amount: tutar, due_date: bg.querySelector('#vade').value || bugunGun(), bank_name: bg.querySelector('#banka').value.trim() || null, serial_no: bg.querySelector('#seri').value.trim() || null, status: 'portfoyde', note: null };
      kaydetAkisi(bg.querySelector('#kb'), kapat, () => yaz('cheques', obj), () => goster('cek'));
    });
  });
}
function cekDurumSheet(c) {
  if (!c) return;
  const alinan = (c.direction === 'alinan');
  const sec = alinan
    ? [['tahsil', 'Tahsil edildi', 'dol'], ['ciro', 'Ciro edildi', ''], ['karsiliksiz', 'Karşılıksız çıktı', '']]
    : [['odendi', 'Ödendi', 'dol'], ['iade', 'İade alındı', '']];
  const govde = '<div class="f">' +
    '<div class="ipt">' + e(c.party || '') + ' · ' + para(c.amount) + ' · vade ' + tarihStr(c.due_date ? c.due_date + 'T12:00:00' : null) + '</div>' +
    sec.map((o) => '<button class="kaydet ' + (o[2] || '') + '" type="button" data-d="' + o[0] + '"' + (o[2] ? '' : ' style="background:var(--chip);color:var(--ink)"') + '>' + e(o[1]) + '</button>').join('') +
    '<div class="hta" style="display:none"></div></div>';
  sheet('Durumu güncelle', govde, (bg, kapat) => {
    bg.querySelectorAll('button[data-d]').forEach((b) => b.addEventListener('click', () =>
      kaydetAkisi(b, kapat, () => guncelle('cheques', c.id, { status: b.dataset.d }), () => goster('cek'))));
  });
}

/* ---------- TEKRARLI GİDER & ÖDEME ---------- */
const KAT = { kira: 'Kira', maas: 'Maaş', kredi: 'Kredi taksiti', abonelik: 'Abonelik', diger: 'Diğer' };
const FREK = { aylik: 'Aylık', haftalik: 'Haftalık', yillik: 'Yıllık' };
async function ekranTekrarli() {
  const rows = await sorgu('recurring_payments', 'id,title,category,amount,frequency,installments,paid_count,start_date,next_due,active', (q) => q.is('deleted_at', null).order('active', { ascending: false }).order('next_due', { ascending: true }));
  const bugun = bugunGun();
  const aktif = rows.filter((r) => Number(r.active) === 1);
  const aylikToplam = aktif.filter((r) => r.frequency === 'aylik').reduce((t, r) => t + (Number(r.amount) || 0), 0);

  barCiz('Tekrarlı Gider & Ödeme', aktif.length ? (aktif.length + ' aktif plan') : 'henüz plan yok', true);
  let html = '';
  if (aktif.length) html += '<div class="hero warn"><div class="l">Aylık tekrarlı yük</div><div class="v">' + para(aylikToplam) + '</div><div class="d flat">aylık planların toplamı</div></div>';
  html += '<button class="ekle dol" id="planEkle">' + ara('', '<path d="M12 5v14M5 12h14"/>') + 'Yeni plan ekle</button>';
  if (!rows.length) html += '<div class="bos">Kira, maaş, kredi taksiti gibi düzenli ödemeleri buraya ekleyin; her ay/hafta tekrar yazmanıza gerek kalmaz.</div>';
  else html += '<div class="list" style="margin-top:12px">' + rows.map((r) => {
    const taksitli = Number(r.installments) > 0;
    const vadeGecti = Number(r.active) === 1 && r.next_due && r.next_due <= bugun;
    const kalan = taksitli ? Math.max(0, Number(r.installments) - Number(r.paid_count)) : 0;
    const prog = taksitli ? Math.min(100, Math.round((Number(r.paid_count) / Number(r.installments)) * 100)) : 0;
    const pasif = Number(r.active) !== 1;
    return '<div class="item' + (vadeGecti ? ' uyari-kart' : '') + (pasif ? '' : ' tapcard') + '"' + (pasif ? '' : ' data-id="' + e(r.id) + '"') + ' style="flex-direction:column;align-items:stretch;gap:6px">' +
      '<div style="display:flex;align-items:center;gap:10px"><div class="mid" style="margin:0"><b>' + e(r.title || 'Ödeme') + '</b><small>' + e(KAT[r.category] || r.category || '') + ' · ' + e(FREK[r.frequency] || r.frequency) + (pasif ? ' · tamamlandı' : '') + '</small></div>' +
        '<div class="end"><div class="amt">' + para(r.amount) + '</div>' + (pasif ? '' : '<small style="color:' + (vadeGecti ? 'var(--warn)' : 'var(--sub)') + ';font-size:10px">' + (vadeGecti ? 'vadesi geldi' : tarihStr(r.next_due ? r.next_due + 'T12:00:00' : null)) + '</small>') + '</div></div>' +
      (taksitli ? '<div><div class="prog"><i style="width:' + prog + '%"></i></div><small style="color:var(--sub);font-size:10.5px">' + r.paid_count + '/' + r.installments + ' taksit ödendi · ' + kalan + ' kaldı</small></div>' : '') +
      '</div>';
  }).join('') + '</div>';
  document.getElementById('ekran').innerHTML = html;
  document.getElementById('planEkle').addEventListener('click', planEkleSheet);
  document.querySelectorAll('#ekran .item[data-id]').forEach((it) => { const r = rows.find((x) => x.id === it.dataset.id); it.addEventListener('click', () => planOdeSheet(r)); });
}
function planEkleSheet() {
  const govde = '<div class="f">' +
    alan('Başlık', '<input id="title" type="text" placeholder="Örn. Dükkan kirası">') +
    alan('Kategori', chipGrup('kat', [['kira', 'Kira'], ['maas', 'Maaş'], ['kredi', 'Kredi'], ['abonelik', 'Abonelik'], ['diger', 'Diğer']], 'kira')) +
    alan('Tutar', '<input id="tutar" type="text" inputmode="decimal" class="big" placeholder="0,00">') +
    alan('Sıklık', chipGrup('frek', [['aylik', 'Aylık'], ['haftalik', 'Haftalık'], ['yillik', 'Yıllık']], 'aylik')) +
    '<div class="f-iki">' + alan('Taksit sayısı', '<input id="taksit" type="number" inputmode="numeric" min="0" placeholder="süresiz = boş">') + alan('İlk vade', '<input id="bas" type="date" value="' + bugunGun() + '">') + '</div>' +
    '<div class="ipt">Taksit sayısı girerseniz (örn. 24 ay kredi) ilerleme çubuğu takip eder. Boş bırakılırsa süresiz tekrarlar (kira, maaş).</div>' +
    '<div class="hta" style="display:none"></div>' +
    '<button class="kaydet" type="button" id="kb">Planı ekle</button></div>';
  sheet('Yeni tekrarlı plan', govde, (bg, kapat) => {
    const katOku = chipBagla(bg, 'kat'); const frekOku = chipBagla(bg, 'frek');
    bg.querySelector('#kb').addEventListener('click', () => {
      const title = bg.querySelector('#title').value.trim();
      const tutar = kurusCozumle(bg.querySelector('#tutar').value);
      if (!title) { bg.querySelector('#title').focus(); return; }
      if (tutar <= 0) { bg.querySelector('#tutar').focus(); return; }
      const bas = bg.querySelector('#bas').value || bugunGun();
      const taksit = parseInt(bg.querySelector('#taksit').value || '0', 10) || 0;
      const obj = { title: title, category: katOku() || 'diger', amount: tutar, frequency: frekOku() || 'aylik', installments: taksit, paid_count: 0, start_date: bas, next_due: bas, reminder_days: 2, active: 1, note: null };
      kaydetAkisi(bg.querySelector('#kb'), kapat, () => yaz('recurring_payments', obj), () => goster('tekrarli'));
    });
  });
}
function planOdeSheet(r) {
  if (!r) return;
  const govde = '<div class="f">' +
    '<div class="ipt">' + e(r.title || '') + ' · ' + (KAT[r.category] || r.category || '') + ' · ' + (FREK[r.frequency] || r.frequency) + '</div>' +
    alan('Ödenecek tutar', '<input id="tutar" type="text" inputmode="decimal" class="big" value="' + (((Number(r.amount) || 0) / 100).toFixed(2).replace('.', ',')) + '">') +
    alan('Ödeme yöntemi', chipGrup('yontem', [['nakit', 'Nakit'], ['kart', 'Kart'], ['havale', 'Havale']], 'nakit')) +
    '<div class="ipt">Ödeme kasaya gider olarak işlenir ve bir sonraki vade otomatik ilerler.</div>' +
    '<div class="hta" style="display:none"></div>' +
    '<button class="kaydet dol" type="button" id="kb">Ödemeyi kaydet</button></div>';
  sheet('Ödeme yap', govde, (bg, kapat) => {
    const yontemOku = chipBagla(bg, 'yontem');
    bg.querySelector('#kb').addEventListener('click', () => {
      const tutar = kurusCozumle(bg.querySelector('#tutar').value);
      if (tutar <= 0) { bg.querySelector('#tutar').focus(); return; }
      const yeniOdenen = (Number(r.paid_count) || 0) + 1;
      const taksitli = Number(r.installments) > 0;
      const yeniVade = tarihIlerle(r.next_due || r.start_date || bugunGun(), r.frequency);
      const aktif = (taksitli && yeniOdenen >= Number(r.installments)) ? 0 : 1;
      kaydetAkisi(bg.querySelector('#kb'), kapat, async () => {
        await yaz('cash_transactions', { type: 'gider', method: yontemOku() || 'nakit', amount: tutar, expense_category: KAT[r.category] || r.category || 'Tekrarlı', note: (r.title || '') + ' (tekrarlı ödeme)', occurred_at: new Date().toISOString() });
        await guncelle('recurring_payments', r.id, { paid_count: yeniOdenen, next_due: yeniVade, active: aktif });
      }, () => goster('tekrarli'));
    });
  });
}

basla();
