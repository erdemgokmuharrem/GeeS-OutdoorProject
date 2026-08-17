import { auth, signOut } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  // Middleware zaten koruyor ancak double-check server component'te güvenlidir.
  if (!session?.user) {
    redirect("/giris-yap");
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Admin Header */}
      <header className="flex h-16 items-center justify-between border-b border-[var(--color-charcoal-200)] bg-white px-6">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-[var(--color-forest-700)]">
            Outdoor Store <span className="text-[var(--color-charcoal-500)] font-normal text-sm">Yönetim Paneli</span>
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm">
            <p className="font-medium">{session.user.name}</p>
            <p className="text-xs text-[var(--color-text-secondary)]">{session.user.email}</p>
          </div>
          <form
            action={async () => {
              "use server";
              await signOut();
            }}
          >
            <Button variant="outline" size="sm" type="submit">
              Çıkış Yap
            </Button>
          </form>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-64 border-r border-[var(--color-charcoal-200)] bg-gray-50/50 p-4">
          <nav className="space-y-1">
            <a
              href="/admin"
              className="block rounded-md px-3 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-charcoal-100)] hover:text-[var(--color-charcoal-900)]"
            >
              Dashboard
            </a>
            
            <div className="pt-4 pb-1">
              <p className="px-3 text-xs font-semibold text-[var(--color-charcoal-500)] uppercase tracking-wider">
                Katalog Yönetimi
              </p>
            </div>
            <a
              href="/admin/katalog/urunler"
              className="block rounded-md px-3 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-charcoal-100)] hover:text-[var(--color-charcoal-900)]"
            >
              Ürünler
            </a>
            <a
              href="/admin/katalog/kategoriler"
              className="block rounded-md px-3 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-charcoal-100)] hover:text-[var(--color-charcoal-900)]"
            >
              Kategoriler
            </a>
            <a
              href="/admin/katalog/markalar"
              className="block rounded-md px-3 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-charcoal-100)] hover:text-[var(--color-charcoal-900)]"
            >
              Markalar
            </a>
            <a
              href="/admin/katalog/ozellikler"
              className="block rounded-md px-3 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-charcoal-100)] hover:text-[var(--color-charcoal-900)]"
            >
              Özellik Tanımları
            </a>

            <div className="pt-4 pb-1">
              <p className="px-3 text-xs font-semibold text-[var(--color-charcoal-500)] uppercase tracking-wider">
                Sistem
              </p>
            </div>
            <a
              href="/admin/denetim-kayitlari"
              className="block rounded-md px-3 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-charcoal-100)] hover:text-[var(--color-charcoal-900)]"
            >
              Denetim Kayıtları
            </a>
          </nav>
        </aside>

        {/* Page Content */}
        <main className="flex-1 p-6 bg-white">
          {children}
        </main>
      </div>
    </div>
  );
}
