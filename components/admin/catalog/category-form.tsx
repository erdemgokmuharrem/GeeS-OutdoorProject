"use client";

import { useActionState, useEffect, useState } from "react";
import { createCategoryAction } from "@/lib/actions/category.actions";
import { Button } from "@/components/ui/button";
import { useFormStatus } from "react-dom";

export function CategoryForm({ 
  categories, 
  onSuccess 
}: { 
  categories: { id: string; name: string }[];
  onSuccess?: () => void;
}) {
  const [state, formAction] = useActionState(createCategoryAction, undefined);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (state?.success) {
      setIsOpen(false);
      onSuccess?.();
    }
  }, [state, onSuccess]);

  if (!isOpen) {
    return <Button onClick={() => setIsOpen(true)}>Yeni Kategori Ekle</Button>;
  }

  return (
    <div className="border border-[var(--color-charcoal-200)] p-4 rounded-md bg-gray-50 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">Yeni Kategori</h3>
        <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
          İptal
        </Button>
      </div>

      <form action={formAction} className="space-y-4 max-w-md">
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="name">Kategori Adı *</label>
          <input
            id="name"
            name="name"
            type="text"
            required
            className="flex h-10 w-full rounded-md border border-[var(--color-charcoal-300)] bg-white px-3 py-2 text-sm"
            placeholder="Örn: Dağcılık Ekipmanları"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="parentId">Üst Kategori</label>
          <select
            id="parentId"
            name="parentId"
            className="flex h-10 w-full rounded-md border border-[var(--color-charcoal-300)] bg-white px-3 py-2 text-sm"
          >
            <option value="null">-- Ana Kategori (Kök) --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-2 pt-2">
          <input
            type="checkbox"
            id="isActive"
            name="isActive"
            defaultChecked
            className="h-4 w-4 rounded border-gray-300 text-[var(--color-forest-600)] focus:ring-[var(--color-forest-600)]"
          />
          <label htmlFor="isActive" className="text-sm font-medium">
            Aktif (Sitede gösterilsin mi?)
          </label>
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
      Kategoriyi Kaydet
    </Button>
  );
}
