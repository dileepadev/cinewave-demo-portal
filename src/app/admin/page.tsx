import Link from "next/link";
import { DayChart, SalesTable } from "@/components/DayChart";
import { load, requireStaff } from "@/lib/api";
import { dateTime, day, everyDay, rupees } from "@/lib/format";
import type { Summary } from "@/lib/types";

const RANGES = [7, 14, 30, 90];

export default async function OverviewPage({ searchParams }: PageProps<"/admin">) {
  await requireStaff("/admin");
  const asked = Number((await searchParams).days);
  const days = RANGES.includes(asked) ? asked : 14;
  const summary = await load<Summary>("/v1/admin/summary", { query: { days } });
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Overview</h1>
        <nav aria-label="Period" className="flex gap-1">
          {RANGES.map((d) => (
            <Link
              key={d}
              href={`/admin?days=${d}`}
              aria-current={d === days ? "true" : undefined}
              className="btn px-3 text-muted aria-[current=true]:bg-raised aria-[current=true]:text-ink"
            >
              {d} days
            </Link>
          ))}
        </nav>
      </div>
      <dl className="mt-6 flex flex-wrap gap-x-14 gap-y-5">
        <Total name="Sales">{rupees(summary.revenue)}</Total>
        <Total name="Tickets">{summary.tickets.toLocaleString("en-US")}</Total>
        <Total name="Refunds to do">
          {summary.refunds_pending ? (
            <Link href="/admin/bookings?refunds=1" className="link">
              {summary.refunds_pending}
            </Link>
          ) : (
            "0"
          )}
        </Total>
      </dl>
      <section className="mt-8 panel p-5">
        <h2 className="mb-4 text-lg">Sales by day</h2>
        {/* The period counts back in hours, so it starts within one more day. */}
        <DayChart
          rows={everyDay(summary.by_day, days + 1, (key) => ({
            key,
            label: key,
            tickets: 0,
            revenue: { amount: 0, currency: "LKR" as const },
          })).map((row) => ({ ...row, label: day(`${row.key}T12:00:00+05:30`) }))}
        />
      </section>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="panel p-5">
          <h2 className="text-lg">Sales by movie</h2>
          <SalesTable rows={summary.by_movie} first="Movie" />
        </section>
        <section className="panel p-5">
          <h2 className="text-lg">Seats sold by showtime</h2>
          {summary.by_showtime.length === 0 && (
            <p className="mt-3 text-sm text-muted">No showtimes with sales in this time.</p>
          )}
          <ul className="mt-2 divide-y divide-line text-sm">
            {summary.by_showtime.map((s) => (
              <li key={s.key} className="grid gap-1.5 py-3">
                <span className="flex justify-between gap-4">
                  <span>
                    {s.label}{" "}
                    <span className="text-muted">
                      {dateTime(s.starts_at)}, {s.hall_name}
                    </span>
                  </span>
                  <span className="tabular-nums">
                    {s.tickets} of {s.seats_total}
                  </span>
                </span>
                <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-raised">
                  <span
                    className="block h-full rounded-full bg-accent"
                    style={{ width: `${(s.tickets / Math.max(s.seats_total, 1)) * 100}%` }}
                  />
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function Total({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted">{name}</dt>
      <dd className="text-3xl font-bold tracking-tight">{children}</dd>
    </div>
  );
}
