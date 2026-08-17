// app/api/health/route.ts
// Sağlık kontrolü endpointi — DB ve Redis bağlantısını doğrular.
// Uptime monitor ve load balancer health check için kullanılır.

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { redis } from "@/lib/queue/client";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface HealthCheck {
  status: "ok" | "degraded" | "down";
  timestamp: string;
  version: string;
  services: {
    database: "ok" | "error";
    redis: "ok" | "error";
  };
  uptime: number;
  environment: string;
}

export async function GET(): Promise<NextResponse<HealthCheck>> {
  const startTime = Date.now();

  // Veritabanı kontrolü
  let databaseStatus: "ok" | "error" = "error";
  try {
    await prisma.$queryRaw`SELECT 1`;
    databaseStatus = "ok";
  } catch {
    // DB hata logu production'da zaten olacak
  }

  // Redis kontrolü
  let redisStatus: "ok" | "error" = "error";
  try {
    const pong = await redis.ping();
    if (pong === "PONG") redisStatus = "ok";
  } catch {
    // Redis hata logu
  }

  const allOk = databaseStatus === "ok" && redisStatus === "ok";
  const anyOk = databaseStatus === "ok" || redisStatus === "ok";

  const overallStatus = allOk ? "ok" : anyOk ? "degraded" : "down";

  const response: HealthCheck = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    version: process.env["npm_package_version"] ?? "0.1.0",
    services: {
      database: databaseStatus,
      redis: redisStatus,
    },
    uptime: process.uptime(),
    environment: process.env["NODE_ENV"] ?? "unknown",
  };

  const httpStatus = overallStatus === "ok" ? 200 : overallStatus === "degraded" ? 207 : 503;

  return NextResponse.json(response, {
    status: httpStatus,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "X-Response-Time": `${Date.now() - startTime}ms`,
    },
  });
}
