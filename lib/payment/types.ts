// lib/payment/types.ts
// PaymentProvider adapter arayüzü.
// Kart verisi uygulamaya geçmez; sağlayıcı token referansı kullanılır.

export interface PaymentIntent {
  /** Sağlayıcının ödeme niyeti ID'si */
  providerPaymentId: string;
  /** Ödeme sayfası veya token (3D Secure redirect vb.) */
  clientSecret?: string;
  /** Sağlayıcı ödeme formu URL'si */
  redirectUrl?: string;
  /** Durum */
  status: "pending" | "requires_action" | "processing" | "succeeded" | "failed";
}

export interface CreatePaymentIntentOptions {
  /** Minor unit (kuruş) cinsinden tutar */
  amountMinorUnit: number;
  /** ISO 4217 para birimi kodu */
  currency: string;
  /** Sipariş ID'si (idempotency key olarak kullanılır) */
  orderId: string;
  /** Sağlayıcıya iletilecek metadata */
  metadata?: Record<string, string>;
  /** Başarılı ödeme sonrası yönlendirme URL'si */
  successUrl?: string;
  /** Başarısız/iptal ödeme yönlendirme URL'si */
  cancelUrl?: string;
}

export interface CapturePaymentOptions {
  providerPaymentId: string;
  amountMinorUnit?: number; // Kısmi capture için
}

export interface RefundOptions {
  providerPaymentId: string;
  /** Minor unit cinsinden iade tutarı (null = tam iade) */
  amountMinorUnit?: number;
  reason?: string;
  orderId: string;
}

export interface RefundResult {
  providerRefundId: string;
  status: "pending" | "succeeded" | "failed";
  amountMinorUnit: number;
}

export interface WebhookValidationOptions {
  rawBody: string | Buffer;
  signature: string;
  headers: Record<string, string>;
}

export interface PaymentProvider {
  /** Ödeme niyeti oluştur */
  createPaymentIntent(options: CreatePaymentIntentOptions): Promise<PaymentIntent>;

  /** Ödemeyi yakala (capture) */
  capturePayment(options: CapturePaymentOptions): Promise<{ status: string }>;

  /** İade başlat */
  refund(options: RefundOptions): Promise<RefundResult>;

  /** Webhook imzasını doğrula */
  validateWebhook(options: WebhookValidationOptions): Promise<boolean>;

  /** Webhook olayını parse et */
  parseWebhookEvent(rawBody: string | Buffer): Promise<{
    type: "payment.succeeded" | "payment.failed" | "refund.succeeded" | string;
    providerPaymentId: string;
    orderId?: string;
    amountMinorUnit?: number;
    metadata?: Record<string, unknown>;
  }>;

  /** Sağlayıcı adı */
  readonly name: string;
}
