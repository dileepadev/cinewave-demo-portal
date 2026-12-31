import { notFound } from "next/navigation";
import { MovieForm } from "@/components/MovieForm";
import { load, requireStaff } from "@/lib/api";
import type { Movie, Page } from "@/lib/types";

export const metadata = { title: "Movie" };

export default async function EditMoviePage({
  params,
  searchParams,
}: PageProps<"/admin/movies/[id]">) {
  const { id } = await params;
  const { readOnly } = await requireStaff(`/admin/movies/${id}`);
  const { poster_error } = await searchParams;
  // Archived movies are only in the staff's list.
  const movies =
    id === "new" ? null : await load<Page<Movie>>("/v1/admin/movies", { query: { limit: 100 } });
  const movie = movies?.items.find((m) => m.id === id);
  if (id !== "new" && !movie) notFound();
  return (
    <>
      <h1 className="text-3xl">{movie?.title ?? "Add a movie"}</h1>
      {poster_error && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          The movie is saved, but not its poster. {String(poster_error).slice(0, 200)}
        </p>
      )}
      <MovieForm key={id} movie={movie} readOnly={readOnly} />
    </>
  );
}
