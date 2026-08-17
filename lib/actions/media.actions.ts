"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { MediaService } from "@/domain/catalog/media.service";
import { storageProvider } from "@/lib/storage/cloudinary.provider";
import { z } from "zod";

/**
 * İstemcinin doğrudan Cloudinary'ye yükleme yapabilmesi için imza üretir.
 */
export async function getCloudinarySignatureAction(productId: string) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    const signatureData = await storageProvider.getUploadSignature(productId);
    return { 
      success: true, 
      data: signatureData
    };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Bilinmeyen bir hata oluştu." };
  }
}

/**
 * Yükleme başarıyla tamamlandıktan sonra veritabanına kayıt atar.
 */
export async function saveMediaRecordAction(data: {
  productId: string;
  public_id: string;
  original_filename: string;
  format: string;
  bytes: number;
  width?: number;
  height?: number;
  resource_type: string;
}) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  // Güvenlik kontrolleri
  if (!["jpg", "jpeg", "png", "webp"].includes(data.format.toLowerCase())) {
    return { success: false, error: "Sadece JPEG, PNG ve WebP desteklenmektedir." };
  }
  
  if (data.bytes > 10 * 1024 * 1024) {
    return { success: false, error: "Dosya boyutu 10MB sınırını aşamaz." };
  }

  try {
    // Cloudinary tarafında dosyanın varlığını ve özelliklerini doğrula
    if (!storageProvider.verifyAsset) {
      return { success: false, error: "Sunucu yapılandırma hatası: verifyAsset desteklenmiyor." };
    }
    const verifiedAsset = await storageProvider.verifyAsset(data.public_id);
    
    if (!verifiedAsset || verifiedAsset.bytes !== data.bytes) {
      return { success: false, error: "Güvenlik doğrulaması başarısız: Dosya boyutları uyuşmuyor." };
    }
    
    if (verifiedAsset.folder !== `outdoor-store/products/${data.productId}`) {
      return { success: false, error: "Güvenlik doğrulaması başarısız: Klasör uyuşmuyor." };
    }

    await MediaService.createMedia({
      productId: data.productId,
      providerAssetId: data.public_id,
      originalFileName: data.original_filename,
      mimeType: `image/${verifiedAsset.format}`,
      sizeBytes: verifiedAsset.bytes,
      width: verifiedAsset.width,
      height: verifiedAsset.height,
    }, session);
    
    revalidatePath(`/admin/katalog/urunler/${data.productId}`);
    return { success: true, message: "Görsel başarıyla kaydedildi." };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Bilinmeyen bir hata oluştu." };
  }
}

/**
 * Görseli veritabanından ve R2'den siler.
 */
export async function deleteMediaAction(id: string, productId: string) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    await MediaService.deleteMedia(id, session);
    revalidatePath(`/admin/katalog/urunler/${productId}`);
    return { success: true, message: "Görsel silindi." };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Bilinmeyen bir hata oluştu." };
  }
}
