import { z } from "zod";

export const ProductVariantCreateSchema = z.object({
  productId: z.string().cuid(),
  name: z.string().min(1, "Varyant adı zorunludur").max(100),
  sku: z.string().min(1, "Varyant SKU zorunludur").max(100),
  barcode: z.string().max(100).optional().nullable(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
  price: z.coerce.number().min(0).optional().nullable(), // Major unit
  comparePrice: z.coerce.number().min(0).optional().nullable(), // Major unit
  stockQuantity: z.coerce.number().int().min(0).default(0),
  weightGrams: z.coerce.number().int().min(0).optional().nullable(),
  options: z.record(z.string(), z.string()), // Örn: { "Renk": "Kırmızı", "Beden": "L" }
  imageUrl: z.string().url().optional().nullable(),
});

export const ProductVariantUpdateSchema = ProductVariantCreateSchema.partial().extend({
  id: z.string().cuid(),
});

export type ProductVariantCreateInput = z.infer<typeof ProductVariantCreateSchema>;
export type ProductVariantUpdateInput = z.infer<typeof ProductVariantUpdateSchema>;
