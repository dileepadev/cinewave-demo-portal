"use client";

import { useActionState, useEffect, useRef } from "react";
import { completeTestPayment, startPayment } from "@/actions/bookings";
import type { Checkout } from "@/lib/types";
import { Message, Submit } from "./Form";

/** Starts the payment, then either plays the test payment or hands over to PayHere. */
export function Payment({ bookingId, total }: { bookingId: string; total: string }) {
  const [state, start] = useActionState(startPayment, {});
  if (state.checkout?.provider === "simulated") {
    return <TestPayment bookingId={bookingId} total={total} checkout={state.checkout} />;
  }
  if (state.checkout) return <HandOver checkout={state.checkout} />;
  return (
    <form action={start} className="grid gap-3">
      <input type="hidden" name="booking_id" value={bookingId} />
      <Submit className="btn w-full btn-primary" busy="Starting the payment…">
        Pay {total}
      </Submit>
      <Message state={state} />
    </form>
  );
}

function TestPayment({
  bookingId,
  total,
  checkout,
}: {
  bookingId: string;
  total: string;
  checkout: Checkout;
}) {
  const [state, complete] = useActionState(completeTestPayment, {});
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <form action={complete} className="grid gap-3 rounded-lg border-2 border-brand p-4">
      <h2 ref={heading} tabIndex={-1} className="text-base outline-none">
        Test payment
      </h2>
      <p className="text-sm text-muted">
        No card is needed and no money moves. Choose what the bank answers.
      </p>
      <input type="hidden" name="booking_id" value={bookingId} />
      <input type="hidden" name="payment_id" value={checkout.fields.payment_id} />
      <input type="hidden" name="signature" value={checkout.fields.signature} />
      <Submit name="outcome" value="paid" className="btn btn-primary">
        Approve {total}
      </Submit>
      <Submit name="outcome" value="failed" className="btn btn-quiet">
        Decline the payment
      </Submit>
      <Message state={state} />
    </form>
  );
}

function HandOver({ checkout }: { checkout: Checkout }) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => form.current?.submit(), []);
  return (
    <form ref={form} method="post" action={checkout.action_url} className="grid gap-3">
      {Object.entries(checkout.fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <p role="status" className="text-sm text-muted">
        Taking you to PayHere…
      </p>
      <button className="btn btn-primary">Continue to PayHere</button>
    </form>
  );
}
