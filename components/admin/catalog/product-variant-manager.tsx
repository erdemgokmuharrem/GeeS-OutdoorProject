"use client";

import { useState, useTransition } from "react";
import { createVariantAction, deleteVariantAction } from "@/lib/actions/variant.actions";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils/money";

export function ProductVariantManager({ 
  productId,
  existingVariants
}: { 
  productId: string;
  existingVariants: any[];
}) {
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    
    const formData = new FormData(e.currentTarget);
    formData.append("productId", productId);

    startTransition(async () => {
      const result = await createVariantAction(null, formData);
      if (!result.success) {
        setError(result.error || "Bilinmeyen bir hata oluştu.");
      } else {
        setIsOpen(false);
      }
    });
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`'${name}' varyantını silmek istediğinize emin misiniz?`)) {
      const result = await deleteVariantAction(id, productId);
      if (!result.success) {
        alert(result.error);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-[var(--color-charcoal-900)]">Varyantlar</h3>
        <Button onClick={() => setIsOpen(!isOpen)} variant="outline" size="sm">
          {isOpen ? "Kapat" : "Yeni Varyant Ekle"}
        </Button>
      </div>

      {isOpen && (
        <form onSubmit={handleCreate} className="border border-[var(--color-charcoal-200)] p-4 rounded-md bg-white mb-4 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1 col-span-2 md:col-span-1">
              <label className="text-xs font-medium" htmlFor="name">Varyant Adı *</label>
              <input id="name" name="name" required className="flex h-8 w-full rounded-md border border-[var(--color-charcoal-300)] px-2 text-sm" placeholder="Örn: Kırmızı / M" />
            </div>
            
            <div className="space-y-1 col-span-2 md:col-span-1">
              <label className="text-xs font-medium" htmlFor="sku">SKU *</label>
              <input id="sku" name="sku" required className="flex h-8 w-full rounded-md border border-[var(--color-charcoal-300)] px-2 text-sm" placeholder="TNF-RED-M" />
            </div>

            <div className="space-y-1 col-span-2 md:col-span-1">
              <label className="text-xs font-medium" htmlFor="price">Fiyat (Opsiyonel)</label>
              <input id="price" name="price" type="number" step="0.01" className="flex h-8 w-full rounded-md border border-[var(--color-charcoal-300)] px-2 text-sm" placeholder="Farklıysa girin" />
            </div>

            <div className="space-y-1 col-span-2 md:col-span-1">
              <label className="text-xs font-medium" htmlFor="stockQuantity">Stok</label>
              <input id="stockQuantity" name="stockQuantity" type="number" defaultValue="0" className="flex h-8 w-full rounded-md border border-[var(--color-charcoal-300)] px-2 text-sm" />
            </div>

            <div className="space-y-1 col-span-4">
              <label className="text-xs font-medium" htmlFor="options">Seçenekler (JSON) *</label>
              <input id="options" name="options" defaultValue='{"Renk": "Kırmızı", "Beden": "M"}' className="flex h-8 w-full rounded-md border border-[var(--color-charcoal-300)] px-2 text-sm font-mono" />
            </div>
          </div>
          
          {error && <div className="text-sm text-red-600">{error}</div>}
          
          <Button type="submit" isLoading={isPending} size="sm">Kaydet</Button>
        </form>
      )}

      {existingVariants.length > 0 ? (
        <div className="overflow-x-auto border border-[var(--color-charcoal-200)] rounded-md">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-[var(--color-charcoal-500)] uppercase bg-gray-50 border-b border-[var(--color-charcoal-200)]">
              <tr>
                <th className="px-4 py-2">Varyant</th>
                <th className="px-4 py-2">SKU</th>
                <th className="px-4 py-2">Seçenekler</th>
                <th className="px-4 py-2">Fiyat</th>
                <th className="px-4 py-2">Stok</th>
                <th className="px-4 py-2 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {existingVariants.map((v) => (
                <tr key={v.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50">
                  <td className="px-4 py-2 font-medium">{v.name}</td>
                  <td className="px-4 py-2 text-gray-500">{v.sku}</td>
                  <td className="px-4 py-2 text-xs">
                    {Object.entries(v.options || {}).map(([key, val]) => (
                      <span key={key} className="inline-block bg-gray-100 px-1.5 py-0.5 rounded mr-1">
                        {key}: {val as string}
                      </span>
                    ))}
                  </td>
                  <td className="px-4 py-2">
                    {v.priceMinorUnit ? formatPrice(v.priceMinorUnit) : <span className="text-gray-400">Varsayılan</span>}
                  </td>
                  <td className="px-4 py-2 font-medium">{v.stockQuantity}</td>
                  <td className="px-4 py-2 text-right">
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(v.id, v.name)} className="text-red-600 hover:text-red-700 h-7 px-2">
                      Sil
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="py-8 text-center text-gray-500 border border-dashed border-gray-300 rounded-md">
          Bu ürünün varyantı yok.
        </div>
      )}
    </div>
  );
}
