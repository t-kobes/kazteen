"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { LINE_BY_ID, type LineId } from "@/lib/ent/lines";
import { buildFan, DIAGRAM_ORDER, FAN_COMPACT, FAN_WIDE, type FanLayout } from "@/lib/metro/fan";
import { LineBullet } from "./LineBullet";

interface DiagramProps {
  /** Линии, которые «горят» (например, по результату теста). Остальные гаснут. */
  lit?: LineId[];
  /** Красить акцент всей страницы в цвет выбранной линии. */
  floodAccent?: boolean;
  animate?: boolean;
  caption?: boolean;
  className?: string;
  label?: string;
}

export function setPageAccent(id: LineId | null) {
  const root = document.documentElement;
  if (!id) {
    root.style.removeProperty("--accent");
    root.style.removeProperty("--on-accent");
    return;
  }
  const line = LINE_BY_ID[id];
  root.style.setProperty("--accent", line.color);
  root.style.setProperty("--on-accent", line.onColor);
}

interface MetroState {
  active: LineId | null;
  pinned: LineId | null;
  lit: LineId[];
  stateOf: (id: LineId) => "on" | "off";
  setHover: (id: LineId | null) => void;
  select: (id: LineId) => void;
}

const MetroContext = createContext<MetroState | null>(null);

/** Общее состояние схемы: подпись и легенду можно поставить отдельно от самой схемы. */
export function MetroScope({ lit = [], floodAccent = true, children }: { lit?: LineId[]; floodAccent?: boolean; children: ReactNode }) {
  const [hover, setHover] = useState<LineId | null>(null);
  const [pinned, setPinned] = useState<LineId | null>(null);
  const active = hover ?? pinned;
  const litKey = lit.join(",");

  useEffect(() => {
    if (!floodAccent) return;
    setPageAccent(active ?? (lit[0] || null));
    // lit сравниваем по строковому ключу, чтобы не дёргать акцент на каждом рендере
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, litKey, floodAccent]);

  useEffect(
    () => () => {
      if (floodAccent) setPageAccent(null);
    },
    [floodAccent],
  );

  const value = useMemo<MetroState>(
    () => ({
      active,
      pinned,
      lit,
      stateOf: (id) => (active ? (id === active ? "on" : "off") : lit.length ? (lit.includes(id) ? "on" : "off") : "on"),
      setHover,
      select: (id) => setPinned((p) => (p === id ? null : id)),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [active, pinned, litKey],
  );
  return <MetroContext.Provider value={value}>{children}</MetroContext.Provider>;
}

function useMetro() {
  const ctx = useContext(MetroContext);
  if (!ctx) throw new Error("Diagram вне MetroScope");
  return ctx;
}

export function Diagram(props: DiagramProps) {
  const ctx = useContext(MetroContext);
  if (ctx) return <DiagramFigure {...props} />;
  return (
    <MetroScope lit={props.lit} floodAccent={props.floodAccent}>
      <DiagramFigure {...props} />
    </MetroScope>
  );
}

function DiagramFigure({
  animate = true,
  caption = true,
  className = "",
  label = "Схема профильных пар ЕНТ: 12 пар и творческий экзамен расходятся из одной точки",
}: DiagramProps) {
  const wide = useMemo(() => buildFan(FAN_WIDE), []);
  const compact = useMemo(() => buildFan(FAN_COMPACT), []);
  const { stateOf, active, setHover, select } = useMetro();
  const svgProps = { stateOf, active, onHover: setHover, onSelect: select };

  return (
    <figure className={`metro ${animate ? "metro-draw" : ""} ${className}`}>
      <svg
        viewBox={`0 0 ${wide.width} ${wide.height}`}
        className="hidden h-auto w-full select-none sm:block"
        role="img"
        aria-label={label}
      >
        <Tracks layout={wide} variant="wide" {...svgProps} />
      </svg>
      <svg
        viewBox={`0 0 ${compact.width} ${compact.height}`}
        className="block h-auto w-full select-none sm:hidden"
        role="img"
        aria-label={label}
      >
        <Tracks layout={compact} variant="compact" {...svgProps} />
      </svg>
      {caption && (
        <figcaption className="mt-5">
          <DiagramLegend />
        </figcaption>
      )}
    </figure>
  );
}

/** Кружки линий (клавиатурный доступ к схеме) и подпись выбранной линии. */
export function DiagramLegend({ className = "", bullet = "md" }: { className?: string; bullet?: "sm" | "md" }) {
  const { stateOf, setHover, select, pinned, active, lit } = useMetro();
  return (
    <div className={className}>
      <div role="group" aria-label="Линии" className="flex flex-wrap gap-1.5">
        {DIAGRAM_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => select(id)}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHover(id)}
            onPointerLeave={() => setHover(null)}
            aria-pressed={pinned === id}
            aria-label={LINE_BY_ID[id].name}
            className="rounded-full p-0.5 transition-transform hover:-translate-y-0.5 aria-pressed:ring-2 aria-pressed:ring-ink aria-pressed:ring-offset-2 aria-pressed:ring-offset-ground"
          >
            <LineBullet id={id} size={bullet} dim={stateOf(id) !== "on"} />
          </button>
        ))}
      </div>
      <LineCaption id={active ?? (lit.length === 1 ? lit[0] : null)} />
    </div>
  );
}

