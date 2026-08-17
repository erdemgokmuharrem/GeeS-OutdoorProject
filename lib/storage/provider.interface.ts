export interface StorageProvider {
  /**
   * İstemcinin doğrudan yükleme yapabilmesi için gerekli imza veya URL'yi döndürür.
   */
  getUploadSignature(productId: string): Promise<{
    url?: string; // İsteğe bağlı (örn: S3 presigned url)
    timestamp: number;
    signature: string;
    folder: string;
    apiKey?: string;
    cloudName?: string;
  }>;

  /**
   * Sağlayıcıdaki fiziksel dosyayı siler
   * @param providerAssetId Sağlayıcının verdiği eşsiz ID (örn: public_id)
   */
  deleteFile(providerAssetId: string): Promise<void>;

  /**
   * DB'de tutulan providerAssetId'den tam public URL üretir
   * Cloudinary'de genellikle secure_url saklanabilir ancak bağımsızlık için public_id'den de üretilebilir.
   */
  /**
   * Yüklenen dosyanın sağlayıcıda gerçekten var olduğunu ve özelliklerini doğrular.
   */
  verifyAsset?(providerAssetId: string): Promise<{
    bytes: number;
    format: string;
    width?: number;
    height?: number;
    folder?: string;
  }>;
}
