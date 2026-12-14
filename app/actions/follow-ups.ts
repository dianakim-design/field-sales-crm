"use server";

import { refresh } from "next/cache";
import { writeBlocked } from "@/lib/write-guard";
import { AirtableError, isRecordId, updateRecord } from "@/lib/airtable/client";
import { FOLLOW_UP, TABLES } from "@/lib/airtable/schema";

export type ActionResult = { ok: true } | { ok: false; message: string };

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
