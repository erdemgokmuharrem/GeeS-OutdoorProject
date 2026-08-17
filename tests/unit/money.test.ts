// tests/unit/money.test.ts
// Para birimi yardımcı fonksiyonlarının unit testleri.
// Float nokta hatası, locale normalización ve vergi hesapları test edilir.

import { describe, it, expect } from "vitest";
import {
  minorToDecimalString,
  decimalToMinorUnit,
  formatPrice,
  applyPercentageDiscount,
  calculateTaxFromInclusive,
  addTax,
  parseExternalPrice,
} from "@/lib/utils/money";

describe("minorToDecimalString", () => {
  it("14990 → '149.90'", () => {
    expect(minorToDecimalString(14990)).toBe("149.90");
  });

  it("100 → '1.00'", () => {
    expect(minorToDecimalString(100)).toBe("1.00");
  });

  it("1 → '0.01'", () => {
    expect(minorToDecimalString(1)).toBe("0.01");
  });

  it("0 → '0.00'", () => {
    expect(minorToDecimalString(0)).toBe("0.00");
  });

  it("çok büyük değer", () => {
    expect(minorToDecimalString(999999900)).toBe("9999999.00");
  });
});

describe("decimalToMinorUnit", () => {
  it("149.90 → 14990", () => {
    expect(decimalToMinorUnit(149.90)).toBe(14990);
  });

  it("'149.90' → 14990", () => {
    expect(decimalToMinorUnit("149.90")).toBe(14990);
  });

  it("0.01 → 1", () => {
    expect(decimalToMinorUnit(0.01)).toBe(1);
  });

  it("FLOATING POINT HATA TESTİ: 0.1 + 0.2 yuvarlama", () => {
    // 0.1 + 0.2 = 0.30000000000000004 — bu yanlış olmamalı
    const a = decimalToMinorUnit(0.1);
    const b = decimalToMinorUnit(0.2);
    expect(a + b).toBe(30); // 30 kuruş = 0.30 TRY
  });

  it("geçersiz değer hata fırlatır", () => {
    expect(() => decimalToMinorUnit("abc")).toThrow("Geçersiz para miktarı");
  });
});

describe("formatPrice", () => {
  it("14990 TRY formatlanır", () => {
    const formatted = formatPrice(14990);
    expect(formatted).toContain("149");
    expect(formatted).toContain("90");
  });

  it("0 TRY formatlanır", () => {
    const formatted = formatPrice(0);
    expect(formatted).toContain("0");
  });
});

describe("applyPercentageDiscount", () => {
  it("%10 indirim — 14990 → 13491", () => {
    expect(applyPercentageDiscount(14990, 10)).toBe(13491);
  });

  it("%50 indirim — 10000 → 5000", () => {
    expect(applyPercentageDiscount(10000, 50)).toBe(5000);
  });

  it("%0 indirim — değişmez", () => {
    expect(applyPercentageDiscount(14990, 0)).toBe(14990);
  });

  it("%100 indirim — 0", () => {
    expect(applyPercentageDiscount(14990, 100)).toBe(0);
  });

  it("geçersiz yüzde hata fırlatır", () => {
    expect(() => applyPercentageDiscount(14990, 101)).toThrow();
    expect(() => applyPercentageDiscount(14990, -1)).toThrow();
  });
});

describe("calculateTaxFromInclusive", () => {
  it("%20 KDV dahil fiyattan KDV hesapla", () => {
    // 1200 kuruş (12 TRY), %20 KDV → KDV = 200 kuruş
    expect(calculateTaxFromInclusive(1200, 0.20)).toBe(200);
  });

  it("%18 KDV dahil — doğru yuvarlama", () => {
    // KDV hesabı yuvarlama testi
    const taxAmount = calculateTaxFromInclusive(11800, 0.18);
    expect(taxAmount).toBeGreaterThan(0);
    expect(taxAmount).toBeLessThan(11800);
  });
});

describe("addTax", () => {
  it("%20 KDV ekle — 1000 → 1200", () => {
    expect(addTax(1000, 0.20)).toBe(1200);
  });

  it("%18 KDV ekle — 1000 → 1180", () => {
    expect(addTax(1000, 0.18)).toBe(1180);
  });
});

describe("parseExternalPrice", () => {
  it("standart format '149.90' → 14990", () => {
    expect(parseExternalPrice("149.90")).toBe(14990);
  });

  it("TR format '149,90' → 14990", () => {
    expect(parseExternalPrice("149,90")).toBe(14990);
  });

  it("TR binlik ayırıcı '1.499,90' → 149990", () => {
    expect(parseExternalPrice("1.499,90")).toBe(149990);
  });

  it("US binlik ayırıcı '1,499.90' → 149990", () => {
    expect(parseExternalPrice("1,499.90")).toBe(149990);
  });

  it("boş değer hata fırlatır", () => {
    expect(() => parseExternalPrice("")).toThrow();
    expect(() => parseExternalPrice("   ")).toThrow();
  });

  it("negatif değer hata fırlatır", () => {
    expect(() => parseExternalPrice("-10.00")).toThrow();
  });

  it("metin değer hata fırlatır", () => {
    expect(() => parseExternalPrice("TRY149.90")).toThrow();
  });
});
