import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Вход",
  description: "Войди, чтобы сохранять маршрут и вести план поступления.",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <div className="mx-auto grid max-w-[1240px] gap-12 px-5 pt-12 md:px-8 md:pt-20 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <h1 className="display text-[clamp(2.6rem,6vw,4.4rem)]">Сохрани маршрут</h1>
        <p className="mt-5 max-w-[34rem] text-[1.15rem] text-ink-2">
          Аккаунт нужен, чтобы результат теста, разбор и план поступления были с тобой на любом устройстве.
          Тест, схема и калькулятор работают и без него.
        </p>
        <ul className="mt-8 space-y-2 text-ink-2">
          <li>Мы храним только e-mail, имя и то, что ты сам сохранил.</li>
          <li>Не нужны ИИН, телефон и адрес.</li>
          <li>Аккаунт можно удалить в любой момент — напиши нам в Telegram.</li>
        </ul>
      </div>
      <div className="lg:col-span-5 lg:col-start-8">
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
