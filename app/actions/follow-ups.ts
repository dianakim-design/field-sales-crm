"use server";

import { refresh } from "next/cache";
import { writeBlocked } from "@/lib/write-guard";
import { AirtableError, createRecord, getRecord, isRecordId, updateRecord } from "@/lib/airtable/client";
import { BUSINESS, FOLLOW_UP, TABLES } from "@/lib/airtable/schema";
import type { ActionResult, NewFollowUpInput } from "@/lib/data-api";
import { checkFollowUp } from "@/lib/validate";

const FAILED = "Couldn't update. Try again.";

function failure(error: unknown): ActionResult {
  console.error(error);
  if (error instanceof AirtableError && (error.status === 404 || error.type === "INVALID_PERMISSIONS_OR_MODEL_NOT_FOUND")) {
    return { ok: false, message: "This follow-up no longer exists." };
  }
  return { ok: false, message: FAILED };
}

/** Marks a follow-up done (stamps Done at) or open again (clears it). */
export async function setFollowUpDone(id: string, done: boolean): Promise<ActionResult> {
  const blocked = await writeBlocked();
  if (blocked) return { ok: false, message: blocked };
  if (!isRecordId(id)) return { ok: false, message: FAILED };
  try {
    await updateRecord(TABLES.followUps, id, {
      [FOLLOW_UP.done]: done,
      [FOLLOW_UP.doneAt]: done ? new Date().toISOString() : null,
    });
    refresh();
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

/** Moves a follow-up's due date. `due` is an ISO timestamp; local midnight means no time. */
export async function rescheduleFollowUp(id: string, due: string): Promise<ActionResult> {
  const blocked = await writeBlocked();
  if (blocked) return { ok: false, message: blocked };
  const date = new Date(due);
  if (!isRecordId(id) || Number.isNaN(date.getTime())) return { ok: false, message: FAILED };
  try {
    await updateRecord(TABLES.followUps, id, { [FOLLOW_UP.due]: date.toISOString() });
    refresh();
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

/** A follow-up on its own, without a visit: the first next step of a business added from the Businesses tab. */
export async function createFollowUp(input: NewFollowUpInput): Promise<ActionResult> {
  const blocked = await writeBlocked();
  if (blocked) return { ok: false, message: blocked };
  const checked = checkFollowUp(input);
  if ("error" in checked) return { ok: false, message: checked.error };
  const f = checked.value;
  if (!isRecordId(f.businessId)) return { ok: false, message: "That business no longer exists." };
  try {
    const business = await getRecord(TABLES.businesses, f.businessId);
    if (!business || business.fields[BUSINESS.archived] === true) {
      return { ok: false, message: "That business no longer exists." };
    }
    await createRecord(TABLES.followUps, {
      [FOLLOW_UP.action]: f.action,
      [FOLLOW_UP.business]: [f.businessId],
      [FOLLOW_UP.due]: f.due,
    });
    refresh();
    return { ok: true };
  } catch (error) {
    console.error("createFollowUp failed", error);
    return { ok: false, message: "Couldn't save the follow-up. Try again." };
  }
}
