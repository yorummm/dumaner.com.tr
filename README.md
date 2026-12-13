# dumaner.com.tr

Ahmet Dumaner'ın (Dumaner Yazılım) uygulamalarının sitesi. GitHub Pages bu klasörün kökünü yayınlar.

- Ana sayfa (`/`) üç uygulamayı yan yana sütunlarda tanıtır: 1 Ünsiyet, 2 OTO SERVİS PRO, 3 Aile Finans Pro. Kaynağı `src/home.html`; `{{OSP_DOWNLOAD}}` ve `{{EMAIL}}` derlemede doldurulur.
- Dumaner logosu `assets/dumaner/` içinde (tam logo, yalnız "D" işareti, simgeler, paylaşım görseli). Dumaner ile ilgili her yerde bu logo kullanılır.
- Ünsiyet'in Türkçe tanıtım sayfası `/unsiyet/`, İngilizcesi `/en/`.

- Aile Finans Pro destek ve gizlilik sayfaları (`/aile-finans/`, `/aile-finans/privacy.html`, Türkçe ve İngilizce) `src/aile-finans.mjs` içinden üretilir; App Store ve Google Play bu adreslere bağlanır.
- `src/build.mjs` sayfaları üretir: `/`, `/unsiyet/`, `/en/`, `/unsiyet/privacy.html`, `/unsiyet/support.html`, `/unsiyet/delete-data.html`.
- `src/assets.mjs` uygulama projesinden ikon ve ekran görüntülerini hazırlar.
- Metinler `src/build.mjs` ve `src/content/` içinde; değiştirdikten sonra `node src/build.mjs` çalıştırıp gönderin.
- `src/build.mjs` ayrıca `/unsiyet/terms.html` (kullanım şartları, metin `src/content/terms.json`) ve `/unsiyet/tiktok-callback.html` (TikTok girişinin dönüş sayfası; kodu yalnız ekranda gösterir) üretir.
- Kökteki `tiktok7vGuHDCxeo0a2NcRQLI7wtQaRdmO9Eqk.txt`, TikTok geliştirici portalının site doğrulama dosyasıdır; silinmez.
