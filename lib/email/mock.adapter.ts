// lib/email/mock.adapter.ts
// Geliştirme ortamı e-posta adapter'ı.
// Gerçek e-posta göndermez; konsola yazdırır veya loglar.
// EMAIL_LOG=true ile detaylı log üretir.

import type { EmailProvider, SendEmailOptions, SendEmailResult } from "./types";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";
import { nanoid } from "nanoid";

export class MockEmailAdapter implements EmailProvider {
  isAvailable(): boolean {
    return true;
  }

  async send(options: SendEmailOptions): Promise<SendEmailResult> {
    const messageId = `mock-${nanoid(12)}`;
    const to = Array.isArray(options.to) ? options.to : [options.to];

    if (env.EMAIL_LOG) {
      logger.info(
        {
          messageId,
          to: to.map((a) => a.email),
          subject: options.subject,
          correlationId: options.correlationId,
          provider: "mock",
        },
        "[MockEmail] E-posta gönderildi (simülasyon)"
      );

      // Geliştirmede HTML içeriği konsola yaz
      if (env.NODE_ENV === "development") {
        console.log("\n========================================");
        console.log(`📧 MOCK E-POSTA`);
        console.log(`Alıcı: ${to.map((a) => `${a.name ?? ""} <${a.email}>`).join(", ")}`);
        console.log(`Konu: ${options.subject}`);
        console.log(`ID: ${messageId}`);
        console.log("----------------------------------------");
        console.log(options.text ?? options.html.replace(/<[^>]*>/g, ""));
        console.log("========================================\n");
      }
    }

    return {
      messageId,
      provider: "mock",
    };
  }
}
