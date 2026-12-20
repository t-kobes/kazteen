import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[860px] px-5 py-20 md:px-8">
      <p className="signage tnum text-[6rem] leading-none text-[var(--accent)]">404</p>
      <h1 className="display mt-4 text-[clamp(2.4rem,6vw,4rem)]">Такой станции нет</h1>
      <p className="mt-5 max-w-[36rem] text-[1.15rem] text-ink-2">Похоже, ссылка устарела или в ней опечатка. Вернись к схеме — там все линии.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/navigator">Схема пар</ButtonLink>
        <ButtonLink href="/" variant="secondary">
          На главную
        </ButtonLink>
      </div>
    </div>
  );
}
