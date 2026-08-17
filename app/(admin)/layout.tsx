// app/(admin)/layout.tsx
// Admin panel layout — Faz 2'de auth guard eklenecek.
// Şimdilik iskelet — sidebar, header ve içerik alanı.

import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    template: "%s | Yönetim Paneli",
    default: "Yönetim Paneli",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin-layout flex min-h-screen">
      {/* Sidebar — Faz 2'de tam menü eklenecek */}
      <aside
        className="hidden w-64 shrink-0 flex-col border-r border-[var(--color-charcoal-200)] bg-white lg:flex"
        aria-label="Yönetim menüsü"
      >
        {/* Logo / Marka */}
        <div className="flex h-16 items-center gap-2 border-b border-[var(--color-charcoal-200)] px-6">
          <span className="font-display text-lg font-bold text-[var(--color-forest-700)]">
            🏔 Admin Panel
          </span>
        </div>

        {/* Navigasyon */}
        <nav className="flex-1 space-y-1 p-4">
          {[
            { href: "/admin", label: "Gösterge Paneli", icon: "📊" },
            { href: "/admin/products", label: "Ürünler", icon: "📦" },
            { href: "/admin/categories", label: "Kategoriler", icon: "📁" },
            { href: "/admin/brands", label: "Markalar", icon: "🏷️" },
            { href: "/admin/orders", label: "Siparişler", icon: "🛒" },
            { href: "/admin/customers", label: "Müşteriler", icon: "👥" },
            { href: "/admin/content", label: "İçerik", icon: "📝" },
            { href: "/admin/xml-import", label: "XML İçe Aktar", icon: "📥" },
            { href: "/admin/xml-export", label: "XML Dışa Aktar", icon: "📤" },
            { href: "/admin/settings", label: "Ayarlar", icon: "⚙️" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[var(--color-charcoal-600)] transition-colors hover:bg-[var(--color-forest-50)] hover:text-[var(--color-forest-700)] focus-visible:outline-2"
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </a>
          ))}
        </nav>

        {/* Kullanıcı bilgisi — Faz 2'de Auth.js session'dan dolacak */}
        <div className="border-t border-[var(--color-charcoal-200)] p-4">
          <div className="flex items-center gap-3 rounded-lg px-3 py-2">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-forest-600)] text-sm font-bold text-white"
              aria-hidden="true"
            >
              A
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[var(--color-charcoal-800)]">
                Admin
              </p>
              <p className="truncate text-xs text-[var(--color-text-muted)]">
                admin@example.com
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Ana içerik */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Üst bar */}
        <header className="flex h-16 items-center border-b border-[var(--color-charcoal-200)] bg-white px-6">
          <h1 className="text-lg font-semibold text-[var(--color-charcoal-800)]">
            Yönetim Paneli
          </h1>
          {/* TODO: Bildirimler, arama, kullanıcı menüsü — Faz 2'de */}
        </header>

        {/* Sayfa içeriği */}
        <main id="main-content" className="flex-1 overflow-auto p-6" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
