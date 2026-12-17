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
    bar.className = 'appbar';
    bar.innerHTML = '<div class="r1"><button class="geri" id="gr">' + ara('', IC.geri) + 'Finans</button></div>' +
      '<h2>' + e(baslik) + '</h2>' + (alt ? '<div class="alt">' + e(alt) + '</div>' : '');
    document.getElementById('gr').addEventListener('click', () => goster('finans'));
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

async function goster(k) {
  sekme = k;
  tabCiz();
  if (document.getElementById('bar').className.indexOf('appbar') < 0) {} // no-op
  ekranYiv();
  try {
    if (k === 'ozet') await ekranOzet();
    else if (k === 'araclar') await ekranAraclar();
    else if (k === 'kasa') await ekranKasa();
    else if (k === 'finans') ekranFinans();
    else if (k === 'rapor') await ekranRapor();
    else if (k === 'stok') await ekranStok();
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
    sat(IC.stok, 'd', 'Stok uyarısı', 'kritik seviyedeki ürünler', '<span class="uyari" id="stoksay">•</span>' + ok, 'stok') +
    sat(IC.finans, 'a', 'Banka hesapları', 'bakiye ve hareketler', '<span class="yakinda">yakında</span>') +
    sat(IC.cek, 'b', 'Çek & Senet', 'vade takvimi, uyarılar', '<span class="yakinda">yakında</span>') +
    sat(IC.cari, 'c', 'Cariler', 'alacak / borç, tahsilat gir', '<span class="yakinda">yakında</span>') +
    sat(IC.tekrar, 'b', 'Tekrarlı gider & ödeme', 'kira, maaş, kredi taksidi', '<span class="yakinda">yakında</span>') +
    '</div>' +
    '<div class="bos" style="padding:16px 10px 4px">Banka, çek/senet, cariler ve tekrarlı giderler bir sonraki güncellemede açılacak — bunlar için programa ve buluta yeni tablolar ekleniyor.</div>';
  document.querySelectorAll('#ekran [data-git]').forEach((b) => b.addEventListener('click', () => goster(b.dataset.git)));
  // kritik stok sayısını arka planda getir
  stokSayisi().then((n) => { const el = document.getElementById('stoksay'); if (el) { if (n > 0) el.textContent = n + ' ürün'; else { el.className = 'yakinda'; el.textContent = 'temiz'; } } }).catch(() => {});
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

basla();
