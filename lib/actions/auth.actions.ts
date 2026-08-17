"use server";

import { signIn } from "@/lib/auth";
import { AuthError } from "next-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { headers } from "next/headers";

export async function authenticate(
  prevState: string | undefined,
  formData: FormData,
): Promise<string | undefined> {
  try {
    const headersList = await headers();
    const ip = headersList.get("x-forwarded-for") || "unknown-ip";
    
    // IP tabanlı 1 dakikada max 5 giriş denemesi
    const rateLimit = await checkRateLimit(`login_attempt_${ip}`, 5, 60 * 1000);
    
    if (!rateLimit.success) {
      return "Çok fazla giriş denemesi yaptınız. Lütfen 1 dakika sonra tekrar deneyin.";
    }

    await signIn("credentials", formData);
    return undefined;
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return "E-posta veya parola hatalı.";
        default:
          return "Giriş yapılırken bir hata oluştu.";
      }
    }
    throw error;
  }
}
