// lib/email/index.ts
// EmailProvider factory

import type { EmailProvider } from "./types";
import { env } from "@/lib/env";

let emailInstance: EmailProvider | null = null;

export function getEmailProvider(): EmailProvider {
  if (emailInstance) return emailInstance;

  switch (env.EMAIL_PROVIDER) {
    case "mock": {
      // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/consistent-type-imports
      const { MockEmailAdapter } = require("./mock.adapter") as typeof import("./mock.adapter");
      emailInstance = new MockEmailAdapter();
      break;
    }
    case "resend": {
      // NEEDS_PROVIDER: Resend adapter — Faz 5'te uygulanacak
      throw new Error("Resend email adapter henüz uygulanmadı. EMAIL_PROVIDER=mock kullanın.");
    }
    default: {
      throw new Error(`Bilinmeyen EMAIL_PROVIDER: ${env.EMAIL_PROVIDER as string}`);
    }
  }

  return emailInstance;
}

export type { EmailProvider, SendEmailOptions, SendEmailResult, EmailAddress } from "./types";
