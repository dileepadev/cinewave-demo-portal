import { dateTime, rupees } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { Poster } from "./Poster";

export function BookingSummary({ booking }: { booking: Booking }) {
  return (
    <div className="flex gap-5">
      <Poster url={booking.poster_url} sizes="7rem" className="w-24 shrink-0 self-start sm:w-28" />
      <div>
        <h2 className="text-xl">{booking.movie_title}</h2>
        <p className="mt-1 text-muted">
          {dateTime(booking.starts_at)}
          <br />
          {booking.hall_name}
        </p>
        <p className="mt-3">
          <span className="text-muted">Seats</span>{" "}
          <span className="font-semibold">{booking.seats.join(", ")}</span>
          <br />
          <span className="text-muted">Total</span>{" "}
          <span className="font-semibold">{rupees(booking.total)}</span>
        </p>
      </div>
    </div>
  );
}
