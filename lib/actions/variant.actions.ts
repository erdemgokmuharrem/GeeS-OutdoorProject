"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { VariantService } from "@/domain/catalog/variant.service";
import { ProductVariantCreateSchema } from "@/domain/catalog/schemas/variant.schema";
import { z } from "zod";

export async function createVariantAction(prevState: any, formData: FormData) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    const rawData = {
      productId: formData.get("productId") as string,
      name: formData.get("name") as string,
      sku: formData.get("sku") as string,
      barcode: (formData.get("barcode") as string) || undefined,
      isActive: formData.get("isActive") === "on",
      sortOrder: Number(formData.get("sortOrder")) || 0,
      price: formData.get("price") ? Number(formData.get("price")) : undefined,
      comparePrice: formData.get("comparePrice") ? Number(formData.get("comparePrice")) : undefined,
      stockQuantity: Number(formData.get("stockQuantity")) || 0,
      weightGrams: formData.get("weightGrams") ? Number(formData.get("weightGrams")) : undefined,
      options: JSON.parse((formData.get("options") as string) || "{}"),
      imageUrl: (formData.get("imageUrl") as string) || undefined,
    };

    const validatedData = ProductVariantCreateSchema.parse(rawData);
    await VariantService.createVariant(validatedData, session);
    
    revalidatePath(`/admin/katalog/urunler/${validatedData.productId}`);
    return { success: true, message: "Varyant başarıyla eklendi." };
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

export async function deleteVariantAction(id: string, productId: string) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    await VariantService.deleteVariant(id, session);
    revalidatePath(`/admin/katalog/urunler/${productId}`);
    return { success: true, message: "Varyant başarıyla silindi." };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Bilinmeyen bir hata oluştu." };
  }
}
