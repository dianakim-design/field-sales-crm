import { Camera, ChevronLeft, Footprints, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClasses } from "@/components/ui/button";
import { InsetGroup, InsetRow } from "@/components/ui/inset-group";
import { LocalDate } from "@/components/ui/local-date";
import { Monogram } from "@/components/ui/monogram";
import { PRIORITY_STYLES } from "@/components/ui/priority";
import { RefreshError } from "@/components/ui/refresh-error";
import { SectionLabel } from "@/components/ui/section-label";
import { cn } from "@/lib/cn";
import type { BusinessDetail } from "@/lib/data";
import type { Business, Visit } from "@/lib/types";
import { BusinessMenu } from "./business-menu";
import { NextActionCard } from "./next-action-card";

type Props = { detail: BusinessDetail; from: "today" | "businesses" };

export function BusinessDetailView({ detail, from }: Props) {
  const { business: b, visits, followUps } = detail;
  const next = followUps.find((f) => !f.done && f.due) ?? null;
  const latestReasons = visits.find((v) => v.reasons.length > 0)?.reasons ?? [];

  return (
    <div className="px-5 pt-[max(8px,env(safe-area-inset-top))]">
      <div className="flex items-center justify-between">
        <BackLink from={from} />
        <div className="-mr-2 flex items-center">
          <BusinessMenu businessId={b.id} name={b.name} backHref={from === "businesses" ? "/businesses" : "/"} />
          <Link
            href={`/business/${b.id}/edit`}
            prefetch={false}
            className="flex min-h-11 items-center rounded-chip px-2 text-[17px] font-medium text-ink focus-visible:outline-2 focus-visible:outline-ink"
          >
            Edit
          </Link>
        </div>
      </div>

      <header className="flex flex-col items-center pt-2 text-center">
        <Monogram name={b.name} size={72} />
        <h1 className="mt-3 text-[26px] leading-tight font-semibold text-ink">{b.name}</h1>
        <Subtitle business={b} />
        <Meta business={b} />
      </header>

      <QuickActions business={b} />

      <section aria-labelledby="next-action" className="mt-6">
        <SectionLabel>
          <span id="next-action">Next action</span>
        </SectionLabel>
        <NextActionCard key={next?.id ?? "none"} followUp={next} priority={b.priority} />
      </section>

      <section aria-labelledby="details" className="mt-6">
        <SectionLabel>
          <span id="details">Details</span>
        </SectionLabel>
        <InsetGroup>
          <DetailRow label="Contact">{[b.contactName, b.role].filter(Boolean).join(", ")}</DetailRow>
          <DetailRow label="Decision maker">{b.decisionMaker}</DetailRow>
          <DetailRow label="Why interested">{latestReasons.join(", ")}</DetailRow>
          <DetailRow label="Photo method">{b.photoMethod.join(", ")}</DetailRow>
          <DetailRow label="Monthly SKUs">{b.monthlySkus}</DetailRow>
          <DetailRow label="Demo focus">{b.demoFocus.join(", ")}</DetailRow>
        </InsetGroup>
      </section>

      <section aria-labelledby="activity" className="mt-6">
        <SectionLabel trailing={visits.length || undefined}>
          <span id="activity">Activity</span>
        </SectionLabel>
        {visits.length === 0 ? (
          <p className="rounded-card bg-surface px-5 py-6 text-center text-[15px] text-ink-muted shadow-sm">
            No visits logged yet.
          </p>
        ) : (
          <InsetGroup>
            {visits.map((v) => (
              <VisitRow key={v.id} visit={v} />
            ))}
          </InsetGroup>
        )}
      </section>

      <Link href={`/log?business=${b.id}`} className={buttonClasses("primary", "mt-8 w-full")}>
        Log visit
      </Link>
    </div>
  );
}

function BackLink({ from }: { from: Props["from"] }) {
  const href = from === "businesses" ? "/businesses" : "/";
  return (
    <Link
      href={href}
      className="-ml-2 inline-flex min-h-11 items-center gap-0.5 rounded-chip pr-2 text-[17px] text-ink-medium focus-visible:outline-2 focus-visible:outline-ink"
    >
      <ChevronLeft size={22} strokeWidth={1.8} aria-hidden />
      {from === "businesses" ? "Businesses" : "Today"}
    </Link>
  );
}

function Subtitle({ business: b }: { business: Business }) {
  const text = [b.businessType, b.productCategories.join(", ")].filter(Boolean).join(" · ");
  return text ? <p className="mt-1 text-sm text-ink-muted">{text}</p> : null;
}

