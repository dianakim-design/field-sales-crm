"use server";

import { refresh } from "next/cache";
import { writeBlocked } from "@/lib/write-guard";
import {
  createRecord,
  deleteRecord,
  formulaString,
  getRecord,
  isRecordId,
  listRecords,
  updateRecord,
} from "@/lib/airtable/client";
import {
  BUSINESS,
  DECISION_MAKER_OPTIONS,
  FOLLOW_UP,
  INTEREST_OPTIONS,
  NEXT_STEPS,
  OBJECTION_OPTIONS,
  PRIORITY_OPTIONS,
  REASON_OPTIONS,
  STATUS,
  TABLES,
  VISIT,
  VISIT_TYPE,
} from "@/lib/airtable/schema";
import { getBusinessList } from "@/lib/data";
import type { BusinessListItem } from "@/lib/types";

export type LogVisitInput = {
  business: { kind: "existing"; id: string } | { kind: "new"; name: string };
  decisionMaker: string | null;
  interest: string | null;
  reasons: string[];
  objections: string[];
  nextStep: string;
  /** ISO timestamp. Local midnight when no time was picked. */
  due: string;
  priority: string | null;
};

export type LogVisitResult = { ok: true; businessId: string; businessName: string } | { ok: false; message: string };

const pick = <T extends string>(value: string | null, options: readonly T[]): T | null =>
  value !== null && options.includes(value as T) ? (value as T) : null;
const pickAll = <T extends string>(values: unknown, options: readonly T[]): T[] =>
  Array.isArray(values) ? [...new Set(values.filter((v): v is T => options.includes(v as T)))] : [];

/** Validates on the server; the browser's input is never trusted. */
function validate(input: LogVisitInput) {
  const nextStep = pick(input.nextStep, NEXT_STEPS);
  if (!nextStep) return { error: "Pick a next step." } as const;
  const due = new Date(input.due);
  if (Number.isNaN(due.getTime())) return { error: "Pick a due date." } as const;
  let business: LogVisitInput["business"];
  if (input.business?.kind === "existing" && isRecordId(input.business.id)) {
    business = { kind: "existing", id: input.business.id };
  } else if (input.business?.kind === "new" && input.business.name.trim()) {
    business = { kind: "new", name: input.business.name.trim().replace(/\s+/g, " ").slice(0, 120) };
  } else {
    return { error: "Add a brand name." } as const;
  }
  return {
    value: {
      business,
      decisionMaker: pick(input.decisionMaker, DECISION_MAKER_OPTIONS),
      interest: pick(input.interest, INTEREST_OPTIONS),
      reasons: pickAll(input.reasons, REASON_OPTIONS),
      objections: pickAll(input.objections, OBJECTION_OPTIONS),
      nextStep,
      due: due.toISOString(),
      priority: pick(input.priority, PRIORITY_OPTIONS),
    },
  } as const;
}

/** Same-name business, so a typed name never creates a duplicate. */
async function findByName(name: string) {
  const [match] = await listRecords(TABLES.businesses, {
    fields: [BUSINESS.name, BUSINESS.status, BUSINESS.archived],
    filterByFormula: `LOWER(TRIM({${BUSINESS.name}}))=LOWER(${formulaString(name)})`,
  });
  return match ?? null;
}

export async function logVisit(input: LogVisitInput): Promise<LogVisitResult> {
  const blocked = await writeBlocked();
  if (blocked) return { ok: false, message: blocked };
  const checked = validate(input);
  if ("error" in checked) return { ok: false, message: checked.error ?? "Check the form." };
  const v = checked.value;

  // Rolled back in reverse if a later step fails, so a failed save leaves no half-written records.
  const created: { table: string; id: string }[] = [];

  try {
    // 1. Business: use the existing one, or create it.
    let businessId: string;
    let businessName: string;
    let status: string | null;
    const existing =
      v.business.kind === "existing"
        ? await getRecord(TABLES.businesses, v.business.id)
        : await findByName(v.business.name);
    if (existing) {
      if (existing.fields[BUSINESS.archived] === true && v.business.kind === "existing") {
        return { ok: false, message: "This business is archived." };
      }
      businessId = existing.id;
      businessName = String(existing.fields[BUSINESS.name] ?? "");
      status = typeof existing.fields[BUSINESS.status] === "string" ? (existing.fields[BUSINESS.status] as string) : null;
    } else if (v.business.kind === "new") {
      const record = await createRecord(TABLES.businesses, {
        [BUSINESS.name]: v.business.name,
        [BUSINESS.status]: STATUS.newLead,
      });
      created.push({ table: TABLES.businesses, id: record.id });
      businessId = record.id;
      businessName = v.business.name;
      status = STATUS.newLead;
    } else {
      return { ok: false, message: "That business no longer exists." };
    }

    // 2. Visit.
    const visit = await createRecord(TABLES.visits, {
      [VISIT.business]: [businessId],
      [VISIT.date]: new Date().toISOString(),
      [VISIT.type]: VISIT_TYPE.walkIn,
      ...(v.decisionMaker && { [VISIT.decisionMaker]: v.decisionMaker }),
      ...(v.interest && { [VISIT.interest]: v.interest }),
      ...(v.reasons.length && { [VISIT.reasons]: v.reasons }),
      ...(v.objections.length && { [VISIT.objections]: v.objections }),
    });
    created.push({ table: TABLES.visits, id: visit.id });

    // 3. Follow-up.
    const followUp = await createRecord(TABLES.followUps, {
      [FOLLOW_UP.action]: v.nextStep,
      [FOLLOW_UP.business]: [businessId],
      [FOLLOW_UP.due]: v.due,
      [FOLLOW_UP.fromVisit]: [visit.id],
    });
    created.push({ table: TABLES.followUps, id: followUp.id });

    // 4. Business: priority, latest visit answers, and status.
    const update: Record<string, unknown> = {
      ...(v.priority && { [BUSINESS.priority]: v.priority }),
      ...(v.interest && { [BUSINESS.interest]: v.interest }),
      ...(v.decisionMaker && { [BUSINESS.decisionMaker]: v.decisionMaker }),
      ...((status === null || status === STATUS.newLead) && { [BUSINESS.status]: STATUS.contacted }),
    };
    if (Object.keys(update).length) await updateRecord(TABLES.businesses, businessId, update);

    refresh();
    return { ok: true, businessId, businessName };
  } catch (error) {
    console.error("logVisit failed", error);
    for (const r of created.reverse()) {
      await deleteRecord(r.table, r.id).catch((e) => console.error("logVisit rollback failed", r, e));
    }
    return { ok: false, message: "Couldn't save the visit. Try again." };
  }
}

export type LoadBusinessesResult = { ok: true; businesses: BusinessListItem[] } | { ok: false };

/**
 * Businesses for the duplicate search. The sheet calls this every time it opens, because the router
 * can hand back a cached copy of the sheet from before the last save, which would miss new businesses.
 */
export async function loadBusinessesForLog(): Promise<LoadBusinessesResult> {
  try {
    return { ok: true, businesses: await getBusinessList() };
  } catch {
    return { ok: false };
  }
}
