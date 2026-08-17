import { prisma } from "@/lib/db/client";
import { createAuditLog } from "@/lib/audit/audit.service";
import { storageProvider } from "@/lib/storage/cloudinary.provider";
import type { ProductMediaCreateInput, ProductMediaUpdateInput } from "./schemas/media.schema";
import { ProductMediaCreateSchema, ProductMediaUpdateSchema } from "./schemas/media.schema";
import type { Session } from "next-auth";

export class MediaService {
  /**
   * Yeni medya kaydı ekler.
   */
  static async createMedia(data: ProductMediaCreateInput, session: Session) {
    const validatedData = ProductMediaCreateSchema.parse(data);

    // Aynı ürün için başka "primary" varsa ve bu primary olarak işaretlendiyse, diğerlerini false yap.
    if (validatedData.isPrimary) {
      await prisma.productMedia.updateMany({
        where: { productId: validatedData.productId, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    const media = await prisma.productMedia.create({
      data: validatedData,
    });

    await createAuditLog({
      action: "CREATE",
      entityType: "ProductMedia",
      entityId: media.id,
      entitySummary: media.originalFileName,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      after: media,
    });

    return media;
  }

  /**
   * Medya metadata'sını günceller (Sıra, varyant atama, alt metin, ana görsel seçimi).
   */
  static async updateMedia(data: ProductMediaUpdateInput, session: Session) {
    const validatedData = ProductMediaUpdateSchema.parse(data);
    const { id, ...updateData } = validatedData;

    const existingMedia = await prisma.productMedia.findUnique({ where: { id } });
    if (!existingMedia) {
      throw new Error("Görsel bulunamadı.");
    }

    if (updateData.isPrimary) {
      await prisma.productMedia.updateMany({
        where: { productId: existingMedia.productId, id: { not: id }, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    const media = await prisma.productMedia.update({
      where: { id },
      data: updateData,
    });

    await createAuditLog({
      action: "UPDATE",
      entityType: "ProductMedia",
      entityId: media.id,
      entitySummary: media.originalFileName,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      before: existingMedia,
      after: media,
    });

    return media;
  }

  /**
   * Medyayı hem DB'den hem de R2'den tutarlı bir şekilde siler.
   */
  static async deleteMedia(id: string, session: Session) {
    const media = await prisma.productMedia.findUnique({ where: { id } });
    if (!media) {
      throw new Error("Görsel bulunamadı.");
    }

    // Önce DB'den siliyoruz, DB hatası varsa R2'de kalması sorun değil (sahipsiz nesne),
    // ama R2 silinip DB'de kalırsa bozuk veri (broken link) oluşur.
    // İdeal olarak 2 aşamalı (soft delete -> job ile hard delete) yapılır,
    // ancak istenen basit mantıkla doğrudan siliyoruz.
    try {
      await storageProvider.deleteFile(media.providerAssetId);
    } catch (err) {
      console.error(`Görsel silinirken hata oluştu: ${media.providerAssetId}`, err);
      // Backend'den hata fırlatırsak DB silinmesi de rollback olabilir veya fail olur.
      // Kullanıcı talebine göre tutarlı olmalı. Burada throw Error ile akışı kesebiliriz,
      // Ancak Prisma transaction kullanılmadığı için DB silindikten sonra Cloudinary fail olursa inconsistency olur.
      // En doğrusu:
      // 1. Cloudinary'den sil
      // 2. DB'den sil
      // Eğer DB silinemezse Cloudinary gittiği için resim patlar. Bu yüzden transaction daha iyi,
      // ama Cloudinary bir REST işlemi olduğu için transaction'a katılamaz.
      // Şimdilik hata fırlatıyoruz.
      throw err;
    }

    const deletedMedia = await prisma.productMedia.delete({ where: { id } });

    await createAuditLog({
      action: "DELETE",
      entityType: "ProductMedia",
      entityId: deletedMedia.id,
      entitySummary: deletedMedia.originalFileName,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      before: deletedMedia,
    });

    return deletedMedia;
  }

  /**
   * Ürünün tüm medyasını listeler ve R2 Base URL ile tam URL'leri ekler.
   */
  static async getProductMedia(productId: string) {
    const media = await prisma.productMedia.findMany({
      where: { productId },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    return media.map((m) => ({
      ...m,
      url: storageProvider.getPublicUrl(m.providerAssetId),
    }));
  }
}
