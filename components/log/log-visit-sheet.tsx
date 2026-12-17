"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import { useDataApi } from "@/components/data/data-provider";
import type { LoadBusinessesResult } from "@/lib/data-api";
import { Button } from "@/components/ui/button";
import { ChipGroup } from "@/components/ui/chip";
import { PriorityOption } from "@/components/ui/priority-option";
import { SectionLabel } from "@/components/ui/section-label";
import { Segmented } from "@/components/ui/segmented";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import {
  DECISION_MAKER_OPTIONS,
  INTEREST_OPTIONS,
  NEXT_STEPS,
  OBJECTION_OPTIONS,
  REASON_OPTIONS,
} from "@/lib/airtable/schema";
import { dateFromKey, formatLongDate, formatTime, type DayKey } from "@/lib/dates";
import { suggestNextStep } from "@/lib/next-step-rule";
import { suggestPriority } from "@/lib/priority-rule";
import type { BusinessListItem, DecisionMaker, Interest, Priority } from "@/lib/types";
import { useTodayKey } from "@/lib/use-today-key";
import { DueField } from "./due-field";
import { StoreField, type StoreChoice } from "./store-field";

type Mode = "modal" | "page";

type LogVisitSheetProps = {
  mode: Mode;
  /** Business to lock, from `?business=`. Undefined while the URL is read. */
  lockedId: string | null | undefined;
};

const FORM_ID = "log-visit-form";

type Loaded = { result: LoadBusinessesResult; at: number };

