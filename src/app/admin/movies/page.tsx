import Link from "next/link";
import { remove } from "@/actions/admin";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Poster } from "@/components/Poster";
import { load, requireStaff } from "@/lib/api";
import { longDate } from "@/lib/format";
import type { Movie, Page } from "@/lib/types";

export const metadata = { title: "Movies" };

export default async function MoviesPage() {
  const { readOnly } = await requireStaff("/admin/movies");
  const { items } = await load<Page<Movie>>("/v1/admin/movies", { query: { limit: 100 } });
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Movies</h1>
        <Link href="/admin/movies/new" className="btn btn-primary">
          Add a movie
        </Link>
      </div>
      <ul className="mt-6 divide-y divide-line panel">
        {items.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center gap-4 p-4">
            <Poster url={m.poster_url} sizes="3rem" className="w-12 rounded" />
            <div className="min-w-40 flex-1">
              <h2 className="text-base">{m.title}</h2>
              <p className="text-sm text-muted">
                {m.status.replace("_", " ")}, {longDate(m.release_date)}
              </p>
            </div>
            <Link href={`/admin/movies/${m.id}`} className="btn btn-quiet">
              {readOnly ? "View" : "Edit"}
            </Link>
            <ConfirmDialog
              action={remove}
              values={{ kind: "movies", id: m.id }}
              trigger="Delete"
              title={`Delete ${m.title}?`}
              confirm="Delete movie"
              disabled={readOnly}
            >
              A movie with showtimes can’t be deleted. Archive it instead.
            </ConfirmDialog>
          </li>
        ))}
      </ul>
    </>
  );
}
