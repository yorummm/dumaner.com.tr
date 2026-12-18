// BASKI DÜNYASI — Patron uygulaması (istemci). Kaynak: src/baskidunyasi-app.js → /baskidunyasi/app.js
//
// Giriş: Supabase Auth (e-posta + şifre) = bilgisayar programındaki bulut hesabı (Ayarlar → Bulut ve Telefon).
// Veri: bd_patron_ozet() tek çağrıda canlı kasa/banka/cari bakiyeleri + son hareketler + bilgisayarın gönderdiği
// satış özeti; bd_patron_kaydet() kayıt girer, bd_patron_sil() siler; bd_patron_cari() cari ekstresi.
// Test için window.__BD_SB verilirse createClient yerine o kullanılır.

const SB_CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
const BULUT = window.BD_BULUT || {};
const app = document.getElementById('app');
const FIRMA_KEY = 'bd_patron_firma';
let sb = null;
let veri = null; // bd_patron_ozet sonucu
let sekme = 'ozet';
let cariAra = '';

/* ---------- yardımcılar ---------- */
const TL = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 });
const para = (k) => TL.format((Number(k) || 0) / 100);
function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function gun(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const bugun = () => gun(new Date());
function tarihYaz(s) { if (!s) return ''; const [y, m, d] = String(s).slice(0, 10).split('-'); return d + '.' + m + '.' + y; }
function saatYaz(iso) { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); }
const GUNLER = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
// Türkçe yazım: "1.234,56" / "1234,5" / "1.500" (binlik) / "12.5" (ondalık) → kuruş
function kurus(s) {
  let t = String(s || '').trim().replace(/[^\d.,]/g, '');
  if (!t) return 0;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  const n = Number(t);
  return isFinite(n) ? Math.round(n * 100) : 0;
}
function toast(msg, err) {
  const t = document.createElement('div');
  t.className = 'toast' + (err ? ' err' : '');
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), err ? 4200 : 2400);
}
function hataMesaji(x) {
  const m = (x && (x.message || x.error_description || x.msg)) || String(x);
  if (/Invalid login credentials/i.test(m)) return 'E-posta veya şifre hatalı.';
  if (/Email not confirmed/i.test(m)) return 'E-posta adresi doğrulanmamış.';
  if (/Failed to fetch|NetworkError|network/i.test(m)) return 'İnternet bağlantısı yok.';
  if (/JWT|session/i.test(m)) return 'Oturum sona erdi, yeniden giriş yapın.';
  if (/Could not find the function|schema cache/i.test(m)) return 'Bulut kurulumu tamamlanmamış (Baskı Dünyası tabloları).';
  return m;
}
const svg = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
const IC = {
  logo: '<path d="M7 3h10v5H7zM4 10a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7h-3v-3H7v3H4z"/><path d="M7 14h10v7H7z"/>',
  ozet: '<path d="M3 12l9-8 9 8M5 10v10h14V10"/>',
  kasa: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
  cari: '<path d="M16 21v-2a4 4 0 0 0-8 0v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/>',
  siparis: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2zM9 7h6M9 11h6M9 15h4"/>',
  daha: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  sil: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
};

/* ---------- başlangıç ---------- */
async function basla() {
  if (!BULUT.url || !BULUT.key) { app.innerHTML = '<div class="yuk">Bağlantı tanımlı değil.</div>'; return; }
  try {
    if (window.__BD_SB) sb = window.__BD_SB;
    else {
      const mod = await import(SB_CDN);
      sb = mod.createClient(BULUT.url, BULUT.key, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'bd_patron_oturum' } });
    }
  } catch (x) { app.innerHTML = '<div class="yuk">Bağlantı kurulamadı. İnterneti kontrol edip sayfayı yenileyin.</div>'; return; }
  const { data } = await sb.auth.getSession();
  if (data && data.session) await yukle(true); else girisEkrani();
}

