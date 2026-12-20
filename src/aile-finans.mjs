// Aile Finans Pro: App Store / Google Play için destek ve gizlilik sayfaları (Türkçe ve İngilizce).
//   /aile-finans/            destek (App Store "Support URL")
//   /aile-finans/privacy.html gizlilik politikası (App Store "Privacy Policy URL")

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const TXT = {
  tr: {
    privacy: 'Gizlilik politikası',
    support: 'Destek',
    updated: 'Son güncelleme: 13 Aralık 2026',
    tagline: 'Ev ve iş hesabı tek yerde. İnternetsiz çalışır, verileriniz telefonunuzda kalır.',
    privacyIntro: 'Aile Finans Pro hiçbir kişisel veri toplamaz, saklamaz veya paylaşmaz.',
    privacyItems: [
      ['Veriler cihazda kalır', 'Girdiğiniz tüm bilgiler (işlemler, bütçeler, senet ve çekler, hedefler, aile üyeleri) yalnızca telefonunuzdaki uygulama veritabanında tutulur.'],
      ['Sunucu ve hesap yok', 'Uygulamanın sunucusu yoktur, hesap açmanız gerekmez. Reklam, analiz veya izleme aracı kullanılmaz; yapay zekâ hizmetine veri gönderilmez.'],
      ['Yedekler', 'Yedek dosyası yalnızca siz oluşturup paylaştığınızda cihazdan çıkar; nereye göndereceğinize siz karar verirsiniz.'],
      ['Bildirimler', 'Ödeme hatırlatmaları cihazda yerel olarak planlanır, internet kullanılmaz.'],
      ['Face ID ve parmak izi', 'Doğrulamayı işletim sistemi yapar; biyometrik veriniz uygulamaya ulaşmaz.'],
      ['Sesle ekleme ve fiş okuma', 'Konuşmanız telefonun kendi konuşma tanımasıyla (Apple / Google) yazıya çevrilir; ses kaydedilmez, bize gelmez. Fiş fotoğrafındaki yazılar telefonun içinde okunur; fotoğraf yalnız telefonunuzda saklanır.'],
      ['Verilerin silinmesi', 'Ayarlar → "Tüm verileri sil" ile ya da uygulamayı silerek tüm veriler cihazdan kaldırılır. Geliştiricide verilerinizin kopyası bulunmaz.'],
      ['KVKK', '6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında geliştirici tarafından herhangi bir kişisel veri işlenmemektedir.'],
      ['Çocuklar', 'Uygulama çocuklardan bilgi toplamaz. Aile üyesi olarak eklenen çocukların adları yalnızca cihazda tutulur.'],
    ],
    faq: [
      ['Verilerimi yeni telefona nasıl taşırım?', 'Daha Fazla → Yedekleme ekranından yedek dosyası oluşturun, dosyayı yeni telefona gönderin (AirDrop, e-posta, iCloud Drive vb.) ve aynı ekrandan geri yükleyin.'],
      ['Eşimle aynı verileri kullanabilir miyiz?', 'Bir telefonda aldığınız yedeği diğer telefonda yükleyebilirsiniz. Aynı kayıtlar iki kez eklenmez.'],
      ['Ev ve iş giderlerini nasıl ayırırım?', 'Ayarlar → "İşyeri takibi"ni açın. Ana sayfada Tümü · Ev · İş seçimi çıkar; her kaydı Ev ya da İş olarak girersiniz.'],
      ['Sıralı senetleri nasıl girerim?', 'İşlem ekle → Vadeli → Senet seçin, bir senedin tutarını ve ilk vadeyi yazın, "Kaç senet?" kısmında adedi artırın.'],
      ['PIN kodumu unuttum', 'Face ID / parmak izi açıksa onunla girebilirsiniz. Değilse kilit ekranındaki "PIN kodumu unuttum" ile bu telefondaki veriler silinerek PIN sıfırlanır; yedek dosyanız varsa kurulumdan sonra geri yükleyebilirsiniz.'],
      ['Ücretli mi, abonelik var mı?', 'Uygulama ücretsiz indirilir ve ilk 14 gün her şey açıktır. Sonra gelir-gider girişi, aylık özet, kilit ve yedekleme ücretsiz kalır; işyeri, senet/çek, aile üyeleri, raporlar ve bütçe için Aile Finans Pro iki şekilde açılır: ömür boyu tek seferlik satın alma ya da aylık abonelik. Aylık abonelik, dönem bitmeden en az 24 saat önce iptal edilmezse otomatik yenilenir; App Store hesap ayarlarınızdan istediğiniz zaman iptal edebilirsiniz.'],
      ['Telefonumu değiştirdim, Pro’yu yeniden mi alacağım?', 'Hayır. Aynı Apple / Google hesabıyla Ayarlar → Pro → "Satın alımları geri yükle" deyin.'],
    ],
    terms: 'Kullanım koşulları',
    termsText: 'Aile Finans Pro kişisel bir kayıt aracıdır; finansal, vergi veya yatırım danışmanlığı sunmaz. Hesaplamalar girdiğiniz bilgilere dayanır. Verilerinizin yedeğini almak sizin sorumluluğunuzdadır.',
    faqTitle: 'Sık sorulanlar',
    contact: 'İletişim',
    contactText: 'Soru, öneri ve hata bildirimleri için yazın, en geç iki iş günü içinde dönüş yapılır:',
  },
  en: {
    privacy: 'Privacy Policy',
    support: 'Support',
    updated: 'Last updated: 13 December 2026',
    tagline: 'Home and business money in one place. Works offline; your data stays on your phone.',
    privacyIntro: 'Aile Finans Pro does not collect, store or share any personal data.',
    privacyItems: [
      ['Data stays on your device', 'Everything you enter (transactions, budgets, promissory notes and cheques, goals, family members) is kept only in the app database on your phone.'],
      ['No server, no account', 'The app has no server and needs no account. It uses no advertising, analytics or tracking tools, and sends no data to any AI service.'],
      ['Backups', 'A backup file leaves the device only when you create and share it yourself; you decide where it goes.'],
      ['Notifications', 'Payment reminders are scheduled locally on the device; no internet connection is used.'],
      ['Face ID and fingerprint', 'Authentication is done by the operating system; your biometric data never reaches the app.'],
      ['Voice entry and receipt scanning', 'Your speech is turned into text by the phone’s own speech recognition (Apple / Google); audio is not recorded and never reaches us. Receipt text is read on the device; the photo is stored only on your phone.'],
      ['Deleting your data', 'Settings → "Delete all data", or deleting the app, removes all data from the device. The developer holds no copy of your data.'],
      ['Children', 'The app collects no information from children. Names of children added as family members are kept only on the device.'],
    ],
    faq: [
      ['How do I move my data to a new phone?', 'Create a backup file in More → Backup, send it to the new phone (AirDrop, email, iCloud Drive, etc.) and restore it from the same screen.'],
      ['Can my spouse and I use the same data?', 'Restore a backup taken on one phone on the other. The same records are not added twice.'],
      ['How do I keep home and business separate?', 'Turn on Settings → "Business tracking". An All · Home · Business switch appears on the home screen; each record is entered as Home or Business.'],
      ['How do I enter a series of promissory notes?', 'Add → Scheduled → Promissory note, enter the amount of one note and the first due date, then increase "How many notes?".'],
      ['I forgot my PIN', 'If Face ID / fingerprint is on, use it to unlock. Otherwise "I forgot my PIN" on the lock screen resets the PIN by deleting the data on this phone; if you have a backup file, restore it after setup.'],
      ['Is it paid? Is there a subscription?', 'The app is free to download and everything is open for the first 14 days. After that, income and expense entry, the monthly summary, lock and backup stay free; business tracking, notes/cheques, family members, reports and budgets come with Aile Finans Pro, either as a one-time lifetime purchase or a monthly subscription. The monthly subscription renews automatically unless cancelled at least 24 hours before the end of the period; you can cancel it any time in your App Store account settings.'],
      ['I changed phones. Do I buy Pro again?', 'No. With the same Apple / Google account, tap Settings → Pro → "Restore purchases".'],
    ],
    terms: 'Terms of use',
    termsText: 'Aile Finans Pro is a personal record-keeping tool; it does not provide financial, tax or investment advice. Calculations are based on what you enter. Keeping a backup of your data is your responsibility.',
    faqTitle: 'Frequently asked questions',
    contact: 'Contact',
    contactText: 'For questions, suggestions and bug reports, write to us; we reply within two business days:',
    note: 'The app interface is in Turkish.',
  },
};

