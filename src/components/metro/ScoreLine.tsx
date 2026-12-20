/** Пороги ЕНТ как станции на линии баллов от 0 до 140. */
export function ScoreLine() {
  const at = (v: number) => `${(v / 140) * 100}%`;
  const stops = [50, 65, 70, 75];
  return (
    <figure className="relative pb-20 pt-12">
      <div className="relative h-[8px] rounded-full bg-ink" aria-hidden="true">
        <span className="absolute inset-y-0 rounded-full bg-[var(--accent)]" style={{ left: at(50), right: 0 }} />
        {[0, 140].map((v) => (
          <span key={v} className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[4px] border-ink bg-white" style={{ left: at(v) }} />
        ))}
        {stops.map((v) => (
          <span key={v} className="absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[5px] border-ink bg-white" style={{ left: at(v) }} />
        ))}
      </div>
      <div className="signage tnum absolute inset-x-0 top-0 text-[1.35rem] leading-none" aria-hidden="true">
        <span className="absolute left-0">0</span>
        <span className="absolute -translate-x-1/2" style={{ left: at(50) }}>50</span>
        <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: at(70) }}>65 · 70 · 75</span>
        <span className="absolute right-0">140</span>
      </div>
      <figcaption className="signage absolute inset-x-0 top-[4.6rem] text-[0.98rem] leading-snug text-ink-2">
        <span className="absolute -translate-x-full pr-3 text-right" style={{ left: at(50) }}>
          50 — большинство
          <br />
          вузов
        </span>
        <span className="absolute pl-1" style={{ left: at(65) }}>
          65 — национальные вузы, 70 — медицина,
          <br />
          75 — педагогика и право
        </span>
      </figcaption>
    </figure>
  );
}
