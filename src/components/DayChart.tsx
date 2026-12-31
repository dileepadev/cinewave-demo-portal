import { rupees } from "@/lib/format";
import type { Summary } from "@/lib/types";

/** Sales per day as bars. The same numbers follow as a table for anyone who can't see them. */
export function DayChart({ rows }: { rows: Summary["by_day"] }) {
  const top = Math.max(...rows.map((r) => r.revenue.amount), 1);
  return (
    <figure>
      <div aria-hidden className="flex h-48 items-end gap-0.5 border-b border-line">
        {rows.map((r) => (
          <div
            key={r.key}
            className="group relative flex h-full flex-1 items-end justify-center rounded-t hover:bg-raised"
          >
            <div
              className="w-full max-w-7 rounded-t bg-accent"
              style={{
                height: r.revenue.amount ? `max(${(r.revenue.amount / top) * 80}%, 3px)` : 0,
              }}
            />
            <div className="pointer-events-none absolute top-0 left-1/2 z-10 hidden -translate-x-1/2 panel px-3 py-2 text-xs whitespace-nowrap shadow-lg group-first:left-0 group-first:translate-x-0 group-last:right-0 group-last:left-auto group-last:translate-x-0 group-hover:block">
              <strong className="block">{rupees(r.revenue)}</strong>
              {r.label}, {r.tickets} tickets
            </div>
          </div>
        ))}
      </div>
      <div aria-hidden className="mt-2 flex justify-between text-xs text-muted">
        <span>{rows[0]?.label}</span>
        <span>{rows.at(-1)?.label}</span>
      </div>
      <details className="mt-3 text-sm">
        <summary className="w-fit cursor-pointer link">Show as a table</summary>
        <SalesTable rows={rows.filter((r) => r.tickets > 0)} first="Day" />
      </details>
    </figure>
  );
}

export function SalesTable({ rows, first }: { rows: Summary["by_movie"]; first: string }) {
  if (!rows.length) return <p className="mt-3 text-sm text-muted">No sales in this time.</p>;
  return (
    <table className="mt-3 w-full text-sm">
      <thead>
        <tr className="border-b border-line text-left text-muted">
          <th className="py-2 font-medium">{first}</th>
          <th className="py-2 text-right font-medium">Tickets</th>
          <th className="py-2 text-right font-medium">Sales</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line tabular-nums">
        {rows.map((r) => (
          <tr key={r.key}>
            <td className="py-2">{r.label}</td>
            <td className="py-2 text-right">{r.tickets}</td>
            <td className="py-2 text-right">{rupees(r.revenue)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
