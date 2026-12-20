"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/Button";

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Неверный e-mail или пароль.",
  USER_ALREADY_EXISTS: "Такой e-mail уже зарегистрирован — войди.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Такой e-mail уже зарегистрирован — войди.",
  PASSWORD_TOO_SHORT: "Пароль — минимум 8 символов.",
  INVALID_EMAIL: "Проверь e-mail.",
};

function safeNext(raw: string | null) {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/plan";
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (form: FormData) => {
    setPending(true);
    setError(null);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const name = String(form.get("name") ?? "").trim() || email.split("@")[0];
    const res =
      mode === "signup"
        ? await authClient.signUp.email({ email, password, name })
        : await authClient.signIn.email({ email, password });
    setPending(false);
    if (res.error) {
      setError(MESSAGES[res.error.code ?? ""] ?? (res.error.status === 0 ? "Нет связи с сервером." : "Не получилось. Попробуй ещё раз."));
      return;
    }
    router.push(next);
    router.refresh();
  };

  return (
    <div className="rounded-[var(--radius-plate)] bg-plate p-6 shadow-[0_1px_0_rgba(18,22,25,0.06),0_24px_48px_-32px_rgba(18,22,25,0.35)] md:p-8">
      <div role="tablist" aria-label="Вход или регистрация" className="grid grid-cols-2 rounded-full bg-ground p-1">
        {(["signup", "signin"] as const).map((m) => (
          <button
            key={m}
            role="tab"
            type="button"
            aria-selected={mode === m}
            onClick={() => {
              setMode(m);
              setError(null);
            }}
            className="signage rounded-full py-2 text-[1.05rem] transition-colors aria-selected:bg-ink aria-selected:text-white"
          >
            {m === "signup" ? "Регистрация" : "Вход"}
          </button>
        ))}
      </div>

      <form action={onSubmit} className="mt-6 space-y-4">
        {mode === "signup" && (
          <Field label="Имя" name="name" autoComplete="given-name" placeholder="Как к тебе обращаться" />
        )}
        <Field label="E-mail" name="email" type="email" autoComplete="email" required />
        <Field
          label="Пароль"
          name="password"
          type="password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          minLength={8}
          required
          hint={mode === "signup" ? "Минимум 8 символов" : undefined}
        />
        {error && (
          <p role="alert" className="text-alarm">
            {error}
          </p>
        )}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Секунду…" : mode === "signup" ? "Создать аккаунт" : "Войти"}
        </Button>
        <p className="text-[0.9rem] text-ink-3">
          Регистрируясь, ты соглашаешься с{" "}
          <Link href="/privacy" className="underline">
            политикой конфиденциальности
          </Link>
          . Если тебе меньше 16, расскажи родителям, что пользуешься KTC.
        </p>
      </form>
    </div>
  );
}

function Field({ label, hint, ...props }: { label: string; hint?: string } & React.ComponentProps<"input">) {
  return (
    <label className="block">
      <span className="text-[1.05rem] font-[700]">{label}</span>
      <input
        {...props}
        className="mt-1.5 w-full rounded-[var(--radius-plate)] border-2 border-rule bg-plate px-4 py-3 text-[1.05rem] outline-none transition-colors placeholder:text-ink-3 focus:border-[var(--accent)]"
      />
      {hint && <span className="mt-1 block text-[0.9rem] text-ink-3">{hint}</span>}
    </label>
  );
}
