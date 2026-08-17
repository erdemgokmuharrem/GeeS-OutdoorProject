// lib/env.ts
// Environment değişkenlerini @t3-oss/env-nextjs ile doğrular.
// Bu dosya sunucu ve istemci tarafında farklı değişkenleri yönetir.
// İmport edildiğinde geçersiz env → başlatma hatası ile durdurur.

import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  /**
   * Sunucu tarafında kullanılabilir değişkenler (gizli tutulabilir)
   */
  server: {
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

    // Veritabanı
    DATABASE_URL: z.string().url(),
    DATABASE_DIRECT_URL: z.string().url().optional(),

    // Redis
    REDIS_URL: z.string().url(),
    WORKER_REDIS_URL: z.string().url().optional(),
    WORKER_CONCURRENCY: z.coerce.number().int().positive().default(5),

    // Auth
    AUTH_SECRET: z.string().min(32),

    // Depolama
    STORAGE_PROVIDER: z.enum(["local", "s3", "r2", "minio"]).default("local"),
    STORAGE_LOCAL_BASE_PATH: z.string().default("public/uploads"),
    STORAGE_LOCAL_BASE_URL: z.string().url().default("http://localhost:3000/uploads"),
    // S3-uyumlu opsiyonel:
    STORAGE_S3_ACCESS_KEY: z.string().optional(),
    STORAGE_S3_SECRET_KEY: z.string().optional(),
    STORAGE_S3_REGION: z.string().optional(),
    STORAGE_S3_BUCKET: z.string().optional(),
    STORAGE_S3_ENDPOINT: z.string().url().optional(),
    STORAGE_S3_PUBLIC_URL: z.string().url().optional(),
    STORAGE_S3_FORCE_PATH_STYLE: z
      .string()
      .transform((v) => v === "true")
      .default(false),

    // Cloudinary Depolama (Prod)
    CLOUDINARY_CLOUD_NAME: z.string().optional(),
    CLOUDINARY_API_KEY: z.string().optional(),
    CLOUDINARY_API_SECRET: z.string().optional(),

    // E-posta
    EMAIL_PROVIDER: z.enum(["mock", "resend", "sendgrid", "ses"]).default("mock"),
    EMAIL_LOG: z
      .string()
      .transform((v) => v === "true")
      .default(true),
    EMAIL_RESEND_API_KEY: z.string().optional(),
    EMAIL_FROM_ADDRESS: z.string().email().optional(),
    EMAIL_FROM_NAME: z.string().optional(),

    // Ödeme
    PAYMENT_PROVIDER: z.enum(["mock", "iyzico", "stripe", "paytr"]).default("mock"),
    IYZICO_API_KEY: z.string().optional(),
    IYZICO_SECRET_KEY: z.string().optional(),
    IYZICO_BASE_URL: z.string().url().optional(),
    STRIPE_SECRET_KEY: z.string().optional(),
    STRIPE_WEBHOOK_SECRET: z.string().optional(),

    // Kargo
    SHIPPING_PROVIDER: z.enum(["mock"]).default("mock"),

    // XML
    XML_CREDENTIAL_ENCRYPTION_KEY: z.string().min(16),
    XML_MAX_FILE_SIZE_MB: z.coerce.number().int().positive().default(50),
    XML_MAX_DOWNLOAD_TIMEOUT_MS: z.coerce.number().int().positive().default(30000),
    XML_MAX_REDIRECTS: z.coerce.number().int().nonnegative().default(3),
    XML_MAX_NODE_DEPTH: z.coerce.number().int().positive().default(50),
    XML_MAX_TEXT_LENGTH: z.coerce.number().int().positive().default(10000),

    // Feed token
    FEED_TOKEN_SECRET: z.string().min(16),

    // Logging
    LOG_LEVEL: z.enum(["trace", "debug", "info", "warn", "error"]).default("info"),
  },

  /**
   * İstemci tarafında kullanılabilir değişkenler (NEXT_PUBLIC_ prefix zorunlu)
   */
  client: {
    NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
    NEXT_PUBLIC_APP_NAME: z.string().default("Outdoor Store"),
  },

  /**
   * process.env'den değerleri bağla
   */
  runtimeEnv: {
    NODE_ENV: process.env["NODE_ENV"],
    DATABASE_URL: process.env["DATABASE_URL"],
    DATABASE_DIRECT_URL: process.env["DATABASE_DIRECT_URL"],
    REDIS_URL: process.env["REDIS_URL"],
    WORKER_REDIS_URL: process.env["WORKER_REDIS_URL"],
    WORKER_CONCURRENCY: process.env["WORKER_CONCURRENCY"],
    AUTH_SECRET: process.env["AUTH_SECRET"],
    STORAGE_PROVIDER: process.env["STORAGE_PROVIDER"],
    STORAGE_LOCAL_BASE_PATH: process.env["STORAGE_LOCAL_BASE_PATH"],
    STORAGE_LOCAL_BASE_URL: process.env["STORAGE_LOCAL_BASE_URL"],
    STORAGE_S3_ACCESS_KEY: process.env["STORAGE_S3_ACCESS_KEY"],
    STORAGE_S3_SECRET_KEY: process.env["STORAGE_S3_SECRET_KEY"],
    STORAGE_S3_REGION: process.env["STORAGE_S3_REGION"],
    STORAGE_S3_BUCKET: process.env["STORAGE_S3_BUCKET"],
    STORAGE_S3_ENDPOINT: process.env["STORAGE_S3_ENDPOINT"],
    STORAGE_S3_PUBLIC_URL: process.env["STORAGE_S3_PUBLIC_URL"],
    STORAGE_S3_FORCE_PATH_STYLE: process.env["STORAGE_S3_FORCE_PATH_STYLE"],
    CLOUDINARY_CLOUD_NAME: process.env["CLOUDINARY_CLOUD_NAME"],
    CLOUDINARY_API_KEY: process.env["CLOUDINARY_API_KEY"],
    CLOUDINARY_API_SECRET: process.env["CLOUDINARY_API_SECRET"],
    EMAIL_PROVIDER: process.env["EMAIL_PROVIDER"],
    EMAIL_LOG: process.env["EMAIL_LOG"],
    EMAIL_RESEND_API_KEY: process.env["EMAIL_RESEND_API_KEY"],
    EMAIL_FROM_ADDRESS: process.env["EMAIL_FROM_ADDRESS"],
    EMAIL_FROM_NAME: process.env["EMAIL_FROM_NAME"],
    PAYMENT_PROVIDER: process.env["PAYMENT_PROVIDER"],
    IYZICO_API_KEY: process.env["IYZICO_API_KEY"],
    IYZICO_SECRET_KEY: process.env["IYZICO_SECRET_KEY"],
    IYZICO_BASE_URL: process.env["IYZICO_BASE_URL"],
    STRIPE_SECRET_KEY: process.env["STRIPE_SECRET_KEY"],
    STRIPE_WEBHOOK_SECRET: process.env["STRIPE_WEBHOOK_SECRET"],
    SHIPPING_PROVIDER: process.env["SHIPPING_PROVIDER"],
    XML_CREDENTIAL_ENCRYPTION_KEY: process.env["XML_CREDENTIAL_ENCRYPTION_KEY"],
    XML_MAX_FILE_SIZE_MB: process.env["XML_MAX_FILE_SIZE_MB"],
    XML_MAX_DOWNLOAD_TIMEOUT_MS: process.env["XML_MAX_DOWNLOAD_TIMEOUT_MS"],
    XML_MAX_REDIRECTS: process.env["XML_MAX_REDIRECTS"],
    XML_MAX_NODE_DEPTH: process.env["XML_MAX_NODE_DEPTH"],
    XML_MAX_TEXT_LENGTH: process.env["XML_MAX_TEXT_LENGTH"],
    FEED_TOKEN_SECRET: process.env["FEED_TOKEN_SECRET"],
    LOG_LEVEL: process.env["LOG_LEVEL"],
    NEXT_PUBLIC_APP_URL: process.env["NEXT_PUBLIC_APP_URL"],
    NEXT_PUBLIC_APP_NAME: process.env["NEXT_PUBLIC_APP_NAME"],
  },

  /**
   * Test/CI ortamında eksik değişkenleri görmezden gel
   */
  skipValidation: process.env["SKIP_ENV_VALIDATION"] === "true",

  /**
   * Boş string'i eksik değişken olarak ele al
   */
  emptyStringAsUndefined: true,
});
