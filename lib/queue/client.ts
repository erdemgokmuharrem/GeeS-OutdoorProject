// lib/queue/client.ts
// Redis bağlantısı — BullMQ ve genel önbellek için paylaşılan singleton.

import Redis from "ioredis";
import { env } from "@/lib/env";

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined;
};

function createRedisClient(url: string): Redis {
  const client = new Redis(url, {
    maxRetriesPerRequest: null, // BullMQ için zorunlu
    enableReadyCheck: false,
    lazyConnect: true,
    retryStrategy(times) {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
  });

  client.on("error", (err) => {
    // Log hatası — circular import önlemek için console kullan
    console.error("[Redis] Connection error:", err.message);
  });

  return client;
}

export const redis =
  globalForRedis.redis ??
  createRedisClient(env.REDIS_URL);

if (env.NODE_ENV !== "production") {
  globalForRedis.redis = redis;
}

/**
 * Worker process için ayrı Redis bağlantısı.
 * BullMQ blocking command'ları için gerekli.
 */
export function createWorkerRedis(): Redis {
  return createRedisClient(env.WORKER_REDIS_URL ?? env.REDIS_URL);
}
