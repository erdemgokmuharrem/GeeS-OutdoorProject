import { z } from "zod";

export const ProductMediaCreateSchema = z.object({
  productId: z.string().cuid(),
  variantId: z.string().cuid().optional().nullable(),
  providerAssetId: z.string().min(1),
  originalFileName: z.string(),
  mimeType: z.string().refine((val) => ["image/jpeg", "image/png", "image/webp"].includes(val), {
    message: "Yalnızca JPEG, PNG ve WebP formatları desteklenmektedir.",
  }),
  sizeBytes: z.coerce.number().int().positive().max(10 * 1024 * 1024, "Dosya boyutu 10MB'dan büyük olamaz."), // 10MB limit
  width: z.coerce.number().int().positive().optional().nullable(),
  height: z.coerce.number().int().positive().optional().nullable(),
  altText: z.string().max(255).optional().nullable(),
  sortOrder: z.coerce.number().int().default(0),
  isPrimary: z.boolean().default(false),
});

export const ProductMediaUpdateSchema = z.object({
  id: z.string().cuid(),
  variantId: z.string().cuid().optional().nullable(),
  altText: z.string().max(255).optional().nullable(),
  sortOrder: z.coerce.number().int().optional(),
  isPrimary: z.boolean().optional(),
});

export type ProductMediaCreateInput = z.input<typeof ProductMediaCreateSchema>;
export type ProductMediaUpdateInput = z.input<typeof ProductMediaUpdateSchema>;