function girisEkrani(hata) {
  const firma = localStorage.getItem(FIRMA_KEY) || 'Baskı Dünyası';
  app.innerHTML = `<div class="giris">
    <div class="ust"><div class="logo"><span class="lg">${svg(IC.logo)}</span>Baskı Dünyası · Patron</div>
      <h1>${e(firma)}</h1><p>Satış, kasa, banka ve cariler cebinizde.</p></div>
    <form class="govde" id="gf">
      ${hata ? `<div class="hata">${e(hata)}</div>` : ''}
      <div class="alan"><label>E-posta</label><input id="ge" type="email" autocomplete="username" inputmode="email" required></div>
      <div class="alan"><label>Şifre</label><input id="gs" type="password" autocomplete="current-password" required></div>
      <button class="btn" id="gb">Giriş Yap</button>
      <div class="not">Bilgisayardaki programda <b>Ayarlar → Bulut ve Telefon</b>'da bağlı olan e-posta ve şifreyle girin.</div>
    </form></div>`;
  document.getElementById('gf').onsubmit = async (ev) => {
    ev.preventDefault();
    const b = document.getElementById('gb'); b.disabled = true; b.textContent = 'Giriş yapılıyor…';
    const { error } = await sb.auth.signInWithPassword({ email: document.getElementById('ge').value.trim(), password: document.getElementById('gs').value });
    if (error) return girisEkrani(hataMesaji(error));
    await yukle(true);
  };
}

async function yukle(ilk) {
  if (ilk) app.innerHTML = '<div class="yuk"><div class="spin"></div><div>Yükleniyor…</div></div>';
  const { data, error } = await sb.rpc('bd_patron_ozet');
  if (error) {
    if (/JWT|session|401/i.test(error.message || '')) { await sb.auth.signOut(); return girisEkrani('Oturum sona erdi, yeniden giriş yapın.'); }
    if (ilk) app.innerHTML = `<div class="yuk"><div>${e(hataMesaji(error))}</div><button class="btn" style="max-width:220px" onclick="location.reload()">Yeniden Dene</button></div>`;
    else toast(hataMesaji(error), true);
    return;
  }
  veri = data || {};
  try { veri.pcOzet = veri.pc ? JSON.parse(veri.pc) : null; } catch (x) { veri.pcOzet = null; }
  if (veri.firma) localStorage.setItem(FIRMA_KEY, veri.firma);
  ciz();
}

/* ---------- kabuk ---------- */
const SEKMELER = [['ozet', 'Özet'], ['kasa', 'Kasa'], ['cari', 'Cariler'], ['siparis', 'Siparişler'], ['daha', 'Daha']];
function ciz() {
  const baslik = { ozet: 'Bugün', kasa: 'Kasa ve Hareketler', cari: 'Cariler', siparis: 'Açık Siparişler', daha: 'Bankalar ve Stok' }[sekme];
  const pc = veri.pcOzet;
  app.innerHTML = `
    <div class="bar"><div class="r1"><div class="logo"><span class="lg">${svg(IC.logo)}</span>${e(veri.firma || 'Baskı Dünyası')}</div>
      <button class="yen" id="yen">Yenile</button></div>
      <h2>${baslik}</h2><div class="alt">${pc && pc.at ? 'Bilgisayardan son veri: ' + saatYaz(pc.at) : 'Bilgisayardan henüz satış özeti gelmedi'}</div></div>
    <div id="ekran">${({ ozet: ozetEkrani, kasa: kasaEkrani, cari: cariEkrani, siparis: siparisEkrani, daha: dahaEkrani })[sekme]()}</div>
    <button class="fab" id="fab">＋ Kayıt</button>
    <nav class="tabbar">${SEKMELER.map(([k, l]) => `<button class="tab ${k === sekme ? 'on' : ''}" data-t="${k}">${svg(IC[k])}${l}</button>`).join('')}</nav>`;
  document.getElementById('yen').onclick = () => yukle(false).then(() => toast('Güncellendi'));
  document.getElementById('fab').onclick = () => kayitFormu({});
  app.querySelectorAll('.tab').forEach((b) => (b.onclick = () => { sekme = b.dataset.t; ciz(); document.getElementById('ekran').scrollTop = 0; }));
  baglaEkran();
}

