// lib/utils/cn.ts
// Tailwind sınıf birleştirme yardımcısı.
// clsx + tailwind-merge kombinasyonu: çakışan sınıfları çözer.

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
