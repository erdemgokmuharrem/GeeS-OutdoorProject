# Outdoor E-Ticaret Platformu

## 1. Ürün vizyonu

Outdoor tutkunlarının ekipman satın alabildiği; kamp, trekking, dağcılık ve doğada yaşam hakkında güvenilir genel içeriklere ulaşabildiği; tüm katalog, fiyat, stok, sipariş ve içerik işlemlerinin yönetim panelinden yapılabildiği, mobil uyumlu bir e-ticaret platformu geliştirilecektir.

Platformun ayırt edici teknik özelliği çift yönlü XML altyapısıdır:

- Yönetici, harici tedarikçi XML'lerini URL veya dosya üzerinden sisteme ekleyebilir.
- Alanlar görsel bir eşleme ekranıyla platform alanlarına bağlanabilir.
- Ürünler önizleme ve doğrulama sonrasında içe alınabilir ve düzenli olarak senkronize edilebilir.
- Platformdaki seçili ürünler, farklı entegratörlere özel XML profilleriyle dışa aktarılabilir.

## 2. Kapsam

### 2.1 İlk sürümde bulunacaklar

- Outdoor temalı, responsive mağaza arayüzü
- Kategori, marka, ürün, varyant, fiyat, stok ve görsel yönetimi
- Yönetim panelinden manuel ürün ekleme, düzenleme, çoğaltma, arşivleme ve silme
- Kategoriye göre dinamik ürün özellikleri
- Arama, filtreleme, sıralama ve ürün karşılaştırmaya hazır veri modeli
- Sepet, ödeme adımları, sipariş ve müşteri hesabı
- Kampanya, kupon ve indirimli fiyat desteği
- Blog/rehber/içerik yönetimi
- Tedarikçi XML içe aktarma sistemi
- Entegratör XML dışa aktarma sistemi
- Rol tabanlı yetkilendirme ve yönetici işlem kayıtları
- SEO, performans, erişilebilirlik ve temel analitik olayları
- Docker tabanlı yerel/üretim kurulumu ve yedekleme dokümantasyonu

### 2.2 İlk sürüm kapsamı dışında

- Bağımsız satıcıların mağaza açtığı çok satıcılı pazar yeri
- Native iOS/Android uygulaması
- Fiziksel mağaza POS sistemi
- Gelişmiş depo yönetimi, rota optimizasyonu ve muhasebe yazılımı
- Sağlayıcısı ve resmi dokümanı belli olmayan canlı ödeme/kargo/fatura entegrasyonları

Bu maddeler sonradan modül olarak eklenebilmelidir; ilk sürüm mimarisi bunları engellememelidir.

## 3. Kullanıcı rolleri

| Rol | Yetki özeti |
| --- | --- |
| Ziyaretçi | Ürün ve içerik görüntüleme, arama, filtreleme, sepete ekleme |
| Müşteri | Ziyaretçi yetkileri, adresler, siparişler, favoriler ve hesap yönetimi |
| Süper Yönetici | Tüm sistem, kullanıcı, rol, ayar ve entegrasyon yetkileri |
| Katalog Yöneticisi | Ürün, kategori, marka, fiyat, stok ve XML işlemleri |
| Sipariş Yöneticisi | Sipariş, ödeme durumu, kargo, iptal ve iade işlemleri |
| İçerik Editörü | Blog, rehber, sayfa, menü, banner ve SEO içerikleri |
| Salt Okunur Destek | Müşteri ve siparişleri görüntüleme; kritik veri değiştirememe |

Yetkiler yalnızca arayüzde gizlenmemeli; sunucu tarafında her işlem için ayrıca doğrulanmalıdır.

## 4. Mağaza arayüzü gereksinimleri

### 4.1 Görsel yön

- Doğa ve outdoor hissi: orman yeşili, kömür grisi, toprak/kum tonları ve sınırlı turuncu vurgu
- Temiz, güven veren, ürün fotoğrafını öne çıkaran tasarım
- Aşırı kamuflaj deseni, yoğun doku veya okunabilirliği azaltan dekor kullanılmaması
- Mobil öncelikli responsive yapı
- Klavye ile kullanılabilirlik, görünür odak durumu ve en az WCAG 2.2 AA hedefi
- Tasarım renkleri ve ölçüleri token sistemi üzerinden yönetilmeli

### 4.2 Ana sayfa

