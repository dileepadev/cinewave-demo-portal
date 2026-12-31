import Link from "next/link";
import { cancelBooking } from "@/actions/bookings";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Countdown } from "@/components/Countdown";
import { Ticket } from "@/components/Ticket";
import { load, requireUser } from "@/lib/api";
import { dateTime, rupees } from "@/lib/format";
import type { Booking, Page } from "@/lib/types";

export const metadata = { title: "My tickets" };

const STATUS: Record<Booking["status"], string> = {
  held: "Held",
  confirmed: "Watched",
  cancelled: "Cancelled",
  expired: "Not paid in time",
};
const REFUND: Record<string, string> = {
  refund_pending: ", refund on its way",
  refunded: ", refunded",
};

export default async function TicketsPage() {
  const user = await requireUser("/tickets");
  const { items } = await load<Page<Booking>>("/v1/bookings", { query: { limit: 100 } });
  const now = new Date();
  const byStart = (a: Booking, b: Booking) => a.starts_at.localeCompare(b.starts_at);
  const held = items.filter((b) => b.status === "held");
  const upcoming = items
    .filter((b) => b.status === "confirmed" && new Date(b.starts_at) > now)
    .sort(byStart);
  const past = items.filter((b) => !held.includes(b) && !upcoming.includes(b));

  return (
    <div className="wrap max-w-4xl py-10">
      <h1 className="text-3xl">My tickets</h1>
      {user.is_demo && (
        <p className="mt-2 text-muted">Everyone who tries the demo account shares these tickets.</p>
      )}

      {held.map((b) => (
        <div
          key={b.id}
          className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border-2 border-brand bg-surface p-5"
        >
          <p>
            <strong>{b.movie_title}</strong>, seats {b.seats.join(", ")}, isn’t paid yet.{" "}
            {b.hold_expires_at && (
              <>
                <Countdown until={b.hold_expires_at} /> left.
              </>
            )}
          </p>
          <Link href={`/checkout/${b.id}`} className="btn btn-primary">
            Pay {rupees(b.total)}
          </Link>
        </div>
      ))}

      <section className="mt-8">
        <h2 className="text-xl">Upcoming</h2>
        {upcoming.length === 0 && (
          <div className="mt-4 panel p-8 text-center">
            <p>You have no upcoming tickets.</p>
            <Link href="/" className="mt-4 btn btn-primary">
              See what’s showing
            </Link>
          </div>
        )}
        <ul className="mt-4 grid gap-5">
          {upcoming.map((b) => (
            <li key={b.id}>
              <Ticket booking={b}>
                {b.can_cancel ? (
                  <ConfirmDialog
                    action={cancelBooking}
                    values={{ booking_id: b.id }}
                    trigger="Cancel booking"
                    title={`Cancel ${b.movie_title}?`}
                    confirm="Cancel booking"
                  >
                    Seats {b.seats.join(", ")} go back on sale, and {rupees(b.total)} is refunded.
                  </ConfirmDialog>
                ) : (
                  <p className="text-sm text-muted">It starts too soon to cancel.</p>
                )}
              </Ticket>
            </li>
          ))}
        </ul>
      </section>

      {past.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl">Earlier</h2>
          <ul className="mt-3 divide-y divide-line">
            {past.map((b) => (
              <li key={b.id} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3">
                <span>
                  <strong>{b.movie_title}</strong>{" "}
                  <span className="text-muted">
                    {dateTime(b.starts_at)}, seats {b.seats.join(", ")}
                  </span>
                </span>
                <span className="text-sm text-muted">
                  {STATUS[b.status]}
                  {REFUND[b.payment?.status ?? ""]}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
