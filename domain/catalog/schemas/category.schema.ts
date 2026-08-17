import { z } from "zod";

export const CategoryCreateSchema = z.object({
  name: z.string().min(2, "Kategori adı en az 2 karakter olmalıdır").max(100),
  slug: z.string().min(2).max(100).optional(),
  description: z.string().max(1000).optional(),
  parentId: z.string().uuid().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const CategoryUpdateSchema = CategoryCreateSchema.partial().extend({
  id: z.string().uuid(),
});

export type CategoryCreateInput = z.infer<typeof CategoryCreateSchema>;
export type CategoryUpdateInput = z.infer<typeof CategoryUpdateSchema>;
