// components/ui/button.tsx
// Erişilebilir, varyant destekli Button bileşeni.

import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";

const buttonVariants = cva(
  // Temel stil
  [
    "inline-flex items-center justify-center gap-2",
    "rounded-lg font-medium text-sm",
    "transition-all duration-150",
    "focus-visible:outline-2 focus-visible:outline-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    "select-none",
  ],
  {
    variants: {
      variant: {
        primary: [
          "bg-[var(--color-forest-700)] text-white",
          "hover:bg-[var(--color-forest-800)]",
          "active:bg-[var(--color-forest-900)]",
          "focus-visible:outline-[var(--color-forest-700)]",
          "shadow-sm hover:shadow-md",
        ],
        secondary: [
          "bg-[var(--color-charcoal-100)] text-[var(--color-charcoal-800)]",
          "hover:bg-[var(--color-charcoal-200)]",
          "active:bg-[var(--color-charcoal-300)]",
          "focus-visible:outline-[var(--color-charcoal-600)]",
        ],
        outline: [
          "border border-[var(--color-charcoal-300)] bg-transparent text-[var(--color-charcoal-700)]",
          "hover:border-[var(--color-forest-600)] hover:text-[var(--color-forest-700)]",
          "hover:bg-[var(--color-forest-50)]",
          "focus-visible:outline-[var(--color-forest-600)]",
        ],
        ghost: [
          "bg-transparent text-[var(--color-charcoal-700)]",
          "hover:bg-[var(--color-charcoal-100)]",
          "focus-visible:outline-[var(--color-charcoal-600)]",
        ],
        danger: [
          "bg-red-600 text-white",
          "hover:bg-red-700",
          "active:bg-red-800",
          "focus-visible:outline-red-600",
          "shadow-sm hover:shadow-md",
        ],
        accent: [
          "bg-[var(--color-ember-500)] text-white",
          "hover:bg-[var(--color-ember-600)]",
          "active:bg-[var(--color-ember-700)]",
          "focus-visible:outline-[var(--color-ember-500)]",
          "shadow-sm hover:shadow-md",
        ],
        link: [
          "bg-transparent text-[var(--color-forest-700)] underline-offset-4",
          "hover:underline",
          "focus-visible:outline-[var(--color-forest-700)]",
          "p-0 h-auto",
        ],
      },
      size: {
        xs: "h-7 px-2.5 text-xs",
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-4 text-sm",
        lg: "h-11 px-6 text-base",
        xl: "h-12 px-8 text-base",
        icon: "h-9 w-9 p-0",
        "icon-sm": "h-7 w-7 p-0",
        "icon-lg": "h-11 w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Radix UI Slot — bileşeni farklı element olarak render et (örn: Link) */
  asChild?: boolean;
  /** Yükleme durumu — disabled + spinner gösterir */
  isLoading?: boolean;
  /** Yükleme metni (ekran okuyucu için) */
  loadingText?: string;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, asChild = false, isLoading, loadingText, children, disabled, ...props },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        className={clsx(buttonVariants({ variant, size }), className)}
        ref={ref}
        disabled={disabled ?? isLoading}
        aria-busy={isLoading}
        aria-live={isLoading ? "polite" : undefined}
        {...props}
      >
        {isLoading && (
          <svg
            className="h-4 w-4 animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {isLoading && loadingText ? (
          <>
            <span aria-hidden="true">{children}</span>
            <span className="sr-only">{loadingText}</span>
          </>
        ) : (
          children
        )}
      </Comp>
    );
  }
);

Button.displayName = "Button";
