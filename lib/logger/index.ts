// lib/logger/index.ts
// Pino tabanlı yapılandırılmış logger.
// Her istek correlation ID alır; hassas veriler maskelenir.

import pino from "pino";
import { env } from "@/lib/env";

const isDevelopment = env.NODE_ENV === "development";

export const logger = pino({
  level: env.LOG_LEVEL,
  ...(isDevelopment
    ? {
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "HH:MM:ss",
            ignore: "pid,hostname",
          },
        },
      }
    : {
        // Production: JSON formatı, ECS uyumlu
        timestamp: pino.stdTimeFunctions.isoTime,
        formatters: {
          level(label) {
            return { level: label };
          },
        },
      }),

  // Hassas alanları maskele
  redact: {
    paths: [
      "password",
      "passwordHash",
      "secret",
      "token",
      "accessToken",
      "refreshToken",
      "apiKey",
      "authorization",
      "cookie",
      "*.password",
      "*.secret",
      "*.token",
      "*.apiKey",
      "*.accessKey",
      "*.secretKey",
    ],
    censor: "[REDACTED]",
  },
});

/**
 * İstek bazlı child logger oluşturur.
 * Her istek için correlation ID ekler.
 */
export function createRequestLogger(correlationId: string, path?: string) {
  return logger.child({ correlationId, path });
}

export type Logger = typeof logger;
