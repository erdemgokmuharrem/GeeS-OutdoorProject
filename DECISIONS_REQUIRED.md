# DECISIONS_REQUIRED.md

Bu dosya, geliştiricinin veya yapay zekanın varsayım yapamayacağı, işletmeden/müşteriden gelmesi zorunlu kararları içerir.
Geliştirme planı bu kararlar gelmeden başlayabilir; ancak ilgili özellikler `NEEDS_PROVIDER` / `PENDING_BUSINESS_DECISION` olarak işaretlenmiş olacaktır.

> [!CAUTION]
> Bu kararlar alınmadan production'a çıkılmamalıdır.

---

## 1. Marka ve Kimlik

| # | Karar | Durum | Not |
|---|-------|-------|-----|
| 1.1 | Marka adı | ⏳ BEKLENİYOR | Yer tutucu: "Outdoor Store" kullanılacak |
| 1.2 | Logo (SVG/PNG) | ⏳ BEKLENİYOR | Metin tabanlı placeholder kullanılacak |
| 1.3 | Favicon | ⏳ BEKLENİYOR | Placeholder üretilecek |
| 1.4 | Kurumsal renk paleti onayı | ⏳ BEKLENİYOR | Öneri: docs'ta belirtilen orman/kömür/toprak tonları |
| 1.5 | Alan adı (domain) | ⏳ BEKLENİYOR | Geliştirme `localhost`'ta yapılacak |
| 1.6 | Kurumsal e-posta adresi | ⏳ BEKLENİYOR | Örn. info@markaadi.com.tr |

---

## 2. Ödeme Sağlayıcısı

| # | Karar | Durum | Not |
|---|-------|-------|-----|
| 2.1 | Ödeme sağlayıcısı seçimi | ⏳ BEKLENİYOR | Seçenekler: iyzico, PayTR, Stripe, OmniPay |
| 2.2 | Sağlayıcı sandbox API anahtarları | ⏳ BEKLENİYOR | Geliştirme için bile gerekli |
| 2.3 | Sağlayıcı canlı API anahtarları | ⏳ BEKLENİYOR | Production'da gerekli |
| 2.4 | 3D Secure zorunluluğu | ⏳ BEKLENİYOR | Türkiye'de genellikle zorunlu |
| 2.5 | Kapıda ödeme seçeneği | ⏳ BEKLENİYOR | Opsiyonel sipariş akışı |
| 2.6 | Havale/EFT seçeneği | ⏳ BEKLENİYOR | Manuel onay akışı gerektirir |

**Geçici çözüm:** `MockPaymentAdapter` ile uçtan uca akış çalışacak; gerçek para akışı olmayacak.

---

## 3. Kargo Sağlayıcısı

| # | Karar | Durum | Not |
|---|-------|-------|-----|
| 3.1 | Kargo sağlayıcısı | ⏳ BEKLENİYOR | Aras, Yurtiçi, PTT, MNG, UPS |
| 3.2 | API erişim bilgileri | ⏳ BEKLENİYOR | Her sağlayıcı farklı |
| 3.3 | Kargo fiyatlandırma modeli | ⏳ BEKLENİYOR | Sabit ücret / ağırlık bazlı / ücretsiz eşik |
| 3.4 | Ücretsiz kargo eşiği (TRY) | ⏳ BEKLENİYOR | Örn. 500 TRY üzeri ücretsiz |
| 3.5 | Kapıda teslimat seçeneği | ⏳ BEKLENİYOR | |

**Geçici çözüm:** `MockShippingAdapter` + sabit kargo seçenekleri gösterilecek.

---

## 4. E-posta ve SMS

| # | Karar | Durum | Not |
|---|-------|-------|-----|
| 4.1 | E-posta sağlayıcısı | ⏳ BEKLENİYOR | Resend, Sendgrid, AWS SES, Brevo |
| 4.2 | API anahtarı | ⏳ BEKLENİYOR | |
| 4.3 | Gönderici e-posta adresi | ⏳ BEKLENİYOR | SPF/DKIM kayıtları gerekli |
| 4.4 | SMS sağlayıcısı | ⏳ BEKLENİYOR | OTP için gerekebilir; zorunlu değil |

**Geçici çözüm:** `MockEmailAdapter` konsola yazdıracak; `LOG_EMAIL=true` env flag.

---

## 5. Nesne Depolama (Görseller)

