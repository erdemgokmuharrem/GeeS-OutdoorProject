// app/(store)/layout.tsx
// Storefront layout — ortak header, footer ve navigasyon içerir.

import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  // Storefront sayfaları için varsayılan metadata root layout'tan miras alır
};

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* TODO: Header component — Faz 4'te uygulanacak */}
      <header className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-display text-xl font-bold text-[var(--color-forest-700)]">
              {/* Marka adı — DECISIONS_REQUIRED.md §1.1 */}
              🏔 Outdoor Store
            </span>
          </div>
          <nav aria-label="Ana navigasyon">
            {/* TODO: Dinamik menü — Faz 4'te */}
          </nav>
        </div>
      </header>

      <main id="main-content" className="flex-1" tabIndex={-1}>
        {children}
      </main>

      {/* TODO: Footer component — Faz 4'te uygulanacak */}
      <footer className="border-t bg-[var(--color-charcoal-900)] py-12 text-[var(--color-charcoal-300)]">
        <div className="container text-center text-sm">
          <p>
            &copy; {new Date().getFullYear()}{" "}
            {/* Marka adı — DECISIONS_REQUIRED.md §1.1 */}
            Outdoor Store. Tüm hakları saklıdır.
          </p>
        </div>
      </footer>
    </div>
  );
}
