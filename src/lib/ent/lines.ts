import type { Scale } from "@/lib/riasec/scales";

export type LineId =
  | "mf" | "mi" | "mg" | "bh" | "hf" | "bg" | "ig"
  | "ip" | "gya" | "yai" | "kl" | "rl" | "te";

export interface Station {
  id: string;
  name: string;
  /** Станция-пересадка: то же направление доступно с других линий. */
  interchange?: LineId[];
}

export interface Line {
  id: LineId;
  /** Короткий код на кружке линии. */
  code: string;
  name: string;
  subjects: [string, string] | null;
  color: string;
  onColor: "#FFFFFF" | "#121619";
  stations: Station[];
  /** Только группы, сверенные с перечнем НЦТ (проверено 20.12.2026). */
  verified: { code: string; name: string }[];
  /** Насколько линия подходит каждому типу интересов (0–1). */
  affinity: Partial<Record<Scale, number>>;
  note?: string;
}

const PED = "pedagogy";

export const LINES: Line[] = [
  {
    id: "mf",
    code: "МФ",
    name: "Математика — Физика",
    subjects: ["Математика", "Физика"],
    color: "#D7261E",
    onColor: "#FFFFFF",
    stations: [
      { id: "energy", name: "Электротехника и энергетика" },
      { id: "mech", name: "Механика и машиностроение" },
      { id: "build", name: "Строительство" },
      { id: "transport", name: "Транспорт и логистика" },
      { id: "metal", name: "Металлургия и материалы" },
      { id: PED, name: "Учитель математики и физики", interchange: ["mi", "bh", "ig", "yai", "kl", "rl", "bg"] },
    ],
    verified: [{ code: "B062", name: "Электротехника и энергетика" }],
    affinity: { R: 0.9, I: 0.8, C: 0.3 },
  },
  {
    id: "mi",
    code: "МИ",
    name: "Математика — Информатика",
    subjects: ["Математика", "Информатика"],
    color: "#1B5FD1",
    onColor: "#FFFFFF",
    stations: [
      { id: "it", name: "Информационные технологии" },
      { id: "infosec", name: "Информационная безопасность" },
      { id: "crypto", name: "Криптология" },
      { id: "data", name: "Анализ данных" },
      { id: PED, name: "Учитель информатики", interchange: ["mf", "bh", "ig", "yai", "kl", "rl", "bg"] },
    ],
    verified: [{ code: "B057", name: "Информационные технологии" }],
    affinity: { I: 0.9, R: 0.5, C: 0.5 },
    note: "Самая конкурентная пара последних лет.",
  },
  {
    id: "mg",
    code: "МГ",
    name: "Математика — География",
    subjects: ["Математика", "География"],
    color: "#087F87",
    onColor: "#FFFFFF",
    stations: [
      { id: "management", name: "Менеджмент и управление" },
      { id: "economy", name: "Экономика и финансы" },
      { id: "marketing", name: "Маркетинг" },
      { id: "audit", name: "Аудит и налоги" },
      { id: "earth", name: "Науки о Земле" },
    ],
    verified: [{ code: "B044", name: "Менеджмент и управление" }],
    affinity: { E: 0.8, C: 0.8, I: 0.3 },
  },
  {
    id: "bh",
    code: "БХ",
    name: "Биология — Химия",
    subjects: ["Биология", "Химия"],
    color: "#0E7A43",
    onColor: "#FFFFFF",
    stations: [
      { id: "medicine", name: "Медицина" },
      { id: "dentistry", name: "Стоматология" },
      { id: "pharmacy", name: "Фармация" },
      { id: "vet", name: "Ветеринария" },
      { id: "biotech", name: "Биотехнология" },
      { id: "chemeng", name: "Химическая инженерия", interchange: ["hf"] },
      { id: PED, name: "Учитель биологии и химии", interchange: ["mf", "mi", "ig", "yai", "kl", "rl", "bg"] },
    ],
    verified: [],
    affinity: { I: 0.9, S: 0.7, R: 0.3 },
    note: "Для медицины порог выше общего — 70 баллов.",
  },
  {
    id: "hf",
    code: "ХФ",
    name: "Химия — Физика",
    subjects: ["Химия", "Физика"],
    color: "#86AD00",
    onColor: "#121619",
    stations: [{ id: "chemeng", name: "Химическая инженерия и процессы", interchange: ["bh"] }],
    verified: [],
    affinity: { I: 0.8, R: 0.8, C: 0.3 },
    note: "На 2027 год для химической инженерии можно выбрать «Химия — Физика» или «Химия — Биология». С ЕНТ 2028 планируют оставить только «Химия — Биология» (сообщение НЦТ от 23.11.2026).",
  },
  {
    id: "bg",
    code: "БГ",
    name: "Биология — География",
    subjects: ["Биология", "География"],
    color: "#8E5226",
    onColor: "#FFFFFF",
    stations: [
      { id: "psychology", name: "Психология" },
      { id: PED, name: "Дошкольное и начальное обучение", interchange: ["mf", "mi", "bh", "ig", "yai", "kl", "rl"] },
      { id: "ecology", name: "Экология" },
      { id: "forest", name: "Лесное хозяйство" },
      { id: "social", name: "Социальная работа" },
    ],
    verified: [{ code: "B041", name: "Психология" }],
    affinity: { S: 0.9, I: 0.4, R: 0.3 },
  },
  {
    id: "ig",
    code: "ИГ",
    name: "Всемирная история — География",
    subjects: ["Всемирная история", "География"],
    color: "#E07B00",
    onColor: "#121619",
    stations: [
      { id: "history", name: "История" },
      { id: "philosophy", name: "Философия" },
      { id: "archaeology", name: "Археология" },
      { id: PED, name: "Учитель истории и географии", interchange: ["mf", "mi", "bh", "yai", "kl", "rl", "bg"] },
    ],
    verified: [],
    affinity: { I: 0.5, A: 0.5, S: 0.5 },
  },
  {
    id: "ip",
    code: "ИП",
    name: "Всемирная история — Основы права",
    subjects: ["Всемирная история", "Основы права"],
    color: "#6236B8",
    onColor: "#FFFFFF",
    stations: [
      { id: "law", name: "Право" },
      { id: "police", name: "Правоохранительная деятельность" },
      { id: "customs", name: "Таможенное дело" },
    ],
    verified: [{ code: "B049", name: "Право" }],
    affinity: { E: 0.8, S: 0.6, C: 0.5 },
    note: "Для права порог выше общего — 75 баллов.",
  },
  {
    id: "gya",
    code: "ГЯ",
    name: "География — Иностранный язык",
    subjects: ["География", "Иностранный язык"],
    color: "#1C93CF",
    onColor: "#121619",
    stations: [
      { id: "tourism", name: "Туризм" },
      { id: "hospitality", name: "Гостиничный и ресторанный бизнес" },
      { id: "mei", name: "Международные экономические отношения" },
    ],
    verified: [],
    affinity: { E: 0.8, S: 0.6, A: 0.3 },
  },
  {
    id: "yai",
    code: "ЯИ",
    name: "Иностранный язык — Всемирная история",
    subjects: ["Иностранный язык", "Всемирная история"],
    color: "#C02872",
    onColor: "#FFFFFF",
    stations: [
      { id: "ir", name: "Международные отношения" },
      { id: "translation", name: "Переводческое дело" },
      { id: "oriental", name: "Востоковедение" },
      { id: "politics", name: "Политология" },
      { id: PED, name: "Учитель иностранного языка", interchange: ["mf", "mi", "bh", "ig", "kl", "rl", "bg"] },
    ],
    verified: [],
    affinity: { S: 0.6, A: 0.6, E: 0.6 },
  },
  {
    id: "kl",
    code: "ҚӘ",
    name: "Казахский язык — Казахская литература",
    subjects: ["Казахский язык", "Казахская литература"],
    color: "#E8A900",
    onColor: "#121619",
    stations: [
      { id: "kzphil", name: "Казахская филология" },
      { id: "library", name: "Библиотечное дело", interchange: ["rl"] },
      { id: PED, name: "Учитель казахского языка", interchange: ["mf", "mi", "bh", "ig", "yai", "rl", "bg"] },
    ],
    verified: [],
    affinity: { A: 0.8, S: 0.6 },
  },
  {
    id: "rl",
    code: "РЛ",
    name: "Русский язык — Русская литература",
    subjects: ["Русский язык", "Русская литература"],
    color: "#56657A",
    onColor: "#FFFFFF",
    stations: [
      { id: "ruphil", name: "Русская филология" },
      { id: "library", name: "Библиотечное дело", interchange: ["kl"] },
      { id: PED, name: "Учитель русского языка", interchange: ["mf", "mi", "bh", "ig", "yai", "kl", "bg"] },
    ],
    verified: [],
    affinity: { A: 0.8, S: 0.6 },
  },
  {
    id: "te",
    code: "ТЭ",
    name: "Творческий экзамен",
    subjects: null,
    color: "#121619",
    onColor: "#FFFFFF",
    stations: [
      { id: "design", name: "Искусство и дизайн" },
      { id: "music", name: "Музыка" },
      { id: "stage", name: "Режиссура и актёрское мастерство" },
      { id: "architecture", name: "Архитектура" },
      { id: "journalism", name: "Журналистика" },
      { id: "sport", name: "Физическая культура и спорт" },
    ],
    verified: [],
    affinity: { A: 1, R: 0.3 },
    note: "Вместо профильной пары сдаются творческие экзамены в вузе; на ЕНТ остаются история Казахстана и грамотность чтения. Формат экзамена уточняй в приёмной комиссии заранее.",
  },
];

// Неразрывный пробел перед тире: строка заголовка не начнётся с «—».
for (const line of LINES) line.name = line.name.replace(" — ", "\u00A0— ");

export const LINE_BY_ID = Object.fromEntries(LINES.map((l) => [l.id, l])) as Record<LineId, Line>;

export function isLineId(v: string): v is LineId {
  return v in LINE_BY_ID;
}