function LineCaption({ id }: { id: LineId | null }) {
  if (!id) {
    return (
      <p className="mt-4 text-ink-2">
        Нажми на линию или кружок — увидишь, куда ведёт пара. Пересадок нет: пару выбирают один раз
        на весь год.
      </p>
    );
  }
  const line = LINE_BY_ID[id];
  return (
    <div className="mt-4 min-h-[6.5rem]" aria-live="polite">
      <p className="flex items-center gap-2 text-[1.15rem] font-[700]">
        <LineBullet id={id} size="sm" />
        {line.name}
      </p>
      <p className="mt-1.5 text-ink-2">
        {line.stations.map((s) => s.name).join(" · ")}
      </p>
      <Link
        href={`/navigator/${id}`}
        className="signage mt-2 inline-flex items-center gap-1 text-[1.02rem] underline decoration-2 underline-offset-4"
        style={{ textDecorationColor: line.color }}
      >
        Все станции линии <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

function Tracks({
  layout,
  variant,
  stateOf,
  active,
  onHover,
  onSelect,
}: {
  layout: FanLayout;
  variant: "wide" | "compact";
  stateOf: (id: LineId) => "on" | "off";
  active: LineId | null;
  onHover: (id: LineId | null) => void;
  onSelect: (id: LineId) => void;
}) {
  const wide = variant === "wide";
  const base = wide ? 6 : 5;
  const r = wide ? 15 : 13;
  const { hub } = layout;

  // Выбранная линия рисуется последней — поверх остальных.
  const ordered = active ? [...layout.tracks.filter((t) => t.id !== active), ...layout.tracks.filter((t) => t.id === active)] : layout.tracks;

  return (
    <>
      {ordered.map((t) => {
        const line = LINE_BY_ID[t.id];
        const on = stateOf(t.id) === "on";
        const stroke = on ? line.color : "var(--color-mute)";
        const width = active === t.id ? base + 2.5 : base;
        return (
          <g
            key={t.id}
            style={{ "--i": t.index } as React.CSSProperties}
            className="cursor-pointer"
            onPointerEnter={(e) => e.pointerType === "mouse" && onHover(t.id)}
            onPointerLeave={() => onHover(null)}
            onClick={() => onSelect(t.id)}
          >
            <path d={t.d} fill="none" stroke="transparent" strokeWidth={wide ? 26 : 22} pointerEvents="stroke" />
            <path
              data-line
              data-track
              pathLength={1}
              d={t.d}
              fill="none"
              stroke={stroke}
              strokeWidth={width}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {t.id === "te" && on && (
              <path data-track pathLength={1} d={t.d} fill="none" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" strokeDasharray="none" />
            )}
            {wide &&
              t.stations.map((s, j) =>
                s.interchange ? (
                  <circle key={j} cx={s.x} cy={t.y} r={5.5} fill="#fff" stroke={on ? "var(--color-ink)" : "var(--color-mute)"} strokeWidth={2.75}>
                    <title>{s.name}</title>
                  </circle>
                ) : (
                  <rect key={j} x={s.x - 1.75} y={t.y + 2} width={3.5} height={8} rx={1} fill={stroke}>
                    <title>{s.name}</title>
                  </rect>
                ),
              )}
            {wide && (
              <text
                x={Math.max(t.tailStart + 12, 304)}
                y={t.y - 10}
                className="signage"
                fontSize={12.5}
                fill={on ? "var(--color-ink)" : "var(--color-ink-3)"}
              >
                {line.name}
              </text>
            )}
            <g data-terminus>
              <circle cx={layout.terminusX} cy={t.y} r={r} fill={on ? line.color : "var(--color-mute)"} />
              <text
                x={layout.terminusX}
                y={t.y + (wide ? 4.6 : 4.2)}
                textAnchor="middle"
                className="signage"
                fontWeight={800}
                fontSize={wide ? 12.5 : 11.5}
                fill={on ? line.onColor : "var(--color-ink-2)"}
              >
                {line.code}
              </text>
              <circle cx={layout.terminusX} cy={t.y} r={r + 6} fill="transparent" />
            </g>
          </g>
        );
      })}

      <rect
        x={hub.x - (wide ? 15 : 12)}
        y={hub.top}
        width={wide ? 30 : 24}
        height={hub.bottom - hub.top}
        rx={wide ? 15 : 12}
        fill="#fff"
        stroke="var(--color-ink)"
        strokeWidth={wide ? 5 : 4}
      />
      <text
        x={hub.x - (wide ? 15 : 12)}
        y={hub.top - 12}
        className="signage"
        fontWeight={800}
        fontSize={wide ? 16 : 14}
        fill="var(--color-ink)"
      >
        Ты здесь
      </text>
    </>
  );
}
