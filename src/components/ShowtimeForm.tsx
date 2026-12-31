import { saveShowtime } from "@/actions/admin";
import { toLocalInput } from "@/lib/format";
import type { Hall, Movie, Showtime } from "@/lib/types";
import { ActionForm, Field, Submit } from "./Form";

export function ShowtimeForm({
  showtime,
  movies,
  halls,
  readOnly,
}: {
  showtime?: Showtime;
  movies: Pick<Movie, "id" | "title">[];
  halls: Pick<Hall, "id" | "name">[];
  readOnly: boolean;
}) {
  return (
    <ActionForm
      action={saveShowtime}
      locked={readOnly}
      className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1.4fr_1fr_auto]"
    >
      <input type="hidden" name="id" value={showtime?.id ?? ""} />
      <label className="grid gap-1.5 text-sm font-semibold">
        Movie
        <select name="movie_id" defaultValue={showtime?.movie_id} required className="field">
          {movies.map((m) => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        Hall
        <select name="hall_id" defaultValue={showtime?.hall_id} required className="field">
          {halls.map((h) => (
            <option key={h.id} value={h.id}>
              {h.name}
            </option>
          ))}
        </select>
      </label>
      <Field
        label="Start, Sri Lanka time"
        name="starts_at"
        type="datetime-local"
        defaultValue={showtime && toLocalInput(showtime.starts_at)}
        required
      />
      <Field
        label="Price in LKR"
        name="price"
        type="number"
        min={0}
        max={100000}
        step={0.01}
        defaultValue={showtime ? showtime.price.amount / 100 : 1500}
        required
      />
      <Submit busy="Saving…">{showtime ? "Save" : "Add"}</Submit>
    </ActionForm>
  );
}
