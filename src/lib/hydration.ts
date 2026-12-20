import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** false на сервере и при гидратации, true после неё. Без setState в эффектах. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}
