/**
 * Правила ЕНТ, которые меняются редко. Всё, что может поменяться к новому
 * году, хранит источник и дату проверки — на сайте они показываются рядом.
 */

export const CHECKED_AT = "2026-12-20";

export interface Source {
  id: string;
  title: string;
  url: string;
}

export const SOURCES = {
  testcenter: {
    id: "testcenter",
    title: "Национальный центр тестирования — testcenter.kz",
    url: "https://testcenter.kz/",
  },
  rulesDigest: {
    id: "rulesDigest",
    title: "Сводка правил ЕНТ и типовых правил приёма (Buki, декабрь 2026)",
    url: "https://buki-kz.com/news/ent-2020-format-daty-prokhodnoy-ball/",
  },
  pairsGuide: {
    id: "pairsGuide",
    title: "Как выбрать профильную пару (EduTest, октябрь 2026)",
    url: "https://edutest.kz/guides/kak-vybrat-profilnuyu-paru",
  },
  pairsTable: {
    id: "pairsTable",
    title: "Комбинации профильных предметов ЕНТ 2026 (BilimCalc)",
    url: "https://bilimcalc.asia/kombinacii-profilnyh-predmetov-ent",
  },
} satisfies Record<string, Source>;

export type FieldKey = "history" | "math" | "reading" | "p1" | "p2";

export interface ExamField {
  key: FieldKey;
  label: string;
  short: string;
  tasks: number;
  max: number;
  min: number;
}

/** Стандартный формат: 120 заданий, 140 баллов, 240 минут. */
export const ENT_FORMAT: { fields: ExamField[]; totalMax: number; minutes: number } = {
  fields: [
    { key: "history", label: "История Казахстана", short: "История РК", tasks: 20, max: 20, min: 5 },
    { key: "math", label: "Математическая грамотность", short: "Мат. грамотность", tasks: 10, max: 10, min: 3 },
    { key: "reading", label: "Грамотность чтения", short: "Чтение", tasks: 10, max: 10, min: 3 },
    { key: "p1", label: "Первый профильный предмет", short: "Профиль 1", tasks: 40, max: 50, min: 5 },
    { key: "p2", label: "Второй профильный предмет", short: "Профиль 2", tasks: 40, max: 50, min: 5 },
  ],
  totalMax: 140,
  minutes: 240,
};

export type ThresholdId = "national" | "other" | "pedagogy" | "law" | "health" | "agroNational";

export interface Threshold {
  id: ThresholdId;
  label: string;
  hint: string;
  min: number;
}

/** Минимальные общие пороги для полного срока обучения. Порог — допуск к конкурсу, а не грант. */
export const THRESHOLDS: Threshold[] = [
  { id: "other", label: "Другие вузы", hint: "Общий порог для большинства вузов", min: 50 },
  { id: "national", label: "Национальные вузы", hint: "КазНУ, ЕНУ, Satbayev и другие национальные", min: 65 },
  { id: "health", label: "Здравоохранение", hint: "Медицина, стоматология, фармация", min: 70 },
  { id: "pedagogy", label: "Педагогические науки", hint: "Все учительские специальности", min: 75 },
  { id: "law", label: "Право", hint: "Юриспруденция и правоохранительная деятельность", min: 75 },
  { id: "agroNational", label: "Агро и ветеринария в национальных вузах", hint: "Сельское хозяйство и биоресурсы", min: 50 },
];

export type SessionId = "january" | "march" | "main" | "august";

export interface Session {
  id: SessionId;
  name: string;
  /** «на январскую сессию» */
  nameAcc: string;
  purpose: string;
  /** Месяц и день начала/конца окна; приём январской сессии идёт в декабре предыдущего года. */
  apply: { from: [number, number]; to: [number, number]; prevYear?: boolean };
  test: { from: [number, number]; to: [number, number] };
}

export const SESSIONS: Session[] = [
  {
    id: "january",
    name: "Январская",
    nameAcc: "январскую",
    purpose: "Платное обучение и отдельные категории",
    apply: { from: [12, 20], to: [12, 30], prevYear: true },
    test: { from: [1, 10], to: [2, 10] },
  },
  {
    id: "march",
    name: "Мартовская",
    nameAcc: "мартовскую",
    purpose: "Платное обучение и отдельные категории",
    apply: { from: [2, 15], to: [2, 25] },
    test: { from: [3, 1], to: [4, 6] },
  },
  {
    id: "main",
    name: "Основная",
    nameAcc: "основную",
    purpose: "Конкурс государственных грантов и платное обучение",
    apply: { from: [4, 10], to: [4, 25] },
    test: { from: [5, 10], to: [7, 10] },
  },
  {
    id: "august",
    name: "Августовская",
    nameAcc: "августовскую",
    purpose: "Платное обучение",
    apply: { from: [7, 25], to: [8, 5] },
    test: { from: [8, 10], to: [8, 20] },
  },
];

export const PAID_TEST_FEE_KZT = 5640;

export const KEY_RULES = [
  "Пара профильных предметов выбирается один раз при подаче заявления. Между первой и второй попыткой в одном году её не сменить.",
  "На основное ЕНТ можно подать заявление не больше двух раз; в конкурс идёт лучший результат.",
  "Минимум по каждому предмету обязателен: высокий профиль не спасёт, если чтение ниже 3 баллов.",
  "Порог — это допуск к конкурсу, а не грант. Грант зависит от числа мест и баллов других участников.",
];
