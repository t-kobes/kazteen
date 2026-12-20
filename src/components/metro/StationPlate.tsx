import type { ReactNode } from "react";

/**
 * Эмалевая табличка станции: белая пластина, тонкий кант и полоса цвета линии по верху.
 * Без теней и стопок — это табличка, а не карточка.
 */
export function StationPlate({
  children,
  as: Tag = "h1",
  className = "",
  size = "text-[clamp(2.5rem,5.4vw,4.3rem)]",
}: {
  children: ReactNode;
  as?: "h1" | "h2";
  className?: string;
  size?: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-[var(--radius-plate)] border border-rule bg-plate px-5 pb-5 pt-7 md:px-7 md:pb-6 md:pt-8 ${className}`}>
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[6px] bg-[var(--accent)] transition-colors duration-500" />
      <Tag className={`display ${size}`}>{children}</Tag>
    </div>
  );
}
