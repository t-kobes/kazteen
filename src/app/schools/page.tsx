import type { Metadata } from "next";
import { LeadForm } from "@/components/schools/LeadForm";

export const metadata: Metadata = {
  title: "Для школ",
  description: "Профориентация для всего класса: результаты по шкалам интересов, распределение по профильным парам ЕНТ и отчёт к родительскому собранию. Заявка на пилот.",
};

const WHAT = [
  ["Класс по шкалам интересов", "Общая картина и каждый ученик: кто Практик, кто Помощник, у кого профиль ещё размыт."],
  ["Распределение по парам", "Сколько учеников тянет к каждой профильной паре и у кого выбранная пара расходится с интересами."],
  ["Отчёт к собранию", "Понятный родителям документ: что показал тест, какие пары подходят, какие шаги дальше."],
  ["Бесплатно для учеников", "Школа платит за кабинет и отчёты. Ученик пользуется KTC бесплатно, со школой или без неё."],
];

export default function SchoolsPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 pt-10 md:px-8 md:pt-14">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h1 className="display text-[clamp(2.6rem,6vw,4.6rem)]">Профориентация для всего класса</h1>
          <p className="mt-6 max-w-[38rem] text-[1.15rem] text-ink-2">
            Мы готовим кабинет для профориентаторов, психологов и классных руководителей 8–11 классов. Ищем
            несколько школ для пилота: подключим класс, соберём обратную связь и доведём отчёты до того вида,
            который реально нужен на собрании.
          </p>
          <dl className="mt-10 space-y-6">
            {WHAT.map(([t, d]) => (
              <div key={t} className="border-t-[3px] border-ink pt-3">
                <dt className="text-[1.2rem] font-[800]">{t}</dt>
                <dd className="mt-1 text-ink-2">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <LeadForm />
        </div>
      </div>
    </div>
  );
}
