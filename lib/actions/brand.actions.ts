"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { BrandService } from "@/domain/catalog/brand.service";
import { BrandCreateSchema, BrandUpdateSchema } from "@/domain/catalog/schemas/brand.schema";
import { z } from "zod";

export async function createBrandAction(prevState: any, formData: FormData) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    const rawData = {
      name: formData.get("name") as string,
      slug: (formData.get("slug") as string) || undefined,
      description: (formData.get("description") as string) || undefined,
      logoUrl: (formData.get("logoUrl") as string) || undefined,
      isActive: formData.get("isActive") === "on",
    };

    const validatedData = BrandCreateSchema.parse(rawData);
    await BrandService.createBrand(validatedData, session);
    
    revalidatePath("/admin/katalog/markalar");
    return { success: true, message: "Marka başarıyla oluşturuldu." };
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

export async function deleteBrandAction(id: string) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    await BrandService.deleteBrand(id, session);
    revalidatePath("/admin/katalog/markalar");
    return { success: true, message: "Marka başarıyla silindi." };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Bilinmeyen bir hata oluştu." };
  }
}
