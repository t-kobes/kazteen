// Таблицы Better Auth генерируются CLI в auth-schema.ts; здесь — данные продукта.
import { boolean, date, index, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export * from "./auth-schema";

export const results = pgTable(
  "results",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    analysis: jsonb("analysis"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("results_user_idx").on(t.userId, t.createdAt)],
);

export const planItems = pgTable(
  "plan_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    detail: text("detail"),
    dueDate: date("due_date"),
    done: boolean("done").default(false).notNull(),
    source: text("source", { enum: ["user", "ai"] }).default("user").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("plan_user_idx").on(t.userId, t.dueDate)],
);

export const schoolLeads = pgTable("school_leads", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  school: text("school").notNull(),
  city: text("city").notNull(),
  contact: text("contact").notNull(),
  students: integer("students"),
  comment: text("comment"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/** Общий для всех инстансов предохранитель ИИ: какую модель или поиск временно пропускать. */
export const aiHealth = pgTable("ai_health", {
  key: text("key").primaryKey(),
  until: timestamp("until", { withTimezone: true }).notNull(),
});
