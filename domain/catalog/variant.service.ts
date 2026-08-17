import { prisma } from "@/lib/db/client";
import { createAuditLog } from "@/lib/audit/audit.service";
import { decimalToMinorUnit } from "@/lib/utils/money";
import type { ProductVariantCreateInput, ProductVariantUpdateInput } from "./schemas/variant.schema";
import { ProductVariantCreateSchema, ProductVariantUpdateSchema } from "./schemas/variant.schema";
import type { Session } from "next-auth";

export class VariantService {
  static async getVariantsByProductId(productId: string) {
    return prisma.productVariant.findMany({
      where: { productId },
      orderBy: { sortOrder: "asc" },
    });
  }

  static async createVariant(data: ProductVariantCreateInput, session: Session) {
    const validatedData = ProductVariantCreateSchema.parse(data);

    // SKU çakışması
    const existingSku = await prisma.productVariant.findUnique({ where: { sku: validatedData.sku } });
    if (existingSku) {
      throw new Error(`'${validatedData.sku}' SKU kodlu bir varyant zaten mevcut.`);
    }

    // Ayrıca ürünün ana SKU'su ile çakışıyor mu?
    const existingProductSku = await prisma.product.findUnique({ where: { sku: validatedData.sku } });
    if (existingProductSku) {
      throw new Error(`'${validatedData.sku}' SKU kodu zaten bir ana üründe kullanılıyor.`);
    }

    // Fiyat çevrimi
    const priceMinorUnit = validatedData.price !== undefined && validatedData.price !== null ? decimalToMinorUnit(validatedData.price) : null;
    const comparePriceMinorUnit = validatedData.comparePrice !== undefined && validatedData.comparePrice !== null ? decimalToMinorUnit(validatedData.comparePrice) : null;

    const variant = await prisma.productVariant.create({
      data: {
        productId: validatedData.productId,
        name: validatedData.name,
        sku: validatedData.sku,
        barcode: validatedData.barcode,
        isActive: validatedData.isActive,
        sortOrder: validatedData.sortOrder,
        priceMinorUnit,
        comparePriceMinorUnit,
        stockQuantity: validatedData.stockQuantity,
        weightGrams: validatedData.weightGrams,
        options: validatedData.options,
        imageUrl: validatedData.imageUrl,
      },
    });

    await createAuditLog({
      action: "CREATE",
      entityType: "ProductVariant",
      entityId: variant.id,
      entitySummary: variant.name,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      after: variant,
    });

    return variant;
  }

  static async updateVariant(data: ProductVariantUpdateInput, session: Session) {
    const validatedData = ProductVariantUpdateSchema.parse(data);
    const { id, price, comparePrice, ...updateData } = validatedData;
    
    const existingVariant = await prisma.productVariant.findUnique({ where: { id } });
    if (!existingVariant) {
      throw new Error("Varyant bulunamadı.");
    }

    if (updateData.sku && updateData.sku !== existingVariant.sku) {
      const conflictVariant = await prisma.productVariant.findUnique({ where: { sku: updateData.sku } });
      if (conflictVariant) throw new Error(`'${updateData.sku}' SKU kodu kullanımda.`);
      
      const conflictProduct = await prisma.product.findUnique({ where: { sku: updateData.sku } });
      if (conflictProduct) throw new Error(`'${updateData.sku}' SKU kodu ana ürünlerde kullanımda.`);
    }

    const priceData: any = {};
    if (price !== undefined) priceData.priceMinorUnit = price === null ? null : decimalToMinorUnit(price);
    if (comparePrice !== undefined) priceData.comparePriceMinorUnit = comparePrice === null ? null : decimalToMinorUnit(comparePrice);

    const variant = await prisma.productVariant.update({
      where: { id },
      data: {
        ...updateData,
        ...priceData,
      },
    });

    await createAuditLog({
      action: "UPDATE",
      entityType: "ProductVariant",
      entityId: variant.id,
      entitySummary: variant.name,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      before: existingVariant,
      after: variant,
    });

    return variant;
  }

  static async deleteVariant(id: string, session: Session) {
    // Sadece hard delete — (Siparişte kullanılan varyantların silinmesini önlemek için soft delete veya koruma uygulanmalı)
    // Şimdilik sipariş kontrolü yoksa doğrudan siliyoruz. (Faz 5'te kısıtlanabilir)
    
    const variant = await prisma.productVariant.delete({ where: { id } });

    await createAuditLog({
      action: "DELETE",
      entityType: "ProductVariant",
      entityId: variant.id,
      entitySummary: variant.name,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      before: variant,
    });

    return variant;
  }
}
