import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/giris-yap",
    error: "/giris-yap", // Hata durumunda buraya yönlendir
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isAdminPath = nextUrl.pathname.startsWith("/admin");
      
      if (isAdminPath) {
        if (isLoggedIn) {
          // İleride detaylı rol kontrolü middleware içinde veya server componentlarda yapılacak
          return true;
        }
        return false; // Redirect to login
      }
      
      return true;
    },
  },
  providers: [], // auth.ts içinde eklenecek (Bcrypt vs burada olamaz edge compatibility için)
} satisfies NextAuthConfig;
