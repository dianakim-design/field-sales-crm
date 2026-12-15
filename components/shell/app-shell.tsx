import { Suspense, type ReactNode } from "react";
import { TabBar, TabBarView } from "./tab-bar";
import { isDemoMode } from "@/lib/access";
import { cn } from "@/lib/cn";
import { UndoActions } from "./undo-actions";

/** 430px column centered on the page, with room for the tab bar. */
export function AppShell({ children, modal }: { children: ReactNode; modal?: ReactNode }) {
  return (
    <div className="relative mx-auto min-h-dvh max-w-[430px] bg-page min-[431px]:border-x min-[431px]:border-line">
      {isDemoMode() && (
        <p className="sticky top-0 z-20 bg-rose-mist px-5 pt-[calc(8px+env(safe-area-inset-top))] pb-2 text-center text-[13px] font-medium text-rose-deep">
          Read-only demo. Changes aren&apos;t saved.
        </p>
      )}
      <main
        className={cn(
          "pb-[calc(96px+env(safe-area-inset-bottom))]",
          // Below the demo banner, which already clears the status bar.
          isDemoMode() && "[--safe-top:0px]",
        )}
      >
        {children}
      </main>
      {modal}
      <UndoActions />
      <Suspense fallback={<TabBarView active={null} />}>
        <TabBar />
      </Suspense>
    </div>
  );
}
