import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "quiet";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-[var(--accent)] text-[var(--on-accent)] shadow-[0_1px_0_rgba(18,22,25,0.25),0_10px_24px_-12px_var(--accent)] hover:brightness-[1.06] active:translate-y-px",
  secondary: "border-2 border-ink bg-plate text-ink hover:bg-ink hover:text-white active:translate-y-px",
  quiet: "text-ink underline decoration-2 underline-offset-4 hover:decoration-[var(--accent)]",
};

const BASE =
  "signage inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[1.12rem] transition-[background,color,filter,transform,box-shadow] duration-200 disabled:pointer-events-none disabled:opacity-50";

export function ButtonLink({
  variant = "primary",
  className = "",
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; children: ReactNode }) {
  return (
    <Link className={`${BASE} ${VARIANTS[variant]} ${variant === "quiet" ? "px-0 py-1" : ""} ${className}`} {...props}>
      {children}
    </Link>
  );
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={`${BASE} ${VARIANTS[variant]} ${variant === "quiet" ? "px-0 py-1" : ""} ${className}`} {...props} />;
}
