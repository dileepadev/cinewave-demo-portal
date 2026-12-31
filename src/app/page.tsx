import Link from "next/link";
import { Pending } from "@/components/Pending";
import { Poster } from "@/components/Poster";
import { load } from "@/lib/api";
import { dateTime, dayKey, duration, longDate, time } from "@/lib/format";
import type { Movie, Page, Showtime } from "@/lib/types";

export default async function Home({ searchParams }: PageProps<"/">) {
  const [showing, coming, { notice }] = await Promise.all([
    load<Page<Movie>>("/v1/movies", { query: { status: "now_showing" } }),
    load<Page<Movie>>("/v1/movies", { query: { status: "coming_soon" } }),
    searchParams,
  ]);
  const featured = showing.items[0];
  const showtimes = featured
    ? await load<Page<Showtime>>("/v1/showtimes", { query: { movie_id: featured.id, limit: 4 } })
    : null;

  return (
    <div className="wrap">
      {notice === "deleted" && (
        <p role="status" className="mt-6 panel p-4 text-sm font-medium text-good">
          Your account and your personal data are deleted.
        </p>
      )}
      {featured && (
        <section className="grid items-center gap-8 py-10 md:grid-cols-[1fr_minmax(0,20rem)] md:gap-16 md:py-16">
          <div className="order-last md:order-none">
            <h1 className="text-4xl leading-none sm:text-6xl">{featured.title}</h1>
            <p className="mt-4 text-muted">{facts(featured)}</p>
            <p className="mt-4 max-w-prose text-lg">{featured.description}</p>
            <h2 className="mt-8 text-sm">Next showtimes</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {showtimes?.items.map((s) => (
                <li key={s.id}>
                  <Link href={`/showtimes/${s.id}`} className="btn btn-quiet tabular-nums">
                    {dayKey(s.starts_at) === dayKey(new Date())
                      ? `Today, ${time(s.starts_at)}`
                      : dateTime(s.starts_at)}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={`/movies/${featured.id}`} className="btn btn-primary">
                  All times
                </Link>
              </li>
            </ul>
          </div>
          <Poster
            url={featured.poster_url}
            sizes="20rem"
            priority
            className="w-48 shadow-2xl sm:w-60 md:w-full"
          />
        </section>
      )}
      <Shelf title="Now showing" movies={showing.items} empty="Nothing is showing at the moment." />
      <Shelf title="Coming soon" movies={coming.items} empty="Nothing is announced yet." soon />
    </div>
  );
}

const facts = (m: Movie) =>
  [m.genres.join(", "), m.language, duration(m.duration_minutes), m.rating].join(" · ");

function Shelf({
  title,
  movies,
  empty,
  soon,
}: {
  title: string;
  movies: Movie[];
  empty: string;
  soon?: boolean;
}) {
  return (
    <section className="py-8">
      <h2 className="text-2xl">{title}</h2>
      {movies.length === 0 && <p className="mt-3 text-muted">{empty}</p>}
      <ul className="mt-5 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {movies.map((m) => (
          <li key={m.id}>
            <Link href={`/movies/${m.id}`} className="group block rounded-lg">
              <Pending />
              <Poster url={m.poster_url} sizes="(min-width: 64rem) 17rem, 45vw" />
              <h3 className="mt-3 decoration-2 underline-offset-4 group-hover:underline">
                {m.title}
              </h3>
              <p className="mt-0.5 text-sm text-muted">
                {soon
                  ? `From ${longDate(m.release_date)}`
                  : `${m.genres.join(", ")} · ${m.language}`}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
