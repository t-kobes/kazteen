import { LINE_BY_ID, type LineId } from "@/lib/ent/lines";

const SIZES = {
  sm: "h-6 min-w-6 text-[0.72rem]",
  md: "h-8 min-w-8 text-[0.86rem]",
  lg: "h-11 min-w-11 text-[1.1rem]",
  xl: "h-16 min-w-16 text-[1.55rem]",
} as const;

export function LineBullet({
  id,
  size = "md",
  dim = false,
  className = "",
}: {
  id: LineId;
  size?: keyof typeof SIZES;
  dim?: boolean;
  className?: string;
}) {
  const line = LINE_BY_ID[id];
  return (
    <span
      aria-hidden="true"
      className={`signage inline-flex shrink-0 items-center justify-center rounded-full px-1 leading-none ${SIZES[size]} ${className}`}
      style={{
        background: dim ? "var(--color-mute)" : line.color,
        color: dim ? "var(--color-ink-2)" : line.onColor,
        fontWeight: 800,
      }}
    >
      {line.code}
    </span>
  );
}