/* ---------- ekranlar ---------- */
function ozetEkrani() {
  const pc = veri.pcOzet;
  const cari = veri.cariler || [];
  const alacak = cari.filter((c) => c.bakiye > 0).reduce((s, c) => s + c.bakiye, 0);
  const borc = cari.filter((c) => c.bakiye < 0).reduce((s, c) => s - c.bakiye, 0);
  const banka = (veri.bankalar || []).reduce((s, b) => s + b.bakiye, 0);
  let h = '';
  if (pc) {
    const t = pc.today || {};
    const fark = pc.lastWeekSameDay ? Math.round(((t.total - pc.lastWeekSameDay) / pc.lastWeekSameDay) * 100) : null;
    h += `<div class="hero"><div class="l">Bugünkü satış${t.entered === false && !t.total ? ' (henüz girilmedi)' : ''}</div><div class="v">${para(t.total)}</div>
      <span class="d ${fark == null || fark === 0 ? 'flat' : ''}">${fark == null ? 'Geçen hafta bugün: —' : (fark >= 0 ? '▲ %' + fark : '▼ %' + -fark) + ' geçen haftaya göre'}</span></div>`;
    h += `<div class="g2">
      <div class="tile"><div class="l">Nakit</div><div class="v">${para(t.cash)}</div></div>
      <div class="tile"><div class="l">POS</div><div class="v">${para(t.pos)}</div></div>
      <div class="tile"><div class="l">Havale</div><div class="v">${para(t.transfer)}</div></div>
      <div class="tile"><div class="l">Veresiye</div><div class="v warnc">${para(t.credit)}</div></div></div>`;
    if (pc.missingDays && pc.missingDays.length) h += `<div class="uyari">Satışı girilmemiş gün: ${pc.missingDays.map(tarihYaz).join(', ')}</div>`;
  } else h += `<div class="uyari">Satış özeti bilgisayardan gelince burada görünür (program açık ve buluta bağlıyken).</div>`;
  h += `<div class="bl">Para durumu</div><div class="g2">
    <div class="tile"><div class="l">Kasa</div><div class="v">${para(veri.kasa)}</div></div>
    <div class="tile"><div class="l">Bankalar</div><div class="v">${para(banka)}</div></div>
    ${pc ? `<div class="tile"><div class="l">Bu ay satış</div><div class="v">${para(pc.monthTotal)}</div></div>
    <div class="tile"><div class="l">POS'tan gelecek</div><div class="v">${para(pc.posPending)}</div></div>` : ''}
    <div class="tile"><div class="l">Alacağımız</div><div class="v good">${para(alacak)}</div></div>
    <div class="tile"><div class="l">Borcumuz</div><div class="v bad">${para(borc)}</div></div></div>`;
  if (pc && pc.week && pc.week.length) {
    const max = Math.max(1, ...pc.week.map((w) => w.total));
    h += `<div class="bl">Son 7 gün</div><div class="card"><div class="bars">${pc.week.map((w, i) => {
      const d = new Date(w.date + 'T12:00:00');
      return `<div class="b ${i === pc.week.length - 1 ? 'on' : ''}" title="${para(w.total)}"><div class="bar2"><i style="height:${Math.round((w.total / max) * 100)}%"></i></div><small>${GUNLER[d.getDay()]}</small></div>`;
    }).join('')}</div></div>`;
  }
  return h;
}

const SILINEBILIR = ['elle', 'gider', 'gelir', 'tahsilat', 'odeme'];
const TUR = { elle: 'Elle', gider: 'Gider', gelir: 'Gelir', tahsilat: 'Tahsilat', odeme: 'Ödeme', satis: 'Satış', siparis: 'Sipariş', bankaya: 'Bankaya', bankadan: 'Bankadan', pos: 'POS', virman: 'Virman', masraf: 'Masraf' };
function hareketSatir(m) {
  const g = m.direction === 'giris';
  const sil = SILINEBILIR.includes(m.source_type) ? `<button class="sil" data-sil="${e(m.source_type)}|${e(m.source_id)}" title="Sil">${svg(IC.sil)}</button>` : '';
  return `<div class="row"><span class="ic ${g ? 'in' : 'out'}">${g ? '+' : '−'}</span>
    <div class="mid"><b>${e(m.description || TUR[m.kind] || m.kind)}</b><small>${tarihYaz(m.date)} · ${m.yer === 'kasa' ? 'Kasa' : e(m.banka || 'Banka')} · ${e(TUR[m.kind] || m.kind)}</small></div>
    <div class="end ${g ? 'good' : 'bad'}">${g ? '' : '−'}${para(m.amount)}</div>${sil}</div>`;
}
function kasaEkrani() {
  const bug = bugun();
  const hs = veri.hareketler || [];
  const kb = hs.filter((m) => m.yer === 'kasa' && m.date === bug);
  const giren = kb.filter((m) => m.direction === 'giris').reduce((s, m) => s + m.amount, 0);
  const cikan = kb.filter((m) => m.direction === 'cikis').reduce((s, m) => s + m.amount, 0);
  return `<div class="hero"><div class="l">Kasadaki para</div><div class="v">${para(veri.kasa)}</div></div>
    <div class="g2"><div class="tile"><div class="l">Bugün giren</div><div class="v good">${para(giren)}</div></div>
    <div class="tile"><div class="l">Bugün çıkan</div><div class="v bad">${para(cikan)}</div></div></div>
    <div class="bl">Son hareketler (kasa + banka)</div>
    <div class="list">${hs.length ? hs.map(hareketSatir).join('') : '<div class="bos">Hareket yok.</div>'}</div>
    <div class="not">Satış, alış, sipariş ve çek hareketleri bilgisayarda kendi ekranından iptal edilir.</div>`;
}
function cariEkrani() {
  const q = cariAra.toLocaleLowerCase('tr');
  const l = (veri.cariler || []).filter((c) => !q || c.name.toLocaleLowerCase('tr').includes(q));
  return `<input class="ara" id="cara" placeholder="Cari ara…" value="${e(cariAra)}">
    <div class="list">${l.length ? l.map((c) => `<button class="row" data-cari="${e(c.id)}"><span class="ic">${e(c.name.slice(0, 1).toLocaleUpperCase('tr'))}</span>
      <div class="mid"><b>${e(c.name)}</b><small>${{ musteri: 'Müşteri', tedarikci: 'Tedarikçi', kurum: 'Kurum', diger: 'Diğer' }[c.kind] || ''}${c.phone ? ' · ' + e(c.phone) : ''}</small></div>
      <div class="end ${c.bakiye > 0 ? 'good' : c.bakiye < 0 ? 'bad' : ''}">${para(Math.abs(c.bakiye))}<small>${c.bakiye > 0 ? 'Alacağımız' : c.bakiye < 0 ? 'Borcumuz' : 'Kapalı'}</small></div></button>`).join('') : '<div class="bos">Cari bulunamadı.</div>'}</div>`;
}
const SIP_DURUM = { tasarim: 'Tasarım', onay: 'Onay bekliyor', baskida: 'Baskıda', hazir: 'Hazır' };
function siparisEkrani() {
  const pc = veri.pcOzet;
  if (!pc) return '<div class="bos">Siparişler bilgisayardan gelince burada görünür.</div>';
  const l = pc.orders || [];
  const bug = bugun();
  return `<div class="list">${l.length ? l.map((o) => `<div class="row"><div class="mid"><b>${e(o.customer || '—')} · ${e(o.job || '')}</b>
      <small>${e(o.code || '')}${o.due ? ' · Teslim ' + tarihYaz(o.due) : ''}${o.due && o.due < bug ? ' · <span class="bad">gecikti</span>' : ''}</small><span class="rozet">${e(SIP_DURUM[o.status] || o.status)}</span></div>
      <div class="end">${para(o.price)}</div></div>`).join('') : '<div class="bos">Açık sipariş yok.</div>'}</div>
    ${(pc.orderCount || 0) > l.length ? `<div class="not">Toplam ${pc.orderCount} açık sipariş var; teslimi en yakın ${l.length} tanesi gösteriliyor.</div>` : ''}`;
}
function dahaEkrani() {
  const pc = veri.pcOzet;
  const bk = veri.bankalar || [];
  const kr = (pc && pc.critical) || [];
  return `<div class="bl">Bankalar</div><div class="list">${bk.length ? bk.map((b) => `<div class="row"><div class="mid"><b>${e(b.bank)}</b><small>${e(b.name)}</small></div><div class="end ${b.bakiye < 0 ? 'bad' : ''}">${para(b.bakiye)}</div></div>`).join('') : '<div class="bos">Banka hesabı yok.</div>'}</div>
    <div class="bl">Kritik stok</div><div class="list">${kr.length ? kr.map((p) => `<div class="row"><div class="mid"><b>${e(p.name)}</b><small>Kritik: ${p.critical ?? '—'} ${e(p.unit || '')}</small></div><div class="end bad">${p.stock} ${e(p.unit || '')}</div></div>`).join('') : '<div class="bos">Kritik stokta ürün yok.</div>'}</div>
    <button class="btn ghost" id="cik">Çıkış Yap</button>`;
}

function baglaEkran() {
  const ek = document.getElementById('ekran');
  const ca = document.getElementById('cara');
  if (ca) ca.oninput = () => { cariAra = ca.value; const p = ca.selectionStart; ciz(); const n = document.getElementById('cara'); n.focus(); n.setSelectionRange(p, p); };
  ek.querySelectorAll('[data-cari]').forEach((b) => (b.onclick = () => cariDetay(b.dataset.cari)));
  ek.querySelectorAll('[data-sil]').forEach((b) => (b.onclick = async () => {
    const [tur, id] = b.dataset.sil.split('|');
    if (!confirm('Bu kayıt silinsin mi? Bağlı kasa / banka / cari hareketleri de silinir.')) return;
    b.disabled = true;
    const { error } = await sb.rpc('bd_patron_sil', { p_kaynak_tur: tur, p_kaynak: id });
    if (error) { b.disabled = false; return toast(hataMesaji(error), true); }
    toast('Silindi');
    await yukle(false);
  }));
  const cik = document.getElementById('cik');
  if (cik) cik.onclick = async () => { await sb.auth.signOut(); veri = null; girisEkrani(); };
}

/* ---------- alt sayfalar ---------- */
function perde(html, bagla) {
  const p = document.createElement('div');
  p.className = 'perde';
  p.innerHTML = `<div class="sayfa">${html}</div>`;
  p.onclick = (ev) => { if (ev.target === p) p.remove(); };
  document.body.appendChild(p);
  const k = p.querySelector('[data-kapat]');
  if (k) k.onclick = () => p.remove();
  bagla && bagla(p);
  return p;
}

async function cariDetay(id) {
  const c = (veri.cariler || []).find((x) => x.id === id);
  if (!c) return;
  const p = perde(`<h3>${e(c.name)} <button data-kapat>Kapat</button></h3>
    <div class="hero"><div class="l">${c.bakiye > 0 ? 'Alacağımız' : c.bakiye < 0 ? 'Borcumuz' : 'Bakiye'}</div><div class="v">${para(Math.abs(c.bakiye))}</div></div>
    <div class="g2"><button class="btn neon" data-is="tahsilat">Tahsilat Al</button><button class="btn" data-is="odeme">Ödeme Yap</button></div>
    <div class="bl">Son hareketler</div><div class="list" id="eks"><div class="yuk"><div class="spin"></div></div></div>`, (p) => {
    p.querySelectorAll('[data-is]').forEach((b) => (b.onclick = () => { p.remove(); kayitFormu({ islem: b.dataset.is, cari: id }); }));
  });
  const { data, error } = await sb.rpc('bd_patron_cari', { p_cari: id });
  const el = p.querySelector('#eks');
  if (error) { el.innerHTML = `<div class="bos">${e(hataMesaji(error))}</div>`; return; }
  const l = data || [];
  el.innerHTML = l.length ? l.map((m) => {
    const borc = m.debit > 0;
    return `<div class="row"><div class="mid"><b>${e(m.description || m.type)}</b><small>${tarihYaz(m.date)}</small></div>
      <div class="end ${borc ? 'good' : 'bad'}">${para(borc ? m.debit : m.credit)}<small>${borc ? 'Borç' : 'Alacak'}</small></div></div>`;
  }).join('') : '<div class="bos">Hareket yok.</div>';
}

const ISLEMLER = [['giris', 'Kasaya Giriş'], ['cikis', 'Kasadan Çıkış'], ['gider', 'Gider'], ['tahsilat', 'Tahsilat'], ['odeme', 'Ödeme']];
function kayitFormu(on) {
  const f = { islem: on.islem || 'gider', tarih: bugun(), yer: 'kasa', hesap: '', kalem: '', cari: on.cari || '', aciklama: '', tutar: '' };
  const p = perde('', null);
  const s = p.querySelector('.sayfa');
  const ciz2 = () => {
    const bk = veri.bankalar || [];
    const cariSec = f.islem === 'tahsilat' || f.islem === 'odeme';
    s.innerHTML = `<h3>Yeni Kayıt <button data-kapat>Kapat</button></h3>
      <div class="seg">${ISLEMLER.map(([k, l]) => `<button data-i="${k}" class="${k === f.islem ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="alan tutar"><label>Tutar (TL)</label><input id="ft" inputmode="decimal" placeholder="0,00" value="${e(f.tutar)}"></div>
      ${f.islem === 'gider' ? `<div class="alan"><label>Gider kalemi</label><select id="fk"><option value="">Seçin…</option>${(veri.kalemler || []).map((k) => `<option value="${e(k.id)}" ${k.id === f.kalem ? 'selected' : ''}>${e(k.name)}</option>`).join('')}</select></div>` : ''}
      ${cariSec ? `<div class="alan"><label>Cari</label><select id="fc"><option value="">Seçin…</option>${(veri.cariler || []).map((c) => `<option value="${e(c.id)}" ${c.id === f.cari ? 'selected' : ''}>${e(c.name)}</option>`).join('')}</select></div>` : ''}
      <div class="alan"><label>${f.islem === 'giris' || f.islem === 'tahsilat' ? 'Nereye girdi' : 'Nereden çıktı'}</label><select id="fy">
        <option value="kasa" ${f.yer === 'kasa' ? 'selected' : ''}>Kasa (nakit)</option>
        ${bk.map((b) => `<option value="b:${e(b.id)}" ${f.yer === 'banka' && f.hesap === b.id ? 'selected' : ''}>${e(b.bank)} · ${e(b.name)}</option>`).join('')}</select></div>
      <div class="alan"><label>Tarih</label><input id="fd" type="date" value="${e(f.tarih)}"></div>
      <div class="alan"><label>Açıklama${f.islem === 'giris' || f.islem === 'cikis' ? '' : ' (isteğe bağlı)'}</label><input id="fa" value="${e(f.aciklama)}" placeholder="${f.islem === 'giris' ? 'Örn. Sermaye, bozuk para' : f.islem === 'cikis' ? 'Örn. Patron aldı' : ''}"></div>
      <button class="btn" id="fkay">Kaydet</button>`;
    s.querySelector('[data-kapat]').onclick = () => p.remove();
    const oku = () => {
      f.tutar = s.querySelector('#ft').value;
      f.tarih = s.querySelector('#fd').value || bugun();
      f.aciklama = s.querySelector('#fa').value;
      const y = s.querySelector('#fy').value;
      if (y === 'kasa') { f.yer = 'kasa'; f.hesap = ''; } else { f.yer = 'banka'; f.hesap = y.slice(2); }
      const k = s.querySelector('#fk'); if (k) f.kalem = k.value;
      const c = s.querySelector('#fc'); if (c) f.cari = c.value;
    };
    s.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => { oku(); f.islem = b.dataset.i; ciz2(); }));
    s.querySelector('#fkay').onclick = async () => {
      oku();
      const tutar = kurus(f.tutar);
      if (!(tutar > 0)) return toast('Tutarı yazın', true);
      if (f.islem === 'gider' && !f.kalem) return toast('Gider kalemini seçin', true);
      if ((f.islem === 'tahsilat' || f.islem === 'odeme') && !f.cari) return toast('Cari seçin', true);
      if ((f.islem === 'giris' || f.islem === 'cikis') && !f.aciklama.trim()) return toast('Açıklama yazın', true);
      const btn = s.querySelector('#fkay'); btn.disabled = true; btn.textContent = 'Kaydediliyor…';
      const { error } = await sb.rpc('bd_patron_kaydet', {
        p_islem: f.islem, p_tarih: f.tarih, p_tutar: tutar, p_yer: f.yer, p_hesap: f.yer === 'banka' ? f.hesap : null,
        p_kalem: f.islem === 'gider' ? f.kalem : null, p_cari: f.islem === 'tahsilat' || f.islem === 'odeme' ? f.cari : null, p_aciklama: f.aciklama || null,
      });
      if (error) { btn.disabled = false; btn.textContent = 'Kaydet'; return toast(hataMesaji(error), true); }
      p.remove();
      toast('Kaydedildi · ' + para(tutar));
      await yukle(false);
    };
    setTimeout(() => { const t = s.querySelector('#ft'); if (t && !f.tutar) t.focus(); }, 50);
  };
  ciz2();
}

// Uygulamaya geri dönülünce (telefonda arka plandan) veriyi tazele
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && veri && sb) yukle(false); });
basla();
