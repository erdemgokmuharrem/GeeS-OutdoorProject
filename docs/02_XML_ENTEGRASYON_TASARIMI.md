# XML Entegrasyon Tasarımı

## 1. Amaç

XML modülü iki bağımsız ihtiyacı çözer:

1. **İçe aktarma:** Harici tedarikçi XML'lerinden ürün, fiyat, stok, varyant, kategori ve görsel bilgilerini platforma almak.
2. **Dışa aktarma:** Platformdaki ürünleri entegratör veya satış kanallarının istediği XML alan ve hiyerarşisiyle yayımlamak.

Her tedarikçi ve entegratör farklı XML yapısına sahip olabileceğinden alan adları koda sabitlenmemeli; profil ve eşleme tabanlı tasarım kullanılmalıdır.

## 2. İçe aktarma kaynakları

Yönetici yeni bir XML kaynağını aşağıdaki yöntemlerle ekleyebilmelidir:

- HTTPS URL
- Yönetim panelinden `.xml` dosyası yükleme
- Opsiyonel kimlik doğrulama: Basic Auth, header API anahtarı veya query token
- Manuel çalıştırma
- Zamanlama: kapalı, saatlik, günlük veya cron benzeri yönetilebilir periyot

HTTP yerine HTTPS varsayılan olmalıdır. Kimlik bilgileri şifreli saklanmalı veya secret manager referansı kullanılmalı; yönetim panelinde ve loglarda tekrar açık gösterilmemelidir.

## 3. İçe aktarma sihirbazı

### Adım 1 — Kaynak ve güvenli bağlantı

- URL/dosya, kaynak adı ve tedarikçi seçimi
- Bağlantıyı test etme
- İçerik türü, boyut, zaman aşımı ve yönlendirme sınırı kontrolü
- İlk örnek kayıtları güvenli biçimde okuma

### Adım 2 — Kayıt düğümünü seçme

Örnek: `/products/product`, `/items/item` veya farklı bir ürün düğümü.

Sistem örnek kayıtlardan bulunabilen alan yollarını çıkarmalıdır. Namespace bulunan XML'ler desteklenmelidir.

### Adım 3 — Alan eşleme

Kaynak XML yolu, hedef platform alanına bağlanır.

| Hedef | Durum | Not |
| --- | --- | --- |
| externalId veya supplierSku | Zorunlu kimlik | Tedarikçi kapsamında benzersiz |
| name | Zorunlu | Boş olamaz |
| category | Zorunlu/yönetilebilir | Kategori eşleme tablosundan geçer |
| brand | Önerilen | Marka eşleme/oluşturma politikası |
| description | Opsiyonel | HTML sanitization uygulanır |
| barcode | Opsiyonel | Format doğrulaması, kör global unique varsayımı yapılmaz |
| price | Zorunlu | Para birimi, vergi ve fiyat formülüyle işlenir |
| compareAtPrice | Opsiyonel | Normal/indirimli fiyat ilişkisi doğrulanır |
| stock | Zorunlu | Negatif değer sıfıra çekilir veya hata politikası uygulanır |
| images | Önerilen | Çoklu URL, ayraç veya child node desteklenir |
| variant fields | Opsiyonel | Renk, beden, hacim vb. |
| weight/dimensions | Opsiyonel | Birim dönüşümü uygulanabilir |
| attributes | Opsiyonel | Dinamik teknik özellik eşlemesi |

### Adım 4 — Dönüşümler

Kod yazmadan seçilebilen güvenli dönüşümler:

- Trim, büyük/küçük harf ve boş değer varsayılanı
- Metin birleştirme
- Sayı/ondalık ayırıcı normalizasyonu
- Para birimi dönüşümü için harici kur kaynağı yerine açıkça seçilmiş kur/değer
- Vergi dahil/haric dönüşümü
- Sabit tutar veya yüzde marjı
- Fiyat yuvarlama kuralı
- Stok çarpanı ve azami stok
- Birim dönüşümü
- Liste/sözlük eşleme: kategori, marka, renk ve beden
- Koşullu sabit değer

Serbest ve sınırsız kod/JavaScript çalıştırma alanı verilmemelidir. Dönüşümler whitelist edilmiş fonksiyonlardan oluşmalıdır.

### Adım 5 — Kategori ve marka eşleme

- Kaynak kategori adı/kodu → platform kategori ID'si
- Kaynak marka → mevcut platform markası
- Eşleşmeyen değerler için otomatik yayınlamak yerine karantina veya taslak politikası
- Toplu eşleme ve daha sonraki aktarımlarda aynı eşlemeyi kullanma

### Adım 6 — Önizleme ve dry-run

Veritabanına yazmadan önce aşağıdakiler gösterilmelidir:

