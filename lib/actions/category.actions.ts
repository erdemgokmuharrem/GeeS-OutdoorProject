"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { CategoryService } from "@/domain/catalog/category.service";
import { CategoryCreateSchema } from "@/domain/catalog/schemas/category.schema";
import { z } from "zod";

export async function createCategoryAction(prevState: any, formData: FormData) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    const parentIdStr = formData.get("parentId") as string;
    
    const rawData = {
      name: formData.get("name") as string,
      slug: (formData.get("slug") as string) || undefined,
      description: (formData.get("description") as string) || undefined,
      parentId: parentIdStr && parentIdStr !== "null" ? parentIdStr : undefined,
      isActive: formData.get("isActive") === "on",
    };

    const validatedData = CategoryCreateSchema.parse(rawData);
    await CategoryService.createCategory(validatedData, session);
    
    revalidatePath("/admin/katalog/kategoriler");
    return { success: true, message: "Kategori başarıyla oluşturuldu." };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues[0]!.message };
    }
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Bilinmeyen bir hata oluştu." };
  }
}

export async function deleteCategoryAction(id: string) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    await CategoryService.deleteCategory(id, session);
    revalidatePath("/admin/katalog/kategoriler");
    return { success: true, message: "Kategori başarıyla silindi." };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Bilinmeyen bir hata oluştu." };
  }
}
