import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LogoMark } from "./Logo";
import { COMMUNITY, NAV } from "./nav";
import { CHECKED_AT, SOURCES } from "@/lib/ent/rules";

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-14 md:grid-cols-12 md:px-8">
        <div className="md:col-span-5">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-white p-1.5">
              <LogoMark className="h-8 w-8" />
            </span>
            <span className="text-[1.6rem] font-[900] tracking-[-0.02em]">KazTeenCommunity</span>
          </div>
          <p className="mt-4 max-w-[42ch] text-white/70">
            Сообщество и навигатор поступления для школьников Казахстана. Для ученика всё бесплатно.
          </p>
        </div>

        <nav aria-label="Разделы" className="md:col-span-3">
          <p className="signage text-[0.85rem] text-white/60">Разделы</p>
          <ul className="mt-3 space-y-2">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:underline">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/privacy" className="hover:underline">
                Конфиденциальность
              </Link>
            </li>
          </ul>
        </nav>

        <div className="md:col-span-4">
          <p className="signage text-[0.85rem] text-white/60">Сообщество</p>
          <ul className="mt-3 space-y-2">
            {COMMUNITY.map((c) => (
              <li key={c.href}>
                <a href={c.href} target="_blank" rel="noopener" className="inline-flex items-center gap-1 hover:underline">
                  {c.label}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto max-w-[1240px] px-5 py-5 md:px-8">
        <p className="max-w-[72ch] text-[0.9rem] text-white/60">
          Правила ЕНТ сверены {formatChecked(CHECKED_AT)} по{" "}
          <a href={SOURCES.testcenter.url} target="_blank" rel="noopener" className="underline hover:text-white">
            данным НЦТ
          </a>
          . Перед подачей документов перепроверь на testcenter.kz — правила обновляются каждый год.
        </p>
        </div>
      </div>
    </footer>
  );
}

function formatChecked(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}
