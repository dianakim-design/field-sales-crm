"use client";

import { CalendarCheck, Plus, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const tabClass = (active: boolean) =>
  cn(
    "flex min-h-11 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors duration-200",
    "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink",
    active ? "text-ink" : "text-ink-soft",
  );

type Active = "today" | "businesses" | null;

/** Reads the URL, so render it inside Suspense with <TabBarView active={null} /> as the fallback. */
export function TabBar() {
  const pathname = usePathname();
  if (pathname === "/unlock") return null; // Nothing to navigate to before signing in.
  return <TabBarView active={pathname === "/" ? "today" : pathname.startsWith("/business") ? "businesses" : null} />;
}

export function TabBarView({ active }: { active: Active }) {
  const onToday = active === "today";
  const onBusinesses = active === "businesses";

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[430px] border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      <div className="flex h-[68px] items-center px-6">
        <Link href="/" aria-current={onToday ? "page" : undefined} className={tabClass(onToday)}>
          <CalendarCheck size={22} strokeWidth={1.7} aria-hidden />
          Today
        </Link>
        <Link
          href="/log"
          aria-label="Log visit"
          className="mx-6 flex size-[52px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-rose bg-ink text-surface shadow-md transition-transform duration-200 ease-brand active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <Plus size={24} strokeWidth={1.8} aria-hidden />
        </Link>
        <Link href="/businesses" aria-current={onBusinesses ? "page" : undefined} className={tabClass(onBusinesses)}>
          <Store size={22} strokeWidth={1.7} aria-hidden />
          Businesses
        </Link>
      </div>
    </nav>
  );
}
