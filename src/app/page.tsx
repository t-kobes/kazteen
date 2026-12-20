import Link from "next/link";
import { ArrowRight, ArrowUpRight, Search, Sparkles } from "lucide-react";
import { Diagram, DiagramLegend, MetroScope } from "@/components/metro/Diagram";
import { StationPlate } from "@/components/metro/StationPlate";
import { ScoreLine } from "@/components/metro/ScoreLine";
import { DepartureBoard } from "@/components/metro/DepartureBoard";
import { LineBullet } from "@/components/metro/LineBullet";
import { ButtonLink } from "@/components/ui/Button";
import { COMMUNITY } from "@/components/site/nav";
import { KEY_RULES, SOURCES, THRESHOLDS } from "@/lib/ent/rules";

const ROUTE = [
  {
    title: "Тест интересов",
    text: "36 утверждений по модели Холланда, около пяти минут. На выходе профиль из шести шкал: Практик, Исследователь, Творец, Помощник, Лидер, Организатор.",
  },
  {
    title: "Твои линии",
    text: "Какие профильные пары подходят профилю и почему. Рядом рабочий чертёж: баллы по шкалам, из которых сложился ответ, без чёрного ящика.",
  },
  {
    title: "Разбор и план",
    text: "ИИ-наставник на Gemini учитывает оценки, город и бюджет семьи, предлагает направления и шаги до ЕНТ с датами.",
  },
];

