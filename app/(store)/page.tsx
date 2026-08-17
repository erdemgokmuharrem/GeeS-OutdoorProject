// app/(store)/page.tsx
// Ana sayfa — Faz 4'te tam içerik uygulanacak.
// Şimdilik platform hazır iskelet sayfası gösterir.

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ana Sayfa",
  description:
    "Kamp, trekking, dağcılık ve outdoor ekipmanları için güvenilir alışveriş platformu.",
};

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[var(--color-forest-900)] via-[var(--color-forest-800)] to-[var(--color-charcoal-900)] py-24 lg:py-32">
        <div className="container relative z-10 text-center">
          <span className="mb-4 inline-block rounded-full bg-[var(--color-ember-500)]/20 px-4 py-1 text-sm font-medium text-[var(--color-ember-300)]">
            Platform Hazır ✓
          </span>
          <h1 className="mb-6 text-4xl font-bold text-white lg:text-6xl">
            Outdoor Ekipmanları
            <br />
            <span className="text-[var(--color-ember-400)]">Tek Platformda</span>
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-[var(--color-charcoal-300)]">
            Kamp, trekking, dağcılık ve doğada yaşam için ihtiyacınız olan tüm ekipmanlar.
            Güvenli alışveriş, hızlı teslimat ve uzman destek.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <a
              href="/urunler"
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-ember-500)] px-8 py-3 font-semibold text-white transition-colors hover:bg-[var(--color-ember-600)] focus-visible:outline-2"
            >
              Ürünleri Keşfet
              <span aria-hidden="true">→</span>
            </a>
            <a
              href="/rehber"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-8 py-3 font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2"
            >
              Outdoor Rehberleri
            </a>
          </div>
        </div>

        {/* Dekoratif arka plan deseni */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "radial-gradient(circle at 25% 25%, white 1px, transparent 1px), radial-gradient(circle at 75% 75%, white 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
          aria-hidden="true"
        />
      </section>

      {/* Platform Durumu — Geliştirme Bildirimi */}
      <section className="border-y border-[var(--color-border)] bg-[var(--color-sand-100)] py-12">
        <div className="container text-center">
          <h2 className="mb-4 text-2xl font-bold text-[var(--color-charcoal-800)]">
            Platform Geliştirme Devam Ediyor
          </h2>
          <p className="mx-auto mb-8 max-w-xl text-[var(--color-text-secondary)]">
            Bu sayfa geliştirme sürecindedir. Tam içerik Faz 4 tamamlandığında eklenecektir.
          </p>

          {/* İlerleme çubukları */}
          <div className="mx-auto max-w-2xl space-y-4 text-left">
            {[
              { phase: "Faz 0", label: "Keşif ve Karar Kaydı", done: true },
              { phase: "Faz 1", label: "Proje Temeli ve Tasarım Sistemi", done: true, current: true },
              { phase: "Faz 2", label: "Kimlik, Roller ve Denetim Kaydı", done: false },
              { phase: "Faz 3", label: "Katalog ve Ürün Yönetimi", done: false },
              { phase: "Faz 4", label: "Storefront ve İçerik", done: false },
              { phase: "Faz 5", label: "Sepet, Sipariş ve Müşteri Alanı", done: false },
              { phase: "Faz 6", label: "XML İçe Aktarma", done: false },
              { phase: "Faz 7", label: "XML Dışa Aktarma", done: false },
              { phase: "Faz 8", label: "Kampanya ve Gözlemlenebilirlik", done: false },
              { phase: "Faz 9", label: "Güvenlik ve Yayın Hazırlığı", done: false },
            ].map((item) => (
              <div key={item.phase} className="flex items-center gap-4">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    item.done
                      ? "bg-[var(--color-forest-600)] text-white"
                      : item.current
                        ? "bg-[var(--color-ember-500)] text-white"
                        : "bg-[var(--color-charcoal-200)] text-[var(--color-charcoal-600)]"
                  }`}
                  aria-label={item.done ? "Tamamlandı" : item.current ? "Devam ediyor" : "Bekliyor"}
                >
                  {item.done ? "✓" : item.current ? "→" : "○"}
                </span>
                <div>
                  <span className="font-medium text-[var(--color-charcoal-700)]">{item.phase}</span>
                  <span className="mx-2 text-[var(--color-charcoal-400)]">—</span>
                  <span className="text-[var(--color-text-secondary)]">{item.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Güven unsurları */}
      <section className="py-12">
        <div className="container">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              { icon: "🔒", title: "Güvenli Ödeme", desc: "SSL şifreli ödeme" },
              { icon: "🚚", title: "Hızlı Teslimat", desc: "Kapıya teslim" },
              { icon: "💬", title: "Uzman Destek", desc: "7/24 yardım" },
              { icon: "↩️", title: "Kolay İade", desc: "30 gün iade hakkı" },
            ].map((item) => (
              <div key={item.title} className="text-center">
                <span className="mb-2 block text-3xl" aria-hidden="true">
                  {item.icon}
                </span>
                <h3 className="mb-1 font-semibold text-[var(--color-charcoal-800)]">{item.title}</h3>
                <p className="text-sm text-[var(--color-text-muted)]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
