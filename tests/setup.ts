// tests/setup.ts
// Vitest global test setup

import "@testing-library/jest-dom";
import { vi } from "vitest";

// Prisma'yı mock et — unit testlerde gerçek DB kullanma
vi.mock("@/lib/db/client", () => ({
  prisma: {
    $queryRaw: vi.fn(),
    $transaction: vi.fn(),
    user: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    product: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
  },
}));

// Redis'i mock et
vi.mock("@/lib/queue/client", () => ({
  redis: {
    ping: vi.fn().mockResolvedValue("PONG"),
    get: vi.fn(),
    set: vi.fn(),
    del: vi.fn(),
    disconnect: vi.fn(),
  },
  createWorkerRedis: vi.fn(),
}));

// Pino logger'ı sessizleştir (test çıktısını temizler)
vi.mock("@/lib/logger", () => ({
  logger: {
    trace: vi.fn(),
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    child: vi.fn().mockReturnThis(),
  },
  createRequestLogger: vi.fn().mockReturnValue({
    trace: vi.fn(),
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  }),
}));

// console.error'ı test'te göster ama warn/log'u gizle
global.console.log = vi.fn();
global.console.warn = vi.fn();
