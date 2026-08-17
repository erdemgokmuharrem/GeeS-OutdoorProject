// workers/processors/media.processor.ts
// Medya işleme iş işleyicisi — görsel yeniden boyutlandırma.
import type { Job } from "bullmq";
import type { MediaProcessJobData } from "@/lib/queue/queues";
import { logger } from "@/lib/logger";

export class MediaProcessor {
  async process(job: Job<MediaProcessJobData>): Promise<void> {
    const { assetId, variants } = job.data;
    logger.info({ assetId, variants: variants.length }, "Media process job başladı");
    // TODO: Faz 3'te sharp ile görsel işleme uygulanacak
    throw new Error("Media Processor henüz uygulanmadı — Faz 3");
  }
}