- Toplam kayıt tahmini
- Eklenecek ürünler
- Güncellenecek ürünler
- Değişmeyecek ürünler
- Hatalı/eksik ürünler
- Pasifleştirilecek veya stok sıfırlanacak ürünler
- İlk N kayıt için eski/yeni alan farkı
- Fiyat değişim yüzdesi ve olağan dışı değişim uyarıları

Yönetici dry-run sonucunu onaylamadan ilk gerçek aktarım çalışmamalıdır.

## 4. Ürün eşleştirme ve sahiplik

### 4.1 Kimlik sırası

Ürün/varyant eşleştirmesinde önerilen sıra:

1. `ProductSourceBinding(feedId, externalId)`
2. Tedarikçi kapsamında supplier SKU
3. Açıkça yapılandırılmışsa tedarikçi + barkod

Sadece ürün adına göre otomatik eşleştirme yapılmamalıdır.

### 4.2 Manuel ürünleri koruma

- Panelden oluşturulan ürünler varsayılan olarak `MANUAL` kaynaklıdır.
- Bir XML kaynağı, manuel ürünü açık eşleştirme ve yetki olmadan sahiplenemez veya güncelleyemez.
- XML ile gelen ürünlerde yönetici bazı alanları manuel olarak kilitleyebilir.
- `manualOverrideFields` içindeki alanlar sonraki senkronizasyonlarda XML tarafından ezilmez.
- Yönetici kilidi kaldırdığında alan tekrar kaynak XML'den güncellenebilir.

### 4.3 Feed'de kaybolan ürünler

Varsayılan politika hard delete değildir:

- İlk kaybolmada `missingCount` artar ve uyarı oluşturulur.
- Yapılandırılmış tolerans sayısı/geçen süre aşılırsa stok sıfırlanır ve ürün satıştan kaldırılır.
- Sipariş geçmişi olan ürün fiziksel olarak silinmez.
- Yönetici isterse profil bazında sadece stok sıfırlama, taslağa alma veya dokunmama seçebilir.

## 5. İçe aktarma işlem modeli

Önerilen durumlar:

`QUEUED → FETCHING → PARSING → VALIDATING → PREVIEW_READY/IMPORTING → COMPLETED`

Hata durumları:

`FAILED`, `PARTIALLY_COMPLETED`, `CANCELLED`, `ROLLED_BACK`

Her iş için tutulacak özet:

- Başlangıç/bitiş zamanı
- Kaynak sürüm bilgisi: ETag, Last-Modified veya içerik checksum
- Toplam/eklenen/güncellenen/değişmeyen/atlanan/hatalı sayıları
- Uyarılar ve satır bazlı hatalar
- Çalıştıran yönetici veya scheduler
- Kullanılan eşleme profili sürümü
- Correlation ID ve job ID

İşler kuyrukta çalışmalı; HTTP isteği açık tutularak büyük XML işlenmemelidir. Aynı feed için eşzamanlı iki senkronizasyon engellenmeli veya güvenli biçimde sıraya alınmalıdır.

### 5.1 Transaction ve geri alma

- Büyük feed tek dev transaction olmak zorunda değildir; güvenli batch transaction kullanılabilir.
- Her job'ın değiştirdiği kayıtlar ve önceki kritik değerleri izlenmelidir.
- Başarısız job sonrası kısmi değişiklik durumu açıkça raporlanmalıdır.
- Yönetici, desteklenen süre içinde job bazlı geri alma yapabilmelidir.
- Geri alma yeni bir audit kaydı üretmeli ve daha yeni manuel değişiklikleri körlemesine ezmemelidir.

## 6. XML güvenliği

Zorunlu kontroller:

- DTD ve harici entity çözümlemesi kapalı olmalı; XXE engellenmeli
- URL alımında SSRF koruması: yalnızca HTTPS, özel/loopback/link-local IP blokları, DNS yeniden çözümleme kontrolü
- İzin verilen domain listesi opsiyonu
- Maksimum dosya boyutu, indirme süresi, yönlendirme sayısı, düğüm derinliği ve metin uzunluğu
- Sıkıştırılmış kaynak kabul edilirse zip/decompression bomb sınırları
- Streaming parse; tüm büyük dosyayı belleğe almama
- Görsel URL'lerinde de SSRF ve boyut/MIME kontrolleri
- HTML açıklamalarda sanitization
- Gizli URL tokenlarını ve auth headerlarını loglarda maskeleme
- XML parse hatalarında güvenli hata mesajı; ham içeriği kullanıcıya veya loga dökmeme

## 7. Dışa aktarma profilleri

Yönetici birden fazla XML çıktı profili oluşturabilmelidir. Her profil şunları içerir:

