import { LINES, type LineId } from "@/lib/ent/lines";

/** Порядок линий сверху вниз: соседние цвета не должны сливаться. */
export const DIAGRAM_ORDER: LineId[] = ["mf", "gya", "bh", "ip", "kl", "mi", "mg", "yai", "hf", "rl", "ig", "bg", "te"];

export interface FanConfig {
  width: number;
  hubX: number;
  bundleGap: number;
  trackGap: number;
  firstBend: number;
  /** Шаг сдвига изгибов: держит диагонали параллельными и не даёт им слипнуться. */
  diagStep: number;
  tailEnd: number;
  stationFrom: number;
  stationTo: number;
  padY: number;
}

export const FAN_WIDE: FanConfig = {
  width: 680,
  hubX: 56,
  bundleGap: 10,
  trackGap: 40,
  firstBend: 96,
  diagStep: 16,
  tailEnd: 596,
  stationFrom: 312,
  stationTo: 548,
  padY: 40,
};

export const FAN_COMPACT: FanConfig = {
  width: 360,
  hubX: 30,
  bundleGap: 8,
  trackGap: 36,
  firstBend: 58,
  diagStep: 14,
  tailEnd: 304,
  stationFrom: 252,
  stationTo: 282,
  padY: 34,
};

export interface FanTrack {
  id: LineId;
  index: number;
  d: string;
  y: number;
  /** Где кончается диагональ и начинается прямой хвост. */
  tailStart: number;
  stations: { x: number; interchange: boolean; name: string }[];
}

export interface FanLayout {
  width: number;
  height: number;
  hub: { x: number; y: number; top: number; bottom: number };
  tracks: FanTrack[];
  terminusX: number;
}

export function buildFan(cfg: FanConfig): FanLayout {
  const mid = (DIAGRAM_ORDER.length - 1) / 2; // 6
  const hubY = cfg.padY + mid * cfg.trackGap;
  const height = hubY * 2;
  const byId = Object.fromEntries(LINES.map((l) => [l.id, l]));

  const tracks = DIAGRAM_ORDER.map((id, index) => {
    const k = index - mid;
    const m = Math.abs(k);
    const yBundle = hubY + k * cfg.bundleGap;
    const yTrack = hubY + k * cfg.trackGap;
    let d: string;
    let tailStart: number;
    if (m === 0) {
      d = `M${cfg.hubX} ${hubY}H${cfg.tailEnd}`;
      tailStart = cfg.hubX;
    } else {
      const bend = cfg.firstBend + (mid - m) * (cfg.diagStep - cfg.bundleGap);
      tailStart = bend + m * (cfg.trackGap - cfg.bundleGap);
      d = `M${cfg.hubX} ${yBundle}H${bend}L${tailStart} ${yTrack}H${cfg.tailEnd}`;
    }
    const line = byId[id];
    const n = line.stations.length;
    const from = Math.max(cfg.stationFrom, tailStart + 24);
    const stations = line.stations.map((s, j) => ({
      x: n === 1 ? (from + cfg.stationTo) / 2 : from + (j * (cfg.stationTo - from)) / (n - 1),
      interchange: Boolean(s.interchange?.length),
      name: s.name,
    }));
    return { id, index, d, y: yTrack, tailStart, stations };
  });

  return {
    width: cfg.width,
    height,
    hub: {
      x: cfg.hubX,
      y: hubY,
      top: hubY - mid * cfg.bundleGap - 14,
      bottom: hubY + mid * cfg.bundleGap + 14,
    },
    tracks,
    terminusX: cfg.tailEnd + 20,
  };
}
