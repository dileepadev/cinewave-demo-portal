import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { SeatPicker } from "@/components/SeatPicker";
import { load } from "@/lib/api";
import { dateTime } from "@/lib/format";
import type { SeatMap } from "@/lib/types";

const getMap = cache((id: string) =>
  load<SeatMap>(`/v1/showtimes/${encodeURIComponent(id)}/seats`),
);

export async function generateMetadata({
  params,
}: PageProps<"/showtimes/[id]">): Promise<Metadata> {
  const { showtime } = await getMap((await params).id);
  return { title: `Seats for ${showtime.movie_title}` };
}

export default async function ShowtimePage({ params, searchParams }: PageProps<"/showtimes/[id]">) {
  const map = await getMap((await params).id);
  // Seats chosen before signing in come back in the address.
  const { seat = [] } = await searchParams;
  return (
    <div className="wrap py-10">
      <Link href={`/movies/${map.showtime.movie_id}`} className="text-sm link">
        Other times
      </Link>
      <h1 className="mt-2 text-3xl sm:text-4xl">{map.showtime.movie_title}</h1>
      <p className="mt-2 mb-6 text-muted">
        {dateTime(map.showtime.starts_at)} · {map.showtime.hall_name}
      </p>
      <SeatPicker map={map} initial={[seat].flat()} />
    </div>
  );
}
