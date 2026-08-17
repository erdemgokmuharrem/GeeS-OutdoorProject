// lib/queue/queues.ts
// BullMQ kuyruk tanımları ve producer (job ekleyici) factory'leri.

import { Queue } from "bullmq";
import { redis } from "./client";

// ─── Kuyruk adları ─────────────────────────────────────────────────────────

export const QUEUE_NAMES = {
  XML_IMPORT: "xml-import",
  XML_EXPORT: "xml-export",
  EMAIL: "email",
  MEDIA_PROCESS: "media-process",
  CLEANUP: "cleanup",
  NOTIFICATIONS: "notifications",
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];

// ─── Job tipi tanımları ────────────────────────────────────────────────────

export interface XmlImportJobData {
  jobId: string;
  feedId: string;
  triggeredBy: "manual" | "scheduler";
  userId?: string;
  isDryRun: boolean;
}

export interface XmlExportJobData {
  jobId: string;
  profileId: string;
  triggeredBy: "manual" | "scheduler" | "feed-request";
}

export interface EmailJobData {
  template:
    | "order-confirmed"
    | "order-shipped"
    | "order-cancelled"
    | "password-reset"
    | "email-verification"
    | "low-stock-alert";
  to: string;
  subject: string;
  // Şablon değişkenleri — şablona göre değişir
  variables: Record<string, unknown>;
  // Correlation ID — izleme için
  correlationId?: string;
}

export interface MediaProcessJobData {
  assetId: string;
  sourceUrl: string;
  variants: Array<{ name: string; width: number; height?: number; quality?: number }>;
}

// ─── Kuyruk örnekleri ─────────────────────────────────────────────────────

const connection = redis;

const defaultJobOptions = {
  removeOnComplete: { age: 7 * 24 * 3600, count: 1000 }, // 7 gün
  removeOnFail: { age: 30 * 24 * 3600, count: 5000 }, // 30 gün
};

export const xmlImportQueue = new Queue<XmlImportJobData>(QUEUE_NAMES.XML_IMPORT, {
  connection,
  defaultJobOptions: {
    ...defaultJobOptions,
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
  },
});

export const xmlExportQueue = new Queue<XmlExportJobData>(QUEUE_NAMES.XML_EXPORT, {
  connection,
  defaultJobOptions: {
    ...defaultJobOptions,
    attempts: 2,
    backoff: { type: "fixed", delay: 10000 },
  },
});

export const emailQueue = new Queue<EmailJobData>(QUEUE_NAMES.EMAIL, {
  connection,
  defaultJobOptions: {
    ...defaultJobOptions,
    attempts: 5,
    backoff: { type: "exponential", delay: 2000 },
  },
});

export const mediaProcessQueue = new Queue<MediaProcessJobData>(QUEUE_NAMES.MEDIA_PROCESS, {
  connection,
  defaultJobOptions: {
    ...defaultJobOptions,
    attempts: 3,
    backoff: { type: "exponential", delay: 3000 },
  },
});

export const notificationsQueue = new Queue(QUEUE_NAMES.NOTIFICATIONS, {
  connection,
  defaultJobOptions: { ...defaultJobOptions, attempts: 2 },
});
