import Link from "next/link";
import type { Page } from "@/lib/types";

/** Links to the next and previous part of a list. */
export function Pager({
  page,
  path,
  query,
}: {
  page: Page<unknown>;
  path: string;
  query: Record<string, string>;
}) {
  if (page.total <= page.limit) return null;
  const link = (offset: number) =>
    `${path}?${new URLSearchParams({ ...query, offset: String(offset) })}`;
  return (
    <nav aria-label="Pages" className="mt-6 flex items-center gap-4 text-sm">
      {page.offset > 0 && (
        <Link className="btn btn-quiet" href={link(Math.max(0, page.offset - page.limit))}>
          Previous
        </Link>
      )}
      <span className="text-muted">
        {page.offset + 1} to {page.offset + page.items.length} of {page.total}
      </span>
      {page.offset + page.items.length < page.total && (
        <Link className="btn btn-quiet" href={link(page.offset + page.limit)}>
          Next
        </Link>
      )}
    </nav>
  );
}
