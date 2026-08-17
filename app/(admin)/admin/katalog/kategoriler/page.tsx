import { CategoryService } from "@/domain/catalog/category.service";
import { CategoryForm } from "@/components/admin/catalog/category-form";
import { CategoryDeleteButton } from "@/components/admin/catalog/category-delete-button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import React from "react";

export default async function CategoriesPage() {
  const tree = await CategoryService.getCategoryTree();
  // Form için flat list (sadece isimler ve id'ler, kolaylık için tree'yi dolaşabiliriz veya DB'den flat çekebiliriz)
  const flatCategories = await CategoryService.getCategories();

  // Recursive render fonksiyonu
  const renderTreeNodes = (nodes: any[], level = 0) => {
    let rows: React.ReactNode[] = [];
    
    nodes.forEach((node) => {
      rows.push(
        <tr key={node.id} className="border-b border-[var(--color-charcoal-100)] hover:bg-gray-50/50">
          <td className="px-6 py-4 font-medium text-[var(--color-charcoal-900)]" style={{ paddingLeft: `${level * 24 + 24}px` }}>
            {level > 0 && <span className="text-gray-400 mr-2">↳</span>}
            {node.name}
          </td>
          <td className="px-6 py-4 text-[var(--color-text-secondary)]">
            {node.slug}
          </td>
          <td className="px-6 py-4">
            {node.isActive ? (
              <Badge variant="default" className="bg-green-600 hover:bg-green-700 text-white">Aktif</Badge>
            ) : (
              <Badge variant="outline" className="text-gray-500">Pasif</Badge>
            )}
          </td>
          <td className="px-6 py-4 text-right space-x-2">
            <CategoryDeleteButton id={node.id} categoryName={node.name} />
          </td>
        </tr>
      );

      if (node.children && node.children.length > 0) {
        rows = rows.concat(renderTreeNodes(node.children, level + 1));
      }
    });

    return rows;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Kategoriler</h2>
          <p className="text-[var(--color-text-secondary)]">Katalogdaki ürün kategorilerini ağaç yapısında yönetin.</p>
        </div>
        <CategoryForm categories={flatCategories} />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-[var(--color-charcoal-500)] uppercase bg-[var(--color-charcoal-50)] border-b border-[var(--color-charcoal-200)]">
                <tr>
                  <th className="px-6 py-3">Kategori Adı</th>
                  <th className="px-6 py-3">Slug</th>
                  <th className="px-6 py-3">Durum</th>
                  <th className="px-6 py-3 text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {tree.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-[var(--color-text-secondary)]">
                      Henüz kategori eklenmemiş.
                    </td>
                  </tr>
                ) : (
                  renderTreeNodes(tree)
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
