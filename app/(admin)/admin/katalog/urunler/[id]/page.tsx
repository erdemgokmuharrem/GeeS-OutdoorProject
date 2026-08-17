import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/client";
import { MediaService } from "@/domain/catalog/media.service";
import { VariantService } from "@/domain/catalog/variant.service";
import { ProductMediaManager } from "@/components/admin/catalog/product-media-manager";
import { ProductVariantManager } from "@/components/admin/catalog/product-variant-manager";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils/money";
import { Badge } from "@/components/ui/badge";

export default async function ProductEditPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { id } = params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      brand: true,
      categories: { include: { category: true } },
    }
  });

  if (!product) {
    notFound();
  }

  const media = await MediaService.getProductMedia(id);
  const variants = await VariantService.getVariantsByProductId(id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{product.name}</h2>
          <p className="text-[var(--color-text-secondary)]">
            SKU: {product.sku || "-"} • Fiyat: {product.priceMinorUnit !== null ? formatPrice(product.priceMinorUnit) : "-"}
          </p>
        </div>
        <div className="space-x-2">
          {product.status === "ACTIVE" && <Badge className="bg-green-600">Aktif</Badge>}
          {product.status === "DRAFT" && <Badge variant="default">Taslak</Badge>}
          {product.status === "OUT_OF_STOCK" && <Badge variant="danger">Stokta Yok</Badge>}
          {product.status === "ARCHIVED" && <Badge variant="outline">Arşivlendi</Badge>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Görseller (Cloudflare R2)</CardTitle>
            </CardHeader>
            <CardContent>
              <ProductMediaManager productId={id} existingMedia={media} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Varyantlar</CardTitle>
            </CardHeader>
            <CardContent>
              <ProductVariantManager productId={id} existingVariants={variants} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Ürün Özeti</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <span className="text-gray-500 block mb-1">Marka</span>
                <span className="font-medium">{product.brand?.name || "Belirtilmemiş"}</span>
              </div>
              <div>
                <span className="text-gray-500 block mb-1">Kategori</span>
                <span className="font-medium">
                  {product.categories.length > 0 ? product.categories.map(c => c.category.name).join(", ") : "Belirtilmemiş"}
                </span>
              </div>
              <div>
                <span className="text-gray-500 block mb-1">Stok Takibi</span>
                <span className="font-medium">
                  {product.trackInventory ? `Evet (Mevcut: ${product.stockQuantity})` : "Hayır"}
                </span>
              </div>
              <div>
                <span className="text-gray-500 block mb-1">XML Dışa Aktarım</span>
                <span className="font-medium">{product.includeInExport ? "Dahil" : "Hariç"}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
