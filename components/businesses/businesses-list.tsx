"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Field } from "@/components/ui/field";
import { InsetGroup, InsetRow } from "@/components/ui/inset-group";
import { Monogram } from "@/components/ui/monogram";
import { PriorityTag } from "@/components/ui/priority-tag";
import type { BusinessListItem } from "@/lib/types";

export function BusinessesList({ businesses }: { businesses: BusinessListItem[] }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const visible = q
    ? businesses.filter((b) => `${b.name} ${b.contactName ?? ""}`.toLowerCase().includes(q))
    : businesses;

  if (businesses.length === 0) {
    return (
      <div className="rounded-card bg-surface px-5 py-8 text-center shadow-sm">
        <p className="text-base font-medium text-ink">No businesses yet.</p>
        <p className="mt-1 text-[15px] text-ink-muted">Log a visit to add the first one.</p>
      </div>
    );
  }

  return (
    <>
      <Field
        label="Search businesses"
        hideLabel
        type="search"
        placeholder="Search businesses"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        icon={<Search size={18} strokeWidth={1.8} />}
        iconSide="left"
        autoComplete="off"
      />
      <p className="mt-6 px-1 pb-2 text-xs font-medium tracking-[0.1em] text-ink-muted uppercase">
        {visible.length} {visible.length === 1 ? "business" : "businesses"}
      </p>
      {visible.length === 0 ? (
        <p className="mt-6 text-center text-[15px] text-ink-muted">No businesses match “{query.trim()}”.</p>
      ) : (
        <InsetGroup>
          {visible.map((b) => (
            <BusinessRow key={b.id} business={b} />
          ))}
        </InsetGroup>
      )}
    </>
  );
}

function BusinessRow({ business: b }: { business: BusinessListItem }) {
  const contact = [b.contactName, b.role].filter(Boolean).join(", ");
  return (
    <InsetRow leading={<Monogram name={b.name} size={40} />} className="relative">
      <span className="min-w-0 flex-1">
        <Link
          href={`/business/${b.id}?from=businesses`}
          className="block truncate text-base font-medium text-ink after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-[-2px] focus-visible:after:outline-ink"
        >
          {b.name}
        </Link>
        {contact && <span className="mt-0.5 block truncate text-[13px] text-ink-muted">{contact}</span>}
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">
        <PriorityTag priority={b.priority} />
        {b.status && <span className="text-[13px] text-ink-muted">{b.status}</span>}
      </span>
    </InsetRow>
  );
}
