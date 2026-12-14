"use server";

import { refresh } from "next/cache";
import { writeBlocked } from "@/lib/write-guard";
import {
  AirtableError,
  deleteRecords,
  formulaString,
  getRecord,
  isRecordId,
  listRecords,
  updateRecord,
} from "@/lib/airtable/client";
import {
  BUSINESS,
  BUSINESS_TYPE_OPTIONS,
  DEMO_FOCUS_OPTIONS,
  MONTHLY_SKU_OPTIONS,
  PHOTO_METHOD_OPTIONS,
  PRODUCT_CATEGORY_OPTIONS,
  TABLES,
} from "@/lib/airtable/schema";
import { getBusiness } from "@/lib/data";
import type { Business } from "@/lib/types";
import type { ActionResult } from "./follow-ups";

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

export type BusinessInput = {
  name: string;
  contactName: string;
  role: string;
  phone: string;
  email: string;
  address: string;
  instagram: string;
  productCategories: string[];
  businessType: string | null;
  photoMethod: string[];
  monthlySkus: string | null;
  painPoint: string;
  demoFocus: string[];
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const pick = <T extends string>(v: unknown, options: readonly T[]): T | null =>
  options.includes(v as T) ? (v as T) : null;
const pickAll = <T extends string>(v: unknown, options: readonly T[]): T[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is T => options.includes(x as T)))] : [];

/** Instagram handle or link, stored as a URL. */
function instagramUrl(value: string) {
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  const handle = value.replace(/^@/, "").replace(/^(www\.)?instagram\.com\//i, "");
  return `https://instagram.com/${handle}`;
}

export async function updateBusiness(id: string, input: BusinessInput): Promise<ActionResult> {
  const blocked = await writeBlocked();
  if (blocked) return { ok: false, message: blocked };
  if (!isRecordId(id)) return { ok: false, message: FAILED };
  const name = text(input.name, 120).replace(/\s+/g, " ");
  if (!name) return { ok: false, message: "Add a brand name." };
  const email = text(input.email);
  if (email && !EMAIL.test(email)) return { ok: false, message: "Check the email address." };
  let photoMethod = pickAll(input.photoMethod, PHOTO_METHOD_OPTIONS);
  // "None" never goes with other methods.
  if (photoMethod.includes("None") && photoMethod.length > 1) photoMethod = photoMethod.filter((m) => m !== "None");

  try {
    const [clash] = await listRecords(TABLES.businesses, {
      fields: [BUSINESS.name],
      filterByFormula: `AND(LOWER(TRIM({${BUSINESS.name}}))=LOWER(${formulaString(name)}), RECORD_ID()!=${formulaString(id)})`,
    });
    if (clash) return { ok: false, message: "Another business already has this name." };

    // Empty values clear the field in Airtable.
    await updateRecord(TABLES.businesses, id, {
      [BUSINESS.name]: name,
      [BUSINESS.contactName]: text(input.contactName) || null,
      [BUSINESS.role]: text(input.role) || null,
      [BUSINESS.phone]: text(input.phone, 40) || null,
      [BUSINESS.email]: email || null,
      [BUSINESS.address]: text(input.address, 500) || null,
      [BUSINESS.instagram]: instagramUrl(text(input.instagram)),
      [BUSINESS.productCategories]: pickAll(input.productCategories, PRODUCT_CATEGORY_OPTIONS),
      [BUSINESS.businessType]: pick(input.businessType, BUSINESS_TYPE_OPTIONS),
      [BUSINESS.photoMethod]: photoMethod,
      [BUSINESS.monthlySkus]: pick(input.monthlySkus, MONTHLY_SKU_OPTIONS),
      [BUSINESS.painPoint]: text(input.painPoint, 2000) || null,
      [BUSINESS.demoFocus]: pickAll(input.demoFocus, DEMO_FOCUS_OPTIONS),
    });
    refresh();
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export type LoadBusinessResult = { ok: true; business: Business } | { ok: false; missing: boolean };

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
