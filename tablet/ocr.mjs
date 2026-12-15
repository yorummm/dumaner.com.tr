// Tablet OCR: ruhsat (araç tescil belgesi) fotoğrafından araç bilgilerini okur.
// Tabletten "Yeni Servis → Ruhsat Fotoğrafı"na basınca tablet.mjs bu modülü import() ile
// tembel yükler (ağır olduğundan ancak gerektiğinde iner). Tesseract.js tarayıcıda, tamamen
// istemci tarafında çalışır; ruhsatın görüntüsü hiçbir yere gönderilmez, yalnız metni ayıklanır.
//
// parseRuhsat, masaüstündeki src/shared/ruhsat.ts ile aynı mantığın düz JS karşılığıdır.
// T.C. kimlik / vergi no bilerek okunmaz. OCR hatalı olabilir; sonuç her zaman kullanıcıya
// onaylatılır (tablet.mjs alanları doldurur, kullanıcı kaydetmeden önce düzeltebilir).

const KNOWN_BRANDS = [
  'Alfa Romeo', 'Audi', 'BMW', 'BYD', 'Chery', 'Chevrolet', 'Citroën', 'Cupra', 'Dacia', 'DS', 'Fiat', 'Ford', 'Honda', 'Hyundai', 'Isuzu', 'Iveco',
  'Jeep', 'Kia', 'Land Rover', 'Lexus', 'Mazda', 'Mercedes-Benz', 'MG', 'Mini', 'Mitsubishi', 'Nissan', 'Opel', 'Peugeot', 'Porsche', 'Renault',
  'Seat', 'Skoda', 'Smart', 'SsangYong', 'Subaru', 'Suzuki', 'Tesla', 'Tofaş', 'Togg', 'Toyota', 'Volkswagen', 'Volvo'
];

const COLORS = ['BEYAZ', 'SİYAH', 'GRİ', 'GÜMÜŞ', 'KIRMIZI', 'MAVİ', 'LACİVERT', 'YEŞİL', 'SARI', 'TURUNCU', 'KAHVERENGİ', 'BEJ', 'BORDO', 'MOR', 'FÜME', 'ANTRASİT', 'PEMBE', 'ALTIN'];

const up = (s) => String(s).toLocaleUpperCase('tr-TR');
const plain = (s) => up(s).replace(/[İI]/g, 'I').replace(/Ş/g, 'S').replace(/Ğ/g, 'G').replace(/Ü/g, 'U').replace(/Ö/g, 'O').replace(/Ç/g, 'C');
const title = (s) =>
  String(s)
    .toLocaleLowerCase('tr-TR')
    .split(/\s+/)
    .map((w) => (w ? w[0].toLocaleUpperCase('tr-TR') + w.slice(1) : w))
    .join(' ');

function segments(line) {
  const out = [];
  const re = /\S+(?: {1,2}\S+)*/g;
  let m;
  while ((m = re.exec(line))) out.push({ text: m[0], start: m.index });
  return out;
}

const ANY_LABEL = /^\(?[A-Z0-9]{1,2}(\.[A-Z0-9S]{1,2}){0,2}\)|PLAKA|TESC[I]L|MARKAS|T[I]P[I]|T[I]CAR[I]|MODEL\s*YIL|C[I]NS[I]|RENG|MOTOR\s*N|SA[SI][EI]\s*N|YAKIT|K[I]ML[I]K|SOYAD|ADRES|^AD[I]\b/;

function valueAfter(lines, label) {
  for (let i = 0; i < lines.length; i++) {
    for (const seg of segments(lines[i])) {
      const p = plain(seg.text);
      const m = p.match(label);
      if (!m) continue;
      const rest = seg.text
        .slice((m.index ?? 0) + m[0].length)
        .replace(/^[\s:;.\-–|)]+/, '')
        .replace(/[|]+$/, '')
        .trim();
      if (rest.length >= 2 && !ANY_LABEL.test(plain(rest))) return rest;
      for (let j = i + 1; j < Math.min(lines.length, i + 3); j++) {
        const segs = segments(lines[j]);
        if (!segs.length) continue;
        const best = segs.reduce((a, b) => (Math.abs(b.start - seg.start) < Math.abs(a.start - seg.start) ? b : a));
        if (Math.abs(best.start - seg.start) > 40) continue;
        const v = best.text.replace(/[|]+$/, '').trim();
        if (v && !ANY_LABEL.test(plain(v))) return v;
      }
    }
  }
  return undefined;
}

function fixVin(raw) {
  const t = up(raw).replace(/[^A-Z0-9İ]/g, '').replace(/İ/g, 'I').replace(/O/g, '0').replace(/Q/g, '0').replace(/I/g, '1');
  return /^[A-HJ-NPR-Z0-9]{17}$/.test(t) ? t : undefined;
}

