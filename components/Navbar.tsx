import Link from "next/link";
import { logoutAction } from "@/app/auth/actions";
import { Button } from "@/components/Button";
import { DemoModeToggle } from "@/components/DemoModeToggle";
import { getRoleLabel } from "@/lib/auth/types";
import type { AuthUser } from "@/lib/auth/types";

type NavbarProps = {
  demoModeEnabled?: boolean;
  user?: AuthUser | null;
};

export function Navbar({ demoModeEnabled = false, user = null }: NavbarProps) {
  const links = getNavigationLinks(user);

  return (
    <header className="border-b border-white/10 bg-coal/85 backdrop-blur">
      <nav className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link className="flex items-center gap-3" href="/">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange-500 text-xl font-black text-stone-950">
            Q
          </span>
          <span className="text-lg font-bold text-cream">QueueFlow</span>
        </Link>
        <div className="hidden items-center gap-7 text-sm font-medium text-stone-300 md:flex">
          {links.map((link) => (
            <Link
              className="transition hover:text-orange-300"
              href={link.href}
              key={`${link.label}-${link.href}`}
            >
              {link.label}
            </Link>
          ))}
        </div>
        <div className="hidden items-center gap-3 sm:flex">
          <DemoModeToggle enabled={demoModeEnabled} />
          {user ? (
            <>
              <span className="hidden rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-stone-300 lg:inline-flex">
                {getRoleLabel(user.role)}
              </span>
              <form action={logoutAction}>
                <Button size="sm" variant="secondary">
                  Log out
                </Button>
              </form>
            </>
          ) : (
            <>
              <Button href="/auth/login" size="sm" variant="secondary">
                Log in
              </Button>
              <Button href="/auth/signup" size="sm">
                Sign up
              </Button>
            </>
          )}
        </div>
      </nav>
      <div className="mx-auto w-full max-w-7xl px-5 pb-4 sm:hidden">
        <div className="flex gap-3 overflow-x-auto pb-3 text-sm font-medium text-stone-300">
          {links.map((link) => (
            <Link
              className="shrink-0 transition hover:text-orange-300"
              href={link.href}
              key={`${link.label}-${link.href}`}
            >
              {link.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <DemoModeToggle enabled={demoModeEnabled} />
          {user ? (
            <form action={logoutAction}>
              <Button size="sm" variant="secondary">
                Log out
              </Button>
            </form>
          ) : (
            <>
              <Button href="/auth/login" size="sm" variant="secondary">
                Log in
              </Button>
              <Button href="/auth/signup" size="sm">
                Sign up
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function getNavigationLinks(user: AuthUser | null) {
  const baseLinks = [
    { href: "/restaurants", label: "Restaurants" },
    { href: "/categories", label: "Categories" },
    { href: "/live-queues", label: "Live queues" },
    { href: "/for-restaurants", label: "For restaurants" },
  ];

  if (!user) {
    return baseLinks;
  }

  if (user.role === "admin") {
    return [
      ...baseLinks,
      { href: "/admin", label: "Admin" },
      { href: "/staff", label: "Staff" },
    ];
  }

  if (user.role === "restaurant_owner" || user.role === "restaurant_staff") {
    return [...baseLinks, { href: "/staff", label: "Staff" }];
  }

  return [...baseLinks, { href: "/reservations", label: "Reservations" }];
}
