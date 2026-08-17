// components/ui/badge.tsx
import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";
import type { HTMLAttributes } from "react";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--color-charcoal-100)] text-[var(--color-charcoal-700)] ring-[var(--color-charcoal-200)]",
        success:
          "bg-emerald-50 text-emerald-700 ring-emerald-200",
        warning:
          "bg-amber-50 text-amber-700 ring-amber-200",
        danger:
          "bg-red-50 text-red-700 ring-red-200",
        info:
          "bg-blue-50 text-blue-700 ring-blue-200",
        forest:
          "bg-[var(--color-forest-100)] text-[var(--color-forest-700)] ring-[var(--color-forest-200)]",
        ember:
          "bg-[var(--color-ember-100)] text-[var(--color-ember-700)] ring-[var(--color-ember-200)]",
        earth:
          "bg-[var(--color-earth-100)] text-[var(--color-earth-700)] ring-[var(--color-earth-200)]",
        outline:
          "bg-transparent text-[var(--color-charcoal-700)] ring-[var(--color-charcoal-300)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, children, ...props }: BadgeProps) {
  return (
    <span className={clsx(badgeVariants({ variant }), className)} {...props}>
      {children}
    </span>
  );
}
