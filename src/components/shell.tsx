"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowDownToLine,
  Gamepad2,
  Gift,
  History,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Receipt,
  Settings,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { cn } from "@/components/ui";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/users", label: "Players", icon: Users },
  { href: "/games", label: "Games", icon: Gamepad2 },
  { href: "/transactions", label: "Transactions", icon: Receipt },
  { href: "/withdrawals", label: "Withdrawals", icon: ArrowDownToLine },
  { href: "/payouts", label: "Winning payouts", icon: Trophy },
  { href: "/referrals", label: "Referrals & bonus", icon: Gift },
  { href: "/announcements", label: "Announcements", icon: Megaphone },
  { href: "/activity", label: "Activity log", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active ? "bg-gold/15 text-gold" : "text-muted hover:bg-surface-2 hover:text-ink",
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function Brand() {
  return (
    <Link href="/dashboard" className="flex items-center gap-3 px-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="PluserGames" className="h-10 w-auto" />
      <span className="text-xs font-semibold uppercase tracking-widest text-muted">Admin</span>
    </Link>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const { admin, ready, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (ready && !admin) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, admin, router, pathname]);

  if (!ready || !admin) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-muted">Loading…</div>;
  }

  const signOut = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden w-64 shrink-0 border-r border-line bg-surface lg:flex lg:flex-col">
        <div className="px-4 py-5">
          <Brand />
        </div>
        <div className="flex-1 overflow-y-auto px-3">
          <NavLinks />
        </div>
        <div className="border-t border-line p-4">
          <p className="truncate text-sm font-medium text-ink">{admin.email}</p>
          <p className="text-xs text-muted">{admin.isSuper ? "Super admin" : "Admin"}</p>
          <button type="button" onClick={signOut} className="mt-3 flex items-center gap-2 text-sm text-muted hover:text-bad">
            <LogOut className="size-4" /> Log out
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-surface/95 px-4 py-3 backdrop-blur lg:hidden">
        <Brand />
        <button type="button" onClick={() => setMenuOpen(true)} className="text-ink" aria-label="Open menu">
          <Menu className="size-6" />
        </button>
      </header>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 bg-black/60 lg:hidden" onClick={() => setMenuOpen(false)}>
          <div className="h-full w-72 bg-surface p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <Brand />
              <button type="button" onClick={() => setMenuOpen(false)} className="text-muted" aria-label="Close menu">
                <X className="size-5" />
              </button>
            </div>
            <NavLinks onNavigate={() => setMenuOpen(false)} />
            <button type="button" onClick={signOut} className="mt-6 flex items-center gap-2 px-3 text-sm text-muted hover:text-bad">
              <LogOut className="size-4" /> Log out
            </button>
          </div>
        </div>
      ) : null}

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
