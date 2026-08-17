// lib/utils/money.ts
// Para birimi yardımcı fonksiyonları.
// KURAL: Veritabanında minor unit (kuruş) olarak sakla; UI'da Decimal göster.
// ASLA floating point kullanma para hesapları için.

/**
 * Minor unit (kuruş) → Decimal string (TRY)
 * Örn: 14990 → "149.90"
 */
export function minorToDecimalString(
  minorUnit: number,
  decimalPlaces: number = 2
): string {
  const divisor = Math.pow(10, decimalPlaces);
  // Tofix ile yuvarlama — locale sızması önlenir
  return (minorUnit / divisor).toFixed(decimalPlaces);
}

/**
 * Decimal string → Minor unit (kuruş)
 * Örn: "149.90" → 14990
 * Örn: 149.90 → 14990
 */
export function decimalToMinorUnit(
  amount: number | string,
  decimalPlaces: number = 2
): number {
  const multiplier = Math.pow(10, decimalPlaces);
  const parsed = typeof amount === "string" ? parseFloat(amount) : amount;

  if (isNaN(parsed)) {
    throw new Error(`Geçersiz para miktarı: ${amount}`);
  }

  // Math.round ile kuruş hesabı — floating point hatasını önler
  return Math.round(parsed * multiplier);
}

/**
 * Minor unit → Formatlanmış para birimi string (Türkçe locale)
 * Örn: 14990 → "₺149,90"
 */
export function formatPrice(
  minorUnit: number,
  currency: string = "TRY",
  locale: string = "tr-TR"
): string {
  const amount = minorUnit / 100;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * İki minor unit değeri topla
 */
export function addMinorUnit(a: number, b: number): number {
  return a + b;
}

/**
 * Minor unit'e yüzde indirim uygula
 * Örn: 14990 * 0.10 → 1499 (kuruşa yuvarlama)
 */
export function applyPercentageDiscount(
  priceMinorUnit: number,
  percentage: number // 0-100 arası
): number {
  if (percentage < 0 || percentage > 100) {
    throw new Error(`Geçersiz indirim yüzdesi: ${percentage}`);
  }
  const discount = Math.round((priceMinorUnit * percentage) / 100);
  return priceMinorUnit - discount;
}

/**
 * Vergi dahil fiyattan KDV tutarını hesapla
 * Örn: 14990, %20 KDV → 2498 (kuruş)
 */
export function calculateTaxFromInclusive(
  priceIncludingTax: number,
  taxRate: number // 0-1 arası, örn: 0.20 = %20
): number {
  return Math.round(priceIncludingTax - priceIncludingTax / (1 + taxRate));
}

/**
 * Vergi hariç fiyata KDV ekle
 */
export function addTax(priceExcludingTax: number, taxRate: number): number {
  return Math.round(priceExcludingTax * (1 + taxRate));
}

/**
 * XML veya harici kaynak için güvenli sayı parse
 * Locale bağımsız: "1.499,90" veya "1499.90" → 149990
 */
export function parseExternalPrice(raw: string): number {
  if (!raw || raw.trim() === "") {
    throw new Error("Boş fiyat değeri");
  }

  // Binlik ayırıcıyı temizle (nokta veya virgül)
  let cleaned = raw.trim();

  // "1.499,90" formatı (TR) — nokta binlik, virgül ondalık
  if (/^\d{1,3}(\.\d{3})*,\d{2}$/.test(cleaned)) {
    cleaned = cleaned.replace(/\./g, "").replace(",", ".");
  }
  // "1,499.90" formatı (US) — virgül binlik, nokta ondalık
  else if (/^\d{1,3}(,\d{3})*\.\d{2}$/.test(cleaned)) {
    cleaned = cleaned.replace(/,/g, "");
  }
  // "1499,90" formatı — sadece ondalık virgül
  else if (/^\d+,\d{1,2}$/.test(cleaned)) {
    cleaned = cleaned.replace(",", ".");
  }
  // "1499.90" formatı — standart
  // cleaned değişmez

  const parsed = parseFloat(cleaned);
  if (isNaN(parsed) || parsed < 0) {
    throw new Error(`Geçersiz fiyat formatı: "${raw}"`);
  }

  return decimalToMinorUnit(parsed);
}