- Duyuru/kampanya şeridi
- Ana navigasyon ve gelişmiş arama
- Hero alanı
- Öne çıkan kategoriler
- Yeni ürünler, çok satanlar ve kampanyalı ürünler
- Mevsimsel koleksiyonlar
- Outdoor rehberleri ve son blog yazıları
- Güven unsurları: güvenli ödeme, teslimat, kolay destek, iade bilgisi
- E-posta bülteni alanı; açık rıza kayıtlarıyla çalışacak şekilde hazırlanmalı

### 4.3 Katalog ve ürün detay

- Kategori, alt kategori, marka, fiyat, stok, renk, beden/hacim ve dinamik özellik filtreleri
- URL ile paylaşılabilir ve SEO uyumlu filtre/sıralama yaklaşımı
- Ürün kartında görsel, ad, marka, fiyat, indirim, stok ve varyant özeti
- Ürün detayında galeri, varyant seçimi, fiyat, stok, teslimat bilgisi ve sepete ekleme
- Teknik özellik tablosu: ağırlık, malzeme, kapasite, mevsim, kullanım alanı gibi kategoriye göre değişebilir alanlar
- Açıklama, kullanım/bakım bilgisi, kutu içeriği ve güvenlik uyarıları
- İlgili ürünler, tamamlayıcı ürünler ve benzer ürünler
- Yapılandırılmış veri: Product, Offer, Breadcrumb ve uygun olduğunda AggregateRating
- Stokta yok durumunda satın alma kapatılmalı; istenirse haber verme talebi alınabilmeli

### 4.4 Sepet, ödeme ve sipariş

- Misafir veya hesapla alışveriş
- Sunucu tarafında fiyat ve stok doğrulama
- Adres, teslimat yöntemi, kupon, sipariş özeti ve ödeme adımları
- Sipariş oluştururken stok yarışlarını önleyen transaction/rezervasyon yaklaşımı
- Ödeme işlemi idempotent olmalı; aynı callback siparişi iki kez ödenmiş yapmamalı
- Kart numarası, CVV ve tam kart verisi uygulama veritabanına veya loglara yazılmamalı
- Başarılı/başarısız ödeme, sipariş alındı, kargoya verildi ve iptal/iade bildirimleri
- Sipariş durum geçmişi ve yönetici notu

### 4.5 Müşteri hesabı

- Kayıt, giriş, güvenli parola sıfırlama ve e-posta doğrulama
- Profil ve adres yönetimi
- Sipariş listesi ve sipariş detayları
- Favoriler
- İptal/iade talebi başlatmaya uygun yapı
- Veri indirme ve hesap silme talebi için yönetilebilir süreç

### 4.6 İçerik ve genel bilgiler

Yönetim panelinden kod değişikliği olmadan oluşturulabilen:

- Blog yazıları
- Kamp rehberleri
- Ekipman seçim rehberleri
- Beden/ölçü rehberleri
- Katmanlı giyim ve mevsim hazırlığı içerikleri
- Bakım ve saklama rehberleri
- Sık sorulan sorular
- Hakkımızda, iletişim ve kurumsal sayfalar
- Teslimat, iade, gizlilik, çerez ve sözleşme sayfaları

İçeriklerde taslak, planlı yayın, yazar, kapak görseli, kategori, etiket, SEO başlığı, açıklama ve canonical URL alanları bulunmalıdır.

## 5. Yönetim paneli

### 5.1 Gösterge paneli

- Günlük/haftalık/aylık satış özeti
- Sipariş durumu dağılımı
- Düşük stok ve tükenen ürünler
- Son XML aktarım durumları
- Başarısız ödeme ve entegrasyon uyarıları
- En çok görüntülenen/satılan ürünler

### 5.2 Manuel ürün yönetimi

Yönetici aşağıdaki işlemlerin tamamını panelden yapabilmelidir:

- Ürün ekleme, düzenleme, çoğaltma, taslağa alma, yayımlama ve arşivleme
- Ürün adı, slug, kısa/uzun açıklama, marka ve kategori yönetimi
- SKU, barkod, tedarikçi kodu ve harici ürün kodu
- Alış fiyatı opsiyonel, normal satış fiyatı, indirimli fiyat ve vergi sınıfı
- Stok, düşük stok eşiği, stokta yok davranışı ve satışa açık/kapalı durumu
- Varyantlar: renk, beden, hacim vb.; her varyanta ayrı SKU, barkod, fiyat ve stok
- Ağırlık, desi, en, boy ve yükseklik
- Ana görsel, galeri, sıralama ve alternatif metin
- Kategoriye özgü teknik özellikler
- SEO başlığı, açıklaması, sosyal paylaşım görseli ve canonical ayarı
- İlişkili/tamamlayıcı ürünler
- Ürünü XML dışa aktarımlarına dahil etme veya hariç tutma
- Değişiklik geçmişini ve işlemi yapan yöneticiyi görüntüleme

