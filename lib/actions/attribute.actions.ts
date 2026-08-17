"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { AttributeService } from "@/domain/catalog/attribute.service";
import { AttributeDefinitionCreateSchema } from "@/domain/catalog/schemas/attribute.schema";
import { z } from "zod";

export async function createAttributeAction(prevState: any, formData: FormData) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    const categoryIdStr = formData.get("categoryId") as string;
    
    const rawData = {
      name: formData.get("name") as string,
      slug: (formData.get("slug") as string) || undefined,
      type: formData.get("type") as string,
      unit: (formData.get("unit") as string) || undefined,
      isFilterable: formData.get("isFilterable") === "on",
      isVariant: formData.get("isVariant") === "on",
      isRequired: formData.get("isRequired") === "on",
      sortOrder: Number(formData.get("sortOrder")) || 0,
      categoryId: categoryIdStr && categoryIdStr !== "null" ? categoryIdStr : undefined,
    };

    const validatedData = AttributeDefinitionCreateSchema.parse(rawData);
    await AttributeService.createAttribute(validatedData, session);
    
    revalidatePath("/admin/katalog/ozellikler");
    return { success: true, message: "Özellik başarıyla oluşturuldu." };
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

export async function deleteAttributeAction(id: string) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    await AttributeService.deleteAttribute(id, session);
    revalidatePath("/admin/katalog/ozellikler");
    return { success: true, message: "Özellik başarıyla silindi." };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Bilinmeyen bir hata oluştu." };
  }
}