const CSS = `*{box-sizing:border-box}body{margin:0;font-family:Inter,-apple-system,Segoe UI,Roboto,sans-serif;color:#0E2A1F;background:#F6FAEC;line-height:1.6}
.wrap{max-width:760px;margin:0 auto;padding:0 20px}header{background:#C5F23A;border-bottom:2px solid #0E2A1F}
header .wrap{display:flex;align-items:center;gap:12px;padding:14px 20px}header img{width:44px;height:44px;border-radius:12px;border:2px solid #0E2A1F}
header b{font-size:20px}header nav{margin-left:auto;display:flex;gap:14px}header a{color:#0E2A1F;font-weight:600;text-decoration:none}
main{padding:24px 0 40px}h1{font-size:28px;margin:6px 0}h2{font-size:22px;margin:32px 0 6px;padding-top:12px;border-top:1px solid #D2DEC8}h3{font-size:16px;margin:18px 0 2px}
.muted{color:#3A5649;font-size:14px}.langs{display:flex;gap:10px;margin:10px 0}.langs a{background:#fff;border:1.5px solid #0E2A1F;border-radius:999px;padding:4px 14px;color:#0E2A1F;text-decoration:none;font-weight:600}
a{color:#23408E}footer{border-top:1px solid #D2DEC8;padding:18px 0;font-size:14px;color:#3A5649}footer .wrap{display:flex;align-items:center;gap:10px;flex-wrap:wrap}footer img{height:28px}`;

