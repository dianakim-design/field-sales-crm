"use client";

import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChipGroup } from "@/components/ui/chip";
import { Field, TextArea } from "@/components/ui/field";
import { InsetGroup, InsetRow } from "@/components/ui/inset-group";
import { Monogram } from "@/components/ui/monogram";
import { PRIORITIES } from "@/components/ui/priority";
import { PriorityOption } from "@/components/ui/priority-option";
import { PriorityRing } from "@/components/ui/priority-ring";
import { SectionLabel } from "@/components/ui/section-label";
import { Segmented } from "@/components/ui/segmented";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import type { Priority } from "@/lib/types";

const REASONS = ["Detail accuracy", "Batch collection shoots", "Custom brand model", "Lower cost"] as const;
const NEXT_STEPS = ["Generate demo samples", "Send intro email", "Call / meeting"] as const;

/** Every phase 1 base component on one page, for visual checks. */
export function ComponentKit() {
  const toast = useToast();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [dm, setDm] = useState<"Yes" | "No" | "Unknown" | null>("Yes");
  const [reasons, setReasons] = useState<string[]>(["Detail accuracy"]);
  const [step, setStep] = useState<string | null>("Send intro email");
  const [priority, setPriority] = useState<Priority | null>("P1");
  const [rings, setRings] = useState<Record<string, boolean>>({ P2: true });

  return (
    <div className="space-y-8 px-5 pt-[max(20px,env(safe-area-inset-top))]">
      <h1 className="pt-4 text-[34px] leading-tight font-bold tracking-[-0.02em] text-ink">Component kit</h1>

      <section>
        <SectionLabel>Button</SectionLabel>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1">
            Cancel
          </Button>
          <Button className="flex-1">Save visit</Button>
        </div>
      </section>

      <section>
        <SectionLabel>Chip, single</SectionLabel>
        <ChipGroup label="Next step" options={NEXT_STEPS} value={step} onChange={setStep} />
      </section>

      <section>
        <SectionLabel>Chip, multi</SectionLabel>
        <ChipGroup multi label="Why they're interested" options={REASONS} value={reasons} onChange={setReasons} />
      </section>

      <section>
        <SectionLabel>Segmented</SectionLabel>
        <Segmented label="Met the decision maker?" options={["Yes", "No", "Unknown"] as const} value={dm} onChange={setDm} />
      </section>

      <section>
        <SectionLabel>Priority option</SectionLabel>
        <PriorityOption value={priority} onChange={setPriority} />
        <p className="mt-2 px-1 text-[13px] text-ink-muted">Suggested from decision maker + high interest</p>
      </section>

      <section className="space-y-4">
        <SectionLabel>Field and text area</SectionLabel>
        <Field label="Brand name" placeholder="Search or add a business" required />
        <Field label="Due" type="date" icon={<CalendarDays size={18} strokeWidth={1.8} />} />
        <TextArea label="Pain point" placeholder="What slows them down today" />
      </section>

      <section>
        <SectionLabel trailing={4}>Inset group, ring, monogram</SectionLabel>
        <InsetGroup>
          {PRIORITIES.map((p) => (
            <InsetRow
              key={p}
              leading={
                <PriorityRing
                  priority={p}
                  done={!!rings[p]}
                  onToggle={() => setRings((r) => ({ ...r, [p]: !r[p] }))}
                  label={`Toggle ${p}`}
                />
              }
            >
              <Monogram name="Ridgeline Denim Works" size={36} />
              <span className="flex-1 text-base font-medium text-ink">{p} row</span>
            </InsetRow>
          ))}
        </InsetGroup>
      </section>

      <section>
        <SectionLabel>Sheet and toast</SectionLabel>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setSheetOpen(true)}>
            Open sheet
          </Button>
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => toast({ message: "Visit saved.", action: { label: "Undo", onAction: () => {} } })}
          >
            Show toast
          </Button>
        </div>
      </section>

      {sheetOpen && (
        <Sheet
          title="Log visit"
          subtitle="Sample sheet"
          onClose={() => setSheetOpen(false)}
          footer={
            <>
              <Button variant="secondary" className="flex-1" onClick={() => setSheetOpen(false)}>
                Cancel
              </Button>
              <Button className="flex-1" onClick={() => setSheetOpen(false)}>
                Save visit
              </Button>
            </>
          }
        >
          <p className="py-10 text-center text-[15px] text-ink-muted">Sheet content</p>
        </Sheet>
      )}
    </div>
  );
}
