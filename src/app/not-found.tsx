import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="wrap py-20">
      <h1 className="text-3xl">There is nothing here</h1>
      <p className="mt-3 text-muted">The page doesn’t exist, or it belongs to another account.</p>
      <Link href="/" className="mt-6 btn btn-primary">
        See what’s showing
      </Link>
    </div>
  );
}
