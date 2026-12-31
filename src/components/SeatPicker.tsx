"use client";

import { Accessibility } from "lucide-react";
import { useActionState, useState } from "react";
import { holdSeats } from "@/actions/bookings";
import { count, rupees } from "@/lib/format";
import type { Seat, SeatMap } from "@/lib/types";
import { Message, Submit } from "./Form";

const MAX_SEATS = 6;

/** The hall. Each seat is a checkbox, so a keyboard and a screen reader work as they always do. */
export function SeatPicker({ map, initial }: { map: SeatMap; initial: string[] }) {
  const [chosen, setChosen] = useState(initial);
  const [state, submit] = useActionState(holdSeats, {});
  const free = new Set(
    map.rows.flatMap((r) => r.seats.filter((s) => s.state === "available").map((s) => s.id)),
  );
  const seats = chosen.filter((id) => free.has(id));
  const full = seats.length >= MAX_SEATS;
  const total = { ...map.showtime.price, amount: map.showtime.price.amount * seats.length };

  const toggle = (id: string) =>
    setChosen(seats.includes(id) ? seats.filter((s) => s !== id) : [...seats, id]);

  return (
    <form action={submit}>
      <input type="hidden" name="showtime_id" value={map.showtime.id} />
      <div className="relative overflow-x-auto panel p-4 sm:p-8">
        <div className="mx-auto w-max min-w-full sm:min-w-0">
          <div aria-hidden className="mx-auto mb-6 max-w-xl text-center">
            <div className="screen" />
            <p className="-mt-5 text-xs text-muted">Screen</p>
          </div>
          <div className="grid gap-1.5">
            {map.rows.map((row) => (
              <fieldset key={row.label} className="flex items-center justify-center gap-1.5">
                <legend className="sr-only">Row {row.label}</legend>
                <span aria-hidden className="w-5 text-center text-xs font-semibold text-muted">
                  {row.label}
                </span>
                {row.seats.map((seat) => (
                  <SeatBox
                    key={seat.id}
                    seat={seat}
                    checked={seats.includes(seat.id)}
                    disabled={seat.state !== "available" || (full && !seats.includes(seat.id))}
                    onChange={() => toggle(seat.id)}
                  />
                ))}
                <span aria-hidden className="w-5" />
              </fieldset>
            ))}
          </div>
        </div>
        <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted">
          <Legend look="border-accent bg-surface border-2">Free</Legend>
          <Legend look="bg-brand">Yours</Legend>
          <Legend look="bg-line">Taken</Legend>
          <li className="flex items-center gap-2">
            <Accessibility aria-hidden className="size-4" /> Wheelchair space
          </li>
        </ul>
      </div>

      <div className="sticky bottom-0 z-10 -mx-4 mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line bg-surface px-4 py-4 sm:mx-0 sm:rounded-xl sm:border sm:px-6">
        <div aria-live="polite">
          <p className="font-semibold">
            {seats.length
              ? `${count(seats.length, "seat")}: ${seats.join(", ")}`
              : "Choose your seats"}
          </p>
          <p className="text-sm text-muted">
            {full
              ? `${rupees(total)}. That is the most for one booking.`
              : seats.length
                ? rupees(total)
                : `Up to ${MAX_SEATS}, ${rupees(map.showtime.price)} each`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Message state={state} />
          <Submit disabled={!seats.length} busy="Holding your seats…">
            Continue to checkout
          </Submit>
        </div>
      </div>
    </form>
  );
}

function SeatBox({
  seat,
  checked,
  disabled,
  onChange,
}: {
  seat: Seat;
  checked: boolean;
  disabled: boolean;
  onChange: () => void;
}) {
  const taken = seat.state !== "available";
  return (
    <label
      className={`grid size-8 place-items-center rounded-t-lg rounded-b-sm text-xs font-semibold tabular-nums has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${
        taken
          ? "bg-line text-muted"
          : checked
            ? "cursor-pointer bg-brand text-on-brand"
            : `border-2 border-accent hover:bg-brand/20 ${disabled ? "opacity-50" : "cursor-pointer"}`
      }`}
    >
      <input
        type="checkbox"
        name="seat"
        value={seat.id}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="sr-only"
        aria-label={`Seat ${seat.id}${seat.accessible ? ", wheelchair space" : ""}${taken ? ", taken" : ""}`}
      />
      {seat.accessible ? <Accessibility aria-hidden className="size-4" /> : seat.number}
    </label>
  );
}

function Legend({ look, children }: { look: string; children: string }) {
  return (
    <li className="flex items-center gap-2">
      <span aria-hidden className={`size-4 rounded-t-md rounded-b-xs ${look}`} />
      {children}
    </li>
  );
}
