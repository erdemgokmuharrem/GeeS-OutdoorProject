// workers/index.ts
// BullMQ worker process entry point.
// `npm run worker` veya `Dockerfile.worker` ile ayrı süreç olarak çalışır.

import { Worker } from "bullmq";
import { createWorkerRedis } from "@/lib/queue/client";
import { QUEUE_NAMES } from "@/lib/queue/queues";
import { logger } from "@/lib/logger";

const redisConnection = createWorkerRedis();

logger.info("🔧 Worker process başlatılıyor...");

// ── XML Import Worker ────────────────────────────────────────────────────────
const xmlImportWorker = new Worker(
  QUEUE_NAMES.XML_IMPORT,
  async (job) => {
    const { XmlImportProcessor } = await import("./processors/xml-import.processor");
    const processor = new XmlImportProcessor();
    return processor.process(job);
  },
  {
    connection: redisConnection,
    concurrency: 1, // Aynı anda en fazla 1 XML import (kaynak yönetimi için)
  }
);

// ── XML Export Worker ────────────────────────────────────────────────────────
const xmlExportWorker = new Worker(
  QUEUE_NAMES.XML_EXPORT,
  async (job) => {
    const { XmlExportProcessor } = await import("./processors/xml-export.processor");
    const processor = new XmlExportProcessor();
    return processor.process(job);
  },
  {
    connection: redisConnection,
    concurrency: 2,
  }
);

// ── Email Worker ────────────────────────────────────────────────────────────
const emailWorker = new Worker(
  QUEUE_NAMES.EMAIL,
  async (job) => {
    const { EmailProcessor } = await import("./processors/email.processor");
    const processor = new EmailProcessor();
    return processor.process(job);
  },
  {
    connection: redisConnection,
    concurrency: 5,
  }
);

// ── Media Process Worker ───────────────────────────────────────────────────
const mediaWorker = new Worker(
  QUEUE_NAMES.MEDIA_PROCESS,
  async (job) => {
    const { MediaProcessor } = await import("./processors/media.processor");
    const processor = new MediaProcessor();
    return processor.process(job);
  },
  {
    connection: redisConnection,
    concurrency: 3,
  }
);

// ── Ortak hata işleme ───────────────────────────────────────────────────────
const workers = [xmlImportWorker, xmlExportWorker, emailWorker, mediaWorker];

for (const worker of workers) {
  worker.on("completed", (job) => {
    logger.info({ jobId: job.id, queue: worker.name }, "Job tamamlandı");
  });

  worker.on("failed", (job, err) => {
    logger.error(
      {
        jobId: job?.id,
        queue: worker.name,
        attemptsMade: job?.attemptsMade,
        error: err.message,
      },
      "Job başarısız"
    );
  });

  worker.on("error", (err) => {
    logger.error({ queue: worker.name, error: err.message }, "Worker hatası");
  });
}

logger.info("✅ Worker process hazır. Kuyruklar dinleniyor...");

// ── Graceful shutdown ───────────────────────────────────────────────────────
async function gracefulShutdown(signal: string) {
  logger.info({ signal }, "Worker process kapatılıyor...");
  await Promise.all(workers.map((w) => w.close()));
  redisConnection.disconnect();
  logger.info("Worker process kapatıldı.");
  process.exit(0);
}

process.on("SIGTERM", () => void gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => void gracefulShutdown("SIGINT"));
