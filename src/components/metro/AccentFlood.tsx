"use client";

import { useEffect } from "react";
import type { LineId } from "@/lib/ent/lines";
import { setPageAccent } from "./Diagram";

/** Красит акцент страницы в цвет линии, пока страница открыта. */
export function AccentFlood({ id }: { id: LineId }) {
  useEffect(() => {
    setPageAccent(id);
    return () => setPageAccent(null);
  }, [id]);
  return null;
}