- Profil adı ve slug
- Aktif/pasif durumu
- Kök düğüm ve ürün düğümü adları
- XML namespace ve sürüm bilgisi
- Encoding; varsayılan UTF-8
- Kaynak platform alanı → hedef XML alanı eşlemeleri
- Sabit alanlar ve güvenli dönüşümler
- Ürün filtreleri: kategori, marka, stok, aktiflik, etiket veya manuel dahil/hariç
- Varyantların ayrı ürün veya child node olarak yazılması
- Fiyatın vergi dahil/haric seçimi
- Görsel listesi ve teknik özellik formatı
- CDATA kullanımı gerekiyorsa alan bazlı seçenek
- Tam feed veya destekleniyorsa değişiklik zamanı bazlı incremental feed
- Yenilenebilir erişim tokenı, opsiyonel IP allowlist ve erişim günlüğü
- Cache ve üretim sıklığı

### 7.1 Örnek varsayılan çıktı

Bu yalnızca dahili varsayılan profildir; gerçek entegratör şeması geldiğinde eşleme üzerinden değiştirilir.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<catalog generatedAt="2026-08-13T20:00:00Z">
  <product>
    <id>12345</id>
    <sku>CAMP-001-GRN</sku>
    <barcode>8690000000000</barcode>
    <name>Örnek Kamp Ürünü</name>
    <brand>Örnek Marka</brand>
    <categoryPath>Kamp &gt; Kamp Mobilyaları</categoryPath>
    <description><![CDATA[Ürün açıklaması]]></description>
    <price currency="TRY">1499.90</price>
    <stock>12</stock>
    <images>
      <image>https://cdn.example.com/products/camp-001-1.jpg</image>
    </images>
    <attributes>
      <attribute name="Renk">Yeşil</attribute>
      <attribute name="Ağırlık">1.2 kg</attribute>
    </attributes>
  </product>
</catalog>
```

### 7.2 Yayınlama yöntemi

- Yönetici panelinden anlık XML indir
- Token korumalı feed URL'si: `/feeds/{profileSlug}.xml`
- Büyük katalogda streaming response veya zamanlanmış üretim + object storage/cache
- ETag ve Last-Modified desteği
- Token döndürme/iptal
- Son erişim zamanı, yanıt boyutu ve hata kaydı

XML herkese açık bırakılmamalıdır; entegratör açık URL istiyorsa bunun ticari veri sızıntısı riski yöneticiye açıkça gösterilmelidir.

## 8. Dışa aktarma doğruluğu

- XML özel karakterleri doğru escape edilmeli
- CDATA içindeki `]]>` güvenli biçimde bölünmeli
- Decimal ayırıcı nokta olmalı; locale formatı XML'e sızmamalı
- Para birimi ve vergi durumu açık olmalı
- Tarihler ISO 8601 ve timezone bilgili olmalı
- Boş zorunlu alanlı ürün feed'e alınmamalı ve hata raporunda görünmeli
- Ürün ve varyant kimlikleri senkronizasyonlar arasında kararlı kalmalı
- Aynı profil aynı veri snapshot'ı için deterministik çıktı üretmeli
- Şema sağlanmışsa XSD doğrulaması yapılabilmeli

## 9. Yönetim ekranları

### XML Kaynakları

- Kaynak listesi, durum, son çalışma, sonraki çalışma, son başarı ve hata sayısı
- Yeni kaynak sihirbazı
- Eşleme profili ve kategori/marka sözlükleri
- Dry-run karşılaştırması
- Job geçmişi, detay ve hata CSV'si
- Manuel çalıştır, durdur, yeniden dene ve desteklenen job'ı geri al

### XML Çıktıları

- Profil listesi ve aktiflik
- Alan eşleme editörü
- Ürün filtreleri ve dahil/hariç yönetimi
- İlk N ürünle önizleme
- Doğrulama raporu
- XML indir, feed URL'sini kopyala, token yenile/iptal et
- Üretim ve erişim geçmişi

## 10. XML kabul senaryoları

1. Yönetici basit bir XML yükler, alanları eşler, dry-run görür ve yeni ürünleri taslak olarak içe alır.
2. Aynı XML yeniden çalıştığında kopya ürün oluşmaz; değişmeyen ürünler güncellenmez.
3. Fiyat/stok değişikliği doğru varyanta uygulanır ve stok hareketi/audit kaydı oluşur.
4. Manuel kilitlenmiş açıklama sonraki XML senkronizasyonunda değişmez.
5. Feed'den kaybolan ürün yapılandırılmış tolerans sonrası stok dışı olur; hard delete edilmez.
6. Geçersiz kategori veya zorunlu alan eksikliği ürünü karantinaya alır ve açıklanabilir hata üretir.
7. XXE/SSRF denemeleri reddedilir.
8. Yönetici farklı alan adlarına sahip ikinci tedarikçi XML'sini yeni eşleme profiliyle ekler.
9. Yönetici seçili ürünleri varsayılan XML profilinden indirir.
10. İkinci bir entegratör için farklı düğüm adları ve fiyat kuralıyla ayrı feed üretir.
11. Geçersiz ürünler feed'e girmeden raporlanır.
12. Token yenilendikten sonra eski feed tokenı çalışmaz.

