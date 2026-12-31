import Link from "next/link";
import { REPOSITORY } from "@/lib/demo";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line text-sm text-muted">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-3 pt-8 pb-20 sm:pb-8">
        <p>A demo project. The cinema and its movies are made up, and no real money moves.</p>
        <nav aria-label="More" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/about" className="hover:text-ink">
            About
          </Link>
          <Link href="/privacy" className="hover:text-ink">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-ink">
            Terms
          </Link>
          <a href={REPOSITORY} className="hover:text-ink">
            Source code
          </a>
        </nav>
      </div>
    </footer>
  );
}
