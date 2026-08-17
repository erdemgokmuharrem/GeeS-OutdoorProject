// workers/processors/xml-import.processor.ts
// XML içe aktarma iş işleyicisi — Faz 6'da tam uygulanacak.

import type { Job } from "bullmq";
import type { XmlImportJobData } from "@/lib/queue/queues";
import { logger } from "@/lib/logger";

export class XmlImportProcessor {
  async process(job: Job<XmlImportJobData>): Promise<void> {
    const { jobId, feedId, isDryRun, triggeredBy } = job.data;

    logger.info(
      { jobId, feedId, isDryRun, triggeredBy, attempt: job.attemptsMade },
      "XML import job başladı"
    );

    // TODO: Faz 6'da tam XML import servisi uygulanacak:
    // 1. Feed bilgilerini DB'den oku
    // 2. SSRF korumalı URL fetch veya dosya oku
    // 3. SAX streaming parse
    // 4. Mapping ve dönüşüm uygula
    // 5. Dry-run veya gerçek upsert
    // 6. Job sonuçlarını DB'ye yaz

    throw new Error("XML Import Processor henüz uygulanmadı — Faz 6");
  }
}
