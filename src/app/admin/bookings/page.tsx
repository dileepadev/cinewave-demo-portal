import { markRefunded } from "@/actions/admin";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Pager } from "@/components/Pager";
import { load, requireStaff } from "@/lib/api";
import { dateTime, rupees } from "@/lib/format";
import type { AdminBooking, Page } from "@/lib/types";

export const metadata = { title: "Bookings" };

const STATUSES = ["held", "confirmed", "cancelled", "expired"];

export default async function BookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  const { readOnly } = await requireStaff("/admin/bookings");
  const query = await searchParams;
  const search = String(query.search ?? "").slice(0, 100);
  const status = STATUSES.find((s) => s === query.status) ?? "";
  const refunds = query.refunds === "1";
  const page = await load<Page<AdminBooking>>("/v1/admin/bookings", {
    query: {
      search,
      status,
      refund_pending: refunds || undefined,
      offset: Math.max(0, Math.trunc(Number(query.offset)) || 0),
    },
  });
  return (
    <>
      <h1 className="text-3xl">Bookings</h1>
      <form className="mt-6 flex flex-wrap items-end gap-3">
        <label className="grid flex-1 basis-56 gap-1.5 text-sm font-semibold">
          Reference or email
          <input name="search" type="search" defaultValue={search} className="field font-normal" />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Status
          <select name="status" defaultValue={status} className="field font-normal">
            <option value="">All</option>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
          <input
            name="refunds"
            type="checkbox"
            value="1"
            defaultChecked={refunds}
            className="size-4"
          />
          Refunds to do
        </label>
        <button className="btn btn-primary">Search</button>
      </form>
      {page.items.length === 0 ? (
        <p className="mt-8 text-muted">No bookings match.</p>
      ) : (
        <div
          role="region"
          aria-label="Bookings"
          tabIndex={0}
          className="relative mt-6 overflow-x-auto panel"
        >
          <table className="w-full min-w-3xl text-sm">
            <thead className="border-b border-line text-left text-muted">
              <tr>
                {["Reference", "Customer", "Showtime", "Seats", "Total", "Status"].map((h) => (
                  <th key={h} className="px-4 py-3 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {page.items.map((b) => (
                <tr key={b.id} className="align-top">
                  <td className="px-4 py-3 font-mono">{b.reference}</td>
                  <td className="px-4 py-3">
                    {b.customer_name ?? "Deleted account"}
                    <span className="block text-muted">{b.customer_email}</span>
                  </td>
                  <td className="px-4 py-3">
                    {b.movie_title}
                    <span className="block text-muted">
                      {dateTime(b.starts_at)}, {b.hall_name}
                    </span>
                  </td>
                  <td className="px-4 py-3">{b.seats.join(", ")}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{rupees(b.total)}</td>
                  <td className="px-4 py-3">
                    {b.status}
                    {b.payment?.status === "refunded" && (
                      <span className="block text-muted">refunded</span>
                    )}
                    {b.payment?.status === "refund_pending" && (
                      <ConfirmDialog
                        action={markRefunded}
                        values={{ id: b.payment.id }}
                        trigger="Mark as refunded"
                        title={`Mark ${b.reference} as refunded?`}
                        confirm="Mark as refunded"
                        disabled={readOnly}
                        className="mt-1 btn btn-quiet"
                      >
                        Do this after you have sent {rupees(b.total)} back in PayHere. It sends no
                        money itself.
                      </ConfirmDialog>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager
        page={page}
        path="/admin/bookings"
        query={{ search, status, ...(refunds ? { refunds: "1" } : {}) }}
      />
    </>
  );
}
