import { prisma } from "@/lib/db/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

export default async function AuditLogsPage() {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Denetim Kayıtları</h2>
        <p className="text-[var(--color-text-secondary)]">Sistemdeki son 50 kritik işlemi görüntüleyin.</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-[var(--color-charcoal-500)] uppercase bg-[var(--color-charcoal-50)] border-b border-[var(--color-charcoal-200)]">
                <tr>
                  <th className="px-6 py-3">Tarih</th>
                  <th className="px-6 py-3">Kullanıcı</th>
                  <th className="px-6 py-3">İşlem</th>
                  <th className="px-6 py-3">Varlık</th>
                  <th className="px-6 py-3">IP / İstemci</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-[var(--color-text-secondary)]">
                      Kayıt bulunamadı.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="border-b border-[var(--color-charcoal-100)] hover:bg-gray-50/50">
                      <td className="px-6 py-4 whitespace-nowrap text-[var(--color-text-secondary)]">
                        {format(log.createdAt, "dd MMM yyyy HH:mm", { locale: tr })}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-[var(--color-charcoal-900)]">
                          {log.userEmail || "Sistem"}
                        </div>
                        <div className="text-xs text-[var(--color-text-secondary)]">
                          {log.userRole || "-"}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="outline">{log.action}</Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-[var(--color-charcoal-900)]">
                          {log.entityType} {log.entityId && <span className="text-xs text-[var(--color-text-secondary)]">#{log.entityId.slice(-6)}</span>}
                        </div>
                        {log.entitySummary && (
                          <div className="text-xs text-[var(--color-text-secondary)] mt-1 truncate max-w-[200px]">
                            {log.entitySummary}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs text-[var(--color-text-secondary)]">
                        <div>{log.ipAddress || "-"}</div>
                        <div className="truncate max-w-[150px]" title={log.userAgent || ""}>
                          {log.userAgent || "-"}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
