"use client";

import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useDataApi } from "@/components/data/data-provider";
import { LastVisit, matchesFor } from "@/components/log/store-field";
import { Button } from "@/components/ui/button";
import { ChipGroup } from "@/components/ui/chip";
import { Field } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { BUSINESS_TYPE_OPTIONS, PRODUCT_CATEGORY_OPTIONS } from "@/lib/airtable/schema";
import { dateFromKey, dayKey, type DayKey } from "@/lib/dates";
import type { LoadBusinessesResult, NewBusinessInput } from "@/lib/data-api";
import type { BusinessListItem } from "@/lib/types";
import { useTodayKey } from "@/lib/use-today-key";

type Mode = "modal" | "page";

const BUSINESS_FORM = "new-business-form";
const FOLLOW_UP_FORM = "first-follow-up-form";

/** Step 1 creates the business; step 2 adds its first follow-up (or skips it). */
type Step = { kind: "business" } | { kind: "followUp"; id: string; name: string };

type Loaded = { result: LoadBusinessesResult; at: number };

function addDays(key: DayKey, days: number): DayKey {
  const d = dateFromKey(key);
  d.setDate(d.getDate() + days);
  return dayKey(d);
}

/**
 * New business from the Businesses tab, for leads known before a visit (a referral, a call, a list).
 * Stores met in person still come from Log visit.
 */
export function NewBusinessSheet({ mode }: { mode: Mode }) {
  const router = useRouter();
  const toast = useToast();
  const { loadBusinessesForLog } = useDataApi();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [step, setStep] = useState<Step>({ kind: "business" });
  const [nameFilled, setNameFilled] = useState(false);
  const [saving, setSaving] = useState(false);

  // Next keeps a closed route mounted (hidden), and React re-runs effects each time it shows again.
  // So every open loads the current list (for the duplicate check) and starts again at step 1.
  useEffect(() => {
    let live = true;
    loadBusinessesForLog()
      .catch((): LoadBusinessesResult => ({ ok: false }))
      .then((result) => {
        if (!live) return;
        setLoaded({ result, at: Date.now() });
        setStep({ kind: "business" });
        setNameFilled(false);
      });
    return () => {
      live = false;
    };
  }, [loadBusinessesForLog]);

  const close = useCallback(() => {
    setLoaded(null);
    if (mode === "modal") router.back();
    else router.replace("/businesses");
  }, [mode, router]);

  /** Leaves the sheet for the new business's detail screen. */
  const finish = useCallback(
    (id: string, message: string) => {
      setLoaded(null);
      toast({ message });
      router.replace(`/business/${id}?from=businesses`);
    },
    [router, toast],
  );

  // After step 1 the business exists, so closing the sheet any other way counts as Skip.
  const onClose = step.kind === "followUp" ? () => finish(step.id, "Business added. No next step yet.") : close;

  const businesses = loaded?.result.ok ? loaded.result.businesses : null;
  const failed = loaded !== null && !loaded.result.ok;

  return (
    <Sheet
      title={step.kind === "business" ? "New business" : "First follow-up"}
      subtitle={step.kind === "business" ? "From the Businesses tab" : step.name}
      onClose={onClose}
      footer={
        step.kind === "business" ? (
          <>
            <Button variant="secondary" className="flex-1 px-4" onClick={close}>
              Cancel
            </Button>
            <Button
              type="submit"
              form={BUSINESS_FORM}
              className="flex-[2] px-4 whitespace-nowrap"
              disabled={!businesses || !nameFilled || saving}
              aria-busy={saving}
            >
              {saving ? "Saving" : "Save & add follow-up"}
            </Button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="h-[52px] flex-1 rounded-pill text-base font-medium text-ink-medium focus-visible:outline-2 focus-visible:outline-ink disabled:opacity-50"
            >
              Skip for now
            </button>
            <Button type="submit" form={FOLLOW_UP_FORM} className="flex-1" disabled={saving} aria-busy={saving}>
              {saving ? "Saving" : "Save follow-up"}
            </Button>
          </>
        )
      }
    >
      {step.kind === "followUp" ? (
        <FollowUpStep
          businessId={step.id}
          onSaved={() => finish(step.id, "Business added")}
          onSavingChange={setSaving}
        />
      ) : businesses && loaded ? (
        <BusinessStep
          key={loaded.at}
          businesses={businesses}
          onNameChange={setNameFilled}
          onCreated={(id, name) => setStep({ kind: "followUp", id, name })}
          onSavingChange={setSaving}
        />
      ) : failed ? (
        <p role="alert" className="py-10 text-center text-[15px] text-ink-muted">
          Couldn&apos;t reach the database. Try again.
        </p>
      ) : (
        <div aria-busy="true" aria-label="Loading" className="animate-pulse space-y-5 pt-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[50px] rounded-chip bg-card" />
          ))}
        </div>
      )}
    </Sheet>
  );
}

