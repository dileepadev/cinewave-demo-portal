import QRCode from "qrcode";
import type { ReactNode } from "react";
import { dateTime, rupees } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { Poster } from "./Poster";

export async function Ticket({ booking, children }: { booking: Booking; children?: ReactNode }) {
  const svg = await QRCode.toString(booking.reference, { type: "svg", margin: 0 });
  return (
    <article className="grid panel sm:grid-cols-[1fr_auto_13rem]">
      <div className="flex gap-5 p-5">
        <Poster url={booking.poster_url} sizes="7rem" className="w-24 shrink-0 self-start" />
        <div className="flex flex-col">
          <h3 className="text-xl">{booking.movie_title}</h3>
          <p className="mt-1 text-muted">{dateTime(booking.starts_at)}</p>
          <p className="text-muted">
            {booking.hall_name} · {rupees(booking.total)}
          </p>
          <p className="mt-3 text-lg font-bold">
            <span className="sr-only">Seats </span>
            {booking.seats.join(", ")}
          </p>
          {children && <div className="mt-auto pt-4">{children}</div>}
        </div>
      </div>
      <div aria-hidden className="perforation mx-5 sm:mx-0 sm:my-4" />
      <div className="grid place-items-center gap-3 p-5">
        {/* Always dark on white, or scanners can't read it. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- it is made here, not loaded */}
        <img
          src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`}
          alt={`QR code of booking ${booking.reference}`}
          width={136}
          height={136}
          className="rounded-md bg-white p-2"
        />
        <p className="font-mono text-sm font-semibold tracking-wide">{booking.reference}</p>
      </div>
    </article>
  );
}
