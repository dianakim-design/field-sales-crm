"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

type SheetProps = {
  title: string;
  subtitle?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  /** Sticky bottom bar, for example Cancel and Save. */
  footer?: ReactNode;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Tab and Shift+Tab cycle inside the sheet, so focus never lands on the screen behind it. */
function keepFocusInside(e: KeyboardEvent, panel: HTMLElement | null) {
  if (!panel) return;
  const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
  if (items.length === 0) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  const inside = panel.contains(active);
  if (e.shiftKey && (active === first || active === panel || !inside)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (active === last || !inside)) {
    e.preventDefault();
    first.focus();
  }
}

/** Bottom sheet over a dimmed backdrop. Render it to open it; unmount it to close it. */
export function Sheet({ title, subtitle, onClose, children, footer }: SheetProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
      if (e.key === "Tab") keepFocusInside(e, panelRef.current);
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-40 mx-auto flex max-w-[430px] flex-col justify-end">
      <div
        aria-hidden
        onClick={onClose}
        className="absolute inset-0 bg-dim/70 transition-opacity duration-300 ease-brand starting:opacity-0"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative flex w-full min-w-0 max-h-[min(92dvh,calc(100dvh-env(safe-area-inset-top)-12px))] flex-col rounded-t-sheet bg-surface shadow-lg outline-none transition-transform duration-300 ease-brand starting:translate-y-full"
      >
        <div className="flex justify-center pt-2 pb-1">
          <span aria-hidden className="h-[5px] w-9 rounded-pill bg-line" />
        </div>
        <div className="flex items-start gap-3 px-5 pt-1 pb-3">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-[17px] font-semibold text-ink">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-[13px] text-ink-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mt-1 -mr-2 flex size-11 items-center justify-center rounded-full text-ink-muted focus-visible:outline-2 focus-visible:outline-ink"
          >
            <span className="flex size-[30px] items-center justify-center rounded-full bg-card">
              <X size={16} strokeWidth={1.8} />
            </span>
          </button>
        </div>
        {/* Vertical scrolling only: no sideways drift on iPhone. pinch-zoom stays allowed for accessibility. */}
        <div className="min-w-0 flex-1 touch-pan-y touch-pinch-zoom overflow-x-hidden overflow-y-auto overscroll-contain px-5 pb-6">
          {children}
        </div>
        {footer && (
          <div className="flex gap-3 border-t border-line bg-surface px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
