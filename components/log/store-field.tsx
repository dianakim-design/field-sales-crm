"use client";

import { Lock, Plus } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import { LocalDate } from "@/components/ui/local-date";
import { cn } from "@/lib/cn";
import type { BusinessListItem } from "@/lib/types";

export type StoreChoice = { kind: "existing"; id: string } | { kind: "new" } | null;

type StoreFieldProps = {
  businesses: BusinessListItem[];
  text: string;
  choice: StoreChoice;
  onChange: (text: string, choice: StoreChoice) => void;
  /** Opened from a business: shown read-only. */
  locked?: BusinessListItem | null;
  error?: string;
};

const MAX_MATCHES = 5;

/** Same matching for Log visit and New business: name contains the text, prefix matches first. */
export function matchesFor(businesses: BusinessListItem[], text: string) {
  const q = text.trim().toLowerCase();
  if (!q) return [];
  return businesses
    .filter((b) => b.name.toLowerCase().includes(q))
    .sort((a, b) => Number(!a.name.toLowerCase().startsWith(q)) - Number(!b.name.toLowerCase().startsWith(q)) || a.name.localeCompare(b.name))
    .slice(0, MAX_MATCHES);
}

export function LastVisit({ business }: { business: BusinessListItem }) {
  return (
    <>
      In your list ·{" "}
      {business.lastVisit ? (
        <>
          last visit <LocalDate iso={business.lastVisit} />
        </>
      ) : (
        "no visits yet"
      )}
    </>
  );
}

/** Brand name with a dropdown of existing businesses, so the rep adds a visit instead of a duplicate. */
export function StoreField({ businesses, text, choice, onChange, locked, error }: StoreFieldProps) {
  const id = useId();
  const listId = `${id}-list`;
  const errorId = `${id}-error`;
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(0);

  if (locked) {
    return (
      <div>
        <p className="mb-2 text-sm font-medium text-ink">Brand name</p>
        <div className="flex items-center gap-2 rounded-chip border border-line bg-card px-3.5 py-[14px] text-base text-ink">
          <span className="flex-1 truncate">{locked.name}</span>
          <Lock size={16} strokeWidth={1.8} className="text-ink-muted" aria-label="Locked" />
        </div>
        <p className="mt-2 text-[13px] text-ink-muted">
          <LastVisit business={locked} />
        </p>
      </div>
    );
  }

  const matches = matchesFor(businesses, text);
  const trimmed = text.trim();
  const open = focused && trimmed !== "" && choice === null;
  const options = [...matches.map((b) => ({ kind: "existing" as const, business: b })), { kind: "new" as const }];
  const selected = choice?.kind === "existing" ? businesses.find((b) => b.id === choice.id) : null;

  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    if (option.kind === "existing") onChange(option.business.name, { kind: "existing", id: option.business.id });
    else onChange(trimmed, { kind: "new" });
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(active);
    } else if (e.key === "Escape") {
      e.stopPropagation();
      setFocused(false);
    }
  }

  return (
    <div className="relative">
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-ink">
        Brand name<span className="sr-only"> (required)</span>
      </label>
      <input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        autoComplete="off"
        placeholder="Search or add a business"
        value={text}
        onChange={(e) => {
          setActive(0);
          onChange(e.target.value, null);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={onKeyDown}
        className={cn(
          "block w-full min-w-0 max-w-full rounded-chip border bg-card px-3.5 py-[14px] text-base text-ink placeholder:text-ink-soft",
          "outline-none transition-[border-color,box-shadow] duration-200 ease-brand focus:border-ink focus:shadow-[0_0_0_0.5px_var(--ink)]",
          error ? "border-rose" : "border-line",
        )}
      />
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Matching businesses"
          className="absolute inset-x-0 top-full z-10 mt-1.5 overflow-hidden rounded-chip border border-line bg-surface shadow-lg"
        >
          {options.map((option, i) => (
            <li
              key={option.kind === "existing" ? option.business.id : "new"}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              // Keep focus in the input so the tap is not lost to blur.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(i)}
              onMouseEnter={() => setActive(i)}
              className={cn(
                "flex min-h-12 cursor-pointer items-center gap-3 px-3.5 py-2.5 [&+&]:border-t [&+&]:border-line",
                i === active && "bg-rose-mist",
              )}
            >
              {option.kind === "existing" ? (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium text-ink">{option.business.name}</span>
                    <span className="block truncate text-[13px] text-ink-muted">
                      <LastVisit business={option.business} />
                    </span>
                  </span>
                  <span className="shrink-0 text-[13px] font-semibold text-rose-deep">Add visit</span>
                </>
              ) : (
                <>
                  <Plus size={16} strokeWidth={1.8} className="shrink-0 text-ink-muted" aria-hidden />
                  <span className="min-w-0 flex-1 truncate text-[15px] text-ink">
                    Create new business “{trimmed}”
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {error ? (
        <p id={errorId} className="mt-2 text-[13px] text-rose-deep">
          {error}
        </p>
      ) : selected ? (
        <p className="mt-2 text-[13px] text-ink-muted">
          <LastVisit business={selected} />
        </p>
      ) : choice?.kind === "new" ? (
        <p className="mt-2 text-[13px] text-ink-muted">New business</p>
      ) : null}
    </div>
  );
}