Silme varsayılan olarak geri alınabilir arşivleme/soft delete olmalıdır. Sipariş geçmişinde kullanılan ürün kaydı fiziksel olarak silinmemelidir.

### 5.3 Toplu işlemler

- Seçili ürünlerde kategori, marka, fiyat oranı, yayın durumu ve stok davranışı güncelleme
- CSV ile kontrollü fiyat/stok güncelleme opsiyonu
- Dışa aktarma profiline toplu dahil etme/hariç tutma
- Her toplu işlem öncesi etkilenecek kayıt sayısını gösteren önizleme

### 5.4 Sipariş ve müşteri yönetimi

- Sipariş arama, filtreleme ve detay görüntüleme
- Durum güncelleme, kargo takip numarası, dahili not ve müşteri bildirimi
- İptal/iade/geri ödeme iş akışı; ödeme sağlayıcısı desteklediğinde adaptör üzerinden
- Müşteri hesabı görüntüleme; parola veya ödeme verisi görüntülememe
- Sipariş hareketlerinin değiştirilemez denetim kaydı

### 5.5 Sistem ayarları

- Mağaza kimliği, iletişim bilgileri, para birimi ve vergi görüntüleme ayarları
- E-posta şablonları
- Kargo ve ücretsiz kargo kuralları
- Ödeme, depolama ve e-posta sağlayıcısı adaptör ayarları
- Menü, banner ve ana sayfa blokları
- XML içe/dışa aktarma profilleri
- Rol ve yetki yönetimi

Gizli anahtarlar panelde düz metin olarak tekrar gösterilmemeli ve loglanmamalıdır.

## 6. Önerilen teknik mimari

Sürüm numaraları sabitlenmeden önce geliştirme tarihinde desteklenen kararlı sürümler doğrulanmalıdır.

- Web uygulaması: Next.js App Router + TypeScript strict mode
- Arayüz: Tailwind CSS ve erişilebilir headless bileşen yaklaşımı
- Veritabanı: PostgreSQL
- ORM ve migration: Prisma veya aynı seviyede tip güvenli, migration destekli ORM
- Kimlik doğrulama: güvenli session tabanlı çözüm; rol/yetki kontrolleri sunucu tarafında
- Nesne depolama: S3 uyumlu private/public bucket ayrımı, imzalı yükleme URL'leri
- Kuyruk ve zamanlanmış işler: Redis tabanlı kuyruk + ayrı worker süreci
- XML: büyük dosyalarda streaming; DTD ve harici entity çözümlemesi kapalı güvenli parser
- Arama: ilk sürüm PostgreSQL full-text/trigram; ölçek gerektiğinde arama motoru adaptörü
- E-posta: sağlayıcıdan bağımsız adapter
- Ödeme/kargo: sağlayıcıdan bağımsız adapter; canlı sağlayıcı seçilene kadar sandbox/mock
- Test: unit/integration için Vitest eşdeğeri, tarayıcı E2E için Playwright eşdeğeri
- Çalıştırma: Dockerfile, compose tabanlı yerel servisler, CI kalite kapıları

### 6.1 Bileşenler

1. Storefront ve yönetim paneli web uygulaması
2. PostgreSQL veritabanı
3. Redis/kuyruk servisi
4. XML, e-posta ve uzun süren işleri yürüten worker
5. Görseller için nesne depolama
6. Ödeme, kargo, e-posta ve ileride ERP adaptörleri

Storefront ile yönetim paneli aynı kod tabanında route group/modül olarak bulunabilir; iş kuralları UI bileşenlerine gömülmemeli, servis katmanında tutulmalıdır.

## 7. Temel veri modeli

| Alan | Önerilen varlıklar |
| --- | --- |
| Kimlik ve yetki | User, Account/Session, Role, Permission, UserRole |
| Katalog | Product, ProductVariant, Category, ProductCategory, Brand, AttributeDefinition, AttributeOption, ProductAttributeValue |
| Fiyat ve stok | Price, InventoryItem, InventoryMovement, StockReservation |
| Medya | MediaAsset, ProductMedia |
| Ticaret | Cart, CartItem, Address, Order, OrderItem, OrderStatusHistory, Payment, Shipment, Refund |
| Kampanya | Coupon, Promotion, PromotionRule, PromotionUsage |
| Müşteri | Wishlist, WishlistItem, StockNotificationRequest |
| İçerik | Article, ArticleCategory, Tag, Page, Menu, Banner, SeoMetadata |
| XML | XmlFeed, XmlMappingProfile, XmlImportJob, XmlImportError, ProductSourceBinding, XmlExportProfile, XmlExportJob |
| Sistem | SystemSetting, AuditLog, WebhookEvent, Notification |

