"use client";

import { useTransition } from "react";
import { deleteAttributeAction } from "@/lib/actions/attribute.actions";
import { Button } from "@/components/ui/button";

export function AttributeDeleteButton({ id, attributeName }: { id: string; attributeName: string }) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (confirm(`'${attributeName}' özelliğini silmek istediğinize emin misiniz?`)) {
      startTransition(async () => {
        const result = await deleteAttributeAction(id);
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
