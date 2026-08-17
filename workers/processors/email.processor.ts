// workers/processors/email.processor.ts
// E-posta iş işleyicisi — Faz 5'te tam uygulanacak.
import type { Job } from "bullmq";
import type { EmailJobData } from "@/lib/queue/queues";
import { logger } from "@/lib/logger";
import { getEmailProvider } from "@/lib/email";

export class EmailProcessor {
  async process(job: Job<EmailJobData>): Promise<void> {
    const { template, to, subject, variables, correlationId } = job.data;

    logger.info({ template, to, correlationId }, "Email job başladı");

    const provider = getEmailProvider();

    // TODO: Faz 5'te gerçek şablon render (React Email vb.)
    // Şimdilik basit text e-posta
    const html = `
      <h1>${subject}</h1>
      <p>Şablon: ${template}</p>
      <pre>${JSON.stringify(variables, null, 2)}</pre>
    `;

    await provider.send({
      to: { email: to },
      subject,
      html,
      correlationId,
    });

    logger.info({ template, to, correlationId }, "Email job tamamlandı");
  }
}
