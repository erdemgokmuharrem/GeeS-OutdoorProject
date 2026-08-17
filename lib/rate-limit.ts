// lib/rate-limit.ts
// Basit in-memory rate limiter — Faz 2 (Geliştirme için)
// Production'da Redis tabanlı bir rate limiter (örn: @upstash/ratelimit) kullanılmalıdır.

interface RateLimitInfo {
  count: number;
  resetTime: number;
}

const store = new Map<string, RateLimitInfo>();

export async function checkRateLimit(
  key: string,
  limit: number = 5,
  windowMs: number = 60 * 1000 // 1 dakika
): Promise<{ success: boolean; limit: number; remaining: number; reset: number }> {
  const now = Date.now();
  const info = store.get(key) ?? { count: 0, resetTime: now + windowMs };

  // Süre dolduysa sıfırla
  if (now > info.resetTime) {
    info.count = 0;
    info.resetTime = now + windowMs;
  }

  // Limiti kontrol et
  const success = info.count < limit;
  
  if (success) {
    info.count++;
  }
  
  store.set(key, info);

  return {
    success,
    limit,
    remaining: Math.max(0, limit - info.count),
    reset: info.resetTime,
  };
}
