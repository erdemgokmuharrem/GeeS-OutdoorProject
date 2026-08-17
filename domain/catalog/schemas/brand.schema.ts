import { z } from "zod";

export const BrandCreateSchema = z.object({
  name: z.string().min(2, "Marka adı en az 2 karakter olmalıdır").max(100),
  slug: z.string().min(2).max(100).optional(),
  description: z.string().max(1000).optional(),
  logoUrl: z.string().url().optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export const BrandUpdateSchema = BrandCreateSchema.partial().extend({
  id: z.string().uuid(),
});

export type BrandCreateInput = z.infer<typeof BrandCreateSchema>;
export type BrandUpdateInput = z.infer<typeof BrandUpdateSchema>;
