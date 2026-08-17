import { prisma } from "@/lib/db/client";
import { createAuditLog } from "@/lib/audit/audit.service";
import { generateSlug } from "@/lib/utils/slug";
import type { CategoryCreateInput, CategoryUpdateInput } from "./schemas/category.schema";
import { CategoryCreateSchema, CategoryUpdateSchema } from "./schemas/category.schema";
import type { Session } from "next-auth";

export class CategoryService {
  /**
   * Kategori ağacını getirir (iç içe yapı)
   */
  static async getCategoryTree(isActive?: boolean) {
    const categories = await prisma.category.findMany({
      where: isActive !== undefined ? { isActive } : undefined,
      orderBy: { name: "asc" },
    });

    type CategoryTreeNode = typeof categories[0] & { children: CategoryTreeNode[] };
    const categoryMap = new Map<string, CategoryTreeNode>();
    const roots: CategoryTreeNode[] = [];

    categories.forEach((cat) => {
      categoryMap.set(cat.id, { ...cat, children: [] });
    });

    categories.forEach((cat) => {
      const current = categoryMap.get(cat.id);
      if (!current) return;
      if (cat.parentId) {
        const parent = categoryMap.get(cat.parentId);
        if (parent) {
          parent.children.push(current);
        }
      } else {
        roots.push(current);
      }
    });

    return roots;
  }

  /**
   * Düz (flat) kategori listesi getirir
   */
  static async getCategories(options?: { isActive?: boolean; search?: string }) {
    return prisma.category.findMany({
      where: {
        ...(options?.isActive !== undefined ? { isActive: options.isActive } : {}),
        ...(options?.search ? { name: { contains: options.search, mode: "insensitive" } } : {}),
      },
      orderBy: { name: "asc" },
    });
  }

  /**
   * Yeni kategori oluşturur
   */
  static async createCategory(data: CategoryCreateInput, session: Session) {
    const validatedData = CategoryCreateSchema.parse(data);
    const slug = validatedData.slug || generateSlug(validatedData.name);
    
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
      throw new Error(`'${slug}' slug değeri kullanımda.`);
    }

    if (validatedData.parentId) {
      const parentNode: any = await prisma.category.findUnique({ where: { id: validatedData.parentId } });
      if (!parent) throw new Error("Üst kategori bulunamadı.");
    }

    const category = await prisma.category.create({
      data: {
        name: validatedData.name,
        slug,
        description: validatedData.description,
        parentId: validatedData.parentId,
        isActive: validatedData.isActive,
      },
    });

    await createAuditLog({
      action: "CREATE",
      entityType: "Category",
      entityId: category.id,
      entitySummary: category.name,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      after: category,
    });

    return category;
  }

  /**
   * Kategori günceller
   */
  static async updateCategory(data: CategoryUpdateInput, session: Session) {
    const validatedData = CategoryUpdateSchema.parse(data);
    const { id, ...updateData } = validatedData;
    
    const existingCategory = await prisma.category.findUnique({ where: { id } });
    if (!existingCategory) {
      throw new Error("Kategori bulunamadı.");
    }

    if (updateData.slug && updateData.slug !== existingCategory.slug) {
      const conflict = await prisma.category.findUnique({ where: { slug: updateData.slug } });
      if (conflict) throw new Error(`'${updateData.slug}' slug değeri kullanımda.`);
    }

    // Döngüsel ebeveynlik (circular dependency) kontrolü
    if (updateData.parentId) {
      if (updateData.parentId === id) {
        throw new Error("Bir kategori kendisinin üst kategorisi olamaz.");
      }
      
      let currentParentId: string | null = updateData.parentId;
      while (currentParentId) {
        const parentNode: any = await prisma.category.findUnique({ where: { id: currentParentId as string } });
        if (parentNode?.parentId === id) {
          throw new Error("Döngüsel kategori yapısı (A -> B -> A) oluşturulamaz.");
        }
        currentParentId = parentNode?.parentId || null;
      }
    }

    const category = await prisma.category.update({
      where: { id },
      data: updateData,
    });

    await createAuditLog({
      action: "UPDATE",
      entityType: "Category",
      entityId: category.id,
      entitySummary: category.name,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      before: existingCategory,
      after: category,
    });

    return category;
  }

  /**
   * Kategori siler
   */
  static async deleteCategory(id: string, session: Session) {
    // Alt kategorisi var mı?
    const childrenCount = await prisma.category.count({ where: { parentId: id } });
    if (childrenCount > 0) {
      throw new Error(`Bu kategorinin ${childrenCount} adet alt kategorisi var. Önce alt kategorileri silin veya taşıyın.`);
    }

    // Ürün bağlılığı kontrolü
    const productCount = await prisma.productCategory.count({ where: { categoryId: id } });
    if (productCount > 0) {
      throw new Error(`Bu kategoriye ait ${productCount} ürün var. Önce ürünlerin kategorilerini değiştirin.`);
    }

    const category = await prisma.category.delete({ where: { id } });

    await createAuditLog({
      action: "DELETE",
      entityType: "Category",
      entityId: category.id,
      entitySummary: category.name,
      userId: session.user.id,
      userEmail: session.user.email ?? undefined,
      userRole: session.user.role,
      before: category,
    });

    return category;
  }
}
