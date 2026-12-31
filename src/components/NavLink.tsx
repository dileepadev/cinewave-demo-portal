"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Pending } from "./Pending";

export function NavLink({ href, children }: { href: string; children: string }) {
  const path = usePathname();
  const current =
    href === "/"
      ? path === "/" || path.startsWith("/movies")
      : path === href || (href !== "/admin" && path.startsWith(`${href}/`));
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className="flex min-h-11 items-center border-b-2 border-transparent text-sm font-semibold whitespace-nowrap text-muted hover:text-ink aria-[current=page]:border-brand aria-[current=page]:text-ink"
    >
      {children}
      <Pending />
    </Link>
  );
}
