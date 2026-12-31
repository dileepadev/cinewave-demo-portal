"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap py-20">
      <h1 className="text-3xl">This page didn’t load</h1>
      <p className="mt-3 max-w-prose text-muted">
        CineWave may be waking up: the demo’s free hosting goes to sleep when nobody is around. Give
        it half a minute, then try again.
      </p>
      <button type="button" className="mt-6 btn btn-primary" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
