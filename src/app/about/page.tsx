import { load } from "@/lib/api";
import { REPOSITORY } from "@/lib/demo";
import { count } from "@/lib/format";
import type { Hall } from "@/lib/types";

export const metadata = { title: "About" };

export default async function AboutPage() {
  const halls = await load<Hall[]>("/v1/halls");
  return (
    <div className="wrap max-w-3xl py-10">
      <h1 className="text-3xl">About CineWave</h1>
      <p className="mt-4 text-lg">
        CineWave is a made-up cinema in Sri Lanka, built to show how a booking system and an AI
        assistant can work together safely. Seats are really held, payments are only tests, and
        CineAgent asks before it changes anything.
      </p>
      <p className="mt-4">
        It is four open-source projects. Start with{" "}
        <a href={REPOSITORY} className="link">
          this portal’s source code
        </a>
        .
      </p>
      <h2 className="mt-10 text-xl">Our halls</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {halls.map((hall) => (
          <li key={hall.id} className="panel p-5">
            <h3>{hall.name}</h3>
            <p className="mt-1 text-sm text-muted">
              {count(hall.seat_count, "seat")}
              {hall.features.length > 0 && `, ${hall.features.join(", ")}`}
            </p>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 text-xl">Contact</h2>
      <p className="mt-3">
        Write to{" "}
        <a href="mailto:contact@dileepa.dev" className="link">
          contact@dileepa.dev
        </a>
        .
      </p>
    </div>
  );
}
