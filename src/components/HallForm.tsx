"use client";

import { useState } from "react";
import { saveHall } from "@/actions/admin";
import { count } from "@/lib/format";
import type { Hall } from "@/lib/types";
import { ActionForm, Field, Submit } from "./Form";

interface Row {
  seats: number;
  accessible: string;
}

const letter = (index: number) => String.fromCharCode(65 + index);

export function HallForm({ hall, readOnly }: { hall?: Hall; readOnly: boolean }) {
  const [rows, setRows] = useState<Row[]>(
    hall?.rows.map((r) => ({ seats: r.seats, accessible: (r.accessible ?? []).join(", ") })) ?? [
      { seats: 10, accessible: "" },
    ],
  );
  const change = (index: number, values: Partial<Row>) =>
    setRows(rows.map((row, i) => (i === index ? { ...row, ...values } : row)));
  // Rows are named by their place, from the screen to the back.
  const value = rows.map((row, i) => ({
    label: letter(i),
    seats: row.seats,
    accessible: row.accessible
      .split(",")
      .map((n) => Number(n.trim()))
      .filter(Boolean),
  }));

  return (
    <ActionForm action={saveHall} locked={readOnly} className="mt-6 grid max-w-2xl gap-5">
      <input type="hidden" name="id" value={hall?.id ?? ""} />
      <input type="hidden" name="rows" value={JSON.stringify(value)} />
      <Field label="Name" name="name" defaultValue={hall?.name} maxLength={80} required />
      <Field
        label="Features"
        name="features"
        defaultValue={hall?.features.join(", ")}
        hint="Separated by commas, such as 4K laser, Dolby Atmos"
      />
      <div>
        <h2 className="text-lg">Rows</h2>
        <p className="text-sm text-muted">
          From the screen to the back.{" "}
          {count(
            rows.reduce((sum, r) => sum + r.seats, 0),
            "seat",
          )}{" "}
          in total. A hall with upcoming showtimes keeps its seats.
        </p>
        <ul className="mt-4 grid gap-3">
          {rows.map((row, i) => (
            <li key={i} className="flex flex-wrap items-center gap-3">
              <strong className="w-5">{letter(i)}</strong>
              <label className="flex items-center gap-2 text-sm">
                Seats
                <input
                  type="number"
                  min={1}
                  max={30}
                  required
                  value={row.seats || ""}
                  onChange={(e) => change(i, { seats: e.target.valueAsNumber || 0 })}
                  className="field w-20"
                />
              </label>
              <label className="flex items-center gap-2 text-sm">
                Wheelchair spaces
                <input
                  value={row.accessible}
                  placeholder="1, 2"
                  onChange={(e) => change(i, { accessible: e.target.value })}
                  className="field w-28"
                />
              </label>
              {i === rows.length - 1 && i > 0 && (
                <button
                  type="button"
                  className="btn btn-quiet"
                  onClick={() => setRows(rows.slice(0, -1))}
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="mt-4 btn btn-quiet"
          disabled={rows.length >= 26}
          onClick={() => setRows([...rows, { seats: rows.at(-1)?.seats ?? 10, accessible: "" }])}
        >
          Add a row
        </button>
      </div>
      <Submit className="btn justify-self-start btn-primary" busy="Saving…">
        Save hall
      </Submit>
    </ActionForm>
  );
}
