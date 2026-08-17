# ARCHITECTURE.md — Outdoor E-Ticaret Platformu

## Sistem Genel Bakış

```
┌─────────────────────────────────────────────────────────────┐
│                    Next.js 15 (App Router)                   │
│  ┌─────────────────────┐  ┌──────────────────────────────┐  │
│  │  Storefront (store) │  │  Admin Panel (admin)         │  │
│  │  - Server Components│  │  - RBAC Guard Middleware     │  │
│  │  - ISR/SSR/SSG      │  │  - Server-only routes/APIs   │  │
│  └─────────────────────┘  └──────────────────────────────┘  │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │              API Route Handlers (/api/*)                 │ │
│  │  Zod validation → Domain service → DB/Queue/Storage     │ │
│  └─────────────────────────────────────────────────────────┘ │
└─────────────────────┬───────────────────────────────────────┘
                      │
        ┌─────────────┴─────────────┐
        │                           │
┌───────▼──────┐          ┌─────────▼────────┐
│  PostgreSQL  │          │      Redis 7      │
│  (Prisma 7)  │          │  (BullMQ queues)  │
└──────────────┘          └─────────┬─────────┘
                                    │
                          ┌─────────▼────────────┐
                          │   Worker Process      │
                          │  - XML Import jobs    │
                          │  - XML Export jobs    │
                          │  - Email jobs         │
                          │  - Cleanup jobs       │
                          └──────────────────────┘

External Adapters (behind interfaces):
├── StorageProvider    → LocalDisk (dev) / S3-compatible (prod)
├── PaymentProvider    → MockPayment (dev) / iyzico|Stripe (prod)
├── ShippingProvider   → MockShipping (dev) / carrier API (prod)
└── EmailProvider      → MockEmail (dev) / Resend|SES (prod)
```

## Katman Mimarisi

```
app/              ← Next.js routing, layouts, pages (React Server Components)
components/       ← UI bileşenleri (dumb, presentational)
lib/              ← Altyapı: db client, auth config, queue, adapters
domain/           ← İş kuralları (framework'ten bağımsız, test edilebilir)
workers/          ← BullMQ job handlers (ayrı Node.js process)
prisma/           ← Schema, migrations, seeds
tests/            ← unit/, integration/, e2e/
```

### domain/ yapısı

İş kuralları UI ve framework katmanlarından ayrı tutulur:

```
domain/
├── catalog/
│   ├── product.service.ts
│   ├── category.service.ts
│   ├── inventory.service.ts
│   └── __tests__/
├── orders/
│   ├── cart.service.ts
│   ├── checkout.service.ts
│   ├── order.service.ts
│   └── __tests__/
├── xml-import/
│   ├── feed.service.ts
│   ├── mapping.service.ts
│   ├── import.service.ts
│   ├── ssrf-guard.ts
│   └── __tests__/
└── xml-export/
    ├── export.service.ts
    ├── profile.service.ts
    └── __tests__/
```

## Veri Modeli (Yüksek Seviye)

Detaylı Prisma şeması Faz 1-3'te geliştirilecektir.

```
Identity & Auth:       User → Role → Permission
                       Session, Account, VerificationToken

Catalog:               Product → ProductVariant
                               → ProductMedia
                               → ProductAttributeValue → AttributeDefinition
                       Category (tree), Brand

Pricing & Inventory:   Price (minor unit integer)
                       InventoryItem, InventoryMovement
                       StockReservation

Commerce:              Cart → CartItem
                       Order → OrderItem (snapshot)
                             → OrderStatusHistory
                             → Payment → Shipment
                       Coupon, PromotionUsage

Content:               Article, Page, Menu, Banner, Tag

XML:                   XmlFeed → XmlMappingProfile → XmlMappingRule
                       XmlImportJob → XmlImportError
                       ProductSourceBinding
                       XmlExportProfile → XmlExportJob
                       XmlFeedToken → XmlFeedAccessLog

System:                SystemSetting, AuditLog, WebhookEvent
```

## Güvenlik Mimarisi

```
Request → Middleware (auth check + RBAC) → Route Handler
                                        → Zod validation
                                        → Domain service (ABAC checks)
                                        → Prisma (parameterized queries)
                                        → Response (no stack trace in prod)
```

