import Link from "next/link";
import { redirect } from "next/navigation";
import { cancelBooking } from "@/actions/bookings";
import { BookingSummary } from "@/components/BookingSummary";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Countdown } from "@/components/Countdown";
import { Payment } from "@/components/Payment";
import { load, requireUser } from "@/lib/api";
import { rupees } from "@/lib/format";
import type { Booking } from "@/lib/types";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage({ params }: PageProps<"/checkout/[id]">) {
  const { id } = await params;
  await requireUser(`/checkout/${id}`);
  const booking = await load<Booking>(`/v1/bookings/${encodeURIComponent(id)}`);
  if (booking.status === "confirmed") redirect(`/checkout/${id}/result`);
  const held = booking.status === "held" && booking.hold_expires_at;

  return (
    <div className="wrap max-w-2xl py-10">
      <h1 className="text-3xl">{held ? "Checkout" : "These seats are free again"}</h1>
      <div className="mt-6 panel p-5 sm:p-6">
        <BookingSummary booking={booking} />
        <div className="mt-6 border-t border-line pt-6">
          {held ? (
            <div className="grid gap-4">
              <p>
                Your seats are held for <Countdown until={booking.hold_expires_at!} />.
              </p>
              {booking.payment?.status === "failed" && (
                <p role="status" className="text-sm font-medium text-danger">
                  The last payment didn’t go through. You can try again.
                </p>
              )}
              <Payment bookingId={booking.id} total={rupees(booking.total)} />
              <ConfirmDialog
                action={cancelBooking}
                values={{ booking_id: booking.id }}
                trigger="Let the seats go"
                title="Let these seats go?"
                confirm="Let them go"
              >
                Other people can book them right away.
              </ConfirmDialog>
            </div>
          ) : (
            <div className="grid gap-4">
              <p>
                {booking.status === "expired"
                  ? "The ten minutes are over, so the seats went back on sale. Nothing was charged."
                  : "This booking is cancelled."}
              </p>
              <Link
                href={`/showtimes/${booking.showtime_id}`}
                className="btn justify-self-start btn-primary"
              >
                Choose seats again
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