function page(kind, EMAIL) {
  const title = kind === 'privacy' ? 'Aile Finans Pro — Gizlilik / Privacy' : 'Aile Finans Pro — Destek / Support';
  const sections = ['tr', 'en']
    .map((l) => {
      const t = TXT[l];
      const contact = `<h3>${esc(t.contact)}</h3><p>${esc(t.contactText)} <a href="mailto:${EMAIL}">${EMAIL}</a></p>`;
      const body =
        kind === 'privacy'
          ? `<h2>${esc(t.privacy)}</h2><p class="muted">${esc(t.updated)}</p><p><b>${esc(t.privacyIntro)}</b></p>` +
            t.privacyItems.map(([h, p]) => `<h3>${esc(h)}</h3><p>${esc(p)}</p>`).join('') +
            contact
          : `<h2>${esc(t.support)}</h2><p>${esc(t.tagline)}${t.note ? ` ${esc(t.note)}` : ''}</p>` +
            contact +
            `<h3 style="font-size:18px">${esc(t.faqTitle)}</h3>` +
            t.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('') +
            `<h3>${esc(t.terms)}</h3><p>${esc(t.termsText)}</p><p><a href="/aile-finans/privacy.html#${l}">${esc(t.privacy)}</a></p>`;
      return `<section id="${l}" lang="${l}">${body}</section>`;
    })
    .join('\n');
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${esc(TXT.tr.tagline)}">
<link rel="canonical" href="https://dumaner.com.tr/aile-finans/${kind === 'privacy' ? 'privacy.html' : ''}">
<link rel="icon" href="/assets/home/afp-icon.png">
<style>${CSS}</style>
</head>
<body>
<header><div class="wrap"><img src="/assets/home/afp-icon.png" alt=""><b>Aile Finans Pro</b><nav><a href="/aile-finans/">Destek · Support</a><a href="/aile-finans/privacy.html">Gizlilik · Privacy</a></nav></div></header>
<main><div class="wrap">
<h1>${kind === 'privacy' ? 'Gizlilik politikası · Privacy Policy' : 'Destek · Support'}</h1>
<nav class="langs" aria-label="Dil / Language"><a href="#tr" hreflang="tr">Türkçe</a><a href="#en" hreflang="en">English</a></nav>
${sections}
</div></main>
<footer><div class="wrap"><a href="/"><img src="/assets/dumaner/dumaner-logo.png" alt="Dumaner"></a><span>© 2026 Ahmet Dumaner</span><a href="mailto:${EMAIL}">${EMAIL}</a></div></footer>
</body>
</html>
`;
}

export const aileFinansSupport = (EMAIL) => page('support', EMAIL);
export const aileFinansPrivacy = (EMAIL) => page('privacy', EMAIL);
