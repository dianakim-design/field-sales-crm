"use server";

import { refresh } from "next/cache";
import { writeBlocked } from "@/lib/write-guard";
import {
  AirtableError,
  createRecord,
  deleteRecords,
  formulaString,
  getRecord,
  isRecordId,
  listRecords,
  updateRecord,
} from "@/lib/airtable/client";
import { BUSINESS, STATUS, TABLES } from "@/lib/airtable/schema";
import { getBusiness } from "@/lib/data";
import type {
  ActionResult,
  BusinessInput,
  CreateBusinessResult,
  LoadBusinessResult,
  NewBusinessInput,
} from "@/lib/data-api";
import { checkBusinessInput, checkNewBusiness } from "@/lib/validate";

const FAILED = "Couldn't update. Try again.";

function failure(error: unknown, fallback = FAILED): ActionResult {
  console.error(error);
  if (error instanceof AirtableError && (error.status === 404 || error.type === "INVALID_PERMISSIONS_OR_MODEL_NOT_FOUND")) {
    return { ok: false, message: "This business no longer exists." };
  }
  return { ok: false, message: fallback };
}

/** Archive hides a business from every list. Undo passes false. */
export async function setBusinessArchived(id: string, archived: boolean): Promise<ActionResult> {
  const blocked = await writeBlocked();
  if (blocked) return { ok: false, message: blocked };
  if (!isRecordId(id)) return { ok: false, message: FAILED };
  try {
    await updateRecord(TABLES.businesses, id, { [BUSINESS.archived]: archived });
    refresh();
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

/** Deletes a business with its visits and follow-ups. Cannot be undone. */
export async function deleteBusiness(id: string): Promise<ActionResult> {
  const blocked = await writeBlocked();
  if (blocked) return { ok: false, message: blocked };
  if (!isRecordId(id)) return { ok: false, message: FAILED };
  try {
    const record = await getRecord(TABLES.businesses, id);
    if (!record) return { ok: false, message: "This business no longer exists." };
    const links = (field: string) => {
      const v = record.fields[field];
      return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
    };
    // Children first, so a failure never leaves visits or follow-ups pointing at nothing.
    await deleteRecords(TABLES.followUps, links(BUSINESS.followUps));
    await deleteRecords(TABLES.visits, links(BUSINESS.visits));
    await deleteRecords(TABLES.businesses, [id]);
    refresh();
    return { ok: true };
  } catch (error) {
    return failure(error, "Couldn't delete. Try again.");
  }
}

export async function updateBusiness(id: string, input: BusinessInput): Promise<ActionResult> {
  const blocked = await writeBlocked();
  if (blocked) return { ok: false, message: blocked };
  if (!isRecordId(id)) return { ok: false, message: FAILED };
  const checked = checkBusinessInput(input);
  if ("error" in checked) return { ok: false, message: checked.error };
  const b = checked.value;

  try {
    const [clash] = await listRecords(TABLES.businesses, {
      fields: [BUSINESS.name],
      filterByFormula: `AND(LOWER(TRIM({${BUSINESS.name}}))=LOWER(${formulaString(b.name)}), RECORD_ID()!=${formulaString(id)})`,
    });
    if (clash) return { ok: false, message: "Another business already has this name." };

    // Empty values clear the field in Airtable.
    await updateRecord(TABLES.businesses, id, {
      [BUSINESS.name]: b.name,
      [BUSINESS.contactName]: b.contactName,
      [BUSINESS.role]: b.role,
      [BUSINESS.phone]: b.phone,
      [BUSINESS.email]: b.email,
      [BUSINESS.address]: b.address,
      [BUSINESS.instagram]: b.instagram,
      [BUSINESS.productCategories]: b.productCategories,
      [BUSINESS.businessType]: b.businessType,
      [BUSINESS.photoMethod]: b.photoMethod,
      [BUSINESS.monthlySkus]: b.monthlySkus,
      [BUSINESS.painPoint]: b.painPoint,
      [BUSINESS.demoFocus]: b.demoFocus,
    });
    refresh();
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

/** New business from the Businesses tab. Only the name is required; status starts at New lead. */
export async function createBusiness(input: NewBusinessInput): Promise<CreateBusinessResult> {
  const blocked = await writeBlocked();
  if (blocked) return { ok: false, message: blocked };
  const checked = checkNewBusiness(input);
  if ("error" in checked) return { ok: false, message: checked.error };
  const b = checked.value;
  try {
    const [clash] = await listRecords(TABLES.businesses, {
      fields: [BUSINESS.name],
      filterByFormula: `LOWER(TRIM({${BUSINESS.name}}))=LOWER(${formulaString(b.name)})`,
    });
    if (clash) return { ok: false, message: "Another business already has this name." };
    const record = await createRecord(TABLES.businesses, {
      [BUSINESS.name]: b.name,
      [BUSINESS.status]: STATUS.newLead,
      ...(b.contactName && { [BUSINESS.contactName]: b.contactName }),
      ...(b.role && { [BUSINESS.role]: b.role }),
      ...(b.productCategories.length && { [BUSINESS.productCategories]: b.productCategories }),
      ...(b.businessType && { [BUSINESS.businessType]: b.businessType }),
    });
    refresh();
    return { ok: true, id: record.id };
  } catch (error) {
    console.error("createBusiness failed", error);
    return { ok: false, message: "Couldn't save the business. Try again." };
  }
}

/**
 * Fresh values for the edit sheet. The sheet calls this every time it opens, because the
 * router can hand back a cached copy of the edit route from before the last save.
 */
export async function loadBusinessForEdit(id: string): Promise<LoadBusinessResult> {
  if (!isRecordId(id)) return { ok: false, missing: true };
  try {
    const business = await getBusiness(id);
    return business ? { ok: true, business } : { ok: false, missing: true };
  } catch {
    return { ok: false, missing: false };
  }
}
