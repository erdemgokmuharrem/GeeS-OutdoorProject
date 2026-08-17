"use client";

import { useActionState, useEffect, useState } from "react";
import { createAttributeAction } from "@/lib/actions/attribute.actions";
import { Button } from "@/components/ui/button";
import { useFormStatus } from "react-dom";

export function AttributeForm({ 
  categories, 
  onSuccess 
}: { 
  categories: { id: string; name: string }[];
  onSuccess?: () => void;
}) {
  const [state, formAction] = useActionState(createAttributeAction, undefined);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (state?.success) {
      setIsOpen(false);
      onSuccess?.();
    }
  }, [state, onSuccess]);

  if (!isOpen) {
    return <Button onClick={() => setIsOpen(true)}>Yeni Özellik Tanımla</Button>;
  }

  return (
    <div className="border border-[var(--color-charcoal-200)] p-4 rounded-md bg-gray-50 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">Yeni Özellik Tanımı</h3>
        <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
          İptal
        </Button>
      </div>

      <form action={formAction} className="space-y-4 max-w-md">
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="name">Özellik Adı *</label>
          <input
            id="name"
            name="name"
            type="text"
            required
            className="flex h-10 w-full rounded-md border border-[var(--color-charcoal-300)] bg-white px-3 py-2 text-sm"
            placeholder="Örn: Kapasite, Renk, Materyal"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="type">Tipi *</label>
            <select
              id="type"
              name="type"
              required
              className="flex h-10 w-full rounded-md border border-[var(--color-charcoal-300)] bg-white px-3 py-2 text-sm"
            >
              <option value="TEXT">Metin (Text)</option>
              <option value="NUMBER">Sayısal (Number)</option>
              <option value="BOOLEAN">Evet/Hayır (Boolean)</option>
              <option value="SELECT">Tekli Seçim (Select)</option>
              <option value="MULTI_SELECT">Çoklu Seçim (Multi-Select)</option>
              <option value="COLOR">Renk (Color)</option>
              <option value="DATE">Tarih (Date)</option>
            </select>
          </div>
          
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="unit">Birim (Opsiyonel)</label>
            <input
              id="unit"
              name="unit"
              type="text"
              className="flex h-10 w-full rounded-md border border-[var(--color-charcoal-300)] bg-white px-3 py-2 text-sm"
              placeholder="Örn: L, kg, cm"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="categoryId">Geçerli Kategori</label>
          <select
            id="categoryId"
            name="categoryId"
            className="flex h-10 w-full rounded-md border border-[var(--color-charcoal-300)] bg-white px-3 py-2 text-sm"
          >
            <option value="null">-- Tüm Kategoriler (Global) --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2 pt-2 border-t border-[var(--color-charcoal-200)] mt-4">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="isFilterable"
              name="isFilterable"
              className="h-4 w-4 rounded border-gray-300 text-[var(--color-forest-600)] focus:ring-[var(--color-forest-600)]"
            />
            <label htmlFor="isFilterable" className="text-sm font-medium">
              Filtrelenebilir (Arama sayfalarında filtre olarak çıksın)
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="isVariant"
              name="isVariant"
              className="h-4 w-4 rounded border-gray-300 text-[var(--color-forest-600)] focus:ring-[var(--color-forest-600)]"
            />
            <label htmlFor="isVariant" className="text-sm font-medium text-red-600">
              Varyant Ekseni (Örn: Renk, Beden)
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="isRequired"
              name="isRequired"
              className="h-4 w-4 rounded border-gray-300 text-[var(--color-forest-600)] focus:ring-[var(--color-forest-600)]"
            />
            <label htmlFor="isRequired" className="text-sm font-medium">
              Zorunlu Alan (Ürün eklerken boş bırakılamaz)
            </label>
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
      Özelliği Kaydet
    </Button>
  );
}
