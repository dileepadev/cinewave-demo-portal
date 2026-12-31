"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { api } from "@/lib/api";
import { attempt, text } from "@/lib/form";
import { fromLocalInput } from "@/lib/format";
import type { FormState, Hall, Movie, Showtime } from "@/lib/types";

// The core API decides who may do this. These actions only pass the visitor's token on.

const id = (form: FormData) => encodeURIComponent(text(form, "id"));

export async function saveMovie(_: FormState, form: FormData) {
  return attempt(async () => {
    const body = {
      title: text(form, "title"),
      description: text(form, "description"),
      release_date: text(form, "release_date"),
      duration_minutes: Number(form.get("duration_minutes")),
      genres: text(form, "genres")
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean),
      language: text(form, "language"),
      rating: text(form, "rating"),
      status: text(form, "status"),
    };
    const movie = id(form)
      ? await api<Movie>(`/v1/admin/movies/${id(form)}`, { method: "PUT", body })
      : await api<Movie>("/v1/admin/movies", { method: "POST", body });
    const poster = form.get("poster");
    if (poster instanceof File && poster.size) {
      const upload = new FormData();
      upload.set("file", poster);
      const state = await attempt(async () => {
        await api(`/v1/admin/movies/${movie.id}/poster`, { method: "PUT", body: upload });
      });
      // The movie itself is saved, so a second try must not add it again.
      if (state.error)
        redirect(`/admin/movies/${movie.id}?poster_error=${encodeURIComponent(state.error)}`);
    }
    redirect("/admin/movies");
  });
}

export async function saveHall(_: FormState, form: FormData) {
  return attempt(async () => {
    const body = {
      name: text(form, "name"),
      features: text(form, "features")
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean),
      rows: JSON.parse(text(form, "rows") || "[]") as unknown,
    };
    if (id(form)) await api<Hall>(`/v1/admin/halls/${id(form)}`, { method: "PUT", body });
    else await api<Hall>("/v1/admin/halls", { method: "POST", body });
    redirect("/admin/halls");
  });
}

export async function saveShowtime(_: FormState, form: FormData) {
  return attempt(async () => {
    const body = {
      movie_id: text(form, "movie_id"),
      hall_id: text(form, "hall_id"),
      starts_at: fromLocalInput(text(form, "starts_at")),
      price: Math.round(Number(form.get("price")) * 100),
    };
    if (id(form)) await api<Showtime>(`/v1/admin/showtimes/${id(form)}`, { method: "PUT", body });
    else await api<Showtime>("/v1/admin/showtimes", { method: "POST", body });
    refresh();
    return { done: id(form) ? "Showtime saved." : "Showtime added." };
  });
}

export async function remove(_: FormState, form: FormData) {
  const kind = text(form, "kind");
  return attempt(async () => {
    if (!["movies", "halls", "showtimes"].includes(kind)) return { error: "Nothing to delete." };
    await api(`/v1/admin/${kind}/${id(form)}`, { method: "DELETE" });
    refresh();
    return { done: "Deleted." };
  });
}

export async function markRefunded(_: FormState, form: FormData) {
  return attempt(async () => {
    await api(`/v1/admin/payments/${id(form)}/refunded`, { method: "POST" });
    refresh();
    return { done: "Marked as refunded." };
  });
}