function Meta({ business: b }: { business: Business }) {
  const parts: ReactNode[] = [];
  if (b.priority)
    parts.push(
      <span key="p" className="inline-flex items-center gap-1.5">
        <span aria-hidden className={cn("size-2 rounded-full", PRIORITY_STYLES[b.priority].fill)} />
        {b.priority}
      </span>,
    );
  if (b.interest) parts.push(<span key="i">{b.interest} interest</span>);
  if (b.status) parts.push(<span key="s">{b.status}</span>);
  if (parts.length === 0) return null;
  return (
    <p className="mt-2 flex flex-wrap items-center justify-center gap-x-1.5 text-sm text-ink-medium">
      {parts.flatMap((p, i) => (i === 0 ? [p] : [<span key={`d${i}`} aria-hidden>·</span>, p]))}
    </p>
  );
}

function QuickActions({ business: b }: { business: Business }) {
  const actions: { label: string; icon: LucideIcon; href: string | null; external?: boolean }[] = [
    { label: "Call", icon: Phone, href: b.phone ? `tel:${b.phone.replace(/[^\d+]/g, "")}` : null },
    { label: "Email", icon: Mail, href: b.email ? `mailto:${b.email}` : null },
    {
      label: "Map",
      icon: MapPin,
      href: b.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address)}` : null,
      external: true,
    },
    { label: "Instagram", icon: Camera, href: b.instagram, external: true },
  ];
  const tile =
    "flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-card bg-surface text-[13px] font-medium shadow-sm";
  return (
    <div className="mt-5 grid grid-cols-4 gap-2">
      {actions.map(({ label, icon: Icon, href, external }) =>
        href ? (
          <a
            key={label}
            href={href}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={cn(
              tile,
              "text-ink transition-transform duration-200 ease-brand active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-ink",
            )}
          >
            <Icon size={20} strokeWidth={1.7} aria-hidden />
            {label}
          </a>
        ) : (
          <span key={label} aria-disabled="true" className={cn(tile, "text-ink-soft")}>
            <Icon size={20} strokeWidth={1.7} aria-hidden />
            {label}
          </span>
        ),
      )}
    </div>
  );
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <InsetRow>
      <span className="shrink-0 text-[15px] text-ink-medium">{label}</span>
      <span className={cn("min-w-0 flex-1 text-right text-[15px]", children ? "text-ink" : "text-ink-soft")}>
        {children || "Not set"}
      </span>
    </InsetRow>
  );
}

const VISIT_TYPES: Record<string, { icon: LucideIcon; title: string }> = {
  "Walk-in": { icon: Footprints, title: "Walk-in visit" },
  Call: { icon: Phone, title: "Call" },
  Email: { icon: Mail, title: "Email" },
  Instagram: { icon: Camera, title: "Instagram message" },
};

function VisitRow({ visit: v }: { visit: Visit }) {
  const type = VISIT_TYPES[v.type] ?? VISIT_TYPES["Walk-in"];
  const Icon = type.icon;
  return (
    <InsetRow
      className="items-start"
      leading={
        <span className="flex size-8 items-center justify-center rounded-full bg-card text-ink-medium">
          <Icon size={16} strokeWidth={1.7} aria-hidden />
        </span>
      }
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-base font-medium text-ink">{type.title}</span>
          <span className="shrink-0 text-[13px] text-ink-muted">
            <LocalDate iso={v.date} />
          </span>
        </div>
        {v.note && <p className="mt-1 text-[15px] leading-snug text-ink-medium">{v.note}</p>}
        {v.objections.length > 0 && (
          <ul aria-label="Objections" className="mt-2 flex flex-wrap gap-1.5">
            {v.objections.map((o) => (
              <li key={o} className="rounded-pill bg-rose-mist px-2.5 py-0.5 text-xs font-medium text-rose-deep">
                {o}
              </li>
            ))}
          </ul>
        )}
      </div>
    </InsetRow>
  );
}

/** The database couldn't be reached: keep the way back, show the error with Try again. */
export function DetailError({ from }: { from: Props["from"] }) {
  return (
    <div className="px-5 pt-[max(8px,env(safe-area-inset-top))]">
      <div className="flex items-center">
        <BackLink from={from} />
      </div>
      <RefreshError />
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading business" className="animate-pulse px-5 pt-[max(8px,env(safe-area-inset-top))]">
      <div className="h-11" />
      <div className="flex flex-col items-center pt-2">
        <div className="size-[72px] rounded-full bg-card" />
        <div className="mt-4 h-6 w-48 rounded-pill bg-card" />
        <div className="mt-3 h-3.5 w-36 rounded-pill bg-card" />
      </div>
      <div className="mt-6 grid grid-cols-4 gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[68px] rounded-card bg-surface shadow-sm" />
        ))}
      </div>
      <div className="mt-8 h-36 rounded-card bg-surface shadow-sm" />
      <div className="mt-6 h-56 rounded-card bg-surface shadow-sm" />
    </div>
  );
}
