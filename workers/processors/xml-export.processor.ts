// workers/processors/xml-export.processor.ts
// XML dışa aktarma iş işleyicisi — Faz 7'de tam uygulanacak.
import type { Job } from "bullmq";
import type { XmlExportJobData } from "@/lib/queue/queues";
import { logger } from "@/lib/logger";

export class XmlExportProcessor {
  async process(job: Job<XmlExportJobData>): Promise<void> {
    const { jobId, profileId } = job.data;
    logger.info({ jobId, profileId }, "XML export job başladı");
    // TODO: Faz 7'de uygulanacak
    throw new Error("XML Export Processor henüz uygulanmadı — Faz 7");
  }
}
