"use client";

import { useTransition } from "react";
import { deleteCategoryAction } from "@/lib/actions/category.actions";
import { Button } from "@/components/ui/button";

export function CategoryDeleteButton({ id, categoryName }: { id: string; categoryName: string }) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (confirm(`'${categoryName}' kategorisini silmek istediğinize emin misiniz?`)) {
      startTransition(async () => {
        const result = await deleteCategoryAction(id);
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
