"use client";

import { useState } from "react";
import { getCloudinarySignatureAction, saveMediaRecordAction, deleteMediaAction } from "@/lib/actions/media.actions";
import { Button } from "@/components/ui/button";

export function ProductMediaManager({ 
  productId,
  existingMedia
}: { 
  productId: string;
  existingMedia: { id: string; url: string; originalFileName: string; isPrimary: boolean }[];
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadError("");

    for (let i = 0; i < files.length; i++) {
      const file = files.item(i);
      if (!file) continue;
      if (file.size > 10 * 1024 * 1024) {
        setUploadError(`${file.name} boyutu 10MB'dan büyük olamaz.`);
        continue;
      }

      try {
        // 1. İmza al
        const signatureResult = await getCloudinarySignatureAction(productId);
        if (!signatureResult.success || !signatureResult.data) {
          throw new Error(signatureResult.error || "İmza alınamadı.");
        }

        const { timestamp, signature, folder, public_id, apiKey, cloudName } = signatureResult.data;

        // 2. Doğrudan Cloudinary'ye yükle (Browser -> Cloudinary)
        const formData = new FormData();
        formData.append("file", file);
        formData.append("api_key", apiKey!);
        formData.append("timestamp", timestamp.toString());
        formData.append("signature", signature);
        formData.append("folder", folder);
        formData.append("public_id", public_id);

        const uploadResponse = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
          method: "POST",
          body: formData,
        });

        if (!uploadResponse.ok) {
          throw new Error("Görsel Cloudinary'ye yüklenemedi.");
        }

        const cloudinaryData = await uploadResponse.json();

        // 3. Veritabanına kaydet
        const saveResult = await saveMediaRecordAction({
          productId,
          public_id: cloudinaryData.public_id,
          original_filename: file.name,
          format: cloudinaryData.format,
          bytes: cloudinaryData.bytes,
          width: cloudinaryData.width,
          height: cloudinaryData.height,
          resource_type: cloudinaryData.resource_type,
        });

        if (!saveResult.success) {
          throw new Error(saveResult.error || "Görsel veritabanına kaydedilemedi.");
        }

      } catch (error: any) {
        setUploadError(error.message);
        break; 
      }
    }

    setIsUploading(false);
    e.target.value = "";
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`'${name}' görselini silmek istediğinize emin misiniz?`)) {
      const result = await deleteMediaAction(id, productId);
      if (!result.success) {
        alert(result.error);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-[var(--color-charcoal-900)]">Ürün Görselleri</h3>
        <div>
          <label className="cursor-pointer bg-[var(--color-charcoal-900)] text-white px-4 py-2 rounded-md hover:bg-gray-800 text-sm font-medium">
            {isUploading ? "Yükleniyor..." : "Görsel Seç"}
            <input
              type="file"
              multiple
              accept="image/jpeg, image/png, image/webp"
              className="hidden"
              onChange={handleFileChange}
              disabled={isUploading}
            />
          </label>
        </div>
      </div>

      {uploadError && (
        <div className="p-3 bg-red-50 text-red-600 rounded-md text-sm">
          {uploadError}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {existingMedia.map((media) => (
          <div key={media.id} className="relative group border border-[var(--color-charcoal-200)] rounded-md overflow-hidden bg-gray-50 aspect-square">
            <img 
              src={media.url} 
              alt={media.originalFileName} 
              className="w-full h-full object-cover"
            />
            {media.isPrimary && (
              <div className="absolute top-2 left-2 bg-[var(--color-forest-600)] text-white text-xs px-2 py-1 rounded">
                Ana Görsel
              </div>
            )}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <Button 
                variant="danger" 
                size="sm" 
                onClick={() => handleDelete(media.id, media.originalFileName)}
              >
                Sil
              </Button>
            </div>
          </div>
        ))}

        {existingMedia.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-500 border-2 border-dashed border-gray-300 rounded-md">
            Henüz görsel eklenmemiş. Seç butonunu kullanarak görsel yükleyebilirsiniz.
          </div>
        )}
      </div>
    </div>
  );
}
