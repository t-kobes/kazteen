import { Fragment, type ReactNode } from "react";

/**
 * Безопасный мини-Markdown для ответов наставника: абзацы, списки, заголовки,
 * **жирный**, [ссылки](url) и голые URL. Без HTML — только React-узлы.
 */
export function RichText({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, "").split(/\n{2,}/);
  return (
    <div className="space-y-3 text-[1.05rem] leading-[1.55]">
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </div>
  );
}

function Block({ block }: { block: string }) {
  const lines = block.split("\n").filter((l) => l.trim() !== "");
  if (lines.length === 0) return null;

  if (lines.every((l) => /^\s*[-*•]\s+/.test(l))) {
    return (
      <ul className="list-disc space-y-1 pl-5 marker:text-[var(--accent)]">
        {lines.map((l, i) => (
          <li key={i}>{inline(l.replace(/^\s*[-*•]\s+/, ""))}</li>
        ))}
      </ul>
    );
  }
  if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l))) {
    return (
      <ol className="list-decimal space-y-1 pl-6 marker:font-[700]">
        {lines.map((l, i) => (
          <li key={i}>{inline(l.replace(/^\s*\d+[.)]\s+/, ""))}</li>
        ))}
      </ol>
    );
  }
  const heading = lines[0].match(/^#{1,4}\s+(.*)$/);
  if (heading) {
    return (
      <>
        <h3 className="pt-1 text-[1.15rem] font-[800]">{inline(heading[1])}</h3>
        {lines.length > 1 && <Block block={lines.slice(1).join("\n")} />}
      </>
    );
  }
  return (
    <p>
      {lines.map((l, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {inline(l)}
        </Fragment>
      ))}
    </p>
  );
}

const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\((https?:\/\/[^)\s]+)\)|https?:\/\/[^\s)]+)/g;

function inline(s: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of s.matchAll(TOKEN)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(s.slice(last, idx));
    const tok = m[0];
    if (tok.startsWith("**")) {
      out.push(
        <strong key={idx} className="font-[760]">
          {tok.slice(2, -2)}
        </strong>,
      );
    } else if (tok.startsWith("[")) {
      const label = tok.slice(1, tok.indexOf("]"));
      out.push(<ExtLink key={idx} href={m[2]!}>{label}</ExtLink>);
    } else {
      out.push(<ExtLink key={idx} href={tok}>{tok.replace(/^https?:\/\/(www\.)?/, "")}</ExtLink>);
    }
    last = idx + tok.length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener nofollow" className="underline decoration-[var(--accent)] decoration-2 underline-offset-2 hover:text-[var(--accent)]">
      {children}
    </a>
  );
}
