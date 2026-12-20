export type Scale = "R" | "I" | "A" | "S" | "E" | "C";

export const SCALE_ORDER: Scale[] = ["R", "I", "A", "S", "E", "C"];

export const SCALES: Record<Scale, { name: string; short: string; about: string }> = {
  R: { name: "Практик", short: "Практик", about: "руки, техника, результат, который можно потрогать" },
  I: { name: "Исследователь", short: "Исследователь", about: "задачи, опыты, поиск закономерностей" },
  A: { name: "Творец", short: "Творец", about: "образы, тексты, сцена, свобода формы" },
  S: { name: "Помощник", short: "Помощник", about: "люди, объяснение, поддержка, забота" },
  E: { name: "Лидер", short: "Лидер", about: "проекты, убеждение, решения, ответственность" },
  C: { name: "Организатор", short: "Организатор", about: "порядок, точность, планы, правила" },
};
