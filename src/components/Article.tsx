import type { ReactNode } from "react";

export function Article({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="wrap max-w-3xl space-y-4 py-10 [&_h2]:pt-4 [&_h2]:text-xl [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
      <h1 className="text-3xl">{title}</h1>
      {children}
    </article>
  );
}
