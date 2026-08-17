# IMPLEMENTATION_CHECKLIST.md

> Bu dosya her fazın atomik görevlerini ve tamamlanma durumunu takip eder.
> Build/test sonuçları fazın altına işlenir.
> Durum: `[ ]` bekliyor · `[/]` devam ediyor · `[x]` tamamlandı · `[-]` iptal/atlıldı

---

## Faz 0 — Keşif ve Karar Kaydı

- [x] Repository dizini incelendi (boş — yalnızca `docs/` mevcut)
- [x] Kullanılan paket yöneticisi: **npm 11.19.0**
- [x] Runtime: **Node.js v26.7.0**
- [x] Teknoloji yığını sürümleri doğrulandı (Next.js 15.3.9, TS 7.0.2, Prisma 7.9.1, Tailwind 4.3.3)
- [x] `DECISIONS_REQUIRED.md` oluşturuldu
- [x] `ARCHITECTURE.md` ve ADR kayıtları oluşturuldu
- [x] `implementation_plan.md` artifact oluşturuldu
- [x] `IMPLEMENTATION_CHECKLIST.md` oluşturuldu (bu dosya)
- [x] Mevcut proje: boş repo, build/test başlangıç durumu — N/A (yeni proje)

**Faz 0 Çıkış Kriteri:** ✅ Plan, kapsam ve karar listesi hazır

---

## Faz 1 — Proje Temeli ve Tasarım Sistemi

### 1.1 Next.js Kurulumu
- [ ] `create-next-app@15.3.9` ile proje oluştur (TypeScript, Tailwind, App Router, no-src-dir)
- [ ] `tsconfig.json`: strict: true, noUncheckedIndexedAccess, strictNullChecks vb.
- [ ] ESLint + Prettier + `.editorconfig` yapılandır
- [ ] `lint-staged` + `husky` pre-commit hook ekle
- [ ] `@t3-oss/env-nextjs` ile environment doğrulama şeması yaz
- [ ] `.env.example` oluştur (sadece key isimleri)
- [ ] `.gitignore` güncelle (secrets, .env, uploads vb.)

### 1.2 Veritabanı
- [ ] Prisma 7.x kurulumu (`prisma init`)
- [ ] `schema.prisma`: placeholder modeller (User, Session, AuditLog)
- [ ] İlk migration oluştur ve çalıştır
- [ ] `lib/db/client.ts`: singleton Prisma client

### 1.3 Docker Compose
- [ ] `docker-compose.yml`: PostgreSQL 17, Redis 7
- [ ] `docker-compose.dev.yml`: pgAdmin, Redis Commander (dev yardımcıları)
- [ ] `Dockerfile` (multi-stage: builder + runner)
- [ ] `Dockerfile.worker` (worker process)
- [ ] `.dockerignore`
- [ ] `make dev` veya compose up komutu çalışır hale getir

### 1.4 Redis ve Worker İskeleti
- [ ] `ioredis` + `bullmq` kurulumu
- [ ] `lib/queue/client.ts`: Redis connection singleton
- [ ] `lib/queue/queues.ts`: kuyruk tanımları (xml-import, xml-export, email, cleanup)
- [ ] `workers/index.ts`: worker entry point
- [ ] `workers/processors/`: boş processor şablonları

### 1.5 Nesne Depolama Adapter
- [ ] `lib/storage/types.ts`: `StorageProvider` interface
- [ ] `lib/storage/local-disk.adapter.ts`: `public/uploads/` — dev için
- [ ] `lib/storage/s3.adapter.ts`: `@aws-sdk/client-s3` — prod için
- [ ] Factory: env'e göre adapter seç

### 1.6 Tasarım Sistemi
- [ ] Tailwind v4 CSS variables design tokens: orman yeşili, kömür, toprak, kum, ember, stone
- [ ] `app/globals.css`: token tanımları, base reset, tipografi
- [ ] Google Fonts: Outfit (başlık) + Inter (body) — `next/font`
- [ ] Temel bileşenler: Button (variants: primary, secondary, outline, ghost, danger)
- [ ] Input, Textarea, Select, Checkbox, RadioGroup bileşenleri
- [ ] Card, Badge, Alert, Spinner, Skeleton bileşenleri
- [ ] Modal/Dialog (Radix UI veya native dialog)
- [ ] Toast/notification (Sonner veya benzeri)
- [ ] DataTable (server-side sort/filter/paginate)
- [ ] Erişilebilirlik: focus-visible ring, reduced-motion, aria etiketleri

