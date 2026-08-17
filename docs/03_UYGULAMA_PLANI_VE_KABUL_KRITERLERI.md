# Uygulama Planı ve Kabul Kriterleri

## 1. Çalışma yöntemi

- Önce mevcut repository, lockfile, environment ve varsa tasarım sistemi incelenir.
- `IMPLEMENTATION_CHECKLIST.md` oluşturulur ve her fazın maddeleri burada takip edilir.
- Her faz küçük, doğrulanabilir görevlere ayrılır.
- Bir fazın sonunda build, typecheck, lint ve ilgili testler çalıştırılmadan sonraki faza geçilmez.
- Çalışan kullanıcı değişiklikleri korunur; ilgisiz dosyalar yeniden yazılmaz.
- Sağlayıcı bilgisi olmayan canlı entegrasyonlar tamamlanmış gibi gösterilmez; adapter, sandbox/mock ve bağlantı dokümanı hazırlanır.

## 2. Fazlar

### Faz 0 — Keşif ve karar kaydı

- [ ] Proje dizinini ve mevcut kodu incele
- [ ] Kullanılan paket yöneticisini ve runtime sürümünü tespit et
- [ ] Eksik kritik kararları `DECISIONS_REQUIRED.md` dosyasına yaz
- [ ] Mimari karar kayıtlarını oluştur
- [ ] Uygulama planı ve risk listesini çıkar
- [ ] Var olan proje varsa başlangıç test/build durumunu kaydet

Çıkış kriteri: Onaylanabilir plan, kapsam ve mevcut durum raporu hazır.

### Faz 1 — Proje temeli ve tasarım sistemi

- [ ] TypeScript strict, kod kalite araçları ve environment doğrulama
- [ ] Storefront/admin route yapısı ve ortak layoutlar
- [ ] Outdoor tasarım tokenları, temel bileşenler ve erişilebilir durumlar
- [ ] PostgreSQL ve migration altyapısı
- [ ] Redis/worker iskeleti
- [ ] Nesne depolama adapterı
- [ ] Docker tabanlı yerel geliştirme
- [ ] Health/readiness endpointleri

Çıkış kriteri: Uygulama yerel ortamda tek komutla çalışır; temel testler geçer.

### Faz 2 — Kimlik, roller ve denetim kaydı

- [ ] Müşteri kayıt/giriş/parola sıfırlama/e-posta doğrulama
- [ ] Yönetici girişi ve güvenli session
- [ ] Rol/yetki modeli ve sunucu tarafı guardlar
- [ ] İlk süper yönetici oluşturma yöntemi
- [ ] Audit log servisi ve yönetim görüntüleme ekranı
- [ ] Rate limit ve güvenlik başlıkları

Çıkış kriteri: Yetkisiz kullanıcı admin/API işlemlerine erişemez; kritik işlemler loglanır.

### Faz 3 — Katalog ve manuel ürün yönetimi

- [ ] Kategori ağacı ve marka yönetimi
- [ ] Dinamik özellik tanımları
- [ ] Ürün/varyant/fiyat/stok/medya şemaları
- [ ] Admin ürün listesi, filtreleme ve pagination
- [ ] Ürün oluşturma/düzenleme/çoğaltma/arşivleme
- [ ] Görsel yükleme, sıralama ve alt metin
- [ ] Fiyat ve stok hareketleri
- [ ] Toplu işlemler ve önizleme
- [ ] Katalog unit/integration/E2E testleri

Çıkış kriteri: Yönetici kod veya veritabanı erişimi olmadan eksiksiz ürün yönetebilir.

### Faz 4 — Storefront ve içerik yönetimi

- [ ] Ana sayfa ve yönetilebilir bloklar
- [ ] Kategori listeleme, arama, filtre ve sıralama
- [ ] Ürün detay ve varyant seçimi
- [ ] İçerik sayfaları, blog ve rehberler
- [ ] Menü/banner yönetimi
- [ ] SEO metadata, sitemap, robots, canonical ve yapılandırılmış veri
- [ ] Responsive, erişilebilirlik ve performans kontrolleri

Çıkış kriteri: Ürün ve içerik keşfi mobil/masaüstünde çalışır; temel SEO çıktıları doğrulanır.

### Faz 5 — Sepet, sipariş ve müşteri alanı

- [ ] Kalıcı/misafir sepeti
- [ ] Sunucu tarafı fiyat/stok doğrulama
- [ ] Adres ve checkout akışı
- [ ] Ödeme adapterı + sandbox/mock
- [ ] Sipariş, durum geçmişi ve stok rezervasyonu
- [ ] Müşteri sipariş/favori/adres ekranları
- [ ] Admin sipariş/kargo/iptal/iade ekranları
- [ ] E-posta şablonları ve jobları
- [ ] Checkout ve idempotency E2E testleri

Çıkış kriteri: Sandbox/mock üzerinden uçtan uca sipariş verilir; çift ödeme/çift sipariş oluşmaz.

### Faz 6 — XML içe aktarma

- [ ] XmlFeed ve mapping modelleri
- [ ] URL/dosya kaynak ekleme
- [ ] Güvenli fetch ve streaming parse
- [ ] Kayıt düğümü keşfi ve alan eşleme arayüzü
- [ ] Güvenli dönüşüm kuralları
- [ ] Kategori/marka eşleme
- [ ] Dry-run ve diff ekranı
- [ ] Kuyrukta idempotent import
- [ ] Manuel override ve feed'den kaybolma politikaları
- [ ] Job geçmişi, hata raporu, retry ve güvenli rollback
- [ ] SSRF, XXE, büyük dosya ve bozuk XML testleri

