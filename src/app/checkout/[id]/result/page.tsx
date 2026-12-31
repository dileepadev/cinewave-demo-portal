import Link from "next/link";
import { Poll } from "@/components/Poll";
import { Ticket } from "@/components/Ticket";
import { load, requireUser } from "@/lib/api";
import type { Booking } from "@/lib/types";

export const metadata = { title: "Your booking" };

/** Where a payment comes back to. Only the core API's status counts, not the address. */
export default async function ResultPage({ params }: PageProps<"/checkout/[id]/result">) {
  const { id } = await params;
  await requireUser(`/checkout/${id}/result`);
  const booking = await load<Booking>(`/v1/bookings/${encodeURIComponent(id)}`);
  const payment = booking.payment?.status;

  if (booking.status === "confirmed") {
    return (
      <div className="wrap max-w-3xl py-10">
        <h1 className="text-3xl">You’re going to see {booking.movie_title}</h1>
        <p className="mt-2 mb-6 text-muted">
          Show this code at the door. It is also under{" "}
          <Link href="/tickets" className="link">
            My tickets
          </Link>
          .
        </p>
        <Ticket booking={booking} />
      </div>
    );
  }

  const waiting = booking.status === "held" && payment === "pending";
  const refund = payment === "refund_pending" || payment === "refunded";
  return (
    <div className="wrap max-w-2xl py-10">
      {waiting && <Poll />}
      <h1 className="text-3xl">
        {waiting
          ? "Waiting for the payment"
          : refund
            ? "You’ll get your money back"
            : "The payment didn’t go through"}
      </h1>
      <p className="mt-3 max-w-prose" role="status">
        {waiting
          ? "The bank hasn’t answered yet. This page updates by itself."
          : refund
            ? "The payment arrived after the seats had gone to someone else, so it is being refunded."
            : booking.status === "held"
              ? "Nothing was charged, and your seats are still held."
              : "Nothing was charged, and the seats are no longer held."}
      </p>
      {!refund && (
        <Link
          href={booking.status === "held" ? `/checkout/${id}` : `/showtimes/${booking.showtime_id}`}
          className="mt-6 btn btn-primary"
        >
          {booking.status === "held" ? "Back to checkout" : "Choose seats again"}
        </Link>
      )}
    </div>
  );
}