### 1.7 Routing Yapısı
- [ ] `app/(store)/`: storefront layout
- [ ] `app/(admin)/`: admin layout (boş, guard hazır)
- [ ] `app/api/health/route.ts`: `{db: ok, redis: ok, version}`
- [ ] `middleware.ts`: auth check şablonu (Faz 2'de doldurulacak)

### 1.8 Kalite Kapıları
- [ ] `package.json` scripts: `lint`, `typecheck`, `test`, `build`, `dev`, `worker`
- [ ] Vitest yapılandırması (`vitest.config.ts`)
- [ ] Temel bileşen smoke testleri (en az 3 bileşen)
- [ ] Health endpoint test

**Faz 1 Build Sonucu:** `[ ]` Kaydedilecek

---

## Faz 2 — Kimlik, Roller ve Denetim Kaydı

### 2.1 Veri Modeli
- [ ] Prisma: User, Account, Session, VerificationToken (Auth.js şeması)
- [ ] Prisma: Role, Permission, UserRole
- [ ] Prisma: AuditLog
- [ ] Migration oluştur ve çalıştır

### 2.2 Auth.js v5 Kurulumu
- [ ] `next-auth@beta` + `@auth/prisma-adapter` kurulumu
- [ ] `lib/auth/config.ts`: credentials provider + email doğrulama
- [ ] `lib/auth/rbac.ts`: rol/yetki kontrol fonksiyonları
- [ ] `lib/auth/guards.ts`: server action guard HOF
- [ ] Middleware: admin route group koruması

### 2.3 Müşteri Akışı
- [ ] Kayıt formu + server action (Zod validasyon)
- [ ] E-posta doğrulama (MockEmail + VerificationToken)
- [ ] Giriş formu
- [ ] Parola sıfırlama akışı (istek + link + yeni parola)
- [ ] Session yenileme ve çıkış

### 2.4 Admin Girişi
- [ ] Admin giriş sayfası (ayrı UI, aynı auth)
- [ ] İlk `SUPER_ADMIN` oluşturma: `npm run seed:admin` scripti
- [ ] Admin rol kontrolü middleware + redirect

### 2.5 Audit Log Servisi
- [ ] `lib/audit/audit.service.ts`: createLog(actor, action, entity, before, after, context)
- [ ] AuditLog domain: aktör ID, rol, IP, correlation ID, entity type, entity ID, diff
- [ ] Admin audit log ekranı: filtrelenebilir, paginate, detay modal

### 2.6 Güvenlik
- [ ] Rate limiting: giriş, parola sıfırlama, checkout uçları
- [ ] Security headers middleware: CSP, HSTS, X-Frame-Options, X-Content-Type, Referrer-Policy
- [ ] CSRF: Auth.js built-in + double-submit cookie doğrulama
- [ ] Cookie: HttpOnly, Secure, SameSite=Lax

### 2.7 Testler
- [ ] RBAC guard unit test: unauthorized → 401/403
- [ ] API yetki integration test: her rol için kritik uçlar
- [ ] Admin erişim E2E: misafir → redirect to login
- [ ] Audit log kaydı test: CRUD sonrası log varlığı

**Faz 2 Build Sonucu:** `[ ]` Kaydedilecek

---

## Faz 3 — Katalog ve Manuel Ürün Yönetimi

### 3.1 Veri Modeli
- [ ] Brand (id, name, slug, logo, description, isActive, createdAt, updatedAt, deletedAt)
- [ ] Category (id, name, slug, parentId, level, order, image, isActive, deletedAt)
- [ ] AttributeDefinition (id, name, type, unit, isFilterable, categoryId, order)
- [ ] AttributeOption (id, definitionId, value, order)
- [ ] Product (tam şema — 01_URUN_GEREKSINIMLERI bölüm 5.2 eksiksiz)
- [ ] ProductVariant (SKU, barkod, fiyat, stok, renk, beden, hacim vb.)
- [ ] Price (productId, variantId, amountMinorUnit: Int, currency, priceType, taxClassId)
- [ ] InventoryItem, InventoryMovement (stok hareketi defteri)
- [ ] MediaAsset, ProductMedia (sıralama, altText, type)
- [ ] ProductAttributeValue
- [ ] ProductSourceBinding (feedId, externalId, productId)
- [ ] Migration oluştur

### 3.2 Domain Servisleri
- [ ] `domain/catalog/product.service.ts`: create, update, duplicate, archive, getById, list
- [ ] `domain/catalog/category.service.ts`: tree CRUD
- [ ] `domain/catalog/brand.service.ts`: CRUD
- [ ] `domain/catalog/inventory.service.ts`: adjust (InventoryMovement üretir), getStock
- [ ] `domain/catalog/media.service.ts`: upload (StorageProvider), reorder, delete
- [ ] Para birimi yardımcıları: minorToDecimal, decimalToMinor

### 3.3 API Uçları
- [ ] `GET/POST /api/admin/products` — liste (filtre, sort, paginate), oluştur
- [ ] `GET/PATCH/DELETE /api/admin/products/[id]` — detay, güncelle, arşivle
- [ ] `POST /api/admin/products/[id]/duplicate`
- [ ] `GET/POST /api/admin/products/[id]/variants`
- [ ] `GET/POST /api/admin/categories`
- [ ] `GET/POST /api/admin/brands`
- [ ] `POST /api/admin/media/upload` — multipart, MIME/boyut check, sharp resize
- [ ] `POST /api/admin/products/bulk` — toplu işlem (önizleme + uygula)

### 3.4 Admin UI
- [ ] Ürün listesi: filtrelenebilir, sıralanabilir, paginateli DataTable
- [ ] Ürün oluşturma formu: çok adımlı veya tek sayfa, tüm alanlar
- [ ] Ürün düzenleme: aynı form, mevcut değerlerle dolu
- [ ] Varyant yönetimi UI: tablo bazlı, varyant başına SKU/fiyat/stok
- [ ] Görsel yükleme: drag-drop, sıralama, alt metin, önizleme
- [ ] Kategori ağacı UI: sürükle-bırak veya tablo hiyerarşisi
- [ ] Marka yönetimi UI
- [ ] Özellik tanımları UI (kategoriye bağlı)
- [ ] Toplu işlem önizleme modal
- [ ] Stok hareketi görüntüleme
- [ ] Ürün işlem geçmişi (AuditLog filtreli)

### 3.5 Testler
- [ ] product.service.ts unit testleri (create, duplicate, archive, validasyon)
- [ ] inventory.service.ts unit testleri (stok hareketi üretimi)
- [ ] Para birimi yardımcı fonksiyonları (float hatası testi dahil)
- [ ] Medya upload integration testi (MIME, boyut, sharp)
- [ ] Admin tam ürün oluşturma E2E

**Faz 3 Build Sonucu:** `[ ]` Kaydedilecek

---

## Faz 4 — Storefront ve İçerik Yönetimi

### 4.1 Veri Modeli
- [ ] Article, ArticleCategory, Tag, ArticleTag
- [ ] Page (yönetilebilir statik sayfalar)
- [ ] Menu, MenuItem
- [ ] Banner (konum, başlangıç/bitiş tarihi, link, görsel)
- [ ] SeoMetadata (polymorphic: product, category, article, page)
- [ ] Migration oluştur

### 4.2 Storefront Sayfaları
- [ ] Ana sayfa: kampanya şeridi, hero, kategoriler, ürünler, blog, güven unsurları
- [ ] Kategori listesi: `/kategori/[...slug]` — filtre sidebar, ürün grid, sıralama
- [ ] Ürün detay: `/urun/[slug]` — galeri, varyant seçici, fiyat, stok, sepet butonu
- [ ] Arama: `/ara?q=...` — PostgreSQL full-text (pg_trgm)
- [ ] Blog listesi: `/rehber` ve `/blog`
- [ ] Blog/rehber detay: `/rehber/[slug]`
- [ ] Statik sayfalar: teslimat, iade, gizlilik, KVKK, çerez, hakkımızda, iletişim

### 4.3 SEO ve Yapılandırılmış Veri
- [ ] `generateMetadata` her sayfa türü için
- [ ] JSON-LD: Product + Offer (ürün detay)
- [ ] JSON-LD: BreadcrumbList (kategori, ürün, blog)
- [ ] JSON-LD: Article (blog/rehber)
- [ ] JSON-LD: Organization (ana sayfa)
- [ ] Sitemap: `/sitemap.xml` index + paginated parts
- [ ] `robots.txt`
- [ ] Canonical URL

### 4.4 İçerik Yönetimi (Admin)
- [ ] Makale/blog oluşturma/düzenleme/arşivleme admin UI
- [ ] Sayfa yönetimi admin UI
- [ ] Menü yönetimi admin UI (öğe sıralama, iç link)
- [ ] Banner yönetimi admin UI (tarih, konum, önizleme)

### 4.5 Erişilebilirlik ve Performans
- [ ] WCAG 2.2 AA kontrol: klavye navigasyonu, focus ring, aria label, kontrast
- [ ] `prefers-reduced-motion` desteği
- [ ] Görsel optimizasyonu: `next/image`, WebP/AVIF, lazy loading
- [ ] Core Web Vitals: LCP, CLS, INP bütçeleri

### 4.6 Testler
- [ ] SEO metadata unit testi
- [ ] Sitemap generation integration testi
- [ ] JSON-LD geçerlilik testi
- [ ] Arama entegrasyonu testi
- [ ] Storefront erişilebilirlik E2E (axe-playwright)

**Faz 4 Build Sonucu:** `[ ]` Kaydedilecek

---

## Faz 5 — Sepet, Sipariş ve Müşteri Alanı

### 5.1 Veri Modeli
- [ ] Cart, CartItem
- [ ] Address
- [ ] Order, OrderItem (ürün/fiyat/SKU snapshot dahil)
- [ ] OrderStatusHistory
- [ ] Payment, Shipment, Refund
- [ ] StockReservation
- [ ] Coupon, PromotionUsage
- [ ] Wishlist, WishlistItem
- [ ] StockNotificationRequest
- [ ] Migration oluştur

### 5.2 Payment Adapter
- [ ] `lib/payment/types.ts`: PaymentProvider interface
- [ ] `lib/payment/mock.adapter.ts`: MockPaymentAdapter (sandbox akışı)
- [ ] Webhook imza doğrulama utility
- [ ] `NEEDS_PROVIDER.md` dokümantasyonu

### 5.3 Shipping Adapter
- [ ] `lib/shipping/types.ts`: ShippingProvider interface
- [ ] `lib/shipping/mock.adapter.ts`: MockShippingAdapter
- [ ] Kargo seçenekleri (sabit + koşullu ücretsiz)

### 5.4 Cart ve Checkout
- [ ] `domain/orders/cart.service.ts`: add, remove, update, merge (guest→user)
- [ ] Server-side fiyat/stok doğrulama (istemci fiyatına güvenme)
- [ ] `domain/orders/checkout.service.ts`: validasyon, rezervasyon, ödeme başlatma
- [ ] StockReservation + transaction (son stok yarışı koruması)
- [ ] Sipariş oluşturma: idempotency key, OrderItem snapshot
- [ ] Ödeme callback handler: imza, idempotency, durum güncellemesi
- [ ] Sepet API uçları
- [ ] Checkout API uçları

### 5.5 Sipariş Yönetimi
- [ ] `domain/orders/order.service.ts`: durum makinesi, kargo ekle, iptal, iade
- [ ] Admin sipariş listesi, filtreleme, detay UI
- [ ] Durum güncelleme, kargo takip no, dahili not UI
- [ ] İptal/iade iş akışı

### 5.6 Müşteri Alanı
- [ ] Sipariş listesi ve detay ekranı
- [ ] Adres yönetimi (CRUD)
- [ ] Favoriler (Wishlist)
- [ ] Profil düzenleme
- [ ] Hesap silme talebi (KVKK uyumu)

### 5.7 E-posta Jobları
- [ ] `lib/email/types.ts`: EmailProvider interface
- [ ] `lib/email/mock.adapter.ts`: MockEmailAdapter (konsolа yazdır)
- [ ] E-posta şablonları: sipariş onayı, kargoya verildi, iptal/iade, parola sıfırlama
- [ ] BullMQ email kuyruğu + worker processor

### 5.8 Testler
- [ ] cart.service.ts unit testleri
- [ ] checkout.service.ts idempotency testi
- [ ] Eşzamanlı son stok siparişi integration testi (transaction)
- [ ] Ödeme webhook idempotency testi (çift webhook → tek ödeme)
- [ ] Sandbox checkout E2E (tam akış)
- [ ] Kart verisi log'a/DB'ye yazılmadığı testi

**Faz 5 Build Sonucu:** `[ ]` Kaydedilecek

---

## Faz 6 — XML İçe Aktarma

### 6.1 Veri Modeli
- [ ] XmlFeed (url, authType, encryptedCredentials, schedule, status, lastRunAt)
- [ ] XmlMappingProfile (feedId, recordNodePath, rules)
- [ ] XmlMappingRule (sourceXPath, targetField, transformType, transformConfig)
- [ ] XmlImportJob (feedId, status, summary, correlationId, triggeredBy)
- [ ] XmlImportError (jobId, externalId, field, message, rawValue)
- [ ] CategoryMapping, BrandMapping (feedId, sourceValue, targetId)
- [ ] Migration oluştur

### 6.2 SSRF ve Güvenlik
- [ ] `lib/xml/ssrf-guard.ts`: IP blocklist (loopback, private, link-local, metadata)
- [ ] DNS rebinding koruması: resolve → IP kontrolü
- [ ] HTTPS zorunluluğu, redirect limiti, response boyut limiti
- [ ] Timeout konfigürasyonu
- [ ] `lib/xml/ssrf-guard.test.ts`: XXE ve SSRF test senaryoları

### 6.3 XML Parse
- [ ] `lib/xml/safe-parser.ts`: SAX streaming parser (DTD kapalı, entity kapalı)
- [ ] Boyut limiti (streaming halt)
- [ ] Node derinlik limiti
- [ ] Metin uzunluğu limiti
- [ ] Namespace desteği
- [ ] Parse hata handling (güvenli hata mesajı)

### 6.4 Import Service
- [ ] `domain/xml-import/feed.service.ts`: feed CRUD, şifrelenmiş credential saklama
- [ ] `domain/xml-import/mapping.service.ts`: eşleme profili CRUD, alan keşfi
- [ ] `domain/xml-import/import.service.ts`: dry-run, idempotent upsert, job orchestration
- [ ] `domain/xml-import/transform.service.ts`: whitelist dönüşümler (eval yok)
- [ ] Credential şifreleme: AES-256-GCM veya env-key tabanlı

### 6.5 Admin UI
- [ ] Feed listesi (durum, son çalışma, hata sayısı)
- [ ] Yeni kaynak sihirbazı (5 adım: kaynak, node, eşleme, dönüşümler, önizleme)
- [ ] Alan eşleme editörü
- [ ] Kategori/marka eşleme tablosu
- [ ] Dry-run sonuç ekranı (özet + diff + uyarı)
- [ ] Job geçmişi, detay, hata CSV indirme
- [ ] Manuel çalıştır, durdur, yeniden dene, geri al

### 6.6 BullMQ Worker
- [ ] `workers/processors/xml-import.processor.ts`
- [ ] Dağıtık kilit (aynı feed eşzamanlı iki job engeli)
- [ ] Batch transaction (güvenli batch boyutu)
- [ ] Manuel override alanlarını koruma (`manualOverrideFields`)
- [ ] Feed'den kaybolma tolerans politikası
- [ ] Görsel URL güvenli fetch (SSRF + MIME + boyut)
- [ ] HTML sanitization (DOMPurify veya sanitize-html)

### 6.7 Fixture ve Testler
- [ ] `tests/fixtures/xml/supplier-a.xml` (basit yapı: /products/product)
- [ ] `tests/fixtures/xml/supplier-b.xml` (farklı yapı: namespace, /items/item, farklı alanlar)
- [ ] `tests/fixtures/xml/malformed.xml`
- [ ] `tests/fixtures/xml/xxe-attack.xml`
- [ ] XML mapping unit testi: fixture-a ve fixture-b aynı motor ile başarıyla işlenir
- [ ] XXE saldırısı reddedilir testi
- [ ] SSRF engelleme testi (loopback, private IP)
- [ ] Bozuk XML güvenli hata üretir testi
- [ ] Eksik zorunlu alan karantinaya alır testi
- [ ] Tekrar import kopya oluşturmaz testi
- [ ] Manuel override korunur testi
- [ ] Feed'den kaybolan ürün hard delete edilmez testi
- [ ] Büyük dosya streaming testi (bellek limiti)

**Faz 6 Build Sonucu:** `[ ]` Kaydedilecek

---

## Faz 7 — XML Dışa Aktarma

### 7.1 Veri Modeli
- [ ] XmlExportProfile (name, slug, isActive, rootNode, productNode, namespace, encoding, filters)
- [ ] XmlExportMapping (profileId, sourceField, targetPath, transform, useCdata)
- [ ] XmlExportJob (profileId, status, productCount, fileSize, fileUrl, createdAt)
- [ ] XmlFeedToken (profileId, token, ipAllowlist, lastUsedAt, expiresAt, revokedAt)
- [ ] XmlFeedAccessLog (tokenId, ip, requestedAt, responseSize, statusCode)
- [ ] Migration oluştur

### 7.2 Export Service
- [ ] `domain/xml-export/profile.service.ts`: profil CRUD
- [ ] `domain/xml-export/export.service.ts`: XML üretim motoru
  - [ ] UTF-8 doğru encoding
  - [ ] XML special char escaping (`&`, `<`, `>`, `"`, `'`)
  - [ ] CDATA bölme (`]]>` güvenli split)
  - [ ] Decimal separator nokta (locale sızması yok)
  - [ ] ISO 8601 timezone-aware tarih
  - [ ] Zorunlu alan eksik ürünleri hariç tut + raporla
  - [ ] Deterministik çıktı (sıralı, stabil)
  - [ ] Varyant formatı: ayrı ürün veya child node
- [ ] Token servisi: üret, doğrula, iptal et, yenile

### 7.3 Feed Endpoint
- [ ] `app/api/feeds/[profileSlug]/route.ts`: token doğrulama, IP kontrol, streaming response
- [ ] ETag ve Last-Modified header
- [ ] Erişim log kaydı
- [ ] Cache mekanizması (büyük katalog için job + object storage)

### 7.4 Admin UI
- [ ] Export profil listesi ve aktiflik toggle
- [ ] Alan eşleme editörü
- [ ] Ürün filtreleri (kategori, marka, stok, aktiflik, manuel liste)
- [ ] İlk N ürün XML önizleme
- [ ] Doğrulama raporu (eksik alan ürünler, uyarılar)
- [ ] XML indir butonu
- [ ] Feed URL kopyala, token yenile/iptal et
- [ ] Erişim geçmişi tablosu

### 7.5 Testler
- [ ] XML escape unit testi (`<`, `>`, `&`, `"`, `'`, CDATA `]]>`)
- [ ] Decimal format testi (locale karışmaması)
- [ ] ISO 8601 tarih format testi
- [ ] Deterministik çıktı testi (aynı snapshot → aynı XML byte-for-byte)
- [ ] Zorunlu alan eksik ürün hariç tut testi
- [ ] Token doğrulama/iptal testi
- [ ] IP allowlist kontrol testi
- [ ] Snapshot testi: profil-A ve profil-B fixture → beklenen XML
- [ ] ETag / 304 Not Modified testi

**Faz 7 Build Sonucu:** `[ ]` Kaydedilecek

---

## Faz 8 — Kampanya, Operasyon ve Gözlemlenebilirlik

### 8.1 Kupon ve Promosyon
- [ ] `domain/orders/coupon.service.ts`: doğrulama, uygulama, kullanım kaydı
- [ ] Kupon tipleri: sabit tutar, yüzde, ücretsiz kargo
- [ ] Kupon admin CRUD: kod, tip, değer, min. sepet, kullanım limiti, tarih
- [ ] Coupon uygulama checkout akışında

### 8.2 Dashboard ve Metrikler
- [ ] Günlük/haftalık/aylık satış özeti sorguları
- [ ] Sipariş durumu dağılımı
- [ ] Düşük stok ve tükenen ürünler widget
- [ ] Son XML job durumları
- [ ] Admin dashboard sayfası

### 8.3 Gözlemlenebilirlik
- [ ] `pino` logger kurulumu (JSON structured logging)
- [ ] Request middleware: correlation ID (UUID) ve request/response log
- [ ] Hassas veri maskeleme: URL token, auth header, kart verisi placeholder
- [ ] BullMQ job log: job ID, queue, attempt, duration, status
- [ ] Hata izleme adapter interface + ConsoleSentry mock

### 8.4 Sistem Ayarları
- [ ] SystemSetting CRUD (mağaza adı, e-posta, para birimi, vergi, kargo kuralları)
- [ ] Admin sistem ayarları UI
- [ ] E-posta şablonları yönetimi

### 8.5 Bildirimler
- [ ] Düşük stok threshold bildirimi (BullMQ job)
- [ ] XML import başarısız bildirimi

**Faz 8 Build Sonucu:** `[ ]` Kaydedilecek

---

## Faz 9 — Güvenlik, Kalite ve Yayın Hazırlığı

### 9.1 Güvenlik
- [ ] RBAC/IDOR test suite: farklı kullanıcılar, çapraz kaynak erişimi denemeleri
- [ ] CSRF: manipüle edilmiş istek testi
- [ ] XSS: admin içerik alanları, ürün açıklaması, blog
- [ ] SSRF: XML import + görsel fetch
- [ ] Dosya yükleme: zararlı MIME, path traversal, boyut aşımı
- [ ] SQL injection: Prisma parameterized (doğrulama)
- [ ] `npm audit` — kritik ve yüksek önem açıkları gider
- [ ] Bağımlılık tarama raporu

### 9.2 Erişilebilirlik
- [ ] `axe-playwright` ile otomatik a11y taraması (ana sayfa, ürün detay, checkout, admin)
- [ ] Klavye navigasyonu manuel testi
- [ ] Renk kontrast doğrulaması
- [ ] Focus yönetimi (modal, form)

### 9.3 Performans
- [ ] Lighthouse CI: LCP < 2.5s, CLS < 0.1, INP < 200ms (ana sayfa + ürün detay)
- [ ] DB sorgu incelemesi: N+1, eksik index
- [ ] Image optimization doğrulaması

### 9.4 Yedekleme ve Deployment
- [ ] `scripts/backup.sh`: pg_dump + S3 upload + rotasyon
- [ ] `docs/BACKUP_RESTORE.md`: tatbikat prosedürü
- [ ] GitHub Actions CI: lint → typecheck → test → build → e2e
- [ ] `DEPLOYMENT_RUNBOOK.md`: staging, production, env, migration, rollback
- [ ] `.env.example`: tüm değişkenler açıklamalı

### 9.5 Demo Seed
- [ ] `prisma/seed.ts`: demo kategoriler, markalar, ürünler (10-20 ürün)
- [ ] Demo görseller: Unsplash lisanslı veya üretilmiş placeholder
- [ ] Demo blog/rehber içerikleri (2-3 makale)
- [ ] Demo kupon (TEST10, TEST-KARGO)
- [ ] Demo admin hesabı (README'de belgelenmiş)

### 9.6 Dökümentasyon
- [ ] `README.md`: kurulum, geliştirme, test, deployment komutları (doğrulanmış)
- [ ] `DECISIONS_REQUIRED.md` son güncelleme
- [ ] `ARCHITECTURE.md` güncellenmiş ADR'ler
- [ ] Provider bağlantı rehberleri: ödeme, kargo, e-posta, depolama

**Faz 9 Build Sonucu:** `[ ]` Kaydedilecek

---

## Genel Kabul Kriterleri (03_UYGULAMA_PLANI_VE_KABUL_KRITERLERI.md §4)

- [ ] Yönetici panelden manuel ürün ve varyant oluşturabiliyor
- [ ] Ürün fiyatı, indirimi, stoğu, açıklaması, kategorisi, markası, görselleri ve teknik özellikleri düzenlenebiliyor
- [ ] Ürün arşivleme sipariş geçmişini bozmuyor
- [ ] Storefront mobil ve masaüstünde kullanılabiliyor
- [ ] Arama, kategori, filtre, ürün detay, sepet ve checkout çalışıyor
- [ ] Müşteri siparişini görebiliyor; yönetici siparişi işleyebiliyor
- [ ] Tedarikçi XML'i dry-run sonrası içe alınabiliyor
- [ ] Aynı XML yeniden işlendiğinde kopya ürün oluşmuyor
- [ ] Manuel kilitli alanlar XML tarafından ezilmiyor
- [ ] Ürünler en az iki farklı export profiliyle XML olarak üretilebiliyor
- [ ] XML feed erişimi iptal edilebilir token ile korunuyor
- [ ] Yetkisiz kullanıcı admin işlemi yapamıyor
- [ ] Kart verisi uygulamada saklanmıyor
- [ ] Build, typecheck, lint, unit, integration ve kritik E2E testleri geçiyor
- [ ] Kurulum, environment, yedekleme ve yayın dökümanları mevcut

---

*Son güncelleme: 2026-08-15 — Faz 0 tamamlandı*