| # | Karar | Durum | Not |
|---|-------|-------|-----|
| 5.1 | Depolama sağlayıcısı | ⏳ BEKLENİYOR | AWS S3, Cloudflare R2, Hetzner, MinIO |
| 5.2 | Bucket adı ve bölge | ⏳ BEKLENİYOR | |
| 5.3 | CDN önü | ⏳ BEKLENİYOR | CloudFront, Cloudflare vb. |
| 5.4 | API erişim bilgileri | ⏳ BEKLENİYOR | Access key / secret |

**Geçici çözüm:** `LocalDiskStorageAdapter` — `public/uploads/` klasörüne yazar; production için S3 adapter hazır olacak.

---

## 6. XML Entegrasyonu

| # | Karar | Durum | Not |
|---|-------|-------|-----|
| 6.1 | Gerçek tedarikçi XML örneği | ⏳ BEKLENİYOR | Mapping motoru fixture ile test edilecek |
| 6.2 | Tedarikçi XML URL veya dosyası | ⏳ BEKLENİYOR | Fixture ile doğrulama yapılacak |
| 6.3 | Entegratör XML şeması (alıcı taraf) | ⏳ BEKLENİYOR | Export profil fixture ile hazırlanacak |
| 6.4 | XSD doğrulama şemaları | ⏳ BEKLENİYOR | Sağlanırsa uygulanacak |
| 6.5 | Feed tedarikçi kimlik bilgileri | ⏳ BEKLENİYOR | Güvenli saklama hazır olacak |

---

## 7. Altyapı ve Ortam

| # | Karar | Durum | Not |
|---|-------|-------|-----|
| 7.1 | Hosting sağlayıcısı | ⏳ BEKLENİYOR | Vercel, Railway, Hetzner, AWS vb. |
| 7.2 | PostgreSQL sunucusu | ⏳ BEKLENİYOR | Managed (Neon, Supabase) veya self-host |
| 7.3 | Redis sunucusu | ⏳ BEKLENİYOR | Upstash, Redis Cloud, self-host |
| 7.4 | CI/CD platformu | ⏳ BEKLENİYOR | GitHub Actions varsayılan |
| 7.5 | Monitoring/APM | ⏳ BEKLENİYOR | Sentry, Datadog, vb. |
| 7.6 | Yedekleme depolama konumu | ⏳ BEKLENİYOR | S3 bucket tercihi |

---

## 8. Hukuki Metinler

| # | Karar | Durum | Not |
|---|-------|-------|-----|
| 8.1 | Gizlilik Politikası (KVKK) | ⏳ LEGAL_REVIEW_REQUIRED | Hukuk/mali danışman onayı gerekli |
| 8.2 | Çerez Politikası | ⏳ LEGAL_REVIEW_REQUIRED | |
| 8.3 | Mesafeli Satış Sözleşmesi | ⏳ LEGAL_REVIEW_REQUIRED | Zorunlu yasal yükümlülük |
| 8.4 | Ön Bilgilendirme Formu | ⏳ LEGAL_REVIEW_REQUIRED | Zorunlu yasal yükümlülük |
| 8.5 | İade/İptal Politikası | ⏳ LEGAL_REVIEW_REQUIRED | |
| 8.6 | Kullanım Koşulları | ⏳ LEGAL_REVIEW_REQUIRED | |
| 8.7 | Teslimat Koşulları | ⏳ BEKLENİYOR | Kargo kararına bağlı |
| 8.8 | Vergi/Fatura bilgileri | ⏳ BEKLENİYOR | Şirket tipi, VKN, adres |

> [!CAUTION]
> Hukuki metinler geliştirici tarafından üretilmeyecek. Panelde `LEGAL_REVIEW_REQUIRED` etiketiyle işaretlenmiş yönetilebilir içerik alanları hazırlanacak; işletme metinleri buradan girecek.

---

## 9. Fatura/ERP

| # | Karar | Durum | Not |
|---|-------|-------|-----|
| 9.1 | E-fatura/e-arşiv sağlayıcısı | ⏳ KAPSAM DIŞI (v1) | Adapter arayüzü hazır kalacak |
| 9.2 | Muhasebe/ERP entegrasyonu | ⏳ KAPSAM DIŞI (v1) | |

---

## Güncel Durum Özeti

```
Toplam karar: 38
Bekleyen:      38
Tamamlanan:     0
Kapsam dışı:    2
```

---

*Son güncelleme: 2026-08-15*
*Güncelleyen: Antigravity Agent (Faz 0)*