**Güvenlik katmanları:**
1. **Transport:** HTTPS zorunlu, HSTS header
2. **Auth:** Auth.js v5 session, HttpOnly cookie, CSRF token
3. **RBAC:** Middleware route guard + server action check + domain service object-level check
4. **Input:** Zod schema validation — tüm API uçlarında
5. **Output:** Error sanitization — production'da stack trace yok
6. **Para:** Minor unit integer (kuruş) — float yok
7. **Secrets:** Env var only — DB'de plain text yok, log'da yok
8. **XML:** DTD kapalı, SSRF guard, streaming parse, boyut limitleri
9. **Files:** MIME + extension + size check + sharp reprocess
10. **Audit:** Her kritik değişiklik kayıt altında

## ADR (Architecture Decision Records)

### ADR-001: Next.js 15.3.9 (App Router)

- **Durum:** Kabul edildi
- **Bağlam:** Next.js 16.3.1 mevcut latest, ancak çok taze ve ekosistem uyumu sınırlı
- **Karar:** 15.3.9 (latest stable LTS-equivalent) kullan
- **Sonuç:** App Router, Server Components, ISR, Server Actions tam destekli

### ADR-002: Auth.js v5 (NextAuth)

- **Durum:** Kabul edildi
- **Bağlam:** next-auth@4 Pages Router odaklı; v5 App Router native
- **Karar:** next-auth@5.0.0-beta kullan; session tabanlı, Prisma adapter
- **Risk:** Beta — changelog takibi zorunlu; lock exact version
- **Sonuç:** Server-side session validation, RBAC middleware entegrasyonu

### ADR-003: Para Değerleri — Minor Unit Integer

- **Durum:** Kabul edildi
- **Bağlam:** Float nokta hatası (0.1 + 0.2 ≠ 0.3) ticari uygulamalar için kabul edilemez
- **Karar:** DB'de `Int` (kuruş, 1 TRY = 100 kuruş) sakla; API katmanında `Decimal` dönüşüm
- **Sonuç:** `Price.amountMinorUnit: Int` — 14990 = 149.90 TRY

### ADR-004: Storefront + Admin Aynı Uygulama

- **Durum:** Kabul edildi
- **Bağlam:** İlk sürüm tek ekip; ayrı repo gerek yok
- **Karar:** `app/(store)/` ve `app/(admin)/` route grupları; middleware RBAC guard
- **Sonuç:** Tek deployment, ortak Prisma client, admin route'ları server-side korumalı

### ADR-005: XML Parse — SAX Streaming

- **Durum:** Kabul edildi
- **Bağlam:** Tedarikçi XML'leri yüzlerce MB olabilir; DOM parse bellek taşmasına yol açar
- **Karar:** `sax` veya `@xml-tools/parser` ile streaming; DTD processing kapalı
- **Sonuç:** Büyük dosya desteği; XXE saldırısı imkansız

### ADR-006: BullMQ + Redis — Asenkron İşler

- **Durum:** Kabul edildi
- **Bağlam:** XML import uzun süren iş; HTTP timeout riski
- **Karar:** BullMQ 6.x + Redis 7; ayrı worker.ts süreci
- **Sonuç:** Retry, dead-letter, job geçmişi, concurrency kontrolü built-in

### ADR-007: Tailwind CSS v4

- **Durum:** Kabul edildi
- **Bağlam:** v4 yeni config sistemi (`@import "tailwindcss"` direktifi); `tailwind.config.js` opsiyonel
- **Karar:** v4.3.3 kullan; CSS variables tabanlı design token sistemi
- **Sonuç:** Better CSS cascade, native nesting, daha az config

### ADR-008: Prisma 7.x

- **Durum:** Kabul edildi
- **Bağlam:** Prisma 7 yeni major — type-safe, migration destekli, Node 22+ uyumlu
- **Karar:** 7.9.1 kullan; `prisma generate` + type-safe client
- **Sonuç:** TypeScript strict mode ile tam uyum

### ADR-009: Adapter Arayüzleri (Harici Servisler)

- **Durum:** Kabul edildi
- **Bağlam:** Ödeme, kargo, e-posta sağlayıcısı henüz belirsiz
- **Karar:** Her harici servis için `interface XxxProvider` + Mock implementasyon
- **Sonuç:** Provider belirlenmeden uçtan uca testler çalışır; geçiş kolay

### ADR-010: Soft Delete (Arşivleme)

- **Durum:** Kabul edildi
- **Bağlam:** Siparişe dahil ürün silinirse tarihsel veri bozulur
- **Karar:** Ürün ve kritik varlıklarda `deletedAt: DateTime?` + arşiv durumu
- **Sonuç:** Sipariş geçmişi her zaman ulaşılabilir; `OrderItem` snapshot ile de desteklenir

---

*Son güncelleme: 2026-08-15*
*Güncelleyen: Antigravity Agent (Faz 0)*