Önemli kurallar:

- Para değerleri floating point olarak tutulmamalı; minor unit tamsayı veya uygun decimal kullanılmalı.
- Sipariş kaleminde ürün adı, SKU, fiyat, vergi ve varyant bilgisi snapshot olarak saklanmalı.
- Stok değişiklikleri yalnızca mevcut stok sayısını değil, hareket defterini de üretmeli.
- Slug, SKU ve gerekli kapsamda barkod için unique indexler tanımlanmalı.
- XML job ve webhook kayıtları idempotency anahtarına sahip olmalı.
- Kritik tablolar createdAt, updatedAt ve gerektiğinde deletedAt taşımalı.

## 8. API ve servis kuralları

- Tüm girişler şema ile doğrulanmalı; istemciden gelen fiyat, indirim ve yetkiye güvenilmemeli.
- Liste uçlarında pagination, sıralama, filtre ve azami sayfa boyutu olmalı.
- Hata yanıtları standart yapıda olmalı; production ortamında stack trace dönmemeli.
- Kritik mutasyonlarda transaction kullanılmalı.
- Ödeme webhookları imza doğrulamalı, kaydedilmeli ve idempotent işlenmeli.
- Yönetim paneli dosya yüklemeleri MIME, uzantı, boyut ve görsel yeniden işleme kontrollerinden geçmeli.
- Harici servisler adapter arayüzlerinin arkasında tutulmalı.
- OpenAPI veya eşdeğer makinece okunabilir API dokümantasyonu üretilmeli.

## 9. Güvenlik ve gizlilik

- Rol tabanlı erişim kontrolü ve nesne seviyesinde yetki kontrolü
- Güvenli cookie seçenekleri, CSRF koruması ve session yenileme/iptal mekanizması
- Giriş, parola sıfırlama, kupon ve checkout uçlarında rate limit
- XSS, SQL injection, SSRF, güvenli dosya yükleme ve path traversal önlemleri
- Content Security Policy ve uygun güvenlik başlıkları
- Parolaların modern, uyarlanabilir hash algoritmasıyla saklanması
- Secret'ların yalnızca environment/secret manager üzerinden sağlanması
- Hassas verilerin loglardan maskelenmesi
- Yönetici girişlerinde çok faktörlü kimlik doğrulamaya hazır yapı
- Audit log: aktör, işlem, varlık, zaman, IP/istek bağlamı ve güvenli değişiklik özeti
- Bağımlılık ve container güvenlik taraması
- Otomatik veritabanı yedeği ve düzenli geri yükleme testi
- KVKK, mesafeli satış, ön bilgilendirme, çerez ve pazarlama izinleri için sürümlenebilir kayıt modeli

Yasal metinler geliştirici tarafından uydurulmamalı; işletmenin hukuk/mali danışmanından gelen metinler panelden yönetilebilir olmalıdır.

## 10. SEO, performans ve gözlemlenebilirlik

- SSR/SSG/ISR yaklaşımı sayfa türüne göre seçilmeli
- Sitemap index, robots.txt, canonical, hreflang'e hazır locale altyapısı
- Product, Offer, Breadcrumb, Article ve Organization yapılandırılmış verileri
- Görsel optimizasyonu, responsive boyutlar, lazy loading ve modern formatlar
- Core Web Vitals bütçeleri; ana sayfa ve ürün detayında performans testi
- Yapılandırılmış log, request correlation ID, hata izleme ve uptime health endpointleri
- Sipariş, ödeme, XML job ve e-posta job'ları için ölçüm ve alarm
- Analitik olayları: product_view, search, add_to_cart, begin_checkout, purchase

Analitik ve pazarlama scriptleri kullanıcı rızası gerektiren durumlarda rıza mekanizmasına bağlanmalıdır.

## 11. Kalite ve tamamlanma standardı

Bir özellik ancak aşağıdakiler tamamlandığında bitmiş sayılır:

- İşlev kodu, doğrulama ve yetki kontrolü
- Başarılı, boş, yükleniyor ve hata durumları
- Unit/integration testi ve kritik akışsa E2E testi
- Mobil ve masaüstü kontrolü
- Erişilebilirlik kontrolü
- Log/metric gereksinimleri
- Teknik dokümantasyon ve örnek environment değişkenleri
- Build, typecheck, lint ve testlerin başarıyla tamamlanması

