// components/ui/skeleton.tsx
import { clsx } from "clsx";
import type { HTMLAttributes } from "react";

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx(
        "animate-skeleton rounded-md bg-[var(--color-charcoal-200)]",
        className
      )}
      aria-hidden="true"
      {...props}
    />
  );
}
