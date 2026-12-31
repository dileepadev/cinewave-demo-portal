import { remove } from "@/actions/admin";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ShowtimeForm } from "@/components/ShowtimeForm";
import { load, requireStaff } from "@/lib/api";
import { day, dayKey, rupees, time } from "@/lib/format";
import type { Hall, Movie, Page, Showtime } from "@/lib/types";

export const metadata = { title: "Showtimes" };

export default async function ShowtimesPage({ searchParams }: PageProps<"/admin/showtimes">) {
  const { readOnly } = await requireStaff("/admin/showtimes");
  const asked = String((await searchParams).date ?? "");
  const date = /^\d{4}-\d{2}-\d{2}$/.test(asked) ? asked : dayKey(new Date());
  const [showtimes, movies, halls] = await Promise.all([
    load<Page<Showtime>>("/v1/admin/showtimes", { query: { date, limit: 100 } }),
    load<Page<Movie>>("/v1/admin/movies", { query: { limit: 100 } }),
    load<Hall[]>("/v1/halls"),
  ]);
  const choices = {
    movies: movies.items.filter((m) => m.status !== "archived"),
    halls,
    readOnly,
  };
  return (
    <>
      <h1 className="text-3xl">Showtimes</h1>
      <section className="mt-6 panel p-5">
        <h2 className="mb-4 text-lg">Add a showtime</h2>
        <ShowtimeForm {...choices} />
      </section>
      <form className="mt-8 flex flex-wrap items-end gap-3">
        <label className="grid gap-1.5 text-sm font-semibold">
          Day
          <input key={date} type="date" name="date" defaultValue={date} className="field" />
        </label>
        <button className="btn btn-quiet">Show</button>
      </form>
      {showtimes.items.length === 0 && (
        <p className="mt-6 text-muted">No showtimes on {day(`${date}T12:00:00+05:30`)}.</p>
      )}
      <ul className="mt-6 grid gap-3">
        {showtimes.items.map((s) => (
          <li key={s.id} className="panel p-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="text-lg font-bold tabular-nums">{time(s.starts_at)}</span>
              <span className="min-w-40 flex-1">
                <strong>{s.movie_title}</strong>
                <span className="block text-sm text-muted">
                  {s.hall_name}, until {time(s.ends_at)}, {rupees(s.price)},{" "}
                  {s.seats_total - s.seats_available} of {s.seats_total} seats taken
                </span>
              </span>
              <ConfirmDialog
                action={remove}
                values={{ kind: "showtimes", id: s.id }}
                trigger="Delete"
                title={`Delete ${s.movie_title} at ${time(s.starts_at)}?`}
                confirm="Delete showtime"
                disabled={readOnly}
              >
                A showtime with bookings can’t be deleted.
              </ConfirmDialog>
            </div>
            <details className="mt-2">
              <summary className="w-fit cursor-pointer text-sm link">Change</summary>
              <div className="mt-4">
                <ShowtimeForm showtime={s} {...choices} />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