function BusinessStep({
  businesses,
  onNameChange,
  onCreated,
  onSavingChange,
}: {
  businesses: BusinessListItem[];
  onNameChange: (filled: boolean) => void;
  onCreated: (id: string, name: string) => void;
  onSavingChange: (saving: boolean) => void;
}) {
  const toast = useToast();
  const { createBusiness } = useDataApi();
  const [v, setV] = useState<NewBusinessInput>({
    name: "",
    contactName: "",
    role: "",
    productCategories: [],
    businessType: null,
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const matches = matchesFor(businesses, v.name);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const name = v.name.trim();
    if (!name) {
      setError("Add a brand name.");
      return;
    }
    setBusy(true);
    onSavingChange(true);
    const result = await createBusiness({ ...v, name }).catch(() => null);
    setBusy(false);
    onSavingChange(false);
    if (result?.ok) {
      onCreated(result.id, name.replace(/\s+/g, " "));
    } else {
      const message = result?.message ?? "Couldn't save the business. Try again.";
      if (message.includes("name")) setError(message);
      toast({ message, tone: "error" });
    }
  }

  return (
    <form id={BUSINESS_FORM} onSubmit={onSubmit} noValidate className="space-y-5 pt-1">
      <div>
        <Field
          label="Brand name"
          required
          autoComplete="off"
          aria-invalid={!!error}
          value={v.name}
          onChange={(e) => {
            const name = e.target.value;
            setV((s) => ({ ...s, name }));
            onNameChange(name.trim() !== "");
            if (error) setError(null);
          }}
        />
        {error && <p className="mt-2 text-[13px] text-rose-deep">{error}</p>}
        {matches.length > 0 && (
          <div className="mt-2">
            <p className="px-1 pb-1.5 text-[13px] text-ink-muted">Matching businesses</p>
            <ul
              aria-label="Matching businesses"
              className="overflow-hidden rounded-chip border border-line bg-surface"
            >
              {matches.map((b) => (
                <li key={b.id} className="flex min-h-12 items-center gap-3 px-3.5 py-2.5 [&+&]:border-t [&+&]:border-line">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium text-ink">{b.name}</span>
                    <span className="block truncate text-[13px] text-ink-muted">
                      <LastVisit business={b} />
                    </span>
                  </span>
                  <Link
                    href={`/business/${b.id}?from=businesses`}
                    replace
                    aria-label={`Open ${b.name}`}
                    className="-my-1 flex min-h-11 shrink-0 items-center px-1 text-[13px] font-semibold text-rose-deep focus-visible:outline-2 focus-visible:outline-ink"
                  >
                    Open
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Contact name"
          autoComplete="off"
          value={v.contactName}
          onChange={(e) => setV((s) => ({ ...s, contactName: e.target.value }))}
        />
        <Field
          label="Role / Title"
          autoComplete="off"
          value={v.role}
          onChange={(e) => setV((s) => ({ ...s, role: e.target.value }))}
        />
      </div>
      <Group label="Product category">
        <ChipGroup
          multi
          label="Product category"
          options={PRODUCT_CATEGORY_OPTIONS}
          value={v.productCategories}
          onChange={(productCategories) => setV((s) => ({ ...s, productCategories }))}
        />
      </Group>
      <Group label="Business type">
        <ChipGroup
          label="Business type"
          options={BUSINESS_TYPE_OPTIONS}
          value={v.businessType}
          onChange={(businessType) => setV((s) => ({ ...s, businessType }))}
        />
      </Group>
      <p className="px-1 text-[13px] text-ink-muted">
        Only the name is required. Saving goes straight to adding the first follow-up.
      </p>
    </form>
  );
}

function FollowUpStep({
  businessId,
  onSaved,
  onSavingChange,
}: {
  businessId: string;
  onSaved: () => void;
  onSavingChange: (saving: boolean) => void;
}) {
  const toast = useToast();
  const { createFollowUp } = useDataApi();
  const todayKey = useTodayKey();
  const [action, setAction] = useState("");
  // Tomorrow by default, filled in once the rep's day is known (it is read in the browser).
  const [due, setDue] = useState<DayKey | null>(null);
  const [errors, setErrors] = useState<{ action?: string; due?: string }>({});
  const [busy, setBusy] = useState(false);
  const actionRef = useRef<HTMLInputElement>(null);
  const dueValue = due ?? (todayKey ? addDays(todayKey, 1) : "");

  // The sheet stays open between the steps, so move focus to the new first field.
  useEffect(() => {
    actionRef.current?.focus();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const next = {
      ...(!action.trim() && { action: "Add an action." }),
      ...(!dueValue && { due: "Pick a due date." }),
    };
    setErrors(next);
    if (next.action || next.due) return;
    setBusy(true);
    onSavingChange(true);
    const result = await createFollowUp({
      businessId,
      action,
      // Local midnight, so the date reads back as "no time set".
      due: dateFromKey(dueValue).toISOString(),
    }).catch(() => null);
    setBusy(false);
    onSavingChange(false);
    if (result?.ok) onSaved();
    else toast({ message: result?.message ?? "Couldn't save the follow-up. Try again.", tone: "error" });
  }

  return (
    <form id={FOLLOW_UP_FORM} onSubmit={onSubmit} noValidate className="space-y-5 pt-1">
      <div>
        <Field
          ref={actionRef}
          label="Action"
          required
          autoComplete="off"
          placeholder="Send intro email"
          enterKeyHint="next"
          aria-invalid={!!errors.action}
          value={action}
          onChange={(e) => {
            setAction(e.target.value);
            if (errors.action) setErrors((er) => ({ ...er, action: undefined }));
          }}
        />
        {errors.action && <p className="mt-2 text-[13px] text-rose-deep">{errors.action}</p>}
      </div>
      <div>
        <Field
          label="Due date"
          required
          type="date"
          min={todayKey ?? undefined}
          value={dueValue}
          onChange={(e) => {
            setDue(e.target.value || "");
            if (e.target.value && errors.due) setErrors((er) => ({ ...er, due: undefined }));
          }}
          icon={<CalendarDays size={18} strokeWidth={1.8} />}
          aria-invalid={!!errors.due}
        />
        {errors.due && <p className="mt-2 text-[13px] text-rose-deep">{errors.due}</p>}
      </div>
    </form>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-ink" aria-hidden>
        {label}
      </p>
      {children}
    </div>
  );
}
