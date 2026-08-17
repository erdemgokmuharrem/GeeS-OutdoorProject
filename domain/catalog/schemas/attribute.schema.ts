import { z } from "zod";

export const AttributeDefinitionCreateSchema = z.object({
  name: z.string().min(2, "Özellik adı en az 2 karakter olmalıdır").max(100),
  slug: z.string().min(2).max(100).optional(),
  type: z.enum(["TEXT", "NUMBER", "BOOLEAN", "SELECT", "MULTI_SELECT", "COLOR", "DATE"]),
  unit: z.string().max(20).optional().nullable(),
  isFilterable: z.boolean().default(false),
  isVariant: z.boolean().default(false),
  isRequired: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
  categoryId: z.string().uuid().optional().nullable(),
});

export const AttributeDefinitionUpdateSchema = AttributeDefinitionCreateSchema.partial().extend({
  id: z.string(),
});

export type AttributeDefinitionCreateInput = z.infer<typeof AttributeDefinitionCreateSchema>;
export type AttributeDefinitionUpdateInput = z.infer<typeof AttributeDefinitionUpdateSchema>;
