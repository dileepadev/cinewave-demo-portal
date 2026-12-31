import Link from "next/link";
import { remove } from "@/actions/admin";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { load, requireStaff } from "@/lib/api";
import { count } from "@/lib/format";
import type { Hall } from "@/lib/types";

export const metadata = { title: "Halls" };

export default async function HallsPage() {
  const { readOnly } = await requireStaff("/admin/halls");
  const halls = await load<Hall[]>("/v1/halls");
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Halls</h1>
        <Link href="/admin/halls/new" className="btn btn-primary">
          Add a hall
        </Link>
      </div>
      <ul className="mt-6 divide-y divide-line panel">
        {halls.map((h) => (
          <li key={h.id} className="flex flex-wrap items-center gap-4 p-4">
            <div className="min-w-40 flex-1">
              <h2 className="text-base">{h.name}</h2>
              <p className="text-sm text-muted">
                {count(h.seat_count, "seat")} in {count(h.rows.length, "row")}
              </p>
            </div>
            <Link href={`/admin/halls/${h.id}`} className="btn btn-quiet">
              {readOnly ? "View" : "Edit"}
            </Link>
            <ConfirmDialog
              action={remove}
              values={{ kind: "halls", id: h.id }}
              trigger="Delete"
              title={`Delete ${h.name}?`}
              confirm="Delete hall"
              disabled={readOnly}
            >
              A hall with showtimes can’t be deleted.
            </ConfirmDialog>
          </li>
        ))}
      </ul>
    </>
  );
}
