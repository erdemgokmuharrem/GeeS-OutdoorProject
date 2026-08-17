// prisma/seed.ts
// Demo seed verisi — gerçek markaların telifli içeriği KULLANILMAZ.
// Yer tutucu marka adları ve açıklamalar kullanılır.

import { PrismaClient, UserRole, ProductStatus, ArticleStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seed verisi oluşturuluyor...");

  // ─── Süper Admin ────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash("admin123!", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@outdoor-store.local" },
    update: {},
    create: {
      email: "admin@outdoor-store.local",
      name: "Platform Yöneticisi",
      passwordHash: adminPassword,
      role: UserRole.SUPER_ADMIN,
      emailVerified: new Date(),
    },
  });
  console.log(`✅ Admin kullanıcı: ${admin.email}`);

  // ─── Demo Müşteri ────────────────────────────────────────────────────────
  const customerPassword = await bcrypt.hash("musteri123!", 12);
  const customer = await prisma.user.upsert({
    where: { email: "musteri@ornek.com" },
    update: {},
    create: {
      email: "musteri@ornek.com",
      name: "Demo Müşteri",
      passwordHash: customerPassword,
      role: UserRole.CUSTOMER,
      emailVerified: new Date(),
    },
  });
  console.log(`✅ Demo müşteri: ${customer.email}`);

  // ─── Markalar (Yer tutucu — gerçek marka değil) ──────────────────────
  const brands = await Promise.all([
    prisma.brand.upsert({
      where: { slug: "alpx-gear" },
      update: {},
      create: {
        name: "AlpX Gear",
        slug: "alpx-gear",
        description:
          "Yüksek irtifa outdoor ekipmanları üreticisi. (Demo marka — gerçek bir markayı temsil etmez)",
        isActive: true,
      },
    }),
    prisma.brand.upsert({
      where: { slug: "trail-master" },
      update: {},
      create: {
        name: "TrailMaster",
        slug: "trail-master",
        description:
          "Trekking ve doğa yürüyüşü ekipmanları. (Demo marka — gerçek bir markayı temsil etmez)",
        isActive: true,
      },
    }),
    prisma.brand.upsert({
      where: { slug: "base-camp-co" },
      update: {},
      create: {
        name: "BaseCamp Co.",
        slug: "base-camp-co",
        description:
          "Kamp ekipmanları ve aksesuar üreticisi. (Demo marka — gerçek bir markayı temsil etmez)",
        isActive: true,
      },
    }),
  ]);
  console.log(`✅ ${brands.length} marka oluşturuldu`);

  // ─── Kategoriler ─────────────────────────────────────────────────────────
  const kampCategory = await prisma.category.upsert({
    where: { slug: "kamp" },
    update: {},
    create: {
      name: "Kamp",
      slug: "kamp",
      description: "Kamp ekipmanları ve malzemeleri",
      level: 0,
      sortOrder: 1,
      isActive: true,
    },
  });

  const cadirCategory = await prisma.category.upsert({
    where: { slug: "kamp-cadirlari" },
    update: {},
    create: {
      name: "Kamp Çadırları",
      slug: "kamp-cadirlari",
      description: "Mevsim, kullanıcı sayısı ve kullanım alanına göre çadırlar",
      parentId: kampCategory.id,
      level: 1,
      sortOrder: 1,
      isActive: true,
    },
  });

  const uyku = await prisma.category.upsert({
    where: { slug: "uyku-sistemleri" },
    update: {},
    create: {
      name: "Uyku Sistemleri",
      slug: "uyku-sistemleri",
      description: "Uyku tulumları, uyku minderleri ve aksesuarlar",
      parentId: kampCategory.id,
      level: 1,
      sortOrder: 2,
      isActive: true,
    },
  });

  const trekkingCategory = await prisma.category.upsert({
    where: { slug: "trekking" },
    update: {},
    create: {
      name: "Trekking",
      slug: "trekking",
      description: "Trekking ve dağ yürüyüşü ekipmanları",
      level: 0,
      sortOrder: 2,
      isActive: true,
    },
  });

  const canta = await prisma.category.upsert({
    where: { slug: "sirt-cantalari" },
    update: {},
    create: {
      name: "Sırt Çantaları",
      slug: "sirt-cantalari",
      description: "Günübirlik ve çok günlük trekking çantaları",
      parentId: trekkingCategory.id,
      level: 1,
      sortOrder: 1,
      isActive: true,
    },
  });

  console.log("✅ Kategoriler oluşturuldu");

  // ─── Demo Ürünler (Yer tutucu görseller — telif sorunlu değil) ───────
  const demoProducts = [
    {
      name: "AlpX Pro 3 Kişilik Kamp Çadırı",
      slug: "alpx-pro-3-kisilik-kamp-cadiri",
      shortDescription: "4 mevsim dayanıklı 3 kişilik kamp çadırı",
      description: `
        <p>AlpX Pro serisi, zorlu doğa koşulları için tasarlanmış profesyonel kamp çadırıdır.</p>
        <p><strong>Özellikler:</strong></p>
        <ul>
          <li>Su geçirmez 5000 mm hydrohead dış örtü</li>
          <li>Çift cidarlı yapı — yoğuşmayı önler</li>
          <li>Kolayca kurulum — 5 dakikada hazır</li>
          <li>Entegre depolama cebi</li>
        </ul>
        <p><em>Not: Bu bir demo ürünüdür. Gerçek bir ürünü temsil etmez.</em></p>
      `,
      brandId: brands[0]!.id,
      priceMinorUnit: 299900, // 2999.00 TRY
      comparePriceMinorUnit: 399900, // 3999.00 TRY
      currency: "TRY",
      stockQuantity: 15,
      lowStockThreshold: 3,
      weightGrams: 3200,
      categoryId: cadirCategory.id,
      status: ProductStatus.ACTIVE,
    },
    {
      name: "TrailMaster Ultra Hafif Uyku Tulumu",
      slug: "trailmaster-ultra-hafif-uyku-tulumu",
      shortDescription: "-10°C konfor dereceleri, 750 loft dolgu",
      description: `
        <p>TrailMaster Ultra Hafif serisi, minimalist outdoor tutkunları için tasarlanmış premium uyku tulumudur.</p>
        <p><em>Not: Bu bir demo ürünüdür. Gerçek bir ürünü temsil etmez.</em></p>
      `,
      brandId: brands[1]!.id,
      priceMinorUnit: 189900, // 1899.00 TRY
      currency: "TRY",
      stockQuantity: 8,
      lowStockThreshold: 2,
      weightGrams: 850,
      categoryId: uyku.id,
      status: ProductStatus.ACTIVE,
    },
    {
      name: "BaseCamp 50L Trekking Sırt Çantası",
      slug: "basecamp-50l-trekking-sirt-cantasi",
      shortDescription: "50 litre kapasiteli ergonomik trekking çantası",
      description: `
        <p>BaseCamp 50L, çok günlük trekking ve kamp gezileri için ideal ergonomik sırt çantasıdır.</p>
        <p><em>Not: Bu bir demo ürünüdür. Gerçek bir ürünü temsil etmez.</em></p>
      `,
      brandId: brands[2]!.id,
      priceMinorUnit: 149900, // 1499.00 TRY
      currency: "TRY",
      stockQuantity: 22,
      lowStockThreshold: 5,
      weightGrams: 1800,
      categoryId: canta.id,
      status: ProductStatus.ACTIVE,
    },
    {
      name: "AlpX Trek Carbon Trekkıng Baton Seti",
      slug: "alpx-trek-carbon-trekking-baton-seti",
      shortDescription: "Karbon fiber çift baton seti, flip kilit mekanizması",
      description: `
        <p>AlpX Trek Carbon, doğa yürüyüşü için hafif ve dayanıklı karbon fiber baton setidir.</p>
        <p><em>Not: Bu bir demo ürünüdür. Gerçek bir ürünü temsil etmez.</em></p>
      `,
      brandId: brands[0]!.id,
      priceMinorUnit: 74900, // 749.00 TRY
      currency: "TRY",
      stockQuantity: 30,
      status: ProductStatus.ACTIVE,
    },
  ];

  for (const productData of demoProducts) {
    const { categoryId, ...data } = productData;
    const product = await prisma.product.upsert({
      where: { slug: productData.slug },
      update: {},
      create: {
        ...data,
        categories: {
          create: {
            categoryId: categoryId!,
            isPrimary: true,
          },
        },
      },
    });
    console.log(`✅ Ürün: ${product.name}`);
  }

  // ─── Demo Blog Yazısı ─────────────────────────────────────────────────────
  await prisma.article.upsert({
    where: { slug: "kamp-ekipmanlari-rehberi" },
    update: {},
    create: {
      title: "Kamp Ekipmanları Rehberi: Yeni Başlayanlar İçin",
      slug: "kamp-ekipmanlari-rehberi",
      excerpt:
        "Kamp maceranıza başlamadan önce bilmeniz gereken temel ekipmanlar ve seçim kriterleri.",
      content: `
# Kamp Ekipmanları Rehberi

Bu rehber, kamp yapmaya yeni başlayan outdoor tutkunları için hazırlanmıştır.

## Temel Ekipmanlar

### 1. Çadır
Kamp türünüze ve mevsime göre doğru çadırı seçmek kritik önem taşır...

### 2. Uyku Tulumu
Konfor derecesi, dolgu tipi ve ağırlık üçgeninde ihtiyacınıza uygun tulumu bulun...

### 3. Sırt Çantası
Gezi sürenize ve taşıyacağınız ekipman miktarına göre litre kapasitesi seçin...

*Bu içerik bir demo rehberidir. Gerçek outdoor tavsiyesi niteliği taşımaz.*
      `,
      status: ArticleStatus.PUBLISHED,
      type: "guide",
      publishedAt: new Date(),
      authorId: admin.id,
    },
  });

  console.log("✅ Demo blog yazısı oluşturuldu");

  // ─── Menü ─────────────────────────────────────────────────────────────────
  const mainMenu = await prisma.menu.upsert({
    where: { location: "header-main" },
    update: {},
    create: {
      name: "Ana Navigasyon",
      location: "header-main",
      isActive: true,
    },
  });

  await prisma.menuItem.createMany({
    skipDuplicates: true,
    data: [
      { menuId: mainMenu.id, label: "Kamp", url: "/kategori/kamp", sortOrder: 1 },
      { menuId: mainMenu.id, label: "Trekking", url: "/kategori/trekking", sortOrder: 2 },
      { menuId: mainMenu.id, label: "Rehberler", url: "/rehber", sortOrder: 3 },
      { menuId: mainMenu.id, label: "İletişim", url: "/iletisim", sortOrder: 4 },
    ],
  });

  console.log("✅ Menü oluşturuldu");

  // ─── Sistem Ayarları ───────────────────────────────────────────────────────
  await prisma.systemSetting.upsert({
    where: { key: "store.name" },
    update: {},
    create: {
      key: "store.name",
      value: JSON.stringify("Outdoor Store"),
      group: "general",
    },
  });

  await prisma.systemSetting.upsert({
    where: { key: "store.currency" },
    update: {},
    create: {
      key: "store.currency",
      value: JSON.stringify("TRY"),
      group: "general",
    },
  });

  await prisma.systemSetting.upsert({
    where: { key: "store.country" },
    update: {},
    create: {
      key: "store.country",
      value: JSON.stringify("TR"),
      group: "general",
    },
  });

  console.log("✅ Sistem ayarları oluşturuldu");

  console.log("\n🎉 Seed tamamlandı!");
  console.log("\nDemo giriş bilgileri:");
  console.log("  Admin: admin@outdoor-store.local / admin123!");
  console.log("  Müşteri: musteri@ornek.com / musteri123!");
  console.log("\n⚠️  Bu parolalar YALNIZCA geliştirme içindir. Production'da değiştirin!");
}

main()
  .catch((e) => {
    console.error("Seed hatası:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
