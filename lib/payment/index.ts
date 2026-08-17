// lib/payment/index.ts
// PaymentProvider factory

import type { PaymentProvider } from "./types";
import { env } from "@/lib/env";

let paymentInstance: PaymentProvider | null = null;

export function getPaymentProvider(): PaymentProvider {
  if (paymentInstance) return paymentInstance;

  switch (env.PAYMENT_PROVIDER) {
    case "mock": {
      // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/consistent-type-imports
      const { MockPaymentAdapter } = require("./mock.adapter") as typeof import("./mock.adapter");
      paymentInstance = new MockPaymentAdapter();
      break;
    }
    case "iyzico":
    case "stripe":
    case "paytr": {
      // NEEDS_PROVIDER: Gerçek ödeme adaptörü — Faz 5'te uygulanacak
      // Sağlayıcı seçimi ve API anahtarları gereklidir
      throw new Error(
        `${env.PAYMENT_PROVIDER} payment adapter henüz uygulanmadı. ` +
          `Bkz: DECISIONS_REQUIRED.md §2. PAYMENT_PROVIDER=mock kullanın.`
      );
    }
    default: {
      throw new Error(`Bilinmeyen PAYMENT_PROVIDER: ${env.PAYMENT_PROVIDER as string}`);
    }
  }

  return paymentInstance;
}

export type {
  PaymentProvider,
  PaymentIntent,
  CreatePaymentIntentOptions,
  RefundOptions,
  RefundResult,
} from "./types";