function findVin(lines, all) {
  const near = valueAfter(lines, /(\(E\)\s*)?SA[SI][EI]\s*(NO|NUMARASI)?|\(E\)/);
  if (near) {
    const joined = near.replace(/\s+/g, '');
    for (let i = 0; i + 17 <= joined.length; i++) {
      const v = fixVin(joined.slice(i, i + 17));
      if (v && /\d/.test(v) && /[A-Z]/.test(v)) return v;
    }
  }
  for (const tok of all.split(/[\s|:;,]+/)) {
    if (tok.length === 17) {
      const v = fixVin(tok);
      if (v && /\d/.test(v) && /[A-Z]/.test(v)) return v;
    }
  }
  return undefined;
}

const PLATE_RE = /\b(0[1-9]|[1-7]\d|8[01])\s*([A-ZÇĞİÖŞÜ]{1,3})\s*(\d{2,4})\b/;

function findPlate(lines, all) {
  const near = valueAfter(lines, /(\(A\)\s*)?PLAKA(SI)?|\(A\)/);
  const fromNear = near && up(near).replace(/O(?=\d)/g, '0').replace(/(\d)O/g, (_, d) => d + '0').match(PLATE_RE);
  const m = fromNear || up(all).match(PLATE_RE);
  return m ? `${m[1]}${m[2]}${m[3]}` : undefined;
}

