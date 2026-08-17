"use client";

import { useActionState, useEffect, useState } from "react";
import { createProductAction } from "@/lib/actions/product.actions";
import { Button } from "@/components/ui/button";
import { useFormStatus } from "react-dom";

export function ProductForm({ 
  brands,
  categories,
  onSuccess 
}: { 
  brands: { id: string; name: string }[];
  categories: { id: string; name: string }[];
  onSuccess?: () => void;
}) {
  const [state, formAction] = useActionState(createProductAction, undefined);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (state?.success) {
      setIsOpen(false);
      onSuccess?.();
    }
  }, [state, onSuccess]);

  if (!isOpen) {
    return <Button onClick={() => setIsOpen(true)}>Yeni Ürün Ekle</Button>;
  }

  return (
    <div className="border border-[var(--color-charcoal-200)] p-4 rounded-md bg-gray-50 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">Yeni Hızlı Ürün Ekle</h3>
        <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
          İptal
        </Button>
      </div>

      <form action={formAction} className="space-y-4 max-w-2xl">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1 col-span-2 md:col-span-1">
            <label className="text-sm font-medium" htmlFor="name">Ürün Adı *</label>
            <input
              id="name"
              name="name"
              type="text"
              required
              className="flex h-10 w-full rounded-md border border-[var(--color-charcoal-300)] bg-white px-3 py-2 text-sm"
              placeholder="Örn: 3 Kişilik Kamp Çadırı"
            />
          </div>

          <div className="space-y-1 col-span-2 md:col-span-1">
            <label className="text-sm font-medium" htmlFor="sku">Stok Kodu (SKU)</label>
            <input
              id="sku"
              name="sku"
              type="text"
              className="flex h-10 w-full rounded-md border border-[var(--color-charcoal-300)] bg-white px-3 py-2 text-sm"
              placeholder="Örn: TNF-CAD-001"
            />
          </div>

          <div className="space-y-1 col-span-2 md:col-span-1">
            <label className="text-sm font-medium" htmlFor="price">Fiyat (TL)</label>
            <input
              id="price"
              name="price"
              type="number"
              step="0.01"
              min="0"
              className="flex h-10 w-full rounded-md border border-[var(--color-charcoal-300)] bg-white px-3 py-2 text-sm"
              placeholder="0.00"
            />
          </div>

          <div className="space-y-1 col-span-2 md:col-span-1">
            <label className="text-sm font-medium" htmlFor="stockQuantity">Stok Miktarı</label>
            <input
              id="stockQuantity"
              name="stockQuantity"
              type="number"
              min="0"
              defaultValue={0}
              className="flex h-10 w-full rounded-md border border-[var(--color-charcoal-300)] bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1 col-span-2 md:col-span-1">
            <label className="text-sm font-medium" htmlFor="brandId">Marka</label>
            <select
              id="brandId"
              name="brandId"
              className="flex h-10 w-full rounded-md border border-[var(--color-charcoal-300)] bg-white px-3 py-2 text-sm"
            >
              <option value="null">-- Marka Seçin --</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1 col-span-2 md:col-span-1">
            <label className="text-sm font-medium" htmlFor="categoryId">Kategori</label>
            <select
              id="categoryId"
              name="categoryId"
              className="flex h-10 w-full rounded-md border border-[var(--color-charcoal-300)] bg-white px-3 py-2 text-sm"
            >
              <option value="null">-- Kategori Seçin --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1 col-span-2 md:col-span-1">
            <label className="text-sm font-medium" htmlFor="status">Durum</label>
            <select
              id="status"
              name="status"
              className="flex h-10 w-full rounded-md border border-[var(--color-charcoal-300)] bg-white px-3 py-2 text-sm"
              defaultValue="DRAFT"
            >
              <option value="DRAFT">Taslak</option>
              <option value="ACTIVE">Aktif (Satışta)</option>
              <option value="OUT_OF_STOCK">Stokta Yok</option>
            </select>
          </div>
        </div>

        {state?.error && (
          <div className="text-sm text-red-500 bg-red-50 p-2 rounded">
            {state.error}
          </div>
        )}
        
        {state?.success && (
          <div className="text-sm text-green-600 bg-green-50 p-2 rounded">
            {state.message}
          </div>
        )}

        <SubmitButton />
      </form>
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" isLoading={pending} loadingText="Kaydediliyor...">
      Ürünü Kaydet
    </Button>
  );
}
