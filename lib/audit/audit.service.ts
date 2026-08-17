// lib/audit/audit.service.ts
// Denetim kayıt servisi — kritik işlemlerin değiştirilemez kaydını tutar.

import { prisma } from "@/lib/db/client";
import { logger } from "@/lib/logger";

export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "ARCHIVE"
  | "RESTORE"
  | "PUBLISH"
  | "UNPUBLISH"
  | "LOGIN"
  | "LOGOUT"
  | "LOGIN_FAILED"
  | "PERMISSION_DENIED"
  | "EXPORT"
  | "IMPORT_START"
  | "IMPORT_COMPLETE"
  | "IMPORT_ROLLBACK"
  | "PAYMENT_RECEIVED"
  | "REFUND_INITIATED"
  | "ORDER_STATUS_CHANGED"
  | "FEED_TOKEN_CREATED"
  | "FEED_TOKEN_REVOKED"
  | "SETTINGS_CHANGED"
  | "BULK_UPDATE";

export interface CreateAuditLogOptions {
  /** İşlemi yapan kullanıcı ID'si (null → sistem/scheduler) */
  userId?: string;
  /** Kullanıcı e-postası snapshot (kullanıcı silinse bile log korunsun) */
  userEmail?: string;
  /** Kullanıcı rolü snapshot */
  userRole?: string;
  /** Yapılan işlem türü */
  action: AuditAction;
  /** Etkilenen varlık tipi */
  entityType: string;
  /** Etkilenen varlık ID'si */
  entityId?: string;
  /** İnsan okunabilir özet */
  entitySummary?: string;
  /** Değişiklik öncesi durum (hassas alanlar hariç) */
  before?: Record<string, unknown>;
  /** Değişiklik sonrası durum */
  after?: Record<string, unknown>;
  /** İstemci IP adresi */
  ipAddress?: string;
  /** User-Agent */
  userAgent?: string;
  /** Correlation ID (istek bazlı) */
  correlationId?: string;
  /** Ek metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Hassas alanları audit log'dan çıkar.
 * Şifre hash'leri, token'lar ve API anahtarları log'da görünmemeli.
 */
function sanitizeForAudit(data?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!data) return undefined;

  const SENSITIVE_FIELDS = new Set([
    "password",
    "passwordHash",
    "token",
    "secret",
    "apiKey",
    "accessKey",
    "secretKey",
    "encryptedCredentials",
    "cvv",
    "cardNumber",
  ]);

  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(data)) {
    if (SENSITIVE_FIELDS.has(key)) {
      sanitized[key] = "[REDACTED]";
    } else if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      sanitized[key] = sanitizeForAudit(value as Record<string, unknown>);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

/**
 * Denetim kaydı oluştur.
 * Hata durumunda ana işlemi durdurmaz; sadece loglar.
 */
export async function createAuditLog(options: CreateAuditLogOptions): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: options.userId,
        userEmail: options.userEmail,
        userRole: options.userRole,
        action: options.action,
        entityType: options.entityType,
        entityId: options.entityId,
        entitySummary: options.entitySummary,
        before: sanitizeForAudit(options.before) as Parameters<typeof prisma.auditLog.create>[0]["data"]["before"],
        after: sanitizeForAudit(options.after) as Parameters<typeof prisma.auditLog.create>[0]["data"]["after"],
        ipAddress: options.ipAddress,
        userAgent: options.userAgent,
        correlationId: options.correlationId,
        metadata: options.metadata as Parameters<typeof prisma.auditLog.create>[0]["data"]["metadata"],
      },
    });
  } catch (error) {
    // Audit log hatası ana işlemi durdurmamalı — sadece logla
    logger.error(
      {
        error: error instanceof Error ? error.message : String(error),
        action: options.action,
        entityType: options.entityType,
        entityId: options.entityId,
      },
      "Audit log yazılamadı"
    );
  }
}

/**
 * Audit log decorator/wrapper — bir fonksiyonu çalıştırır ve sonucu audit log'a yazar.
 */
export async function withAuditLog<T>(
  options: Omit<CreateAuditLogOptions, "after">,
  fn: () => Promise<T>,
  getAfter?: (result: T) => Record<string, unknown>
): Promise<T> {
  const result = await fn();

  await createAuditLog({
    ...options,
    after: getAfter ? getAfter(result) : undefined,
  });

  return result;
}
