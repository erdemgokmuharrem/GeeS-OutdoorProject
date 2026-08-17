import { z } from "zod";

export const ProductCreateSchema = z.object({
  name: z.string().min(3, "Ürün adı en az 3 karakter olmalıdır").max(255),
  slug: z.string().max(255).optional(),
  sku: z.string().max(100).optional().nullable(),
  price: z.coerce.number().min(0, "Fiyat 0'dan küçük olamaz").optional(), // Major unit (TL)
  stockQuantity: z.coerce.number().int().min(0).default(0),
  status: z.enum(["DRAFT", "ACTIVE", "OUT_OF_STOCK", "ARCHIVED"]).default("DRAFT"),
  brandId: z.string().uuid().optional().nullable(),
  categoryId: z.string().uuid().optional().nullable(), // Kolaylık için ilk kategori
});

export const ProductUpdateSchema = ProductCreateSchema.partial().extend({
  id: z.string().cuid(),
  shortDescription: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  comparePrice: z.coerce.number().min(0).optional().nullable(), // Major unit
  costPrice: z.coerce.number().min(0).optional().nullable(),
  trackInventory: z.boolean().optional(),
  allowBackorder: z.boolean().optional(),
  weightGrams: z.coerce.number().int().min(0).optional().nullable(),
  isFeatured: z.boolean().optional(),
  includeInExport: z.boolean().optional(),
});

export type ProductCreateInput = z.infer<typeof ProductCreateSchema>;
export type ProductUpdateInput = z.infer<typeof ProductUpdateSchema>;
