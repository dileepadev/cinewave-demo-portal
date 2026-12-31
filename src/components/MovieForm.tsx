"use client";

import { saveMovie } from "@/actions/admin";
import type { Movie } from "@/lib/types";
import { ActionForm, Field, Submit } from "./Form";

export function MovieForm({ movie, readOnly }: { movie?: Movie; readOnly: boolean }) {
  return (
    <ActionForm action={saveMovie} locked={readOnly} className="mt-6 grid gap-5 sm:grid-cols-2">
      {({ fields }) => (
        <>
          <input type="hidden" name="id" value={movie?.id ?? ""} />
          <Field label="Title" name="title" defaultValue={movie?.title} maxLength={80} required />
          <Field label="Status">
            {(props) => (
              <select {...props} name="status" defaultValue={movie?.status ?? "coming_soon"}>
                <option value="coming_soon">Coming soon</option>
                <option value="now_showing">Now showing</option>
                <option value="archived">Archived</option>
              </select>
            )}
          </Field>
          <div className="sm:col-span-2">
            <Field label="Description">
              {(props) => (
                <textarea
                  {...props}
                  name="description"
                  rows={4}
                  maxLength={2000}
                  required
                  defaultValue={movie?.description}
                />
              )}
            </Field>
          </div>
          <Field
            label="Release date"
            name="release_date"
            type="date"
            defaultValue={movie?.release_date}
            required
          />
          <Field
            label="Length in minutes"
            name="duration_minutes"
            type="number"
            min={1}
            max={600}
            defaultValue={movie?.duration_minutes}
            required
          />
          <Field
            label="Genres"
            name="genres"
            defaultValue={movie?.genres.join(", ")}
            hint="Up to 6, separated by commas"
            error={fields?.genres}
            required
          />
          <Field label="Language" name="language" defaultValue={movie?.language} required />
          <Field label="Rating" name="rating" defaultValue={movie?.rating} required />
          <Field
            label="Poster"
            name="poster"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hint="Two wide by three high. PNG, JPEG or WebP, up to 2 MB."
          />
          <Submit className="btn justify-self-start btn-primary" busy="Saving…">
            Save movie
          </Submit>
        </>
      )}
    </ActionForm>
  );
}
