"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** The time left to pay. At zero, the page is read again from the server. */
export function Countdown({ until }: { until: string }) {
  const router = useRouter();
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const end = new Date(until).getTime();
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds === 0) {
        clearInterval(timer);
        router.refresh();
      }
    };
    const timer = setInterval(tick, 1000);
    tick();
    return () => clearInterval(timer);
  }, [until, router]);

  if (left === null) return <span className="tabular-nums">–:––</span>;
  return (
    <span role="timer" className={`font-bold tabular-nums ${left < 60 ? "text-danger" : ""}`}>
      {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
    </span>
  );
}
