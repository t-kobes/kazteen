"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { LogoMark } from "./Logo";
import { NAV } from "./nav";
import { authClient } from "@/lib/auth-client";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { data: session } = authClient.useSession();
  const account = session ? { href: "/plan", label: "Мой план" } : { href: "/login", label: "Войти" };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-ground/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-6 px-5 md:px-8">
        <Link href="/" className="flex items-center gap-2.5 rounded-sm" onClick={() => setOpen(false)}>
          <LogoMark />
          <span className="flex flex-col leading-none">
            <span className="text-[1.35rem] font-[900] tracking-[-0.02em]">KTC</span>
            <span className="signage hidden text-[0.72rem] text-ink-3 sm:block">KazTeenCommunity</span>
          </span>
        </Link>

        <nav aria-label="Основная навигация" className="ml-auto hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className="signage rounded-full px-3.5 py-2 text-[1.02rem] text-ink-2 transition-colors hover:bg-plate hover:text-ink aria-[current=page]:bg-ink aria-[current=page]:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Link
          href={account.href}
          className="signage hidden rounded-full border-2 border-ink px-4 py-1.5 text-[1rem] transition-colors hover:bg-ink hover:text-white md:inline-flex"
        >
          {account.label}
        </Link>

        <button
          type="button"
          className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-full md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Закрыть меню" : "Открыть меню"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" strokeWidth={2.25} /> : <Menu className="h-6 w-6" strokeWidth={2.25} />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Меню" className="border-t border-rule bg-plate md:hidden">
          <ul className="mx-auto max-w-[1240px] px-5 py-3">
            {[...NAV, account].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="signage flex items-center justify-between border-b border-rule py-3.5 text-[1.3rem] last:border-0 aria-[current=page]:text-[var(--accent)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
