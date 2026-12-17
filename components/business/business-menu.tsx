"use client";

import { Archive, Ellipsis, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useDataApi } from "@/components/data/data-provider";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";

type Props = { businessId: string; name: string; backHref: string };

/** ⋯ menu on Business detail: Archive (with Undo) and Delete (with confirmation). */
export function BusinessMenu({ businessId, name, backHref }: Props) {
  const router = useRouter();
  const toast = useToast();
  const { deleteBusiness, setBusinessArchived } = useDataApi();
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    // Focus the first item so the menu works from the keyboard.
    menu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const onDown = (e: PointerEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function archive() {
    setOpen(false);
    setBusy(true);
    const result = await setBusinessArchived(businessId, true).catch(() => null);
    setBusy(false);
    if (!result?.ok) {
      toast({ message: result?.message ?? "Couldn't update. Try again.", tone: "error" });
      return;
    }
    router.replace(backHref);
    toast({
      message: "Business archived.",
      action: {
        label: "Undo",
        onAction: async () => {
          const undo = await setBusinessArchived(businessId, false).catch(() => null);
          if (!undo?.ok) toast({ message: undo?.message ?? "Couldn't update. Try again.", tone: "error" });
        },
      },
    });
  }

  async function remove() {
    setBusy(true);
    const result = await deleteBusiness(businessId).catch(() => null);
    setBusy(false);
    if (!result?.ok) {
      toast({ message: result?.message ?? "Couldn't delete. Try again.", tone: "error" });
      return;
    }
    setConfirming(false);
    router.replace(backHref);
    toast({ message: "Business deleted." });
  }

  // Up and down arrows move between items. Tab leaves the menu and closes it.
  function moveFocus(e: ReactKeyboardEvent<HTMLDivElement>) {
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    const index = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      items[(index + step + items.length) % items.length]?.focus();
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      items[e.key === "Home" ? 0 : items.length - 1]?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  }

  const item =
    "flex min-h-11 w-full items-center gap-3 px-4 text-left text-[15px] focus-visible:bg-card focus-visible:outline-none";

  return (
    <div ref={wrapper} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-label="More actions"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        disabled={busy}
        onClick={() => setOpen((o) => !o)}
        className="flex size-11 items-center justify-center rounded-full text-ink-medium focus-visible:outline-2 focus-visible:outline-ink disabled:opacity-40"
      >
        <Ellipsis size={22} strokeWidth={1.8} aria-hidden />
      </button>
      {open && (
        <div
          ref={menu}
          id={menuId}
          role="menu"
          aria-label="More actions"
          onKeyDown={moveFocus}
          className="absolute top-full right-0 z-20 mt-1 w-48 overflow-hidden rounded-chip border border-line bg-surface py-1 shadow-lg"
        >
          <button type="button" role="menuitem" onClick={archive} className={`${item} text-ink`}>
            <Archive size={18} strokeWidth={1.7} aria-hidden />
            Archive
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setConfirming(true);
            }}
            className={`${item} text-rose-deep`}
          >
            <Trash2 size={18} strokeWidth={1.7} aria-hidden />
            Delete
          </button>
        </div>
      )}
      {confirming && (
        <Sheet
          title={`Delete ${name}?`}
          onClose={() => !busy && setConfirming(false)}
          footer={
            <>
              <Button variant="secondary" className="flex-1" disabled={busy} onClick={() => setConfirming(false)}>
                Cancel
              </Button>
              <Button variant="destructive" className="flex-1" disabled={busy} aria-busy={busy} onClick={remove}>
                {busy ? "Deleting" : "Delete"}
              </Button>
            </>
          }
        >
          <p className="pt-1 pb-2 text-[15px] leading-snug text-ink-medium">
            This deletes the business with all its visits and follow-ups for the whole team. It can&apos;t be undone.
            To hide it instead, use Archive.
          </p>
        </Sheet>
      )}
    </div>
  );
}
