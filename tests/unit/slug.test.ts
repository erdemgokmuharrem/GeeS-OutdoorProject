// tests/unit/slug.test.ts
import { describe, it, expect } from "vitest";
import { generateSlug, generateUniqueSlug } from "@/lib/utils/slug";

describe("generateSlug", () => {
  it("Türkçe karakterleri dönüştürür", () => {
    expect(generateSlug("Kamp Çadırı")).toBe("kamp-cadiri");
    expect(generateSlug("Dağcılık Ekipmanı")).toBe("dagcilik-ekipmani");
    expect(generateSlug("Şişme Yatak")).toBe("sisme-yatak");
    expect(generateSlug("Trekking Yürüyüşü")).toBe("trekking-yuruyusu");
  });

  it("özel karakterleri tire ile değiştirir", () => {
    expect(generateSlug("Kamp (3 Kişilik)")).toBe("kamp-3-kisilik");
    expect(generateSlug("Ürün & Özellikleri")).toBe("urun-ozellikleri");
  });

  it("büyük harfleri küçülte dönüştürür", () => {
    expect(generateSlug("KAMP ÇADIRI")).toBe("kamp-cadiri");
  });

  it("birden fazla boşluk/tire normalize edilir", () => {
    expect(generateSlug("kamp   cadiri")).toBe("kamp-cadiri");
    expect(generateSlug("--kamp-cadiri--")).toBe("kamp-cadiri");
  });

  it("sadece rakam ve harf kalır", () => {
    expect(generateSlug("ABC-123")).toBe("abc-123");
  });
});

describe("generateUniqueSlug", () => {
  it("suffix ekler", () => {
    const slug = generateUniqueSlug("Kamp Çadırı", "abc1");
    expect(slug).toBe("kamp-cadiri-abc1");
  });

  it("suffix olmadan rastgele ek üretir", () => {
    const slug = generateUniqueSlug("Test Ürünü");
    expect(slug).toMatch(/^test-urunu-[a-z0-9]{4}$/);
  });
});
