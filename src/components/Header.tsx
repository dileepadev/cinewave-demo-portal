import Link from "next/link";
import type { User } from "@/lib/types";
import { Logo } from "./Logo";
import { NavLink } from "./NavLink";
import { ThemeButton } from "./ThemeButton";

export function Header({ user }: { user: User | null }) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="wrap flex flex-wrap items-center gap-x-8">
        <Link href="/" className="flex min-h-14 items-center">
          <Logo className="h-5 w-auto" />
        </Link>
        <nav
          aria-label="Main"
          className="order-last flex w-full gap-6 overflow-x-auto sm:order-none sm:w-auto"
        >
          <NavLink href="/">Movies</NavLink>
          <NavLink href="/tickets">My tickets</NavLink>
          <NavLink href="/chat">CineAgent</NavLink>
          {user && user.role !== "customer" && <NavLink href="/admin">Staff</NavLink>}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <ThemeButton />
          {user ? (
            <Link href="/account" className="btn max-w-40 px-3 hover:bg-raised">
              <span className="truncate">{user.name}</span>
            </Link>
          ) : (
            <Link href="/sign-in" className="btn btn-primary">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
