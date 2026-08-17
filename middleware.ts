// middleware.ts
// Next.js Middleware — auth check ve güvenlik başlıkları.

import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { authConfig } from "@/lib/auth/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((request) => {
  const correlationId = nanoid(12);

  const response = NextResponse.next();

  // Correlation ID header'ı ekle (log izleme için)
  response.headers.set("X-Correlation-Id", correlationId);
  response.headers.set("X-Request-Id", correlationId);

  // Güvenlik başlıkları (next.config.ts'deki genel başlıklara ek)
  response.headers.set("X-DNS-Prefetch-Control", "on");
  response.headers.set("X-Download-Options", "noopen");
  response.headers.set("X-Permitted-Cross-Domain-Policies", "none");

  return response;
});

export const config = {
  matcher: [
    /*
     * Aşağıdakileri hariç tut:
     * - _next/static (statik dosyalar)
     * - _next/image (görsel optimizasyon)
     * - favicon.ico
     * - public klasörü
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