function findBrand(lines, all) {
  const near = valueAfter(lines, /(\([D0O]\.?\s*1\)\s*)?MARKA(SI)?|\([D0O]\.\s*1\)/);
  const hay = plain(near ?? '') + ' ' + plain(all);
  for (const source of [plain(near ?? ''), hay]) {
    const hit = KNOWN_BRANDS.find((b) => new RegExp(`\\b${plain(b).replace(/[-\s]/g, '[-\\s]?')}\\b`).test(source));
    if (hit) return hit;
  }
  if (plain(all).includes('MERCEDES')) return 'Mercedes-Benz';
  return near ? title(near.split(/\s{2,}|\(/)[0]).slice(0, 30) : undefined;
}

function findModel(lines, brand) {
  const near = valueAfter(lines, /(\([D0O]\.?\s*3\)\s*)?TICARI\s*ADI?|\([D0O]\.\s*3\)/);
  if (!near) return undefined;
  let v = near.split(/\s{2,}|\(/)[0].trim();
  if (brand) v = v.replace(new RegExp(`^${plain(brand)}\\s*`, 'i'), '');
  return v ? up(v).slice(0, 40) : undefined;
}

function findYear(lines) {
  const near = valueAfter(lines, /(\([D0O]\.?\s*4\)\s*)?MODEL\s*YILI?|\([D0O]\.\s*4\)/);
  const m = near?.match(/\b(19[5-9]\d|20[0-4]\d)\b/);
  if (m) return Number(m[1]);
  return undefined;
}

function findEngine(lines, vin) {
  const near = valueAfter(lines, /(\(P\.?\s*[5S]\)\s*)?MOTOR\s*N[O0]|\(P\.\s*[5S]\)/);
  if (!near) return undefined;
  const tok = up(near)
    .split(/\s+/)
    .map((t) => t.replace(/[^A-Z0-9]/g, ''))
    .find((t) => t.length >= 5 && t !== vin && /\d/.test(t));
  return tok;
}

function findColor(lines) {
  const near = valueAfter(lines, /(\(R\)\s*)?RENGI?|\(R\)/);
  const src = up(near ?? '');
  const hit = COLORS.find((c) => src.includes(c) || plain(src).includes(plain(c)));
  return hit ? title(hit) : undefined;
}

function findFuel(lines, all) {
  const near = valueAfter(lines, /(\(P\.?\s*3\)\s*)?YAKIT\s*CINSI?|\(P\.\s*3\)/);
  const src = plain(near ?? all);
  if (/ELEKTR/.test(src) && /BENZ|DIZ/.test(src)) return 'Hibrit';
  if (/HIBR|HYBRID/.test(src)) return 'Hibrit';
  if (/LPG/.test(src)) return 'LPG';
  if (/DIZEL|MAZOT|DIESEL/.test(src)) return 'Dizel';
  if (/BENZ/.test(src)) return 'Benzin';
  if (/ELEKTR/.test(src)) return 'Elektrik';
  return undefined;
}

function linesAfter(lines, label, max) {
  for (let i = 0; i < lines.length; i++) {
    for (const seg of segments(lines[i])) {
      const p = plain(seg.text);
      const m = p.match(label);
      if (!m) continue;
      const parts = [];
      const rest = seg.text
        .slice((m.index ?? 0) + m[0].length)
        .replace(/^[\s:;.\-–|)]+/, '')
        .trim();
      if (rest.length >= 2 && !ANY_LABEL.test(plain(rest))) parts.push(rest);
      for (let j = i + 1; j < lines.length && j <= i + max + 1 && parts.length < max; j++) {
        const segs = segments(lines[j]);
        if (!segs.length) continue;
        const best = segs.reduce((a, b) => (Math.abs(b.start - seg.start) < Math.abs(a.start - seg.start) ? b : a));
        if (Math.abs(best.start - seg.start) > 40) {
          if (parts.length) break;
          continue;
        }
        const v = best.text.replace(/[|]+$/, '').trim();
        if (!v || ANY_LABEL.test(plain(v)) || /K[I]ML[I]K|VERG[I]\s*N/.test(plain(v))) break;
        parts.push(v);
      }
      if (parts.length) return parts.join(' ').replace(/\s+/g, ' ');
    }
  }
  return undefined;
}

const COMPANY_RE = /\b(LTD|ŞT[İI]|STI|A\.?\s?Ş|AŞ|T[İI]C|SAN|L[İI]M[İI]TED|ANON[İI]M|KOOP|VAKF|DERNE)/;

function nameValue(v) {
  if (!v) return undefined;
  const t = v.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü.&\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  if (t.replace(/[\s.&-]/g, '').length < 2 || /\d/.test(v)) return undefined;
  return t;
}

function findOwner(lines, out) {
  const full = nameValue(valueAfter(lines, /AD[I]?\s*SOYAD[I]?(\s*\/?\s*(T[I]CAR[I]\s*)?UNVAN[I]?)?/));
  const surname = full ? undefined : nameValue(valueAfter(lines, /(\(C\.?\s*1\.?\s*1\)\s*)?SOYAD[I]?(\s*\/?\s*(T[I]CAR[I]\s*)?UNVAN[I]?)?|\(C\.\s*1\.\s*1\)/));
  const first = full ? undefined : nameValue(valueAfter(lines, /^(\(C\.?\s*1\.?\s*2\)\s*)?AD[I]\b|\(C\.\s*1\.\s*2\)/));
  const name = full ?? [first, surname].filter(Boolean).join(' ');
  if (name) {
    const company = COMPANY_RE.test(up(name)) || (!first && !full && name.split(' ').length > 3);
    out.owner_name = company ? up(name) : title(name);
  }
  const addr = linesAfter(lines, /(\(C\.?\s*1\.?\s*3\)\s*)?ADRES[I]?|\(C\.\s*1\.\s*3\)/, 3);
  if (addr && addr.replace(/\s/g, '').length >= 6) out.owner_address = up(addr).replace(/\b\d{11}\b/g, '').trim();
}

const VEHICLE_KINDS = /^(OTOMOB[İI]L|KAMYONET|K[AÂ]MYON|M[İI]N[İI]B[ÜU]S|OTOB[ÜU]S|MOTOS[İI]KLET|ARAZ[İI]|PANELVAN|PICK.?UP|ÇEK[İI]C[İI])/;

function fallback(lines, out) {
  const left = lines.map((l) => segments(l)[0]?.text.trim() ?? '');
  const isDate = (t) => /^\d{2}[./-]\d{2}[./-]?\s?\d{4}$/.test(t);
  if (!out.color) {
    const c = left.find((t) => COLORS.some((k) => plain(t) === plain(k)));
    if (c) out.color = title(up(c));
  }
  const vinIdx = out.vin ? left.findIndex((t) => fixVin(t.replace(/\s+/g, '')) === out.vin) : -1;
  if (!out.engine_no) {
    const cands = left
      .map((t, i) => ({ t: up(t).replace(/\s+/g, ''), i }))
      .filter(({ t }) => /^[A-Z0-9]{5,12}$/.test(t) && (t.match(/\d/g) ?? []).length >= 3 && /[A-Z]/.test(t) && t !== out.vin && t !== out.plate && !isDate(t) && !PLATE_RE.test(t));
    if (cands.length) {
      const ref = vinIdx >= 0 ? vinIdx : lines.length;
      cands.sort((a, b) => Math.abs(a.i - ref) - Math.abs(b.i - ref));
      out.engine_no = cands[0].t;
    }
  }
  if (!out.model && out.brand) {
    const bIdx = left.findIndex((t) => plain(t).includes(plain(out.brand).split(/[-\s]/)[0]));
    for (let j = bIdx + 1; bIdx >= 0 && j <= bIdx + 3 && j < left.length; j++) {
      const t = left[j];
      const p = plain(t);
      if ((t.match(/[A-Za-zÇĞİÖŞÜçğıöşü]/g) ?? []).length < 3) continue;
      if (ANY_LABEL.test(p) || VEHICLE_KINDS.test(up(t)) || COLORS.some((k) => p === plain(k)) || /BENZ|DIZEL|LPG|ELEKTR/.test(p)) continue;
      out.model = up(t).slice(0, 40);
      break;
    }
  }
}

export function parseRuhsat(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+$/, ''))
    .filter((l) => l.trim());
  const all = lines.join('\n');
  const out = {};
  out.plate = findPlate(lines, all);
  out.vin = findVin(lines, all);
  out.brand = findBrand(lines, all);
  out.model = findModel(lines, out.brand);
  out.model_year = findYear(lines);
  out.engine_no = findEngine(lines, out.vin);
  out.color = findColor(lines);
  out.fuel = findFuel(lines, all);
  fallback(lines, out);
  findOwner(lines, out);
  for (const k of Object.keys(out)) if (out[k] === undefined || out[k] === '') delete out[k];
  return out;
}

