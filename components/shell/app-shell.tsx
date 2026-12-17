import { Suspense, type ReactNode } from "react";
import { TabBar, TabBarView } from "./tab-bar";
import { dataMode } from "@/lib/access";
import { cn } from "@/lib/cn";
import { SandboxBanner } from "./sandbox-banner";

/** 430px column centered on the page, with room for the tab bar. */
export function AppShell({ children, modal }: { children: ReactNode; modal?: ReactNode }) {
  const mode = dataMode();
  return (
    <div className="relative mx-auto min-h-dvh max-w-[430px] bg-page min-[431px]:border-x min-[431px]:border-line">
      {mode === "sandbox" && <SandboxBanner />}
      {mode === "readonly" && (
        <p className="sticky top-0 z-20 bg-rose-mist px-5 pt-[calc(8px+env(safe-area-inset-top))] pb-2 text-center text-[13px] font-medium text-rose-deep">
          Read-only demo. Changes aren&apos;t saved.
        </p>
      )}
      <main
        className={cn(
          "pb-[calc(96px+env(safe-area-inset-bottom))]",
          // Below a demo banner, which already clears the status bar.
          mode !== "airtable" && "[--safe-top:0px]",
        )}
      >
        {children}
      </main>
      {modal}
      <Suspense fallback={<TabBarView active={null} />}>
        <TabBar />
      </Suspense>
    </div>
  );
}
