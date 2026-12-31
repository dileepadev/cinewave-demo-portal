import { NavLink } from "@/components/NavLink";
import { requireStaff } from "@/lib/api";

export const metadata = { title: { default: "Staff", template: "%s · CineWave staff" } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const { readOnly } = await requireStaff("/admin");
  return (
    <div className="wrap py-6">
      <nav aria-label="Staff" className="flex gap-6 overflow-x-auto border-b border-line">
        <NavLink href="/admin">Overview</NavLink>
        <NavLink href="/admin/bookings">Bookings</NavLink>
        <NavLink href="/admin/movies">Movies</NavLink>
        <NavLink href="/admin/halls">Halls</NavLink>
        <NavLink href="/admin/showtimes">Showtimes</NavLink>
      </nav>
      {readOnly && (
        <p className="mt-5 rounded-lg border border-warn px-4 py-3 text-sm font-medium text-warn">
          You are looking around with the demo staff account. It can see everything here, but not
          change anything.
        </p>
      )}
      <div className="py-8">{children}</div>
    </div>
  );
}
