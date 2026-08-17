// lib/payment/mock.adapter.ts
// Geliştirme ve test ortamı ödeme adapter'ı.
// Gerçek para akışı yoktur; sandbox/simülasyon akışı sağlar.
// NEEDS_PROVIDER: Gerçek ödeme için sağlayıcı seçin.

import type {
  PaymentProvider,
  PaymentIntent,
  CreatePaymentIntentOptions,
  CapturePaymentOptions,
  RefundOptions,
  RefundResult,
  WebhookValidationOptions,
} from "./types";
import { logger } from "@/lib/logger";
import { nanoid } from "nanoid";

export class MockPaymentAdapter implements PaymentProvider {
  readonly name = "mock";

  async createPaymentIntent(options: CreatePaymentIntentOptions): Promise<PaymentIntent> {
    const providerPaymentId = `mock_pi_${nanoid(16)}`;

    logger.info(
      {
        providerPaymentId,
        orderId: options.orderId,
        amount: options.amountMinorUnit,
        currency: options.currency,
      },
      "[MockPayment] Ödeme niyeti oluşturuldu (simülasyon)"
    );

    return {
      providerPaymentId,
      // Mock checkout URL'si — gerçek sağlayıcıda 3D Secure sayfası olur
      redirectUrl: `${options.successUrl}?mock_payment_id=${providerPaymentId}&status=succeeded`,
      status: "pending",
    };
  }

  async capturePayment(options: CapturePaymentOptions): Promise<{ status: string }> {
    logger.info(
      { providerPaymentId: options.providerPaymentId },
      "[MockPayment] Ödeme yakalandı (simülasyon)"
    );
    return { status: "succeeded" };
  }

  async refund(options: RefundOptions): Promise<RefundResult> {
    const providerRefundId = `mock_re_${nanoid(12)}`;

    logger.info(
      {
        providerRefundId,
        providerPaymentId: options.providerPaymentId,
        orderId: options.orderId,
        amount: options.amountMinorUnit,
      },
      "[MockPayment] İade başlatıldı (simülasyon)"
    );

    return {
      providerRefundId,
      status: "succeeded",
      amountMinorUnit: options.amountMinorUnit ?? 0,
    };
  }

  async validateWebhook(_options: WebhookValidationOptions): Promise<boolean> {
    // Mock: her zaman geçerli
    return true;
  }

  async parseWebhookEvent(rawBody: string | Buffer): Promise<{
    type: "payment.succeeded" | "payment.failed" | "refund.succeeded" | string;
    providerPaymentId: string;
    orderId?: string;
    amountMinorUnit?: number;
    metadata?: Record<string, unknown>;
  }> {
    const body =
      typeof rawBody === "string" ? rawBody : rawBody.toString("utf-8");
    const parsed = JSON.parse(body) as Record<string, unknown>;

    return {
      type: (parsed["type"] as string) ?? "payment.succeeded",
      providerPaymentId: (parsed["providerPaymentId"] as string) ?? "",
      orderId: parsed["orderId"] as string | undefined,
      amountMinorUnit: parsed["amountMinorUnit"] as number | undefined,
      metadata: parsed["metadata"] as Record<string, unknown> | undefined,
    };
  }
}
