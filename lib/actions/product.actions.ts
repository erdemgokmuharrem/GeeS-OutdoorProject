"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { ProductService } from "@/domain/catalog/product.service";
import { ProductCreateSchema } from "@/domain/catalog/schemas/product.schema";
import { z } from "zod";

export async function createProductAction(prevState: any, formData: FormData) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    const brandIdStr = formData.get("brandId") as string;
    const categoryIdStr = formData.get("categoryId") as string;
    
    const rawData = {
      name: formData.get("name") as string,
      slug: (formData.get("slug") as string) || undefined,
      sku: (formData.get("sku") as string) || undefined,
      price: formData.get("price") ? Number(formData.get("price")) : undefined,
      stockQuantity: Number(formData.get("stockQuantity")) || 0,
      status: formData.get("status") as any,
      brandId: brandIdStr && brandIdStr !== "null" ? brandIdStr : undefined,
      categoryId: categoryIdStr && categoryIdStr !== "null" ? categoryIdStr : undefined,
    };

    const validatedData = ProductCreateSchema.parse(rawData);
    await ProductService.createProduct(validatedData, session);
    
    revalidatePath("/admin/katalog/urunler");
    return { success: true, message: "Ürün başarıyla oluşturuldu." };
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

export async function archiveProductAction(id: string) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    await ProductService.softDeleteProduct(id, session);
    revalidatePath("/admin/katalog/urunler");
    return { success: true, message: "Ürün başarıyla arşivlendi (Soft Delete)." };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Bilinmeyen bir hata oluştu." };
  }
}
