import { AttributeService } from "@/domain/catalog/attribute.service";
import { CategoryService } from "@/domain/catalog/category.service";
import { AttributeForm } from "@/components/admin/catalog/attribute-form";
import { AttributeDeleteButton } from "@/components/admin/catalog/attribute-delete-button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AttributesPage() {
  const attributes = await AttributeService.getAttributes();
  const flatCategories = await CategoryService.getCategories();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Özellik Tanımları</h2>
          <p className="text-[var(--color-text-secondary)]">Kategorilere özel veya genel özellikleri yönetin.</p>
        </div>
        <AttributeForm categories={flatCategories} />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-[var(--color-charcoal-500)] uppercase bg-[var(--color-charcoal-50)] border-b border-[var(--color-charcoal-200)]">
                <tr>
                  <th className="px-6 py-3">Özellik Adı</th>
                  <th className="px-6 py-3">Tipi</th>
                  <th className="px-6 py-3">Kategori</th>
                  <th className="px-6 py-3">Özellikler</th>
                  <th className="px-6 py-3 text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {attributes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-[var(--color-text-secondary)]">
                      Henüz özellik tanımlanmamış.
                    </td>
                  </tr>
                ) : (
                  attributes.map((attr) => (
                    <tr key={attr.id} className="border-b border-[var(--color-charcoal-100)] hover:bg-gray-50/50">
                      <td className="px-6 py-4 font-medium text-[var(--color-charcoal-900)]">
                        {attr.name}
                        {attr.unit && <span className="text-xs text-gray-500 ml-1">({attr.unit})</span>}
                      </td>
                      <td className="px-6 py-4 text-[var(--color-text-secondary)]">
                        {attr.type}
                      </td>
                      <td className="px-6 py-4">
                        {attr.category ? (
                          <Badge variant="outline">{attr.category.name}</Badge>
                        ) : (
                          <span className="text-gray-400 italic">Global</span>
                        )}
                      </td>
                      <td className="px-6 py-4 space-x-1">
                        {attr.isFilterable && <Badge variant="default">Filtre</Badge>}
                        {attr.isVariant && <Badge variant="danger" className="bg-red-100 text-red-800">Varyant</Badge>}
                        {attr.isRequired && <Badge variant="outline" className="border-orange-200 text-orange-800">Zorunlu</Badge>}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <AttributeDeleteButton id={attr.id} attributeName={attr.name} />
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
