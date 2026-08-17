import { storageProvider } from "./cloudinary.provider";
import type { StorageProvider } from "./provider.interface";

export function getStorageProvider(): StorageProvider {
  return storageProvider;
}

export type { StorageProvider };
