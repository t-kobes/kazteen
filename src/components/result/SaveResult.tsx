"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { BookmarkCheck, BookmarkPlus } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { saveResult } from "@/app/actions";

export function SaveResult({ code }: { code: string }) {
  const { data: session, isPending } = authClient.useSession();
  const [state, setState] = useState<"idle" | "saved" | string>("idle");
  const [pending, start] = useTransition();

  if (isPending) return null;
  if (!session) {
    return (
      <Link
        href={`/login?next=${encodeURIComponent(`/result?p=${code}`)}`}
        className="signage inline-flex items-center gap-2 text-[1.1rem] underline decoration-2 underline-offset-4"
      >
        <BookmarkPlus className="h-5 w-5" aria-hidden="true" /> Сохранить в аккаунт
      </Link>
    );
  }
  return (
    <button
      type="button"
      disabled={pending || state === "saved"}
      onClick={() =>
        start(async () => {
          const res = await saveResult(code);
          setState(res.ok ? "saved" : res.error);
        })
      }
      className="signage inline-flex items-center gap-2 text-[1.1rem] underline decoration-2 underline-offset-4 disabled:no-underline"
    >
      {state === "saved" ? <BookmarkCheck className="h-5 w-5" aria-hidden="true" /> : <BookmarkPlus className="h-5 w-5" aria-hidden="true" />}
      {state === "saved" ? "Сохранено в плане" : state !== "idle" ? state : pending ? "Сохраняем…" : "Сохранить в аккаунт"}
    </button>
  );
}