Çıkış kriteri: İki farklı örnek XML yapısı profil bazlı alınır; tekrar çalıştırma kopya oluşturmaz.

### Faz 7 — XML dışa aktarma

- [ ] Export profil modeli ve yönetim ekranı
- [ ] Alan/hiyerarşi eşleme ve güvenli dönüşümler
- [ ] Ürün/varyant filtreleri
- [ ] Önizleme ve doğrulama raporu
- [ ] UTF-8, escape, CDATA, decimal ve tarih doğruluğu
- [ ] İndirilebilir XML
- [ ] Token korumalı feed endpointi
- [ ] Cache/streaming, ETag ve Last-Modified
- [ ] Token rotation ve erişim logu
- [ ] XSD opsiyonu ve snapshot testleri

Çıkış kriteri: Aynı katalog iki farklı profil ile iki farklı, doğrulanmış XML şemasında üretilebilir.

### Faz 8 — Kampanya, operasyon ve gözlemlenebilirlik

- [ ] Kupon/promosyon temel motoru
- [ ] Düşük stok ve entegrasyon uyarıları
- [ ] Dashboard metrikleri
- [ ] Yapılandırılmış log ve correlation ID
- [ ] Hata izleme/metric adapterları
- [ ] Başarısız job tekrar deneme ve dead-letter yaklaşımı
- [ ] Yönetilebilir sistem ayarları

Çıkış kriteri: Operasyon ekibi kritik hata ve iş durumlarını panel/log/metric üzerinden izleyebilir.

### Faz 9 — Güvenlik, kalite ve yayın hazırlığı

- [ ] OWASP odaklı güvenlik gözden geçirmesi
- [ ] RBAC/IDOR, CSRF, XSS, SSRF ve dosya yükleme testleri
- [ ] Bağımlılık ve container taraması
- [ ] Erişilebilirlik kontrolü
- [ ] Kritik sayfalar için performans bütçesi
- [ ] Veritabanı index ve sorgu incelemesi
- [ ] Yedekleme ve geri yükleme tatbikatı dokümanı
- [ ] CI pipeline ve branch kalite kapıları
- [ ] Staging/production runbook
- [ ] `.env.example`, README ve sağlayıcı bağlantı rehberleri

Çıkış kriteri: Tüm otomatik kontroller geçer; kalan dış bağımlılıklar açıkça `BLOCKED/NEEDS_CREDENTIALS` olarak raporlanır.

## 3. Minimum test matrisi

| Alan | Unit | Integration | E2E/Güvenlik |
| --- | --- | --- | --- |
| Fiyat/vergi/indirim | Zorunlu | Zorunlu | Checkout örnekleri |
| Stok ve rezervasyon | Zorunlu | Transaction testi | Eşzamanlı son ürün siparişi |
| Rol/yetki | Guard testleri | API yetki testi | IDOR/rol atlama denemeleri |
| Ürün CRUD | Validasyon | DB + medya | Admin tam akış |
| Ödeme | Durum makinesi | Webhook idempotency | Sandbox/mock satın alma |
| XML import | Mapping/dönüşüm | Job + DB | XXE/SSRF/bozuk XML/tekrar import |
| XML export | Escape/format | Profil + sorgu | Snapshot/XSD/token erişimi |
| İçerik/SEO | Metadata | Sitemap | Yapılandırılmış veri kontrolü |

## 4. Genel kabul kriterleri

- [ ] Yönetici panelden manuel ürün ve varyant oluşturabiliyor.
- [ ] Ürün fiyatı, indirimi, stoğu, açıklaması, kategorisi, markası, görselleri ve teknik özellikleri düzenlenebiliyor.
- [ ] Ürün arşivleme sipariş geçmişini bozmuyor.
- [ ] Storefront mobil ve masaüstünde kullanılabiliyor.
- [ ] Arama, kategori, filtre, ürün detay, sepet ve checkout çalışıyor.
- [ ] Müşteri siparişini görebiliyor; yönetici siparişi işleyebiliyor.
- [ ] Tedarikçi XML'i dry-run sonrası içe alınabiliyor.
- [ ] Aynı XML yeniden işlendiğinde kopya ürün oluşmuyor.
- [ ] Manuel kilitli alanlar XML tarafından ezilmiyor.
- [ ] Ürünler en az iki farklı export profiliyle XML olarak üretilebiliyor.
- [ ] XML feed erişimi iptal edilebilir token ile korunuyor.
- [ ] Yetkisiz kullanıcı admin işlemi yapamıyor.
- [ ] Kart verisi uygulamada saklanmıyor.
- [ ] Build, typecheck, lint, unit, integration ve kritik E2E testleri geçiyor.
- [ ] Kurulum, environment, yedekleme ve yayın dokümanları mevcut.

## 5. Üretime geçmeden önce işletmeden alınacaklar

- [ ] Marka adı, logo, favicon ve kurumsal renk onayı
- [ ] Alan adı ve kurumsal e-posta
- [ ] Vergi/fatura işletme bilgileri
- [ ] Ödeme sağlayıcısı sözleşmesi ve sandbox/canlı anahtarlar
- [ ] Kargo sağlayıcısı sözleşmesi ve API bilgileri
- [ ] E-posta/SMS sağlayıcısı
- [ ] Nesne depolama, veritabanı ve Redis ortamları
- [ ] Gerçek tedarikçi XML örnekleri
- [ ] Entegratör XML şema/örnekleri ve zorunlu alan listeleri
- [ ] Hukuk/mali danışman onaylı sözleşme, gizlilik, çerez, teslimat ve iade metinleri