export function LogVisitSheet({ mode, lockedId }: LogVisitSheetProps) {
  const router = useRouter();
  const { loadBusinessesForLog } = useDataApi();
  const todayKey = useTodayKey();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [attempt, setAttempt] = useState(0);

  // Next keeps a closed route mounted (hidden), and React re-runs effects each time it shows again.
  // So every open loads the current list and starts a blank form (keyed by the load time).
  useEffect(() => {
    let live = true;
    loadBusinessesForLog()
      .catch((): LoadBusinessesResult => ({ ok: false }))
      .then((result) => live && setLoaded({ result, at: Date.now() }));
    return () => {
      live = false;
    };
  }, [attempt, loadBusinessesForLog]);

  const close = useCallback(() => {
    setLoaded(null);
    // Intercepted over another screen: go back to it. Opened directly: land on Today.
    if (mode === "modal") router.back();
    else router.replace("/");
  }, [mode, router]);

  const [saving, setSaving] = useState(false);
  const businesses = loaded?.result.ok ? loaded.result.businesses : null;
  const ready = businesses !== null && todayKey !== null && lockedId !== undefined;
  const failed = loaded !== null && !loaded.result.ok;

  return (
    <Sheet
      title="Log visit"
      subtitle={<NowLabel />}
      onClose={close}
      footer={
        <>
          <Button variant="secondary" className="flex-1" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} className="flex-1" disabled={!ready || saving} aria-busy={saving}>
            {saving ? "Saving" : "Save visit"}
          </Button>
        </>
      }
    >
      {ready && loaded ? (
        <LogVisitForm
          key={loaded.at}
          businesses={businesses}
          locked={lockedId ? (businesses.find((b) => b.id === lockedId) ?? null) : null}
          todayKey={todayKey}
          onSaved={close}
          onSavingChange={setSaving}
        />
      ) : failed ? (
        <div role="alert" className="py-10 text-center">
          <p className="text-base font-medium text-ink">Couldn&apos;t reach the database. Try again.</p>
          <Button
            variant="secondary"
            className="mt-5"
            onClick={() => {
              setLoaded(null);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </Button>
        </div>
      ) : (
        <FormSkeleton />
      )}
    </Sheet>
  );
}

// "Saturday, December 12 · 2:30 PM", read in the browser and updated each minute.
const subscribeMinute = (onChange: () => void) => {
  const id = setInterval(onChange, 15_000);
  return () => clearInterval(id);
};
const nowLabel = () => {
  const now = new Date();
  return `${formatLongDate(now)} · ${formatTime(now)}`;
};

function NowLabel() {
  const label = useSyncExternalStore(subscribeMinute, nowLabel, () => null);
  return label ?? <span className="inline-block h-4" />;
}

type Errors = Partial<Record<"brand" | "nextStep" | "due", string>>;

function LogVisitForm({
  businesses,
  locked,
  todayKey,
  onSaved,
  onSavingChange,
}: {
  businesses: BusinessListItem[];
  locked: BusinessListItem | null;
  todayKey: DayKey;
  onSaved: () => void;
  onSavingChange: (saving: boolean) => void;
}) {
  const toast = useToast();
  const { logVisit } = useDataApi();
  const [pending, startTransition] = useTransition();

  const [brand, setBrand] = useState("");
  const [choice, setChoice] = useState<StoreChoice>(null);
  const [decisionMaker, setDecisionMaker] = useState<DecisionMaker | null>(null);
  const [interest, setInterest] = useState<Interest | null>(null);
  const [reasons, setReasons] = useState<string[]>([]);
  const [objections, setObjections] = useState<string[]>([]);
  // Null means "use the suggestion". Once the rep picks (or clears) a step, their choice wins.
  // `over` is the suggestion that was showing when they picked, to tell "changed" from "picked first".
  const [pickedStep, setPickedStep] = useState<{ step: string | null; over: string | null } | null>(null);
  const [due, setDue] = useState<DayKey | null>(null);
  // Null means "use the suggestion". Once the rep picks a cell, their choice wins.
  const [pickedPriority, setPickedPriority] = useState<Priority | null>(null);
  const [errors, setErrors] = useState<Errors>({});

  const suggestion = suggestPriority(decisionMaker, interest);
  const priority = pickedPriority ?? suggestion?.priority ?? null;

  const stepSuggestion = suggestNextStep(objections);
  const nextStep = pickedStep ? pickedStep.step : (stepSuggestion?.step ?? null);

  function pickStep(step: string | null) {
    setPickedStep({ step, over: stepSuggestion?.step ?? null });
    if (step && errors.nextStep) setErrors((er) => ({ ...er, nextStep: undefined }));
  }

  function resolveBusiness() {
    if (locked) return { kind: "existing" as const, id: locked.id };
    if (choice?.kind === "existing") return { kind: "existing" as const, id: choice.id };
    const name = brand.trim();
    if (!name) return null;
    const exact = businesses.find((b) => b.name.trim().toLowerCase() === name.toLowerCase());
    return exact ? { kind: "existing" as const, id: exact.id } : { kind: "new" as const, name };
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    const business = resolveBusiness();
    const next: Errors = {
      ...(!business && { brand: "Add a brand name." }),
      ...(!nextStep && { nextStep: "Pick a next step." }),
      ...(!due && { due: "Pick a due date." }),
    };
    setErrors(next);
    if (!business || !nextStep || !due) {
      // Wait for the error text to render, then bring the first one into view.
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLElement>(`#${FORM_ID} [data-error="true"]`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
      return;
    }

    onSavingChange(true);
    startTransition(async () => {
      const result = await logVisit({
        business,
        decisionMaker,
        interest,
        reasons,
        objections,
        nextStep,
        // Local midnight, so the date reads back as "no time set".
        due: dateFromKey(due).toISOString(),
        priority,
      }).catch(() => ({ ok: false as const, message: "Couldn't save the visit. Try again." }));
      onSavingChange(false);
      if (result.ok) {
        toast({ message: "Visit saved." });
        onSaved();
      } else {
        toast({ message: result.message, tone: "error" });
      }
    });
  }

  return (
    <form id={FORM_ID} onSubmit={onSubmit} noValidate className="space-y-7 pt-1">
      <FormSection title="Store">
        <div data-error={!!errors.brand}>
          <StoreField
            businesses={businesses}
            locked={locked}
            text={brand}
            choice={choice}
            onChange={(text, c) => {
              setBrand(text);
              setChoice(c);
              if (errors.brand) setErrors((er) => ({ ...er, brand: undefined }));
            }}
            error={errors.brand}
          />
        </div>
      </FormSection>

      <FormSection title="Contact">
        <Question label="Met the decision maker?">
          <Segmented
            label="Met the decision maker?"
            options={DECISION_MAKER_OPTIONS}
            value={decisionMaker}
            onChange={setDecisionMaker}
          />
        </Question>
        <Question label="Interest level">
          <Segmented label="Interest level" options={INTEREST_OPTIONS} value={interest} onChange={setInterest} />
        </Question>
        <Question label="Why they're interested">
          <ChipGroup multi label="Why they're interested" options={REASON_OPTIONS} value={reasons} onChange={setReasons} />
        </Question>
        <Question label="Objections">
          <ChipGroup multi label="Objections" options={OBJECTION_OPTIONS} value={objections} onChange={setObjections} />
        </Question>
      </FormSection>

      <FormSection title="Follow-up">
        <div data-error={!!errors.nextStep}>
          <Question label="Next step" required>
            <ChipGroup
              label="Next step"
              options={NEXT_STEPS}
              value={nextStep}
              onChange={pickStep}
            />
            {errors.nextStep && !nextStep ? (
              <p className="mt-2 text-[13px] text-rose-deep">{errors.nextStep}</p>
            ) : (
              stepSuggestion && (
                <NextStepHint
                  suggestion={stepSuggestion}
                  current={nextStep}
                  pickedOver={pickedStep?.over ?? null}
                  onApply={() => pickStep(stepSuggestion.step)}
                />
              )
            )}
          </Question>
        </div>
        <div data-error={!!errors.due}>
          <DueField
            todayKey={todayKey}
            value={due}
            onChange={(v) => {
              setDue(v);
              if (v && errors.due) setErrors((er) => ({ ...er, due: undefined }));
            }}
            error={errors.due}
          />
        </div>
      </FormSection>

      <FormSection title="Priority">
        <PriorityOption value={priority} onChange={setPickedPriority} />
        <p className="mt-2 px-1 text-[13px] text-ink-muted">
          {pickedPriority && pickedPriority !== suggestion?.priority
            ? suggestion
              ? `Changed from ${suggestion.priority}, suggested from ${suggestion.reason}`
              : "Set by you"
            : suggestion
              ? `Suggested from ${suggestion.reason}`
              : "Pick an interest level to get a suggestion."}
        </p>
      </FormSection>
    </form>
  );
}

/**
 * Hint under the next step chips, in the same style as the priority hint:
 * - showing the suggestion: "Suggested from AI concern"
 * - the rep changed it while it showed: "Changed from <step>, suggested from AI concern"
 * - the rep had picked before the suggestion appeared (or cleared it): "Suggested: <step>" with Apply
 */
function NextStepHint({
  suggestion,
  current,
  pickedOver,
  onApply,
}: {
  suggestion: { step: string; reason: string };
  current: string | null;
  pickedOver: string | null;
  onApply: () => void;
}) {
  const className = "mt-2 px-1 text-[13px] text-ink-muted";
  if (current === suggestion.step) return <p className={className}>Suggested from {suggestion.reason}</p>;
  if (current && pickedOver === suggestion.step) {
    return (
      <p className={className}>
        Changed from {suggestion.step}, suggested from {suggestion.reason}
      </p>
    );
  }
  return (
    <p className={className}>
      Suggested: {suggestion.step}{" "}
      <button
        type="button"
        onClick={onApply}
        className="-my-2 inline-flex min-h-11 items-center px-1 font-semibold text-rose-deep underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-ink"
      >
        Apply
      </button>
    </p>
  );
}

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <SectionLabel as="h3">{title}</SectionLabel>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

function Question({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-ink" aria-hidden>
        {label}
        {required && <span className="sr-only"> (required)</span>}
      </p>
      {children}
    </div>
  );
}

function FormSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse space-y-6 pt-2">
      {[0, 1, 2].map((i) => (
        <div key={i} className="space-y-3">
          <div className="h-3 w-16 rounded-pill bg-card" />
          <div className="h-[50px] rounded-chip bg-card" />
          <div className="h-[50px] rounded-chip bg-card" />
        </div>
      ))}
    </div>
  );
}
