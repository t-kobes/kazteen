"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignOut() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await authClient.signOut();
        router.push("/");
        router.refresh();
      }}
      className="signage mt-6 text-[1rem] text-ink-3 underline underline-offset-4 hover:text-ink"
    >
      Выйти
    </button>
  );
}
