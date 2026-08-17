"use client";

import { useActionState } from "react";
import { authenticate } from "@/lib/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { useFormStatus } from "react-dom";

export function LoginForm() {
  const [errorMessage, formAction] = useActionState(
    authenticate,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <label
          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          htmlFor="email"
        >
          E-posta Adresi
        </label>
        <input
          className="flex h-10 w-full rounded-md border border-[var(--color-charcoal-300)] bg-white px-3 py-2 text-sm placeholder:text-[var(--color-text-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-forest-600)] disabled:cursor-not-allowed disabled:opacity-50"
          id="email"
          type="email"
          name="email"
          placeholder="isim@ornek.com"
          required
        />
      </div>
      <div className="space-y-2">
        <label
          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          htmlFor="password"
        >
          Parola
        </label>
        <input
          className="flex h-10 w-full rounded-md border border-[var(--color-charcoal-300)] bg-white px-3 py-2 text-sm placeholder:text-[var(--color-text-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-forest-600)] disabled:cursor-not-allowed disabled:opacity-50"
          id="password"
          type="password"
          name="password"
          required
        />
      </div>
      
      {errorMessage && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-500 flex items-center gap-2" aria-live="polite">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          {errorMessage}
        </div>
      )}

      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button 
      className="w-full mt-4" 
      type="submit" 
      isLoading={pending}
      loadingText="Giriş yapılıyor..."
    >
      Giriş Yap
    </Button>
  );
}
