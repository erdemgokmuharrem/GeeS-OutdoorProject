import { type DefaultSession } from "next-auth";

declare module "next-auth" {
  /**
   * Session içindeki user nesnesi (session.user) üzerine ek özellikler tanımlanır.
   */
  interface Session {
    user: {
      id: string;
      role: string;
    } & DefaultSession["user"];
  }

  /**
   * User veritabanından/jwt'den dönen model üzerine ek özellikler tanımlanır.
   */
  interface User {
    role: string;
  }
}
