// lib/storage/types.ts
// StorageProvider adapter arayüzü.
// Tüm depolama implementasyonları bu interface'i uygulamalıdır.

export interface UploadOptions {
  /** MIME type (image/jpeg, image/png vb.) */
  contentType: string;
  /** Dosya uzantısı olmadan benzersiz anahtar/yol */
  key: string;
  /** Public mi yoksa private mi */
  access?: "public" | "private";
  /** Metadata */
  metadata?: Record<string, string>;
}

export interface UploadResult {
  /** Object storage'daki key */
  key: string;
  /** Public URL (public ise) */
  url: string;
  /** Bayt cinsinden boyut */
  size: number;
  /** Content type */
  contentType: string;
}

export interface SignedUrlOptions {
  /** URL geçerlilik süresi (saniye) */
  expiresIn: number;
}

export interface StorageProvider {
  /**
   * Buffer veya stream yükle
   */
  upload(data: Buffer, options: UploadOptions): Promise<UploadResult>;

  /**
   * Dosyayı sil
   */
  delete(key: string): Promise<void>;

  /**
   * Birden fazla dosyayı sil
   */
  deleteMany(keys: string[]): Promise<void>;

  /**
   * İmzalı indirme URL'si üret (private dosyalar için)
   */
  getSignedUrl(key: string, options: SignedUrlOptions): Promise<string>;

  /**
   * Public URL döndür
   */
  getPublicUrl(key: string): string;

  /**
   * Dosya var mı kontrol et
   */
  exists(key: string): Promise<boolean>;
}
