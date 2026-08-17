"use client";

import { useTransition } from "react";
import { deleteBrandAction } from "@/lib/actions/brand.actions";
import { Button } from "@/components/ui/button";

export function BrandDeleteButton({ id, brandName }: { id: string; brandName: string }) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (confirm(`'${brandName}' markasını silmek istediğinize emin misiniz?`)) {
      startTransition(async () => {
        const result = await deleteBrandAction(id);
        if (!result.success) {
          alert(result.error);
        }
      });
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleDelete}
      disabled={isPending}
      className="text-red-600 hover:bg-red-50 hover:text-red-700"
    >
      {isPending ? "Siliniyor..." : "Sil"}
    </Button>
  );
}
