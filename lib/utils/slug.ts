// lib/utils/slug.ts
// Slug üretme yardımcısı — Türkçe karakter desteğiyle.

/**
 * Türkçe karakterleri ve özel karakterleri normalize ederek URL-safe slug üretir.
 * Örn: "Kamp Çadırı (3 Kişilik)" → "kamp-cadiri-3-kisilik"
 */
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    // Türkçe karakter dönüşümleri
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    // Diğer özel karakterler → ASCII
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    // Alfanümerik olmayan karakterleri tire ile değiştir
    .replace(/[^a-z0-9]+/g, "-")
    // Başlangıç/bitiş tirelerini temizle
    .replace(/^-+|-+$/g, "")
    // Birden fazla tireyi tek tireye indir
    .replace(/-{2,}/g, "-");
}

/**
 * Slug çakışmasını önlemek için sonuna rastgele suffix ekler.
 * Örn: "kamp-cadiri" → "kamp-cadiri-a3b7"
 */
export function generateUniqueSlug(text: string, suffix?: string): string {
  const base = generateSlug(text);
  const uniqueSuffix = suffix ?? Math.random().toString(36).slice(2, 6);
  return `${base}-${uniqueSuffix}`;
}
