import { prisma } from "@/lib/db/client";
import { createAuditLog } from "@/lib/audit/audit.service";
import { generateSlug } from "@/lib/utils/slug";
import { decimalToMinorUnit } from "@/lib/utils/money";
import type { ProductCreateInput, ProductUpdateInput } from "./schemas/product.schema";
import { ProductCreateSchema, ProductUpdateSchema } from "./schemas/product.schema";
import type { Session } from "next-auth";

export class ProductService {
  static async getProducts(options?: {
    status?: "DRAFT" | "ACTIVE" | "OUT_OF_STOCK" | "ARCHIVED";
    search?: string;
    brandId?: string;
    categoryId?: string;
    take?: number;
    skip?: number;
  }) {
    return prisma.product.findMany({
      where: {
        ...(options?.status ? { status: options.status } : { status: { not: "ARCHIVED" } }),
        ...(options?.search ? { name: { contains: options.search, mode: "insensitive" } } : {}),
        ...(options?.brandId ? { brandId: options.brandId } : {}),
        ...(options?.categoryId ? { categories: { some: { categoryId: options.categoryId } } } : {}),
      },
      include: {
        brand: true,
        categories: { include: { category: true } },
      },
      orderBy: { createdAt: "desc" },
      take: options?.take,
      skip: options?.skip,
    });
  }

  static async createProduct(data: ProductCreateInput, session: Session) {
    const validatedData = ProductCreateSchema.parse(data);
    
    // Slug türetme
    const slug = validatedData.slug || generateSlug(validatedData.name);
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) {
      throw new Error(`'${slug}' slug değerine sahip bir ürün zaten mevcut.`);
    }

    if (validatedData.sku) {
      const existingSku = await prisma.product.findUnique({ where: { sku: validatedData.sku } });
      if (existingSku) throw new Error(`'${validatedData.sku}' SKU kodlu bir ürün zaten mevcut.`);
    }

    // Fiyatı minor unit'e çevir (TL -> Kuruş)
    const priceMinorUnit = validatedData.price !== undefined ? decimalToMinorUnit(validatedData.price) : null;

    const product = await prisma.product.create({
      data: {
        name: validatedData.name,
        slug,
        sku: validatedData.sku,
        priceMinorUnit,
        stockQuantity: validatedData.stockQuantity,
        status: validatedData.status,
        brandId: validatedData.brandId,
        ...(validatedData.categoryId
          ? { categories: { create: { categoryId: validatedData.categoryId } } }
          : {}),
      },
    });

    await createAuditLog({
      action: "CREATE",
      entityType: "Product",
      entityId: product.id,
      entitySummary: product.name,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      after: product,
    });

    return product;
  }

  static async updateProduct(data: ProductUpdateInput, session: Session) {
    const validatedData = ProductUpdateSchema.parse(data);
    const { id, categoryId, price, comparePrice, costPrice, ...updateData } = validatedData;
    
    const existingProduct = await prisma.product.findUnique({ where: { id } });
    if (!existingProduct) {
      throw new Error("Ürün bulunamadı.");
    }

    // Fiyat dönüşümleri
    const priceData: any = {};
    if (price !== undefined) priceData.priceMinorUnit = decimalToMinorUnit(price);
    if (comparePrice !== undefined) priceData.comparePriceMinorUnit = comparePrice ? decimalToMinorUnit(comparePrice) : null;
    if (costPrice !== undefined) priceData.costPriceMinorUnit = costPrice ? decimalToMinorUnit(costPrice) : null;

    // Slug çakışması
    if (updateData.slug && updateData.slug !== existingProduct.slug) {
      const conflict = await prisma.product.findUnique({ where: { slug: updateData.slug } });
      if (conflict) throw new Error(`'${updateData.slug}' slug değeri kullanımda.`);
    }
    
    // SKU çakışması
    if (updateData.sku && updateData.sku !== existingProduct.sku) {
      const conflict = await prisma.product.findUnique({ where: { sku: updateData.sku } });
      if (conflict) throw new Error(`'${updateData.sku}' SKU kodu kullanımda.`);
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...updateData,
        ...priceData,
      },
    });

    await createAuditLog({
      action: "UPDATE",
      entityType: "Product",
      entityId: product.id,
      entitySummary: product.name,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      before: existingProduct,
      after: product,
    });

    return product;
  }

  static async softDeleteProduct(id: string, session: Session) {
    // Ürün geçmişte sipariş edildiyse asla hard delete edilmemelidir (arşivlenir).
    // Bu metot doğrudan statüyü arşivlenmişe çeker.
    const product = await prisma.product.update({
      where: { id },
      data: { 
        status: "ARCHIVED", 
        deletedAt: new Date() 
      },
    });

    await createAuditLog({
      action: "DELETE", // İşlem mantığı silme
      entityType: "Product",
      entityId: product.id,
      entitySummary: product.name,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      before: { status: "ACTIVE" }, // Örnek state
      after: { status: "ARCHIVED" },
    });

    return product;
  }
}
