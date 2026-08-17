"use client";

import { useTransition } from "react";
import { archiveProductAction } from "@/lib/actions/product.actions";
import { Button } from "@/components/ui/button";

export function ProductArchiveButton({ id, productName }: { id: string; productName: string }) {
  const [isPending, startTransition] = useTransition();

  const handleArchive = () => {
    if (confirm(`'${productName}' ürününü arşivlemek istediğinize emin misiniz?`)) {
      startTransition(async () => {
        const result = await archiveProductAction(id);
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
      onClick={handleArchive}
      disabled={isPending}
      className="text-orange-600 hover:bg-orange-50 hover:text-orange-700"
    >
      {isPending ? "Arşivleniyor..." : "Arşivle"}
    </Button>
  );
}
