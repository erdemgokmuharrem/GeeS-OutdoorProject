// lib/storage/local-disk.adapter.ts
// Geliştirme ortamı için yerel disk depolama.
// Dosyaları public/uploads/ altına yazar.
// ÜRETİMDE KULLANILMAZ — S3 adapter kullanın.

import fs from "fs/promises";
import path from "path";
import type { StorageProvider, UploadOptions, UploadResult, SignedUrlOptions } from "./types";
import { env } from "@/lib/env";

export class LocalDiskStorageAdapter implements StorageProvider {
  private readonly basePath: string;
  private readonly baseUrl: string;

  constructor() {
    this.basePath = env.STORAGE_LOCAL_BASE_PATH;
    this.baseUrl = env.STORAGE_LOCAL_BASE_URL;
  }

  async upload(data: Buffer, options: UploadOptions): Promise<UploadResult> {
    const filePath = path.join(this.basePath, options.key);
    const dir = path.dirname(filePath);

    // Dizini oluştur (yoksa)
    await fs.mkdir(dir, { recursive: true });

    // Dosyayı yaz
    await fs.writeFile(filePath, data);

    return {
      key: options.key,
      url: this.getPublicUrl(options.key),
      size: data.length,
      contentType: options.contentType,
    };
  }

  async delete(key: string): Promise<void> {
    const filePath = path.join(this.basePath, key);
    try {
      await fs.unlink(filePath);
    } catch (err) {
      // Dosya yoksa hata verme
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
        throw err;
      }
    }
  }

  async deleteMany(keys: string[]): Promise<void> {
    await Promise.all(keys.map((key) => this.delete(key)));
  }

  async getSignedUrl(key: string, _options: SignedUrlOptions): Promise<string> {
    // Yerel disk'te imzalı URL yok — sadece public URL döndür
    return this.getPublicUrl(key);
  }

  getPublicUrl(key: string): string {
    return `${this.baseUrl}/${key}`;
  }

  async exists(key: string): Promise<boolean> {
    const filePath = path.join(this.basePath, key);
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }
}
