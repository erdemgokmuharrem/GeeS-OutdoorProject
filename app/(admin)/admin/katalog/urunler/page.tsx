import { ProductService } from "@/domain/catalog/product.service";
import { BrandService } from "@/domain/catalog/brand.service";
import { CategoryService } from "@/domain/catalog/category.service";
import { ProductForm } from "@/components/admin/catalog/product-form";
import { ProductArchiveButton } from "@/components/admin/catalog/product-archive-button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils/money";

export default async function ProductsPage() {
  const products = await ProductService.getProducts();
  const brands = await BrandService.getBrands({ isActive: true });
  const categories = await CategoryService.getCategories({ isActive: true });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <Badge className="bg-green-600 hover:bg-green-700">Aktif</Badge>;
      case "OUT_OF_STOCK":
        return <Badge variant="danger">Stokta Yok</Badge>;
      case "ARCHIVED":
        return <Badge variant="outline" className="text-gray-500">Arşivlendi</Badge>;
      case "DRAFT":
      default:
        return <Badge variant="default">Taslak</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Ürünler</h2>
          <p className="text-[var(--color-text-secondary)]">Katalogdaki ürünleri ve stok durumlarını yönetin.</p>
        </div>
        <ProductForm brands={brands} categories={categories} />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-[var(--color-charcoal-500)] uppercase bg-[var(--color-charcoal-50)] border-b border-[var(--color-charcoal-200)]">
                <tr>
                  <th className="px-6 py-3">Ürün</th>
                  <th className="px-6 py-3">SKU</th>
                  <th className="px-6 py-3">Fiyat</th>
                  <th className="px-6 py-3">Stok</th>
                  <th className="px-6 py-3">Durum</th>
                  <th className="px-6 py-3 text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-[var(--color-text-secondary)]">
                      Henüz ürün eklenmemiş.
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product.id} className="border-b border-[var(--color-charcoal-100)] hover:bg-gray-50/50">
                      <td className="px-6 py-4">
                        <div className="font-medium text-[var(--color-charcoal-900)]">
                          {product.name}
                        </div>
                        <div className="text-xs text-[var(--color-text-secondary)]">
                          {product.brand?.name || "Markasız"} 
                          {product.categories.length > 0 && ` • ${product.categories[0]?.category.name}`}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[var(--color-text-secondary)]">
                        {product.sku || "-"}
                      </td>
                      <td className="px-6 py-4 font-medium text-[var(--color-charcoal-900)]">
                        {product.priceMinorUnit !== null ? formatPrice(product.priceMinorUnit) : "-"}
                      </td>
                      <td className="px-6 py-4">
                        <span className={product.stockQuantity > 0 ? "text-[var(--color-forest-700)] font-medium" : "text-red-600 font-medium"}>
                          {product.stockQuantity}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(product.status)}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {product.status !== "ARCHIVED" && (
                          <ProductArchiveButton id={product.id} productName={product.name} />
                        )}
                        {/* Edit Button can be added here linking to a detailed edit page */}
                        <Button variant="outline" size="sm" asChild>
                          <a href={`/admin/katalog/urunler/${product.id}`}>Düzenle</a>
                        </Button>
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
