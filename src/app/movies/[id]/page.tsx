import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { Pending } from "@/components/Pending";
import { Poster } from "@/components/Poster";
import { load } from "@/lib/api";
import { count, day, duration, groupByDay, longDate, posterSrc, rupees, time } from "@/lib/format";
import type { Movie, Page, Showtime } from "@/lib/types";

const getMovie = cache((id: string) => load<Movie>(`/v1/movies/${encodeURIComponent(id)}`));

export async function generateMetadata({ params }: PageProps<"/movies/[id]">): Promise<Metadata> {
  const movie = await getMovie((await params).id);
  return {
    title: movie.title,
    description: movie.description,
    openGraph: {
      title: movie.title,
      description: movie.description,
      images: movie.poster_url ? [posterSrc(movie.poster_url)] : [],
    },
  };
}

export default async function MoviePage({ params }: PageProps<"/movies/[id]">) {
  const movie = await getMovie((await params).id);
  const showtimes = await load<Page<Showtime>>("/v1/showtimes", {
    query: { movie_id: movie.id, limit: 100 },
  });

  return (
    <div className="wrap grid gap-8 py-10 md:grid-cols-[minmax(0,18rem)_1fr] md:gap-14">
      <Poster
        url={movie.poster_url}
        sizes="18rem"
        priority
        className="w-44 self-start shadow-xl md:w-full"
      />
      <div>
        <h1 className="text-4xl sm:text-5xl">{movie.title}</h1>
        <p className="mt-4 max-w-prose text-lg">{movie.description}</p>
        <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted">
          <Fact name="Genre">{movie.genres.join(", ")}</Fact>
          <Fact name="Language">{movie.language}</Fact>
          <Fact name="Length">{duration(movie.duration_minutes)}</Fact>
          <Fact name="Rating">{movie.rating}</Fact>
          <Fact name="Release">{longDate(movie.release_date)}</Fact>
        </dl>

        <h2 className="mt-10 text-2xl">Showtimes</h2>
        {showtimes.items.length === 0 && (
          <p className="mt-3 text-muted">
            {movie.status === "coming_soon"
              ? "Tickets go on sale closer to the release."
              : "No showtimes are planned at the moment."}
          </p>
        )}
        <div className="mt-3 divide-y divide-line">
          {groupByDay(showtimes.items).map(([key, items]) => (
            <section key={key} className="grid gap-3 py-5 sm:grid-cols-[8rem_1fr]">
              <h3 className="pt-1">{day(items[0]!.starts_at)}</h3>
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((s) => (
                  <li key={s.id}>
                    <ShowtimeLink showtime={s} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

function Fact({ name, children }: { name: string; children: string }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd className="font-semibold text-ink">{children}</dd>
    </div>
  );
}

function ShowtimeLink({ showtime: s }: { showtime: Showtime }) {
  const content = (
    <>
      <span className="text-lg font-bold tabular-nums">{time(s.starts_at)}</span>
      <span className="text-right text-xs text-muted">
        {s.hall_name}
        <br />
        {s.seats_available
          ? `${rupees(s.price)} · ${count(s.seats_available, "seat")}`
          : "Sold out"}
      </span>
    </>
  );
  const look = "panel flex items-center justify-between gap-3 px-3 py-2";
  return s.seats_available ? (
    <Link href={`/showtimes/${s.id}`} className={`${look} hover:border-accent`}>
      {content}
      <Pending />
    </Link>
  ) : (
    <div className={`${look} opacity-60`}>{content}</div>
  );
}
