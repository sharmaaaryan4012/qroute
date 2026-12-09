"use client";

import { useSyncExternalStore } from "react";

/** Year the site was built; the browser swaps in the current year after load. */
const BUILD_YEAR = Number(process.env.NEXT_PUBLIC_BUILD_YEAR) || 2026;

const subscribe = () => () => {};

export function CurrentYear() {
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => BUILD_YEAR
  );
  return <>{year}</>;
}
