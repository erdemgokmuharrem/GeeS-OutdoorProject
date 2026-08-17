import crypto from "crypto";
import { v2 as cloudinary } from "cloudinary";
import type { StorageProvider } from "./provider.interface";
import { env } from "@/lib/env";

// Cloudinary yapılandırması
if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
}

export class CloudinaryStorageProvider implements StorageProvider {
  async getUploadSignature(productId: string) {
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
      throw new Error("Cloudinary yapılandırması eksik.");
    }

    const timestamp = Math.round(new Date().getTime() / 1000);
    const folder = `outdoor-store/products/${productId}`;

    // Yalnızca Cloudinary'ye gönderilecek parametreler imzalanmalıdır
    const public_id = crypto.randomUUID();
    const paramsToSign = {
      timestamp,
      folder,
      public_id,
    };

    const signature = cloudinary.utils.api_sign_request(paramsToSign, env.CLOUDINARY_API_SECRET);

    return {
      timestamp,
      signature,
      folder,
      public_id,
      apiKey: env.CLOUDINARY_API_KEY,
      cloudName: env.CLOUDINARY_CLOUD_NAME,
    };
  }

  async deleteFile(providerAssetId: string): Promise<void> {
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
      throw new Error("Cloudinary yapılandırması eksik.");
    }

    try {
      await cloudinary.uploader.destroy(providerAssetId);
    } catch (error) {
      console.error(`Cloudinary silme hatası (${providerAssetId}):`, error);
      throw new Error("Görsel Cloudinary'den silinemedi.");
    }
  }

  async verifyAsset(providerAssetId: string) {
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
      throw new Error("Cloudinary yapılandırması eksik.");
    }
    try {
      const resource = await cloudinary.api.resource(providerAssetId);
      return {
        bytes: resource.bytes,
        format: resource.format,
        width: resource.width,
        height: resource.height,
        folder: resource.folder
      };
    } catch (error) {
      throw new Error("Cloudinary'den dosya doğrulanamadı.");
    }
  }

  getPublicUrl(providerAssetId: string): string {
    if (!env.CLOUDINARY_CLOUD_NAME) {
      return "";
    }
    // Güvenli public url üretimi (Cloudinary'nin fetch API'si de kullanılabilir ama doğrudan URL dönmek daha hızlı)
    return `https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/image/upload/${providerAssetId}`;
  }
}

// Global provider olarak dışa aktar
export const storageProvider = new CloudinaryStorageProvider();
