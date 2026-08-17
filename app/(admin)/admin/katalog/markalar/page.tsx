import { BrandService } from "@/domain/catalog/brand.service";
import { BrandForm } from "@/components/admin/catalog/brand-form";
import { BrandDeleteButton } from "@/components/admin/catalog/brand-delete-button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function BrandsPage() {
  const brands = await BrandService.getBrands();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Markalar</h2>
          <p className="text-[var(--color-text-secondary)]">Katalogdaki ürün markalarını yönetin.</p>
        </div>
        <BrandForm />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-[var(--color-charcoal-500)] uppercase bg-[var(--color-charcoal-50)] border-b border-[var(--color-charcoal-200)]">
                <tr>
                  <th className="px-6 py-3">Marka Adı</th>
                  <th className="px-6 py-3">Slug</th>
                  <th className="px-6 py-3">Durum</th>
                  <th className="px-6 py-3 text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {brands.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-[var(--color-text-secondary)]">
                      Henüz marka eklenmemiş.
                    </td>
                  </tr>
                ) : (
                  brands.map((brand) => (
                    <tr key={brand.id} className="border-b border-[var(--color-charcoal-100)] hover:bg-gray-50/50">
                      <td className="px-6 py-4 font-medium text-[var(--color-charcoal-900)]">
                        {brand.name}
                      </td>
                      <td className="px-6 py-4 text-[var(--color-text-secondary)]">
                        {brand.slug}
                      </td>
                      <td className="px-6 py-4">
                        {brand.isActive ? (
                          <Badge variant="default" className="bg-green-600 hover:bg-green-700 text-white">Aktif</Badge>
                        ) : (
                          <Badge variant="outline" className="text-gray-500">Pasif</Badge>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <BrandDeleteButton id={brand.id} brandName={brand.name} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
