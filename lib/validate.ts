import {
  BUSINESS_TYPE_OPTIONS,
  DECISION_MAKER_OPTIONS,
  DEMO_FOCUS_OPTIONS,
  INTEREST_OPTIONS,
  MONTHLY_SKU_OPTIONS,
  NEXT_STEPS,
  OBJECTION_OPTIONS,
  PHOTO_METHOD_OPTIONS,
  PRIORITY_OPTIONS,
  PRODUCT_CATEGORY_OPTIONS,
  REASON_OPTIONS,
} from "./airtable/schema";
import type { BusinessInput, LogVisitInput, NewBusinessInput, NewFollowUpInput } from "./data-api";

// Input checks shared by both data sources (Airtable on the server, the sandbox in the browser),
// so a save is accepted or refused the same way in every mode.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const pick = <T extends string>(v: unknown, options: readonly T[]): T | null =>
  options.includes(v as T) ? (v as T) : null;
const pickAll = <T extends string>(v: unknown, options: readonly T[]): T[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is T => options.includes(x as T)))] : [];

/** Business names compare without case or extra spaces. */
export const sameName = (a: string, b: string) =>
  a.trim().replace(/\s+/g, " ").toLowerCase() === b.trim().replace(/\s+/g, " ").toLowerCase();

/** Instagram handle or link, stored as a URL. */
export function instagramUrl(value: string) {
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  const handle = value.replace(/^@/, "").replace(/^(www\.)?instagram\.com\//i, "");
  return `https://instagram.com/${handle}`;
}

/** Business fields after checking. Empty values are null, which clears the field. */
export type CheckedBusiness = {
  name: string;
  contactName: string | null;
  role: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  instagram: string | null;
  productCategories: string[];
  businessType: string | null;
  photoMethod: string[];
  monthlySkus: string | null;
  painPoint: string | null;
  demoFocus: string[];
};

export function checkBusinessInput(input: BusinessInput): { error: string } | { value: CheckedBusiness } {
  const name = text(input.name, 120).replace(/\s+/g, " ");
  if (!name) return { error: "Add a brand name." };
  const email = text(input.email);
  if (email && !EMAIL.test(email)) return { error: "Check the email address." };
  let photoMethod: string[] = pickAll(input.photoMethod, PHOTO_METHOD_OPTIONS);
  // "None" never goes with other methods.
  if (photoMethod.includes("None") && photoMethod.length > 1) photoMethod = photoMethod.filter((m) => m !== "None");
  return {
    value: {
      name,
      contactName: text(input.contactName) || null,
      role: text(input.role) || null,
      phone: text(input.phone, 40) || null,
      email: email || null,
      address: text(input.address, 500) || null,
      instagram: instagramUrl(text(input.instagram)),
      productCategories: pickAll(input.productCategories, PRODUCT_CATEGORY_OPTIONS),
      businessType: pick(input.businessType, BUSINESS_TYPE_OPTIONS),
      photoMethod,
      monthlySkus: pick(input.monthlySkus, MONTHLY_SKU_OPTIONS),
      painPoint: text(input.painPoint, 2000) || null,
      demoFocus: pickAll(input.demoFocus, DEMO_FOCUS_OPTIONS),
    },
  };
}

export type CheckedNewBusiness = {
  name: string;
  contactName: string | null;
  role: string | null;
  productCategories: string[];
  businessType: string | null;
};

/** New business from the Businesses tab. The name is trimmed and required. */
export function checkNewBusiness(input: NewBusinessInput): { error: string } | { value: CheckedNewBusiness } {
  const name = text(input?.name, 120).replace(/\s+/g, " ");
  if (!name) return { error: "Add a brand name." };
  return {
    value: {
      name,
      contactName: text(input.contactName) || null,
      role: text(input.role) || null,
      productCategories: pickAll(input.productCategories, PRODUCT_CATEGORY_OPTIONS),
      businessType: pick(input.businessType, BUSINESS_TYPE_OPTIONS),
    },
  };
}

export type CheckedFollowUp = { businessId: string; action: string; due: string };

/** A follow-up on its own. The action is free text here, one line. */
export function checkFollowUp(input: NewFollowUpInput): { error: string } | { value: CheckedFollowUp } {
  const businessId = typeof input?.businessId === "string" ? input.businessId : "";
  if (!businessId) return { error: "That business no longer exists." };
  const action = text(input.action, 120).replace(/\s+/g, " ");
  if (!action) return { error: "Add an action." };
  const due = new Date(input.due);
  if (Number.isNaN(due.getTime())) return { error: "Pick a due date." };
  return { value: { businessId, action, due: due.toISOString() } };
}

export type CheckedVisit = {
  business: { kind: "existing"; id: string } | { kind: "new"; name: string };
  decisionMaker: (typeof DECISION_MAKER_OPTIONS)[number] | null;
  interest: (typeof INTEREST_OPTIONS)[number] | null;
  reasons: string[];
  objections: string[];
  nextStep: (typeof NEXT_STEPS)[number];
  /** ISO timestamp */
  due: string;
  priority: (typeof PRIORITY_OPTIONS)[number] | null;
};

/** The browser's input is never trusted: every value is checked against the allowed options. */
export function checkLogVisit(input: LogVisitInput): { error: string } | { value: CheckedVisit } {
  const nextStep = pick(input.nextStep, NEXT_STEPS);
  if (!nextStep) return { error: "Pick a next step." };
  const due = new Date(input.due);
  if (Number.isNaN(due.getTime())) return { error: "Pick a due date." };
  let business: CheckedVisit["business"];
  if (input.business?.kind === "existing" && typeof input.business.id === "string" && input.business.id) {
    business = { kind: "existing", id: input.business.id };
  } else if (input.business?.kind === "new" && text(input.business.name)) {
    business = { kind: "new", name: text(input.business.name, 120).replace(/\s+/g, " ") };
  } else {
    return { error: "Add a brand name." };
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
  };
}