// Bir ayıklama sonucunu puanla (en iyi yönü seçmek için). Plaka ve şase en değerli alanlar.
export function ruhsatPuan(f) {
  if (!f) return 0;
  return (f.plate ? 3 : 0) + (f.vin ? 2 : 0) + (f.brand ? 1 : 0) + (f.model ? 1 : 0) +
    (f.model_year ? 1 : 0) + (f.engine_no ? 1 : 0) + (f.color ? 1 : 0) + (f.fuel ? 1 : 0) + (f.owner_name ? 1 : 0);
}

// Görüntüyü OCR için hazırla: EXIF yönünü uygula, en uzun kenarı ~2200 px'e indir, verilen
// dereceyle döndürülmüş bir canvas döndür (0 = orijinal yön).
function hazirla(bitmap, derece) {
  const en = bitmap.width, boy = bitmap.height;
  const k = Math.min(1, 2200 / Math.max(en, boy));
  const w = Math.round(en * k), h = Math.round(boy * k);
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  if (derece === 90 || derece === 270) { c.width = h; c.height = w; } else { c.width = w; c.height = h; }
  ctx.save();
  if (derece === 90) { ctx.translate(h, 0); ctx.rotate(Math.PI / 2); }
  else if (derece === 180) { ctx.translate(w, h); ctx.rotate(Math.PI); }
  else if (derece === 270) { ctx.translate(0, w); ctx.rotate(-Math.PI / 2); }
  ctx.drawImage(bitmap, 0, 0, w, h);
  ctx.restore();
  return c;
}

// Ruhsat fotoğrafını OCR ile oku, araç alanlarını döndür.
// file: kullanıcının seçtiği/çektiği görüntü (File/Blob).
// ilerle(msg): isteğe bağlı ilerleme bildirimi.
// Döner: parseRuhsat alanları ({} olabilir) + { _ham: okunan ham metin }.
export async function ocrRuhsat(file, ilerle) {
  const haber = (m) => { try { ilerle && ilerle(m); } catch (x) {} };
  haber('Araç okuyucu yükleniyor…');
  const mod = await import('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.esm.min.js');
  const createWorker = mod.createWorker || (mod.default && mod.default.createWorker);
  if (!createWorker) throw new Error('tesseract');

  // EXIF yönünü uygulayarak bitmap al (createImageBitmap yoksa <img>'e düş).
  let bitmap;
  try { bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch (x) {
    bitmap = await new Promise((res, rej) => {
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => { URL.revokeObjectURL(u); res(img); };
      img.onerror = () => { URL.revokeObjectURL(u); rej(new Error('img')); };
      img.src = u;
    });
    if (bitmap.naturalWidth) bitmap = Object.assign(bitmap, { width: bitmap.naturalWidth, height: bitmap.naturalHeight });
  }

  haber('Türkçe veri indiriliyor…');
  const worker = await createWorker('tur', 1, {
    workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',
    corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1',
    langPath: 'https://tessdata.projectnaptha.com/4.0.0_best',
  });
  try {
    // Önce orijinal yön; zayıfsa 90° ve 270° dene (ruhsat yan çekilmiş olabilir).
    const dener = [0, 90, 270];
    let best = {}, bestPuan = -1, hamBest = '';
    for (let i = 0; i < dener.length; i++) {
      haber(i === 0 ? 'Ruhsat okunuyor…' : 'Çevirip tekrar deneniyor…');
      const kanvas = hazirla(bitmap, dener[i]);
      const r = await worker.recognize(kanvas);
      const ham = (r && r.data && r.data.text) || '';
      const f = parseRuhsat(ham);
      const p = ruhsatPuan(f);
      if (p > bestPuan) { best = f; bestPuan = p; hamBest = ham; }
      if (bestPuan >= 4) break; // plaka + en az bir alan: yeterli
    }
    best._ham = hamBest;
    return best;
  } finally {
    try { await worker.terminate(); } catch (x) {}
    try { bitmap.close && bitmap.close(); } catch (x) {}
  }
}
