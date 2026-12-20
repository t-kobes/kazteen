"use client";

import { useActionState } from "react";
import { submitSchoolLead, type LeadState } from "@/app/actions";
import { Button } from "@/components/ui/Button";

export function LeadForm() {
  const [state, action, pending] = useActionState<LeadState, FormData>(submitSchoolLead, null);

  if (state?.ok) {
    return (
      <div className="rounded-[var(--radius-plate)] bg-ink p-8 text-white">
        <p className="display text-[2.2rem]">Заявка у нас</p>
        <p className="mt-3 text-white/80">Свяжемся в течение пары рабочих дней по контакту, который вы оставили.</p>
      </div>
    );
  }

  const f = state?.fields ?? {};
  const v = state?.values ?? {};
  return (
    <form action={action} className="rounded-[var(--radius-plate)] bg-plate p-6 shadow-[0_1px_0_rgba(18,22,25,0.06),0_24px_48px_-32px_rgba(18,22,25,0.35)] md:p-8" noValidate>
      <h2 className="text-[1.6rem] font-[800]">Заявка на пилот</h2>
      <div className="mt-6 space-y-4">
        <Field defaultValue={v.name} name="name" label="Ваше имя" error={f.name} autoComplete="name" />
        <Field defaultValue={v.role} name="role" label="Должность" placeholder="Профориентатор, психолог, завуч…" error={f.role} />
        <Field defaultValue={v.school} name="school" label="Школа" placeholder="№ или название" error={f.school} />
        <Field defaultValue={v.city} name="city" label="Город" error={f.city} />
        <Field defaultValue={v.contact} name="contact" label="Как связаться" placeholder="Телефон, e-mail или Telegram" error={f.contact} />
        <Field defaultValue={v.students} name="students" label="Сколько учеников 8–11 классов" inputMode="numeric" error={f.students} />
        <label className="block">
          <span className="text-[1.02rem] font-[700]">Комментарий</span>
          <textarea name="comment" defaultValue={v.comment} rows={3} maxLength={1000} className="mt-1.5 w-full rounded-[var(--radius-plate)] border-2 border-rule bg-plate px-4 py-3 outline-none focus:border-[var(--accent)]" />
        </label>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      </div>
      {state?.error && <p role="alert" className="mt-4 text-alarm">{state.error}</p>}
      <Button type="submit" disabled={pending} className="mt-6 w-full">
        {pending ? "Отправляем…" : "Отправить заявку"}
      </Button>
      <p className="mt-3 text-[0.9rem] text-ink-3">Контакты используем только чтобы ответить на заявку.</p>
    </form>
  );
}

function Field({ label, error, name, ...props }: { label: string; error?: string; name: string } & React.ComponentProps<"input">) {
  const id = `lead-${name}`;
  return (
    <label htmlFor={id} className="block">
      <span className="text-[1.02rem] font-[700]">{label}</span>
      <input
        id={id}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-err` : undefined}
        {...props}
        className="mt-1.5 w-full rounded-[var(--radius-plate)] border-2 border-rule bg-plate px-4 py-3 outline-none placeholder:text-ink-3 focus:border-[var(--accent)] aria-[invalid=true]:border-alarm"
      />
      {error && (
        <span id={`${id}-err`} className="mt-1 block text-[0.92rem] text-alarm">
          {error}
        </span>
      )}
    </label>
  );
}
