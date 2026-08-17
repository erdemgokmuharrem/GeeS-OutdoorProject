import { prisma } from "@/lib/db/client";
import { createAuditLog } from "@/lib/audit/audit.service";
import { generateSlug } from "@/lib/utils/slug";
import type { BrandCreateInput, BrandUpdateInput } from "./schemas/brand.schema";
import { BrandCreateSchema, BrandUpdateSchema } from "./schemas/brand.schema";
import type { Session } from "next-auth";

export class BrandService {
  /**
   * Yeni marka oluşturur
   */
  static async createBrand(data: BrandCreateInput, session: Session) {
    const validatedData = BrandCreateSchema.parse(data);
    
    // Slug oluştur (verilmişse kullan, yoksa isimden türet)
    const slug = validatedData.slug || generateSlug(validatedData.name);
    
    // Benzersizlik kontrolü
    const existing = await prisma.brand.findUnique({ where: { slug } });
    if (existing) {
      throw new Error(`'${slug}' slug değeri ile bir marka zaten mevcut.`);
    }

    // Markayı oluştur
    const brand = await prisma.brand.create({
      data: {
        name: validatedData.name,
        slug,
        description: validatedData.description,
        logoUrl: validatedData.logoUrl,
        isActive: validatedData.isActive,
      },
    });

    // Denetim kaydı (Audit Log)
    await createAuditLog({
      action: "CREATE",
      entityType: "Brand",
      entityId: brand.id,
      entitySummary: brand.name,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      after: brand,
    });

    return brand;
  }

  /**
   * Marka günceller
   */
  static async updateBrand(data: BrandUpdateInput, session: Session) {
    const validatedData = BrandUpdateSchema.parse(data);
    const { id, ...updateData } = validatedData;
    
    // Mevcut markayı bul
    const existingBrand = await prisma.brand.findUnique({ where: { id } });
    if (!existingBrand) {
      throw new Error("Marka bulunamadı.");
    }

    // Slug güncellenmek isteniyorsa çakışma kontrolü
    if (updateData.slug && updateData.slug !== existingBrand.slug) {
      const conflict = await prisma.brand.findUnique({ where: { slug: updateData.slug } });
      if (conflict) {
        throw new Error(`'${updateData.slug}' slug değeri kullanımda.`);
      }
    }

    const brand = await prisma.brand.update({
      where: { id },
      data: updateData,
    });

    await createAuditLog({
      action: "UPDATE",
      entityType: "Brand",
      entityId: brand.id,
      entitySummary: brand.name,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      before: existingBrand,
      after: brand,
    });

    return brand;
  }

  /**
   * Markaları listeler
   */
  static async getBrands(options?: { isActive?: boolean; search?: string; take?: number; skip?: number }) {
    return prisma.brand.findMany({
      where: {
        ...(options?.isActive !== undefined ? { isActive: options.isActive } : {}),
        ...(options?.search ? { name: { contains: options.search, mode: "insensitive" } } : {}),
      },
      orderBy: { name: "asc" },
      take: options?.take,
      skip: options?.skip,
    });
  }

  /**
   * Marka siler (Hard Delete - Dikkat: Ürünü olan marka silinmemelidir!)
   * TODO: Phase 3'te ürün bağlılık kontrolü eklenecek.
   */
  static async deleteBrand(id: string, session: Session) {
    // Ürünleri var mı kontrol et
    const productCount = await prisma.product.count({ where: { brandId: id } });
    if (productCount > 0) {
      throw new Error(`Bu markaya ait ${productCount} ürün bulunmaktadır. Önce ürünleri silmeli veya markalarını değiştirmelisiniz.`);
    }

    const brand = await prisma.brand.delete({ where: { id } });

    await createAuditLog({
      action: "DELETE",
      entityType: "Brand",
      entityId: brand.id,
      entitySummary: brand.name,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      before: brand,
    });

    return brand;
  }
}