export default function Home() {
  return (
    <>
      <section className="mx-auto max-w-[1240px] px-5 pt-8 md:px-8 md:pt-10">
        <MetroScope>
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-5">
              <StationPlate>Куда ведёт твоя пара?</StationPlate>
              <p className="mt-6 max-w-[34rem] text-[1.15rem] leading-[1.5] text-ink-2">
                На ЕНТ сдают два профильных предмета, и эта пара решает, на какие специальности ты
                сможешь подать документы. Выбирают её один раз. KTC помогает выбрать пару от будущей
                профессии, а не от любимого предмета.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <ButtonLink href="/test">
                  Построить маршрут <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="/navigator" variant="secondary">
                  Схема пар
                </ButtonLink>
              </div>
              <p className="signage mt-4 text-[1rem] text-ink-3">36 вопросов · 5 минут · без регистрации</p>
              <DiagramLegend bullet="sm" className="mt-7 hidden lg:block" />
            </div>

            <div className="lg:col-span-7 lg:mx-auto lg:w-full lg:max-w-[620px]">
              <Diagram caption={false} />
              <DiagramLegend className="mt-5 lg:hidden" />
            </div>
          </div>
        </MetroScope>

        <DepartureBoard className="mt-6" />
      </section>

      <section aria-labelledby="route-title" className="mx-auto mt-28 max-w-[1240px] px-5 md:px-8">
        <h2 id="route-title" className="display max-w-[16ch] text-[clamp(2.2rem,4.6vw,3.6rem)]">
          Маршрут в три станции
        </h2>
        <ol className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          <span
            aria-hidden="true"
            className="absolute left-[13px] top-2 bottom-2 w-[6px] rounded-full bg-[var(--accent)] md:left-0 md:right-0 md:top-[11px] md:bottom-auto md:h-[6px] md:w-auto"
          />
          {ROUTE.map((step, i) => (
            <li key={step.title} className="relative pl-12 md:pl-0 md:pt-12">
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 h-8 w-8 rounded-full border-[5px] border-ink bg-white md:left-0"
              />
              <h3 className="text-[1.6rem] font-[800] tracking-[-0.01em]">
                <span className="sr-only">Шаг {i + 1}. </span>
                {step.title}
              </h3>
              <p className="mt-2 max-w-[34ch] text-ink-2">{step.text}</p>
            </li>
          ))}
        </ol>
        <ButtonLink href="/test" variant="quiet" className="mt-10 text-[1.15rem]">
          Начать с теста
        </ButtonLink>
      </section>

      <section aria-labelledby="rules-title" className="mx-auto mt-28 max-w-[1240px] px-5 md:px-8">
        <div className="rounded-[var(--radius-plate)] bg-plate p-6 shadow-[0_1px_0_rgba(18,22,25,0.06),0_24px_48px_-32px_rgba(18,22,25,0.35)] md:p-12">
          <h2 id="rules-title" className="display max-w-[18ch] text-[clamp(2rem,4vw,3.2rem)]">
            Четыре правила, которые решают всё
          </h2>
          <ul className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {KEY_RULES.map((rule) => (
              <li key={rule} className="border-t-[3px] border-ink pt-4 text-[1.2rem] leading-[1.45]">
                {rule}
              </li>
            ))}
          </ul>
          <p className="mt-10 text-[0.95rem] text-ink-3">
            Источник:{" "}
            <a href={SOURCES.rulesDigest.url} target="_blank" rel="noopener" className="underline hover:text-ink">
              правила ЕНТ и типовые правила приёма
            </a>
            , проверено 20.12.2026.
          </p>
        </div>
      </section>

      <section aria-labelledby="calc-title" className="mx-auto mt-28 grid max-w-[1240px] gap-10 px-5 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="calc-title" className="display text-[clamp(2.2rem,4.6vw,3.6rem)]">
            Хватит ли баллов?
          </h2>
          <p className="mt-5 max-w-[36ch] text-[1.15rem] text-ink-2">
            Введи пробные баллы. Калькулятор проверит минимум по каждому предмету и покажет, до каких
            порогов ты уже дотягиваешь, а сколько не хватает до остальных.
          </p>
          <ButtonLink href="/calculator" className="mt-7">
            Открыть калькулятор
          </ButtonLink>
        </div>
        <div className="self-end lg:col-span-7">
          <div className="hidden md:block">
            <ScoreLine />
          </div>
          <ul className="grid sm:grid-cols-2">
            {THRESHOLDS.map((t) => (
              <li key={t.id} className="flex items-baseline gap-4 border-b border-rule py-4 sm:odd:pr-6">
                <span className="signage tnum w-14 shrink-0 text-[2.3rem] leading-none">{t.min}</span>
                <span>
                  <span className="block font-[700]">{t.label}</span>
                  <span className="text-[0.95rem] text-ink-3">{t.hint}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="mentor-title" className="mt-28 bg-plate py-20">
        <div className="mx-auto grid max-w-[1240px] gap-12 px-5 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="mentor-title" className="display text-[clamp(2.2rem,4.6vw,3.6rem)]">
              Наставник, который думает и показывает источники
            </h2>
            <p className="mt-5 max-w-[38ch] text-[1.15rem] text-ink-2">
              Спроси про пару, вуз, грант или сроки. Наставник на Gemini сначала рассуждает, потом
              отвечает. Всё, что меняется каждый год, он ищет в интернете и даёт ссылку. Если данных
              нет, так и скажет.
            </p>
            <ButtonLink href="/mentor" className="mt-7">
              <Sparkles className="h-5 w-5" aria-hidden="true" /> Спросить наставника
            </ButtonLink>
          </div>

          <figure className="lg:col-span-7">
            <div className="space-y-4">
              <p className="ml-auto max-w-[30rem] rounded-[18px] rounded-br-[6px] bg-ink px-5 py-3.5 text-white">
                Хочу в IT, но физика совсем не идёт. Какую пару брать?
              </p>
              <div className="max-w-[36rem] rounded-[18px] rounded-bl-[6px] border border-rule bg-ground px-5 py-4">
                <p className="signage flex items-center gap-1.5 text-[0.92rem] text-ink-3">
                  <Search className="h-4 w-4" aria-hidden="true" /> Подумал и проверил перечень НЦТ
                </p>
                <p className="mt-2">
                  Физика для IT не нужна. Группа B057 «Информационные технологии» идёт с парой{" "}
                  <span className="inline-flex translate-y-[3px] items-center">
                    <LineBullet id="mi" size="sm" />
                  </span>{" "}
                  Математика — Информатика. Учти, что это одна из самых конкурентных пар: ориентируйся
                  не на порог, а на проходные баллы прошлых лет в выбранном вузе. Найти их для двух-трёх
                  вузов твоего города?
                </p>
                <p className="mt-3 text-[0.9rem] text-ink-3">Источник: testcenter.kz — перечень профильных предметов</p>
              </div>
            </div>
            <figcaption className="mt-4 text-[0.9rem] text-ink-3">
              Пример диалога. Настоящий ответ учитывает твой профиль и свежие данные.
            </figcaption>
          </figure>
        </div>
      </section>

      <section aria-labelledby="schools-title" className="mx-auto mt-28 max-w-[1240px] px-5 md:px-8">
        <div className="grid gap-10 rounded-[var(--radius-plate)] bg-[var(--accent)] p-6 text-[var(--on-accent)] md:p-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="schools-title" className="display text-[clamp(2.2rem,4.6vw,3.6rem)]">
              Профориентация для всего класса
            </h2>
            <p className="mt-5 max-w-[46ch] text-[1.15rem]">
              Готовим кабинет для профориентаторов и классных руководителей: результаты класса по шкалам
              интересов, распределение по профильным парам и отчёт к родительскому собранию. Для
              учеников KTC остаётся бесплатным.
            </p>
          </div>
          <div className="flex flex-col justify-between gap-8 lg:col-span-5 lg:items-end">
            <div className="w-full max-w-[22rem]" aria-hidden="true">
              <svg viewBox="0 0 320 60" className="h-auto w-full">
                <path d="M6 30 H200" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
                <path d="M200 30 H290" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeDasharray="2 14" />
                <circle cx="300" cy="30" r="13" fill="none" stroke="currentColor" strokeWidth="5" strokeDasharray="6 5" />
              </svg>
              <p className="signage mt-1 text-right text-[1rem]">Кабинет для школ · строится</p>
            </div>
            <Link
              href="/schools"
              className="signage inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[1.12rem] text-ink transition-transform hover:-translate-y-0.5"
            >
              Заявка на пилот для школы <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="community-title" className="mx-auto mt-28 max-w-[1240px] px-5 md:px-8">
        <h2 id="community-title" className="display text-[clamp(2.2rem,4.6vw,3.6rem)]">
          Сообщество KTC
        </h2>
        <p className="mt-4 max-w-[46ch] text-[1.15rem] text-ink-2">
          Подростки со всего Казахстана: поступление, олимпиады, летние школы и поддержка друг друга.
        </p>
        <ul className="mt-8 grid border-t-[3px] border-ink sm:grid-cols-3">
          {COMMUNITY.map((c) => (
            <li key={c.href} className="border-b border-rule sm:border-b-0 sm:border-r sm:last:border-r-0">
              <a
                href={c.href}
                target="_blank"
                rel="noopener"
                className="group flex items-center justify-between px-1 py-6 text-[1.6rem] font-[800] sm:px-6"
              >
                {c.label}
                <ArrowUpRight className="h-7 w-7 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto mt-28 max-w-[1240px] px-5 md:px-8">
        <p className="display max-w-[20ch] text-[clamp(2.4rem,5.4vw,4.4rem)]">
          Пару выбирают один раз. Выбери её осознанно.
        </p>
        <ButtonLink href="/test" className="mt-8">
          Построить маршрут <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </ButtonLink>
      </section>
    </>
  );
}
