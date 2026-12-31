"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { api, getUser } from "@/lib/api";
import { attempt, text } from "@/lib/form";
import type { Booking, Checkout, FormState } from "@/lib/types";

export async function holdSeats(_: FormState, form: FormData) {
  const showtime_id = text(form, "showtime_id");
  const seats = form.getAll("seat").map(String);
  if (!(await getUser())) {
    const back = `/showtimes/${showtime_id}?${new URLSearchParams(seats.map((s) => ["seat", s]))}`;
    redirect(`/sign-in?next=${encodeURIComponent(back)}`);
  }
  return attempt(async () => {
    if (!seats.length) return { error: "Choose at least one seat." };
    const body = { showtime_id, seats };
    const state = await attempt(async () => {
      const booking = await api<Booking>("/v1/bookings", { method: "POST", body });
      redirect(`/checkout/${booking.id}`);
    });
    refresh(); // Someone else may have taken a seat: show the map as it is now
    return state;
  });
}

export async function cancelBooking(_: FormState, form: FormData) {
  return attempt(async () => {
    const id = encodeURIComponent(text(form, "booking_id"));
    await api<Booking>(`/v1/bookings/${id}/cancel`, { method: "POST" });
    refresh();
    return { done: "Booking cancelled." };
  });
}

export interface PayState extends FormState {
  checkout?: Checkout;
}

export async function startPayment(_: PayState, form: FormData): Promise<PayState> {
  const id = encodeURIComponent(text(form, "booking_id"));
  let checkout: Checkout | undefined;
  const state = await attempt(async () => {
    checkout = await api<Checkout>(`/v1/bookings/${id}/checkout`, { method: "POST" });
  });
  return { ...state, checkout };
}

/** The test payment: the visitor decides whether it works. */
export async function completeTestPayment(_: FormState, form: FormData) {
  return attempt(async () => {
    const body = {
      payment_id: text(form, "payment_id"),
      signature: text(form, "signature"),
      outcome: form.get("outcome") === "paid" ? "paid" : "failed",
    };
    await api("/v1/payments/simulated/complete", { method: "POST", body });
    redirect(`/checkout/${encodeURIComponent(text(form, "booking_id"))}/result`);
  });
}
