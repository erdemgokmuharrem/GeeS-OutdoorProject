import { prisma } from "@/lib/db/client";
import { createAuditLog } from "@/lib/audit/audit.service";
import { generateSlug } from "@/lib/utils/slug";
import type { AttributeDefinitionCreateInput, AttributeDefinitionUpdateInput } from "./schemas/attribute.schema";
import { AttributeDefinitionCreateSchema, AttributeDefinitionUpdateSchema } from "./schemas/attribute.schema";
import type { Session } from "next-auth";

export class AttributeService {
  static async getAttributes(options?: { categoryId?: string | null }) {
    return prisma.attributeDefinition.findMany({
      where: options?.categoryId !== undefined ? { categoryId: options.categoryId } : undefined,
      include: { category: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
  }

  static async createAttribute(data: AttributeDefinitionCreateInput, session: Session) {
    const validatedData = AttributeDefinitionCreateSchema.parse(data);
    const slug = validatedData.slug || generateSlug(validatedData.name);
    
    // Aynı kategori altında aynı slug olamaz (categoryId nullable olabilir)
    const existing = await prisma.attributeDefinition.findFirst({
      where: {
        categoryId: validatedData.categoryId || null,
        slug,
      },
    });

    if (existing) {
      throw new Error(`'${slug}' özelliğine sahip bir tanım bu kategoride zaten var.`);
    }

    const attribute = await prisma.attributeDefinition.create({
      data: {
        name: validatedData.name,
        slug,
        type: validatedData.type,
        unit: validatedData.unit,
        isFilterable: validatedData.isFilterable,
        isVariant: validatedData.isVariant,
        isRequired: validatedData.isRequired,
        sortOrder: validatedData.sortOrder,
        categoryId: validatedData.categoryId,
      },
    });

    await createAuditLog({
      action: "CREATE",
      entityType: "AttributeDefinition",
      entityId: attribute.id,
      entitySummary: attribute.name,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      after: attribute,
    });

    return attribute;
  }

  static async deleteAttribute(id: string, session: Session) {
    // Özelliğin kullanılıp kullanılmadığını kontrol et
    const valuesCount = await prisma.productAttributeValue.count({ where: { definitionId: id } });
    if (valuesCount > 0) {
      throw new Error(`Bu özellik ${valuesCount} üründe kullanılıyor. Önce ürünlerdeki değerleri silmelisiniz.`);
    }

    const attribute = await prisma.attributeDefinition.delete({ where: { id } });

    await createAuditLog({
      action: "DELETE",
      entityType: "AttributeDefinition",
      entityId: attribute.id,
      entitySummary: attribute.name,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      before: attribute,
    });

    return attribute;
  }
}
