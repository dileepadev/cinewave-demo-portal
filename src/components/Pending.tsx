"use client";

import { useLinkStatus } from "next/link";

/** Put inside a link: a bar at the top of the window while the next page is on its way. */
export function Pending() {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden
      className={`pointer-events-none fixed inset-x-0 top-0 z-50 h-1 bg-brand transition-opacity delay-200 ${pending ? "animate-pulse opacity-100" : "opacity-0"}`}
    />
  );
}
